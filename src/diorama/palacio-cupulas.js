// Todo lo que hay por encima de la cornisa: las cuatro cúpulas de zinc, la linterna y el reloj, los tejados de teja y el suelo del desván.
import * as T from '../../vendor/three.module.js';
import { Obra, linePath } from './obra.js';
import { painted } from './pintura.js';
import { alt, cupulas, escalera, despacho, envolvente, HORA } from './palacio-datos.js';
import { golpesEn, GOLPE_HORA } from './palacio-sonido.js';
const { sin, cos, atan2, hypot, sqrt, PI, min, max, round, ceil, abs, asin } = Math, TAU = 2 * PI, H = PI / 2;

export const CADA = 60; // segundos de animación por cada hora de reloj (un minuto por segundo)
export const horaEn = (t) => (HORA[0] * 60 + HORA[1] + (t * 60) / CADA) % 1440;

const BLANCO = new T.Color(1, 1, 1), gris = (c) => (c === 1 ? BLANCO : new T.Color(c, c, c));
const norm = (v) => { const q = hypot(...v) || 1; return v.map((a) => a / q); };

// --- Superficie paramétrica: f(a, t) → [x, y, z, nx, ny, nz, u, v, ao?]; a de izquierda a derecha visto desde fuera, t hacia arriba.
function gajo(O, mat, na, nt, f, color = 1) {
  const l = O.lot(mat), c = gris(color), id = [];
  for (let j = 0; j <= nt; j++) for (let i = 0; i <= na; i++) { const [x, y, z, nx, ny, nz, u, v, ao = 1] = f(i / na, j / nt); id.push(O.vert(l, x, y, z, nx, ny, nz, c, ao, u, v)); }
  for (let j = 0; j < nt; j++) for (let i = 0; i < na; i++) { const a = id[j * (na + 1) + i], b = id[j * (na + 1) + i + 1], d = id[(j + 1) * (na + 1) + i], e = id[(j + 1) * (na + 1) + i + 1]; l.i.push(a, b, e, a, e, d); }
}
// Nervio en resalto a lo largo de una curva; f(t) → { p, n (normal de la superficie), s (lateral, hacia la derecha) }.
function nervio(O, mat, nt, f, w, h, color = 1) {
  const sec = [[-0.5, -0.1], [-0.36, 0.72], [-0.2, 1], [0.2, 1], [0.36, 0.72], [0.5, -0.1]];
  for (let k = 0; k + 1 < sec.length; k++) {
    const [u0, h0] = sec[k], [u1, h1] = sec[k + 1], ex = (u1 - u0) * w, eh = (h1 - h0) * h, q = hypot(ex, eh) || 1, ns = -eh / q, nn = ex / q;
    gajo(O, mat, 1, nt, (a, t) => { const { p, n, s } = f(t), u = a ? u1 : u0, hh = a ? h1 : h0; return [p[0] + s[0] * u * w + n[0] * hh * h, p[1] + s[1] * u * w + n[1] * hh * h, p[2] + s[2] * u * w + n[2] * hh * h, s[0] * ns + n[0] * nn, s[1] * ns + n[1] * nn, s[2] * ns + n[2] * nn, a * 0.1, t * 6, k === 0 || k === 4 ? 0.72 : 1]; }, color);
  }
}
// Barra de sección cuadrada entre dos puntos (hierro, cuernos, espigas); r0 y r1: medio grueso en cada extremo.
function barra(O, mat, a, b, r0, r1 = r0, tapa = false) {
  const d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), ref = abs(d[1]) > 0.93 ? [1, 0, 0] : [0, 1, 0];
  const e = norm([d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]]), f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
  const P = (p, r, i) => { const [s, t] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i % 4]; return [p[0] + (e[0] * s + f[0] * t) * r, p[1] + (e[1] * s + f[1] * t) * r, p[2] + (e[2] * s + f[2] * t) * r]; };
  for (let i = 0; i < 4; i++) O.quad(mat, P(a, r0, i), P(a, r0, i + 1), P(b, r1, i + 1), P(b, r1, i));
  if (tapa) O.quad(mat, P(b, r1, 0), P(b, r1, 1), P(b, r1, 2), P(b, r1, 3));
}
// Poligonal continua de sección cuadrada, con las juntas a inglete: cadena(O, mat, puntos, r0, r1)
function cadena(O, mat, pts, r0, r1 = r0) {
  const n = pts.length - 1, anillos = pts.map((p, i) => {
    const a = pts[max(0, i - 1)], b = pts[min(n, i + 1)], d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), ref = abs(d[0]) > 0.8 || (abs(d[0]) > 0.4 && abs(pts[0][0] - pts[n][0]) < 1e-3) ? [0, 0, 1] : [1, 0, 0];
    const plana = pts.every((q) => abs(q[2] - pts[0][2]) < 1e-3), eje = plana ? [0, 0, 1] : ref;
    const e = norm([d[1] * eje[2] - d[2] * eje[1], d[2] * eje[0] - d[0] * eje[2], d[0] * eje[1] - d[1] * eje[0]]), f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]], r = r0 + ((r1 - r0) * i) / n;
    return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([u, v]) => [p[0] + (e[0] * u + f[0] * v) * r, p[1] + (e[1] * u + f[1] * v) * r, p[2] + (e[2] * u + f[2] * v) * r]);
  });
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) O.quad(mat, anillos[i][j], anillos[i][(j + 1) % 4], anillos[i + 1][(j + 1) % 4], anillos[i + 1][j]);
  const u = anillos[n]; O.quad(mat, u[0], u[1], u[2], u[3]); const q = anillos[0]; O.quad(mat, q[3], q[2], q[1], q[0]);
}
// Voluta en el plano XY: desde el ángulo a0 se enrosca hacia dentro.
const espiral = (cx, cy, z, R, a0, vueltas, sentido, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + sentido * vueltas * TAU * t, r = R * (1 - 0.72 * t); return [cx + r * cos(a), cy + r * sin(a), z]; });
const rizo = (O, mat, cx, cy, z, R, a0, vueltas, sentido, g, n) => cadena(O, mat, espiral(cx, cy, z, R, a0, vueltas, sentido, n), g, g * 0.45);

// --- Planta poligonal convexa dada por normales y apotemas: faces[i] = { a: ángulo (desde +Z hacia +X), h }, en orden creciente.
function poligono(caras) {
  const n = caras.map((c) => [sin(c.a), cos(c.a)]);
  const vert = (i, ins) => { const j = (i + 1) % caras.length, [a, b] = n[i], [c, d] = n[j], h = caras[i].h - ins, g = caras[j].h - ins, q = a * d - b * c; return [(h * d - b * g) / q, (a * g - h * c) / q]; }; // vértice entre la cara i y la siguiente
  return { n, vert, anillo: (ins) => caras.map((_, i) => vert(i, ins)) };
}
// Cúpula de zinc sobre planta poligonal: perfil de elipse truncada, escamas, nervios en aristas y centros.
function cupula(c, { cx, cz, caras, y0, y1, ins, tau = 1.2, det, fino, centros = [], cuartos = [], ancho = 0.3 }) {
  const { O, k } = c, P = poligono(caras), alto = y1 - y0, nt = round(22 * det) + 6;
  const perf = (t) => { const a = tau * t; return { s: (ins * (1 - cos(a))) / (1 - cos(tau)), y: y0 + (alto * sin(a)) / sin(tau), ds: (ins * sin(a)) / (1 - cos(tau)), dy: (alto * cos(a)) / sin(tau) }; };
  const arco = [0]; for (let i = 1; i <= 64; i++) { const a = perf((i - 1) / 64), b = perf(i / 64); arco.push(arco[i - 1] + hypot(b.s - a.s, b.y - a.y)); }
  const largo = (t) => { const x = t * 64, i = min(63, x | 0); return arco[i] + (arco[i + 1] - arco[i]) * (x - i); };
  const m = caras.length, base = P.anillo(0);
  for (let i = 0; i < m; i++) {
    const [nx, nz] = P.n[i], tx = nz, tz = -nx;
    gajo(O, 'cu_zinc', 4, nt, (a, t) => { const e = perf(t), L = P.vert((i + m - 1) % m, e.s), R = P.vert(i, e.s), x = L[0] + (R[0] - L[0]) * a, z = L[1] + (R[1] - L[1]) * a, nn = norm([nx * e.dy, e.ds, nz * e.dy]); return [cx + x, e.y, cz + z, ...nn, x * tx + z * tz + 20, largo(t), 0.86 + 0.14 * min(1, t * 5)]; });
  }
  // Nervios de las aristas
  const curvas = [];
  for (let i = 0; i < m; i++) {
    const [ax, az] = P.n[i], [bx, bz] = P.n[(i + 1) % m], coseno = sqrt((1 + ax * bx + az * bz) / 2), d = norm([ax + bx, 0, az + bz]);
    curvas.push({ f: (t) => { const e = perf(t), v = P.vert(i, e.s), n = norm([d[0] * e.dy, e.ds / coseno, d[2] * e.dy]); return { p: [cx + v[0], e.y, cz + v[1]], n, s: [d[2], 0, -d[0]] }; }, w: ancho });
  }
  for (const i of centros) {
    const [nx, nz] = P.n[i];
    curvas.push({ f: (t) => { const e = perf(t), L = P.vert((i + m - 1) % m, e.s), R = P.vert(i, e.s); return { p: [cx + (L[0] + R[0]) / 2, e.y, cz + (L[1] + R[1]) / 2], n: norm([nx * e.dy, e.ds, nz * e.dy]), s: [nz, 0, -nx] }; }, w: ancho * 0.72, centro: i });
  }
  for (const i of cuartos) for (const a of [0.24, 0.76]) {
    const [nx, nz] = P.n[i];
    curvas.push({ f: (t) => { const e = perf(t), L = P.vert((i + m - 1) % m, e.s), R = P.vert(i, e.s); return { p: [cx + L[0] + (R[0] - L[0]) * a, e.y, cz + L[1] + (R[1] - L[1]) * a], n: norm([nx * e.dy, e.ds, nz * e.dy]), s: [nz, 0, -nx] }; }, w: ancho * 0.45 });
  }
  for (const q of curvas) {
    nervio(O, 'cu_zincL', nt, q.f, q.w, q.w * 0.42, 1.12);
    for (const s of [-1, 1]) nervio(O, 'cu_zincL', nt, (t) => { const r = q.f(t); return { ...r, p: r.p.map((v, j) => v + r.s[j] * s * q.w * 0.72) }; }, q.w * 0.16, q.w * 0.16, 0.9);
    const L = largo(1), paso = fino ? 0.55 : 1.1;
    for (let d = paso * 0.6; d < L - 0.2; d += paso) { const { p, n } = q.f(tDe(d, largo)); k.poner('cu_roblon', p[0] + n[0] * q.w * 0.42, p[1] + n[1] * q.w * 0.42, p[2] + n[2] * q.w * 0.42, 0, q.w * 0.3); }
  }
  // Junquillo de arranque
  c.O.sweep('cu_zincL', camino(cx, cz, base), y0 - 0.02, [[0.04, 0], [0.16, 0.06], [0.17, 0.16], [0.08, 0.22], [0.02, 0.3]]);
  // Superficie: punto y normal de una cara a la altura y (para colocar buhardillas)
  const enAltura = (y) => { const t = asin(min(1, ((y - y0) / alto) * sin(tau))) / tau; return { t, ...perf(t) }; };
  return { P, perf, enAltura, largo };
}
const tDe = (d, largo) => { let a = 0, b = 1; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; largo(m) < d ? (a = m) : (b = m); } return a; };
// Camino cerrado de un anillo [x,z] (en orden de ángulo creciente desde +Z hacia +X) con la normal hacia fuera.
const camino = (cx, cz, anillo) => linePath(anillo.map(([x, z]) => [cx + x, cz + z]), true);

