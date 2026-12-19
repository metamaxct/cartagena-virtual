import test from 'node:test';
import assert from 'node:assert/strict';
import {bestOrder} from '../src/road-order.js';
import {stories} from '../src/story-routes.js';
import {walkups} from '../src/beacons.js';
import {NARRATIONS} from '../src/guide-text.js';

test('optimiza el recorrido completo incluso si la parada más próxima implica un rodeo',()=>{
  assert.deepEqual(bestOrder([[1,2,9],[0,20,20],[2,0,1],[1,8,0]]),[1,2,0]);
  assert.equal(bestOrder([[Infinity],[0]]),null);
});
test('cada historia enlaza una fuente y una baliza con audioguía',()=>{
  for(const route of stories){
    assert.equal(route.stops.length,10);
    for(const [id,,text,url] of route.stops){
      assert.ok(NARRATIONS[id] || walkups.some(s=>s.id===id),id);
      assert.ok(text.length>100);
      assert.equal(new URL(url).protocol,'https:');
    }
  }
});
