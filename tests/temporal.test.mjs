import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { swellHeight, stormExposure } from '../src/sea.js';
import { createClimate } from '../src/atmosphere.js';
import { createStorm, flashAt } from '../src/tormenta.js';
import { CAR, createCar, stepCar } from '../src/world.js';
import { VEHICLES, vehicleModel } from '../src/vehicles.js';
import { assemble, busParts, CAR_TYPES } from '../src/coches-trafico.js';

test('con temporal el mar es alto fuera y flojo en la bahía, sin destapar el fondo', () => {
  let open = 0, bay = 0, quay = 0, low = 0;
  for (let t = 0; t < 120; t += 0.4) for (const d of [0, 37, 71]) {
    const h = swellHeight(700 + d, 3000, t, 1, 2.2, 3.2);
    open = Math.max(open, h);
    low = Math.min(low, h);
    bay = Math.max(bay, Math.abs(swellHeight(d, 600, t, 1, 2.2, 3.2)));
    quay = Math.max(quay, Math.abs(swellHeight(700 + d, 3000, t, 0.05, 2.2, 3.2)));
  }
  assert.ok(open > 2 && open < 3.6, `fuera ${open}`);
  assert.ok(low > -3.6, `seno ${low}`);
  assert.ok(bay > 0.12 && bay < 0.4, `bahía ${bay}`);
  assert.ok(quay < 0.6, `junto a tierra ${quay}`);
  assert.equal(stormExposure(300, 800), 0);
  assert.equal(stormExposure(300, 3000), 1);
});

test('el temporal trae nubes, lluvia y suelo mojado', () => {
  const { state, update } = createClimate();
  for (let i = 0; i < 200; i++) update(0.1, 'storm');
  assert.deepEqual(state, { cloud: 1, fog: 0, rain: 1, wet: 1, storm: 1 });
  update(5, 'rain');
  assert.ok(state.storm < 0.2 && state.rain === 1);
});

test('los rayos caen sólo con temporal, espaciados, y el trueno llega más tarde', () => {
  const heard = [];
  let clock = 0;
  const storm = createStorm(new THREE.Scene(), { thunder: (d) => heard.push([clock, d]) });
  const eye = new THREE.Vector3();
  for (; clock < 60; clock += 0.05) storm.update(0.05, 0, eye, 1000);
  assert.equal(storm.strikes, 0);
  for (; clock < 180; clock += 0.05) storm.update(0.05, 1, eye, 1000);
  assert.ok(storm.strikes >= 9 && storm.strikes <= 28, `${storm.strikes}`);
  assert.ok(heard.length > 5);
  const other = createStorm(new THREE.Scene(), { thunder: () => { clock = -1; } });
  other.strike(eye, 1000, 686, 0);
  other.update(1.9, 0, eye, 1000);
  assert.notEqual(clock, -1);
  other.update(0.2, 0, eye, 1000);
  assert.equal(clock, -1);
  // Nunca más de tres destellos por segundo.
  assert.ok(flashAt(0, [[0, 1]]) === 1 && flashAt(1, [[0, 1], [0.2, 0.7]]) === 0);
});

// Explanada sin obstáculos.
const flat = { groundAt: () => 0, blockedAt: () => null, tunnelAt: () => null, deckAt: () => null, bridgeAt: () => null, decks: { at: () => null } };
const slipOf = (car) => Math.abs(Math.atan2(car.vx * Math.cos(car.heading) - car.vz * Math.sin(car.heading), car.speed));
function drive(spec, script) {
  const car = Object.assign(createCar({ x: 0, z: 0, heading: 0 }, spec), { vz: 16, speed: 16 });
  let slip = 0;
  for (const [seconds, input] of script) for (let t = 0; t < seconds; t += 1 / 60) {
    stepCar(flat, car, { throttle: 0, steer: 0, handbrake: false, ...input }, 1 / 60);
    slip = Math.max(slip, slipOf(car));
  }
  return { car, slip };
}

test('el freno de mano cruza el coche y al soltarlo vuelve a agarrar', () => {
  for (const id of ['coche', 'tesla']) {
    const spec = VEHICLES[id];
    const grip = drive(spec, [[0.6, { throttle: 1, steer: 1 }]]);
    const drift = drive(spec, [[0.6, { throttle: 1, steer: 1, handbrake: true }]]);
    assert.ok(grip.slip < 0.3, `${id} sin freno ${grip.slip}`);
    assert.ok(drift.slip > 0.6, `${id} con freno ${drift.slip}`);
    assert.ok(drift.car.heading > grip.car.heading);
    const out = drive(spec, [[0.6, { throttle: 1, steer: 1, handbrake: true }], [1.2, { throttle: 1 }]]);
    assert.ok(slipOf(out.car) < 0.08 && out.car.slip === 0, `${id} no recupera: ${slipOf(out.car)}`);
    assert.ok(out.car.speed > 8, `${id} sale a ${out.car.speed}`);
  }
});

test('en recta el freno de mano para el coche; sin él la conducción no cambia', () => {
  const { car } = drive(CAR, [[4, { handbrake: true }]]);
  assert.ok(Math.abs(car.speed) < 0.1 && Math.abs(car.x) < 0.1);
  const script = [[1, { throttle: 1, steer: 0.6 }], [0.5, { throttle: -1 }], [1, { steer: -1, throttle: 1 }]];
  const a = drive({ ...CAR, drift: false }, script).car, b = drive(CAR, script).car;
  assert.deepEqual([a.x, a.z, a.heading], [b.x, b.z, b.heading]);
});

test('la pareja va en el descapotable y la melena se tiende con la velocidad', () => {
  const model = vehicleModel('coche');
  assert.ok(model.getObjectByName('Pareja'));
  const back = () => { model.updateMatrixWorld(true); return Math.min(...model.children.filter((m) => m.material?.color?.getHexString() === 'f4cf58').map((m) => m.position.z)); };
  const still = back();
  for (let i = 0; i < 120; i++) model.animate(1 / 60, 20, 0);
  assert.ok(back() < still - 0.1);
});

test('los coches caben en su huella, son sólidos y llevan las luces delante y detrás', () => {
  for (const [id, make] of [...Object.entries(CAR_TYPES), ['bus', busParts]]) {
    const g = assemble(make());
    g.computeBoundingBox();
    const { min, max } = g.boundingBox, bus = id === 'bus';
    assert.ok(max.z <= (bus ? 5.3 : 1.98) && min.z >= (bus ? -5.15 : -1.98), `${id} largo ${min.z} ${max.z}`);
    assert.ok(max.x <= (bus ? 1.4 : 1.02), `${id} ancho ${max.x}`);
    assert.ok(Math.abs(min.y) < 0.09, `${id} apoya en ${min.y}`);
    const { position, lampEmission, rearLamp } = g.attributes;
    for (let i = 0; i < position.count; i++) if (lampEmission.getX(i) > 0) assert.equal(position.getZ(i) < 0, rearLamp.getX(i) === 1);
    assert.ok([...g.attributes.normal.array].every(Number.isFinite));
  }
});
