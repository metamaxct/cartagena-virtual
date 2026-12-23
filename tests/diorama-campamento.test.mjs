import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/campamento-datos.js';
import { ficha } from '../src/diorama/campamento-ficha.js';
import { sonidos } from '../src/diorama/campamento-sonido.js';
import { programa, SUBE } from '../src/diorama/fuegos.js';
import { vuelta } from '../src/diorama/foto-maqueta.js';
import { dice } from '../src/diorama/obra.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');

test('las veinticuatro parcelas no se pisan ni invaden las calles', () => {
  assert.equal(D.parcelas.length, 24); assert.equal(new Set(D.parcelas.map((p) => p.n)).size, 24);
  const caja = (p) => { const l = [[-p.w / 2, 0], [p.w / 2, 0], [p.w / 2, -p.f], [-p.w / 2, -p.f]].map(([x, z]) => D.enMundo(p, x, z)); return [Math.min(...l.map((q) => q[0])), max(...l.map((q) => q[0])), Math.min(...l.map((q) => q[1])), max(...l.map((q) => q[1]))]; };
  D.parcelas.forEach((p, i) => { const a = caja(p); assert.ok(a[0] >= -49 && a[1] <= 49 && a[2] >= -46 && a[3] <= 50, p.n); for (const s of [-1, 1]) { const [u, v] = s < 0 ? [-D.calle.x1, -D.calle.x0] : [D.calle.x0, D.calle.x1]; assert.ok(a[1] <= u + 1e-9 || a[0] >= v - 1e-9, p.n + ' en la calle'); } for (const q of D.parcelas.slice(i + 1)) { const b = caja(q); assert.ok(a[1] <= b[0] + 1e-6 || b[1] <= a[0] + 1e-6 || a[3] <= b[2] + 1e-6 || b[3] <= a[2] + 1e-6, `${p.n} y ${q.n}`); } });
  assert.ok(D.parcelas.every((p) => (p.bando === 'c') === (p.x < 0)), 'Carthago al oeste y Roma al este');
});
test('los desfiles cierran la vuelta sin saltos y sin pisar al público', () => {
  const g = D.publico(dice(5), 1200), v = new Vector3(); assert.ok(g.length > 800, `${g.length}`);
  for (const s of [-1, 1]) { const r = vuelta(D.ruta(s), 3.1); let a = null; for (let q = 0; q <= r.L + 0.1; q += 0.1) { r.en(q, v); if (a) assert.ok(hypot(v.x - a[0], v.z - a[1]) < 0.13); a = [v.x, v.z]; for (const l of D.desfile.lados) { r.en(q, v, l); assert.equal(D.macizo(v.x, v.z), 0); for (const [x, z] of g) assert.ok(hypot(x - v.x, z - v.z) > 0.3, `pisa a uno en ${x.toFixed(1)}, ${z.toFixed(1)}`); } } }
});
test('el público no se encima ni se mete en el escenario ni entre los formados', () => {
  const g = D.publico(dice(9), 1200), f = D.formados(); g.forEach(([x, z], i) => { assert.equal(D.macizo(x, z), 0); for (const [a, b] of g.slice(i + 1)) assert.ok(hypot(a - x, b - z) > 0.45); for (const [a, b] of f) assert.ok(hypot(a - x, b - z) > 0.3); });
  assert.equal(f.filter((q) => q[3] === 'c').length, f.filter((q) => q[3] === 'r').length);
});
test('primero se apaga el fuego y después empieza el castillo, dentro del ciclo', () => {
  assert.ok(D.APAGA + 3 < D.FUEGOS[0] && D.FUEGOS[1] < D.CICLO); const l = programa(D.FUEGOS); assert.ok(l.length > 40); for (const s of l) assert.ok(s.t >= D.FUEGOS[0] && s.t + SUBE + s.dura * 1.05 < D.CICLO, `${s.tipo} ${s.t.toFixed(1)}`); assert.deepEqual(programa(D.FUEGOS), l);
});
test('ninguna vista nace dentro de una portada', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > 0.4 && y > (k === 'llama' ? 0 : D.macizo(x, z)), `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -5, z], [x, 12, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas y con huesos válidos', () => {
  const M = new Map(); for (const n of ['fiesta', 'verano']) { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); for (const [k, l] of unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))) M.set(k, l); }
  for (const k of new Set([...lee('../src/diorama/campamento-escena.js').matchAll(/'([fw]_[a-z0-9_]+)'/g)].map((m) => m[1]))) { const l = M.get(k); assert.ok(l?.length > 2, k); assert.ok(l[0].userData.joints && l[0].attributes.skinIndex.array.every((q) => q < 11), k); l.forEach((g, i) => { if (i) assert.ok(g.index.count < l[i - 1].index.count, k); assert.ok(g.index.array.every((q) => q < g.attributes.position.count), k); }); }
  for (const k of ['x_elefante', 'x_toro', 'x_hipocampo']) assert.ok(M.has(k), k);
});
test('cada sonido es finito, no satura y cierra el bucle', () => {
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
  const p = { tropa: [1, 2, 3], legion: [4, 5, 6] }; assert.equal(sonidos(p).find((c) => c.id === 'tropa').pos, p.tropa);
});
test('la ficha separa lo documentado de lo imaginado y se entra desde Hoy', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.imaginado.some((t) => /No representan a nadie real/.test(t)) && /2026/.test(ficha.lugar)); assert.equal(dioramas.campamento.epoca, 'hoy');
});