// --- Piezas repetidas propias
function piezasPropias(tallas, REP) {
  const hace = (n, mat, lim, radio, ...fns) => { tallas.set(n, fns.map((fn) => { const O = new Obra(), g = new T.Group(); fn(O); O.meshes({ x: { userData: {} } }, g); return g.children[0].geometry; })); REP[n] = [mat, lim, { radio }]; };
  hace('cu_roblon', 'cu_zincL', [14], 0.3, (O) => O.lathe('x', 0, 0, 0, [[0.5, -0.3], [0.45, 0.15], [0.26, 0.42], [0, 0.5]], 7, { color: 1.15 }), (O) => O.lathe('x', 0, 0, 0, [[0.5, -0.3], [0, 0.5]], 4));
  // Clavo en estrella, plano, mirando a +Z (unidad: diámetro)
  const estrella = (O) => { for (let i = 0; i < 8; i++) { const a = (i * PI) / 4, b = a + PI / 8, c = a - PI / 8, p = (t, r, z) => [r * sin(t), r * cos(t), z], R = i % 2 ? 0.34 : 0.5; O.quad('x', [0, 0, 0.14], p(b, 0.15, 0.06), p(a, R, 0.04), p(c, 0.15, 0.06), 1.1); } O.lathe('x', 0, 0, 0.08, [[0.1, -0.05], [0, 0.1]], 6); };
  hace('cu_estrella', 'cu_zincL', [20], 0.4, estrella, (O) => O.quad('x', [-0.3, 0, 0.06], [0, -0.3, 0.06], [0.3, 0, 0.06], [0, 0.3, 0.06]));
  // Crestería de forja: módulo de 0,44 de ancho y 0,7 de alto en el plano XY
  const cresta = (O) => { for (const y of [0.03, 0.32]) barra(O, 'x', [-0.22, y, 0], [0.22, y, 0], 0.018); barra(O, 'x', [0, 0, 0], [0, 0.56, 0], 0.02, 0.014); O.lathe('x', 0, 0.54, 0, [[0.012, 0], [0.042, 0.06], [0, 0.17]], 5); barra(O, 'x', [-0.22, 0, 0], [-0.22, 0.44, 0], 0.014); O.lathe('x', -0.22, 0.43, 0, [[0.01, 0], [0.028, 0.03], [0, 0.07]], 4);
    for (const s of [-1, 1]) { rizo(O, 'x', s * 0.11, 0.17, 0, 0.11, s > 0 ? PI : 0, 1.05, -s, 0.014, 9); rizo(O, 'x', s * 0.1, 0.4, 0, 0.085, s > 0 ? PI * 0.9 : PI * 0.1, 0.9, -s, 0.012, 8); } };
  hace('cu_cresta', 'cu_forja', [24], 0.6, cresta, (O) => { barra(O, 'x', [-0.22, 0.32, 0], [0.22, 0.32, 0], 0.02); barra(O, 'x', [0, 0, 0], [0, 0.68, 0], 0.025, 0.01); barra(O, 'x', [-0.22, 0, 0], [-0.22, 0.46, 0], 0.018); });
  // Barandilla de forja: módulo de 0,3 × 0,8
  hace('cu_reja', 'cu_forja', [20], 0.5, (O) => { barra(O, 'x', [-0.15, 0, 0], [-0.15, 0.76, 0], 0.016); barra(O, 'x', [0, 0.1, 0], [0, 0.76, 0], 0.01); barra(O, 'x', [-0.15, 0.1, 0], [0.15, 0.1, 0], 0.013); barra(O, 'x', [-0.15, 0.62, 0], [0.15, 0.62, 0], 0.011); for (const s of [-1, 1]) rizo(O, 'x', s * 0.072, 0.36, 0, 0.072, s > 0 ? PI : 0, 1.1, -s, 0.009, 9); O.lathe('x', -0.15, 0.78, 0, [[0.012, 0], [0.035, 0.035], [0, 0.085]], 5); }, (O) => { barra(O, 'x', [-0.15, 0, 0], [-0.15, 0.76, 0], 0.02); barra(O, 'x', [0, 0.1, 0], [0, 0.76, 0], 0.014); });
  // Crestería cerámica de cumbrera: hoja calada sobre el caballete (0,4 de ancho × 0,36)
  hace('cu_crestaC', 'cu_ceramica', [20], 0.4, (O) => { O.box('x', 0, 0, 0, 0.4, 0.07, 0.09, { bevel: 0.02 }); for (const s of [-1, 1]) rizo(O, 'x', s * 0.085, 0.14, 0, 0.085, s > 0 ? PI * 1.15 : -0.15 * PI, 0.95, -s, 0.022, 9); barra(O, 'x', [0, 0.05, 0], [0, 0.27, 0], 0.028, 0.02); O.lathe('x', 0, 0.26, 0, [[0.02, 0], [0.05, 0.04], [0, 0.13]], 6); }, (O) => { barra(O, 'x', [0, 0, 0], [0, 0.34, 0], 0.06, 0.02); });
  const men = tallas.get('p_mensula'); tallas.set('cu_mensula', men.map((g) => g.clone())); REP.cu_mensula = ['cu_zincL', [13], { radio: 0.8 }];
  tallas.set('cu_balaustre', tallas.get('p_balaustre').map((g) => g.clone())); REP.cu_balaustre = ['cu_zincL', [12], { radio: 0.5 }];
}

// --- Plataforma de remate: cornisa sobre ménsulas y crestería calada alrededor de un anillo
function plataforma(c, cx, cz, anillo, y, { vuelo = 0.34, fino, esquinas = 'voluta', alto = 1 }) {
  const { O, k } = c, path = camino(cx, cz, anillo);
  O.sweep('cu_zincL', path, y - 0.3, [[0, 0, 0.7], [0.07, 0.04], [0.07, 0.14, 0.6], [vuelo * 0.5, 0.3, 0.6], [vuelo, 0.34], [vuelo, 0.46], [vuelo + 0.07, 0.52], [vuelo + 0.07, 0.6], [-0.05, 0.62]]);
  const top = y + 0.31, m = anillo.length;
  for (let i = 0; i < m; i++) {
    const A = anillo[i], B = anillo[(i + 1) % m], dx = B[0] - A[0], dz = B[1] - A[1], l = hypot(dx, dz), yaw = atan2(-dz, dx), nx = sin(yaw), nz = cos(yaw);
    O.quad('cu_zincL', [cx + A[0], top, cz + A[1]], [cx + B[0], top, cz + B[1]], [cx, top + 0.04, cz], [cx, top + 0.04, cz], 0.8);
    const n = max(1, round(l / 0.45)); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; k.poner('cu_cresta', cx + A[0] + dx * t + nx * (vuelo - 0.04), top, cz + A[1] + dz * t + nz * (vuelo - 0.04), yaw, l / n / 0.44, alto, 1); }
    const q = max(1, round(l / 0.5)); for (let j = 0; j < q; j++) { const t = (j + 0.5) / q; k.poner('cu_mensula', cx + A[0] + dx * t, y - 0.3, cz + A[1] + dz * t, yaw, 0.3, 0.3, vuelo * 0.9); }
  }
  // Cuernos curvos o volutas en las esquinas
  for (const p of path.slice(0, m)) O.at(p.x + p.nx * vuelo, y + 0.3, p.z + p.nz * vuelo, atan2(p.nx, p.nz), () => {
    O.lathe('cu_zincL', 0, -0.08, 0, [[0.09, 0], [0.13, 0.1], [0.08, 0.2], [0.11, 0.28], [0, 0.36]], 8);
    if (esquinas === 'cuerno') { cadena(O, 'cu_forja', [[0, 0.1, 0.02], [0, 0.22, 0.28], [0, 0.42, 0.46], [0, 0.66, 0.5], [0, 0.86, 0.42], [0, 0.98, 0.28], [0, 0.96, 0.18]], 0.045, 0.01); if (fino) cadena(O, 'cu_forja', [[0, 0.3, 0.36], [0, 0.34, 0.55], [0, 0.48, 0.62], [0, 0.56, 0.56]], 0.025, 0.008); }
    else { O.at(0, 0, 0, H, () => { rizo(O, 'cu_zincL', -0.24, 0.14, 0, 0.2, 0, 1.2, 1, 0.05, 14); }); cadena(O, 'hierro', [[0, 0.3, 0], [0, 0.56, 0.14], [0, 0.72, 0.1], [0, 0.76, -0.02]], 0.03, 0.01); }
  });
  return top;
}
// Pináculo torneado con bola y veleta
function pinaculo(c, x, z, y, y1, r = 0.3) {
  const h = y1 - y, { O } = c;
  O.lathe('cu_zincL', x, y, z, [[r, 0], [r * 1.15, 0.04 * h], [r * 0.55, 0.09 * h], [r * 0.42, 0.18 * h], [r * 0.8, 0.22 * h], [r * 0.85, 0.27 * h], [r * 0.4, 0.33 * h], [r * 0.18, 0.5 * h], [r * 0.14, 0.62 * h], [r * 0.34, 0.64 * h], [r * 0.12, 0.66 * h]], 12);
  O.lathe('oro', x, y + 0.66 * h, z, [[0.02, 0], [r * 0.42, 0.04 * h], [r * 0.48, 0.07 * h], [r * 0.42, 0.1 * h], [0.02, 0.14 * h]], 12);
  barra(O, 'hierro', [x, y + 0.78 * h, z], [x, y + h, z], 0.025, 0.01, true);
}

// --- Buhardilla-ventana sobre una cara: sistema local con +Z hacia fuera y z = distancia al eje de la cúpula
function buhardilla(c, zf, zb, y, { w = 0.82, h = 1.15, fino }) {
  const { O, k } = c, x = w / 2 + 0.2, yt = y + h;
  // Cuerpo: costados y tejadillo hasta entrar en la cúpula
  for (const s of [-1, 1]) { const q = [[s * x, y - 0.3, zb], [s * x, y - 0.3, zf - 0.06], [s * x, yt + 0.12, zf - 0.06], [s * x, yt + 0.12, zb]]; O.quad('cu_zincL', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q)); O.quad('cu_zincL', ...(s > 0 ? [[x + 0.06, yt + 0.16, zf], [x + 0.06, yt + 0.16, zb - 0.5], [0, yt + 0.62, zb - 0.5], [0, yt + 0.62, zf]] : [[-x - 0.06, yt + 0.16, zb - 0.5], [-x - 0.06, yt + 0.16, zf], [0, yt + 0.62, zf], [0, yt + 0.62, zb - 0.5]]), 1.1); }
  k.hueco('marmolB', -x, x, y, yt, { x: 0, w, a: y + 0.14, b: yt - 0.12, z: zf, fondo: 0.22 });
  k.vidrio(0, w, y + 0.14, yt - 0.12, { z: zf - 0.2, hojas: 2, tramos: 3, travesano: 0.68 });
  for (const s of [-1, 1]) { O.box('marmolB', s * (w / 2 + 0.11), y, zf + 0.04, 0.14, h - 0.06, 0.08, { bevel: 0.015, skip: 'bn' }); rizo(O, 'marmolB', s * (x + 0.19), y + 0.2, zf - 0.02, 0.2, s > 0 ? PI : 0, 1.15, -s, 0.055, 12); cadena(O, 'marmolB', [[s * (x + 0.02), y + 0.62, zf - 0.02], [s * (x + 0.1), y + 0.42, zf - 0.02], [s * (x + 0.36), y + 0.24, zf - 0.02], [s * (x + 0.39), y + 0.16, zf - 0.02]], 0.045); }
  O.box('marmolB', 0, y - 0.14, zf + 0.02, 2 * x + 0.3, 0.14, 0.28, { bevel: 0.03, skip: '' });
  O.box('marmolB', 0, yt, zf + 0.02, 2 * x + 0.2, 0.14, 0.24, { bevel: 0.03, skip: '' });
  // Frontoncito
  k.tri('marmolB', [-x - 0.05, yt + 0.14, zf + 0.02], [x + 0.05, yt + 0.14, zf + 0.02], [0, yt + 0.58, zf + 0.02]);
  for (const s of [-1, 1]) barra(O, 'marmolB', [s * (x + 0.12), yt + 0.16, zf + 0.06], [0, yt + 0.66, zf + 0.06], 0.065, 0.065, true);
  if (fino) k.aro(0, yt + 0.32, zf + 0.04, 0.1, 0.035, 'marmolB', 10);
  O.lathe('marmolB', 0, yt + 0.68, zf + 0.06, [[0.07, 0], [0.04, 0.06], [0.1, 0.16], [0.07, 0.24], [0, 0.34]], 8);
}

