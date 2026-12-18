import * as T from '../vendor/three.module.js';
import { createTheatre } from './roman-theatre.js';
import { buildStreet } from './roman-street.js';

// Todas las zonas comparten una escena, sin cargas ni saltos al caminar.
export function romanGround(x,z){
  if(z>1.12 && z<3.73 && x>-23.9 && x<51.8)return true;
  if(z>=2.2 && Math.hypot(x,z-4.6)<10.59)return true;
  if(z>=.72 && z<=1.14 && Math.abs(x)<10 && Math.abs(x)>1.65)return true;
  if(x>46.1 && x<51.88 && z>-40 && z<3.62)return true;
  if(x>21 && x<77 && z>-41.99 && z<-36.1)return true;
  if(x>37.3 && x<60.7 && z>-55.93 && z<-40)
    return Math.abs(Math.abs(x-49)-6.2)>1.45 || Math.abs(z+54)>1.45;
  return false;
}
const views=[[0,14.4,0],[30,2.4,-Math.PI/2],[49,2.4,0],[49,-38.5,-Math.PI/2],[49,-44,0]];
const labels={
  es:['Teatro','Pórtico','Tiendas','Decumano','Foro','Paseo interpretativo · Distancias reducidas','Salir'],
  en:['Theatre','Passage','Shops','Decumanus','Forum','Interpretive walk · Shortened distances','Exit'],
  fr:['Théâtre','Passage','Boutiques','Décumanus','Forum','Visite interprétative · Distances réduites','Sortir']
};
function residents(scene){
  // Lotes móviles pequeños separados del mapa solar estático del teatro.
  const sphere=new T.IcosahedronGeometry(.5,0);
  const cloth=new T.CylinderGeometry(.39,.5,1,9);
  const tunics=['#d9b866','#207069','#a43729','#fae2ad','#82648c'];
  const routes=[
    [7,2.4,34,2.4],[38,3.1,18,3.1],
    ...Array.from({length:7},(_,i)=>[46.74+i%4*1.41,-2-i*4,46.74+i%4*1.41,-40+i*3]),
    [22,-37,74,-37],[73,-41,24,-41],[46,-46,40,-51],[58,-49,48,-46],
    [40,-50,52,-51],[56,-49,57,-54],[49,-52,39,-45]
  ];
  const material=new T.MeshLambertMaterial();
  const bodies=new T.InstancedMesh(cloth,material,6*routes.length);
  const heads=new T.InstancedMesh(sphere,material,11*routes.length);
  for(const mesh of [bodies,heads]){
    mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
  }
  const base=new T.Object3D(),part=new T.Object3D(),shade=new T.Color();
  let elapsed=0,paint=true;
  const counts=new Map();
  function add(mesh,x,y,z,w,h,d,c,rotation=0){
    const i=counts.get(mesh);
    part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(rotation,0,0);
    part.updateMatrix();part.matrix.premultiply(base.matrix);
    mesh.setMatrixAt(i,part.matrix);
    if(paint)mesh.setColorAt(i,shade.set(c));
    counts.set(mesh,i+1);
  }
  function update(dt){
    elapsed+=dt;
    counts.set(bodies,0);counts.set(heads,0);
    routes.forEach(([x,z,a,b],i)=>{
      const span=Math.hypot(a-x,b-z);
      const p=(elapsed*(1.07+i%4*.11)/span+i*.327)%2;
      const t=1-Math.abs(1-p);
      base.position.set(x+t*(a-x),.09,z+t*(b-z));
      base.rotation.y=Math.atan2(a-x,b-z)+(p>1?Math.PI:0);
      base.updateMatrix();
      const sway=Math.sin(elapsed*6.2+i),y=Math.abs(sway)*.034;
      const c=tunics[i%5],skin=i%3?'#bd7951':'#db9668',hair='#45322e';
      add(heads,0,.011,0,.82,.018,.55,'#886345');
      add(bodies,0,.96+y,0,.63,.95,.46,c);
      add(bodies,0,.99+y,0,.59,.071,.42,hair);
      add(heads,0,1.39+y,0,.71,.24,.46,'#ffdea6');
      add(heads,0,1.64+y,0,.404,.49,.42,skin);
      add(heads,0,1.767+y,-.04,.45,.32,.49,hair);
      add(heads,0,1.609+y,.194,.06,.105,.08,skin);
      for(const s of [-1,1]){
        const gait=s*sway;
        add(heads,s*.081,1.67+y,.173,.05,.034,.041,hair);
        add(bodies,s*.294,1.113+y,-gait*.105,.126,.59,.15,skin,gait*.36);
        add(heads,s*.305,.83+y,-gait*.209,.119,.172,.124,skin);
        add(bodies,s*.119,.327,gait*.102,.148,.57,.17,skin,-gait*.37);
        add(heads,s*.119,.064+.086*Math.max(0,gait),.054+gait*.194,.185,.126,.341,hair);
      }
    });
    bodies.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true;
    paint=false;
  }
  update(0);
  return {update,dispose(){
    scene.remove(bodies,heads);bodies.dispose();heads.dispose();sphere.dispose();cloth.dispose();material.dispose();
  }};
}

