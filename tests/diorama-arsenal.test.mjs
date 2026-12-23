import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/arsenal-datos.js';
import { ficha } from '../src/diorama/arsenal-ficha.js';
import { sonidos } from '../src/diorama/arsenal-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
test('el dique grande mide lo que consta: cinco gradas, cincuenta y dos pies de boca y unos veintidós metros arriba', () => {
  assert.equal(D.DIQUE.gradas, 5); assert.ok(abs(D.DIQUE.boca * 2 - 52 * D.PIE) < 0.3 && abs(D.ancho(4) * 2 - 78 * D.PIE) < 1.2 && abs(D.ancho(0) * 2 - 45 * D.PIE) < 1.2);
  for (let k = 1; k < 5; k++) assert.ok(D.ancho(k) > D.ancho(k - 1)); assert.equal(D.diques.grande.x, 0); assert.ok(abs(D.diques.chico.x - D.diques.grande.x) > 40);
});
test('el navío cabe en el dique, simétrico y sin tocar las gradas', () => {
  for (let t = 0.02; t < 1; t += 0.02) for (let y = 0; y < 7; y += 0.5) { const [w, z] = D.forro(t, y), zz = D.CARENA.z - z, k = Math.min(4, Math.floor((D.CARENA.y + y - D.DIQUE.suelo) / D.PELDANO)); assert.ok(w > 0 && Number.isFinite(z)); if (D.CARENA.y + y < D.MUELLE) assert.ok(w < D.media(D.diques.grande, k, zz) - 0.3, `t ${t.toFixed(2)} y ${y} ancho ${w.toFixed(1)}`); }
});
test('el dique pequeño se vacía solo con la compuerta cerrada y vuelve al principio sin saltos', () => {
  let a = D.agua(0), minimo = 0; for (let t = 0.1; t <= D.CICLO; t += 0.1) { const g = D.agua(t); assert.ok(abs(g.nivel - a.nivel) < 0.12 && abs(g.abre - a.abre) < 0.05, t.toFixed(1)); if (g.nivel < -0.02) assert.ok(g.abre < 0.001, `abierta con desnivel en ${t.toFixed(1)}`); minimo = Math.min(minimo, g.nivel); a = g; } assert.ok(minimo < -6 && abs(D.agua(0).nivel) < 1e-9 && D.agua(0).abre > 0.99);
});
test('la máquina da doce golpes por minuto y las bombas están en dos pisos dentro de la poza', () => { assert.equal(60 / D.GOLPE, 12); assert.equal(D.CICLO % D.GOLPE, 0); for (let t = 0; t < 10; t += 0.05) assert.ok(abs(D.balanceo(t)) <= 1.0001 && abs(D.balanceo(t + 0.05) - D.balanceo(t)) < 0.2); assert.equal(new Set(D.bombas.map((b) => b.y)).size, 2); for (const b of D.bombas) assert.ok(D.enPoza(b.x, b.z)); assert.equal(D.maquinas.filter((m) => m.anda).length, 1); });
test('la lancha va siempre por el agua', () => { for (const [x, z] of D.rutaLancha) assert.ok(D.suelo(x, z) < -3 && !(abs(z - D.GALERA.z) < 7 && abs(x - D.GALERA.x) < 26), `${x} ${z}`); });
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) { if (w.ancla) continue; for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); if (y < 0) assert.ok(y > D.suelo(x, z) + 0.5, k); else assert.ok(y > D.macizo(x, z, !v.abre) + 0.5, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -15, z], [x, 20, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/arsenal.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); for (const k of new Set([...lee('../src/diorama/arsenal-escena.js').matchAll(/'(w_a_[a-z0-9_]+)'/g)].map((m) => m[1]))) assert.ok(M.get(k)?.length > 2 || k === 'w_a_remero', k); });
test('cada sonido es finito, no satura y cierra el bucle; el agua suena cuando corre', () => {
  const dato = { achica: 0, llena: 0, lancha: [0, 0, 0] }, l = sonidos(dato); for (const c of l) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
  const n = (id) => l.find((c) => c.id === id).nivel(); assert.deepEqual([n('desagüe'), n('entrada')], [0, 0]); dato.llena = 1; assert.equal(n('entrada'), 1);
});
test('la ficha da las cifras y sus dudas, y dice lo inventado', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /46 o 48/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t)) && ficha.interpretado.some((t) => /1785/.test(t))); assert.equal(dioramas.arsenal.epoca, 'ilustrada'); });
