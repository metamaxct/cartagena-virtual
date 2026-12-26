// Barcos del Puerto púnico. Un solo generador de cascos de dos puntas: tablas primero y cuadernas después, como se construía entonces.
// Medidas y supuestos, en puerto-datos.js. Cada casco se dibuja con z a lo largo (proa +), x de costado e y = 0 en el agua.
import * as T from '../../vendor/three.module.js';
import { col } from './orden.js';
import { AGUA, barcos, varados, suelo } from './puerto-datos.js';
const { sin, cos, abs, PI, max, min, hypot, round, atan2 } = Math, TAU = 2 * PI, H = PI / 2;
const paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mezcla = (a, b, t) => a + (b - a) * t;
export const maderas = { brea: col(0.34, 0.24, 0.19), roble: col(0.86, 0.6, 0.4), pino: col(1.06, 0.82, 0.55), rojo: col(0.84, 0.2, 0.17), crema: col(1.2, 1.2, 1.12), azul: col(0.2, 0.46, 0.9), purpura: col(0.44, 0.12, 0.44), ocre: col(1.05, 0.7, 0.26), plomo: col(0.5, 0.66, 0.98) };

// Tubo de sección redonda por una lista de puntos. r: número o función de 0 a 1
export function tubo(O, mat, pts, r, n = 7, color = 1, aplasta = 1) {
  const l = O.lot(mat), k = color === 1 ? new T.Color(1, 1, 1) : typeof color === 'number' ? new T.Color(color, color, color) : color, m = pts.length, filas = [], d = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), arriba = new T.Vector3(0, 1, 0); let s = 0;
  for (let i = 0; i < m; i++) { const p = pts[i], q0 = pts[max(0, i - 1)], q1 = pts[min(m - 1, i + 1)], R = typeof r === 'function' ? r(i / (m - 1)) : r; if (i) s += hypot(p[0] - q0[0], p[1] - q0[1], p[2] - q0[2]); d.set(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]).normalize(); i ? a.addScaledVector(d, -a.dot(d)).normalize() : a.crossVectors(abs(d.y) > 0.94 ? new T.Vector3(1, 0, 0) : arriba, d).normalize(); b.crossVectors(d, a);
    filas.push(Array.from({ length: n + 1 }, (_, j) => { const t = (j / n) * TAU, u = cos(t) * aplasta, v = sin(t), nx = a.x * u + b.x * v, ny = a.y * u + b.y * v, nz = a.z * u + b.z * v; return O.vert(l, p[0] + nx * R, p[1] + ny * R, p[2] + nz * R, nx, ny, nz, k, 1, t * R, s); })); }
  for (let i = 0; i + 1 < m; i++) for (let j = 0; j < n; j++) l.i.push(filas[i][j], filas[i][j + 1], filas[i + 1][j + 1], filas[i][j], filas[i + 1][j + 1], filas[i + 1][j]);
  for (const [f, s2] of [[filas[0], -1], [filas[m - 1], 1]]) { const p = pts[s2 < 0 ? 0 : m - 1], c = O.vert(l, p[0], p[1], p[2], 0, s2 * 0.3, s2, k, 0.9, 0, 0); for (let j = 0; j < n; j++) s2 > 0 ? l.i.push(c, f[j], f[j + 1]) : l.i.push(c, f[j + 1], f[j]); }
}
export const comba = (a, b, cae, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)]; });
// Curva suave por puntos dados
export function curva(p, n = 6) { const o = [], P = (i) => p[max(0, min(p.length - 1, i))]; for (let i = 0; i + 1 < p.length; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; o.push([0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); } o.push(p.at(-1)); return o; }

// Forma del casco: P(u, s) con u de −1 (popa) a 1 (proa) y s de 0 (quilla) a 1 (borda)
export function forma({ L, B, borda, q, sube = 0.9, popa = sube, llena = 2.6, fina = 0.8, quilla = 0.8, fondo = 0.75 }) {
  const y1 = (u) => borda + (u > 0 ? sube : popa) * abs(u) ** 2.7, y0 = (u) => -q + 0.35 * q * paso(0.82, 1, abs(u)), manga = (u) => (B / 2) * (1 - min(1, abs(u)) ** llena) ** fina;
  const P = (u, s) => { const w = abs(u) ** 1.6, t = s * H, x = mezcla(sin(t) ** fondo, s ** 0.95, w), y = mezcla((1 - cos(t)) ** 0.92, s, w); return [manga(u) * x + 0.035, mezcla(y0(u), y1(u), y), ((u * L) / 2) * (quilla + (1 - quilla) * s ** 0.75)]; };
  const enY = (u, y) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; P(u, m)[1] < y ? (a = m) : (b = m); } return (a + b) / 2; };
  const enZ = (z, y) => { let u = (2 * z) / L; for (let i = 0; i < 5; i++) { const p = P(u, enY(max(-1, min(1, u)), y)); u += (2 * (z - p[2])) / L; } return max(-1, min(1, u)); };
  return { P, y1, y0, enY, enZ, ancho: (z, y) => { const u = enZ(z, y); return P(u, enY(u, y))[0]; }, L, B };
}

