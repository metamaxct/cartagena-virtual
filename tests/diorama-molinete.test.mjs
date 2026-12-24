import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/molinete-datos.js';
import { ficha } from '../src/diorama/molinete-ficha.js';
import { sonidos } from '../src/diorama/molinete-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { vuelta } from '../src/diorama/foto-maqueta.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const { abs, sin, cos, PI, max, hypot } = Math;
const M = (() => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/molinete.bin.gz', import.meta.url))); return new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); })();
const lejos = (l, d, que) => { for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) assert.ok(hypot(l[i][0] - l[j][0], l[i][1] - l[j][1]) >= d, `${que} ${l[i]} / ${l[j]}`); };
test('la cuesta sube sin saltos y los caminantes no atraviesan casas', () => {
  const v = vuelta(D.SUBIDA, 0.7), p = {}; let y0 = null, sube = 0; for (let s = 0; s <= v.L; s += 0.1) { v.en(s, p); const y = D.altura(p.x, p.z); if (y0 !== null) assert.ok(abs(y - y0) < 0.09, `escalón en ${p.x.toFixed(1)} ${p.z.toFixed(1)}`); y0 = y; sube = max(sube, y); for (const c of [...D.casas, D.CAFE, D.TABERNA]) assert.ok(!D.dentro(c, p.x, p.z, 0.3), `${p.x.toFixed(1)} ${p.z.toFixed(1)}`); } assert.equal(sube, D.CIMA);
});
test('en el café nadie se pisa: mesas, sillas, columnas y camareras', () => {
  lejos(D.veladores, 1.2, 'mesas'); lejos(D.publico.map((p) => [p.x, p.z]), 0.8, 'público'); const F = D.CAFE; for (const p of D.publico) { assert.ok(D.dentro(F, p.x, p.z, -F.g - 0.25) && !D.dentro(D.TABLADO, p.x, p.z, 0.6)); for (const [x, z] of D.veladores) assert.ok(hypot(x - p.x, z - p.z) > 0.55, 'demasiado cerca de la mesa'); for (const [x, z] of D.COLUMNAS) assert.ok(hypot(x - p.x, z - p.z) > 0.4); }
  const v = vuelta(D.RONDA, 0.55), q = {}; for (let s = 0; s < v.L; s += 0.1) { v.en(s, q); assert.ok(D.dentro(F, q.x, q.z, -F.g - 0.3) && !D.dentro(D.TABLADO, q.x, q.z, 0.2)); for (const p of D.publico) assert.ok(hypot(q.x - p.x, q.z - p.z) > 0.5, `camarera y ${p.k}`); for (const [x, z] of D.veladores) assert.ok(hypot(q.x - x, q.z - z) > 0.6); for (const [x, z] of D.COLUMNAS) assert.ok(hypot(q.x - x, q.z - z) > 0.4); }
});
test('el cuadro cabe en el tablado y la bailaora no choca con nadie', () => {
  const T = D.TABLADO; for (const [k, x, z] of D.cuadroF) assert.ok(D.dentro(T, x, z, -0.35), k); lejos(D.cuadroF.map((c) => [c[1], c[2]]), 0.65, 'cuadro');
  for (let t = 0; t < D.CICLO; t += 0.05) { const b = D.baile(t); assert.ok(D.dentro(T, b.x, b.z, -0.35)); for (const [k, x, z] of D.cuadroF) assert.ok(hypot(b.x - x, b.z - z) > 0.85, k); }
});
test('baile, palmas y guitarra cierran a la vez', () => {
  assert.equal(D.CICLO % D.COMPAS, 0); const a = D.baile(0), b = D.baile(D.CICLO - 1e-4), giro = (g) => ((g % (2 * PI)) + 2 * PI) % (2 * PI); assert.ok(hypot(a.x - b.x, a.z - b.z) < 0.01 && abs(sin(giro(a.g)) - sin(giro(b.g))) < 0.01);
  for (let t = 0.05; t < D.CICLO; t += 0.05) { const p = D.baile(t - 0.05), q = D.baile(t), d = abs(q.g - p.g); assert.ok(Math.min(d, abs(d - 2 * PI)) < 0.2, `giro en ${t.toFixed(2)}`); }
  for (const s of sonidos()) if (s.compas) { const d = s.crea(), seg = d.datos.length / d.sr; assert.ok(abs(D.CICLO / seg - Math.round(D.CICLO / seg)) < 1e-4, s.id); } assert.ok(D.abre(0) < 1e-9 && D.abre(D.TIEMPO / 2) > 0.99);
});
test('ninguna vista nace dentro de una casa', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre), `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -5, z], [x, z < 0 ? 17 : 8, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const e = lee('../src/diorama/molinete-escena.js') + lee('../src/diorama/molinete-obra.js') + lee('../src/diorama/molinete-datos.js'); for (const k of new Set(e.match(/\bo_[a-z_]+[0-9]?\b/g))) if (k !== 'o_') assert.ok(M.get(k)?.length > 2, k); for (const k of M.keys()) assert.ok(e.includes(`'${k}'`), `${k} no se usa`); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 4, 12, 1]; for (const c of sonidos()) { const { g, pan } = ganancia(c, cam); assert.ok(g > 0 && abs(pan) <= 1, `${c.id}: volumen y lado`); }
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.interpretado.some((t) => /No es ninguno en concreto/.test(t)) && ficha.imaginado.some((t) => /no copia ninguna pieza/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.molinete); assert.equal(catalogo.find((d) => d.id === 'molinete').epoca, '1899'); });
