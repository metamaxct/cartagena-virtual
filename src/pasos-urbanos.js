import {prepareCovered} from './accesos-cubiertos.js';
import {pointInRing,segmentDistance} from './world.js';

// Los extremos de cada tramo de Formentera son vértices compartidos con
// las dos caras del bloque. No extrapolar un túnel a garajes ni a plazas.
const formentera=new Set(['w273170064','w273170093','w273170086','w273170095']);
// building=roof en OSM con paso de vehículos bajo cubierta.
const openRoofs=new Set(["w223186233",
  "w255831553",
  "w255710870",
  "w255831514",
  "w255831544",
  "w255831554",
  "w1318056153",
  "w167317484",
  "w1318055655",
  "w1250605252",
  "w255831568",
  "w258685622",
  "w272019772"]);
export function preparePassages(map){
  prepareCovered(map);
  const blocks=new Map();
  for(const b of map.buildings){
    if(formentera.has(b.id))blocks.set(b.id,b);
    if(openRoofs.has(b.id)&&!b.gone)b.openRoof=true;
  }
  for(const road of map.roads){
    if(road.n!=='Calle Formentera'||road.p.length!==2)continue;
    for(const b of blocks.values()){
      const ends=road.p.map(([x,z])=>b.p.findIndex(([a,c])=>a===x&&c===z));
      if(ends.includes(-1)||b.h<5||b.gone)continue;
      b.passage={ends,half:road.w/2+.12};
    }
  }
  // Dos fuentes describen el mismo contorno con distinto número de puntos.
  // El índice de cada parcela se conserva para el editor.
  for(const [keep,hide] of [['c70498','c70492'],...['c83351','c83352','c83353','c83354'].map(id=>['w371510547',id])]){
    const a=map.buildings.find(b=>b.id===keep),b=map.buildings.find(b=>b.id===hide);
    if(!a||!b||a.gone||b.gone)continue;
    const matches=(from,to)=>from.p.every(([x,z])=>pointInRing(x,z,to.p)||
      to.p.some((p,i)=>segmentDistance(x,z,p,to.p[(i+1)%to.p.length]).d<.3));
    if(matches(b,a))b.gone=true;
  }
}

export function passageGeometry(building,world,base,top,out){
  const {ends,half}=building.passage,ring=building.p;
  const cuts=new Map();
  const level=Math.max(...ends.map(j=>world.groundAt(...ring[j])))+4.1;
  if(top-level<.3)return null;
  const mouths=ends.map((j,k)=>{
    const [x,z]=ring[j], [u,v]=ring[ends[1-k]];
    const sides=[-1,1].map(dir=>{
      const i=(j+dir+ring.length)%ring.length,[a,b]=ring[i];
      const ratio=half/Math.hypot(a-x,b-z);
      cuts.set(dir===1?j:i,dir===1?[ratio,1]:[0,1-ratio]);
      return [x+(a-x)*ratio,z+(b-z)*ratio,(a-x)*(v-z)-(b-z)*(u-x)];
    });
    sides.sort((a,b)=>(a[2]-b[2])*(k===0?1:-1));
    return sides;
  });
  if(cuts.size!==4||[...cuts.values()].some(([a,b])=>b-a<.02))return null;
  const [a,b]=mouths;
  const face=(p,q,r,s,color)=>{
    for(const v of [p,q,r,p,r,s])out.vertex(v[0],v[1],v[2],color);
  };
  const at=([x,z],y)=>[x,y,z];
  const inner={r:.49,g:.46,b:.41};
  for(let i=0;i<2;i++)face(at(a[i],base),at(b[i],base),at(b[i],level),at(a[i],level),inner);
  const mid=ends.map(j=>ring[j]);
  for(let i=0;i<2;i++)face(at(a[i],level),at(b[i],level),at(mid[1],level),at(mid[0],level),inner);
  return {cuts,level};
}
