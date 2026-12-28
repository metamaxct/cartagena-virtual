// Small, local batches of animated visitors and waiters. All distances in metres.
import {makeRoom,playerPath} from './pedestrian-space.js';
import * as THREE from '../vendor/three.module.js';
import { instances, mergeParts } from './traffic.js';
import { createUmbrellas, umbrellasOpen } from './paraguas.js';
import { GALERIA_IDS } from './muelle-alfonso.js';
import { faces } from './bahia-edificios.js';
import { pointInRing, SEA_LIMIT } from './world.js';
import { torsoGeo, cabezaGeo, piernaGeo, mallaVestida, mojadas, figuraFija, persona, LLEVA, CADERA } from './figura.js';

export function visitingHours(hour, day) {
  const late = ((day === 5 || day === 6) && hour >= 18) ||
    ((day === 6 || day === 0) && hour < 2);
  return { late, serving: late || (hour >= 8 && hour < 23.5) };
}

function gallery(world) {
  const blocks = world.data.buildings.filter(b=>GALERIA_IDS.includes(b.id) && !b.gone);
  const gates = [];
  for (const b of blocks) {
    const floor = Math.max(...b.p.map(([x,z])=>world.heightAt(x,z))) + .1;
    for (const {a,b:end,len,f} of faces(b.p)) {
      if (len < 2) continue;
      const [x,,z] = f.at(len/2,0,.5);
      if (blocks.some(other=>other!==b && pointInRing(x,z,other.p))) continue;
      // Split shutters at the same mullions as the quayside storefront.
      for(let s=.2;s<len-.5;s+=2.4) {
        const w=Math.min(len-.2-s,2.4);
        const [cx,,cz]=f.at(s+w/2,0,.09);
        gates.push({x:cx,z:cz,y:floor+2.88,w:w-.09,angle:Math.atan2(a[1]-end[1],end[0]-a[0]),shift:gates.length%4});
      }
    }
  }
  return gates;
}

const cube=(x,y,z,w,h,d,color,angle=0)=>[new THREE.BoxGeometry(w,h,d).rotateX(angle).translate(x,y,z),color];
const dark='#242533', white='#faf5e8';
const camarero=(n)=>({...persona(n),camisa:white,pantalon:dark,lleva:[0,0,LLEVA.CORTO],falda:false});
// El camarero lleva la bandeja apoyada en las dos manos.
function waiterBody() {
  const parts=figuraFija(camarero(7),'delante');
  parts.push(cube(0,.94,.125,.36,.44,.02,dark),cube(0,1.243,.405,.5,.018,.3,'#848689'));
  for(const x of [-.135,0,.135])parts.push([new THREE.CylinderGeometry(.034,.028,.13,10).translate(x,1.317,.405),'#dc9e36'],[new THREE.CylinderGeometry(.035,.035,.022,10).translate(x,1.39,.405),white]);
  return mergeParts(parts);
}

