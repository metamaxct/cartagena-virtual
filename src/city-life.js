// Small, local batches of animated visitors and waiters. All distances in metres.
import * as THREE from '../vendor/three.module.js';
import { instances, mergeParts } from './traffic.js';
import { createUmbrellas, umbrellasOpen } from './paraguas.js';
import { GALERIA_IDS } from './muelle-alfonso.js';
import { faces } from './bahia-edificios.js';
import { pointInRing, SEA_LIMIT } from './world.js';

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
const skin='#d49867', dark='#242533', white='#faf5e8';
function body(waiter) {
  const shirt=waiter?white:'#b85543';
  const parts=[
    cube(0,1.14,0,.42,.6,.26,shirt),
    cube(0,1.59,0,.255,.305,.25,skin),
    cube(0,1.74,0,.274,.1,.264,dark),
    cube(0,1.62,-.1,.268,.17,.1,dark),
    cube(0,.88,0,.42,.14,.27,dark)
  ];
  for (const side of [-1,1]) {
    const x=side*.24;
    parts.push(cube(x,1.28,.092,.119,.14,.32,shirt,.75));
    if(waiter) parts.push(cube(x,1.17,.29,.105,.1,.32,skin));
  }
  if(waiter) {
    parts.push(cube(0,.97,.14,.44,.47,.03,dark),cube(0,1.23,.39,.61,.025,.32,'#848689'));
    for(const x of [-.135,0,.135])parts.push(cube(x,1.32,.39,.09,.15,.09,'#dc9e36'),cube(x,1.4,.39,.093,.027,.093,white));
  } else {
    parts.push(cube(0,1.8,0,.39,.05,.4,'#e3bf84'),cube(0,1.22,-.19,.34,.45,.18,'#356981'));
  }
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
    const slats=[cube(0,-.5,0,1,1,.035,'#74808a')];
    for(let j=1;j<=12;j++)slats.push(cube(0,-j/12,0,1,.009,.05,'#495862'));
    const phone=[cube(0,0,.38,.234,.121,.026,dark),cube(.081,.022,.398,.033,.033,.012,'#8dc7d6')];
    for(const side of [-1,1])phone.push(cube(side*.16,-.08,.31,.095,.102,.29,skin,-.61));
    meshes={
      shops:mesh(mergeParts(slats),gates.length),
      tourists:mesh(body(false),spots.length),phones:mesh(mergeParts(phone),spots.length),
      waiters:mesh(body(true),staff.length),
      umbrellas:createUmbrellas(spots.length),
      legs:mesh(mergeParts([cube(0,-.42,0,.17,.84,.19,dark),cube(0,-.8,.051,.18,.1,.3,'#201e1c')]),2*(spots.length+staff.length))
    };
    group.add(meshes.umbrellas);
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
    const {shops,tourists,phones,waiters,legs,umbrellas}=meshes, raining=umbrellasOpen()>.02;
    const {late,serving}=visitingHours(hour,new Date().getDay());
    const near=(x,z,r=90)=>(x-car.x)**2+(z-car.z)**2<r*r;
    for(const g of gates) {
      if(!near(g.x,g.z,145))continue;
      const closed=Math.min(1,Math.max(0,(9+g.shift*.25-hour)*8,(hour-21-g.shift*.5-(late?1:0))*8));
      if(lively && g.shift===1 && hour>=15 && hour<17){base(g.x,g.y,g.z,g.angle);put(shops,0,0,0,0,g.w,2.65);continue;}
      if(closed>0){base(g.x,g.y,g.z,g.angle);put(shops,0,0,0,0,g.w,2.65*closed);}
    }
    for (const [i,p] of spots.entries()) {
      if(!near(p.x,p.z)||(!late && ((p.extra && !(lively && hour>=10 && hour<21))||hour<8||hour>=22)))continue;
      base(p.x,world.groundAt(p.x,p.z)+.065,p.z,p.angle);
      put(tourists);
      put(legs,-.11,.86);put(legs,.11,.86);
      if(raining){put(umbrellas);if(umbrellasOpen()>.5)continue;}
      const lift=Math.min(1,Math.max(0,.45+1.6*Math.sin(clock*.84+i)));
      put(phones,0,1.2+.33*lift,0,-.24*lift);
    }
    if(serving)for(const [i,[x,z,a,b]] of staff.entries()){
      if(!near(x,z))continue;
      const phase=clock*.24+i*Math.PI;
      const t=Math.max(0,Math.min(1,.5+.74*Math.sin(phase)));
      const px=x+(a-x)*t,pz=z+(b-z)*t;
      const heading=Math.atan2(a-x,b-z)+Math.acos(Math.max(-1,Math.min(1,Math.cos(phase)*2)));
      const stride=.3*Math.sin(t*Math.hypot(a-x,b-z)*Math.PI*2);
      base(px,world.groundAt(px,pz)+.065,pz,heading);
      put(waiters);put(legs,-.106,.86,0,stride);put(legs,.106,.86,0,-stride);
    }
    for(const m of batches) {
      m.visible=m.count>0;
      if(m.visible){m.instanceMatrix.needsUpdate=true;group.visible=true;}
    }
  }
  return {group,update,setLive(value){lively=value;next=0;}};
}
