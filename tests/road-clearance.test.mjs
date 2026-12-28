import test from 'node:test';
import assert from 'node:assert/strict';
import {playerPath,makeRoom} from '../src/pedestrian-space.js';
import {roadClearance} from '../src/road-clearance.js';
import {createStreetLife} from '../src/streetlife.js';
import {halfLane} from '../src/street-plan.js';

const world={heightAt:()=>2,groundAt:()=>2,buildingAt:()=>false,obstacleAt:()=>false,decks:{at:()=>null}};
const vehicle={x:0,z:-14,vx:0,vz:12,heading:0,level:2,spec:{half:[.95,2.2]}};

for(const speed of [12,-8,32]){
  test('el peatón se aparta antes del contacto y vuelve a pie a '+speed+' m/s',()=>{
    const actor={};
    for(let i=0;i<180;i++){
      const t=i/60-1,car={...vehicle,z:t*speed,vz:speed};
      const state=makeRoom(actor,0,0,playerPath(car),1/60,world);
      if(Math.abs(car.z)<2.6)assert.ok(Math.abs(state.x)>1.3);
      if(state)assert.ok(Math.abs(state.x)<2.3);
    }
    assert.equal(actor.aside,null);
  });
}

test('al encontrar una pared elige el lado libre y respeta el desnivel',()=>{
  const path=playerPath(vehicle);
  assert.ok(makeRoom({},0,0,path,.1,{...world,buildingAt:x=>x>0}).x<0);
  assert.equal(makeRoom({},0,0,{...path,y:7},.1,world),null);
  assert.equal(playerPath({...vehicle,air:{}}),null);
});

test('la trayectoria real del peatón del semáforo se interrumpe y después continúa',()=>{
  const life=createStreetLife(world,{marks:{crossings:[{t:'s',p:[-5,0,5,0]}]},
    signals:[{x:0,z:2,dx:0,dz:1,state:0}],maxSeated:0,maxCrossers:1});
  const w=life.walkers[0];
  Object.assign(w,{active:true,progress:.5});
  for(let i=0;i<180;i++){
    const car={...vehicle,z:(i-60)*.2};
    life.update(1/60,car);
    if(Math.abs(car.z)<2.6)assert.ok(w.active&&Math.abs(w.x)>1.3);
  }
  assert.ok(w.progress>.53&&!w.aside);
});

const roads=[
  {road:{k:'residential',w:6},a:[-30,0],b:[30,0]},
  {road:{k:'service',w:4},a:[0,-30],b:[0,30]},
  {road:{k:'pedestrian',w:8},a:[0,4],b:[30,4]},
  {road:{k:'primary',w:12,span:true},a:[0,4],b:[30,4]}
];
test('el soporte respeta las dos calles del cruce y no interpreta el paseo ni el puente como calzada',()=>{
  const audit=roadClearance(world,()=>roads,halfLane);
  const post=audit.fit('semáforo',1.8,2.8,.25);
  assert.ok(post.x>2.25&&post.z>3.25);
  assert.deepEqual(audit.fit('farola',12,4,.3),{x:12,z:4});
  assert.equal(audit.fit('árbol',12,0,.4,{generated:true}),null);
});

test('se comprueban los extremos del banco y no solo su centro',()=>{
  const audit=roadClearance(world,()=>roads,halfLane);
  const b=audit.fit('banco',3,6,.45,{axis:[1,0],half:1.2});
  assert.ok(b.x>3.65);
});
