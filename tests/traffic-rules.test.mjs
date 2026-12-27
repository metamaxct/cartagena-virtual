import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindRoadRules,approachLimit} from '../src/traffic-rules.js';
import {buildGraph} from '../src/traffic.js';

function setup(type='stop',toward=1){
  const road={p:[[0,0],[20,0],[60,0]]};
  const link={p:[[20,0],[20,-10]]};
  const graph=buildGraph([road,link],()=>true);
  const point={x:30,z:0};
  const path={road,len:60,attr:{s:30},approaches:[{type,toward,s:30,source:'osm',node:point}],
              zebras:[{...point,x:44,s:44,depth:3,source:'osm'}]};
  bindRoadRules(graph,{paths:[path]});
  const [first,edge]=graph.edges;
  const car={edge,next:{},dir:1,s:8,v:0,hl:2,y:0,fx:1,fz:0};
  const player={hw:0};
  const limit=(cars=[],walkers=[])=>approachLimit(car,.05,cars,player,walkers);
  return {first,edge,car,limit};
}
test('STOP en la segunda arista, sin contar como parada la espera en cola',()=>{
  const {car,limit,edge,first}=setup();
  car.edge=first;car.s=18;car.next={edge,dir:1};
  assert.ok(limit()<30/3.6);
  car.edge=edge;car.next={};car.s=5;
  for(let i=0;i<60;i++)limit();
  assert.equal(car.stopTime,0);
  car.s=8;
  for(let i=0;i<20;i++)assert.equal(limit(),0);
  for(let i=0;i<5;i++)limit();
  assert.ok(limit()>0);
  car.s=14;
  assert.equal(limit(),30/3.6);
});
test('Ceda espera al tráfico transversal que se acerca, no a quien se aleja',()=>{
  const {limit}=setup('ceda');
  const other={active:true,x:32,z:-12,y:0,v:7,hl:2,fx:0,fz:1};
  assert.equal(limit([other]),0);
  other.fz=-1;
  assert.ok(limit([other])>0);
});
test('El STOP en sentido inverso solo frena a quien llega por su lado',()=>{
  const {limit,car}=setup('stop',-1);
  assert.equal(limit(),30/3.6);
  car.dir=-1;car.s=28;
  assert.equal(limit(),0);
});
test('El paso ocupado se protege desde antes de entrar en la calzada',()=>{
  const {limit,car}=setup();
  car.s=19.9;
  const walker={active:true,crossing:{x:44,z:0},y:0};
  assert.equal(limit([],[walker]),0);
  walker.active=false;
  assert.equal(limit([],[walker]),30/3.6);
});
