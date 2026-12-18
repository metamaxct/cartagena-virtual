// Vuelo de enlace independiente del vehículo y de su ruta GPS.
export function flightPose(from, to, t, height) {
  const u=t*t*(3-2*t), dx=to.x-from.x, dz=to.z-from.z;
  const length=Math.hypot(dx,dz);
  const a=(length ? Math.atan2(dx,dz) : Math.PI)+.58*(u-.5);
  const arc=Math.sin(Math.PI*u);
  const reach=length ? 66+arc*48 : 145-82*u;
  const x=from.x+dx*u, z=from.z+dz*u;
  const cx=x-Math.sin(a)*reach, cz=z-Math.cos(a)*reach;
  // Interpolar las cotas de los extremos evita saltos al cruzar terraplenes.
  const y=Math.max(0,height(from.x,from.z))*(1-u)+Math.max(0,height(to.x,to.z))*u;
  const altitude=length ? 58+arc*Math.min(120,30+length*.11) : 115-57*u;
  return {x:cx,y:y+altitude,z:cz,look:[x,y+5,z]};
}

export function createDocumentary({ids,places,titles,lang,voice,muted,createTimeTour,fly,album,room}) {
  const el=id=>document.getElementById(id);
  const controls=el('film-controls'), back=el('film-back'), next=el('film-next');
  const pause=el('film-pause'), skip=el('film-skip'), count=el('film-count');
  const labels={
    es:['Anterior','Siguiente','Finalizar','Pausar vuelo','Continuar','Ver visita','Salir'],
    en:['Previous','Next','Finish','Pause flight','Resume','Start visit','Exit'],
    fr:['Précédent','Suivant','Terminer','Pause du vol','Continuer','Voir la visite','Quitter']
  }[lang];
  // Los puntos de escucha están en la calle. En vuelo se encuadra el monumento.
  const stops=ids.map(id=>{
    const p=places.get(id);
    return p.centre ? {id,x:p.centre[0],z:p.centre[1]} : p;
  });
  let index=0, visit, from, to, elapsed, seconds, paused, silent=muted;
  const bed=new Audio();
  function stopMusic(){
    bed.pause();
    bed.removeAttribute('src');
    bed.load();
  }
  function sound(){
    if(visit||paused||document.hidden||silent)bed.pause();
    else bed.play().catch(()=>{});
  }
  function arrive(){
    stopMusic();
    const id=ids[index];
    visit=createTimeTour(lang,voice,silent,id,titles[id]);
    album.add(id);
    skip.hidden=true;
    pause.hidden=!visit.silent;
    pause.textContent='Ⅱ';
    room.classList.remove('in-flight');
  }
  function go(i){
    if(i===ids.length){room.close();return;}
    if(i<0)return;
    if(visit){silent=visit.silent;visit.dispose();visit=null;}
    from=to??stops[i];
    index=i;
    to=stops[i];
    seconds=Math.min(11,5+Math.hypot(to.x-from.x,to.z-from.z)/180);
    elapsed=0;
    paused=false;
    room.classList.add('in-flight');
    pause.hidden=skip.hidden=false;
    pause.title=pause.ariaLabel=pause.textContent=labels[3];
    count.textContent=(index+1)+' / '+ids.length;
    back.disabled=index===0;
    next.title=next.ariaLabel=labels[index+1===ids.length?2:1];
    next.textContent=index+1===ids.length?'✓':'→';
    el('room-name').textContent=titles[to.id];
    el('room-exit').textContent=labels[6];
    if(!silent){
      bed.volume=0;
      bed.src=new URL('../assets/time-tour/music/'+to.id+'.mp3',import.meta.url).href;
      sound();
    }
  }
  back.title=back.ariaLabel=labels[0];
  skip.textContent=labels[5];
  skip.onclick=arrive;
  pause.onclick=()=>{
    if(visit){
      visit.pauseSilent();
      pause.textContent=visit.paused?'▶':'Ⅱ';
      pause.title=pause.ariaLabel=labels[visit.paused?4:3];
      return;
    }
    paused=!paused;
    pause.title=pause.ariaLabel=pause.textContent=labels[paused?4:3];
    sound();
  };
  back.onclick=()=>go(index-1);
  next.onclick=()=>go(index+1);
  controls.hidden=false;
  document.addEventListener('visibilitychange',sound);
  go(0);
  return {
    get illustrated(){return !visit||visit.illustrated;},
    get scene(){return visit?.scene;},
    get camera(){return visit?.camera;},
    move(forward,turn,dt){
      if(visit){
        visit.move(forward,turn,dt);
        if(pause.hidden===visit.silent)pause.hidden=!visit.silent;
        if(visit.finished){album.finish?.(ids[index]);go(index+1);}
      }else if(!paused){
        elapsed+=dt;
        bed.volume=.25*Math.max(0,Math.min(1,elapsed,seconds-elapsed));
        fly(from,to,Math.min(1,elapsed/seconds),dt);
        if(elapsed>=seconds)arrive();
      }
    },
    dispose(){
      document.removeEventListener('visibilitychange',sound);
      stopMusic();
      visit?.dispose();
      controls.hidden=true;
      room.classList.remove('in-flight');
      back.onclick=next.onclick=pause.onclick=skip.onclick=null;
    }
  };
}
