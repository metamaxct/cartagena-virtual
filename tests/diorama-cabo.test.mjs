import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/cabo-datos.js';
import { ficha } from '../src/diorama/cabo-ficha.js';
import { sonidos } from '../src/diorama/cabo-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const piezas = (f) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${f}.bin.gz`, import.meta.url))); return new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); }, M = new Map([...piezas('cabo'), ...piezas('verano'), ...piezas('visita')]);
test('el faro tiene las medidas que constan y se asienta en llano', () => {
  assert.equal(D.FARO.lado, 20); assert.equal(D.FARO.alto, 11.6); assert.ok(abs(D.FARO.y - 30) <= 1.5 && abs(D.FARO.torre - 50.34) < 0.1); for (let a = 0; a < 2 * PI; a += 0.1) for (const r of [0, 6, 12, 14.1]) assert.ok(abs(D.suelo(D.FARO.x + r * sin(a), D.FARO.z + r * cos(a)) - D.FARO.y) < 0.35, `${a.toFixed(1)} ${r}`);
});
test('el terreno es finito, el bajo no asoma y el pecio cae en la arena', () => {
  let cima = -99; for (let j = 0; j <= D.NZ; j++) for (let i = 0; i <= D.NX; i++) { const y = D.nudo(i, j); assert.ok(Number.isFinite(y) && y > D.BASE + 2 && y < 34); const x = -D.X + i * D.PASO; if (x > 16) cima = max(cima, y); } assert.ok(cima < -1.2 && cima > -5, `cima ${cima}`);
  const c = cos(D.PECIO.yaw), s = sin(D.PECIO.yaw); for (const v of [-25, -12, 0, 12, 25]) { const x = D.PECIO.x + v * s, z = D.PECIO.z + v * c; assert.ok(D.suelo(x, z) < D.FONDO + 3.4, `${v}: ${D.suelo(x, z).toFixed(1)}`); assert.ok(abs(x) < D.X - 2 && abs(z) < D.Z - 5); }
});
test('peces y buzos nadan en el agua, sin atravesar la roca ni salirse', () => {
  for (const b of D.BANCOS) for (let i = 0; i < b[1]; i++) for (let t = 0; t < 180; t += 2.3) { const [x, y, z] = D.banco(b, i, t); assert.ok(abs(x) < D.X && abs(z) < D.Z && y < -0.8, `${b[0]} ${x.toFixed(0)} ${y.toFixed(1)} ${z.toFixed(0)}`); assert.ok(y > D.suelo(x, z) - 0.1, `${b[0]} en la roca: ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); }
  for (const [x, y, z] of D.MEROS) assert.ok(y > D.suelo(x, z) + 0.8); for (const [k, x, y, z] of D.BUZOS) assert.ok(y > D.suelo(x, z) + 0.7 && y < -1, k);
});
test('se bucea en pareja', () => { for (const [i, a] of D.BUZOS.entries()) assert.ok(D.BUZOS.some((b, j) => j !== i && hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]) < 9), `${a[0]} solo`); });
test('la gente del cerro cabe en la explanada y no se pisa', () => { const m = D.FARO.lado / 2; D.gente.forEach(([k, x, z], i) => { const dx = x - D.FARO.x, dz = z - D.FARO.z; assert.ok(hypot(dx, dz) < D.EXPLANADA - 1.4 && max(abs(dx), abs(dz)) > m + 0.5, k); for (const [q, a, b] of D.gente.slice(i + 1)) assert.ok(hypot(x - a, z - b) > 0.7, `${k} y ${q}`); }); });
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) + 0.5, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = [...D.contorno.map(([x, z]) => [x, D.BASE - 4, z]), ...D.contorno.map(([x, z]) => [x, x < 0 ? 26 : 3, z]), [D.FARO.x, D.FARO.y + D.FARO.torre + 2, D.FARO.z]];
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const e = ['escena', 'datos'].map((n) => lee(`../src/diorama/cabo-${n}.js`)).join(''); for (const k of new Set([...e.matchAll(/'([gvw]_[a-z_]+[0-9]?)'/g)].map((m) => m[1]))) assert.ok(M.get(k)?.length > 2, k); for (const k of M.keys()) if (k.startsWith('g_')) assert.ok(e.includes(`'${k}'`), `${k} no se usa`); });
test('cada sonido es finito, no satura y cierra el bucle; arriba y abajo suenan cosas distintas', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 30, 4, 12, 1], dato = { bajo: 0 }, l = sonidos(dato); for (const c of l) { const { g, pan } = ganancia({ ...c, nivel: undefined }, cam); assert.ok(g > 0 && abs(pan) <= 1, c.id); }
  const n = (id) => l.find((c) => c.id === id).nivel(); assert.deepEqual([n('gaviotas'), n('regulador')], [1, 0]); dato.bajo = 1; assert.ok(n('gaviotas') < 0.2 && n('regulador') === 1);
  for (const c of l) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /1995/.test(t) && /1\.931/.test(t)) && ficha.imaginado.some((t) => /fuera de la reserva/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.cabo); assert.equal(catalogo.find((d) => d.id === 'cabo').epoca, 'hoy'); });
