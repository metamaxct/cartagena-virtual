import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { curva, palanca, valida, BOTONES, FABRICA } from '../src/mando.js';
import { mantiene } from '../src/diorama/pantalla.js';
import { mergeInput, flightInput } from '../src/gamepad.js';
const lee = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('el joystick gira hacia su lado, acelera hacia arriba y frena hacia abajo', () => {
  assert.equal(palanca(1, 0).steer, -1); assert.equal(palanca(-1, 0).steer, 1); // positivo es izquierda, como en el teclado
  assert.equal(palanca(0, -1).throttle, 1); assert.equal(palanca(0, 1).throttle, -1);
  assert.deepEqual(palanca(0.05, 0.05), { throttle: 0, pitch: 0, steer: 0, handbrake: false, rise: 0, fall: 0 });
  // Girar con el pulgar un poco caído no frena, y en diagonal se gira y se acelera a la vez.
  assert.equal(palanca(0.95, 0.28).throttle, 0);
  const d = palanca(0.71, -0.71); assert.ok(d.throttle > 0.4 && d.steer < -0.5);
});

test('la sensibilidad cambia la respuesta intermedia, no el tope', () => {
  for (const s of [50, 100, 150]) { assert.equal(curva(1, s), 1); assert.equal(curva(-1, s), -1); assert.equal(curva(0, s), 0); }
  assert.ok(curva(0.5, 50) < curva(0.5, 100) && curva(0.5, 100) < curva(0.5, 150));
});

test('los ajustes guardados se comprueban y lo raro vuelve a lo de fábrica', () => {
  assert.deepEqual(valida(null), FABRICA);
  assert.deepEqual(valida({ modo: 'flechas', sensibilidad: '130' }), { modo: 'flechas', sensibilidad: 130 });
  assert.deepEqual(valida({ modo: 'x', sensibilidad: 9999 }), FABRICA);
});

test('siempre hay cuatro botones distintos y todos los vehículos tienen los suyos', () => {
  const vehiculos = [...lee('index.html').matchAll(/data-vehicle="(\w+)"/g)].map((m) => m[1]);
  for (const v of [...vehiculos, 'pie']) { assert.equal(new Set(BOTONES[v]).size, 4, v); }
  assert.equal(lee('index.html').match(/<div class="botones">([\s\S]*?)<\/div>/)[1].match(/<button/g).length, 4);
});

test('joystick, botones y mando físico conviven, también volando', () => {
  const parado = { throttle: 0, steer: 0, handbrake: false };
  assert.equal(mergeInput({ ...parado, throttle: 1 }, palanca(0.6, 0.9)).throttle, 1); // el botón de gas manda
  const v = flightInput(flightInput({ ...parado, rise: 1, fall: 0 }, palanca(0, -1)), null);
  assert.deepEqual([v.throttle, v.rise, v.handbrake], [1, 1, false]);
});

test('las opciones salen al empezar y en Explorar', () => {
  const h = lee('index.html'); assert.equal(h.match(/class="ajustes-mando"/g).length, 2);
  for (const n of ['modo', 'lado', 'sensibilidad']) assert.equal(h.match(new RegExp(`name="${n}"`, 'g')).length, 2, n);
});

test('la ciudad, las maquetas, el teatro y los crímenes mantienen la pantalla encendida', () => {
  for (const f of ['index.html', 'diorama.html', 'sombras.html', 'crimenes.html']) assert.ok(lee(f).includes('src="./src/diorama/pantalla.js"'), f);
});

test('la pantalla se recupera al volver, aguanta que la nieguen y se suelta si nadie la toca en media hora', async () => {
  let t = 0, pedidas = 0, niega = false, viva = null; const oye = {}, doc = { hidden: false, addEventListener: (k, f) => { oye[k] = f; } }, espera = () => new Promise((r) => setImmediate(r));
  const nav = { wakeLock: { async request() { if (niega) throw Error('batería'); pedidas++; let f; viva = { addEventListener: (_, g) => { f = g; }, release() { viva = null; f(); } }; return viva; } } };
  const p = mantiene({ nav, doc, ventana: { addEventListener: (k, f) => { oye[k] = f; } }, ahora: () => t }); await espera();
  assert.equal(p.encendida, true); p.repasa(); await espera(); assert.equal(pedidas, 1);
  viva.release(); assert.equal(p.encendida, false); oye.visibilitychange(); await espera(); assert.equal(p.encendida, true); // vuelve a la pestaña
  t = 29 * 60e3; p.repasa(); assert.equal(p.encendida, true);
  t = 31 * 60e3; p.repasa(); assert.equal(p.encendida, false); p.repasa(); await espera(); assert.equal(p.encendida, false);
  niega = true; oye.pointerdown(); await espera(); assert.equal(p.encendida, false); niega = false; oye.pointerdown(); await espera(); assert.equal(p.encendida, true);
  assert.equal(mantiene({ nav: {}, doc, ventana: {} }), null);
});
