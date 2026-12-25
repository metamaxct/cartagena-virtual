import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/encuentro-datos.js';
const { ENSERES } = D;
import { ficha } from '../src/diorama/encuentro-ficha.js';
import { sonidos, pulsos, respira } from '../src/diorama/encuentro-sonido.js';
import { PALETAS, COMPAS, PASO } from '../src/diorama/encuentro-escena.js';
import { PEANA } from '../src/diorama/encuentro-tronos.js';
import { CRUZ, CORONA, enCabeza, PALMA, CABEZA_DOLOROSA, CABEZA_JUAN, OJOS_DOLOROSA, OJOS_JUAN } from '../src/diorama/imagenes-datos.js';
import { FLORES, talla, brazoFlor } from '../src/diorama/flores.js';
import { dice } from '../src/diorama/obra.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { tronos, enTrono, portan, banda, cabos, falta, andando, AVANCE, PASO_T, SAETA, CICLO, edificios, macizos, estorbos, fijos, enPoligono, distancia, vistas, macizo, contorno, trono, gentio, libre, tercio, salida, lado } = D;
const { abs, hypot, sin, cos, PI, round, max, min } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const cuerpo = (n, s) => { const o = []; for (let u = -1.6; u <= 1.61; u += 0.4) for (let v = -4.8; v <= 4.81; v += 0.4) o.push(enTrono(n, s, u, v)); return o; };
const gente = (n, s) => [...portan, ...(n === 'nazareno' ? banda.map((b) => [b.x, b.z]) : []), ...cabos.filter((c) => c[0] === n).map((c) => [c[1], c[2]])].map(([x, z]) => enTrono(n, s, x, z));

