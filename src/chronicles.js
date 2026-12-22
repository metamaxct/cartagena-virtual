import { voiceFile } from './voice-file.js';
// Crónicas ilustradas. El vuelo y las fotos usan el mismo reloj que la voz.
export function createChronicle(film, start, lang, muted, fly, album) {
  lang = film.language ?? lang;
  const el=id=>document.getElementById(id);
  const room=el('room'), panel=el('time-panel'), controls=el('film-controls');
  const art=el('roman-art'), photos=el('roman-photos'), credit=el('roman-credit');
  const seek=el('time-seek'), pause=el('time-toggle'), next=el('film-next'), back=el('film-back');
  const replay=el('time-replay'), listen=el('time-view'), skip=el('film-skip');
  const words={
    es:['Pausar','Continuar','Repetir','Escuchar','Silenciar','Ver imágenes','Anterior','Siguiente','Salir','Fin'],
    en:['Pause','Resume','Replay','Listen','Mute','View images','Previous','Next','Exit','Finish'],
    fr:['Pause','Continuer','Revoir','Écouter','Couper le son','Voir les images','Précédent','Suivant','Quitter','Fin']
  }[lang];
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const music=new Audio();
  music.preload=muted?'none':'auto';
  music.src=new URL('../assets/time-tour/music/'+film.music+'.mp3',import.meta.url).href;
  music.loop=true;
  const image=document.createElement('img');
  const plate=document.createElement('img'), plates=el('roman-plates');
  image.decoding=plate.decoding='async';
  const drawing=el('tour-drawing'), present=el('roman-present'), compare=el('time-compare');
  const labels={
    es:['Recreación ilustrada','Solo lámina','Solo foto','Comparar','Foto o archivo'],
    en:['Artist’s reconstruction','Art only','Photo only','Compare','Photo or archive'],
    fr:['Évocation illustrée','Illustration seule','Photo seule','Comparer','Photo ou archive']
  }[lang];
  const montage = Boolean(film.stops[0].frames);
  let view=montage ? 3 : 0;
  let pairedPhoto=false;
  function showPair(){
    if(view===3){
      const isPhoto = stop?.paired ? pairedPhoto : Boolean(stop?.frames[active]);
      drawing.hidden=isPhoto;
      present.hidden=!isPhoto;
      compare.textContent='Comparar';
      return;
    }
    drawing.hidden=view===2;
    present.hidden=view===1;
    compare.textContent=montage && view===2 ? 'Montaje' : labels[view+1];
  }
  compare.onclick=()=>{view=(view+1)%(montage?4:3);showPair();};
  plates.replaceChildren(plate);
  photos.replaceChildren(image);
  let i,stop,lines,voice,duration,elapsed,paused=false,silent=muted,failed=false,closed=false;
  let previous, active=-1, captionParts, captionBreaks, inFlight;
  const counter=el('time-clock'), caption=el('time-caption');
  room.classList.add('chronicle');
  el('room-exit').textContent=words[8];
  el('film-pause').hidden=true;
  controls.hidden=panel.hidden=el('roman-present').hidden=listen.hidden=false;
  replay.textContent=words[2];
  skip.textContent=words[5];
  back.title=back.ariaLabel=words[6];
  function stopAudio(track){
    if(!track)return;
    track.pause();track.removeAttribute('src');track.load();
  }
  function sync(){
    if(closed)return;
    pause.textContent=words[paused?1:0];
    listen.textContent=words[silent?3:4];
    listen.disabled=failed;
    if(document.hidden||paused||silent){voice.pause();music.pause();return;}
    const track=voice;
    voice.play().catch(error=>{
      if(closed||voice!==track||error.name==='AbortError')return;
      silent=true;
      failed=error.name!=='NotAllowedError';
      sync();
    });
    music.play().catch(()=>{});
  }
  function paint(dt){
    const flight=elapsed<4;
    if(inFlight!==flight){
      inFlight=flight;
      room.classList.toggle('in-flight',flight);
      art.hidden=compare.hidden=flight;
      skip.hidden=!flight;
    }
    if(flight)fly(previous,stop,elapsed/4,dt);
    const j=Math.min(2,lines.findLastIndex(([t])=>t<=elapsed));
    if(active!==j){
      active=j;
      const parts=lines[j][1].split(' ');
      const total=Math.ceil(parts.length/11);
      captionParts=Array.from({length:total},(_,k)=>parts.slice(Math.round(k*parts.length/total),Math.round((k+1)*parts.length/total)).join(' '));
      captionBreaks=stop.captionBreaks?.[lang]?.[j];
      const p=stop.photos[j];
      plate.alt=stop.name+' · '+labels[0]+' '+(j+1);
      plate.src=new URL('../assets/'+(stop.plates?.[j]??'cronicas/laminas/'+stop.id+'-'+(j+1)+'.webp'),import.meta.url);
      el('roman-before').textContent=film.language ? 'Ilustración · '+stop.name : labels[0]+' · '+(j+1)+' / 3';
      image.src=new URL('../assets/'+p.src,import.meta.url);
      image.alt=p.caption?.[lang]??(stop[lang]||stop.name)+' · '+(j+1);
      credit.href=p.url;
      credit.textContent=p.by+' · '+p.lic+' ↗';
      el('roman-subject').textContent=(p.caption?.[lang]??labels[4])+' · '+(p.collection ?? 'Wikimedia Commons');
      showPair();
    }
    const fraction=(elapsed-lines[j][0])/(lines[j+1][0]-lines[j][0]);
    if(stop.paired && pairedPhoto !== (fraction >= 0.5)){
      pairedPhoto = fraction >= 0.5;
      if(view===3)showPair();
    }
    const part=captionBreaks?.length===captionParts.length-1
      ? captionBreaks.findLastIndex(t=>t<=elapsed)+1
      : Math.min(captionParts.length-1,Math.floor(captionParts.length*fraction));
    const text=captionParts[part];
    if(caption.textContent!==text)caption.textContent=text;
    if(active===0&&elapsed===0||Math.abs(Number(seek.value)-elapsed)>=.1)seek.value=elapsed;
    const time=clock(elapsed);
    if(counter.textContent!==time)counter.textContent=time;
    const volume=.19*Math.min(1,Math.max(0,i===film.stops.length-1 ? duration-elapsed : 1));
    if(music.volume!==volume)music.volume=volume;
  }
  function go(index){
    if(index>=film.stops.length){room.close();return;}
    if(index<0)return;
    stopAudio(voice);
    i=index;
    stop=film.stops[i];
    previous=film.stops[Math.max(start,i-1)]??stop;
    if(i<=start || Math.hypot(previous.x-stop.x,previous.z-stop.z)>450)previous=stop;
    lines=stop.cues[lang];
    duration=lines.at(-1)[0];
    elapsed=0;active=-1;paused=false;failed=false;
    voice=new Audio();
    voice.preload=silent?'none':'auto';
    voice.src=voiceFile('cronicas/'+stop.id+'-'+lang+'.mp3');
    seek.max=duration;seek.ariaLabel=stop.name;
    el('room-name').textContent=(film[lang]||film.title)+' · '+(stop[lang]||stop.name);
    el('time-duration').textContent=clock(duration);
    el('film-count').textContent=(i+1)+' / '+film.stops.length;
    back.disabled=i===0;
    next.textContent=i===film.stops.length-1?'✓':'→';
    next.title=next.ariaLabel=words[i===film.stops.length-1?9:7];
    album.add(stop.id);
    paint(0);sync();
  }
  function jump(t){
    elapsed=t;if(!silent)voice.currentTime=t;paint(0);
  }
  skip.onclick=()=>jump(4);
  seek.oninput=()=>jump(Number(seek.value));
  back.onclick=()=>go(i-1);
  next.onclick=()=>go(i+1);
  replay.onclick=()=>{jump(0);paused=false;sync();};
  pause.onclick=()=>{paused=!paused;sync();};
  listen.onclick=()=>{silent=!silent;if(!silent)voice.currentTime=elapsed;sync();};
  document.addEventListener('visibilitychange',sync);
  go(start);
  return {
    illustrated:true,
    move(forward,turn,dt){
      if(paused||document.hidden)return;
      elapsed=silent ? elapsed+dt : voice.ended ? duration : voice.currentTime;
      if(elapsed>=duration){album.finish?.(stop.id);go(i+1);}
      else paint(dt);
    },
    dispose(){
      closed=true;
      document.removeEventListener('visibilitychange',sync);
      stopAudio(voice);stopAudio(music);
      room.classList.remove('in-flight','chronicle');
      controls.hidden=panel.hidden=art.hidden=true;
      listen.disabled=false;
      el('time-compare').hidden=el('tour-drawing').hidden=false;
      compare.onclick=null;
      plate.removeAttribute('src');
      image.removeAttribute('src');
      plates.replaceChildren();
      photos.replaceChildren();
      seek.value=0;el('time-clock').textContent='';
      seek.oninput=back.onclick=next.onclick=pause.onclick=listen.onclick=skip.onclick=replay.onclick=null;
    }
  };
}
