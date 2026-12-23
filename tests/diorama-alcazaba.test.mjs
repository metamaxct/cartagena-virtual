import { catalogo } from '../src/diorama/catalogo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { medidas as M, recinto, torres, puerta, fuera, contorno, dentro, suelo, macizo, borde, distancia, caja, aljibe, huella, salas, vistas, estorbos, rampa, rutas, desvios, mirones, guardias, corros, rondas, lados, libre, obra, tajo, pabellon } from '../src/diorama/alcazaba-datos.js';
import { ficha } from '../src/diorama/alcazaba-ficha.js';
import { sonidos, PISON, YUNQUE, FLECHA, MAZO, SOGA, PULSO, COPLA } from '../src/diorama/alcazaba-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, ceil, max, sin, cos, PI, round } = Math, ritmo = { pisones: PISON, fragua: YUNQUE, arcos: FLECHA, 'laúd': COPLA, aljibe: SOGA, 'mazo del esparto': MAZO };
const recorridos = Object.entries(rutas).flatMap(([n, r]) => (desvios[n] || [0]).map((d) => [`${n} ${d}`, r.map(([x, z]) => [x + d, z])]));
const quietos = [...mirones.map(([k, x, z]) => [k, x, z]), ...guardias.map(([x, z]) => ['guardia', x, z])], pasos = (r, fn) => { for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], m = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.12)); for (let q = 0; q <= m; q++) fn(a[0] + ((b[0] - a[0]) * q) / m, a[1] + ((b[1] - a[1]) * q) / m, i > 1 || q > 0); } };
test('el recinto tiene siete torres y una puerta en recodo, y cabe en la peana', () => {
  assert.equal(recinto.length, 7); assert.equal(Object.keys(torres).length, 7); assert.equal(M.hilada, 0.8); assert.ok(M.terraza > M.almena && M.ronda > M.explanada);
  for (const t of Object.values(torres)) for (const s of [-1, 1]) for (const q of [-1, 1]) assert.ok(dentro(...fuera(t, (s * t.w) / 2, (q * t.d) / 2)));
  // Recodo de 90°: se entra de costado y se sale hacia dentro
  const n = rampa.findIndex(([, , y], i) => i > 3 && y === puerta.piso), [a, b, c] = [rampa[n], rampa[n + 1], rampa[n + 2]], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; assert.ok(abs(u[0] * v[0] + u[1] * v[1]) < 0.05 * hypot(...u) * hypot(...v), 'la puerta gira en ángulo recto');
});
test('la rampa se puede subir con una recua', () => { for (let i = 1; i < rampa.length; i++) { const [a, b] = [rampa[i - 1], rampa[i]], p = abs(b[2] - a[2]) / hypot(b[0] - a[0], b[1] - a[1]); assert.ok(p < 0.28, `tramo ${i}: ${(p * 100).toFixed(0)} %`); } });
test('quien camina no sale de la maqueta, no choca y no tropieza', () => {
  for (const [n, r] of recorridos) { let y = null; pasos(r, (x, z) => { const h = suelo(x, z), en = `${n} en ${x.toFixed(1)}, ${z.toFixed(1)}`; assert.ok(dentro(x, z), en); if (y !== null) assert.ok(abs(h - y) < 0.3, `${en}: escalón de ${(h - y).toFixed(2)}`); y = h; const enPaso = distancia(x, z, rampa.map(([p, q]) => [p, q])) < 1; if (!enPaso) assert.ok(macizo(x, z) < h + 0.6, en + ' choca'); if (n[0] !== 'c') for (const [u, v, e] of estorbos) assert.ok(hypot(x - u, z - v) > e * 0.85, `${en} pisa el estorbo ${u.toFixed(1)}, ${v.toFixed(1)}`); }); }
});
test('los paseantes no cruzan los vientos del pabellón', () => { for (const [n, r] of recorridos) assert.ok(distancia(pabellon[0], pabellon[1], r) > 3.4, n); });
test('nadie que ande pisa a quien está parado', () => {
  for (const [n, r] of recorridos) { for (const [k, x, z] of quietos) assert.ok(distancia(x, z, r) > 0.55, `${n} pisa a ${k} en ${x.toFixed(1)}, ${z.toFixed(1)}`); for (const [x, z] of corros) assert.ok(distancia(x, z, r) > 1.1, `${n} atraviesa el corro ${x}, ${z}`); }
  quietos.forEach(([a, x, z], i) => { assert.ok(dentro(x, z) && macizo(x, z) < suelo(x, z) + 0.6, a); for (const [b, u, v] of quietos.slice(i + 1)) assert.ok(hypot(x - u, z - v) > 0.55, `${a} y ${b}`); });
});
test('los edificios están dentro de los muros y no se pisan', () => {
  const l = Object.entries(caja); for (const [n, c] of l) { for (const x of [c.x0, c.x1]) for (const z of [c.z0, c.z1]) assert.ok(borde(x, z) < -M.grueso, `${n} toca el muro`); for (const [o, d] of l) if (o !== n) assert.ok(c.x1 < d.x0 || d.x1 < c.x0 || c.z1 < d.z0 || d.z1 < c.z0, `${n} y ${o}`); }
  assert.ok(aljibe.fondo < aljibe.agua && aljibe.agua < aljibe.arranque && aljibe.arranque < aljibe.tapa); assert.ok(huella(caja.aljibe, ...aljibe.brocal)); const casa = caja.residencia, m2 = (casa.x1 - casa.x0) * (casa.z1 - casa.z0); assert.ok(m2 > 117 && m2 < 160, `${m2} m²: fuera del orden de Siyasa`);
});
test('los centinelas no se salen de su lado y la obra crece por escalones', () => {
  for (const [n, a, b] of rondas) assert.ok(Math.max(abs(a), abs(b)) < lados[n].L / 2, `lado ${n}`); for (let i = 1; i < obra.escalones.length; i++) { assert.ok(obra.escalones[i][0] === obra.escalones[i - 1][1]); assert.ok(obra.escalones[i][2] <= obra.escalones[i - 1][2]); } for (const s of [0, obra.largo]) assert.ok(dentro(...tajo(s)));
});
test('ninguna vista nace dentro de un muro y cada sala se abre desde la suya', () => {
  for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) { const e = Object.fromEntries(Object.entries(salas).map(([n, s]) => [n, v.t.every((c, i) => c > s.min[i] - 0.6 && c < s.max[i] + 0.6) ? 1 : 0])), x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b), s = dentro(x, z) ? macizo(x, z, e) : -5; assert.ok(y > s + 0.3, `${k}: ${y.toFixed(1)} bajo ${s.toFixed(1)}`); }
  for (const n of Object.keys(salas)) { const v = vistas[n === 'puerta' ? 'puerta' : n], s = salas[n]; assert.ok(v && v.t.every((c, i) => c > s.min[i] - 0.6 && c < s.max[i] + 0.6), n + ' no se abre'); } assert.ok(!libre(torres.norte.x, torres.norte.z) && libre(-15, -7));
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = [...contorno.flatMap(([x, z]) => [[x, -4, z], [x, 13, z]]), [torres.linterna.x, 22, torres.linterna.z]];
  for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) {
    const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 40 && d + 58 < 900, `${d}`);
    cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(abs(q.x) < 0.96 && abs(q.y) < 0.96, `${a}: ${q.x}, ${q.y}`); }
  }
});
test('el paquete de tallas está completo y tiene huesos válidos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/alcazaba.bin.gz', import.meta.url))), piezas = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const vivos = ['a_hombre', 'a_viejo', 'a_senora', 'a_cantaro', 'a_guardia', 'a_peon', 'a_banco', 'a_trenza', 'a_alcaide', 'a_escriba', 'a_tiro', 'a_pison', 'a_capazo', 'a_batidera', 'a_maestro', 'a_cuerda', 'a_herrero', 'a_pala', 'a_maja', 'a_laud', 'a_vigia', 'a_teje', 'a_arriero', 'burro', 'perro'];
  for (const n of [...vivos, 'paloma', 'u_roca', 'u_roca2', 'u_palmito', 'u_esparto', 'cipres', 'olivo', 'mata']) { const l = piezas.get(n); assert.ok(l?.length > 1, n); if (vivos.includes(n)) assert.ok(l[0].userData.joints && l[0].attributes.skinIndex, n + ' sin huesos');
    l.forEach((g, i) => { const v = g.attributes.position.count; if (i) assert.ok(g.index.count < l[i - 1].index.count, n); assert.ok(g.index.array.every((k) => k < v), n); if (g.attributes.skinIndex) assert.ok(g.attributes.skinIndex.array.every((k) => k < 11), n); }); }
});
test('cada sonido es finito, no satura y cierra el bucle sin chasquido', () => {
  assert.ok(abs(COPLA / PULSO - round(COPLA / PULSO)) < 1e-9); for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); }
    const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.012, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); const v = ritmo[c.id]; assert.equal(!!c.compas, !!v, c.id); if (v) assert.ok(abs(d.length / sr - round(d.length / sr / v) * v) < 0.002, c.id + ': no encaja con el gesto'); }
});
test('la ficha separa lo documentado de lo imaginado', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.imaginado.some((t) => /No se conoce el interior/.test(t)) && ficha.imaginado.some((t) => /no inventar textos/.test(t))); assert.equal(catalogo.find((d) => d.id === 'alcazaba').nombre, 'Alcazaba');
});
