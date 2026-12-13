import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createTheatre } from '../src/roman-theatre.js';
import { cues } from '../src/time-cues.js';
import { cues as romanCues } from '../src/roman-cues.js';
import { createRomanStop } from '../src/roman-stops.js';
import { timeStops, trails } from '../src/visits.js';
import { NARRATIONS } from '../src/guide-text.js';

test('toda la ruta romana tiene viaje y las escenas adicionales liberan sus recursos',()=>{
  assert.ok(trails[0][2].every(id=>Object.hasOwn(timeStops,id)));
  assert.deepEqual(Object.keys(romanCues).sort(),Object.keys(timeStops).filter(id=>id!=='teatro').sort());
  for(const id of Object.keys(romanCues)){
    assert.ok(NARRATIONS[id]);
    const view=createRomanStop(id);
    const initial=view.camera.position.clone();
    view.perform(.5);
    assert.ok(view.camera.position.distanceTo(initial)>1);
    view.perform(0);
    assert.ok(view.camera.position.distanceTo(initial)<.001);
    for(const dir of [-1,1]){
      for(let i=0;i<100;i++)view.move(dir,dir,.08);
      assert.ok(view.camera.position.toArray().every(Number.isFinite));
    }
    const meshes=view.scene.children.filter(node=>node.isInstancedMesh);
    assert.ok(meshes.length>0 && meshes.length<=5);
    let disposed=0;
    for(const mesh of meshes)mesh.addEventListener('dispose',()=>disposed++);
    view.dispose();
    assert.equal(disposed,meshes.length);
  }
});

test('el teatro mantiene la cámara dentro del graderío y libera los lotes de geometría',()=>{
  const view=createTheatre();
  for(const direction of [1,-1]){
    for(let i=0;i<200;i++)view.move(direction,direction,.05);
    const {x,y,z}=view.camera.position;
    assert.ok(z>0 && y>1 && Math.hypot(x,z)<=39.01);
  }
  const meshes=view.scene.children.filter(node=>node.isInstancedMesh);
  assert.ok(meshes.length>0 && meshes.length<=5);
  let disposed=0;
  for(const m of meshes)m.geometry.addEventListener('dispose',()=>disposed++);
  view.dispose();
  assert.equal(disposed,meshes.length);
});

for(const [id,tracks] of Object.entries({teatro:cues,...romanCues})){
test(id+' tiene cuatro pistas con subtítulos temporizados',()=>{
  assert.deepEqual(Object.keys(tracks).sort(),['en','es','es-cercana','fr']);
  for(const [key,lines] of Object.entries(tracks)){
    const audio=readFileSync(new URL('../assets/time-tour/'+(id==='teatro'?'':id+'/')+key+'.mp3',import.meta.url));
    assert.equal(audio.toString('ascii',0,3),'ID3');
    assert.equal(lines[0][0],0);
    assert.ok(lines.slice(0,-1).every(([,line])=>line.trim().length));
    assert.ok(lines.slice(1).every(([start],i)=>start>lines[i][0]));
    const [end,text]=lines.at(-1);
    assert.equal(text,'');
    assert.ok(end>=20 && end<=30 && Math.abs(audio.length/12000-end)<.25);
  }
});
}
