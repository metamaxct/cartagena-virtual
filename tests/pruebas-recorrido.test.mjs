import {approach} from '../src/salvamento.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extendMap } from '../src/map-extension.js';
import { carBlocked, createCar, createWorld, stepCar } from '../src/world.js';
import { boatBlocked, createBoatRide, launchBoat, prepareNavigation, stepBoat } from '../src/boat.js';
import { airBlocked, stepDrone, takeOff } from '../src/drone.js';
import { createNavGraph } from '../src/navigation.js';
import { VEHICLES } from '../src/vehicles.js';
import { swellHeight } from '../src/sea.js';
import { TRIALS } from '../src/pruebas-datos.js';
import { buildCourse, createPedals, createRivals, crossGate, progress, ringClear, skippedGate, smoothPoint, speedProfile, steerAlong } from '../src/pruebas-recorrido.js';

const read = (k) => JSON.parse(readFileSync(new URL(`../data/${k}.json`, import.meta.url)));
const data = read('cartagena'), coast = read('costa-ampliada'), palos = read('palos');
for (const extra of [read('avance-costa'), read('escombreras'), read('algameca'), coast, read('barrios'), read('rutas'), palos]) extendMap(data, extra);
prepareNavigation(data, coast, palos);
const world = createWorld(data), graph = createNavGraph(world);
const courses = TRIALS.map((trial) => buildCourse(world, graph, trial));
const of = (...kinds) => courses.filter((c) => kinds.includes(c.trial.kind));
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

test('las puertas se detectan aunque se crucen de un salto', () => {
  const gate = { x: 0, z: 0, y: 10, dir: 0, half: 6 };
  assert.equal(crossGate('boyas', gate, { x: 0, z: -20 }, { x: 2, z: 20 }), 'dentro');
  assert.equal(crossGate('boyas', gate, { x: 9, z: -20 }, { x: 9, z: 20 }), 'fuera');
  assert.equal(crossGate('boyas', gate, { x: 0, z: 20 }, { x: 0, z: -20 }), null);
  assert.equal(crossGate('aros', gate, { x: 0, y: 12, z: -1 }, { x: 0, y: 12, z: 1 }), 'dentro');
  assert.equal(crossGate('aros', gate, { x: 0, y: 20, z: -1 }, { x: 0, y: 20, z: 1 }), 'fuera');
});

test('en la bici de resistencia sólo empuja alternar y esprintar agota', () => {
  const ride = (rate, seconds, alternate = true) => {
    const p = createPedals();
    let v = 0, side = 1, next = 0;
    for (let t = 0; t < seconds; t += 1 / 60) {
      if (t >= next) { p.press(side); if (alternate) side = -side; next += 1 / rate; }
      v = p.update(1 / 60);
    }
    return { v, ...p.state };
  };
  assert.ok(ride(3.3, 40).v > 7 && ride(3.3, 40).stamina > 0.95);
  assert.ok(ride(5.5, 6).v > 11);
  assert.ok(ride(5.5, 14).stamina < 0.35);
  assert.ok(ride(5, 5, false).v < 1);
});

