import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/fortuna-datos.js';
import { ficha } from '../src/diorama/fortuna-ficha.js';
import { sonidos } from '../src/diorama/fortuna-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const { abs, sin, cos, PI, max } = Math, area = (e) => (e.x1 - e.x0) * (e.z1 - e.z0), medio = (e) => [(e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2];
test('la orientación y las medidas son las de la excavación', () => {
  const e = D.estancias, [tx, tz] = medio(e.triclinio), [vx, vz] = medio(e.tablino); assert.ok(tx > 0 && tz < 0 && vx < 0 && vz < 0 && e.cubiculo1.z0 > 0 && e.cubiculo2.z0 > 0);
  assert.ok(D.huecos.find((h) => h.id === 'principal').en > 7 && D.huecos.find((h) => h.id === 'posticum').en < -7);
  assert.ok(abs(area(e.atrio) - 45) < 2 && abs(area(e.triclinio) - 30) < 1 && area(e.cubiculo1) <= 9 && area(e.cubiculo2) <= 9); const hueco = (k) => { const h = D.huecos.find((x) => x.id === k); return h.b - h.a; };
  assert.ok(abs(hueco('triclinio') - 1.5) < 0.01 && abs(hueco('tablino') - 1.46) < 0.02 && abs(hueco('cubiculo1') - 0.8) < 0.01);
  assert.ok(abs(D.este(-8) + 0.42) < 0.01 && abs(D.oeste(-2) + 0.6) < 0.01 && D.este(8) > D.este(-8) && D.oeste(8) > D.oeste(-8)); assert.ok(D.CALLE_E.via[1] - D.CALLE_E.via[0] === 3);
});
test('las estancias no se pisan y todos los huecos comunican con algo', () => {
  const L = Object.entries(D.estancias); for (const [a, p] of L) for (const [b, q] of L) if (a < b) assert.ok(p.x1 <= q.x0 || q.x1 <= p.x0 || p.z1 <= q.z0 || q.z1 <= p.z0, a + ' ' + b);
  for (const h of D.huecos) { const n = L.flatMap(([, e]) => ['n', 's', 'e', 'o'].filter((l) => D.huecosDe(e, l).includes(h))).length; assert.equal(n, h.tipo ? 1 : h.id === 'tablino' ? 3 : 2, h.id); }
});
test('la sirvienta pasa por las puertas y vuelve al mismo sitio', () => { for (let s = 0; s <= D.LARGO; s += 0.05) { const p = D.enRuta(s); assert.ok(D.libre(p.x, p.z), `${p.x.toFixed(2)} ${p.z.toFixed(2)}`); } const a = D.sirvienta(0), b = D.sirvienta(D.CICLO - 1e-6); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.02); });
test('ninguna vista nace dentro de un muro', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { if (Object.values(D.salas).some((s) => !v.abre && v.d < s.d && v.t.every((q, i) => q > s.min[i] - 0.6 && q < s.max[i] + 0.6))) continue; const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) + 0.3, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -4.6, z], [x, 4, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/fortuna.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); const usadas = new Set([...lee('../src/diorama/fortuna-escena.js').matchAll(/'((?:w_f)_[a-z0-9_]+)'/g)].map((m) => m[1])); assert.ok(usadas.size >= 7); for (const k of usadas) assert.ok(M.get(k)?.length > 2, k); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); if (c.compas) assert.ok(abs(d.length / sr - D.CICLO) < 1e-3); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /FORTVNA PROPITIA/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t)) && ficha.imaginado.some((t) => /tercio sur/.test(t))); assert.ok(dioramas.fortuna); assert.equal(catalogo.find((d) => d.id === 'fortuna').epoca, 'romana'); });