// --- Lucarna oval de zinc con marco de volutas; sistema local: centro en el origen, +Z hacia fuera, fondo hacia atrás
function lucarna(c, z, zb, { fino }) {
  const { O } = c, rx = 0.66, ry = 0.9, n = fino ? 28 : 16;
  const P = (a, e, d) => [(rx + e) * cos(a), (ry + e) * sin(a), d];
  const perfil = [[-0.04, zb], [-0.04, z + 0.06], [0.08, z + 0.2], [0.17, z + 0.16], [0.2, z + 0.06], [0.3, z + 0.1], [0.38, z - 0.02], [0.4, zb]];
  for (let i = 0; i < n; i++) { const a = (i * TAU) / n, b = ((i + 1) * TAU) / n; for (let j = 0; j + 1 < perfil.length; j++) { const [e0, d0] = perfil[j], [e1, d1] = perfil[j + 1]; O.quad('cu_zincL', P(a, e1, d1), P(b, e1, d1), P(b, e0, d0), P(a, e0, d0), j === 0 ? 0.6 : 1.1); }
    O.quad('cristal', [0, 0, z - 0.06], P(a, -0.02, z - 0.06), P(b, -0.02, z - 0.06), [0, 0, z - 0.06], 0.85); }
  barra(O, 'nogal', [-rx, 0, z - 0.02], [rx, 0, z - 0.02], 0.03); barra(O, 'nogal', [0, -ry, z - 0.02], [0, ry, z - 0.02], 0.03); if (fino) for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24, b = a + TAU / 24; barra(O, 'nogal', P(a, -0.36, z - 0.02), P(b, -0.36, z - 0.02), 0.022); }
  for (const s of [-1, 1]) { rizo(O, 'cu_zincL', s * 1.33, -0.62, z + 0.12, 0.4, s > 0 ? PI : 0, 1.25, -s, 0.125, 20); cadena(O, 'cu_zincL', [[s * 1.0, 0.55, z], [s * 1.15, 0.15, z + 0.02], [s * 1.04, -0.25, z + 0.04], [s * 1.2, -0.42, z + 0.04], [s * 1.33, -0.32, z + 0.12]], 0.1, 0.125); rizo(O, 'cu_zincL', s * 0.42, 1.34, z + 0.12, 0.29, s > 0 ? 0 : PI, 1.1, s, 0.095, 16); cadena(O, 'cu_zincL', [[s * 0.66, 1.34, z + 0.06], [s * 0.9, 1.0, z + 0.02], [s * 0.98, 0.56, z]], 0.095); }
  // Venera y remate arriba, faldón abajo
  for (let i = 0; i < 9; i++) { const a = PI * (i / 9), b = PI * ((i + 1) / 9), m = (a + b) / 2, p = (t, r, d) => [r * cos(t), 1.22 + r * 0.8 * sin(t), z + d]; O.quad('cu_zincL', p(m, 0.06, 0.16), p(a, 0.46, 0.1), p(m, 0.52, 0.2), p(b, 0.46, 0.1), i % 2 ? 1.2 : 0.95); O.quad('cu_zincL', p(b, 0.46, 0.1), p(m, 0.52, 0.2), p(a, 0.46, 0.1), p(m, 0.4, -0.3), 0.8); }
  O.lathe('cu_zincL', 0, 1.66, z + 0.05, [[0.09, 0], [0.05, 0.1], [0.14, 0.24], [0.08, 0.36], [0, 0.55]], 10);
  O.box('cu_zincL', 0, -1.5, z - 0.1, 1.9, 0.2, 0.55, { bevel: 0.05, skip: '' }); O.box('cu_zincL', 0, -1.72, z - 0.2, 1.4, 0.22, 0.4, { bevel: 0.04, skip: '' });
  rizo(O, 'cu_zincL', -0.22, -1.1, z + 0.14, 0.2, PI * 0.8, 1, 1, 0.05, 12); rizo(O, 'cu_zincL', 0.22, -1.1, z + 0.14, 0.2, PI * 0.2, 1, -1, 0.05, 12);
  for (let y = -1.15; y > -1.5; y -= 0.09) O.box('cu_zincL', 0, y, zb + (z - zb) / 2, 1.2, 0.09, z - zb, { skip: 'n' });
}

// =====================================================================================================================
function cupulaGrande(c, det, fino) {
  const { O } = c, g = cupulas.grande, cz = g.z, { a, b, y0 } = g, y1 = g.y1;
  const caras = [{ a: 0, h: b }, { a: H, h: a }, { a: PI, h: b }, { a: -H, h: a }].sort((p, q) => p.a - q.a);
  const C = cupula(c, { cx: 0, cz, caras, y0, y1, ins: 3.8, tau: 1.24, det, fino, centros: [0, 1, 2, 3], cuartos: [1, 3], ancho: 0.42 });
  // Zócalo de mármol con sus molduras y recuadros
  const P = C.P, path = camino(0, cz, P.anillo(-0.12));
  O.sweep('marmolB', path, 14.4, [[0.1, 0, 0.6], [0.1, 0.25], [0, 0.3, 0.8], [0, y0 - 14.4 - 0.5, 0.75], [0.08, y0 - 14.4 - 0.42], [0.08, y0 - 14.4 - 0.34, 0.6], [0.28, y0 - 14.4 - 0.2], [0.28, y0 - 14.4 - 0.08], [0.2, y0 - 14.4], [-0.25, y0 - 14.4 + 0.02]]);
  for (const s of [-1, 1]) { O.at(s * (a + 0.12), 0, cz, s * H, () => { for (let i = -3; i <= 3; i++) c.k.poner('p_mensula', i * 1.35, y0 - 0.66, 0, 0, 0.4, 0.42, 0.3); for (let i = -3; i < 3; i++) O.box('marmolB', i * 1.35 + 0.675, 15.55, 0.02, 0.85, 0.42, 0.05, { bevel: 0.02, skip: 'n', color: 1.06 }); });
    for (const t of [-1, 1]) { const x = s * (a + 0.02), z = cz + t * (b + 0.02); O.box('marmolB', x, y0 - 0.02, z, 0.5, 0.42, 0.5, { bevel: 0.05 }); O.lathe('marmolB', x, y0 + 0.4, z, [[0.24, 0], [0.27, 0.06], [0.1, 0.14], [0.22, 0.36], [0.24, 0.48], [0.1, 0.58], [0.06, 0.7], [0.11, 0.76], [0, 0.9]], 12); } }
  // Lucarnas ovales a los dos lados
  for (const s of [-1, 1]) { const yc = 19.6, e = C.enAltura(yc - 0.7), arriba = C.enAltura(yc + 1.3); O.at(0, yc, cz, s * H, () => lucarna(c, a - e.s + 0.2, a - arriba.s - 0.5, { fino })); }
  // Lucarnillas altas en los frentes
  for (const [ang, h] of [[0, b], [PI, b]]) for (const t of [-1.25, 1.25]) { const e = C.enAltura(22.9), alta = C.enAltura(23.6); O.at(0, 22.9, cz, ang, () => O.at(t, 0, h - e.s + 0.08, 0, () => lucarna(c, 0.04, (alta.s - e.s) * -3 - 0.4, { fino: false }), 0.33)); }
  // Guirnalda de plomo corrida bajo la plataforma
  const e = C.enAltura(24.45), alrededor = C.P.anillo(e.s - 0.02);
  O.sweep('cu_zincL', camino(0, cz, alrededor), 24.3, [[0, 0, 0.7], [0.09, 0.05], [0.09, 0.14], [0, 0.2]]);
  // Plataforma, crestería y remate piramidal
  const anillo = P.anillo(3.8 - 0.06), top = plataforma(c, 0, cz, anillo, y1, { vuelo: 0.4, fino, esquinas: 'cuerno', alto: 1.2 });
  const at = a - 3.8 - 0.55, bt = b - 3.8 - 0.3, punta = poligono([{ a: -H, h: at }, { a: 0, h: bt }, { a: H, h: at }, { a: PI, h: bt }]);
  O.sweep('cu_zincL', camino(0, cz, punta.anillo(-0.18)), top, [[0.06, 0], [0.06, 0.2], [0, 0.24], [0, 0.55], [0.14, 0.62], [0.14, 0.72], [-0.1, 0.74]]);
  for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) O.box('oscuroP', i * 0.62, top + 0.3, cz + s * (bt + 0.19), 0.3, 0.22, 0.04, { skip: 'n' });
  // Pirámide de faldones cóncavos
  const yp = top + 0.72, alto = 1.75, m = 4, f = (t) => ({ s: (bt - 0.22) * (1 - (1 - t) ** 2), y: yp + alto * t, ds: (bt - 0.22) * 2 * (1 - t), dy: alto });
  for (let i = 0; i < m; i++) { const [nx, nz] = punta.n[i]; gajo(O, 'cu_zinc', 1, 10, (u, t) => { const q = f(t), L = punta.vert((i + 3) % 4, q.s), R = punta.vert(i, q.s), x = L[0] + (R[0] - L[0]) * u, z = L[1] + (R[1] - L[1]) * u; return [x, q.y, cz + z, ...norm([nx * q.dy, q.ds, nz * q.dy]), x * nz - z * nx + 20, t * 2.1]; });
    nervio(O, 'cu_zincL', 10, (t) => { const q = f(t), v = punta.vert(i, q.s), d = norm([nx + punta.n[(i + 1) % 4][0], 0, nz + punta.n[(i + 1) % 4][1]]); return { p: [v[0], q.y, cz + v[1]], n: norm([d[0] * q.dy, q.ds, d[2] * q.dy]), s: [d[2], 0, -d[0]] }; }, 0.16, 0.07, 1.15); }
  const yr = yp + alto, ar = at - bt + 0.22;
  O.box('cu_zincL', 0, yr - 0.02, cz, 2 * ar + 0.1, 0.16, 0.56, { bevel: 0.05 });
  for (let i = 0; i < 4; i++) c.k.poner('cu_cresta', -ar + ((i + 0.5) * ar) / 2, yr + 0.12, cz, 0, ar / 2 / 0.44, 0.7, 1);
  for (const s of [-1, 1]) { O.lathe('cu_zincL', s * ar, yr + 0.1, cz, [[0.13, 0], [0.07, 0.16], [0.14, 0.3], [0.05, 0.44], [0, 0.66]], 10); }
  pinaculo(c, 0, cz, yr + 0.1, g.punta, 0.34);
}

