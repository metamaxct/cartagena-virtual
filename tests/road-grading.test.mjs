import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/world.js';
import {surfaceY} from '../src/navigation.js';

function hillside(road,step=5,alt=(x,z)=>30+.08*x+.5*z){
  const nx=100/step+1;
  const h=Array.from({length:nx*nx},(_,i)=>Math.round(10*alt(i%nx*step-50,Math.floor(i/nx)*step-50)));
  const data={roads:[road],buildings:[],areas:[],bounds:{minX:-50,maxX:50,minZ:-50,maxZ:50},
    terrain:{nx,nz:nx,x0:-50,z0:-50,step,h}};
  return createWorld(data,{levelRoads:true});
}
const street=()=>({k:'secondary',p:[[-40,0],[40,0]],w:8});
for(const step of [5,10])test('calzada en ladera de paso '+step+' m conserva la subida y nivela ambas ruedas',()=>{
  const road=street(),w=hillside(road,step);
  for(let x=-39;x<40;x+=.5){
    const target=30+.08*x;
    for(const z of [-4,-2,0,2,4]){
      assert.ok(w.heightAt(x,z)<target+.17);
      assert.ok(Math.abs(w.groundAt(x,z)-target)<.1);
      assert.ok(Math.abs(surfaceY(w,road,x,z)-target)<.1);
    }
  }
  assert.equal(w.heightAt(0,40),50);
});
test('el índice compacto interpola todas las muestras de una rasante no lineal',()=>{
  const r=street(),w=hillside(r,5,(x,z)=>30+.002*x*x+.3*z);
  for(let i=0;i<r.e.length;i++)assert.ok(Math.abs(w.decks.own(r,-40+4*i,0)-r.e[i])<1e-5);
});
test('respeta peraltes, puentes, túneles y caminos peatonales',()=>{
  const road={...street(),e:Array(21).fill(30),bank:Array(21).fill(.05)};
  const w=hillside(road);
  assert.ok(Math.abs(w.decks.own(road,0,4)-30.2)<1e-6);
  for(const flags of [{span:[44,45]},{t:1},{b:1},{k:'footway'},{k:'pedestrian'}]){
    const r={...street(),...flags},world=hillside(r);
    assert.equal(r.e,undefined);
    assert.equal(world.heightAt(0,5),32.5);
  }
});
test('no modifica la malla de una calle llana ni el fondo marino',()=>{
  for(const y of [2,-4]){
    const r=street(),w=hillside(r,5,()=>y);
    assert.equal(r.e,undefined);
    assert.ok(w.data.terrain.h.every(h=>h===10*y));
  }
});
