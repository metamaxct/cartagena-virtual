import {makeRoom,playerPath} from './pedestrian-space.js';
import * as THREE from '../vendor/three.module.js';
import {BUS_ROUTES} from './transport-data.js';
import {busInService} from './transit.js';
import {umbrellasOpen} from './paraguas.js';
import {vistecopas} from './arbolado.js';
import {cargaComercio} from './comercio.js';
import {ponHora} from './lugares.js';
import {crearFiguras,perroGeo,persona,LLEVA,CADERA,HOMBRO} from './figura.js';

const key='cartagena-ciudad-viva';
const dark=0x253147;

export function activitySites(world){
  const sites=[];
  const free=(x,z)=>!world.blockedAt(x,z)&&!world.onRoad(x,z)&&!world.buildingAt(x,z);
  const close=(x,z,r)=>sites.some(s=>(s.x-x)**2+(s.z-z)**2<r*r);
  for(const route of BUS_ROUTES)for(const {p:[x,z]} of route.stops){
    if(close(x,z,10))continue;
    search:for(const d of [0,1.5,3,4.5])for(let i=0;i<8;i++){
      const a=i*Math.PI/4,u=x+d*Math.sin(a),v=z+d*Math.cos(a);
      if(free(u,v)&&free(u+.92,v)){
        sites.push({x:u,z:v,route,kind:'bus',until:0});break search;
      }
    }
  }
  for(const x of [-183,-102,21,153,321,403]){
    for(let z=252;z<325;z++){
      if(free(x,z)&&world.heightAt(x,z+3)<.3){sites.push({x,z,kind:'fish'});break;}
    }
  }
  for(const road of world.data.roads){
    if(!['pedestrian','footway'].includes(road.k)||road.b||road.t)continue;
    for(let i=1;i<road.p.length;i++){
      const [x,z]=road.p[i-1],[u,v]=road.p[i],len=Math.hypot(u-x,v-z);
      if(len<18||Math.abs(x)>1400||z< -1000||z>440||close(x,z,55))continue;
      const dx=(u-x)/len,dz=(v-z)/len,run=Math.min(40,len)-4;
      let clear=true;
      for(let j=-1;j<=run+3;j++){
        if(!free(x+dx*j,z+dz*j)||!free(x+dx*j+.62*dz,z+dz*j-.62*dx)||!free(x+dx*j-.62*dz,z+dz*j+.62*dx)){clear=false;break;}
      }
      if(clear)sites.push({x,z,dx,dz,run,kind:sites.length%2?'dog':'run'});
    }
  }
  return sites;
}