function cupulaGemela(c, { cx, cz, angulos, apotemas }, det, fino) {
  const { O } = c, g = cupulas.norte, caras = angulos.map((d, i) => ({ a: (d * PI) / 180, h: apotemas[i] })).sort((p, q) => p.a - q.a), y0 = g.y0 + 0.25, y1 = g.y1;
  const C = cupula(c, { cx, cz, caras, y0, y1, ins: 1.95, tau: 1.2, det, fino, ancho: 0.34 });
  O.sweep('marmolB', camino(cx, cz, C.P.anillo(-0.05)), 14.4, [[0.06, 0, 0.6], [0.06, 1.3], [0.2, 1.42], [0.2, 1.56], [0.1, y0 - 14.4], [-0.2, y0 - 14.4 + 0.02]]);
  // Buhardillas hacia las dos fachadas y venera sobre el chaflán
  angulos.forEach((d, i) => {
    const h = apotemas[i], ang = (d * PI) / 180;
    O.at(cx, 0, cz, ang, () => {
      if (i === 0 || i === 2) { const e = C.enAltura(16.45), e2 = C.enAltura(18.3); buhardilla(c, h - e.s + 0.3, h - e2.s - 0.5, 16.45, { fino }); }
      else if (i === 1) { // la venera del chaflán la pone costados sobre el pretil; aquí, solo la lucarna de encima
        const e = C.enAltura(18.45), alta = C.enAltura(19.3); O.at(0, 18.45, h - e.s + 0.12, 0, () => lucarna(c, 0.04, (e.s - alta.s) * -2.2 - 0.6, { fino: false }), 0.42); }
    });
  });
  const anillo = C.P.anillo(1.9), top = plataforma(c, cx, cz, anillo, y1, { vuelo: 0.3, fino, esquinas: 'voluta' });
  // Casquete central y pináculo hasta la punta
  O.lathe('cu_zincL', cx, top, cz, [[0.62, 0], [0.64, 0.1], [0.5, 0.14], [0.52, 0.26], [0.4, 0.38], [0.2, 0.46], [0.16, 0.54]], 16);
  pinaculo(c, cx, cz, top + 0.5, g.punta + 0.35, 0.2);
}

// =====================================================================================================================
function torreReloj(c, ctx, det, fino) {
  const { O, k } = c, R = cupulas.reloj, { x, z } = R, eje = R.eje, seg = round(36 * det) + 12;
  // Basamento de mármol y tambor bajo de zinc
  O.lathe('marmolB', x, 14.35, z, [[3.5, 0], [3.5, 0.7], [3.62, 0.78], [3.62, 0.9], [3.45, 0.98], [3.45, 1.2], [3.62, 1.28], [3.62, 1.4], [3.35, 1.45]], seg);
  O.lathe('cu_zincL', x, 15.75, z, [[3.34, 0], [3.34, 0.12], [3.26, 0.16], [3.26, 0.4], [3.4, 0.46], [3.4, 0.56], [3.22, 0.62]], seg);
  // Cúpula circular de doble curvatura
  const y0 = 16.35, y1 = 18.75, tau = 1.26, r0 = 3.2, r1 = 1.75;
  const perf = (t) => { const a = tau * t, f = 0.16 * (1 - t) ** 5; return { r: r0 - ((r0 - r1) * (1 - cos(a))) / (1 - cos(tau)) + f, y: y0 + ((y1 - y0) * sin(a)) / sin(tau), dr: (-(r0 - r1) * sin(a) * tau) / (1 - cos(tau)) - 0.8 * (1 - t) ** 4, dy: ((y1 - y0) * cos(a) * tau) / sin(tau) }; };
  const arco = [0]; for (let i = 1; i <= 64; i++) { const a = perf((i - 1) / 64), b = perf(i / 64); arco.push(arco[i - 1] + hypot(b.r - a.r, b.y - a.y)); }
  const largo = (t) => { const q = t * 64, i = min(63, q | 0); return arco[i] + (arco[i + 1] - arco[i]) * (q - i); }, N = 10, nt = round(20 * det) + 6;
  for (let i = 0; i < N; i++) {
    const am = eje + (i * TAU) / N, da = TAU / N;
    gajo(O, 'cu_zinc', fino ? 7 : 3, nt, (u, t) => { const q = perf(t), a = am + (u - 0.5) * da, n = norm([sin(a) * q.dy, -q.dr, cos(a) * q.dy]); return [x + q.r * sin(a), q.y, z + q.r * cos(a), ...n, q.r * (u - 0.5) * da + 20, largo(t)]; });
    const a = am + da / 2, f = (t) => { const q = perf(t); return { p: [x + q.r * sin(a), q.y, z + q.r * cos(a)], n: norm([sin(a) * q.dy, -q.dr, cos(a) * q.dy]), s: [cos(a), 0, -sin(a)] }; };
    nervio(O, 'cu_zincL', nt, f, 0.24, 0.11, 1.12);
    for (const s of [-1, 1]) nervio(O, 'cu_zincL', nt, (t) => { const r = f(t); return { ...r, p: r.p.map((v, j) => v + r.s[j] * s * 0.18) }; }, 0.04, 0.04, 0.9);
    for (const t of [0.1, 0.34, 0.58, 0.82]) { const { p, n } = f(t); O.at(p[0] + n[0] * 0.12, p[1] + n[1] * 0.12, p[2] + n[2] * 0.12, atan2(n[0], n[2]), () => k.inclina(0, 0, 0, -asin(n[1]), () => k.poner('cu_estrella', 0, 0, 0, 0, 0.44), 'X')); }
  }
  // Clavos-estrella también en el tambor
  for (let i = 0; i < N; i++) { const a = eje + ((i + 0.5) * TAU) / N; k.poner('cu_estrella', x + 3.3 * sin(a), 16.03, z + 3.3 * cos(a), a, 0.3); }
  reloj(c, ctx, det, fino);
  // Balcón volado circular sobre ménsulas, con barandilla de forja
  O.lathe('cu_zincL', x, 18.6, z, [[1.7, 0], [1.95, 0.06], [1.95, 0.22], [1.8, 0.3], [1.86, 0.38], [2.62, 0.5], [2.66, 0.56], [2.66, 0.66], [2.74, 0.68], [2.74, 0.76], [1.2, 0.77]], seg, { ao: (i) => (i < 4 ? 0.75 : 1) });
  for (let i = 0; i < 16; i++) { const a = eje + ((i + 0.5) * TAU) / 16; k.poner('cu_mensula', x + 1.78 * sin(a), 18.42, z + 1.78 * cos(a), a, 0.7, 0.68, 0.8); }
  const yb = 19.36, nr = 56; for (let i = 0; i < nr; i++) { const a = (i * TAU) / nr; k.poner('cu_reja', x + 2.62 * sin(a), yb, z + 2.62 * cos(a), a, (TAU * 2.62) / nr / 0.3, 1, 1); }
  O.lathe('hierro', x, yb + 0.74, z, [[2.57, 0], [2.67, 0], [2.67, 0.055], [2.57, 0.055], [2.57, 0]], seg);
  // Segundo cuerpo: tambor de ocho lados con pilastrillas, ventanas y balconcillos semicirculares
  const ang8 = (i) => eje + (i * PI) / 4, oct = (r) => Array.from({ length: 8 }, (_, i) => [x + (r / cos(PI / 8)) * sin(ang8(i) + PI / 8), z + (r / cos(PI / 8)) * cos(ang8(i) + PI / 8)]);
  const anilloOct = (mat, r, y, prof) => O.sweep(mat, linePath(oct(r), true), y, prof, { smooth: false });
  anilloOct('cu_zincL', 1.2, 19.36, [[0.12, 0], [0.12, 0.14], [0.02, 0.2], [0, 1.02], [0.1, 1.08], [0.24, 1.18], [0.24, 1.26], [-0.15, 1.28]]);
  for (let i = 0; i < 8; i++) O.at(x, 0, z, ang8(i), () => {
    const half = 1.2 * Math.tan(PI / 8);
    for (const s of [-1, 1]) O.box('cu_zincL', s * (half - 0.04), 19.55, 1.21, 0.12, 0.85, 0.09, { bevel: 0.02, skip: 'bn', color: 1.15 });
    if (i % 2) { O.box('cristal', 0, 19.66, 1.19, 0.34, 0.6, 0.06, { skip: 'nb', color: 0.8 }); c.k.aro(0, 20.26, 1.24, 0.21, 0.05, 'cu_zincL', 12); barra(O, 'cu_zincL', [0, 19.66, 1.23], [0, 20.26, 1.23], 0.018); }
    else {
      // Balconcillo semicircular: peana gallonada, losa y balaustres
      O.lathe('cu_zincL', 0, 19.72, 1.2, [[0.06, 0], [0.2, 0.1], [0.34, 0.24], [0.56, 0.5], [0.66, 0.58], [0.66, 0.7], [0.6, 0.72], [0, 0.72]], 16, { from: -H, to: H });
      for (let j = 0; j <= 8; j++) { const a = -H + 0.1 + (j * (PI - 0.2)) / 8; cadena(O, 'cu_zincL', [[0.1 * sin(a), 19.76, 1.2 + 0.1 * cos(a)], [0.32 * sin(a), 19.94, 1.2 + 0.32 * cos(a)], [0.58 * sin(a), 20.22, 1.2 + 0.58 * cos(a)]], 0.018, 0.035); }
      for (let j = 0; j < 6; j++) { const a = -H + ((j + 0.5) * PI) / 6; k.poner('cu_balaustre', 0.57 * sin(a), 20.44, 1.2 + 0.57 * cos(a), a, 0.3, 0.42, 0.3); }
      O.lathe('cu_zincL', 0, 20.86, 1.2, [[0.5, 0], [0.67, 0], [0.67, 0.09], [0.5, 0.09], [0.5, 0]], 16, { from: -H, to: H });
    }
  });
  // Linterna abierta: suelo, columnillas, antepecho, arcos y entablamento
  anilloOct('cu_zincL', 1.12, 20.6, [[0.04, 0], [0.16, 0.06], [0.16, 0.18], [-1.12, 0.2]]);
  const rc = 1.04, yc = 20.8, hc = 1.95, vert = oct(rc);
  for (let i = 0; i < 8; i++) {
    const [px, pz] = vert[i], [qx, qz] = vert[(i + 1) % 8];
    k.columna(px, pz, yc, hc, 0.17, { liso: true, capitel: false, mat: 'cu_zincL' });
    const mx = (px + qx) / 2, mz = (pz + qz) / 2, yaw = ang8(i + 1), l = hypot(qx - px, qz - pz);
    O.at(mx, 0, mz, yaw, () => {
      // Arco entre columnas
      const Ra = l / 2 - 0.08, ya = yc + hc - Ra - 0.06, n = 8; for (let j = 0; j < n; j++) { const A = PI - (PI * j) / n, B = A - PI / n, p = [Ra * cos(A), ya + Ra * sin(A)], q = [Ra * cos(B), ya + Ra * sin(B)]; for (const [zz, s] of [[0.04, 1], [-0.04, -1]]) { const cara = [[...p, zz], [...q, zz], [q[0], yc + hc, zz], [p[0], yc + hc, zz]]; O.quad('cu_zincL', ...(s > 0 ? cara : cara.reverse())); } O.quad('cu_zincL', [...p, -0.04], [...q, -0.04], [...q, 0.04], [...p, 0.04], 0.7); }
      if (i % 2 === 1) { O.box('cu_zincL', 0, yc + 0.5, 0, l - 0.1, 0.07, 0.1, { bevel: 0.02, skip: '' }); for (let j = 0; j < 3; j++) k.poner('cu_balaustre', (j - 1) * 0.2, yc, 0, 0, 0.26, 0.5, 0.26); }
    });
  }
  anilloOct('cu_zincL', 1.1, yc + hc, [[0, 0, 0.7], [0.05, 0.04], [0.05, 0.22], [0.12, 0.28], [0.36, 0.4], [0.36, 0.5], [0.42, 0.56], [0.42, 0.62], [-0.1, 0.66]]);
  O.lathe('oscuroP', x, yc + hc - 0.02, z, [[0, 0], [1.02, 0.01]], 8);
  O.lathe('cu_zincL', x, yc + hc, z, [[0, 0.0], [1.0, -0.005]], 16);
  for (let i = 0; i < 8; i++) { const [px, pz] = oct(1.36)[i]; O.lathe('cu_zincL', px, 23.4, pz, [[0.1, 0], [0.11, 0.06], [0.05, 0.11], [0.09, 0.22], [0.05, 0.3], [0, 0.42]], 8); }
  // Cupulín bulboso con gallones y farol en lo alto
  const bulbo = [[1.14, 0], [1.14, 0.1], [0.92, 0.14], [0.9, 0.26], [1.02, 0.46], [1.0, 0.66], [0.78, 0.9], [0.48, 1.06], [0.3, 1.16], [0.24, 1.3], [0.34, 1.34], [0.34, 1.42], [0.16, 1.5], [0.13, 1.62]];
  O.lathe('cu_zincL', x, 23.4, z, bulbo, 32);
  for (let i = 0; i < 8; i++) { const a = ang8(i) + PI / 8, s = [cos(a), 0, -sin(a)]; const pts = bulbo.slice(2, 10); nervio(O, 'cu_zincL', pts.length - 1, (t) => { const j = round(t * (pts.length - 1)), [r, y] = pts[j], A = pts[max(0, j - 1)], B = pts[min(pts.length - 1, j + 1)]; return { p: [x + r * sin(a), 23.4 + y, z + r * cos(a)], n: norm([sin(a) * (B[1] - A[1]), A[0] - B[0], cos(a) * (B[1] - A[1])]), s }; }, 0.11, 0.06, 1.15); }
  // Pináculo y veleta que gira
  pinaculo({ O }, x, z, 24.95, 26.35, 0.19);
  const grupo = new T.Group(); grupo.position.set(x, 26.35, z); ctx.techo.grupo.add(grupo);
  { const P = new Obra(); barra(P, 'hierro', [0, -0.3, 0], [0, 0.25, 0], 0.012, 0.008, true); barra(P, 'oro', [-0.42, 0, 0], [0.42, 0, 0], 0.012); for (const s of [-1, 1]) { P.quad('oro', [-0.42, -0.02 * s, 0.001 * s], [-0.42, 0.14, 0.001 * s], [-0.18, 0, 0.001 * s], [-0.18, 0, 0.001 * s]); }
    P.quad('oro', [-0.42, -0.02, 0], [-0.18, 0, 0], [-0.42, 0.14, 0], [-0.42, 0.14, 0]); P.quad('oro', [0.42, 0, 0.001], [0.26, 0.07, 0.001], [0.26, -0.07, 0.001], [0.26, -0.07, 0.001]); P.quad('oro', [0.42, 0, -0.001], [0.26, -0.07, -0.001], [0.26, 0.07, -0.001], [0.26, 0.07, -0.001]);
    P.lathe('oro', 0, 0.2, 0, [[0.012, 0], [0.04, 0.035], [0, 0.09]], 8); P.meshes(ctx.mats, grupo); }
  ctx.reloj.push((t) => { grupo.rotation.y = 2.2 + 0.5 * sin(t * 0.13) + 0.16 * sin(t * 0.7); });
  // Campana de bronce colgada en la linterna: oscila al dar la hora
  const campana = new T.Group(); campana.position.set(x, 22.5, z); campana.rotation.order = 'YXZ'; campana.rotation.y = eje; ctx.techo.grupo.add(campana);
  { const P = new Obra(); P.box('nogal', 0, 0.02, 0, 0.95, 0.16, 0.18, { bevel: 0.04, skip: '' }); P.lathe('laton', 0, -0.86, 0, [[0.47, 0], [0.49, 0.04], [0.43, 0.1], [0.34, 0.24], [0.28, 0.46], [0.26, 0.62], [0.2, 0.74], [0.09, 0.8], [0.07, 0.9], [0, 0.9]], 24); P.lathe('laton', 0, -0.86, 0, [[0.2, 0.55], [0.3, 0.2], [0.44, 0.0], [0.47, 0]], 24); barra(P, 'hierro', [0, -0.3, 0], [0, -0.86, 0], 0.025); P.lathe('hierro', 0, -0.96, 0, [[0, 0], [0.08, 0.05], [0, 0.12]], 8); P.meshes(ctx.mats, campana); }
  for (const s of [-1, 1]) O.at(x, 0, z, eje, () => barra(O, 'nogal', [s * 0.5, 22.6, 0], [s * 1.0, 22.6, 0], 0.05));
  k.poner('cu_roblon', x, 22.78, z, 0, 0.14);
  // Se balancea a compás de las campanadas que suenan: un badajazo en cada extremo, con arranque y reposo suaves
  ctx.reloj.push((t) => { const { hora, inicio } = golpesEn(t), d = t - inicio, fin = (hora - 1) * GOLPE_HORA, fuerza = max(0, min(1, (d + 2) / 2, (fin + 4 - d) / 4)); campana.rotation.x = 0.42 * fuerza * cos((PI * d) / GOLPE_HORA); });
}