export function casco(A, F, { color = () => 1, dentro = maderas.roble, tope = 1, g = 0.07, n = 30, tablas = 9, regala = maderas.brea, cintas = [0.7, 0.88], mat = 'tablazon', desde = 0, abierto = true, roda = true } = {}) {
  const { O, det } = A; n = max(12, round(n * (0.45 + 0.55 * det))); const T1 = typeof tope === 'function' ? tope : () => tope, us = Array.from({ length: n + 1 }, (_, i) => { const t = -1 + (2 * i) / n; return sin((t * PI) / 2) * 0.35 + t * 0.65; }), l = O.lot(mat), e = 0.004, k = new T.Color();
  const normal = (u, s) => { const u0 = max(-1, u - e), u1 = min(1, u + e), s0 = max(0, s - e), s1 = min(1, s + e), a = F.P(u1, s), b = F.P(u0, s), c = F.P(u, s1), d = F.P(u, s0), x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; let N = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]]; const h = hypot(...N) || 1; N = N.map((v) => v / h); return N[0] < 0 ? N.map((v) => -v) : N; };
  const hilera = (lado, m, cara) => { for (let j = desde; j < tablas; j++) { const s0 = j / tablas, s1 = (j + 1) / tablas; for (let i = 0; i < n; i++) { if (T1((us[i] + us[i + 1]) / 2, j) === false) continue; const o = [[us[i], s0, 0], [us[i + 1], s0, 0], [us[i + 1], s1, 1], [us[i], s1, 1]].map(([u, s, f]) => { const p = F.P(u, s), N = normal(u, s), w = cara > 0 ? 0 : -g; k.copy(cara > 0 ? (typeof color === 'function' ? new T.Color(1, 1, 1) : color) : dentro); if (cara > 0 && typeof color === 'function') { const c = color(j, (us[i] + us[i + 1]) / 2); typeof c === 'number' ? k.setScalar(c) : k.copy(c); } return O.vert(m, (p[0] + N[0] * w) * lado, p[1] + N[1] * w, p[2] + N[2] * w, N[0] * lado * cara, N[1] * cara, N[2] * cara, k, cara > 0 ? 1 : 0.55 + 0.4 * s, p[2], j + f * 0.999); }); lado * cara > 0 ? l.i.push(o[0], o[3], o[2], o[0], o[2], o[1]) : l.i.push(o[0], o[1], o[2], o[0], o[2], o[3]); } } };
  for (const lado of [1, -1]) { hilera(lado, l, 1); if (abierto) hilera(lado, l, -1); }
  const linea = (s, lado, m = 26, sale = 0, a = -1, b = 1) => Array.from({ length: m + 1 }, (_, i) => { const u = a + ((b - a) * i) / m, p = F.P(u, s), N = normal(u, s); return [(p[0] + N[0] * sale) * lado, p[1], p[2] + N[2] * sale]; });
  if (tope === 1) for (const lado of [1, -1]) { tubo(O, 'tablazonL', linea(1, lado, 26, -g / 2), 0.075, 7, regala); for (const c of cintas) tubo(O, 'tablazonL', linea(c, lado, 26, 0.012), 0.05, 6, regala); }
  if (roda) for (const s of [1, -1]) tubo(O, 'tablazonL', Array.from({ length: 11 }, (_, i) => { const p = F.P(s, i / 10); return [0, p[1] + (i ? 0 : -0.06), p[2] + s * 0.04]; }), 0.1, 8, regala);
  tubo(O, 'tablazonL', linea(0, 0, 14).map((p) => [0, p[1] - 0.08, p[2]]), 0.11, 6, regala);
  // Mancha pintada sobre el costado: lista de óvalos [mat, color, radio largo, radio alto, dz, dy]
  const pinta = (z, y, capas) => { for (const lado of [1, -1]) capas.forEach(([m, c, rz, ry, dz = 0, dy = 0, pico = 1], q) => { const f = (a, r) => { const ca = cos(a), sa = sin(a), Z = z + dz + rz * r * Math.sign(ca) * abs(ca) ** pico, Y = y + dy + ry * r * sa, u = F.enZ(Z, Y), s = F.enY(u, Y), p = F.P(u, s), N = normal(u, s), w = 0.014 + q * 0.007; return [(p[0] + N[0] * w) * lado, p[1], p[2] + N[2] * w]; }; const nn = 18, c0 = f(0, 0); for (let i = 0; i < nn; i++) { const a = f((i / nn) * TAU, 1), b = f(((i + 1) / nn) * TAU, 1); lado > 0 ? O.quad(m, c0, b, a, a, c) : O.quad(m, c0, a, b, b, c); } }); };
  const ojo = (z, y, r = 0.3) => pinta(z, y, [['liso', col(0.16, 0.1, 0.09), r * 1.42, r * 0.86, 0, 0, 1.25], ['liso', maderas.crema, r * 1.2, r * 0.66, 0, 0, 1.25], ['liso', col(0.16, 0.32, 0.46), r * 0.55, r * 0.55], ['liso', col(0.06, 0.05, 0.05), r * 0.27, r * 0.27]]);
  const cubierta = (z0, z1, y, { hueco, c = 1, m = 'tabla' } = {}) => { const nz = max(2, round((z1 - z0) / 0.7)); for (let i = 0; i < nz; i++) { const a = z0 + ((z1 - z0) * i) / nz, b = z0 + ((z1 - z0) * (i + 1)) / nz, xa = F.ancho(a, y) - g * 0.6, xb = F.ancho(b, y) - g * 0.6, zm = (a + b) / 2, t = (hueco || []).find(([p, q]) => zm > p && zm < q); const f = (x0a, x1a, x0b, x1b) => { if (x1a - x0a > 0.02 || x1b - x0b > 0.02) O.quad(m, [x0a, y, a], [x0b, y, b], [x1b, y, b], [x1a, y, a], c, 1, [[x0a, a], [x0b, b], [x1b, b], [x1a, a]]); }; if (!t) f(-xa, xa, -xb, xb); else { f(t[2], max(t[2], xa), t[2], max(t[2], xb)); f(-max(t[2], xa), -t[2], -max(t[2], xb), -t[2]); } }
    for (const [p, q, h] of hueco || []) { const br = 0.2; O.box('tablazonL', 0, y - 0.1, p, h * 2 + 0.16, 0.1 + br, 0.1, { color: regala, skip: '' }); O.box('tablazonL', 0, y - 0.1, q, h * 2 + 0.16, 0.1 + br, 0.1, { color: regala, skip: '' }); for (const s of [-1, 1]) O.box('tablazonL', s * h, y - 0.1, (p + q) / 2, 0.1, 0.1 + br, q - p, { color: regala, skip: '' }); } };
  const cuadernas = (z0, z1, cada, { s0 = 0, s1 = 0.97, an = 0.11, gr = 0.1, c = dentro } = {}) => { const m = round((z1 - z0) / cada); for (let i = 0; i <= m; i++) { const z = z0 + ((z1 - z0) * i) / m, u = (2 * z) / F.L / 0.93, du = an / F.L; if (abs(u) > 0.97) continue; const ns = 7; for (const lado of [1, -1]) for (let j = 0; j < ns; j++) { const a = s0 + ((s1 - s0) * j) / ns, b = s0 + ((s1 - s0) * (j + 1)) / ns, f = (uu, s, w) => { const p = F.P(uu, s), N = normal(uu, s); return [max(0, p[0] - N[0] * w) * lado, p[1] - N[1] * w, p[2] - N[2] * w]; }, w1 = g, w2 = g + gr, q = (...v) => (lado > 0 ? O.quad('tablazonL', v[0], v[1], v[2], v[3], c, 0.85) : O.quad('tablazonL', v[3], v[2], v[1], v[0], c, 0.85)); q(f(u - du, a, w2), f(u + du, a, w2), f(u + du, b, w2), f(u - du, b, w2)); q(f(u + du, a, w2), f(u + du, a, w1), f(u + du, b, w1), f(u + du, b, w2)); q(f(u - du, a, w1), f(u - du, a, w2), f(u - du, b, w2), f(u - du, b, w1)); } } };
  const bancos = (zs, y, c = maderas.pino) => { for (const z of zs) { const x = F.ancho(z, y) - 0.03; O.box('tabla', 0, y - 0.05, z, 2 * x, 0.05, 0.27, { skip: '', color: c }); } };
  // Roda o codaste que sigue la punta del casco y continúa por los puntos dados (z hacia fuera, y)
  const punta = (s, mas, r0, r1, c) => { const e = [0.45, 0.75, 1].map((t) => { const p = F.P(s, t); return [0, p[1], p[2] + s * 0.02]; }), f = e[2]; tubo(O, 'tablazonL', curva([...e, ...mas.map(([dz, dy]) => [0, f[1] + dy, f[2] + s * dz])]), (t) => r0 + (r1 - r0) * t, 9, c); return f; };
  return { punta, linea, pinta, ojo, cubierta, cuadernas, bancos, normal, g };
}

