import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { ANCHO, FONDO_N, X0, X1, contorno, norte, sur, altoSur, dentro, tienda, suelo, macizo, enLaCalle, vistas, rutas, servicio, corros, clientes, sentados, asomados, oficios, mesas, silla, distancia, libre } from '../src/diorama/mayor-datos.js';
import { ficha } from '../src/diorama/mayor-ficha.js';
import { sonidos, TIEMPO, VUELTA, GOLPE, TONADA, CEPILLO, NAVAJA, ESCOBA } from '../src/diorama/mayor-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, round, max } = Math;
const enPie = [...corros.map(([k, x, z]) => [k, x, z]), ...clientes.map(([k, x, z]) => [k, x, z]), ...['florista', 'prensa', 'guardia', 'barre', 'organillero', 'limpia', 'calza', 'vara', 'modista', 'pastelera', 'boticario', 'barbero'].map((n) => [n, ...oficios[n]])];
test('las fachadas miden lo que en el mapa y siguen el orden de la calle', () => {
  const l = Object.values(norte), ancho = (c) => c.x1 - c.x0; assert.equal(ancho(norte.cervantes), 31); assert.equal(ancho(norte.casino), 16); assert.ok(abs(ancho(norte.llagostera) - 14.6) < 0.01); assert.equal(ANCHO, 7.5);
  for (const f of [l, Object.values(sur)]) { assert.equal(f[0].x0, X0); assert.equal(f.at(-1).x1, X1); f.slice(1).forEach((c, i) => assert.equal(c.x0, f[i].x1)); } for (const c of l) { assert.ok(c.suelos.every((y, i) => !i || y - c.suelos[i - 1] > 2.6)); assert.ok(c.alto - c.suelos.at(-1) > 2.4); }
});
test('quien anda por la calle no pisa a quien está parado ni entra en las casas', () => {
  for (const [n, r] of Object.entries(rutas)) { for (const [x, z] of r) assert.ok(z > 0.95 && z < ANCHO - 0.9 && dentro(x, z), `${n} en ${x}, ${z}`); for (const [k, x, z] of enPie) assert.ok(distancia(x, z, r, true) > 0.5, `${n} pisa a ${k}: ${distancia(x, z, r, true).toFixed(2)}`); }
  for (const [a, r] of Object.entries(rutas)) for (const [b, q] of Object.entries(rutas)) if (a < b) for (const [x, z] of r) assert.ok(distancia(x, z, q, true) > 0.75, `${a} y ${b}`);
});
test('nadie comparte sitio y la gente cabe entre los muebles', () => {
  const todos = [...enPie, ...sentados.map(([k, x, z]) => [k, x, z])]; todos.forEach(([a, x, z], i) => { assert.ok(dentro(x, z), a); for (const [b, u, v] of todos.slice(i + 1)) assert.ok(hypot(x - u, z - v) > 0.5, `${a} y ${b} en ${x.toFixed(1)}, ${z.toFixed(1)}`); });
  for (const [k, x, z] of [...corros, ...clientes]) assert.ok(libre(x, z), `${k} en ${x}, ${z}`); for (const [k, x, z] of clientes) assert.ok(tienda(x, z), k); for (const [k, x, z] of sentados) assert.ok(tienda(x, z), k); for (const [k, x, z] of corros) assert.equal(tienda(x, z), null, k);
});
test('el camarero va de la barra a las mesas sin tropezar', () => {
  for (const m of mesas) { assert.ok(distancia(m.x, m.z, servicio) > 0.75); for (let i = 0; i < m.n; i++) { const [x, z] = silla(m, i); assert.ok(tienda(x, z)); if (sentados.some(([, a, b]) => hypot(a - x, b - z) < 0.05)) assert.ok(distancia(x, z, servicio) > 0.45, `silla en ${x.toFixed(1)}, ${z.toFixed(1)}`); } } for (const [x, z] of servicio) assert.equal(suelo(x, z), 0.12);
});
test('quien se asoma está en un balcón, a la altura de un piso', () => { for (const [k, x, z, y] of asomados) { const c = Object.values(norte).find((q) => x > q.x0 && x < q.x1); assert.ok(c.suelos.some((s) => abs(s - y) < 0.06), k); assert.ok(z > 0.2 && z < 0.9); } });
test('las casas de enfrente aparecen al bajar a la calle y no antes', () => {
  assert.ok(enLaCalle(new Vector3(0, 2, 4))); assert.ok(!enLaCalle(new Vector3(0, 2, 9))); assert.ok(!enLaCalle(new Vector3(0, 20, 4))); assert.ok(macizo(-25, 12) < 1); assert.ok(macizo(-25, 12, true) > altoSur(sur.cafe)); assert.ok(macizo(0, 3) === 0 && macizo(0, -4) > norte.casino.alto && macizo(0, FONDO_N - 1) === 0);
  for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b); assert.ok(y > macizo(x, z) + 0.2, k); assert.equal(enLaCalle({ x, y, z }), ['paseo', 'organillo', 'limpiabotas'].includes(k), k); }
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = contorno.flatMap(([x, z]) => [[x, -5, z], [x, 16, z]]); for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 40 && d < 420, `${d}`); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(abs(q.x) <= 1 && abs(q.y) <= 1); } }
});
test('el paquete de tallas está completo y tiene huesos válidos', () => {
  const lee = (n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); }, propias = lee('mayor'), comunes = lee('palacio-figuras');
  for (const k of [...corros, ...clientes, ...sentados, ...asomados].map(([n]) => n)) assert.ok(propias.has(k) || comunes.has(k), k);
  for (const [n, l] of propias) { assert.ok(l.length > 1, n); if (n !== 'paloma') assert.ok(l[0].userData.joints && l[0].attributes.skinIndex, n + ' sin huesos'); l.forEach((g, i) => { const v = g.attributes.position.count; if (i) assert.ok(g.index.count < l[i - 1].index.count, n); assert.ok(g.index.array.every((k) => k < v), n); assert.ok(g.attributes.position.array.every(Number.isFinite), n); }); }
});
test('cada sonido es finito, no satura, cierra el bucle y va al compás del gesto', () => {
  const ritmo = { 'piano del café': TIEMPO * 3, organillo: GOLPE * 4, navaja: NAVAJA, 'cepillo del limpiabotas': CEPILLO, escoba: ESCOBA }; assert.ok(abs(VUELTA / TIEMPO - 96) < 1e-9 && abs(TONADA / GOLPE - 128) < 1e-9);
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.012, `${c.id}: pico ${pico.toFixed(2)}, rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) < 0.12, c.id + ' chasca al repetir'); if (c.compas) { const n = d.length / sr / ritmo[c.id]; assert.ok(abs(n - round(n)) < 1e-3, `${c.id}: ${n}`); } }
});
test('la ficha separa lo documentado de lo imaginado', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https:\/\//); assert.match(ficha.lugar, /1916/); assert.ok(ficha.imaginado.some((t) => /acera de enfrente/.test(t)));
});
