import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createSea, harbourMask} from '../src/sea.js';

test('el espejo evita pasadas sin agua y vuelve al girar o descender', () => {
  const terrain = {nx:2,nz:2,x0:0,z0:0,step:5,h:[-1,-1,-1,-1]};
  const sea = createSea({data:{terrain}},{day:1});
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0,200,700);
  const camera = new THREE.PerspectiveCamera(60,1.8,.1,1000);
  camera.add(new THREE.Group());
  let draws = 0;
  const renderer = {getRenderTarget:()=>null,setRenderTarget(){},shadowMap:{},
    render(view,eye){ assert.equal(eye.children.length,0); draws++; }};
  function draw(height, pitch, roll=0) {
    camera.position.set(0,height,500);
    camera.rotation.set(pitch,0,roll);
    camera.updateMatrixWorld();
    sea.update(.5);
    sea.mesh.onBeforeRender(renderer,scene,camera);
    return sea.mesh.material.uniforms.reflectScene.value;
  }
  assert.equal(draw(80,.75),false);
  assert.equal(draw(80,.65,Math.PI/2),true);
  assert.equal(draw(720,-1.45),false);
  assert.equal(draw(700,-1.45),true);
  assert.equal(draw(80,0),true);
  assert.equal(draws,3);
});

test('las rampas de abrigo siguen activas en las zonas periféricas', () => {
  assert.equal(harbourMask(1650,3000),.5);
  assert.equal(harbourMask(-1900,1825),.5);
  assert.equal(harbourMask(900,200),1);
  assert.equal(harbourMask(900,2500),0);
});