export function createCityLife(scene,world) {
  const group=new THREE.Group();
  group.name='Paseantes, terrazas y galeria comercial';
  scene.add(group);
  const gates=gallery(world);
  const spots=[];
  // Aim for the actual landmarks. Discard viewpoints on roads, walls or water.
  const sights=world.data.landmarks.filter(m=>/Consistorial|Cavite|Teatro Romano|Gran Hotel|Casa Maestre|Casa Cervantes|Iglesia de la Caridad/.test(m.n));
  for(const p of [...sights,{x:-106.2,z:265},{x:120,z:372},{x:209,z:430}]) {
    for(let i=0,placed=0;i<30 && placed<3;i++) {
      const t=2.4*i,r=p.z>350?p.z-299+i%4:8+i*.87;
      const x=p.x+(p.z>350?i*3:Math.sin(t)*r),z=p.z-(p.z>350?r:Math.cos(t)*r);
      if(world.buildingAt(x,z)||world.blockedAt(x,z)||world.onRoad(x,z)||world.groundAt(x,z)<SEA_LIMIT) continue;
      spots.push({x,z,angle:Math.atan2(p.x-x,p.z-z),extra:placed===2});
      placed++;
    }
  }
  const staff=[[37,-153,44,-157],[49,-174,52,-175]];
  let meshes,clock=0,next=0,lastX=Infinity,lastZ=Infinity;
  function build() {
    const mesh=(g,n)=>{const m=instances(g,n); group.add(m);return m;};
    const vestida=(g,n,clase)=>{const m=mallaVestida(g,n,clase); m.duenos=[]; group.add(m);return m;};
    const slats=[cube(0,-.5,0,1,1,.035,'#74808a')];
    for(let j=1;j<=12;j++)slats.push(cube(0,-j/12,0,1,.009,.05,'#495862'));
    // Móvil apaisado, entre los dedos de las dos manos.
    const phone=[cube(0,1.475,.425,.155,.078,.012,dark),cube(.052,1.49,.433,.022,.022,.006,'#8dc7d6')];
    meshes={
      shops:mesh(mergeParts(slats),gates.length),
      tourists:vestida(torsoGeo('foto'),spots.length,'torso'),heads:vestida(cabezaGeo(),spots.length,'cabeza'),phones:mesh(mergeParts(phone),spots.length),
      waiters:mesh(waiterBody(),staff.length),
      umbrellas:createUmbrellas(spots.length),
      legs:vestida(piernaGeo(),2*(spots.length+staff.length),'pierna')
    };
    group.add(meshes.umbrellas);
    mojadas(meshes.tourists.datos,meshes.umbrellas.reluctance);
    return Object.values(meshes);
  }
  const obj=new THREE.Object3D(), local=new THREE.Object3D();
  const base=(x,y,z,a)=>{obj.position.set(x,y,z);obj.rotation.set(0,a,0);obj.updateMatrix();};
  function put(m,x=0,y=0,z=0,tilt=0,w=1,h=1) {
    local.position.set(x,y,z);
    local.scale.set(w,h,1);
    local.rotation.x=tilt;
    local.updateMatrix();
    m.setMatrixAt(m.count++,local.matrix.premultiply(obj.matrix));
  }
  // Las plazas se compactan: cada una se viste de nuevo solo cuando cambia de persona.
  const viste=(m,n,q)=>{ const i=m.count; if(m.duenos[i]!==n){m.duenos[i]=n;m.viste(i,q??persona(n));} };
  function andan(m,n,q,phase=0,amount=0) {
    const a=Math.sin(phase)*amount,d=Math.cos(phase)*amount*1.5;
    for(const k of [-1,1]){viste(m,n,q);m.datos.gesto.setY(m.count,Math.max(0,k*d));put(m,.095*k,CADERA,0,-k*a);}
    m.datos.gesto.needsUpdate=true;
  }
  let batches, lively=false;
  function update(dt,car,hour) {
    clock+=dt;
    if(clock<next && Math.abs(lastX-car.x)+Math.abs(lastZ-car.z)<5)return;
    lastX=car.x; lastZ=car.z;
    next=clock+1/24;
    group.visible=false;
    if(car.x < -400 || car.x > 480 || car.z < -480 || car.z > 580)return;
    batches??=build();
    for(const m of batches)m.count=0;
    const {shops,tourists,heads,phones,waiters,legs,umbrellas}=meshes, raining=umbrellasOpen()>.02;
    const {late,serving}=visitingHours(hour,new Date().getDay());
    const near=(x,z,r=90)=>(x-car.x)**2+(z-car.z)**2<r*r;
    for(const g of gates) {
      if(!near(g.x,g.z,145))continue;
      const closed=Math.min(1,Math.max(0,(9+g.shift*.25-hour)*8,(hour-21-g.shift*.5-(late?1:0))*8));
      if(lively && g.shift===1 && hour>=15 && hour<17){base(g.x,g.y,g.z,g.angle);put(shops,0,0,0,0,g.w,2.65);continue;}
      if(closed>0){base(g.x,g.y,g.z,g.angle);put(shops,0,0,0,0,g.w,2.65*closed);}
    }
    const path=playerPath(car);
    for (const [i,p] of spots.entries()) {
      if(!near(p.x,p.z)||(!late && ((p.extra && !(lively && hour>=10 && hour<21))||hour<8||hour>=22)))continue;
      const aside=makeRoom(p,p.x,p.z,path,1/24,world);
      const x=p.x+(aside?.x??0),z=p.z+(aside?.z??0);
      base(x,world.groundAt(x,z)+.065,z,aside?.heading??p.angle+.12*Math.sin(clock*.5+i*2));
      const n=500+i,slot=tourists.count;
      viste(tourists,n);viste(heads,n);put(tourists);put(heads);
      andan(legs,n,undefined,aside?.phase,aside?.moving ? .58 : 0);
      if(raining){umbrellas.viste(slot,persona(n));put(umbrellas);if(umbrellasOpen()>umbrellas.reluctance[slot])continue;}
      put(phones);
    }
    if(serving)for(const [i,[x,z,a,b]] of staff.entries()){
      if(!near(x,z))continue;
      const phase=clock*.24+i*Math.PI;
      const t=Math.max(0,Math.min(1,.5+.74*Math.sin(phase)));
      let px=x+(a-x)*t,pz=z+(b-z)*t;
      const aside=makeRoom(staff[i],px,pz,path,1/24,world);
      if(aside){px+=aside.x;pz+=aside.z;}
      const heading=Math.atan2(a-x,b-z)+Math.acos(Math.max(-1,Math.min(1,Math.cos(phase)*2)));
      base(px,world.groundAt(px,pz)+.065,pz,aside?.heading??heading);
      put(waiters);andan(legs,-1,camarero(7),t*Math.hypot(a-x,b-z)*4.2,t>0&&t<1?.45:0);
    }
    for(const m of batches) {
      m.visible=m.count>0;
      if(m.visible){m.instanceMatrix.needsUpdate=true;group.visible=true;}
    }
  }
  return {group,update,setLive(value){lively=value;next=0;}};
}
