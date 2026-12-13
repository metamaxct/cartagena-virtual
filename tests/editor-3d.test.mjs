import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyPlacements, mappedItems, normalizeMapEdits } from '../src/map-edits.js';
import { applyBuildingEdits } from '../src/editor-runtime.js';
import { bearing, heightFromDrag } from '../tools/manipulate.js';

const original = {revision:8,headings:{zulo:35},requests:[]};

test('el editor conserva los rumbos y aplica alturas solo a las huellas elegidas',()=>{
  const buildings = [{id:'w1',h:7},{id:'w2',h:10}];
  const edits = normalizeMapEdits({...original,buildings:{w1:{height:14.2,color:'#abcdef',reconstruct:false}}});
  applyBuildingEdits({buildings},edits);
  assert.deepEqual(buildings,[{id:'w1',h:14.2,editorColor:'#abcdef'},{id:'w2',h:10}]);
  assert.equal(edits.headings.zulo,35);
  for (const height of [2.4,201,NaN,'15',null]) {
    assert.throws(()=>normalizeMapEdits({...original,buildings:{w1:{height,reconstruct:false}}}));
  }
  assert.deepEqual([bearing(-1),bearing(721),heightFromDrag(10,-12,0.2),heightFromDrag(3,55,1),heightFromDrag(195,-6,1)],[359,1,12.4,2.5,200]);
});

test('mover mobiliario y árboles respeta la especie, los atributos y el orden del mapa',()=>{
  const trees=[[2,-3,1],[9,9,0]];
  const furniture=[['bench',1,2,12,{seats:4}],['waste_basket',2,3,45]];
  const [tree,,bank]=mappedItems(trees,furniture);
  const placements=Object.fromEntries([tree,bank].map(({id,kind})=>[id,{id,kind,x:30,z:21,heading:50}]));
  const edits=normalizeMapEdits({...original,placements});
  applyPlacements(trees.reverse(),furniture,edits);
  assert.deepEqual(trees,[[9,9,0],[30,21,1]]);
  assert.deepEqual(furniture,[['bench',30,21,12,{seats:4,direction:50}],['waste_basket',2,3,45]]);
  assert.throws(()=>normalizeMapEdits({...original,placements:{otro:placements[bank.id]}}));
});

test('cada elemento cartografiado editable tiene una clave única',()=>{
  const data = name => JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
  const items = mappedItems(data('extras').trees,data('street-objects'));
  assert.ok(items.length>4000);
  assert.equal(new Set(items.map(p=>p.id)).size,items.length);
});
