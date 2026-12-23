import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/batel-datos.js';
import { ficha } from '../src/diorama/batel-ficha.js';
import { sonidos } from '../src/diorama/batel-sonido.js';
import { vuelta } from '../src/diorama/foto-maqueta.js';
import { dice } from '../src/diorama/obra.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');

test('la sala tiene las filas ordenadas, sin butacas encimadas ni fuera de las paredes', () => {
  const b = D.butacas(); assert.ok(b.length > 1250 && b.length < 1401, `${b.length}`); for (const [x, y, z] of b) { assert.ok(abs(z - D.eje) < D.anchoSala(x) / 2 - 0.4); assert.ok(y > -5 && y < 12.6); }
  b.forEach(([x, y, z], i) => { for (const [a, c, d] of b.slice(i + 1)) if (abs(y - c) < 1.2) assert.ok(hypot(a - x, d - z) > 0.5, `${x} ${z}`); }); for (const g of [D.patio, D.anfi1, D.anfi2]) assert.ok(g.y1 < g.y0 && g.x1 > g.x0, 'baja hacia la escena');
});
test('la orquesta cabe en el escenario y nadie se sienta encima de otro', () => {
  const o = D.orquesta(); assert.ok(o.length > 45); o.forEach(([, x, y, z], i) => { assert.ok(x > D.escena.x0 - 1.5 && x < D.escena.x1 - 0.4 && abs(z - D.eje) < 8 && y >= D.escena.y); for (const [, a, , c] of o.slice(i + 1)) assert.ok(hypot(a - x, c - z) > 0.62, `${i}`); assert.ok(hypot(x - D.director[0], z - D.director[2]) > 1); });
});
test('los barcos amarrados no se pisan y lo que navega tiene el paso libre', () => {
  const l = D.amarres(), caja = ([, x, z, , L]) => [x - L * 0.165, x + L * 0.165, z - L / 2, z + L / 2]; l.forEach((p, i) => { const a = caja(p); assert.ok(a[2] > D.CANTIL && a[3] < D.muelle.z0, `${i}`); for (const q of l.slice(i + 1)) { const b = caja(q); assert.ok(a[1] < b[0] || b[1] < a[0] || a[3] < b[2] || b[3] < a[2], `${p} y ${q}`); } });
  const v = new Vector3(), w = new Vector3(), V = vuelta(D.estela.velero, 15), R = vuelta(D.estela.batel, 11); for (let s = 0; s < V.L; s += 0.5) { V.en(s, v); assert.ok(v.x < 116 && v.z > D.CANTIL + 5 && v.z < 105); for (const p of l) { const c = caja(p); assert.ok(v.x > c[1] + 3 || v.z > c[3] + 7 || v.z < c[2] - 7, 'velero contra amarrado'); } for (let q = 0; q < R.L; q += 1) { R.en(q, w); assert.ok(hypot(v.x - w.x, v.z - w.z) > 6, 'velero contra batel'); } }
});
test('el público pasea por tierra firme, sin encimarse', () => {
  const g = D.gentio(dice(5), 620); assert.ok(g.length > 400, `${g.length}`); g.forEach(([x, z], i) => { assert.equal(D.macizo(x, z) > 0, false); assert.ok(z < D.CANTIL || (x > D.plataforma[0] && x < D.plataforma[1] && z < D.plataforma[3])); for (const [a, b] of g.slice(i + 1)) assert.ok(hypot(a - x, b - z) > 0.5); }); const v = new Vector3(); for (const p of D.paseos) { const r = vuelta(p, 2.4); for (let s = 0; s < r.L; s += 0.5) { r.en(s, v); assert.equal(D.macizo(v.x, v.z), 0); } }
});
test('ninguna vista de fuera nace dentro de un edificio y las de dentro caben en la sala', () => {
  for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b), s = D.salas.concierto; if (['concierto', 'orquesta', 'sala'].includes(k)) assert.ok(v.d < s.d && [x, y, z].every((q, i) => q > s.min[i] && q < s.max[i]), `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); else assert.ok(y > 0.3 && y > D.macizo(x, z), `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); }
});
test('la pieza de concierto cuadra: acordes, melodía y ciclo', async () => { const t = lee('../src/diorama/batel-sonido.js'), m = JSON.parse(t.match(/MELODIA = (\[\[.*?\]\]);/)[1]); assert.equal(m.reduce((s, [, d]) => s + d, 0), 28 * 4); assert.equal(JSON.parse(t.match(/ACORDES = (\[\[.*?\]\]);/)[1]).length, 28); });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -5, z], [x, 17, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas y con huesos válidos', () => {
  const M = new Map(); for (const n of ['concierto', 'verano']) { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); for (const [k, l] of unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))) M.set(k, l); }
  for (const k of new Set([...lee('../src/diorama/batel-escena.js').matchAll(/'([pw]_[a-z0-9_]+)'/g)].map((m) => m[1]))) { const l = M.get(k); assert.ok(l?.length > 2, k); assert.ok(l[0].userData.joints && l[0].attributes.skinIndex.array.every((q) => q < 11), k); l.forEach((g, i) => { if (i) assert.ok(g.index.count < l[i - 1].index.count, k); assert.ok(g.index.array.every((q) => q < g.attributes.position.count), k); }); }
  for (const [k] of D.orquesta()) assert.ok(M.has(k), k);
});
test('cada sonido es finito, no satura y cierra el bucle', () => {
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
  const p = { batel: [1, 2, 3] }; assert.equal(sonidos(p).find((c) => c.id === 'remos').pos, p.batel);
});
test('la ficha separa lo documentado de lo imaginado y se entra desde Hoy', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.imaginado.some((t) => /ni a personas reales/.test(t)) && /2026/.test(ficha.lugar)); assert.equal(dioramas.batel.epoca, 'hoy');
});
