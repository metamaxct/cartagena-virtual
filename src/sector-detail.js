import * as THREE from '../vendor/three.module.js';
import {mesher,frame,box,lathe,quad,noise,centroid,edgesOf} from './landmarks-kit.js';
import {pointInRing} from './world.js';
import {buildingSpan} from './city.js';

function parked(m,world,{x,z,u,v}){
  const n=noise(x,z),y=world.heightAt(x,z)+.07;
  const f=frame([x,z],u,n<.5?v:[-v[0],-v[1]]);
  const paint=['#d9dcda','#b4c1c9','#37444f','#dddcd5','#a44035','#34516c','#717472'][Math.floor(n*7)];
  const h=n<.32?1.52:1.28,l=n<.32?2.08:1.84;
  box(m,f,-.86,.86,y+.23,y+.81,-l,l,paint);
  box(m,f,-.77,.77,y+.81,y+h,-l+.32,l-.79,'#283d4b');
  box(m,f,-.78,.78,y+h,y+h+.09,-l+.3,l-.78,paint);
  for(const s of [-1,1]){
    for(const t of [-1.17,1.17])box(m,f,s*.82-.08,s*.82+.08,y,y+.49,t-.27,t+.27,'#25272a');
    box(m,f,s*.77-.025,s*.77+.025,y+.81,y+h,-.25,-.11,paint);
    for(const t of [-1,1])box(m,f,s*.59-.17,s*.59+.17,y+.52,y+.71,t*l-.025,t*l+.025,t===1?'#e6edf2':'#ac3834');
  }
}

// Las aceras se interrumpen en las bocacalles y ante los accesos a las naves.
function streets(m,w,[x,z,a,b,width,estate]){
  const L=Math.hypot(a-x,b-z),dx=(a-x)/L,dz=(b-z)/L;
  const hit=w.nearestRoad((x+a)/2,(z+b)/2,0);
  if(!hit||hit.d>1||hit.road.t||hit.road.b||hit.road.span)return;
  const r=hit.road,half=r.w/2;
  if(Math.abs(r.w-width)>1)return;
  for(const s of [-1,1]){
    const f=frame([x,z],[dx,dz],[-s*dz,s*dx]);
    const at=(d,t,h)=>{
      const [u,,v]=f.at(d,0,t);
      return [u,Math.max(w.heightAt(u,v),w.decks.own(r,u,v)??-Infinity)+h,v];
    };
    if(estate){
      for(let d=1.5;d<L-2;d+=3){
        const end=Math.min(L-1.5,d+3);
        const p=at(d,half+.15,.19),q=at(end,half+.15,.19);
        const c=at(end,half+1.85,.19),e=at(d,half+1.85,.19);
        if([p,q,c,e].some(([X,,Z])=>w.onRoad(X,Z)||w.buildingAt(X,Z)))continue;
        if(Math.max(Math.abs(p[1]-e[1]),Math.abs(q[1]-c[1]))>.65)continue;
        quad(m,p,q,c,e,'#bcafa0');
        quad(m,p,q,at(end,half+.15,.01),at(d,half+.15,.01),'#918879');
        quad(m,p,q,at(end,half+.32,.2),at(d,half+.32,.2),'#ddd4bf');
      }
    }
    // Rejillas junto al bordillo, fuera de las rodadas.
    if(L<28||half<2.8)continue;
    const d=L*(s>0?.37:.64);
    const [u,,v]=at(d,half-.33,0);
    if(!w.onRoad(u,v)||w.buildingAt(u,v))continue;
    const y=w.groundAt(u,v)+.15;
    box(m,f,d-.34,d+.34,y-.05,y,half-.54,half-.12,'#515453');
    for(let i=-2;i<=2;i++)box(m,f,d+i*.11-.025,d+i*.11+.025,y,y+.01,half-.49,half-.17,'#272e31');
  }
}

function garden(m,w,ring){
  const [a,b]=centroid(ring);
  for(let i=0;i<Math.min(15,ring.length);i++){
    const [x,z]=ring[Math.floor(i*ring.length/Math.min(15,ring.length))];
    const d=Math.hypot(x-a,z-b);
    if(d<3)continue;
    const u=x+(a-x)*1.6/d,v=z+(b-z)*1.6/d;
    if(!pointInRing(u,v,ring)||w.onRoad(u,v)||w.buildingAt(u,v)||w.obstacleAt(u,v)||
       w.clearance?.distance(u,v)<1||w.heightAt(u,v)<.5)continue;
    const y=w.heightAt(u,v),seed=noise(u,v);
    for(let k=0;k<3;k++){
      const r=.32+noise(i,k)*.29,X=u+.42*Math.cos(k*2.1),Z=v+.42*Math.sin(k*2.1);
      lathe(m,X,Z,[[.13,y-.08],[r,y+.25],[r*.67,y+r],[0,y+r+.12]],6,
        ['#637e46','#8a9656','#577551'][k]);
      if(seed>.54)lathe(m,X,Z,[[.1,y+r+.03],[.13,y+r+.15],[0,y+r+.24]],5,seed>.79?'#dea35c':'#bd6280');
    }
  }
}