// Reloj: peana de mármol, marco tallado, esfera encendida, números romanos y manecillas animadas
function reloj(c, ctx, det, fino) {
  const { O, k } = c, R = cupulas.reloj, ey = R.esfera.y, r = R.esfera.r, rm = 3.55;
  O.at(R.x, 0, R.z, R.eje, () => {
    // Edículo que une el marco con la cúpula, con remate curvo
    const w = 1.1, n = 16; O.box('marmolB', 0, 14.75, (rm + 2.2) / 2, 2 * w, ey - 14.75, rm - 2.2, { bevel: 0.05, skip: 'bt' });
    for (let i = 0; i < n; i++) { const A = PI - (PI * i) / n, B = A - PI / n, p = [w * cos(A), ey + w * sin(A)], q = [w * cos(B), ey + w * sin(B)]; O.quad('marmolB', [0, ey, rm], [0, ey, rm], [...q, rm], [...p, rm]); O.quad('marmolB', [...p, rm], [...q, rm], [...q, 2.2], [...p, 2.2], 1.05); }
    for (const s of [-1, 1]) { O.box('marmolB', s * 1.22, 14.75, rm - 0.3, 0.3, 1.0, 0.5, { bevel: 0.05 }); O.lathe('marmolB', s * 1.22, 15.75, rm - 0.3, [[0.16, 0], [0.08, 0.1], [0.15, 0.3], [0.06, 0.4], [0, 0.55]], 10); }
    O.box('marmolB', 0, 14.75, rm + 0.02, 2.2, 0.2, 0.3, { bevel: 0.05, skip: '' });
    O.lathe('marmolB', 0, ey + w + 0.08, rm - 0.15, [[0.2, 0], [0.11, 0.08], [0.2, 0.22], [0.09, 0.32], [0, 0.46]], 12);
    k.poner('p_marcoreloj', 0, ey, rm, 0, 1);
    // Aro propio de la esfera y la esfera
    const m = 48; for (let i = 0; i < m; i++) { const a = (i * TAU) / m, b = a + TAU / m, P = (t, q, d) => [q * cos(t), ey + q * sin(t), rm + d];
      for (const [q0, d0, q1, d1] of [[r, 0.14, r + 0.03, 0.2], [r + 0.03, 0.2, r + 0.08, 0.19], [r + 0.08, 0.19, r + 0.1, 0.02]]) O.quad('laton', P(a, q1, d1), P(b, q1, d1), P(b, q0, d0), P(a, q0, d0));
      O.quad('esfera', [0, ey, rm + 0.13], P(a, r, 0.13), P(b, r, 0.13), [0, ey, rm + 0.13], 0.62); }
    // Minutero dibujado: dos filetes, sesenta rayas y los doce números romanos
    const zz = rm + 0.134, trazo = (a, r0, r1, g, desv = 0) => { const s = sin(a), co = cos(a), P = (q, l) => [s * q + co * (desv + l), ey + co * q - s * (desv + l), zz]; O.quad('cu_negro', P(r0, -g / 2), P(r0, g / 2), P(r1, g / 2), P(r1, -g / 2), 0.6); };
    for (const q of [r * 0.965, r * 0.875, r * 0.56]) for (let i = 0; i < 60; i++) { const a = (i * TAU) / 60, b = a + TAU / 60; O.quad('cu_negro', [(q - 0.006) * sin(a), ey + (q - 0.006) * cos(a), zz], [(q + 0.004) * sin(a), ey + (q + 0.004) * cos(a), zz], [(q + 0.004) * sin(b), ey + (q + 0.004) * cos(b), zz], [(q - 0.006) * sin(b), ey + (q - 0.006) * cos(b), zz], 0.6); }
    for (let i = 0; i < 60; i++) trazo((i * TAU) / 60, r * 0.885, r * 0.955, i % 5 ? 0.008 : 0.024);
    const ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], q0 = r * 0.61, q1 = r * 0.835;
    ROM.forEach((t, i) => {
      const a = (i * TAU) / 12, anchos = [...t].map((l) => (l === 'I' ? 0.034 : 0.072)), total = anchos.reduce((s, v) => s + v, 0); let u = -total / 2;
      [...t].forEach((l, j) => { const mm = u + anchos[j] / 2; u += anchos[j];
        const raya = (u0, u1, g) => { const s = sin(a), co = cos(a), P = (q, d) => [s * q + co * d, ey + co * q - s * d, zz + 0.001]; O.quad('cu_negro', P(q0, mm + u0 - g / 2), P(q0, mm + u0 + g / 2), P(q1, mm + u1 + g / 2), P(q1, mm + u1 - g / 2), 0.55); };
        if (l === 'I') raya(0, 0, 0.024); else if (l === 'V') { raya(0, -0.024, 0.028); raya(0, 0.024, 0.015); } else { raya(-0.024, 0.024, 0.028); raya(0.024, -0.024, 0.015); } });
      for (const q of [q0, q1]) { const s = sin(a), co = cos(a), P = (qq, d) => [s * qq + co * d, ey + co * qq - s * d, zz + 0.001]; O.quad('cu_negro', P(q - 0.008, -total / 2), P(q - 0.008, total / 2), P(q + 0.008, total / 2), P(q + 0.008, -total / 2), 0.55); }
    });
  });
  // Manecillas
  const base = new T.Group(); base.position.set(R.x + (rm + 0.15) * sin(R.eje), ey, R.z + (rm + 0.15) * cos(R.eje)); base.rotation.y = R.eje; ctx.techo.grupo.add(base);
  const aguja = (largo, ancho, d, horaria) => { const g = new T.Group(), P = new Obra(); g.position.z = d; base.add(g);
    const q = (a, b, cc, e) => P.quad('cu_negro', [a[0], a[1], 0], [b[0], b[1], 0], [cc[0], cc[1], 0], [e[0], e[1], 0], 0.45);
    q([-ancho * 0.6, -0.16], [ancho * 0.6, -0.16], [ancho, 0.02], [-ancho, 0.02]); q([-ancho, 0.02], [ancho, 0.02], [ancho * 0.45, largo * 0.72], [-ancho * 0.45, largo * 0.72]);
    if (horaria) { for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14, b = a + TAU / 14, cy = largo * 0.74, p = (t, rr) => [rr * cos(t), cy + rr * sin(t)]; q(p(a, 0.035), p(a, 0.072), p(b, 0.072), p(b, 0.035)); } q([-ancho * 0.8, largo * 0.8], [ancho * 0.8, largo * 0.8], [0, largo], [0, largo]); }
    else q([-ancho * 0.45, largo * 0.72], [ancho * 0.45, largo * 0.72], [0.004, largo], [-0.004, largo]);
    P.lathe('laton', 0, 0, 0, [[0, 0]], 3); if (!horaria) { for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12, b = a + TAU / 12; P.quad('laton', [0, 0, 0.012], [0.05 * cos(a), 0.05 * sin(a), 0.008], [0.05 * cos(b), 0.05 * sin(b), 0.008], [0, 0, 0.012]); } }
    P.lots.forEach((l, n) => { if (!l.i.length) P.lots.delete(n); }); P.meshes(ctx.mats, g); return g; };
  const hh = aguja(r * 0.56, 0.048, 0, true), mm = aguja(r * 0.92, 0.034, 0.018, false);
  const pon = (t) => { const m = horaEn(t); mm.rotation.z = -((m % 60) / 60) * TAU; hh.rotation.z = -((m % 720) / 720) * TAU; };
  pon(0); ctx.reloj.push(pon);
}

