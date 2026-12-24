import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/peral-datos.js';
import { ficha } from '../src/diorama/peral-ficha.js';
import { sonidos } from '../src/diorama/peral-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const { abs, sin, cos, PI, max, hypot } = Math;
const M = (() => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/peral.bin.gz', import.meta.url))); return new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); })();
test('el casco tiene las medidas del Peral', () => { assert.equal(D.L, 22); assert.ok(abs(2 * D.RZ - 2.87) < 0.01 && abs(2 * D.RY - 2.76) < 0.01); assert.equal(D.EJE, -10); assert.ok(D.grueso(0) === 1 && D.grueso(10.9) < 0.1); });
test('hay 613 acumuladores, todos dentro del casco y sin pisarse', () => {
  const l = D.acumuladores; assert.equal(l.length, 613); const { w, h, d } = D.ACUM; for (const [x, y, z] of l) for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const yy of [y, y + h]) assert.ok(D.dentroDe(x + (sx * w) / 2, yy, z + (sz * d) / 2, 0.03), `${x} ${yy} ${z}`);
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; assert.ok(abs(a[0] - b[0]) >= w - 1e-6 || abs(a[1] - b[1]) >= h - 1e-6 || abs(a[2] - b[2]) >= d - 1e-6, `${a} / ${b}`); }
});
test('los once caben en el casco: ningún vértice atraviesa la chapa', () => {
  assert.equal(D.GENTE.length, 11); assert.equal(new Set(D.GENTE.map((g) => g.k)).size, 11);
  for (const g of D.GENTE) { const p = M.get(g.k)[0].attributes.position, c = cos(g.g), s = sin(g.g); let fuera = 0, peor = ''; for (let i = 0; i < p.count; i++) { const [a, b, e] = [p.getX(i), p.getY(i), p.getZ(i)], x = g.x + a * c + e * s, y = g.y + b, z = g.z - a * s + e * c, torre = ((x - D.TORRE.x) / D.TORRE.a) ** 2 + (z / D.TORRE.b) ** 2 < 1 && y > 1 && y < D.TORRE.y1; if (!torre && !D.dentroDe(x, y, z, 0.03)) { fuera++; peor = [x, y, z].map((v) => v.toFixed(2)).join(' '); } } assert.equal(fuera, 0, `${g.k}: ${fuera} (${peor})`); }
});
test('nadie ocupa el sitio de otro', () => { const G = D.GENTE; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) assert.ok(hypot(G[i].x - G[j].x, G[i].z - G[j].z) > 0.55, `${G[i].k} ${G[j].k}`); });
test('la hondura se corrige sin saltos y las hélices verticales no dan tirones', () => { let a = null; for (let t = 0; t < 2 * D.CICLO + 1; t += 0.05) { const c = D.ciclo(t), g = D.giroDe(t, 'proa'); assert.ok(abs(c.hondo - 10) <= 0.3, 'dos o tres decímetros'); if (a) { assert.ok(abs(c.hondo - a.h) < 0.02 && abs(c.proa - a.p) < 0.1); assert.ok(abs(g - a.g) < 0.09, `tirón en ${t.toFixed(2)}: ${(g - a.g).toFixed(3)}`); } a = { h: c.hondo, p: c.proa, g }; } });
test('ninguna vista nace dentro del casco ni bajo la arena', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre), `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, D.BASE - 2, z], [x, 3, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const usadas = new Set([...D.GENTE.map((g) => g.k), 'p_patron', 'p_catalejo', 'p_senala']); for (const k of usadas) assert.ok(M.get(k)?.length > 2, k); assert.equal(M.size, usadas.size); assert.match(lee('../src/diorama/peral-escena.js'), /for \(const p of GENTE\)/); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -8, 12, 1]; for (const c of sonidos({ proa: 1, popa: 1, bomba: 1 })) { const { g, pan } = ganancia(c, cam); assert.ok(g > 0 && abs(pan) <= 1, `${c.id}: volumen y lado`); }
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /una hora y tres minutos/.test(t)) && ficha.interpretado.some((t) => /613 vasos/.test(t)) && ficha.imaginado.some((t) => /no dónde estaba cada uno/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.peral); assert.equal(catalogo.find((d) => d.id === 'peral').epoca, 'xix'); });
