import test from 'node:test';
import assert from 'node:assert/strict';
import { vehicleModel, rollWheels } from '../src/vehicles.js';
import { CAR_TYPES, CAR_TYPE_IDS, assemble, busAxle, busParts } from '../src/coches-trafico.js';
import { createUmbrellas } from '../src/paraguas.js';

test('las ruedas de los coches propios giran, viran y se clavan con el freno de mano', () => {
  for (const id of ['coche', 'tesla', 'moto', 'tuktuk']) {
    const model = vehicleModel(id), { wheels } = model.userData;
    assert.ok(wheels.length >= 2, id);
    for (let i = 0; i < 10; i++) rollWheels(model, 5, 1 / 60, 1);
    for (const w of wheels) assert.ok(Math.abs(w.rotation.x - (10 * 5) / 60 / w.userData.radius) < 1e-6, id);
    if (wheels.length === 4) assert.ok(wheels.filter((w) => w.position.z > 0).every((w) => w.rotation.y > 0.1));
    const rear = wheels.filter((w) => w.position.z < 0).map((w) => w.rotation.x);
    rollWheels(model, 5, 1 / 60, 0, true);
    assert.deepEqual(wheels.filter((w) => w.position.z < 0).map((w) => w.rotation.x), rear);
  }
});

test('en el tráfico sólo giran las ruedas, no el paso de rueda ni la chapa', () => {
  for (const id of CAR_TYPE_IDS) {
    const { position, axle } = assemble(CAR_TYPES[id]()).attributes;
    let turning = 0;
    for (let i = 0; i < position.count; i++) {
      const r = axle.getX(i);
      if (!r) continue;
      turning++;
      assert.ok(Math.hypot(position.getY(i) - r, position.getZ(i) - axle.getY(i)) < r + 0.02, id);
    }
    assert.ok(turning > 400 && turning < position.count / 1.2, `${id}: ${turning}`);
  }
  assert.ok(assemble(busParts()).attributes.axle.array.every((v) => v === 0));
  assert.ok(assemble(busAxle()).attributes.position.count > 100);
});

test('casi todos llevan paraguas y no lo abren a la vez', () => {
  const { reluctance } = createUmbrellas(44);
  assert.ok([...reluctance].filter((v) => v < 1).length > 34);
  assert.ok(new Set(reluctance).size > 20 && [...reluctance].every((v) => v > 1 || v + 0.2 < 1));
});

test('RB es el freno de mano y LB queda libre para el salto', async () => {
  const { createPad } = await import('../src/gamepad.js');
  let on = [];
  const taps = [];
  let keep = false, routes = 0;
  const pad = createPad({ onCamera() {}, onReset() {}, onStatus() {}, onRoute: () => routes++,
    onShoulder: (side) => { taps.push(side); return keep; },
    source: () => [{ connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ value: +on.includes(i), pressed: on.includes(i) })) }] });
  on = [5];
  assert.equal(pad.read().handbrake, true);
  assert.equal(pad.read().handbrake, true);
  on = []; pad.read();
  on = [4]; pad.read(); pad.read();
  assert.deepEqual([taps, routes], [[1, -1], 1]);
  // Pedaleando, ni freno ni ruta.
  on = []; pad.read();
  keep = true; on = [4, 5];
  assert.equal(pad.read().handbrake, false);
  assert.equal(routes, 1);
});

test('el Tesla salta por encima de varios coches, da una vuelta y cae de pie', async () => {
  const { startHop, stepHop } = await import('../src/salto.js');
  const world = { decks: { at: () => null }, heightAt: () => 2 };
  const run = (under) => {
    const car = { x: 0, z: 0, vx: 0, vz: 20, speed: 20, level: 2, spec: { top: 50 }, tunnel: null, hop: null };
    assert.ok(startHop(world, car, -1) && !startHop(world, car));
    let t = 0, high = 0, over = 0, yaw = 0, fall = 0;
    for (; car.hop && t < 20; t += 1 / 60) {
      yaw = car.hop.yaw;
      fall = stepHop(car, 2, under(t), 1 / 60);
      if (car.hop) { high = Math.max(high, car.hop.h); if (car.hop.h > 1.6) over += car.vz / 60; }
    }
    return { t, high, over, yaw, fall };
  };
  const clear = run(() => 0);
  assert.ok(clear.t > 1.6 && clear.t < 2.6, `${clear.t} s`);
  assert.ok(clear.high > 3.8 && clear.high < 6 && clear.over > 25, `${clear.high} m, ${clear.over} m`);
  assert.ok(Math.abs(Math.abs(clear.yaw) - Math.PI * 2) < 0.02 && clear.yaw < 0);
  assert.ok(clear.fall > 0 && clear.fall < 5);
  // Con un coche debajo al bajar, aguanta hasta que se aparta.
  const busy = run((t) => (t < 3 ? 1.6 : 0));
  assert.ok(busy.t > 3 && busy.t < 4.5, `${busy.t} s`);
});
