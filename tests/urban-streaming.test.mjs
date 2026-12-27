import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {cascoFront,balconada} from '../src/casco-balcones.js';
import {nearbyWalls,behind,wallVolume} from '../src/occlusion.js';
import {streamBlocks} from '../src/city.js';
import {facadeDistricts} from '../src/visual.js';
import {contactLight} from '../src/contact-light.js';

test('dos fachadas a los lados tapan sus bloques sin cerrar la calle entre ellas',()=>{
  const city=new THREE.Group(), mesh=new THREE.Mesh();
  city.add(mesh);
  mesh.cityLayer=0;
  mesh.citySector={center:{x:0,z:-5},maxEye:10,meshes:[mesh],
    cells:new Map([[-1,[[1,-5,6,-5,0,6]]],[-65537,[[-6,-5,-1,-5,0,6]]]])};
  const camera=new THREE.PerspectiveCamera(90,1,.1,100);
  camera.position.y=2;
  camera.updateMatrixWorld();
  const view=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const others=[];
  const front=nearbyWalls(city,camera.position,view,city.children,others);
  assert.equal(others.length,1);
  const hidden=x=>[front,...others].some(p=>behind(p,[x-.1,1,-11,x+.1,3,-10],0));
  assert.ok(hidden(-5)&&hidden(5));
  assert.ok(!hidden(0));
  mesh.material.transparent=true;
  assert.equal(nearbyWalls(city,camera.position,view,city.children,others),null);
  assert.equal(others.length,0);
});

test('la cola anticipa el giro sin dejar huecos en primer plano',()=>{
  const built=[];
  const tiles=[[-190,0,'oeste'],[290,0,'este'],[40,14,'cerca'],[40,260,'sur']]
    .map(([x,z,id])=>({x,z,ids:[id]}));
  const s=streamBlocks(tiles,([id])=>{built.push(id);return [];},new THREE.Group());
  s.update({x:0,z:0},120,0);
  s.update({x:40,z:0},120,1,1,50,80);
  assert.equal(built[0],'cerca');
  s.update({x:40,z:15},120,1,1,50,80);
  assert.equal(built[1],'sur');
});

test('las fachadas se anticipan con la velocidad y se liberan sin tocar las visibles',()=>{
  const plans=[[400,880].map(x=>({building:{p:[[x,80]]}}))];
  const d=facadeDistricts({data:{start:{x:0,z:80}}},plans,{
    maxTiles:1,buildTile:()=>new THREE.Group(),prefetch:()=>true
  });
  d.update({x:40,z:80},140,false,5);
  assert.equal(d.residentCount,0);
  d.update({x:60,z:80},140,false,80);
  assert.equal(d.residentCount,1);
  d.update({x:880,z:80},140);
  assert.equal(d.residentCount,1);
  assert.ok(d.group.children[0].visible);
});

test('las sombras de raíces y peatones usan un lote y desaparecen al alejarse',()=>{
  const s=new THREE.Scene();
  const update=contactLight(s,{groundAt:()=>0},[],[],[],[{x:-2,z:5,scale:1}],[{x:4,y:0,z:1,active:true}]);
  const car={air:true};
  update({x:0,z:0},car,{},0,1);
  assert.equal(s.children[0].count,2);
  update({x:150,z:0},car,{},0,1);
  assert.equal(s.children[0].visible,false);
});

test('el margen de cámara nunca oculta un punto visible desde la esfera de reutilización',()=>{
  const eye=new THREE.Vector3(.2,2,0),near=new THREE.Plane(new THREE.Vector3(0,0,-1),-.2);
  for(const wall of [[-2,-4,2,-4,0,4],[-3,-6,2,-2,0,4]]){
    const safe=wallVolume(eye,wall,near,.4);
    for(const dir of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[1,1,-1]]){
      const offset=new THREE.Vector3(...dir).normalize().multiplyScalar(.4);
      const exact=wallVolume(eye.clone().add(offset),wall,near);
      for(let x=-8;x<=8;x+=.25)for(let y=-4;y<9;y+=.25){
        const point=[x,y,-10,x,y,-10];
        if(behind(safe,point,0))assert.ok(behind(exact,point,0));
      }
    }
  }
});

test('los cuatro frentes respetan los límites de su parcela y dejan intacta la medianera',()=>{
  for(const [id,edge,len] of [['w273604019',7,45.7],['w304390643',5,29.5],['w273604006',0,44.2],['w273601671',3,20.9]]){
    const rails=[],vertices=[];
    assert.equal(cascoFront(id,edge+1),null);
    balconada(cascoFront(id,edge),{vertex:(x,y,z)=>vertices.push([x,y,z])},rails,0,0,1,0,0,1,len,3.4,16,3.1);
    assert.ok(rails.length && vertices.length && vertices.length%6===0);
    for(const [x,y,z] of vertices)assert.ok(x>=0&&x<=len+.001&&y>=3&&y<=16&&z>=0&&z<=.55);
  }
});
