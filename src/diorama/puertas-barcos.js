// Barcos del muelle hacia 1899: velero de cabotaje de aparejo latino, laúdes y botes de remos. Cascos de dos puntas con el generador del Puerto púnico.
// Cada uno se dibuja con z a lo largo (proa +), x de costado e y = 0 en el agua. Aparejo y medidas son hipótesis a partir de los barcos de vela latina de la foto del puerto.
import { col } from './orden.js';
import { tubo, comba, curva, forma, casco, remo } from './puerto-barcos.js';
import { AGUA, falucho as FA } from './puertas-datos.js';
const { sin, cos, abs, PI, max, min, round } = Math, H = PI / 2;
export const PINTURA = { blanco: col(0.97, 0.94, 0.86), azul: col(0.12, 0.3, 0.46), verde: col(0.15, 0.36, 0.26), rojo: col(0.55, 0.12, 0.09), negro: col(0.13, 0.12, 0.12), ocre: col(0.95, 0.66, 0.28), pino: col(1.06, 0.84, 0.58), roble: col(0.8, 0.56, 0.38), cobre: col(0.36, 0.2, 0.15) };
const P = PINTURA, cabo = (O, a, b, cae = 0.08, r = 0.014) => tubo(O, 'cuerda', comba(a, b, cae), r, 5);
// Entena: palo largo y fino en dos piezas, más grueso donde cuelga del mástil. a: pena baja (proa); b: pena alta (popa)
const entena = (O, a, b, r) => tubo(O, 'tablazonL', comba(a, b, -0.018 * Math.hypot(...a.map((v, i) => v - b[i])), 14), (t) => r * (0.4 + 0.6 * sin(PI * min(1, 0.12 + t * 0.86))), 8, P.pino);
// Vela recogida y atada a la entena: un rollo irregular con sus matafiones
function aferrada(A, a, b, r, c = col(1.1, 1.02, 0.86)) {
  const { O, det } = A, n = det > 0.5 ? 30 : 14, L = Math.hypot(...a.map((v, i) => v - b[i])), p = comba(a, b, -0.018 * L, n).slice(1, -1).map(([x, y, z], i) => [x + 0.02 * sin(i * 1.7), y - r * 1.25 - 0.03 * sin(i * 1.3), z]);
  tubo(O, 'lonaL', p, (t) => r * (0.55 + 0.75 * sin(PI * t) ** 0.6) * (1 + 0.14 * sin(t * n * 2.1)), 9, c); for (let i = 1; i < p.length; i += det > 0.5 ? 3 : 4) { const q = p[i]; O.at(q[0], q[1], q[2], 0, () => tubo(O, 'cuerda', [[0, -r * 0.2, -0.02], [0, -r * 0.2, 0.02]], r * 1.42, 8)); }
}
// Vela latina abierta: triángulo entre la entena y el puño de escota, con bolsa
export function latina(A, a, b, e, { bolsa = 0.6, lado = 1, c = col(1.18, 1.1, 0.95), pan = 9 } = {}) {
  const { O, det } = A, n = round(26 * max(0.5, det)), m = round(16 * max(0.5, det)), l = O.lot('lona'), f = []; const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  const punto = (u, v) => { const p = mix(mix(a, b, u), e, v), k = bolsa * sin(PI * min(1, v * 0.75 + 0.12)) * sin(PI * u) ** 0.7 * (1 - v * 0.7); return [p[0] + lado * k, p[1] - 0.1, p[2]]; }, d = 0.01;
  for (let j = 0; j <= m; j++) { const v = (j / m) * 0.995, fila = []; for (let i = 0; i <= n; i++) { const u = i / n, p = punto(u, v), q = punto(min(1, u + d), v), r = punto(u, v + d), s = punto(max(0, u - d), v), x = q.map((w, h) => w - s[h]), y = r.map((w, h) => w - p[h]); let N = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const h = Math.hypot(...N) || 1, g = N[0] * lado < 0 ? -1 : 1; N = N.map((w) => (w * g) / h); const cos2 = abs(((u * pan) % 1) - 0.5) > 0.46 ? 0.8 : 1; fila.push(O.vert(l, ...p, ...N, c.clone().multiplyScalar(cos2), 1, 0.15 * v, u)); } f.push(fila); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) lado > 0 ? l.i.push(f[j][i], f[j + 1][i + 1], f[j + 1][i], f[j][i], f[j][i + 1], f[j + 1][i + 1]) : l.i.push(f[j][i], f[j + 1][i], f[j + 1][i + 1], f[j][i], f[j + 1][i + 1], f[j][i + 1]);
}
const pintado = (alto, cinta, bajo, tablas) => (j) => (j < tablas * 0.45 ? bajo : j === tablas - 2 ? cinta : alto);
const COLORES = [[P.blanco, P.azul, P.verde], [P.blanco, P.rojo, P.cobre], [P.azul, P.blanco, P.rojo], [P.blanco, P.verde, P.rojo], [P.verde, P.blanco, P.cobre]];
const motones = (O, x, y, z) => O.box('tablazonL', x, y - 0.09, z, 0.07, 0.18, 0.12, { bevel: 0.02, skip: '', color: P.roble });