// Remo o espadilla de popa
// Puño de las cañas del timón: del remo de popa a la mano del timonel [x, y, z] del barco
export const CANAS = { cabotaje: [[0.24, 1.86, -4.18], [-0.24, 1.86, -4.18]], guerra: [0.72, 2.98, -12.5] };
export const remo = (O, a, b, pala = 0.9, r = 0.035, c = maderas.pino) => { const d = b.map((v, i) => v - a[i]), L = hypot(...d), u = d.map((v) => v / L), p = (t) => a.map((v, i) => v + u[i] * t); tubo(O, 'tablazonL', [a, p(L - pala)], r, 6, c); tubo(O, 'tablazonL', [p(L - pala), p(L - pala * 0.7), p(L - 0.04), b], (t) => (t < 0.1 ? r : t > 0.97 ? r * 2 : r * 3.6), 6, c, 0.28); };

const cabo = (O, a, b, cae = 0.1, r = 0.02) => tubo(O, 'cuerda', comba(a, b, cae), r, 5);
const ancla = (O, k, x, y, z, yaw) => O.at(x, y, z, yaw, () => k.inclina(0, 0, 0, 1.25, () => { tubo(O, 'tablazonL', [[0, 0, 0], [0, 1.5, 0]], 0.05, 6, maderas.roble); for (const s of [-1, 1]) tubo(O, 'tablazonL', curva([[0, 0.02, 0], [s * 0.26, 0.16, 0], [s * 0.4, 0.46, 0]], 4), (t) => 0.06 - 0.035 * t, 6, maderas.roble); O.box('plomo', 0, 1.18, 0, 0.12, 0.13, 0.86, { bevel: 0.02, skip: '' }); }, 'X'));
// Vela cuadra cargada a la verga con brioles: bolsas entre cabo y cabo. baja: altura suelta. La uv lleva cuánto flamea.
export function vela(A, { w, y, baja, z = 0, bolsas = 6, franjas = true, viento = 0.4, c1 = col(1.12, 1.03, 0.84), c2 = col(0.78, 0.24, 0.16), pica = 0 }) {
  const { O, det } = A, nx = max(12, round(bolsas * 7 * det)), ny = max(5, round(9 * det)), l = O.lot('lona'), filas = [];
  for (let j = 0; j <= ny; j++) { const v = j / ny, f = []; for (let i = 0; i <= nx; i++) { const u = i / nx, b = (u * bolsas) % 1, arco = abs(sin(PI * u * bolsas)), alto = baja * (1 - pica * (1 - arco)), yy = y - v * alto - 0.03 * (1 - arco), hin = viento * sin(PI * min(1, v * 0.9 + 0.08)) ** 0.8 * (0.35 + 0.65 * arco) * (0.6 + 0.4 * sin(PI * u)), ban = floorPar(u * bolsas * 2) && franjas; void b; f.push(O.vert(l, -w / 2 + u * w, yy, z + hin, 0.35 * cos(PI * u * bolsas) * -viento, 0.12, 1, ban ? c2 : c1, 0.72 + 0.28 * arco, v, u)); } filas.push(f); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) l.i.push(filas[j][i], filas[j + 1][i], filas[j + 1][i + 1], filas[j][i], filas[j + 1][i + 1], filas[j][i + 1]);
  for (let b = 0; b <= bolsas; b++) { const x = -w / 2 + (b * w) / bolsas; tubo(O, 'cuerda', comba([x, y + 0.05, z - 0.03], [x, y - baja * (1 - pica) + 0.02, z - 0.03], 0, 2), 0.014, 4); }
}
const floorPar = (v) => Math.floor(v + 1e-6) % 2 === 1;
const verga = (O, w, y, z, r = 0.11) => tubo(O, 'tablazonL', Array.from({ length: 9 }, (_, i) => [-w / 2 + (i * w) / 8, y + 0.12 * sin((PI * i) / 8), z]), (t) => r * (0.5 + 0.5 * sin(PI * t)), 8, maderas.roble);

// ---------- los barcos ----------
// A: { O, k, det, rnd, pon(x,y,z,yaw,s,inc) para ánforas }. Devuelve puntos útiles de cada uno.
// Media eslora y media manga de la línea de agua, para la espuma y la sombra
export const formas = {
  mercante: { borda: 1.85, q: 1.5, sube: 1.75, popa: 2.1, llena: 2.5, fina: 0.72, fondo: 0.55 }, cabotaje: { borda: 1.2, q: 1.0, sube: 1.25, popa: 1.5, llena: 2.4, fina: 0.75, fondo: 0.6 }, mazarron: { borda: 0.6, q: 0.36, sube: 0.62, popa: 0.7, llena: 2.5, fina: 0.85, fondo: 0.6 }, guerra: { borda: 1.6, q: 1.0, sube: 0.7, popa: 1.9, llena: 4.2, fina: 0.85, quilla: 0.9, fondo: 0.6 }, pesca: { borda: 0.55, q: 0.35, sube: 0.6, llena: 2.4, fina: 0.85 },
};
export const flotacion = (n) => { const b = barcos[n], F = forma({ L: b.L, B: n === 'guerra' ? b.B - 0.9 : b.B, ...formas[n] }); return [F.P(1, F.enY(1, 0))[2], F.ancho(0, 0), n === 'guerra' ? 2.3 : 2]; };

