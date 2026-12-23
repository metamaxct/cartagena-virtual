import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { medidas as M, casas, area, muros, contorno, dentro, calle, suelo, enMuro, enCasa, enPatio, macizo, salas, vistas, puestos, oficios, rutas, estorbos, distancia, libre, ida, alberca, jardin, pozos } from '../src/diorama/casas-datos.js';
import { ficha } from '../src/diorama/casas-ficha.js';
import { sonidos, TELAR, MUELA, SOGA, MAZO, PISON, ESCOBA, PULSO, COPLA } from '../src/diorama/casas-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, round, max } = Math, ritmo = { telar: TELAR, 'molino de mano': MUELA, pozo: SOGA, escoba: ESCOBA, 'mazo del esparto': MAZO, 'pisón': PISON, barro: 2.4, 'laúd': COPLA };
const parados = [...puestos.map(([k, , x, z]) => [k, x, z]), ...Object.entries(oficios).map(([k, [, x, z]]) => [k, x, z])];
test('las casas miden como las de Siyasa, giran en torno a un patio y ponen el salón al norte', () => {
  for (const [n, c] of Object.entries(casas)) { assert.ok(area(c) >= 33 && area(c) <= 241, n); const p = c.patio, u = ((p.x1 - p.x0) * (p.z1 - p.z0)) / area(c); assert.ok(u > 0.15 && u < 0.48, `${n}: patio ${(u * 100).toFixed(0)} %`); assert.ok(p.z0 - c.z0 > 2.8, n + ': falta el salón'); for (const x of [c.x0, c.x1]) for (const z of [c.z0, c.z1]) assert.ok(dentro(x, z), n); }
});
test('las casas no se pisan y dejan libre la calle', () => {
  const l = Object.entries(casas); for (const [a, c] of l) for (const [b, d] of l) if (a !== b) assert.ok(c.x1 <= d.x0 || d.x1 <= c.x0 || c.z1 <= d.z0 || d.z1 <= c.z0, `${a} y ${b}`); for (let z = -12; z < 14; z += 0.5) for (const x of [-1.1, 0, 1.1]) assert.equal(enCasa(x, z), undefined);
});
test('desde la calle no se ve el patio: el zaguán quiebra el paso', () => {
  for (const [n, l] of Object.entries(muros)) { const c = casas[n], este = c.x0 < 0, fx = este ? c.x1 - 0.25 : c.x0 + 0.25, px = este ? c.patio.x1 + 0.15 : c.patio.x0 - 0.15, calleja = l.filter(([e, , , v]) => e === 'z' && abs(v - fx) < 0.01).flatMap(([, , , , , h]) => h), patio = l.filter(([e, , , v]) => e === 'z' && abs(v - px) < 0.1).flatMap(([, , , , , h]) => h); assert.ok(calleja.length && patio.length, n); for (const [a, b] of calleja) for (const [p, q] of patio) assert.ok(b <= p || a >= q, `${n}: puertas enfrentadas`); }
});
test('los huecos caben en su muro', () => { for (const [n, l] of Object.entries(muros)) for (const [, a, b, , g, hs] of l) { assert.ok(b > a && g > 0); for (const [p, q, h] of hs) assert.ok(p >= a && q <= b && q - p > 0.6 && h > 1.9, n); } });
test('la calle sube sin saltos y el agua y el jardín están dentro del patio', () => {
  for (let z = -13; z < 15; z += 0.1) assert.ok(abs(calle(z) - calle(z + 0.1)) < 0.03); for (const q of [alberca, jardin]) for (const x of [q.x0, q.x1]) for (const z of [q.z0, q.z1]) assert.equal(enPatio(x, z), 'grande'); for (const [n, p] of Object.entries(pozos)) assert.equal(enPatio(...p), n); assert.ok(jardin.x0 < alberca.x0 && jardin.x1 > alberca.x1);
});
test('quien camina no atraviesa paredes ni sale de la maqueta', () => {
  for (const [n, r] of Object.entries(rutas)) { let y = null; for (const [x, z] of ida(r)) { const en = `${n} en ${x.toFixed(1)}, ${z.toFixed(1)}`; assert.ok(dentro(x, z) && !enMuro(x, z, 0.1), en); assert.ok(!estorbos.some(([a, b, q]) => hypot(x - a, z - b) < q + 0.1), en); const h = suelo(x, z); if (y !== null) assert.ok(abs(h - y) < 0.12, en); y = h; } }
});
test('nadie que ande pisa a quien está parado', () => {
  for (const [n, r] of Object.entries(rutas)) for (const [k, x, z] of parados) assert.ok(distancia(x, z, r) > 0.5, `${n} pisa a ${k}`);
  parados.forEach(([a, x, z], i) => { assert.ok(dentro(x, z) && !enMuro(x, z, 0.1), a); for (const [b, u, v] of parados.slice(i + 1)) assert.ok(hypot(x - u, z - v) > 0.55, `${a} y ${b}`); }); for (const [k, x, z] of parados.slice(0, puestos.length)) assert.ok(libre(x, z), k);
});
test('ninguna vista nace dentro de un muro y cada casa se abre desde la suya', () => {
  const cabeEn = (v, s) => v.t.every((c, i) => c > s.min[i] - 0.6 && c < s.max[i] + 0.6); for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) { const e = Object.fromEntries(Object.entries(salas).map(([n, s]) => [n, cabeEn(v, s) ? 1 : 0])), x = v.t[0] + v.d * sin(v.a) * cos(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b); assert.ok(y > macizo(x, z, e) + 0.3, `${k}: cámara a ${y.toFixed(1)}`); }
  for (const [n, s] of Object.entries(salas)) assert.ok(Object.values(vistas).some((v) => cabeEn(v, s)), n); for (const k of ['conjunto', 'calle', 'algorfa', 'tapial', 'techo', 'huerto', 'teatro']) assert.ok(!Object.values(salas).some((s) => cabeEn(vistas[k], s)), k);
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = contorno.flatMap(([x, z]) => [[x, -4, z], [x, 9.5, z]]); for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 20 && d < 300, `${d}`); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(abs(q.x) < 0.98 && abs(q.y) < 0.98); } }
});
test('el paquete de tallas está completo y tiene huesos válidos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/casas.bin.gz', import.meta.url))), piezas = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), vivos = [...new Set([...puestos.map(([k]) => k), 'd_hila', 'd_muele', 'd_amasa', 'd_saca', 'd_barre', 'd_tiende', 'd_sirve', 'a_teje', 'a_laud', 'a_maja', 'a_batidera', 'a_pison', 'a_arriero', 'burro'])];
  for (const n of [...vivos, 'd_gallina', 'd_gato', 'paloma', 'olivo', 'mata']) { const l = piezas.get(n); assert.ok(l?.length > 1, n); if (vivos.includes(n)) assert.ok(l[0].userData.joints && l[0].attributes.skinIndex, n + ' sin huesos'); l.forEach((g, i) => { const v = g.attributes.position.count; if (i) assert.ok(g.index.count < l[i - 1].index.count, n); assert.ok(g.index.array.every((k) => k < v), n); if (g.attributes.skinIndex) assert.ok(g.attributes.skinIndex.array.every((k) => k < 11), n); }); }
});
test('cada sonido es finito, no satura y cierra el bucle sin chasquido', () => {
  assert.ok(abs(COPLA / PULSO - round(COPLA / PULSO)) < 1e-9); for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.012, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); const v = ritmo[c.id]; assert.equal(!!c.compas, !!v, c.id); if (v) { const n = d.length / sr / v; assert.ok(abs(n - round(n)) < 1e-3, `${c.id}: ${n} vueltas`); } assert.ok(dentro(c.pos[0], c.pos[2]), c.id); }
});
test('la ficha separa lo documentado de lo imaginado', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.interpretado.some((t) => /no copian ninguna casa excavada en Cartagena/.test(t))); const todo = JSON.stringify(ficha); assert.doesNotMatch(todo, /mezquita|baños|mercado/i);
});
