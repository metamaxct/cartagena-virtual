import { catalogo } from '../src/diorama/catalogo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/puertas-datos.js';
import { ficha } from '../src/diorama/puertas-ficha.js';
import { sonidos, TRANCO, CALAFATE, PALADA, VALS } from '../src/diorama/puertas-sonido.js';
import { PALETAS } from '../src/diorama/puertas-escena.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { puerta: P, muro, dentro, enAgua, enDarsena, piso, macizo, distancia, estorbos, mirones, puestos, asientos, rutas, rondas, lazo, via, aPie, enVia, flota, falucho, enMundo, enBarco, remando, rumbo, vistas, salas, libre, grua, suelta, aro, guardiaDentro, guardia, contorno, edificios, casas, quiosco, huella, PASO } = D;
const { abs, hypot, ceil, max, min, sin, cos, PI, round } = Math, ritmo = { carro: TRANCO, 'grúa': grua.ciclo, calafate: CALAFATE, barca: PALADA, 'acordeón': VALS };
const pasos = (r, fn, e = 0.12) => { for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], m = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / e)); for (let q = 0; q <= m; q++) fn(a[0] + ((b[0] - a[0]) * q) / m, a[1] + ((b[1] - a[1]) * q) / m); } };
const cerrada = [...via, via[0]], parados = [...mirones.map(([k, x, z]) => [k, x, z]), ...Object.entries(puestos).map(([k, [x, z]]) => [k, x, z]), ...asientos.map(([k, x, z]) => [k, x, z])];
const largo = (r) => { let l = [0]; for (let i = 1; i < r.length; i++) l.push(l[i - 1] + hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); return l; }, l = largo(cerrada), L = l.at(-1), en = (s) => { s = ((s % L) + L) % L; let i = 1; while (l[i] < s) i++; const t = (s - l[i - 1]) / (l[i] - l[i - 1] || 1), a = cerrada[i - 1], b = cerrada[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
const alLado = (s, d) => { const a = en(s - 0.35), b = en(s + 0.35), p = en(s), g = Math.atan2(b[0] - a[0], b[1] - a[1]); return [p[0] + cos(g) * d, p[1] - sin(g) * d]; };

test('la puerta guarda las proporciones de la fotografía', () => {
  const r = (a, b) => a / b; // píxeles medidos en la foto: ancho 610-640, arco 150 × 240, cornisa 320, ático 450
  assert.ok(abs(r(P.luz, P.w) - 150 / 625) < 0.03, 'luz'); const clave = P.arranque + P.luz / 2; assert.ok(abs(r(clave, P.luz) - 240 / 150) < 0.16, 'altura del arco'); assert.ok(abs(r(P.cornisa, P.w) - 320 / 625) < 0.06, 'cornisa'); assert.ok(abs(r(P.alto, P.w) - 450 / 625) < 0.06, 'ático');
  assert.equal(P.pilastras.length, 4); P.pilastras.forEach((x, i) => assert.ok(abs(x + P.pilastras[3 - i]) < 1e-9, 'simetría')); assert.ok(P.torre.cima > P.alto && P.alto > muro.pretil && muro.pretil > muro.adarve);
});
test('el carro y quien va por la vía pasan holgados por los arcos', () => {
  const medio = P.luz / 2; pasos(cerrada, (x, z) => { assert.ok(dentro(x, z) && !enAgua(x, z)); if (z < muro.frente + 0.3 && z > muro.dorso - 0.3) { const h = medio - abs(abs(x) - P.eje); assert.ok(h > 1.05, `rueda contra la jamba en ${x.toFixed(2)}, ${z.toFixed(2)}`); for (const [k, , d] of aPie) assert.ok(h - abs(d) > 0.4, k); } });
  // La rueda más ancha ocupa 0,97 m a cada lado del eje
  for (const [x, z, r] of estorbos) assert.ok(distancia(x, z, cerrada) > r + 0.95, `el carro roza ${x.toFixed(1)}, ${z.toFixed(1)}`); for (const [k, x, z] of parados) assert.ok(distancia(x, z, cerrada) > 1.4, `el carro atropella a ${k}`);
});
test('todos los de la vía van al mismo paso y nadie se alcanza ni se cruza', () => {
  const van = [...aPie.map(([k, f, d]) => [k, f, d, 0.35, 0.35]), ...enVia.map(([k, f]) => [k, f, 0, k === 'carro' ? 1.5 : 0.9, k === 'carro' ? 4 : 1.1])];
  for (let t = 0; t < 1; t += 0.02) for (let i = 0; i < van.length; i++) for (let j = i + 1; j < van.length; j++) { const [a, f, d, ra, da] = van[i], [b, g, e, rb, db] = van[j], p = alLado((f + t) * L, d), q = alLado((g + t) * L, e), D0 = hypot(p[0] - q[0], p[1] - q[1]); let hueco = ((g - f) * L + 2 * L) % L; hueco = min(hueco, L - hueco); assert.ok(hueco > max(da + rb, db + ra) || (abs(f - g) < 1e-9 && D0 > 0.6), `${a} y ${b}: ${hueco.toFixed(1)}`); assert.ok(D0 > 0.6, `${a} y ${b} a ${D0.toFixed(2)} m`); }
});
test('quien pasea no choca, no pisa a nadie y no se cruza con el carro', () => {
  for (const [n, r] of [...Object.entries(rutas), ['aro', Array.from({ length: 49 }, (_, i) => [aro.x + aro.rx * sin((i * PI) / 24), aro.z + aro.rz * cos((i * PI) / 24)])]]) {
    pasos(r, (x, z) => { const e = `${n} en ${x.toFixed(1)}, ${z.toFixed(1)}`; assert.ok(dentro(x, z) && !enAgua(x, z), e); assert.ok(macizo(x, z) < 0.6, e + ' choca'); assert.ok(distancia(x, z, cerrada) > 1.35, e + ' cruza la vía'); for (const [u, v, k] of estorbos) assert.ok(hypot(x - u, z - v) > k * 0.85 + 0.1, `${e} pisa ${u.toFixed(1)}, ${v.toFixed(1)}`); });
    for (const [k, x, z] of parados) assert.ok(distancia(x, z, r) > 0.6, `${n} pisa a ${k} en ${x}, ${z}`); assert.ok(distancia(...lazo.p[0], r) > 1 || n !== 'este', n);
  }
  parados.forEach(([a, x, z], i) => { if (!['quiosquero', 'tendero', 'calafate'].includes(a)) assert.ok(macizo(x, z) < max(0.7, piso(x, z) + 0.7), `${a} dentro de algo en ${x}, ${z}`); for (const [b, u, v] of parados.slice(i + 1)) assert.ok(hypot(x - u, z - v) > 0.55, `${a} y ${b}`); });
  for (const r of rondas) for (const [x, z] of r) assert.ok(z < D.frente(x) - 1 && z > muro.dorso + 0.6); for (const [k, x, z] of guardiaDentro) assert.ok(huella(guardia, x, z, -0.4), k);
});
test('los cargadores suben por la plancha sin saltos y sin pisar a nadie', () => {
  const r = [...lazo.p, lazo.p[0]]; let y = null, alto = 0; pasos(r, (x, z) => { const h = piso(x, z); if (y !== null) assert.ok(abs(h - y) < 0.32, `salto de ${(h - y).toFixed(2)} en ${x.toFixed(1)}, ${z.toFixed(1)}`); y = h; alto = max(alto, h); assert.ok(h > -0.01, 'al agua'); }, 0.1); assert.ok(alto > 0.5); for (const [k, x, z] of parados) assert.ok(distancia(x, z, r) > 0.6, `el cargador pisa a ${k}`); for (const q of Object.keys(rutas)) pasos(rutas[q], (x, z) => assert.ok(distancia(x, z, r) > 0.7, `${q} cruza a los cargadores en ${x.toFixed(1)}, ${z.toFixed(1)}`));
});
test('la pluma llega de la escotilla al muelle', () => { assert.ok(enBarco(falucho, grua.x, grua.z + grua.pluma) && abs(respecto(grua.x, grua.z + grua.pluma)[0] + 0.95) < 1); assert.ok(!enAgua(...suelta) && macizo(...suelta) < 0.1); });
const respecto = (x, z) => D.respecto(falucho, x, z);
test('los barcos flotan sin tocarse y la barca de remos tiene el agua libre', () => {
  const todos = [falucho, ...flota], borde = (b, m = 0) => { const o = []; for (let i = 0; i <= 40; i++) { const u = (i / 40 - 0.5) * b.L; for (const s of [-1, 1]) o.push(enMundo(b, u, s * (b.B / 2 + m) * max(0, 1 - abs((2 * u) / b.L) ** 2.6) ** 0.8)); } return o; };
  todos.forEach((b, i) => { for (const [x, z] of borde(b)) { assert.ok(dentro(x, z), `barco ${i} fuera`); const enGrada = enDarsena(x, z) && min(x - D.darsena.x0, z - D.darsena.z0) < D.darsena.n * D.darsena.peldano; assert.ok(enAgua(x, z) && !enGrada, `barco ${i} encallado en ${x.toFixed(1)}, ${z.toFixed(1)}`); todos.forEach((c, j) => { if (i !== j) assert.ok(!enBarco(c, x, z, 0.1), `barcos ${i} y ${j}`); }); } });
  for (const [x, z] of rumbo(240)) { assert.ok(dentro(x, z) && enAgua(x, z)); assert.ok(z + 2.5 < 28 && z - 2.5 > D.CANTIL, 'palas'); for (const [i, b] of todos.entries()) for (const [u, v] of borde(b)) assert.ok(hypot(x - u, z - v) > 2.7, `la barca roza el barco ${i}`); } assert.ok(remando.v < 1.5);
});
test('los edificios caben, no se pisan y dejan libre la puerta', () => {
  const e = [...Object.entries(edificios), ['quiosco', { x0: quiosco.x - 2.6, x1: quiosco.x + 2.6, z0: quiosco.z - 2.6, z1: quiosco.z + 2.6 }], ...casas.map((c, i) => ['casa ' + i, c])]; e.forEach(([n, a], i) => { for (const x of [a.x0, a.x1]) for (const z of [a.z0, a.z1]) assert.ok(abs(x) <= 44 && z >= -30 && z < 13, n); if (!n.startsWith('casa')) assert.ok(a.x1 < -P.w / 2 - 0.6 || a.x0 > P.w / 2 + 0.6, n + ' tapa la puerta'); for (const [m, b] of e.slice(i + 1)) assert.ok(a.x1 <= b.x0 + 1e-9 || b.x1 <= a.x0 + 1e-9 || a.z1 <= b.z0 + 1e-9 || b.z1 <= a.z0 + 1e-9, `${n} y ${m}`); });
});
test('ninguna vista nace dentro de un muro y cada sala se abre desde la suya', () => {
  for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) { const e = Object.fromEntries(Object.entries(salas).map(([n, s]) => [n, v.t.every((c, i) => c > s.min[i] - 0.6 && c < s.max[i] + 0.6)])), x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b), s = dentro(x, z) ? macizo(x, z, e) : -5; assert.ok(y > s + 0.3, `${k}: ${y.toFixed(1)} bajo ${s.toFixed(1)}`); }
  for (const n of Object.keys(salas)) assert.ok(vistas[n].t.every((c, i) => c > salas[n].min[i] - 0.6 && c < salas[n].max[i] + 0.6), n + ' no se abre'); assert.ok(libre(0, 4) && !libre(-26, 10) && !libre(-21, -2) && !libre(...grua.torno));
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = contorno.flatMap(([x, z]) => [[x, -5, z], [x, 17, z]]);
  for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 40 && d + 58 < 900, `${d}`); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(abs(q.x) < 0.96 && abs(q.y) < 0.96, `${a}: ${q.x}, ${q.y}`); } }
});
test('las tallas están completas, con huesos válidos, y toda figura en grupo tiene su paleta', () => {
  const abre = (n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); }, propias = abre('puertas'), comunes = abre('palacio-figuras');
  const vivos = ['q_soldado', 'q_cargador', 'q_torno', 'q_capataz', 'q_calafate', 'q_redero', 'q_senora_teje', 'q_senora_pescado', 'q_remero', 'q_marinero', 'q_cana', 'q_carretero', 'q_tendero', 'q_senora_bote', 'burro', 'perro'];
  for (const n of [...vivos, 'paloma', 'q_escudo']) { const m = propias.get(n); assert.ok(m?.length > 1, n); if (vivos.includes(n)) assert.ok(m[0].userData.joints && m[0].attributes.skinIndex, n + ' sin huesos'); m.forEach((g, i) => { const v = g.attributes.position.count; if (i) assert.ok(g.index.count < m[i - 1].index.count, n); assert.ok(g.index.array.every((k) => k < v), n); if (g.attributes.skinIndex) assert.ok(g.attributes.skinIndex.array.every((k) => k < 11), n); }); }
  for (const k of new Set([...mirones, ...aPie, ...asientos, ...guardiaDentro].map(([n]) => n))) { assert.ok(PALETAS[k]?.length, k + ' sin paleta'); assert.ok(propias.has(k) || comunes.has(k), k + ' sin talla'); } const s = readFileSync(new URL('../src/diorama/puertas-escena.js', import.meta.url), 'utf8'); for (const [, k] of s.matchAll(/'([vq]_\w+)'/g)) assert.ok(propias.has(k) || comunes.has(k), k);
});
test('cada sonido es finito, no satura y cierra el bucle sin chasquido', () => {
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); }
    const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.012, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); const v = ritmo[c.id]; assert.equal(!!c.compas, !!v, c.id); if (v) assert.ok(abs(d.length / sr - round(d.length / sr / v) * v) < 0.002, c.id + ': no encaja con el gesto'); }
  const pos = { carro: [1, 2, 3], barca: [4, 5, 6] }, x = sonidos(pos); assert.equal(x.find((c) => c.id === 'carro').pos, pos.carro); assert.equal(x.find((c) => c.id === 'barca').pos, pos.barca); assert.ok(PASO * TRANCO > 1 && PASO * TRANCO < 2, 'tranco de mula');
});
test('la ficha separa lo documentado de lo imaginado', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.interpretado.some((t) => /1900, en 1904/.test(t)) && ficha.imaginado.some((t) => /escudo/.test(t)) && ficha.imaginado.some((t) => /no inventar un texto/.test(t))); assert.equal(catalogo.find((d) => d.id === 'puertas').nombre, 'Puertas del Muelle');
});
