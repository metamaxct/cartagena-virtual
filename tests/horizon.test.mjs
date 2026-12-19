import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {streamGround} from '../src/city.js';
import {createSea} from '../src/sea.js';

test('Un salto de cámara carga el relieve sin agotar la cola de calles', () => {
  const built = [];
  const tiles = new Map(['0,0','1,0','2,0','25,0'].map(key => [key,key]));
  const ground = streamGround({tiles, build:()=>[]}, {
    tiles, build:key=>{ built.push(key); return []; }
  }, new THREE.Group());
  ground.update({x:0,z:0},800,0);
  assert.ok(built.includes('2,0'));
  assert.ok(!built.includes('25,0'));
  assert.equal(ground.reliefPending,0);
  assert.ok(ground.pending > 0);
  ground.update({x:10100,z:0},800,0);
  assert.ok(built.includes('25,0'));
  assert.equal(ground.reliefPending,0);
});

test('El reflejo se mantiene al cruzar 85 m en todas las calidades y reutiliza la imagen', () => {
  const terrain = {nx:3,nz:3,step:5,x0:0,z0:0,h:Array(9).fill(-10)};
  const sea = createSea({data:{terrain}},{day:1});
  const city = new THREE.Group(), scene = new THREE.Scene();
  const cloudCover = {value:.72};
  const sky = new THREE.Mesh(new THREE.SphereGeometry(),new THREE.ShaderMaterial({uniforms:{cloudCover}}));
  scene.add(sky);
  sea.setCoast(city,new THREE.Group(),new THREE.Group(),sky);
  const tile = new THREE.Mesh();
  tile.material.userData.terrain = true;
  city.addEventListener('childadded',e=>assert.equal(e.child,tile));
  city.add(tile);
  const camera = new THREE.PerspectiveCamera(60,1.6,.1,3300);
  scene.fog = new THREE.Fog(0,200,3200);
  let renders = 0, mirror;
  const renderer = {shadowMap:{autoUpdate:true},getRenderTarget:()=>null,setRenderTarget(){},
    render(view){
      assert.equal(view.children.find(o=>o.geometry===sky.geometry).material.uniforms.cloudCover.value,0);
      renders++;
      mirror = view;
    }};
  const u = sea.mesh.material.uniforms;
  for (const q of [0,1,2,3]) {
    sea.setQuality(q);
    let range = 0;
    for (const height of [84,86,160,240]) {
      camera.position.set(0,height,600);
      camera.lookAt(0,0,0);
      sea.mesh.onBeforeRender(renderer,scene,camera);
      assert.ok(u.reflectScene.value);
      assert.equal(cloudCover.value,.72);
      assert.ok(u.mirrorRange.value > range);
      range = u.mirrorRange.value;
      assert.equal(u.reflectionMap.value.generateMipmaps,true);
      assert.equal(u.reflectionMap.value.minFilter,THREE.LinearMipmapLinearFilter);
      assert.equal(u.reflectionMap.value.image.width,[192,288,448,448][q]);
      assert.equal(mirror===scene,q>=2);
      const count = renders;
      sea.mesh.onBeforeRender(renderer,scene,camera);
      assert.equal(renders,count);
    }
    if (!q) {
      assert.ok(mirror.children.some(o=>o.geometry===tile.geometry));
      city.remove(tile);
    }
    if (q===1) assert.ok(!mirror.children.some(o=>o.geometry===tile.geometry));
  }

  camera.position.y = 25;
  renderer.render = () => { throw new Error('interrupted'); };
  assert.throws(()=>sea.mesh.onBeforeRender(renderer,scene,camera),/interrupted/);
  assert.equal(cloudCover.value,.72);
  assert.equal(scene.matrixWorldAutoUpdate,true);
  assert.equal(renderer.shadowMap.autoUpdate,true);
  assert.equal(sea.mesh.visible,true);
});