function island(m,w,[x,z,r]){
  if(w.onRoad(x,z)||w.buildingAt(x,z))return;
  const at=(i,d,h)=>{
    const a=i*Math.PI/18,u=x+d*Math.cos(a),v=z+d*Math.sin(a);
    return [u,w.groundAt(u,v)+h,v];
  };
  for(let i=0;i<36;i++){
    const a=at(i,r,.235),b=at(i+1,r,.235);
    if(w.onRoad(a[0],a[2])||w.onRoad(b[0],b[2]))continue;
    quad(m,a,b,at(i+1,r,0),at(i,r,0),'#ada698');
    quad(m,a,b,at(i+1,r-.33,.235),at(i,r-.33,.235),'#d9d4c4');
    for(let j=0;j<4;j++){
      const outer=(r-.33)*(1-j/4),inner=(r-.33)*(1-(j+1)/4);
      const c=at(i,outer,.18),d=at(i+1,outer,.18),e=at(i+1,inner,.18);
      const tone=j===0?'#b99973':'#7a894f';
      m.tri(c,d,e,tone);
      if(j<3)m.tri(c,e,at(i,inner,.18),tone);
    }
    if(i%2===0){
      const [u,y,v]=at(i,r*.63,.18);
      if(w.obstacleAt(u,v)||w.onRoad(u,v))continue;
      lathe(m,u,v,[[.25,y],[.55,y+.37],[.36,y+.69],[0,y+.76]],7,'#536c3d');
      for(let k=0;k<4;k++)lathe(m,u+.27*Math.sin(k*1.6),v+.27*Math.cos(k*1.6),
        [[.07,y+.61],[.14,y+.72],[0,y+.83]],5,i%4?'#d8a75d':'#ba5164');
    }
  }
}

export function sectorDetail(scene,w,geo,malls,roadside){
  const sites=new Map(w.data.buildings.map(b=>[b.id,b]));
  const stops=roadside.userData.stopFrames;
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const meshes=new Map(),queue=new Map();
  const cars=malls.userData.parking??[];
  function build(key,data){
    const m=mesher();
    for(const ring of data.islands??[])island(m,w,ring);
    for(const row of data.streets??[])streets(m,w,row);
    for(const ring of data.gardens??[])garden(m,w,ring);
    for(const id of data.terraces??[]){
      const b=sites.get(id);
      if(!b||b.gone||b.passage||b.covered||b.cave||b.openRoof||b.roofRise)continue;
      const {top}=buildingSpan(w,b);
      for(const {f,len} of edgesOf(b.p))if(len>2)
        box(m,f,0,len,top-.02,top+.29,-.18,0,'#b8b2a5');
    }
    for(const [x,z] of data.stops??[]){
      const stop=stops?.get(x+','+z);
      if(!stop)continue;
      const {f,y,kind}=stop,t=kind==='shelter' ? .69 : 0;
      box(m,f,-.18,.18,y+1.23,y+1.87,t-.075,t+.075,'#29546a');
      box(m,f,-.15,.15,y+1.27,y+1.78,t-.08,t+.08,'#f3f1df');
      for(let i=0;i<5;i++)box(m,f,-.105,.105,y+1.36+i*.08,y+1.38+i*.08,t-.086,t+.086,'#647888');
    }
    if(key==='parking')for(const slot of cars)parked(m,w,slot);
    if(!m.triangles())return;
    const mesh=new THREE.Mesh(m.geometry().deleteAttribute('uv'),material);
    mesh.name='Detalle urbano '+key;
    mesh.receiveShadow=true;mesh.updateMatrix();mesh.matrixAutoUpdate=false;
    scene.add(mesh);meshes.set(key,mesh);
  }
  geo.subscribe((key,data,added)=>{
    if(added)queue.set(key,data);
    else{
      queue.delete(key);
      const old=meshes.get(key);
      if(old){scene.remove(old);old.geometry.dispose();meshes.delete(key);}
    }
  });
  // El estacionamiento tiene colisiones permanentes. Dibujarlo aun si
  // el navegador perdió la conexión al llegar al parque comercial.
  function parking(pos,radius){
    const d=(pos.x-3072)**2+(pos.z+2686)**2,old=meshes.get('parking');
    if(!old && cars.length && d<(radius+340)**2)build('parking',{});
    if(old && d>(radius+640)**2){
      scene.remove(old);old.geometry.dispose();meshes.delete('parking');
    }
  }
  return {meshes,queue,parking,update(limit=1){
    for(const [key,data] of queue){
      queue.delete(key);build(key,data);
      if(--limit<=0)break;
    }
  }};
}