for (const course of of('boyas')) test(`la lancha completa «${course.trial.title}»`, () => {
  const { trial, gates, start } = course, spec = VEHICLES.lancha;
  assert.ok(gates.length >= 7, `${gates.length} puertas`);
  let a = start;
  for (const b of gates) {
    const len = Math.hypot(b.x - a.x, b.z - a.z), dir = Math.atan2(b.x - a.x, b.z - a.z);
    for (let s = 0; s < len; s += 1.5) for (const side of [-8, 0, 8]) {
      const x = a.x + ((b.x - a.x) * s) / len + Math.cos(dir) * side, z = a.z + ((b.z - a.z) * s) / len - Math.sin(dir) * side;
      assert.equal(boatBlocked(world, x, z, dir, spec.half), null, `${x | 0}, ${z | 0}`);
    }
    a = b;
  }
  const car = createCar(start, spec);
  launchBoat(world, car, start);
  assert.equal(car.x, start.x);
  let time = 0, missed = 0, k = 0;
  const storm = trial.weather === 'storm' ? 1 : 0;
  const ride = createBoatRide((x, z) => swellHeight(x, z, time, 1, storm ? 2.2 : 1, storm * 3.2));
  while (k < gates.length && time < 300) {
    const g = gates[k], from = { x: car.x, z: car.z };
    const err = angle(Math.atan2(g.x - car.x, g.z - car.z) - car.heading);
    stepBoat(world, car, { throttle: Math.abs(err) > 0.3 ? 0.5 : 0.85, steer: clamp(err * 3, -1, 1) }, 1 / 40);
    ride.update(car, 1 / 40);
    time += 1 / 40;
    const r = crossGate('boyas', g, from, car);
    if (r) k++;
    if (r === 'fuera') missed++;
  }
  console.log(trial.id, gates.length, `${time.toFixed(0)} s`, `falladas ${missed}`);
  assert.equal(k, gates.length);
  assert.ok(missed <= (storm ? 1 : 0), `${missed} falladas`);
});

for (const course of of('aros')) test(`el dron completa «${course.trial.title}»`, () => {
  const { trial, gates, start } = course, spec = VEHICLES.dron;
  for (const [i, g] of gates.entries()) {
    assert.ok(ringClear(world, g), `aro ${i + 1} en ${g.x}, ${g.y.toFixed(1)}, ${g.z}`);
    assert.ok(g.y - Math.max(0, world.heightAt(g.x, g.z)) < spec.ceiling - 8);
  }
  const car = createCar(start, spec);
  takeOff(world, car);
  car.air.y = Math.max(car.air.y, start.y);
  assert.equal(airBlocked(world, car.x, car.z, car.air.y), null);
  let time = 0, missed = 0, k = 0;
  while (k < gates.length && time < 240) {
    const g = gates[k], from = { x: car.x, z: car.z, y: car.air.y }, dist = Math.hypot(g.x - car.x, g.z - car.z);
    const err = angle(Math.atan2(g.x - car.x, g.z - car.z) - car.heading), up = g.y - car.air.y;
    stepDrone(world, car, { throttle: Math.abs(err) > 0.6 ? 0.1 : Math.min(0.75, 0.25 + dist / 90), steer: clamp(err * 2.5, -1, 1), rise: clamp(up, 0, 1), fall: clamp(-up, 0, 1) }, 1 / 40);
    time += 1 / 40;
    const r = crossGate('aros', g, from, { x: car.x, z: car.z, y: car.air.y });
    if (r) k++;
    if (r === 'fuera') missed++;
  }
  console.log(trial.id, gates.length, `${time.toFixed(0)} s`, `fallados ${missed}`);
  assert.equal(k, gates.length);
  assert.equal(missed, 0);
});