export const flotaBote = (L, B) => { const F = forma({ L, B, borda: 0.52, q: 0.32, sube: 0.5, llena: 2.5, fina: 0.8 }); return [F.P(1, F.enY(1, 0))[2], F.ancho(0, 0), 2]; };

export function mercante(A) {
  const { O, k, det, rnd, pon } = A, b = barcos.mercante, F = forma({ L: b.L, B: b.B, ...formas.mercante }), y = b.cub - AGUA, hueco = [[-3.9, 5.2, 1.45]], mz = 3.4;
  const C = casco(A, F, { n: 40, tablas: 11, color: (j, u) => (j < 4 ? maderas.plomo : j === 9 ? maderas.crema : j === 10 ? maderas.rojo : rnd(0.86, 1.06) > 0.95 ? maderas.roble : col(0.8, 0.54, 0.35)) });
  C.cubierta(-8.9, 8.8, y, { hueco }); C.cuadernas(-3.7, 5, 0.55, { s1: 0.8 }); C.ojo(7.3, 1.62, 0.34); 
  O.quad('tabla', [-1.45, -0.72, -3.9], [-1.45, -0.72, 5.2], [1.45, -0.72, 5.2], [1.45, -0.72, -3.9], 0.7); for (const s of [-1, 1]) O.at(s * 1.42, 0, 0.65, -s * H, () => O.quad('tabla', [-4.55, -0.72, 0], [4.55, -0.72, 0], [4.55, y, 0], [-4.55, y, 0], 0.62, [0.5, 0.5, 0.9, 0.9])); for (const [z, a] of [[-3.88, 0], [5.18, PI]]) O.at(0, 0, z, a, () => O.quad('tabla', [-1.45, -0.72, 0], [1.45, -0.72, 0], [1.45, y, 0], [-1.45, y, 0], 0.62, [0.5, 0.5, 0.9, 0.9]));
  // Carga: ánforas en dos tongadas sobre ramas, lingotes a popa del palo
  for (let c = 0; c < 2; c++) for (let i = 0; i < 9 - c; i++) for (let j = 0; j < 23; j++) { const z = -3.55 + j * 0.34 + c * 0.17; if (hypot(z + 1.4, 0) < 1.0 && c) continue; if (z > 3.0) continue; pon(-1.16 + i * 0.29 + c * 0.145, -0.72 + c * 0.62, z, rnd(0, 6), 1, rnd(-0.05, 0.05)); }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) for (let c = 0; c < 3; c++) O.box('plomo', -1.0 + i * 0.5, -0.7 + c * 0.13, 4.0 + j * 0.42, 0.44, 0.12, 0.17, { bevel: 0.04, color: rnd(0.85, 1.2) });
  // Palo, verga y vela cargada
  tubo(O, 'tablazonL', [[0, -1, mz], [0, 6, mz], [0, 13.2, mz]], (t) => 0.2 - 0.09 * t, 10, maderas.pino); O.lathe('bronceV', 0, 13.15, mz, [[0.11, 0], [0.18, 0.12], [0.12, 0.26], [0, 0.34]], 10); O.box('tablazonL', 0, y, mz, 0.7, 0.24, 0.7, { color: maderas.brea, bevel: 0.04 }); for (const v of [3, 7.2, 11.5]) O.lathe('cuerda', 0, v, mz, [[0.18, 0], [0.21, 0.1], [0.18, 0.2]], 10);
  O.at(0, 0, mz - 0.26, 1.33, () => { verga(O, 11.4, 11.7, 0, 0.13); vela(A, { w: 10.6, y: 11.62, baja: 2.5, z: 0.1, bolsas: 7, viento: 0.6, pica: 0.36 }); });
  for (const [x, z] of [[0, 8.9], [0, -8.7], [2.5, 1.2], [-2.5, 1.2], [2.35, 4.6], [-2.35, 4.6]]) cabo(O, [0, 12.6, mz], [x * 0.98, abs(z) > 8 ? 3.2 : F.y1((2 * z) / b.L), z], 0.12, 0.022);
  for (const x of [-2.2, 2.2]) cabo(O, [x * 0.9, 11.8, mz - 0.2 + x * 0.25], [x * 1.08, 1.95, -4.6], 0.3, 0.016);
  // Codaste vuelto hacia dentro y roda alta
  { const [, yy, zz] = C.punta(-1, [[0.3, 0.8], [0.15, 1.5], [-0.55, 1.75], [-1.0, 1.4]], 0.17, 0.09, maderas.rojo); O.lathe('ocreP', 0, yy + 1.26, zz + 1.03, [[0, 0], [0.16, 0.08], [0.18, 0.18], [0, 0.32]], 10); } { const [, yy, zz] = C.punta(1, [[0.22, 0.6], [0.6, 1.0]], 0.17, 0.12, maderas.rojo); O.lathe('ocreP', 0, yy + 0.92, zz + 0.62, [[0, -0.05], [0.2, 0.05], [0.22, 0.15], [0.12, 0.26], [0, 0.28]], 10); }
  // Caseta de popa con esterado, barandilla, espadillas, ancla y fardos de cubierta
  O.box('tabla', 0, y, -6.5, 2.1, 1.05, 1.5, { color: 0.95, bevel: 0.03 }); O.box('canizo', 0, y + 1.05, -6.5, 2.5, 0.09, 1.9, { skip: '' }); O.at(0, y, -5.74, 0, () => O.quad('oscuro', [-0.4, 0.05, 0], [0.4, 0.05, 0], [0.4, 0.92, 0], [-0.4, 0.92, 0], 1.3));
  for (const s of [-1, 1]) { const f = (z, h = 0.62) => { const x = F.ancho(z, y) - 0.02; return [s * x, F.y1(F.enZ(z, 1.8)) + h, z]; }; const zs = [-8.3, -7.6, -6.9, -6.2]; for (const z of zs) tubo(O, 'tablazonL', [f(z, -0.1), f(z)], 0.035, 5, maderas.brea); tubo(O, 'tablazonL', zs.map((z) => f(z)), 0.04, 6, maderas.rojo); const xe = s * 1.95; O.box('tablazonL', s * 1.8, 1.95, -7.2, 1.1, 0.16, 0.22, { color: maderas.brea }); remo(O, [xe - s * 0.25, 3.7, -6.7], [xe + s * 0.75, -1.1, -8.1], 2.2, 0.06, maderas.roble); tubo(O, 'tablazonL', [[xe - s * 0.23, 3.55, -6.72], [xe - s * 1.0, 3.45, -6.4]], 0.03, 5, maderas.pino); }
  ancla(O, k, 1.0, y + 0.12, 7.0, 0.5); for (let i = 0; i < 6; i++) O.lathe('cuerda', -0.7, y + i * 0.055, 6.8, [[0.4 - i * 0.012, 0], [0.45 - i * 0.012, 0.03], [0.4 - i * 0.012, 0.06], [0.2, 0.055]], 16); for (const [x, z] of [[-1.7, -4.9], [-1.2, -4.75]]) O.lathe('lana', x, y, z, [[0.2, 0], [0.27, 0.08], [0.26, 0.34], [0.2, 0.52], [0.07, 0.62], [0.12, 0.7], [0, 0.66]], 9, { color: col(0.7, 0.5, 0.33) });
  if (det > 0.5) for (let z = -3; z < 5; z += 1.6) O.lathe('cuerda', 2.86 * 1.0, 0.95, z, [[0, 0], [0.13, 0.05], [0.15, 0.3], [0.1, 0.5], [0, 0.55]], 8); // defensas hacia el muelle
  return { F, C };
}