// Laúd de costa: abierto, un palo inclinado a proa y la entena arriada a medias
export function laud(A, i, { suelta = false } = {}) {
  const { O, k, rnd, det } = A, L = 8.2, B = 2.5, F = forma({ L, B, borda: 0.72, q: 0.42, sube: 0.62, popa: 0.45, llena: 2.6, fina: 0.8 }), [a, c, b] = COLORES[i % 5];
  const C = casco(A, F, { mat: 'cascoP', n: 26, tablas: 8, g: 0.05, cintas: [0.86], dentro: P.ocre, regala: i % 2 ? P.negro : P.roble, color: pintado(a, c, b, 8) }); C.cuadernas(-3.2, 3.2, 0.42, { s1: 0.95, an: 0.07, gr: 0.05, c: P.ocre }); C.bancos([-2.3, -0.7, 1.9], 0.44, P.pino); C.cubierta(2.6, 3.7, 0.62, { c: 0.95 }); C.cubierta(-3.7, -2.95, 0.55, { c: 0.95 }); C.cubierta(-2.9, 2.6, -0.06, { c: 0.7 });
  C.punta(1, [[0.05, 0.3], [0.02, 0.42]], 0.09, 0.08, c); C.punta(-1, [[0.03, 0.16]], 0.08, 0.07, c);
  const pz = 0.75, top = [0, 4.5, pz + 0.95]; tubo(O, 'tablazonL', [[0, -0.1, pz], [0, 2.2, pz + 0.45], top], (t) => 0.085 - 0.03 * t, 8, P.pino); O.lathe('tablazonL', top[0], top[1] - 0.02, top[2], [[0.05, 0], [0.08, 0.05], [0, 0.12]], 8, { color: c }); motones(O, 0.06, top[1] - 0.1, top[2]);
  const giro = [0.12, -0.1, 0.06, -0.14, 0.1][i % 5]; O.at(0.14, 0, pz + 0.8, giro, () => { const p0 = [0, suelta ? 1.1 : 1.9 + 0.3 * (i % 3), 3.1], p1 = [0, suelta ? 7.1 : 6.3 + 0.4 * (i % 2), -4.1]; entena(O, p0, p1, 0.07); if (suelta) latina(A, p0, p1, [0.5, 0.95, -4.0], { lado: 1, bolsa: 0.75 }); else aferrada(A, p0, p1, 0.085, i % 3 === 2 ? col(0.86, 0.5, 0.32) : undefined); if (suelta) cabo(O, [0.5, 0.95, -4.0], [0.5, 0.75, -4.15], 0.02); cabo(O, p1, [0.4, 0.8, -4.0], 0.25, 0.01); });
  for (const s of [-1, 1]) cabo(O, [0, 4.35, pz + 0.92], [s * 1.18, 0.8, -0.3], 0.05); cabo(O, [0, 4.4, pz + 0.94], [0.1, 0.5, -1.6], 0.05, 0.01);
  // Aperos: remos tendidos, nasas, red amontonada y boyas de corcho
  for (const s of [-1, 1]) remo(O, [s * 0.62, 0.56, -2.7], [s * 0.72, 0.62, 1.6], 0.8, 0.03, P.pino); red(A, 0, 0.0, -1.5, 0.6, 0.32, i); if (i % 2) for (let q = 0; q < 3; q++) k.cesta(-0.4 + q * 0.4, -0.05, 1.2 + 0.1 * q, 0.2, 0.26, q ? null : [col(0.75, 0.82, 0.88), 0.045], 12); else for (let q = 0; q < 2; q++) nasa(A, -0.35 + q * 0.7, 0.0, 1.15, 0.24, 0.5);
  O.box('tablazonL', 0, -0.35, -L / 2 - 0.07, 0.05, 1.1, 0.4, { bevel: 0.02, skip: '', color: c }); tubo(O, 'tablazonL', [[0, 1.12, -4.1], [0.12, 1.2, -3.2]], 0.03, 6, P.roble); if (det > 0.5) for (let q = 0; q < 5; q++) O.lathe('corcho', rnd(-0.3, 0.3), 0.3 + rnd(0, 0.1), -1.5 + rnd(-0.4, 0.4), [[0, 0], [0.07, 0.01], [0.07, 0.05], [0, 0.06]], 8);
  return { F, C };
}
export const red = (A, x, y, z, r, h, f = 0) => { const { O, det } = A, n = det > 0.5 ? 18 : 10, m = 6, l = O.lot('red'), filas = [], c = f % 2 ? col(0.95, 0.72, 0.5) : col(0.62, 0.5, 0.42); for (let j = 0; j <= m; j++) { const t = j / m; filas.push(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 2 * PI, R = r * (1 - t) ** 0.75 * (1 + 0.16 * sin(a * 3 + f + t * 4) + 0.07 * sin(a * 7 + f)), hh = h * t ** 0.8 * (1 + 0.14 * sin(a * 2 + f)); return O.vert(l, x + R * cos(a), y + hh, z + R * sin(a) * 0.85, cos(a) * 0.75, 0.66, sin(a) * 0.75, c, 0.75 + 0.25 * t, a * r * 2, t * r * 2); })); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) l.i.push(filas[j][i], filas[j + 1][i + 1], filas[j][i + 1], filas[j][i], filas[j + 1][i], filas[j + 1][i + 1]);
  for (let q = 0; q < (det > 0.5 ? 9 : 4); q++) { const a = q * 0.74 + f, R = r * 0.78; O.lathe('corcho', x + R * cos(a), y + h * 0.36, z + R * 0.85 * sin(a), [[0, 0], [0.065, 0.01], [0.065, 0.05], [0, 0.06]], 7); } };
