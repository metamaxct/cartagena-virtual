import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as THREE from '../vendor/three.module.js';
import {assembleDistricts} from '../src/district-loader.js';
import {crossingTime} from '../src/streetlife.js';
import {passingClearance} from '../src/traffic-rules.js';
import {attachOcclusion,staticOcclusion} from '../src/static-ao.js';
import {contactLight} from '../src/contact-light.js';
import {createSurroundings,finish} from '../src/acabado.js';

test('los sectores reconstruyen íntegros los barrios, incluidos orden e identificadores',async()=>{
  let concurrent=0,max=0;
  const data=await assembleDistricts(async id=>{
    max=Math.max(max,++concurrent);
    await new Promise(resolve=>setTimeout(resolve,id%2));
    concurrent--;
    return JSON.parse(gunzipSync(readFileSync(new URL('../data/sectores/b1-'+id+'.bin',import.meta.url))));
  });
  assert.equal(max,2);
  assert.deepEqual(data,JSON.parse(readFileSync(new URL('../data/barrios.json',import.meta.url))));
});

test('un sector duplicado o ausente no llega al mapa',async()=>{
  await assert.rejects(assembleDistricts(async i=>i?[[0,{p:[[1,2]]}]]:{count:6}),/inválido/);
  await assert.rejects(assembleDistricts(async i=>i?[]:{count:6}),/Faltan/);
});

test('un peatón espera si falta tiempo para cruzar antes del verde',()=>{
  const c={length:10,signals:[{state:0,redSeconds:13},{state:0,redSeconds:9}]};
  assert.equal(crossingTime(c,1),false);
  assert.equal(crossingTime(c,1.3),true);
  c.signals[0].state=2;
  assert.equal(crossingTime(c,1.3),false);
});

test('el adelantamiento exige espacio de retorno y paso peatonal despejado',()=>{
  const car={s:2,hl:2,cruise:16,v:12,x:1,y:0,z:0,fx:1,fz:0};
  const slow={s:16,hl:2,cruise:8,v:6};
  assert.equal(passingClearance(car,slow,[]),true);
  assert.equal(passingClearance(car,{...slow,cruise:11},[]),false);
  assert.equal(passingClearance(car,slow,[{active:true,crossing:{x:70,z:0},y:0}]),false);
});

test('la oclusión precalculada respeta los materiales personalizados',()=>{
  const mat=new THREE.MeshLambertMaterial();
  attachOcclusion(mat);
  assert.equal(mat.onBeforeCompile,staticOcclusion);
  const own=()=>{};
  mat.onBeforeCompile=own;
  attachOcclusion(mat);
  assert.equal(mat.onBeforeCompile,own);
});

test('cuatro contactos bajo las ruedas cercanas, sin duplicar la sombra a distancia',()=>{
  const scene=new THREE.Scene(),old=finish.grade.w;
  try{
    finish.grade.w=2;
    const update=contactLight(scene,{},[],[],[]);
    const car={x:0,z:0,heading:0,spec:{half:[.8,2]}};
    for(const [x,count] of [[0,5],[90,1]]){
      update({x,z:0},car,new THREE.Object3D(),0,1);
      const shade=scene.getObjectByName('Sombras de contacto');
      assert.equal(shade.count,count);
      assert.equal(shade.instanceMatrix.updateRanges[0].count,count*16);
    }
  }finally{finish.grade.w=old;}
});

test('la caché del relieve conserva las sombras al moverse y al saltar de barrio',()=>{
  let reads=0;
  const world={data:{buildings:[]},heightAt(x,z){reads++;return (x+2*z)%35;}};
  const move=createSurroundings(world,[],()=>0);
  const buffer=THREE.ShaderLib.lambert.uniforms.cvMap.value.image.data;
  move({x:0,z:0},true);
  for(const [x,z] of [[64,0],[-32,-84],[42,102],[1300,600]]){
    reads=0;
    move({x,z},true);
    if(x<1000)assert.ok(reads>0 && reads<256*256);
    const cached=buffer.slice();
    createSurroundings(world,[],()=>0)({x,z},true);
    assert.deepEqual(buffer,cached);
  }
});
