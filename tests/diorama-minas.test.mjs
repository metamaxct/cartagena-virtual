import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/minas-datos.js';
import { ficha } from '../src/diorama/minas-ficha.js';
import { sonidos } from '../src/diorama/minas-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const { abs, sin, cos, PI, max, hypot } = Math;
test('las medidas siguen a los hallazgos de la sierra', () => { assert.ok(D.POZO.r * 2 > 2 && D.POZO.r * 2 < 2.4); assert.ok(D.PINT.r * 2 > 1.8 && D.PINT.r * 2 < 2.1); const m = lee('../src/diorama/minas-obra.js'); assert.ok(m.length); assert.ok(D.PILARES.length === 3 && D.CIMA > D.T1 && D.T1 > D.T2 && D.T2 > D.T3 && D.T3 > D.VIA); });
test('pozos y galerías están huecos y se comunican; alrededor hay roca', () => {
  for (let y = D.POZO.y0 + 0.3; y < D.CIMA; y += 0.25) assert.ok(D.hueco(D.POZO.x, y, D.POZO.z) < 0, 'pozo ' + y); for (let y = D.PINT.y0 + 0.3; y < D.NIVEL; y += 0.25) assert.ok(D.hueco(D.PINT.x, y, D.PINT.z) < 0, 'interior ' + y);
  for (let x = D.POZO.x; x < 16; x += 0.25) assert.ok(D.hueco(x, D.NIVEL + 1, -0.8) < 0, 'nivel ' + x); for (let x = -9; x < 23; x += 0.25) assert.ok(D.hueco(x, D.HONDO + 1, -0.8) < 0, 'hondo ' + x);
  for (const [x, , r] of D.PILARES) assert.ok(r > 0.8 && x > -9 && x < 9); for (const [x, z] of D.PILARES) assert.ok(D.roca(x, -3, z) < 0, 'pilar'); assert.ok(D.roca(-30, -12, -5) < 0 && D.roca(30, -10, -5) < 0); });
test('el cesto viaja sin saltos y nunca atraviesa la roca', () => { let a = null; for (let t = 0.05; t < 104; t += 0.05) { const { cesto: e } = D.ciclo(t); if (a) assert.ok(hypot(e[0] - a[0], e[1] - a[1], e[2] - a[2]) < 1.75, `salto en ${t.toFixed(2)}`); if (e[1] < D.CIMA - 3 && t < 84) assert.ok(D.hueco(...e) < 0.05, `roca en ${t.toFixed(2)} ${e.map((v) => v.toFixed(1))}`); a = e; } const u = D.ciclo(0), v = D.ciclo(D.CICLO - 1e-6); for (const k of ['p1', 'p2', 'p3', 'h1', 'h2']) assert.ok(abs(u[k] - v[k]) < 0.01, k); });
test('los porteadores pisan suelo libre', () => { for (let t = 0; t < D.CICLO; t += 0.1) { const b = D.ciclo(t); for (const [x, y, zz] of [[b.p1, D.HONDO, [-0.75, -1.4]], [b.p2, D.NIVEL, [-0.72, -1.3]]]) for (const z of zz) assert.ok(D.hueco(x, y + 0.9, z) < 0, `${t.toFixed(1)} ${x.toFixed(1)} ${z}`); } });
test('ninguna vista nace dentro del cerro', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { if (v.ancla) continue; const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z) && y > D.BASE, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, D.BASE - 5, z], [x, 13, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/minas.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); const usadas = new Set([...lee('../src/diorama/minas-escena.js').matchAll(/'(w_m_[a-z0-9]+|burro|p_viejo|porteador|escriba|aguador)'/g)].map((m) => m[1])); assert.ok(usadas.size >= 18); for (const k of usadas) assert.ok(M.get(k)?.length > 2, k); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /Polibio, citado por Estrabón/.test(t)) && ficha.interpretado.some((t) => /no nombra Cartagena/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t)) && ficha.imaginado.some((t) => /un solo cerro/.test(t))); assert.ok(dioramas.minas); assert.equal(catalogo.find((d) => d.id === 'minas').epoca, 'romana'); });
