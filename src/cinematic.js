import { voiceFile } from './voice-file.js';
// Cada punto es el centro de una órbita, con radio y altura sobre el terreno.
export const flights = [
  {name:'Bahía y puerto', stops:[['El Zulo',-106,265,115,66],['Puerto deportivo',195,415,185,92],['La Curra',144,1212,155,83],['Faro de Navidad',67,1718,145,85]]},
  {name:'Casco histórico', stops:[['Palacio Consistorial',-80,122,95,72],['Teatro Romano',70,50,118,88],['La Merced',317,-325,110,80],['Estación',847,-557,135,85]]},
  {name:'Castillos y murallas', stops:[['La Concepción',247,-32,145,100],['San José',540,-543,132,100],['Castillo de los Moros',1032,-146,175,114]]},
  {name:'Arsenal y muelles', stops:[['Museo Naval',-197,242,135,78],['Arsenal',-520,235,215,115],['Castillo de Galeras',-814,1148,215,118]]},
  {name:'Seguir el tráfico', stops:[]}
];
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
export function createCinematic({world,car,traffic,camera,makeStudio,recordFlight,onStart=()=>{},onEnd=()=>{}}) {
  let active=false, visible=false, paused=false, elapsed=0, index=0, subject, aim, level;
  // Six 30-second orbits. The last seconds move to the next stop.
  const introStops=[['El Zulo',-106,265,90,52,'zulo'],['Palacio Consistorial',-80,122,78,56,'palacio'],
    ['Teatro Romano',70,50,100,66,'teatro'],['Castillo de la Concepción',247,-32,120,87,'castillo'],
    ['Museo Naval',-197,242,100,57,'museonaval'],['Faro de Navidad',67,1718,145,85,'faronavidad']];
  const tips=['Usa Explorar para cambiar de vehículo o caminar.','Compara la plaza de ayer y hoy en el archivo aéreo.','Detente en una baliza para viajar en el tiempo.','En Aventuras encontrarás pistas y preguntas.','Reúne sellos y postales en tu álbum.','Recorre la bahía en lancha o en dron.'];
  let intro=false, audio, lastStop=-1, nextButton;
  function endIntro(){
    intro=false;
    if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null;}
    if(nextButton)nextButton.textContent='Siguiente ruta';
  }
  function startIntro(sound){
    if(!visible)return;
    intro=true;lastStop=-1;
    if(sound)audio=new Audio();
    nextButton.textContent='Siguiente parada';
    start(0);
  }
  let director,stopClip;
  let picker, controls, title, pause, progress;
  const height=(x,z)=>Math.max(0,world.heightAt(x,z));
  function select(i) {
    index=i;
    elapsed=0;
    subject=aim=level=undefined;
    paused=false;
    if(pause)pause.textContent='Pausar';
  }
  function open(){
    if(active||visible)return;
    visible=true;
    if(typeof document==='undefined')return;
    if(!picker){
      picker=document.createElement('dialog');
      picker.className='flight-picker';
      picker.innerHTML='<header><div><small>CARTAGENA DESDE EL AIRE</small><h2>Dron cinematográfico</h2></div><button aria-label="Cerrar">×</button></header><p>Elige una ruta automática o sigue un vehículo en directo.</p>';
      picker.querySelector('button').onclick=close;
      for(const [i,route] of flights.entries()){
        const button=document.createElement('button');
        button.className='flight-route';
        button.innerHTML='<b>0'+(i+1)+'</b><span><strong>'+route.name+'</strong><small>'+(route.stops.map(p=>p[0]).join(' · ')||'Cámara aérea en movimiento')+'</small></span><b>›</b>';
        button.onclick=()=>start(i);
        picker.append(button);
      }
      if(makeStudio){
        const button=document.createElement('button');
        button.className='flight-route';
        button.innerHTML='<b>✦</b><span><strong>Estudio de cine</strong><small>Editar tomas · Grabar · Proyectos 4K</small></span><b>›</b>';
        button.onclick=async()=>{
          button.disabled=true;
          try{await startStudio();}catch(e){console.error(e);button.querySelector('small').textContent='Error al abrir el estudio. Vuelve a intentarlo.';}
          finally{button.disabled=false;}
        };
        picker.append(button);
      }
      picker.oncancel=e=>{e.preventDefault();close();};
      controls=document.createElement('dialog');
      controls.className='flight-controls';
      controls.innerHTML='<div><strong></strong><button>Pausar</button><button>Siguiente ruta</button><button>Salir</button><progress max="1"></progress></div>';
      title=controls.querySelector('strong');
      progress=controls.querySelector('progress');
      const buttons=controls.querySelectorAll('button');
      pause=buttons[0];
      pause.onclick=()=>{paused=!paused;if(audio){if(paused)audio.pause();else audio.play().catch(()=>{});}pause.textContent=paused?'Continuar':'Pausar';};
      nextButton=buttons[1];
      nextButton.onclick=()=>{
        if(!intro)return select((index+1)%flights.length);
        elapsed=(Math.floor(elapsed/30)+1)*30;
        if(elapsed>=180)return close();
        paused=false;pause.textContent='Pausar';update(0);
      };
      buttons[2].onclick=close;
      if(recordFlight){
        const clip=document.createElement('button');
        const reset=()=>{clip.textContent='● Grabar';stopClip=null;};
        reset();
        clip.onclick=async()=>{
          if(stopClip){stopClip();return;}
          clip.disabled=true;
          try{
            stopClip=await recordFlight(reset);
            clip.textContent='■ Terminar';
            if(!controls.open)stopClip();
          }catch{clip.textContent='Sin grabación';}
          finally{clip.disabled=false;}
        };
        buttons[2].before(clip);
      }
      controls.oncancel=e=>{e.preventDefault();close();};
      document.body.append(picker,controls);
    }
    picker.showModal();
  }
  async function startStudio(project){
    if(!visible)return;
    const mount=await makeStudio();
    if(!visible)return;
    picker?.close();visible=false;active=true;paused=false;
    onStart();
    try{director=mount(close,project);return director.duration;}
    catch(e){close();throw e;}
  }
  function start(i=0){
    if(!visible||!flights[i])return;
    picker?.close();
    visible=false;active=true;
    select(i);
    onStart();
    controls?.showModal();
    update(0);
  }
  function close(){
    stopClip?.();
    director?.close();director=null;
    endIntro();
    const playing=active;
    active=visible=false;
    controls?.close();picker?.close();
    if(playing)onEnd();
  }
  function update(dt){
    if(!active||paused||!Number.isFinite(dt)||dt<0)return;
    dt=Math.min(.1,dt);
    if(director)return director.update(dt);
    elapsed+=dt;
    if(intro && elapsed>=180){close();return;}
    const {stops,name}=intro?{stops:introStops}:flights[index];
    const duration=intro?30:26;
    const angle=elapsed*Math.PI/30;
    let x,z,y,radius,altitude,label;
    if(stops.length){
      const segment=Math.floor(elapsed/duration)%stops.length;
      if(intro && segment!==lastStop){
        lastStop=segment;
        if(audio){
          const lang=document.getElementById('language').value;
          audio.src=voiceFile('guide/'+lang+'/'+stops[segment][5]+'.mp3');
          audio.play().catch(()=>{});
        }
      }
      const a=stops[segment],b=stops[(segment+1)%stops.length];
      const t=ease(Math.max(0,elapsed%duration-(duration-12))/12);
      x=mix(a[1],b[1],t);z=mix(a[2],b[2],t);
      y=mix(height(a[1],a[2]),height(b[1],b[2]),t)+7;
      radius=mix(a[3],b[3],t);
      altitude=mix(a[4],b[4],t)+Math.sin(Math.PI*t)*42;
      label=t>0?a[0]+' → '+b[0]:a[0];
      if(progress)progress.value=(elapsed/duration%stops.length)/stops.length;
    }else{
      if(!subject?.active||Math.abs(subject.v)<.3){
        subject=traffic.cars.find(c=>c.active&&c.v>3) || traffic.cars.find(c=>c.active) || car;
      }
      aim??={x:subject.x,z:subject.z};
      const smooth=Math.min(1-Math.exp(-dt*2),35*dt/Math.max(.01,Math.hypot(subject.x-aim.x,subject.z-aim.z)));
      aim.x=mix(aim.x,subject.x,smooth);aim.z=mix(aim.z,subject.z,smooth);
      x=aim.x;z=aim.z;y=height(x,z)+1;radius=23;altitude=48;
      label=name;
    }
    const cx=x+radius*Math.sin(angle),cz=z+radius*Math.cos(angle);
    const target=Math.max(y+altitude+Math.sin(angle*2)*4,height(cx,cz)+48);
    level=Math.max(height(cx,cz)+37,mix(level??target,target,1-Math.exp(-dt*3)));
    camera.position.set(cx,level,cz);
    camera.lookAt(x,y,z);
    if(intro && document.getElementById('language').value==='es' && elapsed%30>23)label=tips[Math.floor(elapsed/30)];
    if(title&&title.textContent!==label)title.textContent=label;
    if(progress)progress.hidden=!stops.length;
  }
  return {open,start,startStudio,startIntro,close,update,get active(){return active;},get visible(){return visible;},get paused(){return paused;},
    get narrating(){return !!audio && !audio.paused && !audio.ended;}};
}
