import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/refugio-datos.js';
import { ficha } from '../src/diorama/refugio-ficha.js';
import { sonidos } from '../src/diorama/refugio-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { vuelta } from '../src/diorama/foto-maqueta.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const { abs, sin, cos, PI, max, hypot } = Math;
const M = (() => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/refugio.bin.gz', import.meta.url))); return new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); })();
const enGaleria = (x, z, m, que) => assert.ok(D.planta(x, z) < -m, `${que} ${x.toFixed(2)} ${z.toFixed(2)} a ${D.planta(x, z).toFixed(2)}`);
test('las cuatro bocas llevan a las dos galerías sin pisar roca', () => {
  for (const x of D.BOCAS) for (let z = D.G1.z; z < D.ZF; z += 0.2) enGaleria(x, z, 0.5, 'boca'); for (const x of D.PASOS) for (let z = D.G2.z; z < D.G1.z; z += 0.2) enGaleria(x, z, 0.5, 'paso');
  for (const c of D.caminos) for (const [x, z] of c.pts) if (z < D.ZF && z < c.f[1] - 0.5) enGaleria(x, z, 0.3, c.p.t);
});
test('cada asiento está en un banco y nadie se sienta encima de otro', () => {
  const l = [...D.dentro.map(([k, x, b]) => [k, ...D.sienta(x, b)]), ...D.apretados.map(([k, x, b]) => [k, ...D.sienta(x, b)]), ...D.calle.filter((p) => p.s).map((p) => [p.s, ...D.sienta(...p.fin)])]; assert.ok(l.length > 50, `${l.length} sentados`);
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) assert.ok(hypot(l[i][1] - l[j][1], l[i][2] - l[j][2]) > 0.65, `${l[i]} / ${l[j]}`);
});
test('en la alarma nadie choca, todos llegan antes del final y vuelven a su sitio', () => {
  const P = [0, 0, 0], en = (c, t) => { const { s } = D.lugar(c, t); D.donde(c, s, P); return [P[0], P[2], s >= c.L]; };
  for (let t = 0; t < D.CICLO; t += 0.1) { const l = D.caminos.map((c) => en(c, t)); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (!l[i][2] || !l[j][2]) assert.ok(hypot(l[i][0] - l[j][0], l[i][1] - l[j][1]) > 0.5, `${D.caminos[i].p.t} y ${D.caminos[j].p.t} en ${t.toFixed(1)}`); }
  for (const c of D.caminos) { assert.ok(c.sale >= D.SIRENA[0] && c.llega < D.GOLPES[0], `${c.p.t} llega en ${c.llega.toFixed(1)}`); assert.ok(2 * D.MITAD - c.llega > D.FIN[0] - 10 && 2 * D.MITAD - c.sale < D.CICLO); const a = en(c, 0), b = en(c, D.CICLO - 1e-4); assert.ok(hypot(a[0] - b[0], a[1] - b[1]) < 0.01); }
});
test('la carretilla cierra su viaje dentro de la galería', () => {
  assert.equal(D.CICLO % D.VIAJE, 0); const a = D.carretilla(0), b = D.carretilla(D.VIAJE - 1e-5); assert.ok(hypot(a.x - b.x, a.z - b.z) < 0.01 && abs(sin(a.g) - sin(b.g)) < 0.01);
  for (let t = 0; t < D.VIAJE; t += 0.05) { const m = D.carretilla(t); for (const u of [0, 1.1]) enGaleria(m.x + u * sin(m.g), m.z + u * cos(m.g), 0.15, `carretilla en ${t.toFixed(1)}`); }
});
test('ninguna vista nace dentro de una casa', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre), `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -5, z], [x, z < 0 ? 17 : 8, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const e = lee('../src/diorama/refugio-escena.js') + lee('../src/diorama/refugio-obra.js') + lee('../src/diorama/refugio-datos.js'); for (const k of new Set(e.match(/\bw_r_[a-z_]+[0-9]?\b/g))) if (k !== 'w_r_') assert.ok(M.get(k)?.length > 2, k); for (const k of M.keys()) assert.ok(e.includes(`'${k}'`), `${k} no se usa`); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 4, 12, 1]; for (const c of sonidos()) { const { g, pan } = ganancia(c, cam); assert.ok(g > 0 && abs(pan) <= 1, `${c.id}: volumen y lado`); }
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.imaginado.some((t) => /No es el plano del refugio/.test(t)) && ficha.imaginado.some((t) => /ningún ataque concreto/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.refugio); assert.equal(catalogo.find((d) => d.id === 'refugio').epoca, 'guerra'); });
