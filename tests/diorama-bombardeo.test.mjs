import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/bombardeo-datos.js';
import { ficha } from '../src/diorama/bombardeo-ficha.js';
import { sonidos } from '../src/diorama/bombardeo-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
test('todos llegan a cubierto antes de la oleada y vuelven antes de que empiece otra vuelta', () => {
  D.gente.forEach((p, i) => { const c = D.camino(p), L = c.l.at(-1), v = p.v || 2.5; assert.ok(D.SIRENA[0] + 0.6 + (i % 5) * 0.35 + L / v < D.OLEADA[0] + 2, `${p.t} tarda ${(L / v).toFixed(1)}`); assert.ok(D.FIN + 0.2 + (i % 4) * 0.3 + L / v < D.CICLO, p.t); });
  assert.ok(D.camilla.sale < D.OLEADA[0] && D.AVIONES.entra > D.SIRENA[1] && D.AVIONES.sale < D.OLEADA[1]);
});
test('nadie atraviesa la fuente, los árboles, el camión ni una pared', () => {
  const o = []; for (const p of D.gente) { const c = D.camino(p); for (let s = 0; s < c.l.at(-1); s += 0.15) { D.donde(c, s, o); const [x, y, z] = o; assert.ok(hypot(x - D.FUENTE[0], z - D.FUENTE[1]) > D.FUENTE[2] + 0.2, `${p.t} fuente`); for (const [a, b] of [...D.arboles, ...D.farolas]) assert.ok(hypot(a - x, b - z) > 0.3, `${p.t} árbol o farola ${x.toFixed(1)} ${z.toFixed(1)}`); assert.ok(hypot(x - D.CRATER.x, z - D.CRATER.z) > D.CRATER.r - 0.4, `${p.t} cae al socavón ${x.toFixed(1)} ${z.toFixed(1)}`); if (z > D.FRENTE_S && z < D.FRENTE_S + 0.34) assert.ok(abs(x - 1) < 0.5, `${p.t} pared`); assert.ok(z > D.FRENTE_N - 0.01); assert.ok(y > D.SOTANO.y - 0.01 && y < 1); } }
  const sitios = D.gente.map((p) => [...p.en.slice(0, 2), p.t]); sitios.forEach(([x, z, t], i) => sitios.slice(i + 1).forEach(([a, b]) => assert.ok(hypot(a - x, b - z) > 0.6, t))); const abajo = [...D.gente.filter((p) => p.baja).map((p) => p.baja), ...D.abajo.map((q) => q.slice(1, 3))]; abajo.forEach(([x, z], i) => { assert.ok(D.cae(D.SOTANO, x, z)); abajo.slice(i + 1).forEach(([a, b]) => assert.ok(hypot(a - x, b - z) > 0.55, `${x} ${z} · ${a} ${b}`)); });
});
test('los estallidos son lejanos y espaciados: sin destellos seguidos', () => { const t = D.estallidos.map((e) => e[3]); t.forEach((v, i) => { if (i) assert.ok(v - t[i - 1] > 0.5); }); for (const [x, y, z, s] of D.estallidos) assert.ok(y > 45 && s < D.OLEADA[1] + 1 && hypot(x, y, z) > 50); });
test('ninguna vista nace dentro de un muro', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > (k === 'lampara' ? -2.5 : D.macizo(x, z, !v.abre)), `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -5, z], [x, 13, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas y con huesos válidos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/guerra.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
  for (const k of new Set([...(lee('../src/diorama/bombardeo-escena.js') + lee('../src/diorama/bombardeo-datos.js')).matchAll(/'(w_g_[a-z0-9_]+)'/g)].map((m) => m[1]))) { const l = M.get(k); assert.ok(l?.length > 2, k); assert.ok(l[0].userData.joints && l[0].attributes.skinIndex.array.every((q) => q < 11), k); l.forEach((g, i) => { if (i) assert.ok(g.index.count < l[i - 1].index.count, k); }); }
});
test('cada sonido es finito, no satura y cierra el bucle', () => {
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da las dos cifras de muertos, dice lo inventado y va en su época', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /16/.test(t) && /58/.test(t)) && ficha.imaginado.some((t) => /Ninguna representa a nadie real/.test(t))); assert.equal(dioramas.bombardeo.epoca, 'guerra');
});
