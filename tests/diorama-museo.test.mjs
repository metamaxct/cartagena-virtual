import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/museo-datos.js';
import { ficha } from '../src/diorama/museo-ficha.js';
import { sonidos } from '../src/diorama/museo-sonido.js';
import { dice } from '../src/diorama/obra.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, max, atan2 } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');

test('las cotas suben de la plaza a la iglesia y las escaleras enlazan sin saltos', () => {
  const l = [D.HONDO, D.PLAZA, D.CALLE, D.SALA2, D.CORREDOR, D.IGLESIA]; for (let i = 1; i < l.length; i++) assert.ok(l[i] > l[i - 1]);
  const e = D.escaleras; assert.equal(e[0][3], D.PLAZA); assert.equal(e[1][4], D.SALA2); assert.equal(e.at(-1)[4], D.CORREDOR); for (const [d, z0, z1, y0, y1] of e) { assert.ok(d > D.D.salas[0] + 0.7 && d < 91.7 && y1 > y0 && Math.min(z0, z1) > D.CORTE); assert.ok(atan2(y1 - y0, abs(z1 - z0)) < 0.92, 'pendiente'); } for (let i = 1; i < e.length; i++) { assert.equal(e[i][3], e[i - 1][4]); assert.equal(e[i][1], e[i - 1][2]); }
});
test('la visita empieza en el museo, no da saltos y acaba en el Teatro', () => {
  const s = D.senda(D.rutas.visita, false), a = new Vector3(), b = new Vector3(); s.en(0, a); assert.ok(a.x < -86 && a.y === D.PLAZA); let sube = 0; for (let q = 0.25; q < s.L - 0.01; q += 0.25) { s.en(q, b); assert.ok(a.distanceTo(b) < 0.26); if (b.x > -34 && b.z > 5 && hypot(b.x, b.z) > 26.6) assert.ok(abs(atan2(b.x, b.z) + 1.135) * hypot(b.x, b.z) < 1.2, 'por la abertura de la grada'); sube = max(sube, b.y); a.copy(b); } assert.equal(sube, D.CORREDOR); assert.ok(a.x > 30 && a.y < 0.1);
  const cara = s.en(s.L * 0.5, a); s.en(s.L * 0.5 + 0.3, b); assert.ok(cos(cara - atan2(b.x - a.x, b.z - a.z)) > 0.9);
});
test('los demás caminos van por el suelo que les toca', () => {
  const p = new Vector3(); for (const [k, y] of [['alta', D.medidas.paseo.y], ['iglesia', D.IGLESIA], ['calle', D.CALLE], ['calle2', D.CALLE], ['calleR', D.CALLE], ['plaza', D.PLAZA], ['plaza2', D.PLAZA], ['plazaR', D.PLAZA]]) { const s = D.senda(D.rutas[k]); for (let q = 0; q < s.L; q += 0.4) { s.en(q, p); assert.ok(abs(p.y - y) < 0.06, k); assert.ok(abs(D.macizo(p.x, p.z) - y) < 0.06, `${k} ${p.x.toFixed(1)} ${p.z.toFixed(1)}: ${D.macizo(p.x, p.z)}`); if (/R$/.test(k)) assert.ok(p.z < D.CORTE - 0.8, k); else if (/plaza|calle/.test(k)) assert.ok(p.z > D.CORTE + 0.8, k); } }
  for (const k of ['vestibulo', 'sala2']) for (const [, , z] of D.rutas[k]) assert.ok(z > D.CORTE + 0.3 && z < 28, k);
});
test('nadie se sienta encima de otro y todos tienen piedra debajo', () => {
  const g = D.visitantes(dice(7), 190); assert.ok(g.length > 140, `${g.length}`); g.forEach(([x, y, z, , sienta], i) => { const r = hypot(x, z); if (sienta) { const f = D.filas.find((q) => abs(q.r + 0.36 - r) < 0.01); assert.ok(f && abs(f.y - y) < 1e-6 && x > -D.D.cavea); } for (const [a, , b] of g.slice(i + 1)) assert.ok(hypot(a - x, b - z) > 0.6); });
});
test('ninguna vista nace dentro de la piedra', () => {
  for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) + 0.3 && y > D.HONDO + 1.4, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}: ${D.macizo(x, z, !v.abre)}`); }
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, D.PLAZA - 5, z], [x, z > 20 && x > -90 ? 26 : 4, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas y con huesos válidos', () => {
  const M = new Map(); for (const n of ['teatro', 'visita', 'verano']) { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); for (const [k, l] of unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))) M.set(k, l); }
  for (const k of ['capitel', 'e_togado', 'e_apolo', 'aguila', 'pavo', 'lechuza']) assert.ok(M.has(k), k);
  for (const k of new Set([...lee('../src/diorama/museo-escena.js').matchAll(/'([vw]_[a-z0-9_]+)'/g)].map((m) => m[1]))) { const l = M.get(k); assert.ok(l?.length > 2, k); assert.ok(l[0].userData.joints && l[0].attributes.skinIndex.array.every((q) => q < 11), k); l.forEach((g, i) => { if (i) assert.ok(g.index.count < l[i - 1].index.count, k); assert.ok(g.index.array.every((q) => q < g.attributes.position.count), k); }); }
});
test('cada sonido es finito, no satura y cierra el bucle', () => {
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.002, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha separa lo documentado de lo imaginado y se entra desde Hoy', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.imaginado.some((t) => /No representan a personas reales/.test(t)) && /2026/.test(ficha.lugar)); assert.equal(dioramas.museo.epoca, 'hoy');
});