test('los tronos avanzan sin saltos, frenan suaves y se paran', () => {
  let a = falta(0); assert.equal(a, AVANCE.largo); for (let t = 0; t < 60; t += 0.05) { const b = falta(t); assert.ok(b <= a + 1e-9 && a - b < 0.02, `salto en ${t}`); a = b; } assert.ok(abs(falta(AVANCE.ini + AVANCE.dura)) < 1e-9 && falta(400) === 0);
  assert.equal(andando(0), 0); assert.equal(andando(60), 0); assert.ok(andando(12) > 0.95); assert.ok(abs(PASO * 4.4 - (2 * PI) / PASO_T) < 1e-9 && abs(COMPAS - (2 * PI) / PASO_T) < 1e-9, 'todos llevan el mismo compás');
});
test('nadie del cortejo atraviesa casas, jardines, farolas ni otro trono', () => {
  for (let s = 0; s <= AVANCE.largo + 0.01; s += 0.45) for (const n of Object.keys(tronos)) {
    for (const [x, z] of [...cuerpo(n, s), ...gente(n, s)]) { const e = `${n} en ${x.toFixed(1)}, ${z.toFixed(1)} (${s.toFixed(1)})`; assert.ok(!edificios.some((p) => enPoligono(x, z, p)), e + ' casa'); assert.ok(!macizos.some((p) => enPoligono(x, z, p)), e + ' jardín'); for (const [a, b, r] of estorbos) assert.ok(hypot(a - x, b - z) > r * 0.8, e + ' estorbo'); for (const [a, b] of fijos) assert.ok(hypot(a - x, b - z) > 0.5, `${e} pisa a ${a.toFixed(1)}, ${b.toFixed(1)}`); }
    for (const m of Object.keys(tronos)) if (m > n) for (const [x, z] of [...cuerpo(n, s), ...gente(n, s)]) for (const [a, b] of gente(m, s)) assert.ok(hypot(a - x, b - z) > 0.4, `${n} y ${m}`);
  }
});
test('cada vara apoya en un hombro y los portapasos no se pisan', () => {
  assert.equal(portan.length, 50); portan.forEach(([x, z], i) => { const hombro = x > 0 ? x - 0.115 : x + 0.115, varas = [-1.06, -0.59, -0.12, 0.12, 0.59, 1.06, -(trono.w / 2 + 0.12), trono.w / 2 + 0.12]; assert.ok(varas.some((v) => abs(v - hombro) < 0.012), `hombro ${hombro.toFixed(3)}`); assert.ok(abs(z) < trono.vara / 2); for (const [u, v] of portan.slice(i + 1)) assert.ok(hypot(x - u, z - v) > 0.42); });
});
test('el público está en su sitio: ni dentro de nada, ni en el paso, ni encimado', () => {
  for (const [tope, junto] of [[2200, 1], [1450, 1.15], [760, 1.4]]) { const g = gentio(dice(2026), tope, junto); assert.ok(g.length > tope * 0.8 && g.length <= tope * 1.05, `${g.length}`); g.forEach(([x, z], i) => { const e = `${x.toFixed(1)}, ${z.toFixed(1)}`; assert.ok(!edificios.some((p) => enPoligono(x, z, p)) && !macizos.some((p) => enPoligono(x, z, p)), e); for (const [a, b] of fijos) assert.ok(hypot(a - x, b - z) > 0.6, e); for (const [a, b] of g.slice(i + 1)) assert.ok(hypot(x - a, z - b) > 0.45, e + ' encima de otro'); });
    for (let s = 0; s <= AVANCE.largo; s += 0.9) for (const n of Object.keys(tronos)) for (const [a, b] of gente(n, s)) for (const [x, z] of g) assert.ok(hypot(x - a, z - b) > 0.42, `${n} pisa al público en ${x.toFixed(1)}, ${z.toFixed(1)}`); }
});
test('el tercio cabe en la calle y nadie se toca', () => { assert.equal(tercio.hachotes.length, 20); fijos.forEach(([x, z], i) => { assert.ok(libre(x, z), `${x.toFixed(1)}, ${z.toFixed(1)}`); for (const [a, b] of fijos.slice(i + 1)) assert.ok(hypot(x - a, z - b) > 0.85, `${x.toFixed(1)}, ${z.toFixed(1)} con ${a.toFixed(1)}, ${b.toFixed(1)}`); }); for (const [d, f] of [[25.6, 1.3], [27.4, -1.3]]) { const [x, z] = lado(salida, d, f); assert.ok(libre(x, z), 'romano fuera'); } });
test('los paños bordados tienen su casilla en la lámina, sin pisarse, y abren el tercio cinco banderines', () => {
  assert.equal(tercio.banderines.length, 5); const L = Object.entries(ENSERES).filter(([, v]) => Array.isArray(v)); for (let i = 0; i < 5; i++) assert.ok(ENSERES['g' + i]);
  L.forEach(([k, [x, y, w, h]], i) => { assert.ok(x >= 0 && y >= 0 && x + w <= ENSERES.lado && y + h <= ENSERES.lado, k); for (const [q, [a, b, c, d]] of L.slice(i + 1)) assert.ok(x + w <= a || a + c <= x || y + h <= b || b + d <= y, k + ' pisa ' + q); });
  const py = lee('../scripts/escultura/enseres-marrajos.py'); for (const [k, v] of L) assert.ok(py.includes(`'${k}': (${v.join(', ')})`), k); for (const f of ['', '-ligera']) assert.ok(readFileSync(new URL(`../assets/dioramas/encuentro-enseres${f}.webp`, import.meta.url)).length > 100000, f);
});
test('la vara del estandarte y del sudario queda siempre detrás de la tela', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/encuentro.bin.gz', import.meta.url))), M = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), s = lee('../src/diorama/encuentro-escena.js'), fuera = +s.match(/2\.852, ([\d.]+)\)/)[1];
  const [, k, a1, a2] = lee('../src/diorama/talla-textura.js').match(/aCae\.y\*\(([\d.]+)\+([\d.]+)\*sin\([^+]*\+[^+]*\+([\d.]+)\*sin/).map(Number); assert.ok(k >= a1 + a2 - 1e-9, 'la onda va hacia atrás');
  for (const n of ['s_estandarte', 's_estandarteV']) for (const g of M.get(n)) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) if (abs(a[i]) < 0.04 && a[i + 1] > 1.7 && a[i + 1] < 2.8) assert.ok(a[i + 2] < fuera - 0.013, `${n}: ${a[i + 2]}`); }
  assert.ok(s.includes("Ef.pon('s_estandarte' + v") && s.includes("Ef.pon('s_banderin'"), 'quien lleva la vara no se balancea');
});
test('la cruz apoya en el hombro izquierdo y deja libre la cara', () => { const { p, f, d, arriba, abajo, brazo, cruce } = CRUZ, cara = [-0.02, 1.62, 0.09], dist = (o, u, L0, L1) => { const w = cara.map((v, i) => v - o[i]), t = max(L0, min(L1, w.reduce((s, v, i) => s + v * u[i], 0))); return hypot(...w.map((v, i) => v - u[i] * t)); }; assert.ok(abs(hypot(...f) - 1) < 0.01 && abs(hypot(...d) - 1) < 0.01 && abs(f.reduce((s, v, i) => s + v * d[i], 0)) < 0.01, 'brazos en ángulo recto'); assert.ok(p[0] > 0.1 && dist(p, f, -abajo, arriba) > 0.13 && dist(p.map((v, i) => v + f[i] * cruce), d, -brazo, brazo) > 0.13); assert.ok(PEANA > 3); });
test('la Dolorosa y San Juan traen cuerpo y cabeza con sus cuatro calidades, y cada atributo en su sitio', () => {
  for (const [n, C, O] of [['dolorosa', CABEZA_DOLOROSA, OJOS_DOLOROSA], ['sanjuan', CABEZA_JUAN, OJOS_JUAN]]) { const [M, F] = ['', '-fino'].map((s) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/tripo-${n}${s}.bin.gz`, import.meta.url))); return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); }), puntos = (k) => { const a = F.get(k)[0].attributes.position.array; return Array.from({ length: a.length / 3 }, (_, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]); };
    for (const k of ['i_' + n, `i_${n}cara`]) { const l = [F.get(k)[0], ...M.get(k)]; assert.equal(l.length, 4, k); l.forEach((g, i) => { const m = g.attributes.position.count; assert.ok(g.index.array.every((q) => q < m) && g.attributes.aUv.count === m, k); if (i) assert.ok(g.index.count < l[i - 1].index.count * 0.65, k); }); }
    for (const f of ['', '-ligera', '-cara', '-cara-ligera']) assert.ok(readFileSync(new URL(`../assets/dioramas/tripo-${n}${f}.webp`, import.meta.url)).length > 50000, n + f);
    const cara = puntos(`i_${n}cara`), cerca = (p) => min(...Array.from({ length: Math.ceil(cara.length / 5000) }, (_, i) => min(...cara.slice(i * 5000, i * 5000 + 5000).map((q) => hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]))))); for (const s of [-1, 1]) assert.ok(cerca([O[0] + s * O[3], O[1], O[2] + 0.02]) < 0.02, n + ': ojo ' + s);
    const ropa = puntos('i_' + n); if (n === 'sanjuan') { const puño = ropa.filter(([x, y, z]) => abs(y - PALMA[1]) < 0.05 && hypot(x - PALMA[0], z - PALMA[2]) < 0.09); for (const [i, s] of [[0, -1], [0, 1], [2, -1], [2, 1]]) assert.ok(puño.some((q) => (q[i] - PALMA[i]) * s > 0.015), 'la palma se sale del puño'); assert.ok(ropa.some(([x, y, z]) => x < -0.25 && y > 1.4 && z > 0.1), 'mano derecha a la altura del hombro'); }
    const alto = max(...Array.from({ length: Math.ceil(cara.length / 5000) }, (_, i) => max(...cara.slice(i * 5000, i * 5000 + 5000).map((q) => q[1])))); assert.ok(alto > 1.7 && alto < 1.8 && Math.min(...ropa.slice(0, 5000).map((q) => q[1])) > -0.01, n + ': altura ' + alto); void C; }
});
test('el Nazareno trae cuerpo y cabeza con sus cuatro calidades, y la cruz le queda entre las manos', () => {
  const abre = (n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); }, M = abre('tripo-nazareno'), F = abre('tripo-nazareno-fino'), puntos = (k) => { const a = F.get(k)[0].attributes.position.array; return Array.from({ length: a.length / 3 }, (_, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]); };
  for (const k of ['i_nazareno', 'i_nazarenocara']) { const l = [F.get(k)[0], ...M.get(k)]; assert.equal(l.length, 4, k); l.forEach((g, i) => { const n = g.attributes.position.count; assert.ok(g.index.array.every((q) => q < n) && g.attributes.aUv.count === n, k); if (i) assert.ok(g.index.count < l[i - 1].index.count * 0.5, k); }); }
  for (const f of ['', '-ligera', '-cara', '-cara-ligera']) assert.ok(readFileSync(new URL(`../assets/dioramas/tripo-nazareno${f}.webp`, import.meta.url)).length > 50000, f);
  // Distancia de cada punto al madero que baja por delante: los dedos llegan por los dos lados
  const lejos = (q) => { const w = q.map((v, i) => v - CRUZ.p[i]), t = -max(0, min(CRUZ.brazo, -w.reduce((s, v, i) => s + v * CRUZ.d[i], 0))); return hypot(...w.map((v, i) => v - CRUZ.d[i] * t)); }, dedos = puntos('i_nazareno').filter(([, y, z]) => z > 0.2 && y > 1.12 && y < 1.36);
  for (const lado of [-1, 1]) assert.ok(min(...dedos.filter(([x]) => (x - CRUZ.p[0]) * lado > 0).map(lejos)) < CRUZ.g + 0.03, 'mano ' + lado);
  // Ni un punto de las manos entra en la madera, en ninguna calidad, y las dos la tocan
  const n = [CRUZ.f[1] * CRUZ.d[2] - CRUZ.f[2] * CRUZ.d[1], CRUZ.f[2] * CRUZ.d[0] - CRUZ.f[0] * CRUZ.d[2], CRUZ.f[0] * CRUZ.d[1] - CRUZ.f[1] * CRUZ.d[0]], prod = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], caja = (l) => { const m = max(...l); return m > 0 ? hypot(...l.map((v) => max(0, v))) : m; };
  const hueco = (q) => { const w = q.map((v, i) => v - CRUZ.p[i]), a = prod(w, CRUZ.f), b = prod(w, CRUZ.d), c = abs(prod(w, n)) - CRUZ.g; return min(caja([abs(a) - CRUZ.g, abs(b) - CRUZ.brazo, c]), caja([max(a - CRUZ.arriba, -CRUZ.abajo - a), abs(b) - CRUZ.g, c])); };
  for (const g of [F.get('i_nazareno')[0], ...M.get('i_nazareno')]) { const a = g.attributes.position.array, I = g.index.array, l = [[], []]; for (let i = 0; i < I.length; i += 3) { const v = [0, 1, 2].map((k) => [0, 1, 2].map((e) => a[I[i + k] * 3 + e])); for (const w of [[1, 0, 0], [1 / 3, 1 / 3, 1 / 3], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]]) { const q = [0, 1, 2].map((e) => v[0][e] * w[0] + v[1][e] * w[1] + v[2][e] * w[2]); if (q[2] > 0.19 && q[1] > 1.1 && q[1] < 1.4 && q[0] > -0.1) l[q[0] > CRUZ.p[0] ? 1 : 0].push(hueco(q)); } } l.forEach((d, i) => { const m = d.reduce((x, y) => min(x, y), 9); assert.ok(m > -0.001 && m < 0.01, `mano ${i}: ${m}`); }); }
  const cara = puntos('i_nazarenocara'); for (let i = 0; i < 12; i++) { const t = (i / 12) * 2 * Math.PI, c = enCabeza([CORONA.rx * sin(t), CORONA.y - CORONA.cae * (1 - cos(t)), CORONA.z + CORONA.rz * cos(t)]); let d = 9; for (const q of cara) d = min(d, hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])); assert.ok(d < 0.03, 'corona suelta ' + i); }
});
test('las flores de los tronos bajan de detalle y cubren el brazo sin mirar al suelo', () => {
  for (const k of Object.keys(FLORES)) { const l = talla(k); assert.equal(l.length, 3); l.forEach((g, i) => { assert.ok(g.attributes.position.array.every(Number.isFinite) && g.index.array.every((q) => q < g.attributes.position.count), k); if (i) assert.ok(g.index.count < l[i - 1].index.count, k); }); }
  const p = []; brazoFlor([[0, 0, 0], [0.3, 0.5, 0], [0.5, 1, 0.2]], () => 0.12, (q, n) => p.push([q, n])); assert.ok(p.length > 60); for (const [, n] of p) assert.ok(abs(hypot(...n) - 1) < 1e-6 && n[1] >= -0.751);
});
test('ninguna vista nace dentro de un muro ni de un trono', () => {
  for (const s of [0, 3]) for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) { const o = v.ancla ? tronos[v.ancla].en(s).map((q, i) => q - tronos[v.ancla].en(0)[i]) : [0, 0], x = v.t[0] + o[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + o[1] + v.d * cos(v.a) * cos(v.b); assert.ok(y > macizo(x, z, {}, s) + 0.3, `${k}: ${y.toFixed(1)} bajo ${macizo(x, z, {}, s)}`); if (v.ancla) assert.ok(tronos[v.ancla], k); }
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = contorno.flatMap(([x, z]) => [[x, -5, z], [x, 15, z]]);
  for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 40 && d < 900, `${d}`); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(abs(q.x) < 1.02 && abs(q.y) < 1.02, `${a.toFixed(1)}: ${q.x.toFixed(2)}, ${q.y.toFixed(2)}`); } }
});
test('las tallas están completas y con huesos válidos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/encuentro.bin.gz', import.meta.url))), M = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), s = lee('../src/diorama/encuentro-escena.js');
  for (const k of new Set([...s.matchAll(/'(s_[a-zA-Z_]+)'/g)].map((m) => m[1]).filter((k) => !k.endsWith('_')))) { const l = M.get(k); assert.ok(l?.length > 2, k); assert.ok(l[0].userData.joints && l[0].attributes.skinIndex.array.every((q) => q < 11), k); l.forEach((g, i) => { if (i) assert.ok(g.index.count < l[i - 1].index.count, k); assert.ok(g.index.array.every((q) => q < g.attributes.position.count), k); }); }
  for (const k of Object.keys(PALETAS)) assert.ok(M.has(k), k); for (const k of ['s_tambor', 's_corneta', 's_bombo']) assert.ok(M.has(k), k);
});
test('cada sonido es finito, no satura, cierra el bucle y va al compás', () => {
  assert.equal(pulsos, 64); assert.equal((pulsos * PASO_T) / 4, CICLO - SAETA); assert.ok(respira.length > 2 && round(CICLO / PASO_T) * PASO_T - CICLO < 1e-9);
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); }
    const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.01, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); if (c.compas) assert.ok(abs(d.length / sr - round(d.length / sr / PASO_T) * PASO_T) < 0.002, c.id + ': no encaja con el paso'); }
  // La marcha calla mientras se canta la saeta, y al revés
  const [m, v] = ['marcha', 'saeta'].map((k) => sonidos().find((c) => c.id === k).crea()), e = ({ sr, datos }, a, b) => { let q = 0; for (let i = round(a * sr); i < round(b * sr); i++) q += datos[i] ** 2; return q; }; assert.ok(e(m, 30, 57) < e(m, 0, 28) * 0.001); assert.ok(e(v, 1, 28) < e(v, 29, 57) * 0.001);
  const pos = { banda: [1, 2, 3], nazareno: [4, 5, 6] }; assert.equal(sonidos(pos).find((c) => c.id === 'marcha').pos, pos.banda);
});
test('la ficha separa lo documentado de lo imaginado y se entra desde Hoy', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.imaginado.some((t) => /Salve/.test(t)) && ficha.interpretado.some((t) => /no copian las tallas/.test(t)) && /2026/.test(ficha.lugar));
  assert.equal(dioramas.encuentro.epoca, 'hoy'); 
});
