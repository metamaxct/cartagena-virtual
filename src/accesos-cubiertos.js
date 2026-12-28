import {ShapeUtils,Vector2} from '../vendor/three.module.js';
import {pointInRing} from './world.js';

// Tramos identificados en el extracto local de OSM como túnel, capa inferior
// o pasillo de parking. Los recortes se limitan al inmueble correspondiente.
// Se aproxima el paso en planta baja sin simular una rampa subterránea.
const access=new Map([
  ['w221250099',[3195,3196]],['w225003251',[5643]],['w255831556',[7051]],
  ['w221400851',[5656]],['w255831512',[5613]],['w255710868',[5558,5560]],
  ['w266910433',[4245,4246,4247]],['w273851844',[3187]],
]);

export function prepareCovered(map){
  for(const b of map.buildings){
    const ids=access.get(b.id);
    if(!ids||b.gone)continue;
    const boxes=[];
    for(const id of ids){
      const road=map.roads[id];
      if(!road||!['pedestrian','service'].includes(road.k))continue;
      for(let j=1;j<road.p.length;j++){
        const [x,z]=road.p[j-1],[u,v]=road.p[j],len=Math.hypot(u-x,v-z);
        if(len<.1)continue;
        const a=(u-x)/len,c=(v-z)/len,w=road.w/2+.18;
        const at=(s,t)=>[x+a*s-c*t,z+c*s+a*t];
        boxes.push([at(-w,-w),at(len+w,-w),at(len+w,w),at(-w,w)]);
      }
    }
    if(boxes.length)b.covered=boxes;
  }
}

// Partir cada arista por los cruces con los otros contornos. Se conservan
// las paredes exteriores no tapadas y el perímetro interior de la unión.
function intervals([x,z],[u,v],rings,accept){
  const stops=[0,1],dx=u-x,dz=v-z;
  for(const ring of rings)for(let i=0;i<ring.length;i++){
    const [a,c]=ring[i],[p,q]=ring[(i+1)%ring.length],ex=p-a,ez=q-c;
    const det=dx*ez-dz*ex;
    if(Math.abs(det)<1e-8)continue;
    const t=((a-x)*ez-(c-z)*ex)/det,k=((a-x)*dz-(c-z)*dx)/det;
    if(t>0&&t<1&&k>=-1e-7&&k<=1.0000001)stops.push(t);
  }
  stops.sort((a,b)=>a-b);
  const parts=[];
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i],m=(a+b)/2;
    if(b-a>1e-6&&accept(x+m*dx,z+m*dz))parts.push([a,b]);
  }
  return parts;
}

export function coveredGeometry(b,world,base,top,out){
  const rings=[b.p,...(b.holes??[])],boxes=b.covered;
  const level=Math.min(top-.35,Math.max(...b.p.map(([x,z])=>world.groundAt(x,z)))+3.8);
  const outside=new Map(),paint={r:.38,g:.37,b:.34};
  for(const ring of rings)outside.set(ring,ring.map((p,i)=>
    intervals(p,ring[(i+1)%ring.length],boxes,(x,z)=>!boxes.some(box=>pointInRing(x,z,box)))));
  for(const box of boxes){
    const others=boxes.filter(o=>o!==box);
    for(const [i,[x,z]] of box.entries()){
      const [u,v]=box[(i+1)%4];
      const parts=intervals([x,z],[u,v],[...rings,...others],(a,c)=>
        pointInRing(a,c,b.p)&&!b.holes?.some(h=>pointInRing(a,c,h))&&!others.some(o=>pointInRing(a,c,o)));
      for(const [l,r] of parts)for(const [t,h] of [[l,base],[r,base],[r,level],[l,base],[r,level],[l,level]])
        out.vertex(x+t*(u-x),h,z+t*(v-z),paint);
    }
  }
  const [outline,...holes]=rings.map(r=>r.map(([x,z])=>new Vector2(x,z)));
  const faces=ShapeUtils.triangulateShape(outline,holes),points=[...outline,...holes.flat()];
  for(const face of faces)for(const i of face)out.vertex(points[i].x,level,points[i].y,paint);
  return {level,outside};
}
