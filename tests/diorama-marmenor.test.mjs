import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/marmenor-datos.js';
import { ficha } from '../src/diorama/marmenor-ficha.js';
import { sonidos } from '../src/diorama/marmenor-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, max, min } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8'), b = gunzipSync(readFileSync(new URL('../assets/dioramas/marmenor.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))), W = D.MOLINO;
test('el molino tiene las medidas que constan y sus velas no rozan nada en toda la vuelta', () => {
  assert.equal(W.alto, 10); assert.equal(W.palos, 8); assert.ok(2 * W.L >= 10 && 2 * W.L <= 14); assert.equal(D.CICLO % W.vuelta, 0); assert.equal(D.CICLO % D.OCHO.T, 0);
  const s = sin(D.VIENTO), c = cos(D.VIENTO); for (let a = 0; a < 2 * PI; a += 0.05) { const x = W.x + W.sale * s + W.L * sin(a) * c, z = W.z + W.sale * c - W.L * sin(a) * s, y = W.y + W.eje + W.L * cos(a); assert.ok(y > D.suelo(x, z) + 3.5, `a la altura de una persona: ${(y - D.suelo(x, z)).toFixed(1)}`); assert.ok(y > D.macizo(x, z) + 0.2, `${a.toFixed(2)}`); }
});
test('las ruedas mojan en el foso y el canal queda por encima del agua', () => { const bajo = W.y + W.rueda.y - W.rueda.r; assert.ok(bajo < -0.15 && bajo > -1.1, `${bajo}`); assert.ok(D.CANAL.y > 0.5 + D.CHARCAS[0][4]); for (const [x0, x1, z0, z1] of D.FOSOS.slice(0, 2)) assert.ok(D.suelo((x0 + x1) / 2, (z0 + z1) / 2) < bajo - 0.05); });
test('el terreno es finito, la laguna apenas cubre junto a la playa y las charcas están más altas', () => {
  for (let j = 0; j <= D.NZ; j++) for (let i = 0; i <= D.NX; i++) { const y = D.nudo(i, j); assert.ok(Number.isFinite(y) && y > D.BASE + 1.5 && y < 3); } for (const z of [-10, 10, 30]) assert.ok(D.suelo(-34, z) > -0.9 && D.suelo(-34, z) < -0.1); for (const [i, q] of D.CHARCAS.entries()) { assert.ok(q[4] > 0.3 && q[4] < D.NIVEL_MOTA); if (i) assert.ok(q[4] < D.CHARCAS[i - 1][4], 'el agua corre de charca en charca'); }
});
test('los balnearios guardan la medida documentada', () => { for (const q of D.BANOS) { const l = q.x1 - q.x0; assert.ok(l >= 25 && l <= 40, `${q.id} ${l}`); assert.ok(D.suelo(q.x1 + q.px / 2, q.z) < -0.7 && D.CUB > 0.5); } });
test('los barcos navegan por agua honda, no se tocan ni pasan por encima de nada', () => {
  const fijos = [[D.REDES.x, D.REDES.z, 4.4], [D.BARCA_PUNTAL[0], D.BARCA_PUNTAL[1], 1.4], [D.PLANCHA.x, D.PLANCHA.z, 2.5]]; let cerca = 99;
  for (let t = 0; t < D.OCHO.T; t += 0.2) { const p = D.FASES.map((f) => D.bordada(t, f)); cerca = min(cerca, hypot(p[0].x - p[1].x, p[0].z - p[1].z)); p.forEach((n, i) => { const L = [D.LAUD, D.BOTE][i].L / 2; for (const k of [-1, 0, 1]) { const x = n.x + k * L * sin(n.g), z = n.z + k * L * cos(n.g); assert.ok(D.suelo(x, z) < -0.75, `${i} ${t.toFixed(1)} fondo ${D.suelo(x, z).toFixed(2)}`); for (const q of D.BANOS) assert.ok(!(x < q.x1 + q.px + 0.8 && abs(z - q.z) < q.pz / 2 + 0.8), `${i} contra ${q.id}`); for (const [a, c, r] of fijos) assert.ok(hypot(x - a, z - c) > r, `${i} ${t.toFixed(1)}: ${hypot(x - a, z - c).toFixed(1)} de ${a}`); } }); } assert.ok(cerca > 7, `${cerca}`);
});
test('con un solo viento, nadie navega de cara a él', () => { for (let t = 0; t < D.OCHO.T; t += 0.2) for (const f of D.FASES) assert.ok(D.bordada(t, f).cine < 0.77, `${t.toFixed(1)} ${D.bordada(t, f).cine.toFixed(2)}`); });
test('quien se baña hace pie y quien está en tierra la pisa', () => { for (const [k, x, z] of D.EN_REMOJO) { const h = -D.suelo(x, z); assert.ok(h > 0.5 && h < 1.2, `${k} ${h.toFixed(2)}`); assert.doesNotMatch(k, /nin/); } for (const [k, x, z] of [...D.PLAYA, ...D.SENTADOS]) assert.ok(D.suelo(x, z) > 0, k); for (const [k, x, z] of D.SALINEROS) assert.ok(D.piso(x, z) > 0.2 && D.MONTONES.every(([a, c, r]) => hypot(x - a, z - c) > r * 0.9), k); });
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) + 0.5, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = [...D.contorno.map(([x, z]) => [x, D.BASE - 4, z]), ...D.contorno.map(([x, z]) => [x, x < 0 ? 5 : 3, z]), [W.x, W.y + W.eje + W.L, W.z]];
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas y no sobra ninguna', () => { const e = ['escena', 'datos'].map((n) => lee(`../src/diorama/marmenor-${n}.js`)).join(''); for (const k of new Set([...e.matchAll(/'([lwq]_[a-z_]+[0-9]?)'/g)].map((m) => m[1]))) assert.ok(M.get(k)?.length > 2, k); for (const k of M.keys()) assert.ok(e.includes(`'${k}'`), `${k} no se usa`); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 4, 20, 1]; for (const c of sonidos()) { const { g, pan } = ganancia({ ...c, nivel: undefined }, cam); assert.ok(g > 0 && abs(pan) <= 1, c.id); const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https:\/\//); assert.ok(ficha.documentado.some((t) => /1957/.test(t)) && ficha.interpretado.some((t) => /mecanismo/.test(t)) && ficha.imaginado.some((t) => /sitios distintos/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.marmenor); assert.equal(catalogo.find((d) => d.id === 'marmenor').epoca, 'xx'); });