export function cabotaje(A) {
  const { O, k, rnd, pon } = A, b = barcos.cabotaje, F = forma({ L: b.L, B: b.B, ...formas.cabotaje }), y = b.cub - AGUA, mz = 1.0;
  const C = casco(A, F, { n: 30, tablas: 9, color: (j) => (j < 3 ? maderas.plomo : j === 8 ? maderas.azul : j === 7 ? maderas.crema : rnd() > 0.5 ? maderas.pino : maderas.roble) }); C.cubierta(-5.9, 5.8, y, { hueco: [[-2.6, 0.5, 1.0], [1.6, 3.4, 0.8]] }); C.cuadernas(-2.5, 3.3, 0.5, { s1: 0.8 }); C.ojo(4.75, 1.0, 0.24);
  O.quad('tabla', [-1, -0.5, -2.6], [-1, -0.5, 3.4], [1, -0.5, 3.4], [1, -0.5, -2.6], 0.6); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) for (let c = 0; c < 4; c++) O.box('plomo', -0.72 + i * 0.48, -0.48 + c * 0.12, -2.35 + j * 0.42, 0.43, 0.11, 0.17, { bevel: 0.035, color: rnd(0.85, 1.25), yaw: rnd(-0.06, 0.06) }); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) pon(-0.6 + i * 0.3, -0.5, 1.85 + j * 0.36, rnd(0, 6), 0.95, 0);
  tubo(O, 'tablazonL', [[0, -0.7, mz], [0, 8.6, mz]], (t) => 0.15 - 0.06 * t, 9, maderas.pino); O.lathe('ocreP', 0, 8.55, mz, [[0.1, 0], [0.14, 0.1], [0, 0.26]], 8); O.at(0, 0, mz + 0.2, 0.16, () => { verga(O, 6.4, 7.7, 0, 0.1); vela(A, { w: 5.9, y: 7.62, baja: 4.0, z: 0.08, bolsas: 5, viento: 0.85, pica: 0.16, c2: col(0.86, 0.6, 0.28) }); });
  for (const [x, z] of [[0, 6.0], [0, -5.9], [1.65, -0.4], [-1.65, -0.4], [1.6, 1.9], [-1.6, 1.9]]) cabo(O, [0, 8.3, mz], [x, abs(z) > 5 ? 2.2 : 1.25, z], 0.1, 0.018);
  C.punta(-1, [[0.25, 0.6], [0.1, 1.2], [-0.45, 1.4]], 0.13, 0.07, maderas.azul); C.punta(1, [[0.22, 0.55], [0.3, 1.0]], 0.13, 0.08, maderas.azul);
  for (const s of [-1, 1]) { remo(O, [s * 1.0, 2.5, -4.4], [s * 1.95, -0.8, -5.6], 1.6, 0.05, maderas.roble); tubo(O, 'tablazonL', [[s * 1.03, 2.42, -4.43], CANAS.cabotaje[(1 - s) / 2]], 0.022, 6, maderas.roble); } ancla(O, k, 0.3, y + 0.1, 4.6, 0.3); O.box('canizo', 0, y + 0.85, -3.3, 1.9, 0.06, 1.3, { skip: '' }); for (const s of [-1, 1]) for (const z of [-3.8, -2.8]) tubo(O, 'tablazonL', [[s * 0.85, y, z], [s * 0.85, y + 0.86, z]], 0.035, 5, maderas.roble);
  return { F, C };
}

// Barco abierto con las medidas del Mazarrón 2 y su carga de mineral de plomo en tortas
export function mazarron(A) {
  const { O, k, rnd, det } = A, b = barcos.mazarron, F = forma({ L: b.L, B: b.B, ...formas.mazarron });
  const C = casco(A, F, { n: 24, tablas: 6, g: 0.045, cintas: [0.84], color: (j) => (j === 5 ? maderas.ocre : maderas.pino) }); C.cuadernas(-3.4, 3.4, 0.42, { s1: 0.95, an: 0.07, gr: 0.05 }); C.bancos([-2.5, -0.4, 2.4], 0.36); C.ojo(3.2, 0.62, 0.15);
  for (let i = 0; i < round(120 * det); i++) { const x = rnd(-0.62, 0.62), z = rnd(-2.0, 1.9); O.lathe('plomo', x, -0.2 + 0.2 * (1 - abs(x)) * rnd(0.2, 1), z, [[0, 0], [0.15, 0.015], [0.17, 0.05], [0, 0.075]], 8, { color: rnd(0.7, 1.15) }); }
  tubo(O, 'tablazonL', [[0, -0.2, 0.3], [0, 3.9, 0.3]], (t) => 0.075 - 0.03 * t, 7, maderas.pino); O.at(0, 0, 0.42, 1.2, () => { verga(O, 3.4, 3.5, 0, 0.055); tubo(O, 'lonaL', Array.from({ length: 13 }, (_, i) => [-1.55 + i * 0.258, 3.4 - 0.05 * abs(sin(i * 1.4)), 0.05]), (t) => 0.1 + 0.03 * sin(t * 44), 7, col(1.05, 0.96, 0.78)); }); for (const z of [3.9, -3.9]) cabo(O, [0, 3.8, 0.3], [0, 1.15, z], 0.06, 0.012); ancla(O, k, 0.15, 0.42, 3.0, 0.2);
  for (const s of [-1, 1]) remo(O, [s * 0.35, 0.5, -2.8], [s * 0.4, 0.55, 1.2], 0.8, 0.03); return { F, C };
}

