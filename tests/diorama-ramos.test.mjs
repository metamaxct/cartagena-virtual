import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/ramos-datos.js';
import { faroles, iglesia } from '../src/diorama/resucitado-datos.js';
import { ficha } from '../src/diorama/ramos-ficha.js';
import { sonidos, FRASES, FORMA, compases } from '../src/diorama/ramos-sonido.js';
import { recorrido } from '../src/diorama/recorridos/ramos.js';
import { unpack } from '../src/diorama/piezas.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8'), semilla = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
test('el trono sale recto, se para y tuerce hacia +X sin saltos, y la imagen cierra a negro al volver a empezar', () => {
  let a = D.anda(0); for (let t = 0.1; t < D.CICLO; t += 0.1) { const b = D.anda(t); assert.ok(b >= a - 1e-9 && b - a < 0.036, `${t}`); a = b; } assert.ok(Math.abs(a - D.TRAMO[0] - D.TRAMO[1]) < 1e-9);
  for (const t of [20, 40, 71]) { assert.ok(Math.abs(D.fila(t)) < 1e-9 && D.marcha(t) === 0); } assert.ok(D.velo(0.05) > 0.98 && D.velo(D.CICLO - 0.05) > 0.98 && D.velo(50) === 0);
  let g = 0; for (let d = 0; d < 11.9; d += 0.05) { const [x, z, r] = D.camino(d); assert.ok(r >= g - 1e-9 && r - g < 0.03 && D.dentro(x, z)); g = r; } assert.ok(Math.abs(g - Math.PI / 2) < 1e-9);
  assert.ok(D.trono.w + 0.8 < iglesia.puerta.w, 'cabe por la puerta');
});
test('los niños caben en el tablero, no se pisan, no chocan con las farolas ni con el trono', () => {
  const T = D.todos(); assert.ok(T.length >= 40); for (const [x, z] of T) for (const d of [-D.TRAMO[0], 0, D.TRAMO[1]]) assert.ok(D.dentro(x + d, z), `${x + d} ${z}`);
  for (let i = 0; i < T.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(T[i][0] - T[j][0], T[i][1] - T[j][1]) > 0.5, `${T[i]} ${T[j]}`);
  for (const [, z] of T) for (const [, b] of faroles) assert.ok(Math.abs(z - b) > 0.35, `farola ${z}`); for (const [x, z] of T) for (const [a, b] of D.sillas) assert.ok(Math.abs(z - b) > 0.7 || Math.abs(x - a) > 30, `silla ${z} ${b}`);
  for (let t = 0; t < D.CICLO; t += 0.5) { const [a, b, g] = D.camino(D.anda(t)), s = D.fila(t); for (const [x, z] of T) { const X = x + s - a, Z = z - b, u = X * Math.cos(g) - Z * Math.sin(g), v = X * Math.sin(g) + Z * Math.cos(g); assert.ok(Math.abs(u) > D.trono.w / 2 + 0.25 || Math.abs(v) > D.trono.l / 2 + 0.3, `trono ${t} ${x} ${z}`); for (const [p, q] of D.escolta) assert.ok(Math.hypot(u - p, v - q) > 0.5, `escolta ${t} ${x} ${z}`); } }
});
test('el público no invade el paso ni las sillas', () => { const r = semilla(7), rnd = (a = 0, b = 1) => a + (b - a) * r(), g = D.gentio(rnd, 480); assert.ok(g.length > 300, `${g.length}`); for (const [x, z] of g) assert.ok(!D.barrido(x, z) && D.dentro(x, z)); for (const [x, z] of D.sillas) assert.ok(!D.barrido(x, z)); });
test('las figuras que se usan existen en los paquetes', () => {
  const M = new Set(['ramos', 'encuentro', 'verano', 'imagenes-resucitado'].flatMap((n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return [...unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))].map(([k]) => k); }));
  for (const f of ['escena', 'imagen', 'datos']) for (const m of lee(`../src/diorama/ramos-${f}.js`).matchAll(/'((?:ra|s|w)_[a-zA-Z0-9_]+)'/g)) assert.ok(M.has(m[1]), m[1]);
});
test('la música cuadra y cada sonido es finito, cierra y no satura', () => {
  for (const f of Object.values(FRASES)) assert.equal(compases(f), 8); assert.ok(Math.abs(FORMA.length * 8 * D.COMPAS_T - D.CICLO) < 1e-9);
  for (const s of sonidos({})) { const { datos, sr } = s.crea(); let pico = 0, e = 0; for (const v of datos) { assert.ok(Number.isFinite(v), s.id); pico = Math.max(pico, Math.abs(v)); e += v * v; } assert.ok(pico <= 0.9 && pico > 0.01, `${s.id} ${pico}`); assert.ok(Math.sqrt(e / datos.length) > 0.004, s.id); assert.ok(Math.abs(datos[0] - datos[datos.length - 1]) < 0.2, s.id); if (s.compas) { const n = D.CICLO / (datos.length / sr); assert.ok(Math.abs(n - Math.round(n)) < 1e-3, `${s.id} ${n}`); } }
});
test('la ficha separa lo que consta y dice lo que falta', () => { assert.ok(ficha.documentado.length >= 6 && ficha.interpretado.length >= 4 && ficha.imaginado.length >= 4); for (const [, u] of ficha.fuentes) assert.match(u, /^https:/); assert.match(JSON.stringify(ficha), /Herodes/); assert.equal(recorrido.length, 14); });
