import test from 'node:test';
import assert from 'node:assert/strict';
import { bareSite, plantCrowns } from '../src/furniture.js';
import { bare, crowns } from '../src/vegetation-survey.js';

test('las posiciones del inventario son únicas y los claros no afectan a las copas nuevas',()=>{
  assert.equal(new Set(bare).size,bare.length);
  assert.equal(new Set(crowns.map(([u,v])=>u+','+v)).size,crowns.length);
  for(const [u,v,type,scale] of crowns){
    assert.ok(type>=0 && type<=5 && scale>=70 && scale<=130);
    assert.ok(!bareSite(u/2,v/2));
  }
  assert.ok(bareSite(39.76,117.44));
});

test('la plantación deja libre el asfalto y evita duplicados, monumentos, obstáculos y fachadas',()=>{
  const world={
    buildingAt:x=>x===21.5, heightAt:()=>3, onRoad:x=>x===30,
    decks:{at:()=>null}, clearance:{distance:x=>x===40?.5:4},
    obstacleAt:x=>x===50,
  };
  const existing={x:0,z:0};
  const trees=[existing];
  plantCrowns(world,trees,x=>x===10,[1,10,20,30,40,50,60,61].map(x=>[x*2,0,1,100]));
  assert.equal(trees.length,2);
  assert.equal(trees[0],existing);
  assert.equal(trees[1].kind,'shade');
  assert.equal(trees[1].x,60);
});
