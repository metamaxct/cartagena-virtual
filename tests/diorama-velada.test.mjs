import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/velada-datos.js';
import { ficha } from '../src/diorama/velada-ficha.js';
import { sonidos, VALS, compases, NEGRA } from '../src/diorama/velada-sonido.js';
import { recorrido } from '../src/diorama/recorridos/velada.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
test('las carrozas no se tocan entre sí ni con el muelle en todo el desfile', () => {
  const caja = (c, t) => { const d = D.sitio(c.n, t), s = Math.sin(d.yaw), k = Math.cos(d.yaw); return [-1, 0, 1].flatMap((u) => [-1, 1].map((v) => [d.x + (u * s * c.L) / 2 + (v * k * c.W) / 2, d.z + (u * k * c.L) / 2 - (v * s * c.W) / 2])); };
  for (let t = 0; t < D.CICLO; t += 1) { const q = D.CARROZAS.map((c) => caja(c, t)); for (const p of q) for (const [, z] of p) assert.ok(z > D.CANTIL + 1, `muelle ${t} ${z}`); for (let i = 0; i < q.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.min(...q[i].flatMap((a) => q[j].map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))) > 2, `${D.CARROZAS[i].n} ${D.CARROZAS[j].n} ${t}`); }
});
test('carrozas y lanchas navegan con inercia: ni tirones ni giros de golpe', () => {
  const h = 1 / 30, dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), pasos = (f, n) => { let p = f(0), w0 = null; for (let i = 1; i < 145 * 30; i++) { const q = f(i * h), v = Math.hypot(q.x - p.x, q.z - p.z) / h, w = dif(q.yaw, p.yaw) / h; assert.ok(v < 1.4, `${n} ${i * h} va a ${v}`); assert.ok(Math.abs(w) < 0.12, `${n} ${i * h} gira a ${w}`); if (w0 !== null) assert.ok(Math.abs(w - w0) < 0.012, `${n} ${i * h} tirón ${w - w0}`); w0 = w; p = q; } };
  for (const c of D.CARROZAS) { pasos((t) => ({ ...D.sitio(c.n, t) }), c.n); pasos((t) => ({ ...D.lancha(c, t, {}) }), `lancha de ${c.n}`); }
  for (let t = 0; t < 60; t += 0.1) { const d = D.flota(3, 60, 0.4, 20, 7, t, {}, 0); assert.ok(Math.abs(d.sube) < 0.08 && Math.abs(d.cabecea) < 0.03 && Math.abs(d.balancea) < 0.04); }
});
test('solo hay un agua: la de fuera usa la misma receta, a la misma altura', () => { const e = lee('../src/diorama/velada-escena.js'), b = lee('../src/diorama/velada-bahia.js'); assert.doesNotMatch(e + b, /fondoMar|marF/); assert.match(b, /aguaF = Fo\(0xffffff, receta\(U, LUNA\)\)/); for (const m of b.matchAll(/q\('aguaF',[^;]*?, ([A-Z0-9.-]+), 1\)/g)) assert.equal(m[1], 'AGUA'); });
test('el recorrido corta en cada salto de reloj y no se acerca a las figuras', () => { recorrido.flatMap((e) => e.planos).forEach((p, i) => { if (i) assert.ok(p.corte, `plano ${i}`); }); for (const [k, v] of Object.entries(D.vistas)) if (k !== 'sillas') assert.ok(v.d >= 20, k); });
test('se inclina despacio y la imagen cierra a negro antes del vuelco', () => { let a = 0; for (let t = 118; t < 145.9; t += 0.1) { const e = D.escora(t); assert.ok(e >= a - 1e-9 && e < 0.2); a = e; } assert.ok(D.velo(145.9) > 0.98 && D.velo(146.1) > 0.98); assert.ok(D.velo(195.99) > 0.98 && D.velo(196.1) > 0.98); assert.ok(D.velo(100) === 0 && D.velo(170) === 0); });
test('las figuras que se usan existen en los paquetes', () => {
  const nombres = ['velada', 'cavite'].flatMap((n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))).toString('latin1'); return [...b.matchAll(/w_[a-z0-9_]+/g)].map((m) => m[0]); });
  for (const m of lee('../src/diorama/velada-escena.js').matchAll(/'(w_[a-z0-9_]+)'/g)) assert.ok(nombres.some((n) => n.startsWith(m[1])), m[1]);
});
test('el vals cuadra y cada sonido es finito, cierra y no satura', () => {
  assert.equal(compases(VALS), 32);
  for (const s of sonidos()) { const { datos, sr } = s.crea(); let pico = 0, e = 0; for (const v of datos) { assert.ok(Number.isFinite(v), s.id); pico = Math.max(pico, Math.abs(v)); e += v * v; } assert.ok(pico <= 0.9 && pico > 0.01, `${s.id} ${pico}`); assert.ok(Math.sqrt(e / datos.length) > 0.004, s.id); assert.ok(Math.abs(datos[0] - datos[datos.length - 1]) < 0.2, s.id); if (s.compas) assert.equal(D.CICLO % (datos.length / sr), 0, s.id); }
  assert.ok(Math.abs(sonidos()[0].crea().datos.length / 22050 - 96 * NEGRA) < 0.01);
});
test('la ficha separa lo que consta y no nombra víctimas ni enseña el vuelco', () => { assert.ok(ficha.documentado.length >= 6 && ficha.interpretado.length >= 4 && ficha.imaginado.length >= 4); for (const [, u] of ficha.fuentes) assert.match(u, /^https:/); const t = JSON.stringify(ficha) + JSON.stringify(recorrido); assert.doesNotMatch(t, /noven[ao]|ahogad|cadáver|concejal/i); });