// Nave de guerra: 33 m, cubierta corrida, caja de remos y espolón. El número de remos y los adornos son supuestos.
export const REMOS = 17, remoEn = (i) => -9.6 + i * 1.12;
export function guerra(A) {
  const { O, k, det, rnd } = A, b = barcos.guerra, F = forma({ L: b.L, B: b.B - 0.9, ...formas.guerra }), y = b.cub - AGUA;
  const C = casco(A, F, { n: 46, tablas: 8, cintas: [0.62, 0.8], color: (j, u) => (j < 3 ? maderas.plomo : j === 7 ? maderas.crema : j === 6 ? maderas.purpura : maderas.brea) });
  // Caja de remos saliente con portillas y cubierta de combate
  const z0 = -11.6, z1 = 10.6, X = b.B / 2, yb = 0.82; for (const s of [-1, 1]) { const cara = (za, zb, x) => O.at(s * x, 0, (za + zb) / 2, s * H, () => { const w = zb - za; O.quad('tablazonL', [-w / 2, yb, 0], [w / 2, yb, 0], [w / 2, y, 0], [-w / 2, y, 0], maderas.rojo); O.quad('ocreP', [-w / 2, y - 0.17, 0.012], [w / 2, y - 0.17, 0.012], [w / 2, y - 0.07, 0.012], [-w / 2, y - 0.07, 0.012], 1); O.box('tablazonL', 0, yb - 0.08, -0.02, w, 0.12, 0.14, { color: maderas.brea, skip: '' }); }); cara(z0, z1, X);
    O.quad('tablazonL', ...(s > 0 ? [[F.ancho(z0, 0.6), yb, z0], [F.ancho(z1, 0.6), yb, z1], [X, yb, z1], [X, yb, z0]] : [[-X, yb, z0], [-X, yb, z1], [-F.ancho(z1, 0.6), yb, z1], [-F.ancho(z0, 0.6), yb, z0]]), 0.5, 0.5);
    for (const [z, a, c] of [[z1, 0, F.ancho(z1, 1.2)], [z0, PI, F.ancho(z0, 1.2)]]) { O.box('tablazonL', s * (X + c) / 2, yb - 0.1, z, X - c + 0.5, y - yb + 0.12, 0.32, { color: maderas.brea, bevel: 0.05, skip: '' }); void a; }
    for (let i = 0; i < REMOS; i++) O.at(s * (X + 0.006), 1.22, remoEn(i), s * H, () => { O.lathe('oscuro', 0, 0, 0, [[0.001, 0], [0.001, 0.001]], 4); const n = 12; for (let q = 0; q < n; q++) { const a = (q / n) * TAU, c = ((q + 1) / n) * TAU, r = 0.15; O.quad('oscuro', [0, 0, 0.012], [r * cos(a), r * sin(a), 0.012], [r * cos(c), r * sin(c), 0.012], [r * cos(c), r * sin(c), 0.012], 1.2); O.quad('cueroL', [r * cos(a), r * sin(a), 0.03], [r * 1.35 * cos(a), r * 1.35 * sin(a), 0.014], [r * 1.35 * cos(c), r * 1.35 * sin(c), 0.014], [r * cos(c), r * sin(c), 0.03], 1); } });
    // Barandilla con escudos
    const nb = 15; for (let i = 0; i <= nb; i++) { const z = z0 + 0.2 + ((z1 - z0 - 0.4) * i) / nb; tubo(O, 'tablazonL', [[s * (X - 0.08), y, z], [s * (X - 0.08), y + 0.62, z]], 0.028, 5, maderas.roble); if (i < nb && i % 2 === 0) O.at(s * (X - 0.03), y + 0.36, z + (z1 - z0) / nb / 2, s * H, () => k.inclina(0, 0, 0, H, () => { const m = ['rojoLiso', 'ocreP', 'cal', 'purpura'][(i / 2) % 4]; O.lathe(m, 0, 0, 0, [[0.4, 0], [0.38, 0.03], [0.22, 0.08], [0, 0.1]], 18); O.lathe('bronceV', 0, 0, 0, [[0.42, -0.01], [0.42, 0.035], [0.36, 0.045]], 18); O.lathe('bronceV', 0, 0.075, 0, [[0.09, 0], [0.06, 0.05], [0, 0.065]], 10); O.lathe('madera', 0, 0, 0, [[0, -0.012], [0.4, -0.012]], 14); }, 'X')); } tubo(O, 'tablazonL', [[s * (X - 0.08), y + 0.62, z0 + 0.2], [s * (X - 0.08), y + 0.62, z1 - 0.2]], 0.034, 6, maderas.rojo); }
  O.quad('tabla', [-X, y, z0], [-X, y, z1], [X, y, z1], [X, y, z0], 1, 1, [[-X, z0], [-X, z1], [X, z1], [X, z0]]); C.cubierta(z1, 15.7, y - 0.5); C.cubierta(-15.6, z0, y - 0.1);
  O.at(0, 0, z1 + 0.17, 0, () => O.quad('tablazonL', [-X, yb, 0], [X, yb, 0], [X, y, 0], [-X, y, 0], maderas.brea)); O.at(0, 0, z0 - 0.17, PI, () => O.quad('tablazonL', [-X, yb, 0], [X, yb, 0], [X, y, 0], [-X, y, 0], maderas.brea));
  // Espolón de tres hojas forrado de bronce, roda curva y codaste en abanico
  const zp = 15.2; for (const v of [-0.12, 0.16, 0.44]) O.at(0, v, zp, 0, () => { const p = [[-0.34, 0, 0], [0.34, 0, 0], [0.13, 0, 2.5], [-0.13, 0, 2.5]], t = 0.13; O.quad('bronceV', [p[0][0], t, p[0][2]], [p[3][0], t, p[3][2]], [p[2][0], t, p[2][2]], [p[1][0], t, p[1][2]], 1); O.quad('bronceV', p[1], p[2], p[3], p[0], 0.8); for (const s of [-1, 1]) { const a = [s * 0.34, 0, 0], c = [s * 0.13, 0, 2.5], u = (q) => [q[0], t, q[2]]; s > 0 ? O.quad('bronceV', c, a, u(a), u(c), 1.05) : O.quad('bronceV', a, c, u(c), u(a), 1.05); } O.quad('bronceV', p[3], p[2], [0.13, t, 2.5], [-0.13, t, 2.5], 1.15); }); O.box('bronceV', 0, -0.14, zp + 0.95, 0.17, 0.78, 2.3, { skip: '', bevel: 0.03 });
  tubo(O, 'tablazonL', curva([[0, -0.2, 15.6], [0, 0.9, 16.2], [0, 2.0, 16.7], [0, 2.9, 16.7], [0, 3.3, 16.2]]), (t) => 0.22 - 0.11 * t, 9, maderas.purpura); C.ojo(13.6, 1.0, 0.32);
  for (let i = 0; i < 5; i++) tubo(O, 'tablazonL', curva([[(i - 2) * 0.06, 2.6, -16.2], [(i - 2) * 0.13, 4.3, -17.0 + i * 0.02], [(i - 2) * 0.22, 5.6 + 0.1 * i, -16.3 + i * 0.12], [(i - 2) * 0.3, 6.1 + 0.08 * i, -15.2 + i * 0.22]]), (t) => 0.13 - 0.085 * t, 7, [maderas.purpura, maderas.ocre, maderas.rojo, maderas.ocre, maderas.purpura][i]);
  // Toldo de popa, estandarte, palo abatido, cabos y espadillas
  for (const s of [-1, 1]) { const w = 1.35, f = (a) => [s * w * cos(a), y + 0.4 + 1.5 * sin(a)]; void f; for (const z of [-14.4, -12.1]) tubo(O, 'tablazonL', curva([[s * w, y - 0.1, z], [s * w * 0.96, y + 1.2, z], [s * w * 0.55, y + 1.85, z], [0, y + 2.05, z]], 4), 0.045, 6, maderas.roble); { remo(O, [s * 1.35, 3.6, -12.4], [s * 2.35, -0.9, -14.5], 2.1, 0.065, maderas.roble); if (s > 0) tubo(O, 'tablazonL', [[1.38, 3.5, -12.45], CANAS.guerra], 0.024, 6, maderas.roble); } }
  { const n = 10, a = (i) => { const t = (PI * i) / n; return [1.38 * cos(t), y + 0.75 + 1.36 * sin(t) ** 0.8]; }; for (let i = 0; i < n; i++) { const [p, q] = a(i), [r, u] = a(i + 1), c = i % 2 ? col(0.98, 0.88, 0.68) : col(0.52, 0.12, 0.27); O.quad('telaT', [p, q, -14.6], [r, u, -14.6], [r, u, -11.9], [p, q, -11.9], c); } }
  tubo(O, 'tablazonL', [[0, y + 0.55, -9.8], [0, y + 0.6, 7.5]], (t) => 0.15 - 0.05 * t, 9, maderas.pino); tubo(O, 'lonaL', Array.from({ length: 21 }, (_, i) => [0.34, y + 0.5 + 0.02 * sin(i * 2), -7 + i * 0.6]), (t) => 0.17 + 0.02 * sin(t * 60), 8, col(1.04, 0.95, 0.78)); for (const z of [-8.4, -1.6, 5.8]) O.box('tablazonL', 0.1, y, z, 0.95, 0.42, 0.16, { color: maderas.brea, bevel: 0.02 });
  for (const z of [-4.5, 2.6]) for (let i = 0; i < 4; i++) O.lathe('cuerda', -0.95, y + i * 0.05, z, [[0.32 - i * 0.02, 0], [0.37 - i * 0.02, 0.03], [0.32 - i * 0.02, 0.055], [0.12, 0.05]], 14); void rnd; void det; return { F, C };
}

