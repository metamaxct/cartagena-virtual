import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/resucitado-datos.js';
import { APOYO, PALIO } from '../src/diorama/resucitado-tronos.js';
import { ficha } from '../src/diorama/resucitado-ficha.js';
import { sonidos, LLAMADA, TEMA, FINAL, compases } from '../src/diorama/resucitado-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
import { dice } from '../src/diorama/obra.js';
const { abs, hypot, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8'), abre = (n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); };
const N = abre('imagenes-resucitado'), F = abre('imagenes-resucitado-fino'), packs = ['resucitado', 'sanpedro', 'encuentro', 'verano'].map(abre);
test('las dos imágenes tienen talla fina y niveles más ligeros', () => { const t = (g) => g.index.count / 3; for (const k of ['s_resucitado', 's_amor']) { assert.ok(t(F.get(k)[0]) > 200000, `${k} ${t(F.get(k)[0])}`); assert.ok(N.get(k).length >= 3, k); assert.ok(t(N.get(k)[0]) < t(F.get(k)[0]), k); } });
test('la Virgen y su corona caben bajo el palio, y el palio pasa por debajo de los balcones', () => { const g = F.get('s_amor')[0]; g.computeBoundingBox(); assert.ok(APOYO.amor[1] + g.boundingBox.max.y < PALIO.y - 0.1, `${g.boundingBox.max.y}`); assert.ok(PALIO.a < D.tronos.amor.w / 2 && PALIO.b < D.tronos.amor.l / 2); });
test('la Virgen llega casi a la carrera, no retrocede y se detiene frente al Resucitado', () => {
  let v = 0; for (let t = 0; t < 60; t += 0.25) { assert.ok(D.falta(t + 0.25) <= D.falta(t) + 1e-9); v = max(v, (D.falta(t) - D.falta(t + 0.25)) / 0.25); } assert.ok(v > 1 && v < 1.6, `${v}`); assert.equal(D.falta(60), 0); assert.ok(D.andando(10) > 0.8 && D.andando(50) === 0);
  for (const s of [D.AVANCE.largo, 7, 0]) { const [a, b] = D.tronos.amor.en(s), [c, d] = D.tronos.resucitado.en(s); assert.ok(a - c > D.trono.vara + 1.2, `${s} ${a - c}`); assert.equal(b, D.EJE); assert.equal(d, D.EJE); }
});
test('la reverencia empieza con los tronos parados y vuelve cada media vuelta', () => { assert.ok(D.SALUDO.ini > D.AVANCE.ini + D.AVANCE.dura); assert.equal(D.saludo(10), 0); assert.ok(D.saludo(D.SALUDO.ini + D.SALUDO.dura / 2) > 0.99); assert.ok(abs(D.saludo(23) - D.saludo(23 + D.SALUDO.cada)) < 1e-9); });
test('nadie estorba a nadie: filas, banda y paso de los tronos', () => {
  const f = D.formacion, pts = [...f.azules, ...f.blancos, ...f.romanos, f.oficial, ...f.mayordomos, f.director, ...f.banda.map((b) => b.slice(1))]; assert.equal(f.banda.length, 24); assert.equal(f.romanos.length, 8);
  pts.forEach(([a, b], i) => { assert.ok(D.dentro(a, b), `${a},${b}`); pts.forEach(([c, d], j) => { if (j > i) assert.ok(hypot(a - c, b - d) > 0.55, `${a},${b} ${c},${d}`); }); });
  for (const T of Object.values(D.tronos)) for (let s = 0; s <= D.AVANCE.largo; s += 0.5) { const [tx, tz] = T.en(s); for (const [a, b] of pts) assert.ok(abs(a - tx) > D.trono.vara / 2 || abs(b - tz) > T.w / 2 + 0.45, `${a},${b} ${s}`); }
});
test('cada portapasos tiene su sitio bajo la vara', () => { for (const T of Object.values(D.tronos)) { const l = D.portan(T); assert.ok(l.length >= 30); l.forEach(([a, b], i) => l.forEach(([c, d], j) => { if (j > i) assert.ok(hypot(a - c, b - d) > 0.4, `${a},${b} ${c},${d}`); })); } });
test('la vara descansa en el hombro y no atraviesa a nadie', () => {
  const { sep, hombro, y } = D.trono, R = 0.047, ejes = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => i * sep);
  for (const T of Object.values(D.tronos)) for (const [x, z] of D.portan(T)) { const l = abs(z) > T.l / 2 ? ejes : [T.w / 2 + 0.14, -T.w / 2 - 0.14]; assert.ok(l.some((e) => abs(x - Math.sign(x) * hombro - e) < 1e-6), `${x},${z}`); for (const e of l) assert.ok(abs(x - e) > hombro - 1e-6, `${x} ${e}`); const tr = T.l / 2 + 0.94; assert.ok(abs(abs(z) - tr) > 0.3, `travesaño ${z}`); }
  for (const k of ['I', 'I2', 'I3', 'D', 'D2', 'D3']) { const s = k[0] === 'I' ? 1 : -1, p = packs[0].get('r_porta' + k)[0].attributes.position; let cabeza = 9, apoyo = 9; for (let i = 0; i < p.count; i++) { const a = p.getX(i) - s * hombro, b = p.getY(i) - y, d = hypot(a, b); if (p.getY(i) > 1.5 && abs(p.getX(i)) < 0.11) cabeza = Math.min(cabeza, d); if (abs(p.getZ(i)) < 0.08 && b < 0) apoyo = Math.min(apoyo, d); } assert.ok(cabeza > R - 0.001, `${k} cabeza ${cabeza}`); assert.ok(apoyo > R - 0.03 && apoyo < R + 0.04, `${k} hombro ${apoyo}`); }
});
test('los romanos llevan la cara descubierta', () => { for (const k of ['r_romano', 'r_romano2', 'r_romana', 'r_oficial']) { const g = packs[0].get(k)[0], p = g.attributes.position; let tapa = 0, cara = 0; for (let i = 0; i < p.count; i++) if (abs(p.getX(i)) < 0.045 && p.getY(i) > 1.535 && p.getY(i) < 1.63 && p.getZ(i) > 0.06) { cara++; if (p.getZ(i) > 0.16) tapa++; } assert.ok(cara > 100 && tapa === 0, `${k} ${cara} ${tapa}`); } });
test('el público deja libre el paso y la puerta', () => { const g = D.gentio(dice(1943), 520); assert.ok(g.length > 300, `${g.length}`); for (const [x, z] of g) { assert.ok(!D.barrido(x, z) && D.dentro(x, z)); assert.ok(!(abs(x) < 2 && z < 3)); } });
test('el remate es simétrico y culmina en la cruz', () => { for (let x = 0; x < D.iglesia.x; x += 0.13) assert.ok(abs(D.remate(x) - D.remate(-x)) < 1e-9); assert.ok(abs(D.remate(0) - D.iglesia.alto) < 1e-6); for (let x = 0; x < D.iglesia.x; x += 0.1) assert.ok(D.remate(x) <= D.iglesia.alto + 1e-6 && D.remate(x) >= D.iglesia.alero); });
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z) + 0.1, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)} ${D.macizo(x, z)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = [...D.contorno.map(([x, z]) => [x, -2.2, z]), ...D.contorno.map(([x, z]) => [x, 13.5, z < 0 ? z : 0]), [0, D.iglesia.alto + 2, 0], [D.iglesia.torre.x, D.iglesia.torre.alto + 2.2, D.iglesia.torre.z]];
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las figuras que se usan existen', () => { const e = lee('../src/diorama/resucitado-escena.js') + lee('../src/diorama/resucitado-datos.js'), l = new Set([...e.matchAll(/'([ryswn]_[a-zA-Z_]*[a-zA-Z][0-9]?)'/g)].map((m) => m[1]).concat(D.formacion.banda.map((b) => b[0]))); assert.ok(l.size > 30); for (const k of l) assert.ok([...packs, N].some((p) => p.get(k)?.length > 2), k); });
test('la marcha ocupa veinticuatro compases justos', () => { for (const l of [LLAMADA, TEMA, FINAL]) assert.equal(compases(l), 8); assert.ok(abs(D.CICLO - 24 * D.COMPAS_T) < 1e-9); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 4, 20, 1]; for (const c of sonidos()) { const { g, pan } = ganancia({ ...c, nivel: undefined }, cam); assert.ok(g > 0 && abs(pan) <= 1, c.id); const { datos: d, sr } = c.crea(); if (c.compas) assert.ok(abs(((d.length / sr / D.PASO_T) % 1 + 0.5) % 1 - 0.5) < 0.01, `${c.id} no va al paso`); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.interpretado.some((t) => /no copian las imágenes/.test(t)) && ficha.interpretado.some((t) => /condensada/.test(t)) && ficha.imaginado.some((t) => /compuesta para esta maqueta/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.resucitado); assert.equal(catalogo.find((d) => d.id === 'resucitado').epoca, 'hoy'); });
test('los penitentes esperan firmes, sin marcar el paso', () => { const e = lee('../src/diorama/resucitado-escena.js'), l = e.match(/F\.azules, AZUL\], \[F\.blancos, BLANCO\]\]\) l\.forEach\(.*?\)\);/s)?.[0]; assert.ok(l && /Ev\.pon\(CAPIROTES/.test(l) && !/marca\(/.test(l)); assert.match(e, /uFirme = \{ value: new T\.Vector4\(0, 0, 0,/); assert.match(e, /uVivo = \{ value: new T\.Vector4\(0, 0, 0,/); });
test('a la derecha de la iglesia no hay casas: se abre la calle San Miguel', () => { const L = D.iglesia.x; assert.ok(D.X1 - L > 6); for (const c of D.casas) assert.ok(c.x + c.L <= -L + 1e-6); for (let x = L + 0.6; x < D.X1; x += 0.5) for (let z = D.Z0; z < 2; z += 0.5) assert.equal(D.macizo(x, z), 0, `${x},${z}`); for (const [x, z] of D.gentio(dice(1943), 520)) assert.ok(z > 0.7 || x > L + 0.5); });
