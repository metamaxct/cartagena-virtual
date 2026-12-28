import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {prepareJunctions,roadJoin,spanMissingBridges} from '../src/road-junctions.js';
import {gradeLimit,mergeConflict,signalLimit} from '../src/traffic-rules.js';
import {distanceCoverage,nearDetail} from '../src/detail-transition.js';
import {createWorld} from '../src/world.js';

test('la junta de dos tramos mantiene el ancho de ambos y evita ingletes imposibles',()=>{
  const road={p:[[0,0],[20,0],[40,10]],e:[1],w:8};
  const {nx,nz}=roadJoin(road,1,4);
  assert.ok(Math.abs(nz-4)<1e-6);
  assert.ok(Math.abs((20*nz-10*nx)/Math.hypot(20,10)-4)<1e-6);
  road.p[2]=[19,.05];
  assert.equal(roadJoin(road,1,4),null);
});

test('la verja privada separa los dos accesos y la glorieta es de sentido único',()=>{
  const roads=[{k:'service',access:'private',p:[[-255.2,-115.6],[-302.1,-104.6],[-306.5,-103.6],[-311.2,-102.4]]},{r:1,p:[[0,0],[1,1]]}];
  prepareJunctions(roads);
  assert.equal(roads.length,3);
  assert.equal(roads[1].o,1);
  assert.ok(roads[0].p.at(-1)[0]-roads[2].p[0][0]>5);
});

test('los estribos se calculan sin cambiar un tablero documentado',()=>{
  const a={b:1,p:[[0,0],[30,0]]},b={...a,span:[9,10]};
  spanMissingBridges([a,b],x=>14+x/30,()=>true);
  assert.deepEqual(a.span,[14,15]);
  assert.deepEqual(b.span,[9,10]);
});

test('la trinchera de acceso enlaza con la boca sin escalón',()=>{
  const r={p:[[0,10],[40,10]],k:'secondary',w:6};
  const t={p:[[40,10],[70,10]],k:'secondary',w:6,t:1,y:[18,17]};
  const data={roads:[r,t],terrain:{nx:20,nz:6,x0:0,z0:0,step:5,h:Array(120).fill(200)},bounds:{minX:0,maxX:95,minZ:0,maxZ:25},buildings:[]};
  const w=createWorld(data,{levelRoads:true});
  assert.ok(Math.abs(w.groundAt(39.9,10)-18)<.15);
  assert.ok(Math.abs(w.groundAt(40.1,10,w.tunnels[0])-18)<.02);
});

test('enlace cede al carril principal salvo cuando circulan a distinto nivel',()=>{
  const next={edge:{},dir:1};
  const a={edge:{road:{k:'motorway_link'},len:40},next,s:28,y:5,v:11};
  const b={edge:{road:{k:'motorway'},len:100,b:4},dir:1,next,s:85,y:5,v:21,active:true};
  assert.ok(mergeConflict(a,b,4));
  assert.ok(!mergeConflict(a,{...b,y:11},4));
  assert.ok(gradeLimit(16,-.16)<gradeLimit(16,.16));
  assert.equal(gradeLimit(16,0),16);
});

test('la luz roja solo detiene la dirección que controla',()=>{
  const edge={len:90},car={dir:1,edge,s:40,hl:2,next:{}};
  const light={state:0,dir:1,stopAt:47};
  const controls=new Map([[edge,[light]]]);
  signalLimit(car,controls);
  assert.equal(car.redGap,5);
  car.dir=-1;
  assert.equal(signalLimit(car,controls),Infinity);
});

test('el nivel de detalle no alterna en el umbral y el fundido conserva el programa previo',()=>{
  assert.equal(nearDetail(105**2,100,true),true);
  assert.equal(nearDetail(105**2,100,false),false);
  const m=new THREE.MeshLambertMaterial();
  m.onBeforeCompile=s=>{s.uniforms.existing=1};
  const s={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <clipping_planes_fragment>'};
  distanceCoverage(m,{value:new THREE.Vector2(100,120)},'test');
  m.onBeforeCompile(s);
  assert.equal(s.uniforms.existing,1);
  assert.match(s.fragmentShader,/cvCover/);
  assert.match(s.vertexShader,/smoothstep/);
});
