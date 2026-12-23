import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { R, L1, L2, pisos, CORNISA, TAMBOR, CUPULA, PUNTA, FONDO, P1, P2, P3, ANCHO, enFachada, enCorte, delCorte, alEdificio, contorno, dentro, cuartos, techo, cuartoEn, HUECO, mesas, silla, huespedes, oficios, rondas, asomados, BALCON, calzada, CALZADA, PUERTA, kiosco, florista, farolas, rutas, corros, libre, macizo, detras, suelo, distancia, vistas } from '../src/diorama/hotel-datos.js';
import { ficha } from '../src/diorama/hotel-ficha.js';
import { sonidos, TIEMPO, PIEZA, PASO, CUCHARA, PLANCHA } from '../src/diorama/hotel-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, sin, cos, PI, round, max } = Math;
const lugar = (n) => { const [x, z, p] = oficios[n]; return [n, x, z, p]; };
test('las fachadas miden lo que en el mapa y las seis plantas suben en orden', () => {
  const largo = (l, s) => { const [a, b] = enFachada(l, 0), [c, d] = enFachada(l, s); return hypot(a - c, b - d); }; assert.ok(abs(largo(-1, L1) - 29.5) < 1e-6 && abs(largo(1, L2) - 13.5) < 1e-6); assert.equal(pisos.length, 6);
  assert.ok(abs(hypot(P1[0] - P2[0], P1[1] - P2[1])) > 10); assert.ok(abs(ANCHO - hypot(P3[0] - P2[0], P3[1] - P2[1])) < 1e-9); [...pisos, CORNISA, TAMBOR, CUPULA, PUNTA].reduce((a, b) => (assert.ok(b - a > 2.6, `${a} a ${b}`), b));
});
test('el corte y la planta se corresponden en los dos sentidos', () => { for (const [x, z] of [[0, 0], [-9, -3], [8, -1]]) { const [a, b] = delCorte(...enCorte(x, z)); assert.ok(abs(a - x) < 1e-9 && abs(b - z) < 1e-9); assert.ok(alEdificio(...enCorte(x, z - 0.5)) < 0); } });
test('quien pasea no entra en el hotel ni pisa la calzada, los puestos o a quien está parado', () => {
  for (const [n, r] of Object.entries(rutas)) for (const [x, z] of r) { assert.ok(dentro(x, z, 0.3) && alEdificio(x, z) > 1, n); assert.ok(z < CALZADA[0] || z > CALZADA[1], `${n} por la calzada en ${x.toFixed(1)}, ${z.toFixed(1)}`); }
  const quietos = [...corros.map(([k, x, z]) => [k, x, z]), ['kiosco', ...kiosco], ['florista', ...florista], ...farolas.map((f) => ['farola', ...f])]; for (const [n, r] of Object.entries(rutas)) for (const [k, x, z] of quietos) assert.ok(distancia(x, z, r, true) > 0.55, `${n} pisa ${k}: ${distancia(x, z, r, true).toFixed(2)}`);
});
test('los coches caben en la calzada y paran frente a la puerta', () => {
  for (const [x, z] of calzada) assert.ok(z - 1.1 > CALZADA[0] && z + 1.1 < CALZADA[1] && dentro(x, z, 2) && alEdificio(x, z) > 3, `${x}, ${z}`); assert.ok(abs(calzada[PUERTA][0]) < 4.5 && calzada[PUERTA][1] < 8.5); for (const [k, x, z] of [...corros.map((c) => c.slice(0, 3)), ['florista', ...florista], ...farolas.map((f) => ['farola', ...f])]) assert.ok(z < CALZADA[0] || z > CALZADA[1], `${k} en la calzada`);
});
test('cada habitación cabe en su piso y nadie comparte sitio', () => {
  for (const [n, [p, a, b]] of Object.entries(cuartos)) { assert.ok(b - a > 2.5 && b <= HUECO.x0 + 1e-9, n); assert.ok(techo(p) - pisos[p] > 2.4, n); } for (let p = 0; p < 6; p++) { const l = Object.values(cuartos).filter((c) => c[0] === p).sort((a, b) => a[1] - b[1]); l.slice(1).forEach((c, i) => assert.ok(abs(c[1] - l[i][2]) < 1e-9)); }
  const todos = [...huespedes.map(([k, x, z, p]) => [k, x, z, p]), ...Object.keys(oficios).map(lugar)]; todos.forEach(([a, x, z, p], i) => { assert.ok(cuartoEn(x, z, p), `${a} fuera de las habitaciones`); assert.ok(z > -FONDO); for (const [b, u, v, q] of todos.slice(i + 1)) if (p === q) assert.ok(hypot(x - u, z - v) > 0.5, `${a} y ${b}`); });
  corros.forEach(([a, x, z], i) => { assert.ok(libre(x, z), `${a} en ${x}, ${z}`); for (const [b, u, v] of corros.slice(i + 1)) assert.ok(hypot(x - u, z - v) > 0.5, `${a} y ${b}`); });
});
test('el servicio hace sus rondas sin tropezar', () => {
  for (const [n, [p, r]] of Object.entries(rondas)) { for (const [x, z] of r) assert.ok(cuartoEn(x, z, p), n); assert.equal(new Set(r.map(([x, z]) => cuartoEn(x, z, p))).size, 1, n); for (const [k, x, z, q] of [...huespedes, ...Object.keys(oficios).map(lugar)]) if (q === p) assert.ok(distancia(x, z, r) > 0.4, `${n} pisa ${k}: ${distancia(x, z, r).toFixed(2)}`); if (n === 'camarero') for (const m of mesas) { assert.ok(distancia(m.x, m.z, r) > 0.75); assert.ok(silla(m, 0)); } }
});
test('quien se asoma queda dentro del balcón y no en el aire', () => { for (const [k, l, s, p] of asomados) { assert.ok([2, 3].includes(p), k); assert.ok(s > 0 && s < (l < 0 ? L1 : L2), k); assert.ok(abs(alEdificio(...enFachada(l, s, BALCON)) - BALCON) < 0.05, k); } });
test('la cámara no atraviesa el hotel y ve las habitaciones sólo desde el corte', () => {
  assert.ok(macizo(0, 0) > PUNTA); assert.ok(macizo(-6, -9) > CORNISA); const d = enCorte(0, -2); assert.ok(macizo(...d) < 1 && macizo(...d, true) > CORNISA); for (const z of [2, -1, -3, -4.5]) { const [u, v] = enCorte(-8, z); assert.ok(detras({ x: u, z: v }), `al entrar en la habitación no debe borrarse (${z})`); } assert.equal(suelo(0, 10), 0); assert.ok(suelo(0, R + 1) > 0.1);
  for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b); assert.ok(y > macizo(x, z) + 0.2, k); if (['corte', 'comedor', 'cocina', 'vestibulo', 'musica', 'habitaciones'].includes(k)) assert.ok(detras({ x, z }), k); if (['conjunto', 'esquina', 'puerta', 'cupula'].includes(k)) assert.ok(!detras({ x, z }), k); }
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = [...contorno.flatMap(([x, z]) => [[x, -5, z], [x, 6, z]]), [0, PUNTA + 0.6, 0]]; for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 40 && d < 420, `${d}`); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(abs(q.x) <= 1 && abs(q.y) <= 1); } }
});
test('el paquete de tallas está completo y tiene huesos válidos', () => {
  const lee = (n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); }, propias = lee('hotel'), otras = [lee('mayor'), lee('palacio-figuras')];
  for (const k of [...corros, ...huespedes, ...asomados].map(([n]) => n)) assert.ok(propias.has(k) || otras.some((o) => o.has(k)), k); for (const k of ['portero', 'botones', 'doncella', 'cocinero', 'recepcion', 'comensal', 'comensala', 'violin', 'chelo', 'balcon']) assert.ok(propias.has('h_' + k), k);
  for (const [n, l] of propias) { assert.ok(l.length > 1, n); assert.ok(l[0].userData.joints && l[0].attributes.skinIndex, n + ' sin huesos'); l.forEach((g, i) => { const v = g.attributes.position.count; if (i) assert.ok(g.index.count < l[i - 1].index.count, n); assert.ok(g.index.array.every((k) => k < v), n); assert.ok(g.attributes.position.array.every(Number.isFinite), n); }); }
});
test('cada sonido es finito, no satura, cierra el bucle y va al compás del gesto', () => {
  const ritmo = { 'trío del salón': TIEMPO * 4, cocina: CUCHARA, plancha: PLANCHA, cascos: PASO }; assert.ok(abs(PIEZA / TIEMPO - 64) < 1e-9);
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.012, `${c.id}: pico ${pico.toFixed(2)}, rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) < 0.12, c.id + ' chasca al repetir'); if (c.compas) { const n = d.length / sr / ritmo[c.id]; assert.ok(abs(n - round(n)) < 1e-3, `${c.id}: ${n}`); } }
});
test('la ficha separa lo documentado de lo imaginado', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https:\/\//); assert.match(ficha.lugar, /1916/); assert.ok(ficha.imaginado.some((t) => /interior/.test(t)));
});
