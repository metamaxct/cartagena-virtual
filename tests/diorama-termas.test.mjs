import { catalogo } from '../src/diorama/catalogo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { medidas as M, contorno, dentro, piso, macizo, salas, vistas, ficha, paseos, estorbos, jugadores, puestos, rutas, calles } from '../src/diorama/termas-datos.js';
import { sonidos, PASE, PESA, MASAJE, CHAPUZON, PALA } from '../src/diorama/termas-sonido.js';
import { dice } from '../src/diorama/obra.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';

const casi = (a, b, m, e = 0.02) => assert.ok(Math.abs(a - b) < e, `${m}: ${a} y no ${b}`), ritmo = { pelota: PASE, pesas: PESA, masaje: MASAJE, 'chapuzón': CHAPUZON, pala: PALA };
test('la planta respeta las medidas publicadas y el orden de las salas', () => {
  const { bloque: B, columnas: C, frigidarium: F, tepidarium: T, caldarium: K, tepidarium2: T2, sudatio: S, horno: H } = M;
  casi(B.z1 - B.z0, 33.18, 'fondo del bloque', 0.05); casi(C.h, 3.74, 'columnas laterales'); casi(C.hs, 4.3, 'columnas del sur'); assert.equal(C.lado.length, 5); assert.equal(C.dentro.length, 5); assert.equal(C.norte.length, 4);
  assert.ok(F.z1 < T.z0 && T.z1 < K.z0 && K.z1 < H.z1, 'fría, templada, caliente y hornos'); assert.ok(T2.z1 < S.z0 && T2.x0 > T.x1 && S.x1 <= M.peristilo.x0);
  const m = ([a, b]) => (a + b) / 2; assert.ok(Math.abs(m(M.puertas.ft) - m(M.puertas.tc)) > 0.8, 'las puertas no están enfrentadas');
});
test('los paseantes esquivan a los jugadores, los corros y la fuente', () => {
  const rutas = paseos(dice(91), 9); assert.equal(rutas.length, 9); for (const [x, z] of jugadores) assert.ok(estorbos.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(z - b) < d));
  for (const r of rutas) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; for (let k = 0; k <= 60; k++) { const x = a[0] + ((b[0] - a[0]) * k) / 60, z = a[2] + ((b[2] - a[2]) * k) / 60; assert.ok(!estorbos.some(([c, e, w, d]) => Math.abs(x - c) < w - 0.1 && Math.abs(z - e) < d - 0.1), `${x.toFixed(1)}, ${z.toFixed(1)}`); } }
});
test('las rutas a mano no pasan por encima de nadie', () => {
  const fijos = Object.entries(puestos).flatMap(([k, v]) => (typeof v[0] === 'number' ? [[k, ...v]] : v.map(([n, x, z]) => [n, x, z]))), cerca = (a, b, n) => { const m = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.1); for (let i = 0; i <= m; i++) { const x = a[0] + ((b[0] - a[0]) * i) / m, z = a[2] + ((b[2] - a[2]) * i) / m; for (const [k, u, v] of fijos) { const r = k.startsWith('corro') ? 1.3 : 0.7; assert.ok(Math.hypot(x - u, z - v) > r, `${n} pisa a ${k} en ${x.toFixed(1)}, ${z.toFixed(1)}`); } } };
  for (const [n, r] of Object.entries(rutas)) for (let i = 1; i < r.length; i++) cerca(r[i - 1], r[i], n);
  for (const [z, x0, x1, , , h] of calles) for (const s of [-h, h]) cerca([x0, 0, z + s], [x1, 0, z + s], 'calle ' + z);
});
test('ninguna vista nace dentro de un muro', () => {
  for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) {
    const sala = Object.values(salas).find((s) => v.t.every((e, i) => e > s.min[i] - 0.6 && e < s.max[i] + 0.6)); if (sala && v.d < sala.d) continue; // la cámara se ciñe a la sala
    const x = v.t[0] + v.d * Math.sin(v.a) * Math.cos(v.b), y = v.t[1] + v.d * Math.sin(v.b), z = v.t[2] + v.d * Math.cos(v.a) * Math.cos(v.b); assert.ok(y > macizo(x, z, !!sala), `${k}: ${y.toFixed(1)} bajo ${macizo(x, z, !!sala).toFixed(1)}`);
  }
  for (const s of Object.values(salas)) for (let i = 0; i < 3; i++) assert.ok(s.min[i] < s.max[i]);
  assert.ok(macizo(-22, 7) > 6 && macizo(-22, 7, true) < 0.1 && macizo(-15.8, -9.2, true) < 3); casi(piso(0, 9.4), M.peristilo.sur, 'pórtico sur');
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = contorno.flatMap(([x, z]) => [[x, -4, z], [x, 7, z]]);
  for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 6.3; a += 0.1) {
    const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 40 && d + 40 < 900, `${d}`);
    cam.position.set(v.t[0] + d * Math.sin(a) * Math.cos(v.b), v.t[1] + d * Math.sin(v.b), v.t[2] + d * Math.cos(a) * Math.cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld();
    for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(Math.abs(q.x) < 0.96 && Math.abs(q.y) < 0.96, `${a}: ${q.x}, ${q.y}`); }
  }
});
test('todo cabe en la peana', () => { const B = M.bloque; for (const x of [B.x0, B.x1]) for (const z of [B.z0, B.z1]) assert.ok(dentro(x, z), `${x}, ${z}`); assert.ok(!dentro(20, 0)); });
test('el paquete de tallas está completo y tiene huesos válidos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/termas.bin.gz', import.meta.url))), piezas = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const vivos = ['t_pelota', 't_pesas', 't_masajista', 't_tendido', 't_estrigilo', 't_agua', 't_bano', 't_sudor', 't_aceite', 't_ropero', 't_fogonero', 't_cubo', 'b_pie', 'b_toalla', 'b_viejo', 'b_banco', 'b_banco2', 'b_agua', 'g_diosa', 'vendedor', 'mercader', 'escriba', 'dama', 'paseante', 'aguador', 'porteador', 'burro', 'perro', 'p_palio', 'p_obrero', 'p_senora', 'p_viejo', 'c_joven', 'c_manto', 'c_anciano'];
  for (const n of [...vivos, 'z_jonico', 'z_clipeo', 'z_jarra', 'z_zuecos', 'z_ropa', 'z_carbon', 'paloma', 'capitel', 'cipres', 'olivo', 'mata']) {
    const l = piezas.get(n); assert.ok(l?.length > 1, n); if (vivos.includes(n)) assert.ok(l[0].userData.joints && l[0].attributes.skinIndex, n + ' sin huesos');
    l.forEach((g, i) => { const v = g.attributes.position.count; if (i) assert.ok(g.index.count < l[i - 1].index.count, n); assert.ok(g.index.array.every((k) => k < v), n); if (g.attributes.skinIndex) assert.ok(g.attributes.skinIndex.array.every((k) => k < 11), n); });
  }
});
test('cada sonido es finito, no satura y cierra el bucle sin chasquido', () => {
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = Math.max(pico, Math.abs(d[i])); s += d[i] ** 2; if (i) salto = Math.max(salto, Math.abs(d[i] - d[i - 1])); }
    const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.015, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(Math.abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); const v = ritmo[c.id]; if (v) { assert.ok(c.compas, c.id); assert.ok(Math.abs(d.length / sr - Math.round(d.length / sr / v) * v) < 0.002, c.id + ': no encaja con el gesto'); } }
});
test('la ficha separa lo documentado de lo imaginado', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//);
  assert.ok(ficha.interpretado.some((t) => /primera fase/.test(t)) && ficha.interpretado.some((t) => /estatua/.test(t)) && ficha.imaginado.some((t) => /Séneca/.test(t))); assert.equal(catalogo.find((d) => d.id === 'termas').nombre, 'Termas del Puerto');
});