export function setupLiveCity({world,scene,traffic,people,ambient,cityLife,streetlife}){
  const group=new THREE.Group(),pose=new THREE.Object3D(),part=new THREE.Object3D(),color=new THREE.Color();
  group.name='Ciudad viva';
  group.visible=false;
  scene.add(group);
  vistecopas(scene);
  const comercio=cargaComercio(scene,world);
  const toggles=['start-life','live-city'].map(id=>document.getElementById(id));
  let enabled=false,andantes,quietos,perros,mesh,sites,time=0,next=0;
  function set(value){
    enabled=!!value;
    for(const input of toggles)input.checked=enabled;
    for(const layer of [traffic,people,ambient,cityLife,streetlife])layer.setLive(enabled);
    group.visible=false;
    next=0;
  }
  for(const input of toggles)input.addEventListener('change',()=>{
    set(input.checked);
    try{localStorage.setItem(key,enabled?'si':'no');}catch{}
  });
  // De fábrica, encendida; en pantallas táctiles solo si se pide, por la batería.
  let saved=!globalThis.matchMedia?.('(pointer:coarse)').matches;
  try{const v=localStorage.getItem(key);if(v)saved=v==='si';}catch{}
  set(saved);

  // Un único lote para los figurantes, creado al activar la opción.
  function box(x,y,z,w,h,d,c,tilt=0){
    part.position.set(x,y,z);part.rotation.set(tilt,0,0);part.scale.set(w,h,d);part.updateMatrix();
    mesh.setColorAt(mesh.count,color.setHex(c));
    mesh.setMatrixAt(mesh.count++,part.matrix.premultiply(pose.matrix));
  }
  const pierna=new THREE.Matrix4(),part2=new THREE.Matrix4(),desde=new THREE.Vector3(),hasta=new THREE.Vector3(),arriba=new THREE.Vector3(0,1,0);
  // Cuerda fina entre dos puntos de la persona.
  function cuerda(a,b,c){
    desde.set(...a);hasta.set(...b);
    part.position.copy(desde).add(hasta).multiplyScalar(.5);part.scale.set(.014,desde.distanceTo(hasta),.014);
    part.quaternion.setFromUnitVectors(arriba,hasta.sub(desde).normalize());part.updateMatrix();
    mesh.setColorAt(mesh.count,color.setHex(c));mesh.setMatrixAt(mesh.count++,part.matrix.premultiply(pose.matrix));
  }
  function lote(n,gesto){
    const l=crearFiguras(n,{gesto});l.duenos=Array(n).fill(null);l.n=0;
    group.add(l.torso,l.cabeza,l.piernas);return l;
  }
  let path;
  const actors=new Map();
  function person(x,z,angle,index,ciclo=0,amplio=0,kind='bus'){
    const id=kind+index;
    if(!actors.has(id))actors.set(id,{});
    const aside=makeRoom(actors.get(id),x,z,path,1/24,world);
    if(aside){
      x+=aside.x;z+=aside.z;angle=aside.heading??angle;
      ciclo=aside.phase;amplio=aside.moving ? .58 : 0;
    }
    pose.position.set(x,world.groundAt(x,z)+.07,z);
    pose.rotation.y=angle;pose.updateMatrix();
    const lote=kind==='fish'?quietos:andantes,i=lote.n;
    if(i>=lote.duenos.length)return;
    const quien=kind==='fish'?900+index:700+index;
    if(lote.duenos[i]!==quien){lote.duenos[i]=quien;const q=persona(quien);lote.viste(i,kind==='fish'?{...q,falda:false,lleva:[LLEVA.CHAQUETA,0,LLEVA.GORRA]}:kind==='run'?{...q,falda:false,lleva:[0,0,q.lleva[2]===LLEVA.MELENA?LLEVA.MONO:q.lleva[2]]}:q);}
    pose.position.y+=Math.abs(Math.cos(ciclo))*amplio*.08;pose.updateMatrix();
    const a=lote.paso(i,ciclo,amplio);
    lote.torso.setMatrixAt(i,pose.matrix);
    for(const k of [0,1])lote.piernas.setMatrixAt(i*2+k,pierna.makeRotationX(k?-a:a).setPosition(k?.095:-.095,CADERA,0).premultiply(pose.matrix));
    lote.n++;
    if(kind==='fish'){
      // La mano (y 1,2; z 0,39) sujeta la caña cerca del mango.
      const b=.95+.05*Math.sin(time+index);
      box(.212,1.205+1.25*Math.cos(b),.39+1.25*Math.sin(b),.022,3.2,.022,dark,b);
      box(-.55,.18,0,.36,.33,.36,0x447fa7);
    }
    if(kind==='dog'){
      const fur=0x96623b;
      if(perros.count<perros.instanceMatrix.count)perros.setMatrixAt(perros.count++,part2.makeTranslation(.62,0,.92).premultiply(pose.matrix));
      const g=a*.82; // la correa va de la mano, que se balancea, al collar
      cuerda([.212,HOMBRO-.56*Math.cos(g)-.06*Math.sin(-g),.06*Math.cos(g)-.56*Math.sin(g)],[.62,.56,1.2],0x7a2d2d);
      for(const k of [-1,1])for(const j of [-1,1])box(.62+.062*k,.17,.92+(j>0?.15:-.2),.045,.34,.05,fur,k*j*Math.sin(ciclo)*amplio*1.1);
    }
  }
  function update(dt,viewer,hour){
    ponHora(hour); // de noche se abren las historias de sombras, con o sin ciudad viva
    comercio.update(dt,viewer,hour);
    if(!enabled)return;
    time+=dt;
    if(time<next)return;
    next=time+1/24;
    if(!mesh){
      sites=activitySites(world);
      mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshLambertMaterial(),512);
      mesh.frustumCulled=false;
      group.add(mesh);
      andantes=lote(40);quietos=lote(6,'caña');
      perros=new THREE.InstancedMesh(perroGeo(),new THREE.MeshLambertMaterial({vertexColors:true}),12);
      perros.frustumCulled=false;group.add(perros);
    }
    path=playerPath(viewer);
    perros.count=mesh.count=andantes.n=quietos.n=0;
    const wet=umbrellasOpen()>.15;
    for(const [i,s] of sites.entries()){
      if((s.x-viewer.x)**2+(s.z-viewer.z)**2>135**2||mesh.count>480)continue;
      if(s.kind==='bus'){
        if(!busInService(s.route,hour))continue;
        if(traffic.buses.some(b=>b.active&&b.wait>0&&Math.hypot(b.x-s.x,b.z-s.z)<14))s.until=time+24;
        if(time<s.until)continue;
        person(s.x,s.z,.3*Math.sin(time*.6),i);
        if(hour<10||hour>=17)person(s.x+.92,s.z,-.5,i+sites.length);
      }else if(!wet&&s.kind==='fish'){
        if(hour>=5&&hour<21&&(hour<10||hour>=17||i%2))person(s.x,s.z,0,i,0,0,'fish');
      }else if(!wet&&hour>=6&&hour<23){
        const running=s.kind==='run';
        if(running&&hour>=12&&hour<18)continue;
        const t=(time*(running?2.75:1.13)+i*13)%(2*s.run);
        const d=1+Math.min(t,2*s.run-t);
        person(s.x+s.dx*d,s.z+s.dz*d,Math.atan2(s.dx,s.dz)+(t>s.run?Math.PI:0),
          i,time*(running?9.5:4.75)+i,running?.8:.48,s.kind);
      }
    }
    for(const l of [andantes,quietos]){
      l.torso.count=l.cabeza.count=l.n;l.piernas.count=l.n*2;
      for(const m of [l.torso,l.cabeza,l.piernas]){m.visible=l.n>0;m.instanceMatrix.needsUpdate=true;}
    }
    perros.visible=perros.count>0;perros.instanceMatrix.needsUpdate=true;
    group.visible=andantes.n+quietos.n>0;
    if(group.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
  }
  return {group,comercio,update,get enabled(){return enabled;},get sites(){return sites;}};
}
