import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { curva, palanca, valida, suaviza, botonera, BOTONES, FABRICA, PASEO } from '../src/mando.js';
import { mantiene } from '../src/diorama/pantalla.js';
import { creaAtasco } from '../src/movil.js';
import { createWorld, createCar, stepCar, carBlocked, isDrivable } from '../src/world.js';
import { mergeInput, flightInput } from '../src/gamepad.js';
const lee = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('el joystick gira hacia su lado, acelera hacia arriba y frena hacia abajo', () => {
  assert.equal(palanca(1, 0).steer, -1); assert.equal(palanca(-1, 0).steer, 1); // positivo es izquierda, como en el teclado
  assert.equal(palanca(0, -1).throttle, 1); assert.equal(palanca(0, 1).throttle, -1);
  assert.deepEqual(palanca(0.05, 0.05), { throttle: 0, pitch: 0, steer: 0, handbrake: false, rise: 0, fall: 0 });
  // Perdona: con el pulgar un poco caído no frena, en diagonal no se pierde gas y a medio recorrido ya va a fondo.
  assert.ok(palanca(0.95, 0.28).throttle >= 0); assert.ok(palanca(0.75, 0.66).throttle >= 0); assert.equal(palanca(0, -0.7).throttle, 1);
  const d = palanca(0.71, -0.71); assert.ok(d.throttle > 0.95 && d.steer < -0.5);
  const atras = palanca(0.3, 0.95); assert.ok(atras.throttle < -0.9 && atras.steer < 0);
});

test('a pie, con el dron y con el Tesla en vuelo se gira en el sitio', () => {
  for (const m of ['pie', 'dron', 'vuelo']) {
    for (const [x, y] of [[1, 0], [-1, 0], [0.95, 0.2], [0.95, -0.2]]) { const l = palanca(x, y, 100, m); assert.equal(l.throttle, 0, m); assert.ok(Math.abs(l.steer) > 0.8); }
    assert.equal(palanca(0, -1, 100, m).throttle, 1); assert.equal(palanca(0, 1, 100, m).throttle, -1);
  }
  assert.ok(palanca(1, 0, 100, 'coche').throttle > 0.4);
});

test('la sensibilidad cambia la respuesta intermedia, no el tope', () => {
  for (const s of [50, 100, 150]) { assert.equal(curva(1, s), 1); assert.equal(curva(-1, s), -1); assert.equal(curva(0, s), 0); }
  assert.ok(curva(0.5, 50) < curva(0.5, 100) && curva(0.5, 100) < curva(0.5, 150));
});

test('los ajustes guardados se comprueban y lo raro vuelve a lo de fábrica', () => {
  assert.deepEqual(valida(null), FABRICA);
  assert.deepEqual(valida({ modo: 'flechas', sensibilidad: '130' }), { modo: 'flechas', sensibilidad: 130 });
  assert.equal(valida({ modo: 'completo' }).modo, 'completo');
  assert.deepEqual(valida({ modo: 'x', sensibilidad: 9999 }), FABRICA);
});

test('el modo sencillo deja dos botones, uno a pie, y el Tesla en vuelo siempre puede aterrizar', () => {
  assert.deepEqual(botonera('tesla', 'joystick'), ['gas', 'freno']); assert.deepEqual(botonera('dron', 'joystick'), ['subir', 'bajar']);
  assert.deepEqual(botonera('pie', 'joystick'), ['montar']); assert.equal(botonera('coche', 'completo').length, 4);
  for (const m of ['joystick', 'completo']) assert.ok(botonera('vuelo', m).includes('posar'), m);
});

test('con el joystick se va a paso de ciudad, el volante es suave y al soltar se endereza enseguida', () => {
  const e = {}, dt = 1 / 60, lectura = palanca(1, -0.4);
  assert.ok(suaviza(e, lectura, 5, dt).throttle > 0.5); assert.equal(suaviza(e, lectura, PASEO + 1, dt).throttle, 0);
  assert.ok(suaviza(e, lectura, PASEO + 1, dt, Infinity).throttle > 0.5); assert.equal(suaviza(e, palanca(0, 1), 20, dt).throttle, -1);
  const f = {}; assert.ok(Math.abs(suaviza(f, lectura, 0, dt).steer) < 0.3); for (let i = 0; i < 30; i++) suaviza(f, lectura, 0, dt); assert.ok(f.steer < -0.9);
  for (let i = 0; i < 15; i++) suaviza(f, null, 0, dt); assert.equal(suaviza(f, null, 0, dt), null);
});