for (const course of of('carretera', 'pedales', 'balizas')) test(`se puede completar «${course.trial.title}» conduciendo`, () => {
  const { trial, gates, start, route } = course, spec = VEHICLES[trial.vehicle];
  assert.ok(route.distance > 600 && gates.length >= 5);
  assert.ok(route.roads.every((road) => !road?.t), 'sin túneles');
  const car = createCar(start, spec);
  assert.ok(!carBlocked(world, car.x, car.z, car.heading, spec.half, null, undefined, spec.bike), 'salida despejada');
  const pace = trial.rivals === 'bici' ? { top: 9.5, accel: 2.2, half: [0.35, 0.95], pace: [0.76, 0.84, 0.92] } : { top: 24, accel: 6, half: [0.95, 2.2], pace: [0.84, 0.91, 0.98] };
  const rivals = trial.rivals && createRivals(world, course, 3, pace);
  const profile = speedProfile(route, { top: spec.bike ? 9 : 24, lateral: spec.bike ? 4 : 6 });
  let time = 0, k = 0, hits = 0, s = start.s;
  while (k < gates.length && time < 600) {
    const from = { x: car.x, z: car.z };
    s = progress(route, car.x, car.z, s).s;
    stepCar(world, car, { throttle: clamp((profile(s + car.speed * 0.3) - car.speed) * 0.8, -1, 1), steer: steerAlong(route, car, s, 0), handbrake: false }, 1 / 40);
    if (car.hit) hits++;
    rivals?.update(1 / 40, { s, side: 0, v: car.speed }, true);
    for (const r of rivals?.list ?? []) {
      if (r.finished && !r.at) r.at = time;
      if (Math.round(time * 40) % 20 === 0) assert.ok(!world.buildingAt(r.x, r.z), `rival en un edificio ${r.x | 0}, ${r.z | 0}`);
    }
    time += 1 / 40;
    if (crossGate(trial.kind, gates[k], from, car)) k++;
  }
  console.log(trial.id, `${route.distance | 0} m`, gates.length, `${time.toFixed(0)} s`, `choques ${hits}`, rivals?.list.map((r) => `${r.at ? r.at.toFixed(0) : `@${r.s | 0}`}`).join(' ') ?? '');
  assert.equal(k, gates.length, `puerta ${k} en ${gates[k]?.x | 0}, ${gates[k]?.z | 0}; coche ${car.x | 0}, ${car.z | 0}`);
  assert.ok(hits < 40, `${hits} choques`);
  for (const r of rivals?.list ?? []) assert.ok(r.s > route.distance * 0.85, `rival ${r.id} parado en ${r.s | 0}`);
});

test('saltarse un control de la calle penaliza, pero deja acabar', () => {
  const { route, gates } = courses.find((c) => c.trial.id === 'carrera-ensanche');
  let k = 0, missed = 0;
  for (let s = 8; s <= route.distance && k < gates.length; s += 0.5) {
    const at = (v) => { const p = smoothPoint(route, v, k === 4 || k === gates.length - 1 ? 25 : 0); return { x: p.x, z: p.z }; };
    const hit = crossGate('carretera', gates[k], at(s - 0.5), at(s)) ?? (skippedGate(route, gates[k], s) ? 'fuera' : null);
    if (hit) k++;
    if (hit === 'fuera') missed++;
  }
  assert.equal(k, gates.length);
  assert.ok(missed >= 1 && missed <= 2, `${missed}`);
});

test('en pleno salto se pasa sobre el mobiliario, pero no a través de las casas', () => {
  const flat = (reason) => ({ groundAt: () => 0, heightAt: () => 0, decks: { at: () => null }, blockedAt: () => reason });
  const at = (reason, over) => carBlocked(flat(reason), 0, 0, 0, [1, 2], null, 0, false, over);
  assert.deepEqual([at('objeto', false), at('objeto', true), at('edificio', true), at('mar', true)], ['objeto', null, 'edificio', 'mar']);
});

for(const course of of('mar'))test('Misión navegable · '+course.trial.title,()=>{
  const run={course,next:0};
  let a=course.start;
  for(const b of course.gates){
    const len=Math.hypot(b.x-a.x,b.z-a.z), dir=Math.atan2(b.x-a.x,b.z-a.z);
    for(let i=0;i<=Math.ceil(len);i++){
      const u=Math.min(i/len,1);
      const x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
      assert.equal(boatBlocked(world,x,z,dir,VEHICLES.lancha.half),null,JSON.stringify({x,z}));
      const previous=run.escort&&{...run.escort};
      assert.equal(approach(run,{x,z,speed:14},1/14),null);
      if(run.escort){
        assert.ok(Math.hypot(x-run.escort.x,z-run.escort.z)>39);
        if(previous)assert.ok(Math.hypot(previous.x-run.escort.x,previous.z-run.escort.z)<1);
      }
    }
    let hit;
    for(let i=0;i<600&&!hit;i++)hit=approach(run,{...b,speed:0},.1);
    assert.equal(hit,'dentro');
    a=b;run.next++;
  }
});
