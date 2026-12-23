import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/olite-datos.js';
import { ficha } from '../src/diorama/olite-ficha.js';
import { sonidos } from '../src/diorama/olite-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
test('el casco mide lo que consta, es simétrico y no se cruza consigo mismo', () => {
  assert.equal(D.BUQUE.L, 110); for (let t = 0; t <= 1; t += 0.02) { let y = -99; for (let s = 0; s <= 1; s += 0.05) { const p = D.forro(t, s); assert.ok(p.every(Number.isFinite) && p[0] >= 0 && p[0] <= D.BUQUE.B / 2 + 0.05 && p[1] > y); y = p[1]; } } assert.ok(abs(D.manga(0.5) * 2 - D.BUQUE.B) < 1e-9 && D.ROTURA > 2 / 3 - 0.01);
});
test('el buque flota lejos del fondo, de la isla y del muelle, y el pecio descansa en el fondo', () => {
  for (let t = 0; t <= 1; t += 0.05) for (const k of [-1, 1]) { const [x, , z] = D.enBuque(k * D.manga(t), 0, t); assert.ok(D.suelo(x, z) < -D.BUQUE.T - 0.3, `${x.toFixed(0)} ${z.toFixed(0)}`); assert.ok(!(x < D.MUELLE.x1 && z < D.MUELLE.z1)); }
  for (const p of [D.PECIO.popa, D.PECIO.proa]) assert.ok(abs(p.y - D.BUQUE.T - D.FONDO) < 1);
});
test('la barca vuelve a su sitio al cerrar la vuelta, no salta y no pisa tierra', () => {
  let a = D.barca(0); for (let t = 0.1; t <= D.CICLO + 0.05; t += 0.1) { const b = D.barca(t); assert.ok(hypot(b.x - a.x, b.z - a.z) < 0.7, `salta en ${t.toFixed(1)}`); const g = Math.atan2(sin(b.yaw - a.yaw), cos(b.yaw - a.yaw)); assert.ok(abs(g) < 0.12, `gira de golpe en ${t.toFixed(1)}: ${g.toFixed(2)}`); assert.ok(D.suelo(b.x, b.z) < -1 && !(b.x < D.MUELLE.x1 && b.z < D.MUELLE.z1)); a = b; }
});
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) { if (w.ancla) continue; for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) + 0.5, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = [...D.contorno.flatMap(([x, z]) => [[x, -33, z], [x, x > 0 ? 50 : 24, z]]), ...D.contornoB.flatMap(([x, z]) => [[x, -33, z], [x, 18, z]])];
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/guerra.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); for (const k of new Set([...lee('../src/diorama/olite-escena.js').matchAll(/'(w_g_[a-z0-9_]+)'/g)].map((m) => m[1]))) assert.ok(M.get(k)?.length > 2, k); });
test('cada sonido es finito, no satura y cierra el bucle; los de la llegada callan en el rescate', () => {
  const dato = { llegada: true, paca: [0, 0, 0] }, l = sonidos(dato); for (const c of l) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
  const n = (id) => l.find((c) => c.id === id).nivel(); assert.deepEqual([n('máquina'), n('barca')], [1, 0]); dato.llegada = false; assert.deepEqual([n('máquina'), n('barca')], [0, 1]);
});
test('la ficha da las cifras y sus dudas, y dice lo inventado', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /1\.476/.test(t) && /1\.223/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t)) && ficha.interpretado.some((t) => /popa/.test(t))); assert.equal(dioramas.olite.epoca, 'guerra'); });
