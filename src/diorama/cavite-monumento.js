// El monumento de 1923, pieza a pieza. Aquí el frente mira a +z; la obra lo gira hacia el Ayuntamiento.
// Medidas: base de 8 m y 15 de altura [D]. Reparto de grupos, Glorias, relieves, escudo e inscripciones [D]; molduras y proporciones, de mirar fotografías [F].
import { lin, tubo, suave, H, TAU } from './aire.js';
const { sin, cos, abs, max, min, PI } = Math;
export const P = { luz: lin(0xb4bcc3), media: lin(0xa2abb3), honda: lin(0x8d969f), bronce: lin(0x6e5130), negro: lin(0x23252a) }, M = 'piedraCv';
const caja = (O, y, m, h, c = P.luz, b = 0.03) => O.box(M, 0, y, 0, m * 2, h, m * 2, { color: c, bevel: b });
const cadena = (O, a, b, cae, n, g = 0.05, mat = 'bronceO', via) => { let q = null; for (let i = 0; i <= n; i++) { const t = i / n, p = via ? via(t) : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - cae * sin(PI * t), a[2] + (b[2] - a[2]) * t]; if (q) { const m = q.map((v, e) => (v + p[e]) / 2), d = p.map((v, e) => (v - q[e]) * 0.62), l = Math.hypot(...d) || 1, w = g * 1.5, s = i % 2 ? [0, w, 0] : [-d[2] / l * w, 0, d[0] / l * w]; tubo(O, mat, Array.from({ length: 9 }, (_, k) => { const u = (k / 8) * TAU; return m.map((v, e) => v + d[e] * cos(u) + s[e] * sin(u)); }), g * 0.42, 5, P.bronce); } q = p; } };
export const ancla = (O, x, y, z, yaw, s = 1, mat = 'bronceO', c = P.bronce) => O.at(x, y, z, yaw, () => { tubo(O, mat, [[0, 0.12, 0], [0, 1.3, 0]], 0.055, 8, c); tubo(O, mat, Array.from({ length: 13 }, (_, i) => { const a = -1.15 + (2.3 * i) / 12; return [0.62 * sin(a), 0.7 - 0.62 * cos(a), 0]; }), (t) => 0.075 - 0.04 * abs(t - 0.5), 8, c); for (const q of [-1, 1]) O.box(mat, q * 0.55, 0.42, 0, 0.2, 0.2, 0.06, { color: c, bevel: 0.02, skip: '' }); tubo(O, mat, [[0, 1.12, -0.42], [0, 1.12, 0.42]], 0.04, 7, c); tubo(O, mat, Array.from({ length: 13 }, (_, i) => [0.12 * sin((i / 12) * TAU), 1.42 + 0.12 * cos((i / 12) * TAU), 0]), 0.026, 6, c); }, s);
const medio = (O, r, y, prof, c = P.luz, z = 1.9, seg = 30) => O.lathe(M, 0, y, z, prof.map(([a, b]) => [r + a, b]).concat([[0, prof.at(-1)[1]]]), seg, { color: c, from: -H, to: H });
const engranaje = (O, x, y, z, yaw, r = 0.42) => O.at(x, y, z, yaw, () => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; tubo(O, M, [[r * 0.86 * cos(a), r * 0.86 * sin(a), 0], [r * 1.12 * cos(a), r * 1.12 * sin(a), 0]], 0.055, 5, P.luz); } tubo(O, M, Array.from({ length: 25 }, (_, i) => [r * 0.84 * cos((i / 24) * TAU), r * 0.84 * sin((i / 24) * TAU), 0]), 0.075, 7, P.luz); tubo(O, M, [[0, 0, -0.08], [0, 0, 0.12]], 0.1, 9, P.media); for (let i = 0; i < 3; i++) { const a = i * PI / 3; tubo(O, M, [[-r * 0.8 * cos(a), -r * 0.8 * sin(a), 0], [r * 0.8 * cos(a), r * 0.8 * sin(a), 0]], 0.04, 5, P.media); } });
// Tronco de pirámide de sección cuadrada, por hiladas
const Y0 = 5.62, Y1 = 13.5, ANCHO = (y) => 1.22 - 0.42 * ((y - Y0) / (Y1 - Y0));
export function monumento(A, E) {
  const { O, fino } = E, pon = E.pon;
  // Gradas y zócalo
  for (const [m, y] of [[4, 0], [3.62, 0.27], [3.24, 0.54]]) caja(O, y, m, 0.27, P.media, 0.035);
  for (const s of [1, -1]) O.at(0, 0, 0, s > 0 ? 0 : PI, () => { for (const [r, y] of [[2.32, 0.27], [2.08, 0.54]]) O.lathe(M, 0, y, 1.9, [[r, 0], [r, 0.24], [r - 0.03, 0.27], [0, 0.27]], 34, { color: P.media, from: -H, to: H }); });
  caja(O, 0.81, 2.75, 0.5, P.honda, 0.05); caja(O, 1.31, 2.62, 0.14, P.luz, 0.05);
  // Pedestal con pilastras en las esquinas y cornisa
  caja(O, 1.45, 2.14, 3.2, P.luz, 0.02); for (const x of [-1, 1]) for (const z of [-1, 1]) { O.box(M, x * 1.98, 1.45, z * 1.98, 0.6, 3.2, 0.6, { color: P.media, bevel: 0.03 }); O.box(M, x * 1.98, 1.45, z * 1.98, 0.7, 0.24, 0.7, { color: P.luz, bevel: 0.04 }); O.box(M, x * 1.98, 4.3, z * 1.98, 0.7, 0.2, 0.7, { color: P.luz, bevel: 0.04 }); }
  for (const [m, y, h, c] of [[2.36, 4.62, 0.12, P.media], [2.52, 4.74, 0.14, P.luz], [2.4, 4.88, 0.1, P.media], [1.92, 4.98, 0.26, P.luz], [1.56, 5.24, 0.38, P.media]]) caja(O, y, m, h, c, 0.04);
  for (let i = 0; i < 4; i++) O.at(0, 4.5, 0, i * H, () => { for (let k = -9; k <= 9; k++) O.box(M, k * 0.235, 0, 2.2, 0.12, 0.13, 0.14, { color: P.luz, skip: 'bt' }); });
  // Podios curvos de los dos frentes
  for (const s of [1, -1]) O.at(0, 0, 0, s > 0 ? 0 : PI, () => { medio(O, 1.72, 0.81, [[0.12, 0], [0.12, 0.2], [0.02, 0.28], [0, 0.32], [0, 1.02], [0.05, 1.06], [0.14, 1.14], [0.14, 1.26], [0.06, 1.3]], P.luz); });
  // El obelisco: fuste en talud, dos molduras y remate
  const n = fino ? 11 : 6; for (let j = 0; j < n; j++) { const a = Y0 + ((Y1 - Y0) * j) / n, b = Y0 + ((Y1 - Y0) * (j + 1)) / n, p = ANCHO(a), q = ANCHO(b); for (let i = 0; i < 4; i++) O.at(0, 0, 0, i * H, () => { O.quad(M, [-p, a, p], [p, a, p], [q, b, q], [-q, b, q], j % 2 ? P.luz : lin(0xadb6be), 1); O.quad(M, [-p + 0.12, a + 0.02, p + 0.004], [p - 0.12, a + 0.02, p + 0.004], [p - 0.12, a + 0.035, p + 0.004], [-p + 0.12, a + 0.035, p + 0.004], P.honda, 0.6); }); }
  for (const [y, s, h] of [[8.28, 0.1, 0.2], [8.48, 0.2, 0.1], [12.0, 0.08, 0.16], [12.16, 0.16, 0.09]]) caja(O, y, ANCHO(y) + s, h, P.media, 0.03);
  { const q = ANCHO(Y1); caja(O, Y1, q + 0.12, 0.16, P.media, 0.03); caja(O, Y1 + 0.16, q + 0.02, 0.2, P.luz, 0.03); for (let i = 0; i < 4; i++) O.at(0, 0, 0, i * H, () => O.quad(M, [-q, Y1 + 0.36, q], [q, Y1 + 0.36, q], [0.02, 15, 0.02], [-0.02, 15, 0.02], P.luz)); }
  // Escudo entre leones, ancla y dedicatorias de bronce, una en cada frente
  pon('s_cv_escudo', 0, 5.98, ANCHO(6.6) + 0.02, 0, 0.94); pon('s_cv_leon', 1.12, 5.62, 1.28, 0, 1.12); { const k = E.k; k.poner('s_cv_leon', -1.12, 5.62, 1.28, PI, 1.12, 1.12, 1.12); } for (let i = 0; i < 2; i++) O.at(0, 0, 0, i * PI, () => { ancla(O, 0, 12.35, ANCHO(12.6) + 0.05, 0, 0.62); tubo(O, 'bronceO', Array.from({ length: 11 }, (_, k) => [-0.55 + k * 0.11, 12.62 - 0.26 * sin((k / 10) * PI), ANCHO(12.6) + 0.06]), 0.045, 6, P.bronce); });
  const letras = (lineas, yaw, y0, y1) => lineas.forEach((t, i) => { const h = (y1 - y0) / lineas.length, y = y1 - (i + 0.5) * h, r = ANCHO(y) + 0.02, w = min(2 * r - 0.24, 0.24 * t.length); for (const [k, e, c] of [[0.02, 0.0, '#2a1c0e'], [0, 0.012, '#8a6636']]) { const q = A.cartel(t, w, h * 0.92, sin(yaw) * (r + e) + k * cos(yaw), y - k, cos(yaw) * (r + e), yaw, { tinta: c, k: 0.95 }); E.g.add(q); } });
  // El grupo se gira entero hacia el norte: los rótulos se ponen ya girados
  letras(['A LOS', 'HEROICOS', 'MARINOS', 'DE CAVITE', 'Y SANTIAGO', 'DE CUBA', '1898'], PI, 8.75, 11.9); letras(['HONOR', 'A LAS', 'ESCUADRAS', 'DE', 'CERVERA', 'Y MONTOJO'], 0, 8.75, 11.9);
  // Costados: relieve de mármol negro, Gloria con su disco radiante, engranaje y lápidas
  for (const s of [1, -1]) O.at(0, 0, 0, s * H, () => {
    O.box('marmolN', 0, 1.62, 2.16, 3.2, 1.86, 0.07, { color: P.negro, bevel: 0.02, skip: 'n' }); E.k.poner(s > 0 ? 's_cv_combate' : 's_cv_combate2', 0, 1.7, 2.2, 0, 1.5, 1.52, 1.5);
    O.box('marmolN', 0, 3.72, 2.15, 2.9, 0.6, 0.05, { color: P.negro, bevel: 0.02, skip: 'n' }); for (let c = 0; c < 4; c++) for (let f = 0; f < 5; f++) O.box('bronceO', -1.05 + c * 0.7, 4.2 - f * 0.1, 2.176, 0.52 - 0.12 * abs(sin(c * 7 + f * 3)), 0.035, 0.008, { color: P.bronce, skip: 'n' });
    const y = 7.72, z = ANCHO(y) + 0.04; O.at(0, y, z, 0, () => { for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, r = i % 2 ? 0.86 : 0.66; O.quad(M, [0.34 * cos(a - 0.09), 0.34 * sin(a - 0.09), 0.05], [0.34 * cos(a + 0.09), 0.34 * sin(a + 0.09), 0.05], [r * cos(a + 0.015), r * sin(a + 0.015), 0.035], [r * cos(a - 0.015), r * sin(a - 0.015), 0.035], P.luz); } for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, b = ((i + 1) / 24) * TAU; O.quad(M, [0, 0, 0.09], [0.36 * cos(a), 0.36 * sin(a), 0.06], [0.36 * cos(b), 0.36 * sin(b), 0.06], [0.36 * cos(b), 0.36 * sin(b), 0.06], P.media); } });
    O.box(M, 0, 5.62, 1.5, 1.5, 0.3, 0.62, { color: P.media, bevel: 0.04 }); engranaje(O, 0.62, 5.36 + 0.1, 1.86, 0.25, 0.36);
  });
  // El cañón, sobre la cubierta de piedra; cadena, estacha y ancla que cuelgan del podio
  O.at(0, 2.1, 2.75, 0, () => { O.at(0, 0, 0, -0.5, () => { O.lathe(M, 0, 0, 0, [[0.42, 0], [0.42, 0.08], [0.27, 0.16], [0.22, 0.6], [0.3, 0.7], [0, 0.72]], 18, { color: P.media }); for (const v of [-1, 1]) O.box(M, 0, 0.66, v * 0.21, 0.44, 0.5, 0.08, { color: P.luz, bevel: 0.03 }); }); O.at(0, 1.05, 0, 0.5 - PI, () => { tubo(O, M, [[-0.9, 0, 0], [0.1, 0.01, 0]], 0.17, 16, P.media); tubo(O, M, [[0.1, 0.01, 0], [1.95, 0.16, 0]], (t) => 0.145 - 0.05 * t, 16, P.media); tubo(O, M, [[1.92, 0.157, 0], [2.02, 0.166, 0]], 0.12, 16, P.media); tubo(O, 'negro', [[2.0, 0.164, 0], [2.03, 0.167, 0]], 0.068, 12); O.box(M, -1.0, -0.15, 0, 0.24, 0.32, 0.3, { color: P.luz, bevel: 0.05, skip: '' }); }); });