export function createRomanDistrict(lang='es',muted=true){
  const theatre=createTheatre(buildStreet),{scene,camera}=theatre;
  scene.name='Carthago Nova';
  const people=residents(scene);
  const light=scene.children.find(o=>o.isDirectionalLight);
  light.target.position.set(22,0,-12);
  light.position.set(-32,83,32);
  Object.assign(light.shadow.camera,{left:-74,right:74,top:74,bottom:-74,far:215});
  light.shadow.camera.updateProjectionMatrix();
  camera.near=.08;camera.fov=71;camera.updateProjectionMatrix();
  let x,z,angle,elevation,clock=0,distance=0,ui,track,abort,buttons=[];
  const strings=labels[lang]??labels.es;
  function position(){
    camera.position.set(x,1.734+.034*Math.sin(distance*3.47),z);
    camera.rotation.set(elevation,angle,0,'YXZ');
    const active=x<11?0:x<45&&z>0?1:z> -35?2:z> -42.5?3:4;
    buttons.forEach((b,i)=>{
      const bg=active===i?'#fbda93':'#102938';
      if(b.dataset.active!==String(active===i)){
        b.dataset.active=String(active===i);
        b.style.background=bg;b.style.color=active===i?'#32210e':'white';
      }
    });
  }
  function jump(i){
    [x,z,angle]=views[i];elevation=[.257,.082,.141,.09,.241][i];position();
  }
  if(typeof document!=='undefined'){
    const room=document.getElementById('room');
    abort=new AbortController();
    const opts={signal:abort.signal};
    document.getElementById('room-name').textContent='Carthago Nova · '+({es:'siglo I',en:'1st century',fr:'Ier siècle'}[lang]??'siglo I');
    document.getElementById('room-exit').textContent=strings[6];
    ui=document.createElement('div');
    ui.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:3px;margin:6px auto;max-width:95vw';
    buttons=views.map((_,i)=>{
      const b=document.createElement('button');b.textContent=strings[i];b.type='button';
      b.style.cssText='padding:7px 6px;font-size:clamp(11px,2.8vw,15px);border-radius:8px;touch-action:manipulation';
      b.onclick=()=>jump(i);ui.append(b);
      return b;
    });
    const note=document.createElement('small');
    note.textContent=strings[5];note.style.cssText='flex-basis:100%;text-align:center;text-shadow:0 1px 3px #000;color:white';
    ui.append(note);
    room.append(ui);
    let touch;
    room.addEventListener('pointerdown',e=>{
      if(!e.target.closest('button'))touch={id:e.pointerId,y:e.clientY};
    },opts);
    room.addEventListener('pointermove',e=>{
      if(e.pointerId===touch?.id){
        elevation=T.MathUtils.clamp(elevation+(e.clientY-touch.y)*.0034,-.79,1.08);
        touch.y=e.clientY;
      }
    },opts);
    room.addEventListener('lostpointercapture',e=>{if(e.pointerId===touch?.id)touch=null;},opts);
    if(!muted){
      track=new Audio(new URL('../assets/time-tour/music/teatro.mp3',import.meta.url).href);
      track.loop=true;track.volume=.31;
      const sync=()=>document.hidden?track.pause():track.play().catch(()=>{});
      document.addEventListener('visibilitychange',sync,opts);
      sync();
    }
  }
  // Pisadas cortas sobre piedra, sólo mientras se avanza.
  let context,buffer,lastStep=0;
  function stepSound(){
    if(!track||!window.AudioContext||document.hidden||track.paused)return;
    if(!context){
      context=new AudioContext();
      buffer=context.createBuffer(1,Math.floor(context.sampleRate*.095),context.sampleRate);
      const data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++){
        const t=i/context.sampleRate;
        data[i]=(.2*Math.sin(730*t)+(Math.random()-.5)*.24)*Math.exp(-t*51);
      }
    }
    const source=context.createBufferSource();
    source.buffer=buffer;
    source.playbackRate.value=.9+.2*Math.random();
    source.connect(context.destination);
    source.start();
  }
  jump(0);
  return {scene,camera,jump,move(forward,turn,dt){
    angle+=turn*dt*1.54;
    const step=forward*dt*4.25;
    const nx=x-step*Math.sin(angle),nz=z-step*Math.cos(angle);
    const ox=x,oz=z;
    if(romanGround(nx,z))x=nx;
    if(romanGround(x,nz))z=nz;
    distance+=Math.hypot(x-ox,z-oz);
    if(distance-lastStep>1.18){lastStep=distance;stepSound();}
    clock+=dt;
    people.update(dt);theatre.perform(.752+.146*Math.sin(clock*.41));
    position();
  },dispose(){
    context?.close();track?.pause();abort?.abort();ui?.remove();people.dispose();theatre.dispose();
  }};
}
