// node scripts/centro-vial.mjs controls.json highways.json
// Overpass (37.5948,-1.001,37.6083,-0.966), nodos de control y vías con geometría.
import {readFileSync,writeFileSync} from 'node:fs';
const read=f=>JSON.parse(readFileSync(f));
const [nodes,ways]=process.argv.slice(2).map(read);
const {roads,origin}=read('data/cartagena.json');
const project=({lat,lon})=>[Math.round((lon-origin.lon)*1113200*Math.cos(origin.lat*Math.PI/180))/10,Math.round((origin.lat-lat)*1105740)/10];
const index=new Map(), controls=new Map(),entries=[];
for(const n of nodes.elements){
  const t=n.tags,k=t.highway;
  const code=k==='stop'||t.traffic_sign==='ES:R2'?'S':k==='give_way'||t.traffic_sign==='ES:R1'?'G':
    k==='traffic_signals'?'L':t.crossing==='no'||t.crossing==='unmarked'||t['crossing:markings']==='no'?'U':
    k==='crossing'?(t.crossing==='traffic_signals'||t['crossing:signals']==='yes'?'s':'z'):null;
  if(code)controls.set(n.id,[...project(n),code,t.direction]);
}
for(const {id,tags:t,geometry,nodes} of ways.elements){
  const p=geometry.map(project);
  const rev=t.oneway==='-1';
  if(rev)p.reverse();
  const ids=rev?[...nodes].reverse():nodes;
  const way={id,t,p,ids};
  for(let i=1;i<p.length;i++){
    const a=String(p[i-1]),b=String(p[i]);
    if(a!==b)index.set([t.highway,a,b].join(':'),way);
  }
}
let matched=0;
for(const [i,r] of roads.entries()){
  let way;
  for(let j=1;j<r.p.length&&!way;j++)way=index.get([r.k,r.p[j-1],r.p[j]].join(':'));
  if(!way)continue;
  const {t,id,ids}=way;
  matched++;
  const one=t.oneway==='-1'||['yes','true','1'].includes(t.oneway)||(!t.oneway&&t.junction==='roundabout');
  if(one!==!!r.o||(+t.lanes&&+t.lanes!==r.lanes))console.log('Revisar',id,r.n,r.lanes,t.lanes,r.o,one);
  const turns=t['turn:lanes'];
  const points=ids.filter(n=>controls.has(n)).map(n=>controls.get(n));
  if(points.length||turns||t.lanes||t.maxspeed||t.lane_markings||t.sidewalk)entries.push({i,id,sidewalk:t.sidewalk,k:r.k,a:r.p[0],turns,points,lanes:Number(t.lanes)||undefined,limit:Number(t.maxspeed)||undefined,bare:t.lane_markings==='no'||undefined});
}
const out={source:'© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright',date:nodes.osm3s.timestamp_osm_base,matched,entries};
writeFileSync('data/centro-vial.json',JSON.stringify(out)+'\n');
console.log(matched,entries.length,Object.fromEntries(['S','G','s','z','L','U'].map(c=>[c,entries.flatMap(r=>r.points).filter(p=>p[2]===c).length])));