for (const [u, v, h] of [[-1.35, 0.2, 0.62], [0.2, 1.3, 0.5]]) cadena(O, 0, 0, 0, fino ? 34 : 17, 0.05, 'bronceO', (t) => { const w = u + (v - u) * t, r = 1.9 - 0.02 * sin(PI * t); return [r * sin(w), 2.0 - h * sin(PI * t), 1.9 + r * cos(w)]; }); ancla(O, 0.45, 0.86, 3.92, 0.1, 0.78);
  // Escalinata de muelle del grupo posterior
  O.at(0, 0, 0, PI, () => { for (let i = 0; i < 3; i++) O.box(M, 0, 2.1, 2.35 + (2 - i) * 0.42, 2.5 - (2 - i) * 0.4, 0.16 * (i + 1), 0.44, { color: P.luz, bevel: 0.02 }); });
  // Mojones de piedra, cadena y anclas de bronce alrededor
  const R = 6.4, Q = []; for (let i = 0; i < 4; i++) for (const u of [-1, -0.36, 0.36]) Q.push([[R * u, -R], [R, R * u], [-R * u, R], [-R, -R * u]][i]); Q.forEach(([x, z], i) => { O.lathe(M, x, 0, z, [[0.36, 0], [0.36, 0.16], [0.24, 0.22], [0.19, 0.78], [0.27, 0.86], [0.27, 0.96], [0.14, 1.06], [0, 1.1]], fino ? 18 : 10, { color: P.media }); const b = Q[(i + 1) % 12], paso = (abs(z) === R && abs(b[1]) === R && x * b[0] < 0); if (!paso) cadena(O, [x, 0.8, z], [b[0], 0.8, b[1]], 0.3, fino ? 24 : 12, 0.06); });
  for (const x of [-1, 1]) for (const z of [-1, 1]) O.at(x * 5.0, 0, z * 5.0, Math.atan2(x, z), () => { O.box(M, 0, 0, 0, 1.3, 0.22, 0.7, { color: P.media, bevel: 0.03 }); ancla(O, 0, 0.2, 0, 0, 0.95); });
  void suave; void max;
}
export { ANCHO };
