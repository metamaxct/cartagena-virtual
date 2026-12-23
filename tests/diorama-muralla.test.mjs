import { catalogo } from '../src/diorama/catalogo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { medidas as M, tramos, celdas, torre as TO, contorno, dentro, suelo, macizo, salas, descubre, vistas, ficha, grua as G, estorbos, rutas, rondas, vuelta, fila, casas, mirones, guardias, corros, vendedor, desvios, distancia, honderos } from '../src/diorama/muralla-datos.js';
import { sonidos, MAZA, HONDA, CUERNO, BARRITO, AFILA } from '../src/diorama/muralla-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';

const ritmo = { canteros: MAZA, cabrestante: G.ciclo, honda: HONDA, cuerno: CUERNO, elefante: BARRITO, 'piedra de afilar': AFILA };
test('la muralla respeta las medidas de la excavación', () => {
  assert.ok(M.luz > 5.5 && M.luz <= 6, 'casi 6 m entre las caras'); assert.equal(M.hilada, 0.6); assert.ok(M.bloque >= 1.2 && M.bloque <= 1.3); assert.ok(M.cara >= 0.7 && M.cara <= 0.8); assert.ok(Math.abs(M.fuera - M.zi - M.cara) < 1e-9);
  assert.ok(M.almena > 9 && M.almena <= 10.2, 'unos 10 m con las almenas'); const l = Object.values(tramos); for (let i = 1; i < l.length; i++) { assert.equal(l[i].x0, l[i - 1].x1); assert.ok(l[i].y > l[i - 1].y, 'escalonada'); }
  const p = l.filter((t) => t.puerta !== undefined).map((t) => t.puerta - t.x0 - (t.x1 - t.x0) / 2); assert.equal(p.length, 3); for (const x of p) assert.ok(Math.abs(x) < 0.01, 'puerta en el cubículo del centro'); for (const t of l) if (t.puerta !== undefined) assert.equal(celdas(t).length, 3);
});
test('quien camina no atraviesa muros, casas ni estorbos', () => {
  const pasa = (n, a, b) => { const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12)); for (let i = 0; i <= m; i++) { const x = a[0] + ((b[0] - a[0]) * i) / m, z = a[1] + ((b[1] - a[1]) * i) / m; assert.ok(dentro(x, z), `${n} fuera de la peana`); assert.ok(macizo(x, z, {}) < suelo(x, z) + 0.6 || (Math.abs(x - TO.paso.x) < TO.paso.w / 2 && z > TO.z0 - 1 && z < TO.z1 + 1), `${n} choca en ${x.toFixed(1)}, ${z.toFixed(1)}`); for (const [u, v, r] of estorbos) assert.ok(Math.hypot(x - u, z - v) > Math.min(r, 0.5), `${n} pisa el estorbo ${u}, ${v}`); } };
  for (const [n, r] of Object.entries(rutas)) for (let i = 1; i < r.length; i++) pasa(n, r[i - 1], r[i]); const v = vuelta(); for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; pasa('elefante', [a[0], a.at(-1)], [b[0], b.at(-1)]); }
  for (const [t, a, b] of rondas) assert.ok(a >= tramos[t].x0 && b <= tramos[t].x1, t); for (const [x, z] of fila) assert.ok(dentro(x, z)); for (const c of casas) assert.ok(dentro(c.x - c.w / 2, c.z - c.d / 2) && dentro(c.x + c.w / 2, c.z + c.d / 2));
});
test('nadie que ande pisa a quien está parado ni roza las hojas de la puerta', () => {
  const quietos = [...mirones.map(([k, x, z]) => [k, x, z, 0.55]), ...guardias.map(([x, z]) => ['guardia', x, z, 0.55]), ...corros.map(([x, z, l]) => ['corro ' + l[0], x, z, 1.15]), ['vendedor', ...vendedor, 0.55], ...fila.map(([x, z]) => ['fila', x, z, 0.55]), ...honderos.map(([x, z]) => ['hondero', x, z, 1.2])];
  for (const [n, r] of Object.entries(rutas)) for (const dx of desvios[n] || [0]) { const l = r.map(([x, z]) => [x + dx, z]); for (const [k, x, z, m] of quietos) assert.ok(distancia(x, z, l) > m, `${n} ${dx} pisa a ${k} en ${x}, ${z}`);
    for (const z of [2.6, 4.1, 5.6]) for (const s of [-1, 1]) assert.ok(distancia(TO.paso.x + s * (TO.paso.w / 2 - 0.2), z, l) > 0.45, `${n} ${dx} roza la puerta`); }
  quietos.forEach(([a, x, z, m], i) => quietos.slice(i + 1).forEach(([b, u, v, q]) => a === 'fila' && b === 'fila' ? 0 : assert.ok(Math.hypot(x - u, z - v) > Math.max(m, q), `${a} y ${b}`)));
});
test('al abrir la muralla baja lo que tapa la cámara', () => {
  const t = tramos.a, x = -20, z = 0; assert.ok(macizo(x, z, {}) > t.y + 6 && macizo(x, z, { a: 2 }) < t.y + 3.1); assert.deepEqual(Object.keys(descubre), Object.keys(salas)); for (const s of Object.values(salas)) for (let i = 0; i < 3; i++) assert.ok(s.min[i] < s.max[i]);
});
test('ninguna vista nace dentro de un muro', () => {
  for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) { const e = Object.fromEntries(Object.entries(salas).map(([n, s]) => [n, v.t.every((c, i) => c > s.min[i] - 0.6 && c < s.max[i] + 0.6) ? descubre[n] : 0])), x = v.t[0] + v.d * Math.sin(v.a) * Math.cos(v.b), y = v.t[1] + v.d * Math.sin(v.b), z = v.t[2] + v.d * Math.cos(v.a) * Math.cos(v.b), s = dentro(x, z) ? macizo(x, z, e) : -6; assert.ok(y > s, `${k}: ${y.toFixed(1)} bajo ${s.toFixed(1)}`); }
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = contorno.flatMap(([x, z]) => [[x, -4, z], [x, 13, z]]);
  for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 6.3; a += 0.1) {
    const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 40 && d + 45 < 900, `${d}`);
    cam.position.set(v.t[0] + d * Math.sin(a) * Math.cos(v.b), v.t[1] + d * Math.sin(v.b), v.t[2] + d * Math.cos(a) * Math.cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(Math.abs(q.x) < 0.96 && Math.abs(q.y) < 0.96, `${a}: ${q.x}, ${q.y}`); }
  }
});
test('el paquete de tallas está completo y tiene huesos válidos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/muralla.bin.gz', import.meta.url))), piezas = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const vivos = ['u_lancero', 'u_ibero', 'u_peon', 'u_banco', 'u_banco2', 'u_oficial', 'u_cuerno', 'u_tira', 'u_adobero', 'u_cantero', 'u_honda', 'u_cocina', 'u_afila', 'u_dados', 'u_cornaca', 'u_porta', 'u_elefante', 'burro', 'perro', 'aguador', 'porteador', 'mercader', 'escriba', 'vendedor', 'p_cantaro', 'p_obrero', 'p_viejo', 'p_senora', 'p_palio'];
  for (const n of [...vivos, 'u_roca', 'u_roca2', 'u_palmito', 'u_esparto', 'paloma', 'cipres', 'olivo', 'mata']) { const l = piezas.get(n); assert.ok(l?.length > 1, n); if (vivos.includes(n)) assert.ok(l[0].userData.joints && l[0].attributes.skinIndex, n + ' sin huesos'); const huesos = n === 'u_elefante' ? l[0].userData.joints.huesos.length : 11;
    l.forEach((g, i) => { const v = g.attributes.position.count; if (i) assert.ok(g.index.count < l[i - 1].index.count, n); assert.ok(g.index.array.every((k) => k < v), n); if (g.attributes.skinIndex) assert.ok(g.attributes.skinIndex.array.every((k) => k < huesos), n); }); }
  assert.equal(piezas.get('u_elefante')[0].userData.joints.huesos.length, 18);
});
test('cada sonido es finito, no satura y cierra el bucle sin chasquido', () => {
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = Math.max(pico, Math.abs(d[i])); s += d[i] ** 2; if (i) salto = Math.max(salto, Math.abs(d[i] - d[i - 1])); }
    const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.012, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(Math.abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); const v = ritmo[c.id]; if (v) { assert.ok(c.compas, c.id); assert.ok(Math.abs(d.length / sr - Math.round(d.length / sr / v) * v) < 0.002, c.id + ': no encaja con el gesto'); } }
});
test('la ficha separa lo documentado de lo imaginado', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.interpretado.some((t) => /puerta.*inventada/.test(t)) && ficha.imaginado.some((t) => /elefante/.test(t))); assert.equal(catalogo.find((d) => d.id === 'muralla').nombre, 'Muralla púnica');
});
