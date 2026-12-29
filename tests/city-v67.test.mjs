import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {streamBlocks} from '../src/city.js';
import {listenerSpace,spatialBus} from '../src/spatial-audio.js';
import {crossingLimit,safePassingZone,signalLimit} from '../src/traffic-rules.js';
import {createWorld} from '../src/world.js';
import {createStreetLife} from '../src/streetlife.js';

test('el tráfico anticipa un cruce y distingue niveles y trayectorias divergentes',()=>{
  const a={x:0,z:0,fx:0,fz:1,y:0,v:12,hl:2};
  const b={x:-10,z:12,vx:10,vz:0,hw:1,hl:2,y:0};
  assert.ok(crossingLimit(a,b)<a.v);
  assert.equal(crossingLimit(a,{...b,y:5}),Infinity);
  assert.equal(crossingLimit(a,{...b,vx:-10}),Infinity);
  assert.equal(crossingLimit(a,{...b,z:50}),Infinity);
  const c={...a,s:20,edge:{},dir:1};
  assert.ok(!safePassingZone(c,new Map(),[],{...b,x:3,z:-48,vz:25}));
  assert.ok(safePassingZone(c,new Map(),[],{...b,x:3,z:-48,vz:9}));
});

test('la caché móvil libera bloques fijos lejanos y reconstruye al volver',()=>{
  const b={x:0,z:0,ids:[1],pinned:true};
  let disposed=0;
  const blocks=streamBlocks([b],()=>{
    const m=new THREE.Mesh();
    m.geometry.addEventListener('dispose',()=>disposed++);
    return [m];
  },new THREE.Group(),{compact:true,prefetch:()=>false});
  blocks.update({x:0,z:0},300);
  blocks.update({x:900,z:0},300);
  assert.equal(disposed,1);
  assert.equal(blocks.resident,0);
  blocks.update({x:0,z:0},300);
  assert.equal(blocks.resident,1);
});

test('los focos siguen el giro de cámara y conservan la altura',()=>{
  assert.equal(listenerSpace(-9,0,0)[0],1);
  assert.equal(listenerSpace(-9,0,Math.PI)[0],-1);
  assert.equal(listenerSpace(0,5,0)[2],-1);
  const coords=[];
  const param={setTargetAtTime(v){coords.push(v)}};
  const node={positionX:param,positionY:param,positionZ:param,connect(){}};
  spatialBus({createPanner:()=>node,currentTime:0},{},true).point(0,3,0,4);
  assert.deepEqual(coords.map(v=>Math.round(10*v)),[0,8,-6]);
  assert.equal(node.panningModel,'HRTF');
});

test('el borde de la plaza elevada no deforma el interior de la calle',()=>{
  const roads=[{k:'pedestrian',p:[[0,4],[12,4]],w:8,e:[2,2,2,2]},
    {k:'residential',p:[[0,0],[12,0]],w:6,e:[1,1,1,1]}];
  for(const order of [roads,roads.slice().reverse()]){
    const world=createWorld({roads:order,buildings:[],bounds:{minX:0,maxX:12,minZ:0,maxZ:12},
      terrain:{nx:2,nz:2,x0:0,z0:0,step:12,h:[0,0,0,0]}});
    assert.equal(world.groundAt(6,2.95),1);
    assert.equal(world.groundAt(6,4),2);
  }
});

test('el peatón espera al vehículo que llega aunque tenga permiso para cruzar',()=>{
  const world={heightAt:()=>1,buildingAt:()=>false,groundAt:()=>1};
  const life=createStreetLife(world,{marks:{crossings:[{t:'s',p:[-5,0,5,0]}]},
    signals:[{x:0,z:2,dx:0,dz:1,state:0}],maxCrossers:1,maxSeated:0});
  life.update(.1,{x:0,z:-20,vz:12});
  assert.equal(life.walkers[0].active,false);
  life.update(.1,{x:0,z:20,vz:12});
  assert.equal(life.walkers[0].active,true);
});

test('el semáforo distingue un ámbar tardío de una parada segura',()=>{
  const edge={len:90},car={dir:1,edge,s:40,hl:2,next:{},v:10};
  const light={state:1,dir:1,stopAt:54},signals=new Map([[edge,[light]]]);
  assert.equal(signalLimit(car,signals),Infinity);
  light.stopAt=65;
  assert.ok(Number.isFinite(signalLimit(car,signals)));
  light.stopAt=54;light.state=0;
  assert.ok(Number.isFinite(signalLimit(car,signals)));
});
