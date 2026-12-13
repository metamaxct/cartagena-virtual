import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {behind,wallVolume} from '../src/occlusion.js';
import {sectorBounds} from '../src/sector-bounds.js';
import {collectRanges,rangesFor,citySectors,containsView} from '../src/sectors.js';

test('solo reutiliza el recorte si el nuevo encuadre completo cabe en el anterior ampliado',()=>{
  const c=new THREE.PerspectiveCamera(60,1,.5,100);
  const envelope=new THREE.Frustum().setFromProjectionMatrix(c.projectionMatrix);
  for(const p of envelope.planes)p.constant+=10;
  const fits=()=>{
    c.updateMatrixWorld();
    return containsView(envelope,new THREE.Matrix4().multiplyMatrices(c.matrixWorld,c.projectionMatrixInverse));
  };
  c.position.x=2;
  assert.ok(fits());
  c.rotateY(Math.PI);
  assert.ok(!fits());
  c.rotation.y=0;
  c.aspect=2;
  c.updateProjectionMatrix();
  assert.ok(!fits());
});

test('la caja de un edificio incluye tiendas, planta superior y tejado con índices',()=>{
  const ends=[3,6];
  const a=sectorBounds([0,2,3, 1,4,0, 3,1,1, 4,3,3],[0,1,2,1,2,3],ends);
  sectorBounds([1,9,3, 2,12,1, 1,11,0],null,[0,3],a);
  assert.deepEqual([...a],[ -.05,.95,-.05,3.05,4.05,3.05,0, .95,.95,-.05,4.05,12.05,3.05,3 ]);
});

test('la oclusión exige pared completa, profundidad y margen en las cuatro esquinas',()=>{
  const eye=new THREE.Vector3(0,2,0),near=new THREE.Plane(new THREE.Vector3(0,0,-1),-.5);
  for(const wall of [[-2,-4,2,-4,0,4],[2,-4,-2,-4,0,4]]){
    const planes=wallVolume(eye,wall,near);
    assert.ok(behind(planes,[-1,0,-11,1,4,-10],0));
    for(const box of [[-1,0,-11,5,4,-10],[-1,0,-11,1,7,-10],[-1,0,-11,1,4,-2],[-1,0,-11,1,4,-4]])
      assert.equal(behind(planes,box,0),false);
  }
  assert.equal(wallVolume(eye,[-3,-.25,3,-4,0,5],near),null);
});

test('multidibujo conserva orden, huecos y desplazamientos en bytes',()=>{
  for(const bytes of [1,2,4]){
    const r=rangesFor([3,6,9,9,15,18],bytes);
    assert.equal(collectRanges(r,[0,1,0,1,1,1],0),15);
    assert.equal(r.length,2);
    assert.deepEqual([...r.starts.slice(0,2)],[3*bytes,9*bytes]);
    assert.deepEqual([...r.counts.slice(0,2)],[3,9]);
    assert.equal(collectRanges(r,[0,0,0,0,0,0],0),0);
    assert.equal(r.length,0);
  }
});

test('sin extensión se conserva el intervalo completo y se restauran las sombras',()=>{
  const scene=new THREE.Scene(),city=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.5,100);
  scene.add(city);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-8,0,0,-8,0,1,-8, 64,0,-8,65,0,-8,65,1,-8, 1,0,-8,2,0,-8,2,1,-8],3));
  const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial());
  mesh.citySector={meshes:[mesh],ends:[[3,6,9]],screens:[]};mesh.cityLayer=0;city.add(mesh);
  const vis=citySectors(scene,city);
  for(const multi of [true,false]){
    scene.onBeforeRender({extensions:{has:()=>multi}},scene,camera);
    mesh.onBeforeRender(null,scene,camera,g);
    assert.equal(vis.stats.buildings,2);
    assert.equal(Boolean(mesh.cityRanges),multi);
    assert.equal(g.drawRange.count,9);
    mesh.onAfterRender(null,scene,camera,g);
    assert.equal(g.drawRange.count,Infinity);
    assert.equal(mesh.cityRanges,null);
  }
});