test('rozar una pared en táctil no clava el coche, y nunca entra donde no cabe', () => {
  const data = JSON.parse(lee('data/cartagena.json')), world = createWorld(data), dt = 1 / 30, gas = { throttle: 1, steer: 0, handbrake: false };
  const tramos = data.roads.filter(isDrivable).flatMap((r) => r.p.slice(1).map((b, i) => [r.p[i], b])).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 30);
  const cuenta = { sin: 0, con: 0, n: 0 };
  for (let k = 0; k < tramos.length; k += Math.ceil(tramos.length / 150)) {
    const [a, b] = tramos[k], start = { x: a[0] + (b[0] - a[0]) * 0.3, z: a[1] + (b[1] - a[1]) * 0.3, heading: Math.atan2(b[0] - a[0], b[1] - a[1]) + (k % 2 ? 0.4 : -0.4) };
    if (carBlocked(world, start.x, start.z, start.heading)) continue;
    const corre = (perdona) => {
      const car = createCar(start); car.perdona = perdona; let toca = false, clavado = 0;
      for (let i = 0; i < 240; i++) {
        const { x, z } = car; stepCar(world, car, car.speed > 13 ? { ...gas, throttle: 0 } : gas, dt); toca ||= Boolean(car.hit);
        if (perdona && car.hit) { assert.ok(!carBlocked(world, car.x, car.z, car.heading), 'dentro de algo'); assert.ok(Math.hypot(car.x - x, car.z - z) < 1.3, 'salto'); }
        if (toca && Math.hypot(car.x - x, car.z - z) < 0.02) clavado++;
      }
      return { toca, clavado };
    };
    const sin = corre(false); if (!sin.toca) continue;
    cuenta.n++; cuenta.sin += sin.clavado; cuenta.con += corre(true).clavado;
  }
  console.log(`rozando ${cuenta.n} calles, segundos parado: ${(cuenta.sin / 30 / cuenta.n).toFixed(2)} → ${(cuenta.con / 30 / cuenta.n).toFixed(2)}`);
  assert.ok(cuenta.n > 30); assert.ok(cuenta.con < cuenta.sin * 0.6);
});

test('si se pide marcha y el coche no se mueve, se ofrece recolocarlo', () => {
  const a = creaAtasco(), dt = 0.1, quieto = { pide: 1, velocidad: 0, conduce: true }; let v = false;
  for (let i = 0; i < 15; i++) v = a(dt, quieto); assert.equal(v, false); for (let i = 0; i < 15; i++) v = a(dt, quieto); assert.equal(v, true);
  assert.equal(a(dt, { ...quieto, velocidad: 8 }), false); for (let i = 0; i < 60; i++) v = a(dt, { ...quieto, pide: 0 }); assert.equal(v, false);
});

test('lo que se esconde en el móvil sigue en el menú ☰', () => {
  const h = lee('index.html'), panel = h.slice(h.indexOf('class="a-mano"'), h.indexOf('</section>', h.indexOf('class="a-mano"')));
  for (const id of ['tesla-fly', 'boat-reset', 'drive-camera', 'day-clock', 'mute', 'radio', 'credits-open']) { assert.ok(panel.includes(`data-pulsa="${id}"`), id); assert.ok(h.includes(`id="${id}"`), id); }
  for (const v of ['coche', 'tuktuk', 'moto', 'tesla', 'bici', 'dron', 'lancha']) assert.ok(panel.includes(`data-vehicle="${v}"`), v);
  assert.match(panel, /data-recoloca/); assert.match(lee('src/movil.js'), /requestFullscreen/);
  const c = h.slice(h.indexOf('<dialog id="credits-dialog"')); assert.match(c, /openstreetmap\.org\/copyright/); assert.match(c, /ign\.es/);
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
