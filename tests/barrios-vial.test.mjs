import {coveredGeometry} from '../src/accesos-cubiertos.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createWorld,applyHeights,carBlocked,isDrivable} from '../src/world.js';
import {extendMap} from '../src/map-extension.js';
import {prepareCentre,inCentre,curbClipper} from '../src/centro-vial.js';
import {preparePassages,passageGeometry} from '../src/pasos-urbanos.js';
import {clearGisbert,drawReference,referenceFront} from '../src/frentes-revisados.js';
import {laneLayout,planMarkings} from '../src/markings.js';
import {planStreets} from '../src/street-plan.js';
import {buildingSpan,canopyGeometry} from '../src/city.js';
import {parkingStripeFits} from '../src/centros-comerciales.js';
import {mesher} from '../src/landmarks-kit.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const map=read('cartagena'),marks=read('marks'),districts=read('barrios-vial');
for(const name of ['avance-costa','escombreras','algameca','costa-ampliada','barrios','rutas','palos'])extendMap(map,read(name));
applyHeights(map.buildings,read('heights').heights);
marks.nodes=read('mobiliario').crossings;
const previous=map.roads.map(r=>JSON.stringify(r.p));
prepareCentre(map,marks,read('centro-vial'),districts);
preparePassages(map);
clearGisbert(map);
const world=createWorld(map);

test('barrios y costa conservan los sentidos y las señales se apoyan fuera de la vía',()=>{
  const streets=planStreets(map,marks.controls);
  const p=planMarkings(world,marks,{platforms:streets.platforms});
  assert.ok(p.paths.length>7000);
  assert.ok(p.zebras.filter(z=>!inCentre(z.x,z.z)).length>1500);
  assert.ok(p.zebras.every(z=>z.source==='osm'));
  for(const entry of districts.entries){
    const road=map.roads[entry.i];
    assert.ok(marks.controls.has(road));
    if(entry.single)assert.ok(road.o);
    if(entry.lanes)assert.equal(road.lanes,entry.lanes);
  }
  for(const path of p.paths){
    const l=laneLayout(path.road);
    assert.ok(l.n===1||l.width>=2.5);
  }
  for(const s of p.signs)assert.ok(!world.onRoad(s.x,s.z)&&!world.buildingAt(s.x,s.z));
  for(const a of p.arrows)assert.ok(!a.path.zebras.some(z=>Math.abs(a.s-z.s)<z.depth/2+1.3));
  console.log(p.paths.length,'vías',p.zebras.length,'pasos',p.signs.length,'señales',p.arrows.length,'flechas');
});

test('Formentera tiene cuatro pasos con dos bocas, techo y gálibo libre',()=>{
  const blocks=map.buildings.filter(b=>b.passage);
  assert.equal(blocks.length,4);
  for(const b of blocks){
    const [a,c]=b.passage.ends.map(i=>b.p[i]);
    const {base,top}=buildingSpan(world,b);
    let count=0;
    const pass=passageGeometry(b,world,base,top,{vertex(){count++}});
    assert.equal(pass.cuts.size,4);
    assert.equal(count,24);
    for(let i=0;i<=30;i++){
      const x=a[0]+(c[0]-a[0])*i/30,z=a[1]+(c[1]-a[1])*i/30;
      assert.ok(pass.level-world.groundAt(x,z)>3.8);
      assert.ok(!world.buildingAt(x,z));
      assert.ok(!carBlocked(world,x,z,Math.atan2(c[0]-a[0],c[1]-a[1])));
    }
  }
  assert.equal(map.buildings.filter(b=>b.gone&&['c70492','c83351','c83352','c83353','c83354'].includes(b.id)).length,5);
});

