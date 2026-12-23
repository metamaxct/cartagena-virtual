import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/escipion-datos.js';
import { ficha } from '../src/diorama/escipion-ficha.js';
import { sonidos } from '../src/diorama/escipion-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, sin, cos, PI, max, min } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
test('el agua baja lo que admiten las fuentes y llega de la rodilla a la cintura', () => {
  assert.ok(-D.AGUA > 0.2 && -D.AGUA <= 0.42); const d = {}; for (const c of D.vados) { let hondo = 0; for (let s = 0; s < c.L - 6; s += 0.5) { c.en(s, d); assert.ok(d.y < D.AGUA + 0.02 || s > c.L - 12, `${s.toFixed(1)}: ${d.y.toFixed(2)}`); hondo = max(hondo, D.AGUA - d.y); } assert.ok(hondo > 0.5 && hondo < 1.05, hondo.toFixed(2)); }
});
test('cada camino del vado acaba al pie de su escala y ninguno atraviesa la muralla', () => { D.vados.forEach((c, i) => { const d = {}, e = D.escalasN[i]; c.en(c.L - 1e-6, d); assert.ok(Math.hypot(d.x - e.x, d.z - e.zp) < 0.6); for (let s = 0; s < c.L; s += 0.5) { c.en(s, d); assert.ok(d.z < D.NORTE.z - 0.5, 'dentro del muro'); } }); for (const c of D.largos) { const d = {}; for (let s = 0; s < c.L; s += 0.5) { c.en(s, d); assert.ok(d.y < D.AGUA && d.z < D.NORTE.z - 4); } } });
test('las escalas llegan al pretil: las de la laguna entran y el muro del istmo es más alto', () => { for (const e of D.escalasN) assert.ok(abs(e.yt - D.NORTE.pretil) < 0.2 && e.zt > D.NORTE.z - 0.3); for (const e of D.escalasE) assert.ok(e.yt >= D.ESTE.pretil && e.z > D.ESTE.z0 && !(e.z > D.PUERTA.z0 && e.z < D.PUERTA.z1)); assert.ok(D.ESTE.ronda > D.NORTE.ronda + 2); });
test('los de dentro acuden a la puerta por la calle, sin pisar casas', () => { const d = {}; for (let s = 0; s < D.refuerzo.L; s += 0.4) { D.refuerzo.en(s, d); for (const c of D.casas) assert.ok(abs(d.x - c.x) > c.w / 2 + 0.2 || abs(d.z - c.z) > c.d / 2 + 0.2, `${d.x.toFixed(1)} ${d.z.toFixed(1)}`); } });
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) + 0.5, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -9, z], [x, 14, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/escipion.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); const usadas = new Set([...lee('../src/diorama/escipion-escena.js').matchAll(/'(w_[rq]_[a-z0-9_]+)'/g)].map((m) => m[1])); assert.ok(usadas.size > 24); for (const k of usadas) assert.ok(M.get(k)?.length > 2, k); });
test('cada sonido es finito, no satura y cierra el bucle; las hachas van con el gesto', () => {
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
  const h = sonidos().find((c) => c.id === 'hachas'), { sr, datos } = h.crea(), v = datos.length / sr / D.HACHA; assert.ok(h.compas && abs(v - Math.round(v)) < 1e-3);
});
test('la ficha da las cifras y sus dudas, y no calla la matanza', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /25\.000 infantes/.test(t)) && ficha.documentado.some((t) => /matar a quienes/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t)) && ficha.interpretado.some((t) => /Molinete y el Sacro/.test(t))); assert.equal(dioramas.escipion.epoca, 'punica'); void min; });
