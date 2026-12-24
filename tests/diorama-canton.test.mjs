import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/canton-datos.js';
import { ficha } from '../src/diorama/canton-ficha.js';
import { sonidos } from '../src/diorama/canton-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const { abs, sin, cos, PI, max, hypot } = Math;
test('la Numancia mide lo que midió y cabe en el puerto', () => { const n = D.NAVE; assert.equal(n.L, 95.6); assert.equal(n.B, 17.3); assert.equal(n.palos.length, 3); assert.ok(n.x - n.L / 2 > D.X0 && n.x + n.L / 2 < D.X1 && n.z + n.B / 2 < D.Z1 && n.z - n.B / 2 > D.MUELLE.z1 + 3); assert.ok(max(...Array.from({ length: 50 }, (_, i) => D.forro(i / 49, 0.6)[0])) <= n.B / 2 + 1e-6); });
test('la lancha va y vuelve sin saltos, sin tocar el muelle, la fragata ni el vapor', () => { let a = null; for (let t = 0; t < 2 * D.CICLO; t += 0.05) { const [x, z, g] = D.ciclo(t).bote; if (a) { assert.ok(hypot(x - a[0], z - a[1]) < 0.3, `salto en ${t.toFixed(2)}`); const dg = abs(Math.atan2(sin(g - a[2]), cos(g - a[2]))); assert.ok(dg < 0.08, `giro en ${t.toFixed(2)}`); } a = [x, z, g]; for (const k of [-4.9, -2.5, 0, 2.5, 4.9]) { const px = x + k * sin(g), pz = z + k * cos(g); assert.ok(pz > D.MUELLE.z1 - 0.05 || px < D.MUELLE.x0, `muelle ${t.toFixed(1)}`); assert.ok(D.suelo(px, pz) < -0.4, `encalla ${t.toFixed(1)} ${px.toFixed(1)} ${pz.toFixed(1)}`); for (let j = -5.5; j <= 5.5; j += 1) { const d = hypot(px - D.VAPOR.x - j * sin(D.VAPOR.yaw), pz - D.VAPOR.z - j * cos(D.VAPOR.yaw)); assert.ok(d > 2, `vapor ${t.toFixed(1)} ${d.toFixed(2)}`); } } } });
test('el pasaje sube de uno en uno y vuelve a formarse la fila', () => { const n = (t) => D.ciclo(t).lleno.filter(Boolean).length; assert.equal(n(0.5), 0); assert.equal(n(20), D.PASAJE); assert.equal(n(60), 0); for (let i = 0; i < D.PASAJE; i++) { assert.ok(D.pasajero(0, i).ve && D.pasajero(89.9, i).ve); const u = D.pasajero(0, i), v = D.pasajero(D.CICLO - 1e-4, i); assert.ok(hypot(u.x - v.x, u.z - v.z) < 0.3, 'fila ' + i); assert.ok(!D.pasajero(30, i).ve); } });
test('los cañonazos van espaciados y nunca durante la tregua', () => { const t = [...D.TIROS, ...D.REPLICA, D.FUERTE].sort((a, b) => a - b); for (let i = 1; i < t.length; i++) assert.ok(t[i] - t[i - 1] > 1.5); assert.ok(t[0] > 41 && t.at(-1) < 64); });
test('ninguna vista nace dentro de un muro o de un monte', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { if (v.ancla) continue; const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) && y > 0, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = [...D.contorno.flatMap(([x, z]) => [[x, D.BASE - 5, z], [x, x < 0 ? 40 : 38, z]]), ...D.contornoB.flatMap(([x, z]) => [[x, D.BASE - 5, z], [x, 14, z]])];
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/canton.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); const usadas = new Set([...lee('../src/diorama/canton-escena.js').matchAll(/'(k_[a-z0-9_]+|burro)'/g)].map((m) => m[1])); assert.ok(usadas.size >= 30); for (const k of usadas) assert.ok(M.get(k)?.length > 2, k); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 6, 30, 1]; for (const c of sonidos()) { const { g, pan } = ganancia(c, cam); assert.ok(g > 0 && Math.abs(pan) <= 1, `${c.id}: volumen y lado`); }
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.interpretado.some((t) => /solo anotó quince/.test(t)) && ficha.interpretado.some((t) => /no coinciden/.test(t)) && ficha.imaginado.some((t) => /varios kilómetros/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.canton); assert.equal(catalogo.find((d) => d.id === 'canton').epoca, 'xix'); });
