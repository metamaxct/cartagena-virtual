import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three.module.js';
import {createBloom,lightVolumes} from '../src/optica.js';
import {portraitLens} from '../src/retrato.js';
import {leafScatter} from '../src/contact-light.js';
import {shipSteam} from '../src/vapor.js';
import {lightTexture} from '../src/baked-light.js';
import {makeReflection} from '../src/sea.js';

test('los materiales lineales tienen mipmaps completos en las tres variantes de KTX2',async()=>{
  for(const name of ['calzada','losa','revoco'])for(const variant of ['rgba','bc7','etc2']){
    const b=readFileSync(new URL('../assets/lighting/'+name+'-'+variant+'.ktx2',import.meta.url));
    const t=await lightTexture(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),variant,512);
    assert.equal(t.mipmaps.length,10);
    assert.equal(t.mipmaps[0].width,512);
    assert.equal(t.mipmaps.at(-1).width,1);
    assert.equal(t.colorSpace,THREE.NoColorSpace);
    t.dispose();
  }
});

test('la dispersión conserva las posiciones al volver y respeta calzadas e inmuebles',()=>{
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),12);
  const roots=[[1,0,2,1],[10,0,0,1],[20,0,0,1]];
  const world={onRoad:x=>x>15,buildingAt:x=>x>5,groundAt:()=>3};
  leafScatter(roots,world,mesh);
  assert.equal(mesh.count,5);
  const positions=mesh.instanceMatrix.array.slice();
  leafScatter(roots,world,mesh);
  assert.deepEqual(mesh.instanceMatrix.array,positions);
  const lamps=lightVolumes();
  assert.ok(lamps.isInstancedMesh&&!lamps.material.depthWrite);
});

test('el vapor se coloca en la chimenea y se desactiva lejos y en ahorro',()=>{
  const pose={at:(x,y,z)=>[x+20,y,z+80]};
  const steam=shipSteam({ships:[{pose,funnels:[{height:30,z:4}]}]});
  const p=new THREE.Vector3(20,30,84);
  assert.equal(steam.mesh.count,8);
  assert.ok(steam.mesh.boundingSphere.containsPoint(p));
  steam.update(.1,p,0,0,1);assert.ok(!steam.mesh.visible);
  steam.update(.1,p,2,0,1);assert.ok(steam.mesh.visible);
  steam.update(.1,new THREE.Vector3(2000,0,0),2,0,1);assert.ok(!steam.mesh.visible);
});

function renderer(){
  return {
    autoClear:true,info:{autoReset:true},shadowMap:{needsUpdate:true,autoUpdate:true},
    getDrawingBufferSize:s=>s.set(800,600),copyFramebufferToTexture(){},
    getRenderTarget(){return this.target??null;},setRenderTarget(t){this.target=t;},
    calls:[],render(){this.calls.push(this.target?.width??0);}
  };
}

test('el bloom no trabaja de día y desenfoca a resolución reducida',()=>{
  const r=renderer(),b=createBloom(r);
  b.draw(0);assert.deepEqual(r.calls,[]);
  b.draw(.3);assert.deepEqual(r.calls,[200,200,0]);
  assert.ok(r.autoClear&&r.info.autoReset);
  b.release();
});

test('el visor de foto restaura el estado incluso si se interrumpe la pasada de profundidad',()=>{
  const r=renderer(),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
  const sprite=new THREE.Sprite();scene.add(sprite);
  const p=portraitLens(r,scene,camera);
  r.render=()=>{throw Error('interrumpido');};
  assert.throws(()=>p.draw(8),/interrumpido/);
  assert.equal(scene.overrideMaterial,null);
  assert.equal(r.target,null);
  assert.ok(sprite.visible&&r.autoClear&&r.shadowMap.needsUpdate);
  p.release();
});

test('el plano de lluvia se sitúa a la altura de la vía, reutiliza la toma y restaura nubes y mar',()=>{
  const r=renderer(),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(60,1,.1,600);
  camera.position.set(1,13,-500);
  camera.lookAt(1,10,-550);camera.updateMatrixWorld();
  const sea={visible:true},cloud={value:.87};
  const u={reflectionMap:{},reflectScene:{},reflectionMatrix:{value:new THREE.Matrix4()},mirrorRange:{},elapsed:{value:0},visibility:{value:{y:95}}};
  const reflect=makeReflection(sea,u);
  r.render=(_,eye)=>{
    assert.equal(eye.position.y,7);assert.equal(cloud.value,0);assert.ok(!sea.visible);
    r.calls.push(eye.far);
  };
  reflect(r,scene,camera,2,null,cloud,10);
  reflect(r,scene,camera,2,null,cloud,10);
  assert.deepEqual(r.calls,[95]);
  assert.equal(cloud.value,.87);
  assert.ok(sea.visible&&u.reflectScene.value);
  assert.equal(r.getRenderTarget(),null);
});
