import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/piedad-datos.js';
import { ACERA } from '../src/diorama/socorro-datos.js';
import { ficha } from '../src/diorama/piedad-ficha.js';
import { sonidos, LLEGADA, SALIDA, CORAL, compases } from '../src/diorama/piedad-sonido.js';
import { recorrido } from '../src/diorama/recorridos/piedad.js';
import { unpack } from '../src/diorama/piezas.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
test('el trono llega, se para ante la puerta y se va sin saltos, y la imagen cierra a negro al volver a empezar', () => {
  let v = D.lugar(0); assert.ok(v > 5.5); for (let t = 0.1; t < D.CICLO; t += 0.1) { const s = D.lugar(t); assert.ok(s <= v + 1e-9 && v - s < 0.05, `${t} ${v - s}`); v = s; } assert.ok(v < -5.2);
  for (const t of [D.LLEGA, 60, D.SALE]) { assert.ok(Math.abs(D.lugar(t)) < 1e-9 && D.andando(t) === 0); } assert.ok(D.velo(0.05) > 0.98 && D.velo(D.CICLO - 0.05) > 0.98 && D.velo(50) === 0); assert.equal(D.CICLO % D.COMPAS_T, 0);
});
test('la procesión cabe entre las aceras y en el tablero en todo el ciclo, y nadie se pisa', () => {
  const T = D.tercio, fila = [...T.capirotes, T.estandarte, ...T.borlas, ...T.banderines, T.cruz], P = D.portan().map(([x, z]) => [-z, D.EJE + x]); let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, gente = D.promesas(rnd, 92); assert.equal(gente.length, 92);
  for (const [x, z] of [...fila, ...P, ...gente]) { assert.ok(z > ACERA.n + 0.3 && z < ACERA.s - 0.3, `z ${z}`); for (const d of [D.ENTRADA, -D.SALIDA]) assert.ok(D.dentro(x + d, z), `${x + d} ${z}`); }
  const todos = [...fila, ...P, ...gente].map((p) => p.slice(0, 2)); for (let i = 0; i < todos.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(todos[i][0] - todos[j][0], todos[i][1] - todos[j][1]) > 0.5, `${todos[i]} ${todos[j]}`);
  void P;
});
test('quienes llevan las flores vienen por la acera, no salen del trono, no se pisan y acaban ante la puerta', () => {
  const P = D.portan().map(([x, z]) => [-z, D.EJE + x]); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, g = D.gentio((a = 0, b = 1) => a + (b - a) * r(), 400), n = D.ramos.length; let antes = null;
  for (let t = 0; t < D.CICLO; t += 0.1) {
    const y = D.ramos.map((_, i) => D.lleva(i, t)), d = D.lugar(t);
    y.forEach(([x, z, , v], i) => {
      assert.ok(v >= 0 && v <= 1); assert.ok(z < D.EJE - 1.6, `${t} ${z}: por la acera, fuera del trono`);
      for (const [a, b] of P) assert.ok(Math.hypot(x - a - d, z - b) > 0.42, `portapasos ${t} ${i}`);
      for (const [a, b] of g) assert.ok(Math.hypot(x - a, z - b) > 0.4, `público ${t} ${i} ${a} ${b}`);
      for (let j = 0; j < i; j++) assert.ok(Math.hypot(x - y[j][0], z - y[j][1]) > 0.55, `${t} ${i} ${j}`);
      if (antes) assert.ok(Math.hypot(x - antes[i][0], z - antes[i][1]) < 0.08, `salto ${t} ${i}`);
    }); antes = y;
  }
  for (let i = 0; i < n; i++) { assert.equal(D.lleva(i, D.OFRENDA.ini - 1)[3], 0); const [x, z, , v] = D.lleva(i, D.SALE); assert.equal(v, 0); assert.ok(Math.abs(x) < 1 && z < 3.1); }
});
test('el público no invade el paso', () => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, rnd = (a = 0, b = 1) => a + (b - a) * r(), g = D.gentio(rnd, 400); assert.ok(g.length > 300); for (const [x, z] of g) assert.ok(!D.barrido(x, z) && D.dentro(x, z)); });
test('las figuras que se usan existen en los paquetes', () => {
  const M = new Set(['piedad', 'encuentro', 'imagenes-socorro'].flatMap((n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return [...unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))].map(([k]) => k); }));
  for (const m of lee('../src/diorama/piedad-escena.js').matchAll(/'((?:pi|s|y)_[a-zA-Z0-9_]+)'/g)) assert.ok(M.has(m[1]), m[1]);
});
test('la música cuadra y cada sonido es finito, cierra y no satura', () => {
  assert.deepEqual([LLEGADA, SALIDA, CORAL].map(compases), [9, 9, 14]);
  for (const s of sonidos({})) { const { datos, sr } = s.crea(); let pico = 0, e = 0; for (const v of datos) { assert.ok(Number.isFinite(v), s.id); pico = Math.max(pico, Math.abs(v)); e += v * v; } assert.ok(pico <= 0.9 && pico > 0.01, `${s.id} ${pico}`); assert.ok(Math.sqrt(e / datos.length) > 0.004, s.id); assert.ok(Math.abs(datos[0] - datos[datos.length - 1]) < 0.2, s.id); if (s.compas) assert.equal(D.CICLO % (datos.length / sr), 0, s.id); }
});
test('la ficha separa lo que consta y dice lo que falta', () => { assert.ok(ficha.documentado.length >= 6 && ficha.interpretado.length >= 4 && ficha.imaginado.length >= 4); for (const [, u] of ficha.fuentes) assert.match(u, /^https:/); assert.match(JSON.stringify(ficha), /granaderos/); assert.equal(recorrido.length, 14); });
