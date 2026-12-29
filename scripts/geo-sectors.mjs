// Regenerar tras actualizar las huellas OSM del mapa o data/roofs.json.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {area,edgesOf} from '../src/landmarks-kit.js';
const {buildings,roads,areas}=JSON.parse(readFileSync('data/cartagena.json'));
const sectors=new Map(),dir='data/geo68/';
mkdirSync(dir,{recursive:true});
function cell(n){return zone(buildings[n].p[0]);}
function zone(point){
  const key=point.map(v=>Math.floor(v/720)).join('_');
  if(!sectors.has(key)) sectors.set(key,{roofs:[],industry:[]});
  return sectors.get(key);
}
for(const row of JSON.parse(readFileSync('data/roofs.json')).roofs)cell(row[0]).roofs.push(row);
const streets=[];
for(const r of roads)for(let i=1;i<r.p.length;i++){
  const [x,z]=r.p[i-1],[X,Z]=r.p[i];
  if(X>1350 && Z<-1600)streets.push([x,z,X-x,Z-z]);
}
// Fachada accesible con mayor frente hacia una vía.
function score({mid:[x,z],out:[ox,oz],len}){
  let nearest=150;
  for(const [a,b,u,v] of streets){
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
    const dx=a+t*u-x,dz=b+t*v-z,d=dx*dx+dz*dz;
    if(dx*ox+dz*oz>.72*Math.sqrt(d))nearest=Math.min(nearest,Math.sqrt(d));
  }
  return Math.min(60,len)/(nearest+12);
}
const skip=new Set(['r5437044','w365707981','w223858698','w223858697','w223859373']);
const range=buildings.findIndex(b=>b.id==='w24341283'),end=buildings.findIndex(b=>b.id==='r5437044');
if(range<0||end<=range)throw Error('Revisar el extracto OSM noreste');
for(let n=range;n<end;n++){
  const b=buildings[n],[x,z]=b.p[0];
  if(x<1510||z>-1820||skip.has(b.id)||b.openRoof||b.covered||b.h<3||(Math.abs(area(b.p))<105 && !b.id.startsWith("w255831")))continue;
  const storefront=!!b.n && x>=2880 && z<-2450 && z>-2950;
  const edges=edgesOf(b.p).filter(e=>e.len>=6).map(e=>{
    const inward=(3070-e.mid[0])*e.out[0]+(-2700-e.mid[1])*e.out[1];
    return [e.i,storefront ? inward*Math.min(e.len,60) : score(e)];
  }).sort((a,b)=>b[1]-a[1]);
  if(edges.length)cell(n).industry.push([n,b.id,b.n||'',edges[0][0]]);
}
// El plano de colisiones se conserva incluso al viajar sin conexión.
// Solo los datos de acabado se descargan y liberan por proximidad.
const barrios=JSON.parse(readFileSync('data/barrios.json'));
const furniture=JSON.parse(readFileSync('data/mobiliario.json'));
for(const [x,z,,name] of furniture.stops){
  if(name)(zone([x,z]).stops??=[]).push([x,z,name]);
}
for(const a of [...areas,...barrios.areas]){
  if(a.k!=='park'||a.p.length<3||Math.abs(area(a.p))<24)continue;
  const [x,z]=a.p[0];
  if(a.p.some(p=>Math.hypot(p[0]-x,p[1]-z)>310))continue;
  (zone([x,z]).gardens??=[]).push(a.p);
}
for(const b of barrios.buildings){
  if(b.h<5||b.p.length<3||Math.abs(area(b.p))<370||b.holes?.length)continue;
  (zone(b.p[0]).terraces??=[]).push(b.id);
}
for(const road of [...roads,...barrios.roads]){
  if(!road.n||road.t||road.span||road.b||road.bike||!road.w||road.w<4)continue;
  const [x,z]=road.p[0];
  const estate=x>1510&&x<3400&&z< -1820&&z> -3350&&/^(Calle |Avenida |Travesía )/.test(road.n);
  if(!estate&&!['primary','secondary','tertiary','residential'].includes(road.k))continue;
  for(let i=1;i<road.p.length;i++){
    const [a,b]=road.p[i-1],[u,v]=road.p[i];
    if(Math.hypot(a-u,b-v)<(estate?5:42))continue;
    (zone([a,b]).streets??=[]).push([a,b,u,v,road.w,Number(estate)]);
  }
}
// Reconstruir las glorietas partidas en varios arcos del plano.
const rings=roads.filter(r=>r.r&&r.p[0][0]>1500&&r.p[0][1]<-1820);
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
while(rings.length){
  const first=rings.pop(),p=first.p.slice();
  while(!same(p[0],p.at(-1))){
    const i=rings.findIndex(r=>same(r.p[0],p.at(-1)));
    if(i<0)break;
    p.push(...rings.splice(i,1)[0].p.slice(1));
  }
  if(!same(p[0],p.at(-1))||p.length<10)continue;
  const [x,z]=[0,1].map(i=>(Math.min(...p.map(v=>v[i]))+Math.max(...p.map(v=>v[i])))/2);
  const radius=Math.min(...p.map(([a,b])=>Math.hypot(x-a,z-b)))-first.w/2-.65;
  if(radius>2)(zone([x,z]).islands??=[]).push([x,z,radius]);
}
for(const [k,v] of sectors)writeFileSync(dir+k+'.json',JSON.stringify(v));
writeFileSync(dir+'index.json',JSON.stringify([...sectors.keys()]));
console.log(sectors.size,'sectores', [...sectors.values()].flatMap(s=>s.industry).length,'fachadas');