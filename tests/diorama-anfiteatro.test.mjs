import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/anfiteatro-datos.js';
import { ficha } from '../src/diorama/anfiteatro-ficha.js';
import { sonidos } from '../src/diorama/anfiteatro-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
test('las medidas son las publicadas y el aforo sale del graderío', () => { assert.ok(D.ARENA.a * 2 === 60 && D.ARENA.b * 2 === 37.5 && D.GRUESO === 20); assert.ok(D.PODIO >= 2.37 && D.PODIO <= 2.87 && D.SILLAS === 1.6); assert.ok(D.aforo() > 10000 && D.aforo() < 11000, String(D.aforo())); });
test('el jabalí y el cazador no se tocan, no salen de la arena y cierran el bucle', () => {
  let cerca = 99; for (let t = 0; t < D.CICLO; t += 0.05) { const j = D.jabali(t), v = D.venator(t), n = D.jabali(t + 0.05), m = D.venator(t + 0.05), d = Math.hypot(j.x - v.x, j.z - v.z); cerca = Math.min(cerca, d); assert.ok(Math.hypot(n.x - j.x, n.z - j.z) < 0.35 && Math.hypot(m.x - v.x, m.z - v.z) < 0.12, t.toFixed(2)); assert.ok(D.sitio(v.x, v.z).off < -0.7); if (t > 10 && t < 69) assert.ok(D.sitio(j.x, j.z).off < -0.6, 'dentro ' + t.toFixed(1)); }
  assert.ok(cerca > 1.6 && cerca < 2.6, cerca.toFixed(2)); for (const f of [D.jabali, D.venator]) assert.ok(Math.hypot(f(0).x - f(D.CICLO - 1e-6).x, f(0).z - f(D.CICLO - 1e-6).z) < 0.02);
});
test('la reja está abierta mientras pasa el animal y cerrada con la fiera dentro de la arena', () => { assert.ok(D.reja(D.ENTRA) > 0.95); assert.ok(D.reja(40) < 0.05); });
test('la casa del público no pisa escaleras ni vomitorios', () => { assert.equal(D.escaleras.length, 16); for (const v of D.vomitorios) assert.ok(D.escaleras.every((e) => Math.abs(D.largo(e, D.MEDIA) - D.largo(v, D.MEDIA)) > 1.5)); });
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) { if (w.ancla) continue; for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) + 0.5, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -6, z], [x, 14, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas, y el público lleva un nivel muy ligero', () => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/anfiteatro.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); const usadas = new Set([...lee('../src/diorama/anfiteatro-escena.js').matchAll(/'((?:w_v|x)_[a-z0-9_]+)'/g)].map((m) => m[1])); assert.ok(usadas.size >= 13); for (const k of usadas) assert.ok(M.get(k)?.length > 2, k); for (const k of ['togado', 'manto', 'matrona', 'velada', 'joven', 'anciano', 'capote']) { const l = M.get('vc_' + k); assert.equal(l.length, 4, k); assert.ok(l[3].index.count / 3 <= 60, k); } });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); if (c.compas) assert.ok(abs(d.length / sr - D.CICLO) < 1e-3); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /10\.000 y 11\.000/.test(t)) && ficha.interpretado.some((t) => /390 cráneos/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.equal(dioramas.anfiteatro.epoca, 'romana'); });
