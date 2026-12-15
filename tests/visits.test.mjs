import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { flightPose } from '../src/documentary.js';
import { createAlbum, trails, films, timeStops } from '../src/visits.js';
import { NARRATIONS } from '../src/guide-text.js';
import { streamBlocks } from '../src/city.js';
import { heritageLights } from '../src/heritage-light.js';

test('las cuatro rutas tienen balizas narradas distintas dentro de cada itinerario', () => {
  assert.deepEqual(trails.map(t=>t[0]), ['Romana','Modernista','Militar','Marítima']);
  for (const [,,ids] of trails) {
    assert.ok(ids.length >= 4);
    assert.equal(new Set(ids).size,ids.length);
    for (const id of ids) assert.ok(NARRATIONS[id],id);
  }
});

test('la colección admite solo visitas reales, persiste y tolera almacenamiento bloqueado', () => {
  let data = '["teatro","ya-no-existe"]';
  const store = {getItem:()=>data,setItem:(_,s)=>{data=s;}};
  const ids = ['teatro','zulo'];
  const album = createAlbum(ids,store);
  assert.equal(album.size,1);
  for (const id of ['zulo','zulo','inventado']) album.add(id);
  assert.equal(createAlbum(ids,store).size,2);
  const local = createAlbum(ids,null);
  local.add('teatro');
  assert.ok(local.has('teatro'));
});

test('al cambiar de barrio se descarta la cola antigua y se conservan materiales y geometrías compartidas', () => {
  const b = [0,20,5000].map(x=>({x,z:0,ids:[x]}));
  const group = new THREE.Group(), rail = new THREE.BoxGeometry(), mat = new THREE.MeshBasicMaterial();
  let disposed = 0, instances = 0;
  mat.addEventListener('dispose',()=>assert.fail('material compartido'));
  rail.addEventListener('dispose',()=>assert.fail('geometría compartida'));
  const built = [];
  const stream = streamBlocks(b, ([id])=>{
    built.push(id);
    const geo = new THREE.BufferGeometry();
    geo.addEventListener('dispose',()=>disposed++);
    const balconies = new THREE.InstancedMesh(rail,mat,1);
    balconies.addEventListener('dispose',()=>instances++);
    return [new THREE.Mesh(geo,mat),balconies];
  },group);
  stream.update(b[0],500);
  assert.equal(stream.pending,1);
  stream.update(b[2],500);
  assert.deepEqual(built,[0,5000]);
  assert.equal(stream.resident,1);
  stream.update(b[0],500);
  stream.update(b[0],500);
  assert.deepEqual(built,[0,5000,0,20]);
  assert.equal(instances,2);
  assert.equal(disposed,2);
  assert.equal(group.children.length,4);
});

test('los proyectores se reutilizan y se apagan de día o lejos del centro', () => {
  const scene = new THREE.Scene();
  const light = heritageLights(scene,{heightAt:()=>1},2);
  const plaza = {x:-71,z:199};
  light.update(plaza,1);
  assert.equal(light.lamps[0].name,'Cavite');
  assert.ok(light.lamps[0].intensity>0);
  light.update(plaza,0);
  assert.ok(light.lamps.every(l=>l.intensity===0));
  light.update({x:4000,z:1000},1);
  assert.ok(light.lamps.every(l=>l.intensity===0));
  assert.equal(scene.children.length,4);
});

test('los cuatro documentales cubren cada viaje histórico exactamente una vez',()=>{
  assert.deepEqual(films.map(ids=>ids.length),[8,4,5,5]);
  assert.deepEqual(films.flat().sort(),Object.keys(timeStops).sort());
  const a={x:300,z:-100}, b={x:-400,z:1000};
  for(const dest of [a,b]){
    for(const t of [0,.5,1]){
      const pose=flightPose(a,dest,t,()=>10);
      assert.ok(pose.y>60 && Number.isFinite(pose.x+pose.z));
      if(t===1)assert.deepEqual(pose.look,[dest.x,15,dest.z]);
    }
  }
});
