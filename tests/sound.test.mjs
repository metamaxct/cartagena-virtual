import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineSound, createSound } from '../src/sound.js';
import { VEHICLES } from '../src/vehicles.js';

test('cada vehículo tiene valores válidos y sube de tono al acelerar', () => {
  for (const [id, { top }] of Object.entries(VEHICLES)) {
    for (let v = -2; v <= top; v += top / 40) {
      for (const throttle of [-1, 0, 1]) {
        const s = engineSound(id, v, throttle, top);
        for (const [name, value] of Object.entries(s)) {
          if (name !== 'wave') assert.ok(Number.isFinite(value) && value >= 0, `${id} ${name} = ${value}`);
        }
        assert.ok(s.level <= 0.2 && s.hiss <= 0.2, `${id} demasiado fuerte`);
      }
    }
    assert.ok(engineSound(id, top, 1, top).freq > engineSound(id, 0, 0, top).freq, `${id} no sube de tono`);
  }
});

test('los eléctricos callan parados y los de gasolina no', () => {
  for (const id of ['tesla', 'bici']) assert.equal(engineSound(id, 0, 0, VEHICLES[id].top).level, 0);
  for (const id of ['coche', 'tuktuk', 'moto', 'dron']) assert.ok(engineSound(id, 0, 0, VEHICLES[id].top).level > 0);
});

test('no se crea audio hasta que hay una pulsación', () => {
  let made = 0;
  const sound = createSound({ makeContext: () => { made++; throw new Error('sin audio aquí'); } });
  sound.update('coche', 10, 1, 33);
  sound.bell();
  sound.setMuted(true);
  assert.equal(made, 0);
});

test('el dron zumba agudo, más cuanto más rápido y más alto', () => {
  const top = VEHICLES.dron.top;
  const hover = engineSound('dron', 0, 0, top, 0);
  assert.ok(hover.level > 0 && hover.freq > 150, 'parado en el aire debe sonar');
  assert.ok(engineSound('dron', top, 1, top, 0).freq > hover.freq + 100);
  assert.ok(engineSound('dron', 0, 0, top, 1).freq > hover.freq + 80);
  assert.ok(engineSound('dron', 0, 0, top, 5).freq === engineSound('dron', 0, 0, top, 1).freq, 'la altura se limita a 1');
  // Sin altura, el resto de vehículos suenan igual que antes.
  assert.deepEqual(engineSound('coche', 10, 1, 33), engineSound('coche', 10, 1, 33, 0.9));
  const low = (id) => engineSound(id, 0, 0, VEHICLES[id].top).freq;
  assert.ok(low('moto') > low('coche') * 1.5);
});

test('el motor del coche y el de la moto suenan a la mitad que antes', () => {
  // Antes: coche 0.09 + 0.08 de gas y moto 0.07 + 0.06; el ruido de rodadura, 0.1 y 0.08 en el límite.
  for (const [id, level, hiss] of [['coche', 0.085, 0.05], ['moto', 0.065, 0.04]]) {
    const top = VEHICLES[id].top;
    const s = engineSound(id, top, 1, top);
    assert.ok(s.level <= level + 1e-9, `${id} level ${s.level}`);
    assert.ok(s.hiss <= hiss + 1e-9, `${id} hiss ${s.hiss}`);
  }
});
