import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {PerspectiveCamera} from '../vendor/three.module.js';
import {template,track,validate} from '../src/film-track.js';
import {unpack} from '../src/diorama/piezas.js';
import {catalogo} from '../src/diorama/catalogo.js';

for(const vertical of [false,true])test('Cine guarda la pose de cada marca · '+(vertical?'short':'documental'),()=>{
  const project=template(vertical),camera=new PerspectiveCamera();
  project.speed=2;
  const line=track(project);
  assert.equal(line.duration,vertical?6:14);
  for(const [i,t] of line.marks.entries()){
    line.pose(camera,t);
    const k=project.frames[i];
    assert.deepEqual(camera.position.toArray(),k.p);
    assert.ok(camera.quaternion.toArray().every((v,j)=>Math.abs(v-k.q[j])<1e-8));
  }
  for(let i=0;i<line.duration*30;i++){
    line.pose(camera,i/30);
    assert.ok(camera.position.y>40);
    assert.ok(Math.abs(camera.quaternion.length()-1)<1e-5);
  }
});
test('Cine rechaza proyectos vacíos, posiciones inválidas y duraciones extremas',()=>{
  const p=template();
  assert.throws(()=>validate({...p,frames:[]}));
  assert.throws(()=>validate({...p,speed:0}));
  p.frames[1].seconds=2000;
  assert.throws(()=>validate(p));
  p.frames[1].seconds=4;p.frames[2].p[0]=NaN;
  assert.throws(()=>validate(p));
});
test('Los paquetes incluyen la voz de cada idioma y las dependencias del visor',()=>{
  const {common,packs,sizes}=JSON.parse(readFileSync(new URL('../src/diorama/packs.json',import.meta.url)));
  assert.ok(common.includes('src/diorama/geometry-worker.js'));
  for(const {id} of catalogo){
    assert.ok(packs[id].includes('src/diorama/'+id+'.js'));
    for(const l of ['es','en','fr'])for(const ext of ['mp3','json'])
      assert.ok(sizes['assets/dioramas/voz/'+id+'-'+l+'.'+ext]>0);
  }
  for(const name of Object.keys(sizes))assert.ok(statSync(new URL('../'+name,import.meta.url)).size>0,name);
});
test('El Teatro Romano libera el bloque de geometría original y conserva las coordenadas',()=>{
  const data=gunzipSync(readFileSync(new URL('../assets/dioramas/teatro.bin.gz',import.meta.url)));
  const buffer=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
  const items=JSON.parse(data.toString('utf8',4,4+data.readUInt32LE()));
  const parts=unpack(buffer);
  for(const item of items){
    const geometry=parts.get(item.name)[item.lod];
    assert.equal(geometry.index.count,item.m);
    assert.equal(geometry.attributes.position.count,item.n);
    for(const attr of [...Object.values(geometry.attributes),geometry.index])assert.notEqual(attr.array.buffer,buffer);
    const x=data.readUInt16LE(4+data.readUInt32LE()+item.pos);
    assert.equal(geometry.attributes.position.getX(0),Math.fround(x*(item.size/65535)+item.lo[0]));
  }
});
