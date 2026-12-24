import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/sanpedro-datos.js';
import { APOYO, TORRES } from '../src/diorama/sanpedro-tronos.js';
import { ficha } from '../src/diorama/sanpedro-ficha.js';
import { sonidos, INTRO, TEMA, compases } from '../src/diorama/sanpedro-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
import { dice } from '../src/diorama/obra.js';
const { abs, hypot, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8'), abre = (n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); };
const M = abre('sanpedro'), N = abre('imagenes-sanpedro'), F = abre('imagenes-sanpedro-fino'), P = abre('tripo-sanpedro'), PF = abre('tripo-sanpedro-fino');
test('San Pedro y el gallo tienen talla fina y niveles más ligeros', () => {
  const t = (g) => g.index.count / 3; assert.ok(t(PF.get('s_pedro')[0]) > 120000, `${t(PF.get('s_pedro')[0])}`);
  for (const [a, b, k] of [[P, PF, 's_pedro'], [N, F, 's_gallo']]) { assert.ok(a.get(k).length >= 3, k); assert.ok(t(a.get(k)[0]) < t(b.get(k)[0]), k); }
  for (const k of ['s_aureola', 's_llaves']) assert.ok(N.get(k).length >= 2, k);
  assert.ok(t(PF.get('s_pedrocara')[0]) > 90000 && P.get('s_pedrocara').length === 3); const alto = (g) => { assert.ok(g.attributes.aUv, 'la figura lleva su imagen'); g.computeBoundingBox(); return [g.boundingBox.min.y, g.boundingBox.max.y]; };
  // La cabeza va aparte: el cuello entra en la ropa y la coronilla queda a su altura
  for (const p of [P, PF]) p.get('s_pedro').forEach((g, n) => { const [a, b] = alto(g), [c, d] = alto(p.get('s_pedrocara')[n]); assert.ok(abs(a) < 0.01 && b > 1.5 && b < 1.56, `${b}`); assert.ok(c < b - 0.05 && abs(d - 1.81) < 0.02, `${c} ${d}`); });
  for (const f of ['tripo-sanpedro.webp', 'tripo-sanpedro-ligera.webp', 'tripo-sanpedro-cara.webp', 'tripo-sanpedro-cara-ligera.webp']) assert.ok(statSync(new URL(`../assets/dioramas/${f}`, import.meta.url)).size > 50000, f);
});
test('la imagen y su gallo pisan la cúpula, entre las cuatro torres', () => { assert.ok(APOYO.gallo[1] < APOYO.pedro[1] && APOYO.gallo[2] > APOYO.pedro[2]); assert.ok(hypot(APOYO.gallo[0] - APOYO.pedro[0], APOYO.gallo[2] - APOYO.pedro[2]) > 0.5); assert.equal(TORRES.length, 4); assert.ok(TORRES[0][2] > TORRES[2][2]); for (const [x, z] of TORRES) assert.ok(abs(x) < D.tronos.pedro.w / 2 && abs(z) < D.tronos.pedro.l / 2); });
test('el trono avanza sin retroceder y se detiene ante la residencia, sin tocar a nadie', () => {
  for (let t = 0; t < 60; t += 0.25) assert.ok(D.falta(t + 0.25) <= D.falta(t) + 1e-9); assert.equal(D.falta(60), 0); assert.ok(D.andando(12) > 0.8 && D.andando(50) === 0); const [x, z] = D.tronos.pedro.en(0); assert.equal(z, D.EJE); assert.ok(x - D.trono.vara / 2 > D.casa.x + 1.6);
  const f = D.formacion, pts = [f.ayudante, ...f.mayordomos, ...f.oficiales, ...f.guardias, ...f.granaderos, ...f.piquete, f.jefe, f.director, ...f.banda.map((b) => b.slice(1)), ...f.penitentes, ...f.marineros, ...f.centinela]; pts.forEach(([a, b], i) => { assert.ok(D.dentro(a, b), `${a},${b}`); pts.forEach(([c, d], j) => { if (j > i) assert.ok(hypot(a - c, b - d) > 0.55, `${a},${b} ${c},${d}`); }); });
  for (const s of [D.falta(0), 0]) { const [tx, tz] = D.tronos.pedro.en(s); for (const [a, b] of pts) assert.ok(abs(a - tx) > D.trono.vara / 2 || abs(b - tz) > D.tronos.pedro.w / 2 + 0.45, `${a},${b}`); }
});
test('el tercio de capirotes va en dos filas iguales, con capuz alto y hachote', () => { const l = D.formacion.penitentes, e = lee('../src/diorama/sanpedro-escena.js'); assert.equal(l.filter(([x]) => x < D.puerta.x).length, l.length / 2); assert.ok(l.length >= 24); assert.doesNotMatch(e, /y_penitente/); for (const k of ['y_capiroteI', 'y_capiroteD']) { const g = M.get(k)[0]; g.computeBoundingBox(); assert.ok(g.boundingBox.max.y > 2.3, `${g.boundingBox.max.y}`); } assert.ok(D.HACHOTE_SP.y1 > D.HACHOTE_SP.y0 + 0.15); });
test('la formación es la que cita la carta: veintitrés guardiamarinas, granaderos, piquete y banda', () => { const f = D.formacion; assert.equal(f.guardias.length, 23); assert.ok(f.granaderos.length && f.piquete.length); assert.equal(f.banda.length, 25); });
test('cada portapasos tiene su sitio junto a la vara y la cabeza libre', () => { const l = D.portan(); assert.equal(l.length, D.VARAS.length * D.trono.filas); for (const [x] of l) { const d = Math.min(...D.VARAS.map((v) => abs(v - x))); assert.ok(d > 0.1 && d < 0.16, `${x}`); } l.forEach(([a, b], i) => l.forEach(([c, d], j) => { if (j > i) assert.ok(hypot(a - c, b - d) > 0.4, `${a},${b} ${c},${d}`); })); });
test('el público no invade el paso ni el agua', () => { const g = D.gentio(dice(1755), 620); assert.ok(g.length > 350, `${g.length}`); for (const [x, z] of g) { assert.ok(!D.barrido(x, z)); assert.ok(x < D.MUELLE && D.dentro(x, z)); } });
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z) + 0.1, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)} ${D.macizo(x, z)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = [...D.contorno.map(([x, z]) => [x, -4, z]), ...D.contorno.map(([x, z]) => [x, x < 0 ? 12 : 8, z]), [12, 24.6, -17]];
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las figuras que se usan existen y no sobra ninguna', () => { const e = lee('../src/diorama/sanpedro-escena.js') + lee('../src/diorama/sanpedro-datos.js') + lee('../src/diorama/resucitado-escena.js'), B = new Set(D.formacion.banda.map((b) => b[0])); for (const k of new Set([...e.matchAll(/'(y_[a-zA-Z]+[0-9]?)'/g)].map((m) => m[1]))) assert.ok(M.get(k)?.length > 2, k); for (const k of M.keys()) assert.ok(B.has(k) || e.includes(`'${k}'`), `${k} no se usa`); });
test('«Mektub» ocupa veinticuatro compases justos', () => { assert.equal(compases(INTRO), 10); assert.equal(compases(TEMA), 14); assert.ok(abs(D.CICLO - 24 * D.COMPAS_T) < 1e-9); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 4, 20, 1]; for (const c of sonidos()) { const { g, pan } = ganancia({ ...c, nivel: undefined }, cam); assert.ok(g > 0 && abs(pan) <= 1, c.id); const { datos: d, sr } = c.crea(); if (c.compas) assert.ok(abs(((d.length / sr / D.PASO_T) % 1 + 0.5) % 1 - 0.5) < 0.01, `${c.id} no va al paso`); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /Mektub/.test(t)) && ficha.interpretado.some((t) => /no copian la imagen/.test(t)) && ficha.interpretado.some((t) => /condensada/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.sanpedro); assert.equal(catalogo.find((d) => d.id === 'sanpedro').epoca, 'hoy'); });