// =====================================================================================================================
// Tejados. Cada faldón es el trozo de planta más cercano a una fachada, entre dos distancias al alero: limatesas exactas.
const TEJA = new T.Color(0.74, 0.98, 1.0), ALERO = 0.8, CUMBRE = 5.0, PATIO = 8.6, Y_ALERO = 14.6, Y_CUMBRE = 17.2, Y_PATIO = 15.0;
function recorta(pol, a, b, c) { // deja la parte con a·x + b·z <= c
  const r = []; for (let i = 0; i < pol.length; i++) { const p = pol[i], q = pol[(i + 1) % pol.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c; if (dp <= 1e-9) r.push(p); if (dp * dq < -1e-12) { const t = dp / (dp - dq); r.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return r;
}
function planoTejado() {
  const P = envolvente(6), lados = P.map((a, i) => { const b = P[(i + 1) % P.length], l = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return { a, b, nx, nz, l, k: nx * a[0] + nz * a[1] }; });
  const dist = (s, x, z) => s.k - s.nx * x - s.nz * z; // hacia dentro
  // d_i <= d_j  ⇔  (k_i - n_i·p) <= (k_j - n_j·p)  ⇔  (n_j - n_i)·p <= k_j - k_i
  const cara = (i, d0, d1) => { const s = lados[i]; let p = [[-60, -70], [60, -70], [60, 20], [-60, 20]]; p = recorta(p, s.nx, s.nz, s.k - d0); p = recorta(p, -s.nx, -s.nz, d1 - s.k); lados.forEach((o, j) => { if (j !== i && p.length) p = recorta(p, o.nx - s.nx, o.nz - s.nz, o.k - s.k); }); return p; };
  const dentro = (d) => { let p = [[-60, -70], [60, -70], [60, 20], [-60, 20]]; for (const s of lados) p = recorta(p, s.nx, s.nz, s.k - d); return p; };
  return { lados, dist, cara, dentro };
}
const plano = (O, mat, pol, f, uv, color = 1) => { for (let i = 1; i + 1 < pol.length; i++) { let [a, b, c] = [pol[0], pol[i], pol[i + 1]]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b]; O.quad(mat, f(a), f(b), f(c), f(c), color, 1, [uv(a), uv(b), uv(c), uv(c)]); } };

function tejados(c, ctx, det, fino) {
  const { O, k } = c, Q = planoTejado(), rnd = k.rnd;
  const caballetes = [];
  Q.lados.forEach((s, i) => {
    const u = (p) => (p[0] - s.a[0]) * s.nz - (p[1] - s.a[1]) * s.nx;
    for (const [d0, d1, y0, y1] of [[ALERO, CUMBRE, Y_ALERO, Y_CUMBRE], [CUMBRE, PATIO, Y_CUMBRE, Y_PATIO]]) {
      const pend = (y1 - y0) / (d1 - d0), yy = (p) => y0 + (Q.dist(s, ...p) - d0) * pend, factor = sqrt(1 + pend * pend);
      let trozos = [Q.cara(i, d0, d1)];
      // Recorte del cuerpo central: delante de z = -6 y entre x = ±10 hay azotea
      if (d0 === ALERO && abs(s.nz - 1) < 0.01) { const p = trozos[0]; trozos = [recorta(p, 1, 0, -10.02), recorta(p, -1, 0, -10.02), recorta(recorta(recorta(p, -1, 0, 10.02), 1, 0, 10.02), 0, 1, -6)]; }
      for (const p of trozos) if (p.length > 2) plano(O, 'tejaP', p, (q) => [q[0], yy(q), q[1]], (q) => [u(q), (y1 > y0 ? Q.dist(s, ...q) : 20 - Q.dist(s, ...q)) * factor], TEJA);
    }
    // Cumbrera y limatesas salen de los bordes de cada faldón
    const p = Q.cara(i, ALERO, CUMBRE);
    for (let j = 0; j < p.length; j++) {
      const a = p[j], b = p[(j + 1) % p.length], da = Q.dist(s, ...a), db = Q.dist(s, ...b), l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue;
      const alt3 = (d) => Y_ALERO + ((d - ALERO) * (Y_CUMBRE - Y_ALERO)) / (CUMBRE - ALERO);
      if (abs(da - CUMBRE) < 0.01 && abs(db - CUMBRE) < 0.01) caballetes.push([[a[0], Y_CUMBRE, a[1]], [b[0], Y_CUMBRE, b[1]], true]);
      else if (abs(da - db) > 0.3) caballetes.push([[a[0], alt3(da), a[1]], [b[0], alt3(db), b[1]], false]);
    }
    const p2 = Q.cara(i, CUMBRE, PATIO);
    for (let j = 0; j < p2.length; j++) { const a = p2[j], b = p2[(j + 1) % p2.length], da = Q.dist(s, ...a), db = Q.dist(s, ...b); if (hypot(b[0] - a[0], b[1] - a[1]) < 0.05 || abs(da - db) < 0.3) continue; const h = (d) => Y_CUMBRE + ((d - CUMBRE) * (Y_PATIO - Y_CUMBRE)) / (PATIO - CUMBRE); barra(O, 'cu_zincL', [a[0], h(da) - 0.01, a[1]], [b[0], h(db) - 0.01, b[1]], 0.07); }
  });
  // Tejas de caballete: media caña por piezas solapadas
  const vistos = new Set();
  for (const [a, b, alto] of caballetes) {
    const key = [a, b].map((p) => p.map((v) => v.toFixed(1)).join()).sort().join('|'); if (vistos.has(key)) continue; vistos.add(key);
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = hypot(dx, dy, dz), n = max(1, round(L / 0.42)), yaw = atan2(dx, dz), inc = -atan2(dy, hypot(dx, dz));
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, tono = 0.8 + rnd() * 0.35; O.at(a[0] + dx * t, a[1] + dy * t + 0.02, a[2] + dz * t, yaw, () => k.inclina(0, 0, 0, inc - 0.035, () => { const w = L / n / 2 + 0.03; for (let j = 0; j < 5; j++) { const A = -H + (j * PI) / 5, B = A + PI / 5, p = (g, z) => [0.17 * sin(g), 0.14 * cos(g) - 0.02, z]; O.quad('cu_ceramica', p(A, w), p(B, w), p(B, -w), p(A, -w), tono); O.quad('cu_ceramica', p(A, w), p(A, w), [0, 0, w], p(B, w), tono * 0.7); } }, 'X')); }
    // Crestería calada sobre las cumbreras
    if (alto) { const m = max(1, round(L / 0.42)); for (let i = 0; i < m; i++) { const t = (i + 0.5) / m, x = a[0] + dx * t, z = a[2] + dz * t; if (cercaCupula(x, z, 3.5)) continue; k.poner('cu_crestaC', x, Y_CUMBRE + 0.12, z, atan2(-dz, dx), L / m / 0.4, 1, 1); } }
  }
  for (const [a, b, alto] of caballetes) if (alto) for (const p of [a, b]) if (!cercaCupula(p[0], p[2], 3.8)) O.lathe('cu_ceramica', p[0], Y_CUMBRE, p[2], [[0.2, 0], [0.14, 0.2], [0.21, 0.34], [0.11, 0.48], [0.07, 0.62], [0.13, 0.72], [0, 0.95]], 10);
  // Canalón de plomo entre la cornisa y el arranque de la teja
  const ani = Q.dentro(ALERO); if (areaS(ani) < 0) ani.reverse();
  O.sweep('cu_zincL', linePath(ani, true), Y_ALERO - 0.14, [[0.5, 0], [0.5, 0.12], [0.06, 0.1], [0.05, 0.2], [-0.04, 0.2]], { smooth: false });
  // Azotea del patio central, de plomo con juntas
  const patio = Q.dentro(PATIO); plano(O, 'cu_zincL', patio, (p) => [p[0], Y_PATIO, p[1]], (p) => p, 0.78);
  for (let x = -24; x < 24; x += 1.6) { let z0 = 1e9, z1 = -1e9; for (let i = 0; i < patio.length; i++) { const a = patio[i], b = patio[(i + 1) % patio.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const z = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); z0 = min(z0, z); z1 = max(z1, z); } } if (z1 > z0 + 0.3) O.box('cu_zincL', x, Y_PATIO, (z0 + z1) / 2, 0.07, 0.05, z1 - z0 - 0.1, { bevel: 0.02 }); }
  // Claraboyas menores y casetones de la azotea
  const lucero = (x, z, yaw, w, l) => O.at(x, Y_PATIO, z, yaw, () => { O.box('marmolB', 0, 0, 0, w + 0.24, 0.34, l + 0.24, { bevel: 0.05 }); const y0 = 0.34, y1 = 0.34 + w * 0.3; for (const s of [-1, 1]) { const a = [[s * w / 2, y0, l / 2], [s * w / 2, y0, -l / 2], [0, y1, -l / 2], [0, y1, l / 2]]; O.quad('cristal', ...(s > 0 ? a : [a[1], a[0], a[3], a[2]]), 0.42); const q = [[-w / 2, y0, s * l / 2], [w / 2, y0, s * l / 2], [0, y1, s * l / 2], [0, y1, s * l / 2]]; O.quad('cristal', ...(s > 0 ? q : [q[1], q[0], q[2], q[2]]), 0.35); }
    const n = round(l / 0.4); for (let i = 0; i <= n; i++) { const z = -l / 2 + (i * l) / n; for (const s of [-1, 1]) barra(O, 'cu_forja', [s * w / 2, y0 + 0.015, z], [0, y1 + 0.015, z], 0.028); } barra(O, 'cu_zincL', [0, y1 + 0.02, -l / 2 - 0.05], [0, y1 + 0.02, l / 2 + 0.05], 0.06, 0.06, true); });
  lucero(-13.5, -13.6, H, 1.5, 3.2); lucero(13.6, -14.2, 1.1, 1.4, 3); lucero(2.6, -27.5, 0, 1.6, 3.4); lucero(-5.5, -23.2, H, 1.2, 2);
  for (const [x, z, a] of [[-9, -17, 0.3], [9.5, -21, -0.5], [-2.5, -31, 0.1], [7.5, -33, 0.8], [-17, -12, 0]]) O.at(x, Y_PATIO, z, a, () => { O.box('rosada', 0, 0, 0, 1.1, 0.5, 0.9, { bevel: 0.03 }); O.box('cu_zincL', 0, 0.5, 0, 1.24, 0.1, 1.04, { bevel: 0.04 }); O.box('nogal', 0, 0.06, 0.46, 0.5, 0.36, 0.04, { skip: 'n' }); });
  // Azotea del cuerpo central y muros de cierre hacia las alas
  O.quad('cu_zincL', [-9.9, 15.72, -0.55], [9.9, 15.72, -0.55], [9.9, 15.72, -6], [-9.9, 15.72, -6], 0.75);
  for (let x = -9; x <= 9; x += 1.5) O.box('cu_zincL', x, 15.72, -3.3, 0.07, 0.05, 5.3, { bevel: 0.02 });
  for (const s of [-1, 1]) {
    O.quad('marmolS', ...(s > 0 ? [[10.02, 14.3, -3.68], [10.02, 14.3, -6], [10.02, 15.72, -6], [10.02, 15.72, -3.68]] : [[-10.02, 14.3, -6], [-10.02, 14.3, -3.68], [-10.02, 15.72, -3.68], [-10.02, 15.72, -6]]));
    O.box('marmolB', s * 10.0, 15.62, -4.9, 0.24, 0.2, 2.4, { bevel: 0.04 });
  }
  O.quad('marmolS', [10.02, 14.3, -6], [-10.02, 14.3, -6], [-10.02, 15.72, -6], [10.02, 15.72, -6]); O.box('marmolB', 0, 15.62, -6, 20.3, 0.2, 0.24, { bevel: 0.04 });
  // Chimeneas
  const chimenea = (x, z, yaw, w) => { const i = Q.lados.reduce((m, s, j) => (Q.dist(s, x, z) < Q.dist(Q.lados[m], x, z) ? j : m), 0), d = Q.dist(Q.lados[i], x, z), y = d < CUMBRE ? Y_ALERO + ((d - ALERO) * (Y_CUMBRE - Y_ALERO)) / (CUMBRE - ALERO) : Y_CUMBRE + ((d - CUMBRE) * (Y_PATIO - Y_CUMBRE)) / (PATIO - CUMBRE), top = Y_CUMBRE + 0.85;
    O.at(x, 0, z, yaw, () => { O.box('rosada', 0, y - 0.6, 0, w, top - y + 0.6, 0.62, { bevel: 0.02 }); O.box('marmolB', 0, y + 0.25, 0, w + 0.14, 0.12, 0.76, { bevel: 0.03 }); O.box('marmolB', 0, top - 0.16, 0, w + 0.1, 0.09, 0.72, { bevel: 0.02 }); O.box('marmolB', 0, top, 0, w + 0.24, 0.15, 0.86, { bevel: 0.05 });
      for (let j = 0; j < 3; j++) O.lathe('cu_ceramica', (j - 1) * w * 0.3, top + 0.15, 0, [[0.13, 0], [0.09, 0.08], [0.1, 0.34], [0.14, 0.37], [0.14, 0.42], [0.08, 0.42]], 10); }); };
  for (const [li, us, d] of [['f', -17.5, 3.4], ['f', 16, 6.6], ['p', 0.33, 3.3], ['p', 0.62, 6.7], ['s', 0.3, 3.4], ['s', 0.55, 6.6], ['s', 0.73, 3.3]]) {
    if (li === 'f') chimenea(us, -3.68 - d, 0, 1.15);
    else { const s = li === 'p' ? Q.lados.reduce((m, o) => (o.nx > 0.85 && o.nz < 0 ? o : m)) : Q.lados.reduce((m, o) => (o.nx < -0.6 && o.nz < -0.6 && o.l > 10 ? o : m)); const x = s.a[0] + (s.b[0] - s.a[0]) * us - s.nx * d, z = s.a[1] + (s.b[1] - s.a[1]) * us - s.nz * d; chimenea(x, z, atan2(s.nx, s.nz), 1.15); }
  }
  claraboya(c, fino);
}
const areaS = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + (b[0] - a[0]) * (b[1] + a[1]); }, 0) > 0 ? 1 : -1;
const cercaCupula = (x, z, m) => (abs(x) < cupulas.grande.a + 0.3 && z > cupulas.grande.z - cupulas.grande.b - 0.3) || GEMELAS.some((g) => hypot(x - g.cx, z - g.cz) < m) || hypot(x - cupulas.reloj.x, z - cupulas.reloj.z) < m;