test('los cuatro inmuebles con referencias producen geometría finita',()=>{
  for(const i of [19,177,367,557,1286,1292,2606]){
    const b=map.buildings[i],{base,low,top}=buildingSpan(world,b),m=mesher();
    for(let j=0;j<b.p.length;j++)if(referenceFront(b.id,j))drawReference(m,b,j,base,low,top);
    assert.ok(m.triangles()>50);
    assert.ok(m.geometry().attributes.position.array.every(Number.isFinite));
  }
});

test('se recortan aceras exteriores y no se pinta una plaza sobre el pasillo de circulación',()=>{
  const clip=curbClipper([{k:'residential',p:[[4000,0],[4000,12]],w:6}],new Set());
  const parts=clip([[3994,1,3],[4006,1,3],[4006,1,5],[3994,1,5]]);
  assert.equal(parts.length,2);
  assert.ok(parts.flat().every(([x])=>Math.abs(x-4000)>=3));
  assert.equal(parkingStripeFits([0,0],[0,5],(x,z)=>Math.abs(z-2.5)>.4),false);
  assert.ok(parkingStripeFits([0,0],[0,5],()=>true));
});


test('las cubiertas abiertas tienen techo y permiten el paso',()=>{
  const roofs=map.buildings.filter(b=>b.openRoof);
  assert.equal(roofs.length,13);
  for(const b of roofs){
    let vertices=0;
    canopyGeometry(b,world,{vertex(x,y,z){
      assert.ok(Number.isFinite(x+y+z));
      vertices++;
    }},{r:1,g:1,b:1});
    assert.ok(vertices>6*b.p.length,b.id);
    const x=b.p.reduce((s,p)=>s+p[0],0)/b.p.length,z=b.p.reduce((s,p)=>s+p[1],0)/b.p.length;
    assert.notEqual(world.buildingAt(x,z),b);
  }
});

test('los ejes ajustados y sus ramales quedan libres de fachadas',()=>{
  const moved=map.roads.filter((r,i)=>JSON.stringify(r.p)!==previous[i]);
  assert.equal(moved.length,29);
  for(const r of moved.filter(r=>r.e)){
    const count=r.p.slice(1).reduce((sum,[x,z],i)=>sum+Math.ceil(Math.hypot(x-r.p[i][0],z-r.p[i][1])/4),1);
    assert.equal(r.e.length,count,r.n);
  }
  for(const r of moved)for(let i=1;i<r.p.length;i++){
    const [x,z]=r.p[i-1],[u,v]=r.p[i],n=Math.ceil(Math.hypot(u-x,v-z)*4);
    for(let k=0;k<=n;k++)assert.ok(!world.buildingAt(x+(u-x)*k/n,z+(v-z)*k/n),r.n);
  }
});

test('un perímetro de área no actúa como eje de carretera',()=>{
  for(const i of [9942,10355,11187,2002,1475]){
    assert.ok(map.roads[i].areaBoundary);
    assert.ok(!isDrivable(map.roads[i]));
  }
  assert.ok(isDrivable(map.roads[3187]));
});

test('los ocho accesos recortan las paredes y dejan transitable el eje bajo techo',()=>{
  const blocks=map.buildings.filter(b=>b.covered);
  assert.equal(blocks.length,8);
  for(const b of blocks){
    let vertices=0;
    const {base,top}=buildingSpan(world,b);
    const {outside,level}=coveredGeometry(b,world,base,top,{vertex(x,y,z){
      assert.ok(Number.isFinite(x+y+z));vertices++;
    }});
    assert.ok(vertices>0&&level<top);
    assert.ok(outside.get(b.p).some(parts=>parts.length!==1||parts[0][0]>0||parts[0][1]<1),b.id);
  }
  for(const i of [3195,3196,5643,7051,5656,5613,5558,5560,4245,4246,4247,3187]){
    const r=map.roads[i];
    for(let j=1;j<r.p.length;j++){
      const [x,z]=r.p[j-1],[u,v]=r.p[j];
      for(let k=0;k<=100;k++)assert.ok(!world.buildingAt(x+(u-x)*k/100,z+(v-z)*k/100),String(i));
    }
  }
});
