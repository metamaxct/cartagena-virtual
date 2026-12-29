import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {approachLimit,indicator,junctionConflict,passingTraffic} from '../src/traffic-rules.js';
import {repairGrades} from '../src/road-grading.js';
import {createWorld} from '../src/world.js';
import {buildMalls} from '../src/centros-comerciales.js';
import {buildProps} from '../src/props.js';

test('La segunda señal no reinicia el tiempo de parada en la primera',()=>{
  const edge={len:90,rules:[10,23].map(at=>({at,type:'stop',dir:1,point:{x:at,z:0}}))};
  const car={edge,next:{},dir:1,s:8,v:0,hl:2};
  for(let i=0;i<24;i++)approachLimit(car,.05,[],{hw:0});
  assert.ok(car.stopTime>=1.15);
  assert.equal(car.ruleWait,false);
  car.s=21;
  assert.equal(approachLimit(car,.05,[],{hw:0}),0);
  assert.equal(car.ruleGap,0);
});
test('En las glorietas se señala la salida tangente, no la continuación',()=>{
  const car={edge:{len:50,road:{r:1}},s:41,turnSide:-1,v:6,next:{edge:{road:{r:1}}}};
  assert.equal(indicator(car),0);
  car.next.edge.road.r=0;car.turnSide=0;
  assert.equal(indicator(car),1);
});
test('La izquierda espera al tráfico frontal y a que quede libre la salida',()=>{
  const car={fx:1,fz:0,turnSide:-1,y:0,hl:2,next:{edge:{},dir:1,off:1.6}};
  const other={active:true,fx:-1,fz:0,dir:1,s:10,edge:{len:20,b:7},y:0,v:7};
  assert.ok(junctionConflict(car,other,7));
  other.y=6;assert.ok(!junctionConflict(car,other,7));
  Object.assign(other,{edge:car.next.edge,s:3,v:0,hl:2,off:1.6,y:0});
  assert.ok(junctionConflict(car,other,7));
  other.s=14;assert.ok(!junctionConflict(car,other,7));
});
test('El adelantamiento queda bloqueado si un coche rápido alcanza el carril antes del retorno',()=>{
  const car={edge:{},dir:1,s:95,v:7,cruise:10};
  const other={active:true,edge:car.edge,dir:1,s:20,v:19};
  assert.ok(passingTraffic(car,{},other));
  other.v=9;assert.ok(!passingTraffic(car,{},other));
});
test('Las correcciones de pendiente conservan perfiles manuales y elevan el fondo espurio',()=>{
  const road={k:'track',p:[[4289.5,-795.5],[4297.5,-795.5]],e:[40,30,1]};
  repairGrades([road]);assert.deepEqual(road.e,[40,30,1]);
  road.graded=true;repairGrades([road]);assert.ok(road.e[2]>37);
});
test('Parque Mediterráneo conserva libres los viales y la isleta central',()=>{
  const world=createWorld(JSON.parse(readFileSync('data/cartagena.json')));
  const slots=buildMalls(world).userData.parking;
  assert.ok(slots.length>50);
  for(const {x,z,v} of slots){
    assert.ok(world.obstacleAt(x,z));
    assert.ok(Math.hypot(x-3134.55,z+2695.1)>13);
    for(const t of [-1.9,0,1.9])assert.ok(!world.onRoad(x+t*v[0],z+t*v[1]));
  }
});
test('Las instancias de una tesela recuperan sus transformaciones y colores',()=>{
  const w={data:{roads:[],areas:[]},heightAt:()=>1,groundAt:()=>1,buildingAt:()=>null,onRoad:()=>false,
    decks:{at:()=>null,own:()=>null},tunnels:[],addObstacle(){}};
  const mesh=buildProps(w,{trees:[{x:1600,z:30,palm:true}]}).children.find(t=>t.instanceColor);
  const a=mesh.instanceMatrix.array.slice(),b=mesh.instanceColor.array.slice();
  mesh.userData.residency(false);assert.equal(mesh.count,0);
  mesh.userData.residency(true);
  assert.deepEqual(mesh.instanceMatrix.array,a);assert.deepEqual(mesh.instanceColor.array,b);
});