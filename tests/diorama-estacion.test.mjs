import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/estacion-datos.js';
import { ficha } from '../src/diorama/estacion-ficha.js';
import { sonidos } from '../src/diorama/estacion-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { vuelta } from '../src/diorama/foto-maqueta.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
const lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const { abs, sin, cos, PI, max, hypot } = Math;
const M = (() => { const m = new Map(); for (const n of ['estacion', 'palacio-figuras']) { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); for (const [k, v] of unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))) m.set(k, v); } return m; })();
const muros = []; { const pared = (x0, x1, z0, z1, q) => muros.push([x0, x1, z0, z1, q]); // tramos macizos en planta
  for (const [z, hs, a] of [[D.FONDO, D.huecosVia, 1.15], [0, [...D.huecosFrente, ...D.ARCOS], 1.15]]) { const l = [...hs].sort((p, q) => p - q); let x = -D.W; for (const c of l) { pared(x, c - a, z - 0.15, z + 0.15, `muro z ${z}`); x = c + a; } pared(x, D.W, z - 0.15, z + 0.15, `muro z ${z}`); }
  for (const x of D.TABIQUES) for (const [a, b] of [[D.FONDO, -8.2], [-5.6, 0]]) pared(x - 0.15, x + 0.15, a, b, 'tabique'); for (const s of [-1, 1]) pared(s * D.W - 0.2, s * D.W + 0.2, D.BRAZO, 0, 'ala'); }
const estorbos = [...D.PILARES.flatMap((z) => [-1, 1].map((s) => [s * (D.W - D.MARQ.a), z, 0.24, 'pilar'])), ...[-9.4, -3.1, 3.1, 9.4].map((x) => [x, D.FONDO - D.MARQ.a, 0.24, 'pilar de cabecera']), ...D.FAROLES.map((z) => [0, z, 0.2, 'farola']), ...D.BANCOS.flatMap(([x, z, g, w]) => [-1, 0, 1].map((u) => [x + (u * w * cos(g)) / 2.4, z - (u * w * sin(g)) / 2.4, 0.3, 'banco'])), [D.TAQUILLA.x, D.TAQUILLA.z, 0.9, 'taquilla']];
const libre = (x, z, r, que) => { for (const [a, b, c, d, q] of muros) assert.ok(!(x > a - r && x < b + r && z > c - r && z < d + r), `${que} en ${x.toFixed(1)}, ${z.toFixed(1)}: ${q}`); for (const [a, b, q, n] of estorbos) assert.ok(hypot(x - a, z - b) > q + r, `${que} en ${x.toFixed(1)}, ${z.toFixed(1)}: ${n} (${hypot(x - a, z - b).toFixed(2)})`); };
test('quien está de pie pisa suelo, no un muro ni a otro', () => {
  D.quietos.forEach(([k, x, z], i) => { assert.equal(D.suelo(x, z), 0, `${k} ${x} ${z}`); libre(x, z, 0.2, k); for (const [q, a, b] of D.quietos.slice(i + 1)) assert.ok(hypot(x - a, z - b) > 0.55, `${k} y ${q}`); });
  const s = D.sentados.map(([k, b, u]) => [k, ...D.asiento(D.BANCOS[b], u)]); for (let i = 0; i < s.length; i++) { assert.ok(abs(D.sentados[i][2]) < D.BANCOS[D.sentados[i][1]][3] / 2 - 0.2, 'cabe en el banco'); for (let j = i + 1; j < s.length; j++) assert.ok(hypot(s[i][1] - s[j][1], s[i][2] - s[j][2]) > 0.6, `${s[i]} / ${s[j]}`); }
});
test('los que andan pasan por las puertas y no tropiezan', () => {
  for (const [n, r] of D.rutas.entries()) { const v = vuelta(r.p, 1.1), P = {}; for (let s = 0; s < v.L; s += 0.1) { v.en(s, P); assert.equal(D.suelo(P.x, P.z), 0, `ruta ${n}: ${P.x.toFixed(1)} ${P.z.toFixed(1)}`); libre(P.x, P.z, 0.22, `ruta ${n}`); for (const [k, x, z] of D.quietos) assert.ok(hypot(x - P.x, z - P.z) > 0.55, `ruta ${n} y ${k} en ${x}, ${z}: ${hypot(x - P.x, z - P.z).toFixed(2)}`); }
    const l = r.van.map((q) => ((q[1] % v.L) + v.L) % v.L); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const d = abs(l[i] - l[j]); assert.ok(Math.min(d, v.L - d) > 2.5, `ruta ${n}: ${i} y ${j}`); } }
});
test('la maniobra cierra, no toca el tope ni se sale de la maqueta', () => {
  const a = D.maniobra(0).z, b = D.maniobra(D.CICLO - 1e-4).z; assert.ok(abs(a - b) < 1e-6); let previo = a, v = 0; for (let t = 0; t < D.CICLO; t += 0.05) { const { z } = D.maniobra(t); v = max(v, abs(z - previo) / 0.05); previo = z; assert.ok(z + 4.05 < D.TOPE - 1.1, `tope ${z}`); assert.ok(z + D.VAGA.vagones.at(-1) - D.VAGA.largo / 2 - 0.45 > D.Z0, `borde ${z}`); } assert.ok(v > 0.8 && v < 2, `velocidad ${v.toFixed(2)}`);
  assert.ok(D.TREN.z + D.TREN.furgon - 2.75 - 0.45 > D.Z0 && D.TREN.z + 6.45 < D.TOPE - 1.1); assert.ok(D.TREN.z - 11.65 - 0.4 > D.TREN.z + D.TREN.coche + 5.7);
});
test('ninguna vista nace dentro de un muro', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre), `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -5, z], [x, z < 0 ? 9 : 5, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const e = ['escena', 'obra', 'datos'].map((n) => lee(`../src/diorama/estacion-${n}.js`)).join(''); for (const k of new Set([...e.matchAll(/'([jv]_[a-z_]+[0-9]?)'/g)].map((m) => m[1]))) assert.ok(M.get(k)?.length > 2, k); for (const k of M.keys()) if (k.startsWith('j_')) assert.ok(e.includes(`'${k}'`), `${k} no se usa`); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 4, 12, 1], dato = { va: 1, trote: 1 }; for (const c of sonidos(dato)) { const { g, pan } = ganancia(c, cam); assert.ok(g > 0 && abs(pan) <= 1, `${c.id}: volumen y lado`); }
  for (const c of sonidos()) { const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.interpretado.some((t) => /Beltrí.*Emilio Antón/.test(t)) && ficha.imaginado.some((t) => /sin número ni emblema/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.estacion); assert.equal(catalogo.find((d) => d.id === 'estacion').epoca, '1899'); });
