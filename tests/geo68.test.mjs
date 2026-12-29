import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {geography} from '../src/geography.js';
import {guests,portrait} from '../src/encounters.js';
import {dramas} from '../src/guide-dramas.js';

const json=f=>JSON.parse(readFileSync(f));
test('Los sectores cubren exactamente las cubiertas y respetan las huellas comerciales',()=>{
  const {buildings}=json('data/cartagena.json'),all=[],names=new Set();
  for(const key of json('data/geo68/index.json')){
    const {roofs,industry}=json('data/geo68/'+key+'.json');
    for(const [n] of [...roofs,...industry])
      assert.equal(buildings[n].p[0].map(v=>Math.floor(v/720)).join('_'),key);
    for(const [n,id,name,i] of industry){
      assert.equal(buildings[n].id,id);
      assert.ok(buildings[n].p[i]);names.add(name);
    }
    all.push(...roofs);
  }
  assert.deepEqual(all.sort((a,b)=>a[0]-b[0]),json('data/roofs.json').roofs);
  for(const name of ['Leroy Merlin','Decathlon','MediaMarkt','Kiabi','ITV Morata'])assert.ok(names.has(name));
});
test('Un salto largo descarta respuestas tardías y descarga las zonas lejanas',async()=>{
  let resolve;
  const delayed=new Promise(r=>resolve=r);
  const geo=geography(['0_0','10_0'],key=>key==='0_0'?delayed:{roofs:[[21]],industry:[[21,'w21']]});
  const first=geo.update({x:0,z:0},500);
  await geo.update({x:7350,z:0},500);
  resolve({roofs:[[7]],industry:[]});await first;
  assert.deepEqual([...geo.table.keys()],[21]);
  await geo.update({x:1,z:0},500);
  assert.deepEqual([...geo.table.keys()],[7]);
  assert.equal(geo.industry.size,0);
});
test('Diez retratos, cada uno con geometría finita, guion y voz local',()=>{
  assert.equal(Object.keys(guests).length,10);
  for(const [key] of Object.values(guests)){
    const bust=portrait(key);
    assert.ok(bust.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(dramas[key]?.length>100);
    assert.ok(statSync('assets/personajes/'+key+'-es.mp3').size>1000);
  }
});