// Linterna baja de hierro y cristal encima de la escalera
function claraboya(c, fino) {
  const { O, k } = c, cl = escalera.claraboya, x = cl.x, z0 = cl.z0, z1 = -13.9, zm = (z0 + z1) / 2, L = z1 - z0, y0 = Y_PATIO, ya = 16.15, yc = 17.3;
  // Zócalo moldurado
  O.sweep('marmolB', linePath([[-x, z1], [x, z1], [x, z0], [-x, z0]], true), y0, [[0.1, 0, 0.6], [0.1, 0.16], [0, 0.22], [0, 0.55], [0.08, 0.6], [0.14, 0.68], [0.14, 0.76], [-0.1, 0.78]], { smooth: false });
  // Antepecho vidriado
  const lado = (ax, az, bx, bz, n) => { const yaw = atan2(-(bz - az), bx - ax), l = hypot(bx - ax, bz - az); O.at((ax + bx) / 2, 0, (az + bz) / 2, yaw, () => { O.quad('cristal', [-l / 2, y0 + 0.76, -0.04], [l / 2, y0 + 0.76, -0.04], [l / 2, ya, -0.04], [-l / 2, ya, -0.04], 0.75); for (let i = 0; i <= n; i++) O.box('hierro', -l / 2 + (l * i) / n, y0 + 0.76, 0, 0.07, ya - y0 - 0.76, 0.09, { skip: 'bt' }); O.box('cu_zincL', 0, ya - 0.04, 0.02, l + 0.1, 0.13, 0.2, { bevel: 0.03, skip: '' }); }); };
  lado(-x, z1, x, z1, 12); lado(x, z1, x, z0, 8); lado(x, z0, -x, z0, 12); lado(-x, z0, -x, z1, 8);
  // Vidrieras a cuatro aguas con la cumbrera a lo largo de x
  const xr = x - L / 2 + 0.3, B = [[-x, ya + 0.06, z1], [x, ya + 0.06, z1], [x, ya + 0.06, z0], [-x, ya + 0.06, z0]], R0 = [-xr, yc, zm], R1 = [xr, yc, zm];
  const vidrio = (a, b, cc, d, n) => { O.quad('cristal', a, b, cc, d, 0.62); const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t); for (let i = 0; i <= n; i++) barra(O, 'hierro', mix(a, b, i / n), mix(d, cc, i / n), 0.035); for (const t of [0.5]) barra(O, 'hierro', mix(a, d, t), mix(b, cc, t), 0.028); };
  vidrio(B[0], B[1], R1, R0, 14); vidrio(B[2], B[3], R0, R1, 14); vidrio(B[1], B[2], R1, R1, 6); vidrio(B[3], B[0], R0, R0, 6);
  for (const [a, b] of [[B[0], R0], [B[1], R1], [B[2], R1], [B[3], R0], [R0, R1]]) barra(O, 'cu_zincL', a, b, 0.08);
  const n = round((2 * xr) / 0.42); for (let i = 0; i < n; i++) k.poner('cu_cresta', -xr + ((i + 0.5) * 2 * xr) / n, yc + 0.06, zm, 0, (2 * xr) / n / 0.44, 0.6, 1);
  for (const s of [-1, 1]) O.lathe('cu_zincL', s * xr, yc, zm, [[0.14, 0], [0.08, 0.2], [0.16, 0.36], [0.06, 0.5], [0, 0.85]], 10);
  for (const [px, pz] of [[-x, z0], [x, z0], [x, z1], [-x, z1]]) O.lathe('cu_zincL', px, ya + 0.05, pz, [[0.16, 0], [0.18, 0.08], [0.07, 0.16], [0.14, 0.3], [0, 0.5]], 10);
}