export const nasa = (A, x, y, z, r, h) => { const { O } = A; O.lathe('mimbre', x, y, z, [[r * 0.8, 0], [r, h * 0.25], [r, h * 0.55], [r * 0.55, h * 0.9], [r * 0.4, h], [r * 0.3, h * 0.96], [r * 0.5, h * 0.7]], 12); for (const v of [0.25, 0.55]) O.lathe('cuerda', x, y + h * v - 0.015, z, [[r * 0.99, 0], [r * 1.06, 0.015], [r * 0.99, 0.03]], 12); };

// Bote de servicio, abierto y sin palo
export function bote(A, i, { remos = true } = {}) {
  const { O } = A, L = 4.9, B = 1.65, F = forma({ L, B, borda: 0.5, q: 0.3, sube: 0.42, popa: 0.3, llena: 2.5, fina: 0.8 }), [a, c, b] = COLORES[(i + 1) % 5];
  const C = casco(A, F, { mat: 'cascoP', n: 20, tablas: 6, g: 0.04, cintas: [], dentro: P.ocre, regala: c, color: pintado(a, c, b, 6) }); C.cuadernas(-1.9, 1.9, 0.38, { s1: 0.95, an: 0.05, gr: 0.035, c: P.ocre }); C.bancos([-1.55, -0.25, 1.25], 0.3, P.pino); C.cubierta(-1.8, 1.8, -0.04, { c: 0.7 }); if (remos) for (const s of [-1, 1]) remo(O, [s * 0.32, 0.36, -1.5], [s * 0.4, 0.4, 1.35], 0.6, 0.025, P.pino); return { F, C };
}

