import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindRoadRules,approachLimit,signalLimit,ringConflict,safePassingZone} from '../src/traffic-rules.js';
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

test('el semáforo tras un cruce frena antes del cambio de tramo sin afectar al sentido opuesto',()=>{
  const edge={len:30},next={};
  const car={edge,s:26,hl:1.9,v:8,dir:1,next:{edge:next,dir:-1}};
  const lamp={stopAt:5,dir:-1,state:0};
  const signals=new Map([[next,[lamp]]]);
  assert.ok(signalLimit(car,signals)<7);
  assert.equal(car.redGap,7.1);
  car.s=30;
  car.edge=next;next.len=35;car.s=3.1;car.dir=-1;car.next={};
  assert.equal(signalLimit(car,signals),0);
  lamp.dir=1;
  assert.equal(signalLimit(car,signals),Infinity);
  lamp.dir=-1;lamp.state=1;
  assert.equal(signalLimit(car,signals),Infinity);
  lamp.state=2;
  assert.equal(signalLimit(car,signals),Infinity);
});

test('la entrada cede a quien viene por el anillo aunque quede un tramo corto',()=>{
  const car={y:1};
  const other={active:true,dir:1,v:6,s:14,y:1,edge:{road:{r:true},len:20,b:5},next:{dir:1,edge:{road:{r:true},len:8,b:6}}};
  assert.ok(ringConflict(car,other,5));
  assert.ok(ringConflict(car,other,6));
  other.next.edge.road.r=false;
  assert.ok(!ringConflict(car,other,6));
  other.y=8;
  assert.ok(!ringConflict(car,other,5));
});

test('adelantar requiere carril libre sin pasos, semáforos ni coches en el ángulo muerto',()=>{
  const car={x:0,z:0,y:0,fx:0,fz:1,s:10,dir:1,edge:{}},signs=new Map();
  const player={hw:1,x:3,y:0,z:-5};
  assert.ok(!safePassingZone(car,signs,[],player));
  player.x=-3;
  assert.ok(safePassingZone(car,signs,[],player));
  assert.ok(!safePassingZone(car,signs,[{active:true,x:3,y:0,z:45}],player));
  car.edge.rules=[{type:'walk',dir:1,at:80}];
  assert.ok(!safePassingZone(car,signs,[],player));
  car.edge.rules=[];
  signs.set(car.edge,[{dir:1,stopAt:95}]);
  assert.ok(!safePassingZone(car,signs,[],player));
});