export function pesca(A) { const { O, rnd } = A, b = barcos.pesca, F = forma({ L: b.L, B: b.B, ...formas.pesca }), C = casco(A, F, { n: 20, tablas: 6, g: 0.045, cintas: [0.84], color: (j) => (j === 5 ? maderas.rojo : j === 4 ? maderas.crema : maderas.pino) }); C.cuadernas(-2.6, 2.6, 0.45, { an: 0.07, gr: 0.05 }); C.bancos([-1.7, 0.4, 1.8], 0.36); C.ojo(2.4, 0.6, 0.15); O.box('tabla', 0, 0.08, 0, 1.1, 0.03, 4, { skip: '' }); for (let i = 0; i < 26; i++) O.box('redL', rnd(-0.4, 0.4), 0.12 + rnd(0, 0.2), -0.8 + rnd(-0.5, 0.5), 0.5, 0.08, 0.4, { yaw: rnd(0, 6), bevel: 0.03, color: rnd(0.8, 1.2) }); return { F, C }; }
export function botePropio(A, L, B) { const F = forma({ L, B, borda: 0.52, q: 0.32, sube: 0.5, llena: 2.5, fina: 0.8 }), C = casco(A, F, { n: 20, tablas: 6, g: 0.045, cintas: [0.84], color: (j) => (j === 5 ? maderas.azul : j === 4 ? maderas.crema : maderas.roble) }); C.cuadernas(-2.6, 2.6, 0.45, { an: 0.07, gr: 0.05 }); C.bancos([-1.0, 0.7, -2.35], 0.3); A.O.box('tabla', 0, 0.02, 0, 1.0, 0.03, 4.2, { skip: '' }); C.ojo(2.5, 0.52, 0.14); return { F, C }; }