// Velero de cabotaje: cubierta corrida, escotilla, palo mayor y mesana de vela latina
export const HOJA = [-2.6, 0.7, 1.05]; // escotilla: de z a z, media anchura
export function velero(A) {
  const { O, k, rnd, det } = A, { L, B } = FA, F = forma({ L, B, borda: FA.borda - AGUA, q: 1.25, sube: 0.85, popa: 0.75, llena: 2.9, fina: 0.72, fondo: 0.6 }), y = FA.cub - AGUA, mz = 2.6, pz = -6.1;
  const C = casco(A, F, { mat: 'cascoP', n: 40, tablas: 12, g: 0.09, cintas: [0.8], dentro: P.roble, regala: P.negro, color: (j) => (j < 6 ? P.cobre : j === 9 ? P.azul : j === 10 ? P.blanco : j === 11 ? P.negro : P.blanco) }); C.cubierta(-7.4, 7.2, y, { hueco: [HOJA], c: 1.05 });
  C.punta(1, [[0.18, 0.4], [0.24, 0.62]], 0.14, 0.12, P.negro); C.punta(-1, [[0.1, 0.3]], 0.13, 0.1, P.negro); C.ojo(6.3, 1.86, 0.17);
  // Bodega a la vista, con sacos, y tapa de cuarteles a un lado
  const [h0, h1, hx] = HOJA; O.quad('tabla', [-hx, -0.3, h0], [-hx, -0.3, h1], [hx, -0.3, h1], [hx, -0.3, h0], 0.55); for (const s of [-1, 1]) O.at(s * hx, 0, (h0 + h1) / 2, -s * H, () => O.quad('tabla', [-(h1 - h0) / 2, -0.3, 0], [(h1 - h0) / 2, -0.3, 0], [(h1 - h0) / 2, y, 0], [-(h1 - h0) / 2, y, 0], 0.6, [0.5, 0.5, 0.9, 0.9])); for (const [z, a] of [[h0, 0], [h1, PI]]) O.at(0, 0, z, a, () => O.quad('tabla', [-hx, -0.3, 0], [hx, -0.3, 0], [hx, y, 0], [-hx, y, 0], 0.6, [0.5, 0.5, 0.9, 0.9])); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 5) saco(A, -0.75 + i * 0.5, -0.28 + (j > 2 ? 0.02 : 0.24 * (i % 2)), h0 + 0.45 + j * 0.78, rnd(-0.2, 0.2), H);
  for (let i = 0; i < 3; i++) O.box('tabla', 0.0 + i * 0.05, y + 0.02 + i * 0.07, 1.6 + i * 0.05, 1.9, 0.06, 0.8, { bevel: 0.01, skip: '', yaw: 0.04 * i });
  // Palo mayor inclinado a proa, entena con la vela aferrada, jarcia y mesana
  const top = [0, 10.6, mz + 1.5]; tubo(O, 'tablazonL', [[0, -0.6, mz], [0, 5, mz + 0.7], top], (t) => 0.17 - 0.07 * t, 10, P.pino); O.lathe('tablazonL', 0, 10.55, mz + 1.5, [[0.1, 0], [0.14, 0.08], [0, 0.22]], 9, { color: P.rojo }); O.box('tablazonL', 0, y, mz + 0.02, 0.62, 0.16, 0.62, { color: P.negro, bevel: 0.03 }); motones(O, 0.1, 10.4, mz + 1.48); motones(O, -0.1, 10.1, mz + 1.45);
  { const a = [0.24, 5.9, mz + 6.6], b = [0.24, 13.9, mz - 7.2]; entena(O, a, b, 0.13); aferrada(A, a, b, 0.17); cabo(O, b, [0.6, 2.6, -7.3], 0.7, 0.016); cabo(O, a, [0.1, 2.9, 7.6], 0.12, 0.016); cabo(O, [0.1, 10.3, mz + 1.4], [0.24, 9.2, mz + 1.0], 0.01, 0.022); }
  for (const s of [-1, 1]) for (const z of [0.9, 1.5, 2.2]) { cabo(O, [0, 10.1, mz + 1.42], [s * (F.ancho(z, 1.9) + 0.02), 2.02, z], 0.05, 0.02); O.lathe('tablazonL', s * (F.ancho(z, 1.9) - 0.03), 1.98, z, [[0.05, 0], [0.09, 0.06], [0.05, 0.13]], 8, { color: P.roble }); }
  cabo(O, [0, 10.2, mz + 1.44], [0, 2.85, 8.05], 0.08, 0.02); tubo(O, 'tablazonL', [[0, 2.35, 6.9], [0, 2.75, 8.6], [0, 3.15, 10.1]], (t) => 0.12 - 0.06 * t, 8, P.pino); cabo(O, [0, 3.1, 9.9], [0, 0.7, 8.0], 0.04, 0.018);
  tubo(O, 'tablazonL', [[0, 1, pz], [0, 6.6, pz - 0.25]], (t) => 0.1 - 0.04 * t, 8, P.pino); { const a = [-0.16, 4.1, pz + 2.5], b = [-0.16, 8, pz - 2.4]; entena(O, a, b, 0.075); aferrada(A, a, b, 0.1); cabo(O, b, [-0.2, 2.7, -8.0], 0.2, 0.012); } for (const s of [-1, 1]) cabo(O, [0, 6.4, pz - 0.24], [s * 1.5, 2.1, pz + 0.7], 0.05, 0.014);
  // Tambucho, carroza de popa, timón, cabrestante, ancla de cepo, bidones y cabos adujados
  O.box('blanca', 0.55, y, -4.0, 1.3, 0.85, 1.2, { bevel: 0.03 }); O.box('verdeP', 0.55, y + 0.85, -4.0, 1.44, 0.07, 1.34, { bevel: 0.02 }); O.at(0.55, y, -3.39, 0, () => { for (const s of [-1, 1]) O.box('verdeP', s * 0.29, 0.06, 0, 0.54, 0.72, 0.04, { bevel: 0.01, skip: 'n' }); }); O.box('tablazonL', 0, 0.2, -8.42, 0.09, 2.2, 0.6, { bevel: 0.03, skip: '', color: P.cobre }); tubo(O, 'tablazonL', [[0, 2.65, -8.3], [0.05, 2.5, -7.4], [0.12, 2.28, -6.7]], 0.055, 7, P.roble);
  O.at(0, y, 5.2, 0, () => { for (const s of [-1, 1]) O.box('tablazonL', s * 0.62, 0, 0, 0.12, 0.8, 0.3, { bevel: 0.02, color: P.negro }); tubo(O, 'tablazonL', [[-0.85, 0.55, 0], [0.85, 0.55, 0]], 0.13, 10, P.roble); for (let i = 0; i < 9; i++) O.at(-0.28 + i * 0.07, 0.55, 0, 0, () => tubo(O, 'hierro', [[-0.02, 0, 0], [0.02, 0, 0]], 0.155, 9)); }); O.at(-0.75, y + 0.06, 6.2, 0.5, () => { tubo(O, 'hierro', [[0, 0, -0.6], [0, 0, 0.6]], 0.045, 6); for (const s of [-1, 1]) tubo(O, 'hierro', curva([[0, 0, 0.6], [s * 0.26, 0.02, 0.48], [s * 0.42, 0.04, 0.16]], 4), 0.04, 6); tubo(O, 'tablazonL', [[0, -0.02, -0.5], [0, 0.72, -0.5]], 0.05, 6, P.roble); });
  for (const [x, z] of [[1.1, 4.1], [-1.2, 3.9], [-0.9, -6.7]]) for (let i = 0; i < 4; i++) O.lathe('cuerda', x, y + i * 0.05, z, [[0.24 - i * 0.012, 0], [0.31 - i * 0.012, 0.025], [0.24 - i * 0.012, 0.05], [0.1, 0.045]], 14); for (const [x, z] of [[-1.25, -4.9], [-0.75, -4.95]]) k.poner('m_barril', x, y, z, z, 0.8); for (let i = 0; i < 5; i++) saco(A, -0.95 + (i % 3) * 0.32 + (i > 2 ? 0.16 : 0), y + (i > 2 ? 0.24 : 0), 4.3 - (i > 2 ? 0.02 : 0) + 0.05 * (i % 2), 0.1 * i, 0);
  for (const s of [-1, 1]) for (const z of det > 0.5 ? [-5, -2.5, 0, 2.6, 5] : [-3, 3]) { const x = s * (F.ancho(z, 1.1) + 0.1); O.lathe('cuerda', x, 0.75, z, [[0, 0], [0.1, 0.05], [0.12, 0.28], [0.08, 0.46], [0, 0.5]], 8); cabo(O, [x, 1.2, z], [x - s * 0.02, 1.9, z], 0, 0.01); }
  return { F, C };
}
// Saco lleno y atado. inclina: tumbado
export function saco(A, x, y, z, yaw = 0, tumba = H, c) {
  const { O, k, rnd } = A, v = rnd(0.86, 1.08), kk = c || col(0.92 * v, 0.76 * v, 0.54 * v); O.at(x, y, z, yaw, () => { const f = () => O.lathe('lonaL', 0, 0, 0, [[0.02, 0], [0.2, 0.02], [0.25, 0.16], [0.24, 0.42], [0.19, 0.6], [0.06, 0.68], [0.05, 0.71], [0.12, 0.8], [0.02, 0.77]], 10, { color: kk }); tumba ? k.inclina(0, 0.2, -0.36, tumba, f, 'X') : f(); });
}
