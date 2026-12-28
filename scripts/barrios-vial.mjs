import fs from 'node:fs';
import {inCentre} from '../src/centro-vial.js';
const read=n=>JSON.parse(fs.readFileSync(n+'.json'));
const map=read('data/cartagena');
for(const n of ['avance-costa','escombreras','algameca','costa-ampliada','barrios','rutas','palos']){
 const ext=read('data/'+n);
 map.buildings.push(...ext.buildings);map.roads.push(...ext.roads)
}

// Solo casar segmentos orientados con ambos extremos idénticos a los del mapa.
// Conservar la procedencia y no extrapolar atributos a la calle completa.
const index=new Map(),entries=[], conflicts=[];
const {origin}=map;
const project=({lat,lon})=>[Math.round((lon-origin.lon)*1113200*Math.cos(origin.lat*Math.PI/180))/10,Math.round((origin.lat-lat)*1105740)/10];
const sources={};
for(const name of fs.readdirSync('raw').filter(n=>/^osm(?:-.*)?\.json$/.test(n)&&!n.includes('navidad')).sort()){
 const data=read('raw/'+name.slice(0,-5));
 if(!data.elements)continue;
 for(const {id,tags:t,geometry} of data.elements){
   if(!t?.highway||!geometry?.length||geometry.some(p=>!p))continue;
   const p=geometry.map(project);
   if(t.oneway==='-1')p.reverse();
   for(let j=1;j<p.length;j++){
     const key=[t.highway,p[j-1],p[j]].join(':');
     if(!index.has(key))index.set(key,{t,id});
   }
   sources[name]=data.osm3s?.timestamp_osm_base;
 }
}
const areas=[];
for(const [i,r] of map.roads.entries()){
 if(['raceway','pedestrian','services'].includes(r.k)&&String(r.p[0])===String(r.p.at(-1))){
   const source=index.get([r.k,r.p[0],r.p[1]].join(':'));
   if(source&&(source.t.area==='yes'||r.k==='services'))areas.push({i,id:source.id,k:r.k,a:r.p[0]});
 }
 if(!r.p.some(([x,z])=>!inCentre(x,z))||r.t||r.span||!(/^(primary|secondary|tertiary|living_street|residential|unclassified|trunk|motorway|service)(_link)?$/.test(r.k)))continue;
 const ways=new Map();
 for(let j=1;j<r.p.length;j++){
   const way=index.get([r.k,r.p[j-1],r.p[j]].join(':'));
   if(way)ways.set(way.id,way);
 }
 if(ways.size!==1)continue;
 const [{id,t}]=ways.values();
 const one=t.oneway==='-1'||['yes','true','1'].includes(t.oneway)||(!t.oneway&&t.junction==='roundabout');
 if(one!==!!r.o||(+t.lanes&&+t.lanes!==r.lanes))conflicts.push([i,id,r.n,t.lanes,r.lanes,one,r.o]);
 const sidewalk=['both','left','right'].includes(t.sidewalk)?t.sidewalk:undefined;
 const turns=one&&r.o?t['turn:lanes']:undefined;
 const limit=Number(t.maxspeed)||undefined;
 const bare=t.lane_markings==='no'||undefined;
 const single=one&&!r.o?true:undefined;
 const lanes=Number(t.lanes)>0&&!r.lanes?Number(t.lanes):undefined;
 if(turns||limit||bare||sidewalk||single||lanes)entries.push({i,id,k:r.k,a:r.p[0],b:r.p.at(-1),sidewalk,turns,limit,bare,single,lanes});
}
console.log(entries.length,entries.filter(e=>e.sidewalk).length,entries.filter(e=>e.limit).length,conflicts.length,'diferencias de carriles o sentido');
fs.writeFileSync('data/barrios-vial.json',JSON.stringify({source:'© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright',sources,entries,areas})+'\n');