// =====================================================================================================================
// Suelo del desván: entarimado sobre vigas, con los huecos de la escalera y del despacho, muretes de corte y trastos.
function desvan({ O, k, fino }) {
  const Q = planoTejado(), pol = Q.dentro(0.45), y = alt.desvan, rnd = k.rnd;
  const HUECOS = [[-8.2, 8.2, escalera.caja.z0, escalera.caja.z1], [-40, despacho.x1, despacho.z0, despacho.z1]];
  // Intervalo de z de la planta en una x
  const corte = (x) => { let a = 1e9, b = -1e9; for (let i = 0; i < pol.length; i++) { const p = pol[i], q = pol[(i + 1) % pol.length]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) { const z = p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]); a = min(a, z); b = max(b, z); } } if (abs(x) < 9.95) b = max(b, -0.6); return [a, b]; };
  const xs = pol.map((p) => p[0]), x0 = min(...xs), x1 = max(...xs), cortes = [x0, x1, -9.95, 9.95, ...xs, ...HUECOS.flatMap((h) => [h[0], h[1]])].filter((v) => v >= x0 && v <= x1).sort((a, b) => a - b);
  for (let s = 0; s + 1 < cortes.length; s++) {
    const A = cortes[s], B = cortes[s + 1]; if (B - A < 0.01) continue;
    const n = ceil((B - A) / 0.34), w = (B - A) / n;
    for (let i = 0; i < n; i++) {
      const u = A + i * w, v = u + w, a = corte(u + 1e-4), b = corte(v - 1e-4), medio = (u + v) / 2;
      let tramos = [[a[0], b[0], a[1], b[1]]]; // [z0 en u, z0 en v, z1 en u, z1 en v]
      for (const [hx0, hx1, hz0, hz1] of HUECOS) if (medio > hx0 && medio < hx1) tramos = tramos.flatMap(([p, q, r, t]) => [[p, q, min(r, hz0), min(t, hz0)], [max(p, hz1), max(q, hz1), r, t]]);
      for (const [p, q, r, t] of tramos) {
        if (r - p < 0.05 && t - q < 0.05) continue;
        // Tablas de largo variable
        let f = 0; const largo = max(r - p, t - q); while (f < 0.999) { const g = min(1, f + rnd(1.8, 3.6) / largo), L = (h) => [p + (r - p) * h, q + (t - q) * h], c0 = L(f), c1 = L(g), tono = rnd(0.82, 1.2), j = 0.012; O.quad('cu_tarima', [u + j, y, c1[0] - j], [v - j, y, c1[1] - j], [v - j, y, c0[1] + j], [u + j, y, c0[0] + j], tono); f = g; }
        O.quad('oscuroP', [u, y - 0.06, r], [v, y - 0.06, t], [v, y - 0.06, q], [u, y - 0.06, p]);
      }
    }
  }
  // Muretes de corte en el borde exterior (hasta bajo el canalón: las fachadas no tienen cara interior) y alrededor de los huecos
  const ALTO = 14.4 - (y - 0.12);
  const murete = (ax, az, bx, bz, h = 0.34, g = 0.2) => { const l = hypot(bx - ax, bz - az); if (l < 0.1) return; const yaw = atan2(-(bz - az), bx - ax); O.box('rosada', (ax + bx) / 2, y - 0.12, (az + bz) / 2, l + g * 0.5, h, g, { yaw, bevel: 0.02 }); O.box('marmolB', (ax + bx) / 2, y - 0.12 + h, (az + bz) / 2, l + g * 0.6, 0.06, g + 0.06, { yaw, bevel: 0.015 }); };
  for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length]; if (abs(a[1] - b[1]) < 0.01 && a[1] > -5) { const lo = min(a[0], b[0]), hi = max(a[0], b[0]); murete(lo, a[1], -9.95, a[1], ALTO); murete(9.95, a[1], hi, a[1], ALTO); } else murete(a[0], a[1], b[0], b[1], ALTO); }
  murete(-9.95, -4.13, -9.95, -0.6, ALTO); murete(9.95, -4.13, 9.95, -0.6, ALTO); murete(-9.95, -0.6, 9.95, -0.6, ALTO);
  const e = escalera.caja; murete(-8.3, e.z0 - 0.1, 8.3, e.z0 - 0.1); murete(-8.3, e.z1 + 0.1, 8.3, e.z1 + 0.1); murete(-8.3, e.z0, -8.3, e.z1); murete(8.3, e.z0, 8.3, e.z1);
  const zs = corteX(pol, despacho.z0); murete(despacho.x1 + 0.1, despacho.z0 - 0.1, despacho.x1 + 0.1, despacho.z1 + 0.1); murete(zs, despacho.z0 - 0.1, despacho.x1, despacho.z0 - 0.1); murete(corteX(pol, despacho.z1), despacho.z1 + 0.1, despacho.x1, despacho.z1 + 0.1);
  // Vigas maestras a la vista y pies derechos
  const viga = (x, za, zb) => { if (zb - za > 0.4) { O.box('nogal', x, y, (za + zb) / 2, 0.2, 0.14, zb - za, { bevel: 0.02 }); for (let z = za + 0.8; z < zb - 0.5; z += 3.2) { O.box('nogal', x, y + 0.14, z, 0.16, 0.6, 0.16, { bevel: 0.02 }); O.box('nogal', x, y + 0.74, z, 0.3, 0.12, 0.22, { bevel: 0.02 }); } } };
  for (let x = -27; x < 28; x += 3.3) { if (abs(x) < 8.5) { viga(x, corte(x)[0] + 0.3, e.z0 - 0.35); viga(x, e.z1 + 0.35, abs(x) < 10 ? -1 : corte(x)[1] - 0.3); } else if (x < despacho.x1 + 0.4) { viga(x, corte(x)[0] + 0.3, despacho.z0 - 0.35); viga(x, despacho.z1 + 0.35, corte(x)[1] - 0.3); } else viga(x, corte(x)[0] + 0.3, corte(x)[1] - 0.3); }
  trastos(O, k, y);
}
const corteX = (pol, z) => { let a = 1e9; for (let i = 0; i < pol.length; i++) { const p = pol[i], q = pol[(i + 1) % pol.length]; if ((p[1] - z) * (q[1] - z) <= 0 && p[1] !== q[1]) a = min(a, p[0] + ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1])); } return a; };
function trastos(O, k, y) {
  const rnd = k.rnd;
  const baul = (w, h, d) => { O.box('cuero', 0, 0, 0, w, h * 0.72, d, { bevel: 0.03, color: rnd(0.7, 1.1) }); for (let i = 0; i < 6; i++) { const a = PI - (PI * i) / 6, b = a - PI / 6, p = (t, x) => [x, h * 0.72 + h * 0.28 * sin(t), (d / 2) * cos(t)]; O.quad('cuero', p(b, w / 2), p(b, -w / 2), p(a, -w / 2), p(a, w / 2), 1.05); for (const s of [-1, 1]) { const q = [[s * w / 2, h * 0.72, 0], p(a, s * w / 2), p(b, s * w / 2), [s * w / 2, h * 0.72, 0]]; O.quad('cuero', ...(s > 0 ? q : q.reverse()), 0.85); } }
    for (const s of [-0.32, 0.32]) O.box('hierro', s * w, 0, 0, 0.07, h * 0.73, d + 0.04, {}); O.box('laton', 0, h * 0.52, d / 2 + 0.012, 0.12, 0.14, 0.03, { bevel: 0.01 }); };
  const silla = () => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) O.box('caoba', a * 0.2, 0, b * 0.2, 0.05, b < 0 ? 0.98 : 0.46, 0.05, {}); O.box('terciopelo', 0, 0.44, 0, 0.48, 0.08, 0.48, { bevel: 0.03 }); O.box('caoba', 0, 0.86, -0.2, 0.46, 0.12, 0.05, { bevel: 0.02 }); O.box('caoba', 0, 0.62, -0.2, 0.34, 0.05, 0.04, {}); };
  const rollos = () => { for (let i = 0; i < 7; i++) { const x = (i % 4) * 0.19 + (i > 3 ? 0.09 : 0), yy = i > 3 ? 0.23 : 0.08, l = rnd(0.8, 1.2); k.inclina(x, yy, rnd(-0.1, 0.1), H, () => { O.lathe('papel', 0, -l / 2, 0, [[0, 0], [0.08, 0], [0.08, l], [0, l]], 10, { color: rnd(0.8, 1.1) }); O.lathe('terciopelo', 0, -0.04, 0, [[0.084, 0], [0.084, 0.08]], 10); }, 'X'); } };
  const caja = () => { O.box('peana', 0, 0, 0, 0.8, 0.55, 0.6, { bevel: 0.02, color: rnd(0.9, 1.2) }); for (const s of [-1, 1]) O.box('nogal', s * 0.36, 0, 0, 0.09, 0.57, 0.63, {}); for (let i = 0; i < 4; i++) O.box('papel', rnd(-0.1, 0.1), 0.55 + i * 0.05, rnd(-0.05, 0.05), 0.42, 0.05, 0.32, { yaw: rnd(-0.3, 0.3), color: rnd(0.75, 1.1) }); };
  // Cada trasto queda en mitad de su crujía, sin atravesar las vigas
  const pon = (x, z, yaw, fn) => { const m = -27 + 3.3 * (Math.floor((x + 27) / 3.3) + 0.5); O.at(m + max(-0.6, min(0.6, x - m)), y, z, yaw, fn); };
  for (const [x, z, a] of [[-17, -6.2, 0.2], [-15.8, -6.5, -0.4], [13, -5.6, 0.1], [18.5, -12, 1.2], [-3.5, -23.4, 0.3], [6, -34, -0.9], [-14, -18, 0.8]]) pon(x, z, a, () => baul(rnd(0.9, 1.25), rnd(0.6, 0.75), 0.6));
  for (const [x, z, a] of [[-14.5, -7.8, 2.4], [16, -7, -0.7], [2.4, -23.8, 0.4], [3.3, -23.3, -0.3], [-11.5, -12, 1.9], [12.5, -16, -2], [9.5, -38, 0.6]]) pon(x, z, a, silla);
  for (const [x, z, a] of [[-12.5, -6, 0.1], [11.5, -10, 1.6], [-6, -25, -0.2], [14, -22, 0.9]]) pon(x, z, a, rollos);
  for (const [x, z, a] of [[-18, -10, 0.3], [21, -10.5, -0.3], [-1, -24.5, 0], [0.1, -24.2, 0.5], [9, -28, 0.7], [-8, -23, -0.6], [-4, -3, 0.2], [5, -2.6, -0.3]]) pon(x, z, a, caja);
}

const GEMELAS = [
  { cx: 24.55, cz: -7.9, angulos: [0, 57, 116.4, 180, -122, -64], apotemas: [3.1, 3.45, 3.1, 3.05, 3.2, 3.05] },
  { cx: 7.45, cz: -42.25, angulos: [116.4, 166, -136, -64, -14, 44], apotemas: [3.1, 2.95, 3.1, 3.05, 3.2, 3.05] },
];
// La cara del chaflán va en el segundo puesto y las de fachada en el primero y el tercero.

export function construir(ctx) {
  const { O, k, techo, mats, det, fino, tallas, REPETIDAS } = ctx;
  const roca = (hex, op) => painted({ color: new T.Color(hex).multiplyScalar(1.634), strokes: 0.9, tone: 0.55, bump: 0.8, grime: 0.4, ...op });
  // Zinc propio: escamas de pez con el borde claro y su sombra, y un reflejo cálido de faroles en el arranque de las cúpulas.
  mats.cu_zinc = roca(0x8a97ab, { rough: 0.34, metal: 0.5, env: 1.9, tone: 0.35, sombra2: true, key: 'cuZinc', vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl; float azarZ(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }', fragmentColor: `
    { vec2 p=vPl/vec2(.32,.25); float g=max(fwidth(p.x)+fwidth(p.y),.01), mejor=0., cerca=clamp(.75/g,0.,1.); vec2 id=vec2(0.);
      for(int k=1;k>=0;k--){ float fila=floor(p.y)+float(k); float qx=p.x+mod(fila,2.)*.5, x=fract(qx)-.5, y=p.y-fila, raiz=sqrt(max(.02,1.-4.*x*x)), borde=-.56*raiz; if(y>borde){ id=vec2(floor(qx),fila); float pe=2.24*x/raiz; mejor=(y-borde)/sqrt(1.+min(pe*pe,8.)); } }
      float raya=(1.-smoothstep(.035,.09+g*.5,mejor)), filo=smoothstep(.06,.11,mejor)*(1.-smoothstep(.14,.27+g*.5,mejor));
      base*=mix(1.,mix(.9,1.12,azarZ(id)),cerca); base*=mix(vec3(1.),vec3(.42,.44,.52),raya*cerca); base*=1.+.55*filo*cerca; base*=mix(1.,mix(1.08,.88,smoothstep(.2,1.,mejor)),cerca);
      base*=mix(vec3(1.42,1.17,.92),vec3(1.),smoothstep(16.2,19.4,vObj.y)); }` });
  mats.cu_zincL = roca(0x94a0b4, { rough: 0.36, metal: 0.5, env: 1.9, strokes: 1, sombra2: true });
  mats.cu_forja = roca(0x586072, { rough: 0.38, metal: 0.55, env: 2, strokes: 1.6 });
  mats.cu_negro = roca(0x0c0d14, { rough: 0.6, env: 0.2, tone: 0.2 });
  mats.cu_ceramica = roca(0x9a3f2b, { rough: 0.55, sombra2: true }); mats.cu_tarima = roca(0x8a5c36, { rough: 0.6, strokes: 1.3, tone: 0.6 });
  piezasPropias(tallas, REPETIDAS);
  const c = { O: techo.O, k: techo.k };
  cupulaGrande(c, det, fino);
  for (const g of GEMELAS) cupulaGemela(c, g, det, fino);
  torreReloj(c, ctx, det, fino);
  tejados(c, ctx, det, fino);
  desvan({ O, k, fino });
  return {};
}
