import { catalogo } from '../src/diorama/catalogo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { AGUA, MUELLE, barcos, varados, bote, contorno, dentro, suelo, piso, macizo, salas, vistas, ficha, casas, cobertizo, grua as G, suelta, estorbos, rutas, desvios, lazos, mirones, puestos, asientos, tripulacion, enMundo, enBarco, enEmbarcadero, pasarela, distancia, rumbo, orilla, muelle, respecto } from '../src/diorama/puerto-datos.js';
import { sonidos, ENSAYO, BOGA, PALADA, AZUELA, MAZA, SIERRA, REZO } from '../src/diorama/puerto-sonido.js';
import { forma, formas, flotacion, flotaBote } from '../src/diorama/puerto-barcos.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, hypot, ceil, max, min, sin, cos, PI } = Math, ritmo = { remos: BOGA, barca: PALADA, grúa: G.ciclo, azuela: AZUELA, plomero: MAZA, sierra: SIERRA, rezo: REZO };
const cierra = (p) => [...p, p[0]], recorridos = [...Object.entries(rutas).flatMap(([n, r]) => (desvios[n] || [0]).map((d) => [`${n} ${d}`, r.map(([x, z]) => [x + d, z])])), ...Object.entries(lazos).map(([n, l]) => [n, cierra(l.p)])];
const quietos = [...mirones.map(([k, x, z]) => [k, x, z]), ...Object.entries(puestos).map(([k, [x, z]]) => [k, x, z]), ...asientos.map(([k, x, z]) => [k, x, z]), ...tripulacion.map(([n, k, u, v]) => [`${k} de ${n}`, ...enMundo(barcos[n], u, v)])];
const seco = (x, z) => piso(x, z) > AGUA + 0.1, enPasarela = (x, z) => abs(x - pasarela.x) < pasarela.w / 2 && z > pasarela.z0 && z < pasarela.z2 + 0.01;
test('los barcos respetan las medidas de los pecios', () => {
  assert.ok(barcos.guerra.L > 30 && barcos.guerra.L <= 35 && barcos.guerra.B === 4.8); assert.equal(barcos.mazarron.L, 8.2); assert.equal(barcos.mazarron.B, 2.2);
});
test('los barcos flotan sin tocarse, sin montar en tierra y sin salirse', () => {
  const l = Object.entries(barcos), borde = (b, m = 0) => Array.from({ length: 121 }, (_, i) => { const t = -1 + i / 60, w = (b.B / 2 + m) * max(0, 1 - abs(t) ** 2.6) ** 0.8; return [1, -1].map((s) => enMundo(b, (t * (b.L + 2 * m)) / 2, s * w)); }).flat();
  for (const [n, b] of l) for (const [x, z] of borde(b)) { assert.ok(dentro(x, z), n); assert.ok(x >= muelle.x0 ? z > 0.2 : z > orilla(x), `${n} toca tierra en ${x.toFixed(1)}, ${z.toFixed(1)}`); assert.ok(!enEmbarcadero(x, z), n + ' monta en el embarcadero'); for (const [o, c] of l) if (o !== n) assert.ok(!enBarco(c, x, z, 0.3), `${n} toca ${o}`); }
  for (const [x, , z] of rumbo(80)) { assert.ok(dentro(x, z) && !enEmbarcadero(x, z)); for (const [n, b] of l) assert.ok(!enBarco(b, x, z, 2.1), `el bote roza ${n} en ${x.toFixed(1)}, ${z.toFixed(1)}`); }
  // Los remos de la nave de guerra (4 m) no llegan a la playa ni al mercante
  for (let u = -9.6; u <= 8.4; u += 0.5) for (const s of [-1, 1]) { const [x, z] = enMundo(barcos.guerra, u, s * (barcos.guerra.B / 2 + 4)); assert.ok(dentro(x, z) && z > orilla(x) && !enBarco(barcos.mercante, x, z, 0.3)); }
  for (const [n, b] of Object.entries(varados)) assert.ok(suelo(b.x, b.z) > AGUA, n);
});
test('quien camina pisa tierra, tablas o cubierta y no atraviesa muros ni estorbos', () => {
  for (const [n, r] of recorridos) for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], m = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.12)); let y = null; for (let q = 0; q <= m; q++) { const x = a[0] + ((b[0] - a[0]) * q) / m, z = a[1] + ((b[1] - a[1]) * q) / m, h = piso(x, z), en = `${n} en ${x.toFixed(1)}, ${z.toFixed(1)}`;
    assert.ok(dentro(x, z), en); assert.ok(seco(x, z), en + ' pisa el agua'); assert.ok(z < 0.05 || x < muelle.x0 || enPasarela(x, z) || enEmbarcadero(x, z) || enBarco(barcos.mercante, x, z), en + ' anda sobre el agua'); if (y !== null) assert.ok(abs(h - y) < 0.35, `${en}: escalón de ${(h - y).toFixed(2)}`); y = h;
    const nave = x > -6.5 && x < 28.5 && z > -14.4 && z < -5.7, puerta = [-1, 11, 23].some((p) => abs(x - p) < 1.5); if (nave && z > -6.7) assert.ok(puerta, en + ' atraviesa la fachada'); if (!nave && !enBarco(barcos.mercante, x, z, 0.4)) assert.ok(macizo(x, z) < h + 0.5, en + ' choca'); for (const [u, v, e] of estorbos) assert.ok(hypot(x - u, z - v) > min(e, 0.6), `${en} pisa el estorbo ${u.toFixed(1)}, ${v.toFixed(1)}`); if (nave) for (const c of [-1, 11, 23]) for (const s of [-2.05, 2.05]) for (const w of [-12.2, -8.9]) assert.ok(hypot(x - c - s, z - w) > 0.6, en + ' da en un pilar'); } }
});
test('nadie que ande pisa a quien está parado y nadie flota ni comparte sitio', () => {
  for (const [n, r] of recorridos) for (const [k, x, z] of quietos) assert.ok(distancia(x, z, r) > 0.55, `${n} pisa a ${k} en ${x.toFixed(1)}, ${z.toFixed(1)}: ${distancia(x, z, r).toFixed(2)}`);
  quietos.forEach(([a, x, z], i) => { assert.ok(seco(x, z), `${a} en el agua`); for (const [b, u, v] of quietos.slice(i + 1)) assert.ok(hypot(x - u, z - v) > 0.55, `${a} y ${b}`); });
  for (const [n, k, u, v] of tripulacion) { const b = barcos[n]; assert.ok(enBarco(b, ...enMundo(b, u, v), -0.25), `${k} se sale de ${n}`); const q = respecto(b, ...enMundo(b, u, v)); assert.ok(abs(q[0] - u) < 1e-9 && abs(q[1] - v) < 1e-9); }
  for (const c of casas) { assert.ok(dentro(c.x - c.w / 2, c.z - c.d / 2) && dentro(c.x + c.w / 2, c.z + c.d / 2)); for (const [k, x, z] of quietos) assert.ok(abs(x - c.x) > c.w / 2 + 0.3 || abs(z - c.z) > c.d / 2 + 0.3, k + ' dentro de una casa'); } assert.ok(dentro(cobertizo.x + cobertizo.w / 2, cobertizo.z));
});
test('los cargadores de un lazo no se alcanzan y la grúa llega a la bodega', () => {
  for (const [n, { p, n: k }] of Object.entries(lazos)) { const l = cierra(p); let s = 0; for (let i = 1; i < l.length; i++) s += hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); assert.ok(s / k > 1.4, `${n}: ${(s / k).toFixed(2)} m entre uno y otro`); }
  const [u, v] = respecto(barcos.mercante, G.x, G.z + G.pluma); assert.ok(u > -3.4 && u < 4.7 && abs(v) < 0.85, 'la red baja por la escotilla'); assert.ok(suelta[1] < -1 && suelta[0] > muelle.x0, 'la red se posa en el cantil'); const [m, w] = respecto(barcos.mercante, G.x, G.z); assert.ok(hypot(m - 3.4, w) > G.pluma + 0.6, 'la pluma pasa por delante del palo');
});
test('ninguna vista nace dentro de un muro', () => {
  for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) { const e = Object.fromEntries(Object.entries(salas).map(([n, s]) => [n, v.t.every((c, i) => c > s.min[i] - 0.6 && c < s.max[i] + 0.6) ? 1 : 0])), x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b), s = dentro(x, z) ? macizo(x, z, e) : -6; assert.ok(y > s + 0.3, `${k}: ${y.toFixed(1)} bajo ${s.toFixed(1)}`); }
  assert.ok(macizo(-1, -10, {}) > MUELLE + 4.5 && macizo(-1, -10, { a: 1 }) < MUELLE + 2.6);
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical, palos incluidos', () => {
  const m = barcos.mercante, [px, pz] = enMundo(m, 3.4, 0), puntos = [...contorno.flatMap(([x, z]) => [[x, -4, z], [x, 14.5, z]]), [px, AGUA + 13.6, pz]];
  for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) {
    const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 40 && d + 54 < 900, `${d}`);
    cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(abs(q.x) < 0.96 && abs(q.y) < 0.96, `${a}: ${q.x}, ${q.y}`); }
  }
});
test('el paquete de tallas está completo y tiene huesos válidos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/puerto.bin.gz', import.meta.url))), piezas = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const vivos = ['n_marinero', 'n_remero', 'n_timon', 'n_cargador', 'n_vuelve', 'n_azuela', 'n_brea', 'n_redero', 'n_costura', 'n_sierraA', 'n_sierraB', 'n_patron', 'n_lingote', 'n_ofrenda', 'u_banco2', 'u_tira', 'u_oficial', 'u_lancero', 'u_ibero', 'u_cantero', 'u_cocina', 'burro', 'perro', 'mercader', 'escriba', 'vendedor', 'p_cantaro', 'p_obrero', 'p_viejo', 'p_senora', 'p_palio'];
  for (const n of [...vivos, 'gaviota', 'u_roca', 'u_roca2', 'u_palmito', 'u_esparto', 'cipres', 'olivo', 'mata']) { const l = piezas.get(n); assert.ok(l?.length > 1, n); if (vivos.includes(n)) assert.ok(l[0].userData.joints && l[0].attributes.skinIndex, n + ' sin huesos');
    l.forEach((g, i) => { const v = g.attributes.position.count; if (i) assert.ok(g.index.count < l[i - 1].index.count, n); assert.ok(g.index.array.every((k) => k < v), n); if (g.attributes.skinIndex) assert.ok(g.attributes.skinIndex.array.every((k) => k < 11), n); }); }
});
test('cada sonido es finito, no satura y cierra el bucle sin chasquido', () => {
  assert.ok(abs(ENSAYO / BOGA - 10) < 1e-9); for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); }
    const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.012, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); const v = ritmo[c.id]; assert.equal(!!c.compas, !!v, c.id); if (v) assert.ok(abs(d.length / sr - Math.round(d.length / sr / v) * v) < 0.002, c.id + ': no encaja con el gesto'); }
});
test('la ficha separa lo documentado de lo imaginado', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.interpretado.some((t) => /no sigue ninguna planta excavada/.test(t)) && ficha.imaginado.some((t) => /grúa/.test(t))); assert.equal(catalogo.find((d) => d.id === 'puerto').nombre, 'Puerto púnico'); assert.ok(bote.v > 0);
});
test('el hueco del agua sigue la línea de flotación de cada casco', () => {
  const cascos = [...Object.entries(barcos).map(([n, b]) => [n, forma({ L: b.L, B: n === 'guerra' ? b.B - 0.9 : b.B, ...formas[n] }), flotacion(n)]), ['bote', forma({ L: bote.L, B: bote.B, borda: 0.52, q: 0.32, sube: 0.5, llena: 2.5, fina: 0.8 }), flotaBote(bote.L, bote.B)]];
  for (const [n, F, [l, a, p]] of cascos) for (let i = 0; i <= 60; i++) { const t = (i / 60) * (1 - 0.09 / l), d = a * (1 - t ** p) ** 0.95 - F.ancho(t * l, 0); assert.ok(abs(d) < 0.07, `${n} en ${t.toFixed(2)}: ${d.toFixed(3)}`); }
});