// En la playa: casco en construcción y dos barcas
export function enTierra(A) {
  const { O, k, det, rnd } = A;
  { const v = varados.grada, F = forma({ L: v.L, B: v.B, borda: 1.35, q: 1.2, sube: 1.3, popa: 1.5, llena: 2.5, fina: 0.74, fondo: 0.6 }), y = suelo(v.x, v.z) + 0.75 + 1.2;
    O.at(v.x, y, v.z, v.yaw, () => k.inclina(0, 0, 0, 0.055, () => {
      const alto = (u, j) => j < 5 || (j === 5 && u < 0.62) || (j === 6 && u < 0.1 && u > -0.85), C = casco(A, F, { n: 34, tablas: 10, tope: alto, color: (j, u) => (j === 0 && u < 0.55 ? maderas.plomo : j === 1 && u < -0.1 ? maderas.plomo : j < 3 && u < 0.1 ? maderas.brea : [maderas.pino, col(1.12, 0.9, 0.62), col(0.98, 0.74, 0.48)][j % 3]) });
      // Espigas que asoman del canto, a la espera de la tabla siguiente
      const m = round(70 * (0.4 + 0.6 * det)); for (const s of [-1, 1]) for (let i = 0; i < m; i++) { const u = -0.93 + (1.86 * i) / m; let j = 9; while (j > 0 && !alto(u, j)) j--; const p = F.P(u, (j + 1) / 10), q = F.P(u, (j + 1.32) / 10), d = 0.045; O.quad('espiga', [s * p[0], p[1], p[2] - d], [s * p[0], p[1], p[2] + d], [s * q[0], q[1], q[2] + d], [s * q[0], q[1], q[2] - d], 1.1); O.quad('espiga', [s * p[0], p[1], p[2] + d], [s * p[0], p[1], p[2] - d], [s * q[0], q[1], q[2] - d], [s * q[0], q[1], q[2] + d], 1.1); }
      C.cuadernas(-5.2, 2.6, 0.6, { s0: 0, s1: 0.46, an: 0.13, gr: 0.13, c: maderas.pino });
      // Marcas de montaje en pintura roja sobre las tablas, por dentro y por fuera (trazos sueltos: no copian ningún signo leído)
      for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const u = -0.78 + i * 0.12, p = F.P(u, 0.37), N = C.normal(u, 0.37), f = (dz, dy) => [(p[0] + N[0] * 0.02) * s, p[1] + dy, p[2] + dz]; for (const [a, b] of [[[0, -0.1], [0.02, 0.12]], [[0.0, 0.1], [0.12, 0.04]], i % 2 ? [[0, 0], [0.12, -0.05]] : [[0.1, 0.04], [0.1, -0.1]]]) { const A1 = f(...a), B1 = f(...b); tubo(O, 'rojoLiso', [A1, B1], 0.013, 4); } }
      C.punta(1, [[0.3, 0.7], [0.55, 1.15]], 0.15, 0.12, maderas.pino); C.punta(-1, [[0.25, 0.8], [0.05, 1.4]], 0.15, 0.12, maderas.pino);
    }, 'X'));
    // Picaderos y puntales
    for (let i = 0; i < 7; i++) { const z = v.z - 6.6 + i * 2.15, g = suelo(v.x, z), t = y - 1.2 - 0.12 - (z - v.z) * 0.055; for (let c = 0, q = g - 0.15; q < t - 0.05; c++, q += 0.24) O.box('tablazonL', v.x, q, z, c % 2 ? 0.5 : 1.3, min(0.235, t - q), c % 2 ? 0.9 : 0.36, { color: rnd(0.75, 1), bevel: 0.02 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = v.z - 5.6 + i * 2.2, u = ((z - v.z) * 2) / v.L, p = F.P(u, 0.55), a = [v.x + s * (p[0] + 0.02), y + p[1] - (z - v.z) * 0.055, z], b = [v.x + s * (p[0] + 1.25), suelo(v.x, z) - 0.05, z + 0.1]; tubo(O, 'tablazonL', [a, b], 0.07, 6, maderas.roble); O.box('tablazonL', b[0], b[1], b[2], 0.4, 0.12, 0.4, { color: 0.8 }); }
    for (let i = 0; i < 9; i++) O.box('tablazonL', v.x, suelo(v.x, -0.4 + i * 1.0) - 0.05, -0.4 + i * 1.0, 4.4, 0.17, 0.22, { color: rnd(0.55, 0.75), yaw: rnd(-0.03, 0.03), bevel: 0.02 }); // vía de traviesas hasta el agua
    // Andamio bajo del costado de babor
    for (const z of [-11.5, -8.6, -5.7]) for (const x of [-3.05, -4.05]) tubo(O, 'tablazonL', [[v.x + x, suelo(v.x + x, z) - 0.1, z], [v.x + x, 3.55, z]], 0.05, 6, maderas.roble); for (let i = 0; i < 3; i++) O.box('tabla', v.x - 3.25 - i * 0.3, 3.4, -8.6, 0.28, 0.06, 6.6, { skip: '', color: rnd(0.85, 1.1) }); }
  const vara = (v, color, extra) => { const F = forma({ L: v.L, B: v.B, borda: 0.66, q: 0.3, sube: 0.6, llena: 2.4, fina: 0.85 }), y = suelo(v.x, v.z) + 0.34; O.at(v.x, y, v.z, v.yaw, () => k.inclina(0, 0, 0, 0.1, () => { const C = casco(A, F, { n: 20, tablas: 6, g: 0.045, cintas: [0.84], color }); C.cuadernas(-v.L * 0.4, v.L * 0.4, 0.45, { an: 0.07, gr: 0.05 }); C.bancos([-1.6, 0.2, 1.7], 0.42); C.ojo(v.L * 0.37, 0.66, 0.15); extra?.(C, F); }, 'X')); for (const z of [-1.4, 1.2]) O.box('tablazonL', v.x, suelo(v.x, v.z + z) - 0.05, v.z + z, 1.5, 0.16, 0.2, { color: 0.7 }); };
  // Barca con cabeza de caballo en la proa
  vara(varados.caballo, (j) => (j === 5 ? maderas.azul : j === 4 ? maderas.crema : maderas.roble), () => { const z = 3.3, c = maderas.crema; tubo(O, 'tablazonL', curva([[0, 0.7, z - 0.12], [0, 1.2, z + 0.12], [0, 1.72, z + 0.2], [0, 2.02, z + 0.14]]), (t) => 0.17 - 0.05 * t, 9, c); tubo(O, 'tablazonL', curva([[0, 2.02, z + 0.02], [0, 2.02, z + 0.24], [0, 1.84, z + 0.52], [0, 1.72, z + 0.66]]), (t) => 0.13 - 0.05 * t + 0.02 * sin(t * PI), 9, c); for (const s of [-1, 1]) { tubo(O, 'tablazonL', [[s * 0.06, 2.1, z + 0.06], [s * 0.08, 2.3, z + 0.03]], (t) => 0.045 - 0.035 * t, 6, c); O.at(s * 0.11, 2.0, z + 0.25, s * H, () => O.lathe('oscuro', 0, 0, 0, [[0, -0.03], [0.03, 0], [0, 0.03]], 8)); } for (let i = 0; i < 9; i++) { const t = i / 8; O.box('tablazonL', 0, 1.0 + t * 1.08, z - 0.2 + 0.2 * t, 0.05, 0.17, 0.16, { color: maderas.rojo, skip: '' }); } tubo(O, 'rojoLiso', [[0.0, 1.88, z + 0.62], [0.13, 1.92, z + 0.5], [0.12, 2.08, z + 0.2]], 0.016, 5); });
  vara(varados.barca, (j) => (j === 5 ? maderas.rojo : maderas.pino), () => { for (const s of [-1, 1]) remo(O, [s * 0.3, 0.62, -2.2], [s * 0.34, 0.66, 1.7], 0.8, 0.03); });
}
void atan2;
