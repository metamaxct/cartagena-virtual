import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/socorro-datos.js';
import { CRUZ_SOCORRO as CR, CLAVOS } from '../src/diorama/socorro-imagen-datos.js';
import { APOYO, VAIVEN, caida, enCruz, extremos, libre } from '../src/diorama/socorro-tronos.js';
import { FAROL } from '../src/diorama/socorro-escena.js';
import { ficha } from '../src/diorama/socorro-ficha.js';
import { sonidos } from '../src/diorama/socorro-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';
import { enPoligono } from '../src/diorama/encuentro-datos.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { unpack } from '../src/diorama/piezas.js';
import { dice } from '../src/diorama/obra.js';
const { abs, hypot, sin, cos, PI, max, min } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8'), abre = (n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); };
const M = abre('socorro'), N = abre('imagenes-socorro'), F = abre('imagenes-socorro-fino');
const C1 = abre('tripo-cristo'), C0 = abre('tripo-cristo-fino'), tri = (g) => g.index.count / 3;
test('la Soledad, la cruz y el Cristo tienen talla fina y tres niveles más', () => {
  for (const [n, f, k, min0] of [[N, F, 's_soledad', 250000], [N, F, 's_cruz', 40000], [C1, C0, 'i_cristo', 100000], [C1, C0, 'i_cristocara', 60000]]) { assert.ok(tri(f.get(k)[0]) > min0, `${k} ${tri(f.get(k)[0])}`); assert.ok(n.get(k).length >= 3, k); assert.ok(tri(n.get(k)[0]) < tri(f.get(k)[0])); }
  { const S1 = abre('tripo-soledad'), S0 = abre('tripo-soledad-fino'); for (const [k, min0] of [['i_soledad', 90000], ['i_soledadcara', 30000]]) { assert.ok(tri(S0.get(k)[0]) > min0, `${k} ${tri(S0.get(k)[0])}`); assert.ok(tri(S1.get(k)[0]) < tri(S0.get(k)[0])); } assert.ok(abre('adornos-tallas').get('a_espinas')); }
  for (const n of ['cristo', 'soledad']) for (const k of ['', '-cara']) for (const l of ['', '-ligera']) assert.ok(existsSync(new URL(`../assets/dioramas/tripo-${n}${k}${l}.webp`, import.meta.url)));
});
test('las manos de la Soledad no son más largas que su cara', () => {
  for (const g of [...abre('tripo-soledad-fino').get('i_soledad'), abre('tripo-soledad').get('i_soledad')[0]]) {
    const p = g.getAttribute('position'); let der = 0, izq = 0;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (x < -0.3 && y > 0.66 && y < 0.87 && z > 0.11) der = max(der, hypot(x + 0.335, y - 0.828, z - 0.11)); if (x > 0.085 && x < 0.23 && y > 0.835 && y < 0.93) izq = max(izq, z); }
    assert.ok(der > 0.13 && der < 0.18, `derecha ${der.toFixed(3)}`); assert.ok(izq > 0.33 && izq < 0.39, `izquierda ${izq.toFixed(3)}`);
  }
});
test('el Cristo toca la cruz por manos y pies sin que lo crucen ni la viga ni las sogas', () => {
  const p = C0.get('i_cristo')[0].getAttribute('position'), cerca = CLAVOS.map(() => 9); let palo = 9, dedos = 0, viga = 9;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); CLAVOS.forEach((c, j) => { cerca[j] = min(cerca[j], hypot(x - c[0], y - c[1], z - c[2])); }); if (y < 0.45) palo = min(palo, hypot(x, z)); if (abs(x) > 0.3) viga = min(viga, hypot(y - CR.y, z - CR.zt)); dedos = max(dedos, abs(x)); }
  for (const c of cerca) assert.ok(c < 0.012, `clavo a ${c.toFixed(3)}`); assert.ok(palo > CR.r - 0.012 && palo < CR.r + 0.02, `pies ${palo.toFixed(3)}`); assert.ok(viga > CR.r * 0.93 && viga < 0.1, `brazos ${viga.toFixed(3)}`); assert.ok(dedos < CR.soga - 0.06, `dedos ${dedos.toFixed(3)}`);
});
test('la cruz va reclinada y las sogas cuelgan de sus brazos hasta el canto del trono, por fuera', () => {
  assert.ok(CR.inclina > 0.6 && CR.inclina < 1.05); const alto = enCruz(0, CR.alto), bajo = enCruz(0, CR.pie); assert.ok(alto[1] > bajo[1] + 1 && alto[2] < bajo[2] - 1); assert.ok(bajo[1] < APOYO.cristo[1] && bajo[1] > 2.3, `${bajo[1]}`);
  for (const s of [-1, 1]) { const [p, q] = extremos(s); assert.ok(p[1] > q[1] + 1.3 && q[2] > p[2] + 1); }
});
test('las sogas no atraviesan el trono, ni la flor, ni los faroles, tampoco al mecerse', () => {
  const T = D.tronos.cristo, a = T.w / 2, b = T.l / 2, r = 0.036, choca = ([x, y, z]) => { const u = abs(x), v = abs(z); // cuerpo con sus molduras; orla de flor; monte de claveles; faroles
    if (y < 2.21 + r && y > 1.55 && u < a + 0.07 * (1 - (z / b) ** 2) + 0.12 + r && v < b + 0.13 + r) return 'cuerpo'; if (y < 2.42 + r && y >= 2.21 + r && u < a * 0.86 + 0.1 + r && v < b * 0.88 + 0.1) return 'grada'; if (((u - (a - 0.25)) / (0.21 + r)) ** 2 + ((y - 2.38) / (0.22 + r)) ** 2 < 1 && v < b * 0.62 + 0.1) return 'orla';
    if ((x / (a * 0.66)) ** 2 + ((y - 2.4) / 0.5) ** 2 + ((z - 0.12) / (b * 0.7)) ** 2 < 1) return 'monte'; if (y > 2.2 && y < 3.4 && hypot(u - (a - 0.16), v - (b - 0.2)) < 0.3 + r) return 'farol'; return ''; };
  for (const s of [-1, 1]) { const [p, q] = extremos(s).map((v) => new Vector3(...v)), eje = q.clone().sub(p).normalize(); for (const g of [-VAIVEN, -VAIVEN / 2, 0, VAIVEN / 2, VAIVEN]) for (const v of libre(s, 60)) { const w = new Vector3(...v).sub(p).applyAxisAngle(eje, g).add(p), c = choca(w.toArray()); assert.equal(c, '', `${c} en ${w.toArray().map((e) => e.toFixed(2))}`); } for (const v of caida(s)) assert.equal(choca(v), '', `${v}`); for (const [x, z] of D.portan(T)) assert.ok(hypot(abs(x) - 1.4, z - q.z) > 0.28); }
});
test('la Madre va delante del Hijo, los tronos no se tocan y el del Cristo se detiene ante la puerta', () => {
  for (let t = 0; t < 60; t += 0.25) { const s = D.falta(t), [a] = D.tronos.soledad.en(s), [c] = D.tronos.cristo.en(s); assert.ok(a < c); assert.ok(c - a > D.trono.vara + 0.8, `${(c - a).toFixed(1)}`); assert.ok(D.falta(t + 0.25) <= s + 1e-9); } assert.equal(D.falta(60), 0); assert.ok(D.andando(10) > 0.8 && D.andando(50) === 0); assert.equal(Math.round((D.CICLO / D.PASO_T) * 100) % 100, 0);
});
test('cada portapasos tiene su sitio bajo la vara y nadie pisa a otro', () => { for (const T of Object.values(D.tronos)) { const l = D.portan(T); assert.ok(l.length >= 30); l.forEach(([a, b], i) => l.forEach(([c, d], j) => { if (j > i) assert.ok(hypot(a - c, b - d) > 0.4, `${a},${b} ${c},${d}`); })); } });
test('las filas y el público no estorban a los tronos ni se meten en las casas', () => {
  const C = D.cortejo, todos = [...C.virgen, ...C.cristo, ...C.ruega, ...C.bomberos, C.tambor, C.sudario, C.tosca]; for (const [x, z] of todos) assert.ok(D.dentro(x, z), `${x},${z}`); todos.forEach(([a, b], i) => todos.forEach(([c, d], j) => { if (j > i) assert.ok(hypot(a - c, b - d) > 0.6, `${a},${b} ${c},${d}`); }));
  for (const s of [D.AVANCE.largo, 0]) for (const [n, T] of Object.entries(D.tronos)) { const [x, z] = T.en(s); for (const [a, b] of todos) assert.ok(abs(a - x) > D.trono.vara / 2 || abs(b - z) > T.w / 2 + 0.45, `${n} contra ${a},${b}`); }
  const g = D.gentio(dice(1689), 1150); assert.ok(g.length > 600, `${g.length}`); for (const [x, z] of g) { assert.ok(!D.barrido(x, z)); for (const p of [D.caridad, D.vecina, D.serreta]) assert.ok(!enPoligono(x, z, p)); }
});
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z) + 0.3, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)} ${D.macizo(x, z)}`); } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = [...D.contorno.map(([x, z]) => [x, -5, z]), ...D.contorno.map(([x, z]) => [x, z < 0 ? 16 : 8, z]), [1.6, 34, -15.2]];
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas, no sobra ninguna y el farol coincide con el de la escultura', () => { const e = lee('../src/diorama/socorro-escena.js'); for (const k of new Set([...e.matchAll(/'(n_[a-zA-Z]+[0-9]?)'/g)].map((m) => m[1]))) assert.ok(M.get(k)?.length > 2, k); for (const k of M.keys()) assert.ok(e.includes(`'${k}'`), `${k} no se usa`); const [, x, z, y, h] = lee('../scripts/escultura/socorro.mjs').match(/FAROL = \{ x: ([-\d.]+), z: ([-\d.]+), y: ([-\d.]+), h: ([-\d.]+)/).map(Number); assert.deepEqual(FAROL, { x, z, y, h }); });
test('cada sonido es finito, no satura y cierra el bucle', () => {
  const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 4, 20, 1]; for (const c of sonidos()) { const { g, pan } = ganancia({ ...c, nivel: undefined }, cam); assert.ok(g > 0 && abs(pan) <= 1, c.id); const { datos: d, sr } = c.crea(); if (c.compas) assert.ok(abs(((d.length / sr / D.PASO_T) % 1 + 0.5) % 1 - 0.5) < 0.01, `${c.id} no va al paso`); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /1965/.test(t)) && ficha.interpretado.some((t) => /los rostros son una interpretación/.test(t)) && ficha.imaginado.some((t) => /campana/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.ok(dioramas.socorro); assert.equal(catalogo.find((d) => d.id === 'socorro').epoca, 'hoy'); void min; });
