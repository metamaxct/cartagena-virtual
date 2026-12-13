import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { vertexData } from '../src/vertex-data.js';
import { indexFaces } from '../src/index-faces.js';
import { clipStaticMeshes } from '../src/visible-ranges.js';
import { segmentIndex, segmentDistance } from '../src/world.js';

test('los bloques de vértices conservan el orden y no retienen capacidad sobrante',()=>{
  for (const size of [2,3]) {
    const data=vertexData(size);
    const values=[];
    for (let i=0;i<32001;i++) {
      data.push(i,-i,i/7);
      values.push(i,-i);
      if (size===3) values.push(i/7);
    }
    const a=data.attribute();
    assert.equal(a.array.buffer.byteLength,values.length*4);
    assert.deepEqual(a.array,Float32Array.from(values));
    data.push(0,0,0);
    assert.equal(a.count,32001);
  }
});

function quads(){
  const g=new THREE.BufferGeometry(), vertices=[];
  for(let i=0;i<768;i++){
    const x=i<256?-40:i<512?0:40;
    vertices.push(x,0,-6, x+1,0,-6, x+1,1,-6, x,0,-6, x+1,1,-6, x,1,-6);
  }
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.computeVertexNormals();
  g.setAttribute('color',new THREE.Float32BufferAttribute(vertices.map(()=>1),3));
  g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(vertices.length/3*2),2));
  return g;
}

test('la indexación respeta las costuras de textura, color, normales y orden de caras',()=>{
  const geometry=quads();
  geometry.attributes.uv.setX(3,.2);
  geometry.attributes.color.setX(9,.5);
  geometry.attributes.normal.setZ(15,-1);
  const old=geometry.clone();
  indexFaces(geometry);
  assert.ok(geometry.index && geometry.attributes.position.count<old.attributes.position.count);
  const expanded=geometry.toNonIndexed();
  for(const [key,attr] of Object.entries(old.attributes)){
    const values=expanded.attributes[key].array;
    assert.equal(values.length,attr.array.length);
    // Las normales de dos caras coplanares pueden tener +0 y -0.
    assert.ok(values.every((v,i)=>v===attr.array[i]),key);
  }
});

test('la cámara descarta solo bloques exteriores, incluso al mover la malla, y restaura el rango',()=>{
  const mesh=new THREE.Mesh(quads(),new THREE.MeshLambertMaterial());
  const camera=new THREE.PerspectiveCamera(60,1,.1,100);
  const g=mesh.geometry;
  clipStaticMeshes(mesh);
  const render=()=>{
    mesh.updateMatrixWorld();
    mesh.onBeforeRender(null,null,camera,g);
    const result={...g.drawRange};
    mesh.onAfterRender(null,null,camera,g);
    return result;
  };
  assert.deepEqual(render(),{start:1536,count:1536});
  assert.deepEqual(g.drawRange,{start:0,count:Infinity});
  mesh.position.x=-40;
  assert.deepEqual(render(),{start:3072,count:1536});
  mesh.position.x=-120;
  assert.equal(render().count,0);
  g.setDrawRange(6,60);
  assert.deepEqual(render(),{start:6,count:60});
  assert.equal(g.drawRange.count,60);
  g.setDrawRange(0,Infinity);
  g.attributes.position.needsUpdate=true;
  assert.equal(render().count,Infinity);
});

test('los índices de sendas conservan los márgenes de los segmentos en las fronteras de celda',()=>{
  const index=segmentIndex();
  const segments=[[[0,0],[0,0],.7],[[-60,-20],[41,19],1.8],[[19,20],[19,61],2]];
  for(const args of segments)index.add(...args);
  for(let x=-70;x<=67;x+=.5)for(let z=-30;z<=65;z+=.5){
    const brute=segments.some(([a,b,r])=>segmentDistance(x,z,a,b).d<r);
    assert.equal(index.near(x,z),brute);
  }
  assert.equal(index.near(21,60),false);
  assert.equal(index.near(20.99,60),true);
});
