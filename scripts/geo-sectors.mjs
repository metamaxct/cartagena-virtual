// Regenerar tras actualizar las huellas OSM del mapa o data/roofs.json.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {area,edgesOf} from '../src/landmarks-kit.js';
const {buildings,roads}=JSON.parse(readFileSync('data/cartagena.json'));
const sectors=new Map(),dir='data/geo68/';
mkdirSync(dir,{recursive:true});
function cell(n){
  const key=buildings[n].p[0].map(v=>Math.floor(v/720)).join('_');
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
for(const [k,v] of sectors)writeFileSync(dir+k+'.json',JSON.stringify(v));
writeFileSync(dir+'index.json',JSON.stringify([...sectors.keys()]));
console.log(sectors.size,'sectores', [...sectors.values()].flatMap(s=>s.industry).length,'fachadas');