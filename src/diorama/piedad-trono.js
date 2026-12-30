// El trono de la Virgen de la Piedad en Lunes Santo: caoba con apliques de plata, a hombros, cuatro torres cónicas de flor blanca, un campo de velas y una cruz alta con sudario.
// Origen en el suelo, bajo el centro; mira a +Z. Composición según fotografías; medidas, molduras y adornos, propios.
import * as T from '../../vendor/three.module.js';
import { linePath } from './obra.js';
import { tubo, curva } from './puerto-barcos.js';
import { planta, tapa, voluta, loma, ligeroPaso } from './encuentro-tronos.js';
import { trono as V, BARRAS } from './piedad-datos.js';
const { sin, cos, PI, max, round, abs } = Math, H = PI / 2, TAU = 2 * PI;
export const APOYO = [0, 3.04, -0.12], CRUZ = { y0: 2.9, y1: 6.25, brazo: 5.62, medio: 0.78, z: -0.86, g: 0.062 };
export const TORRES = [[0.8, 1.5, 4.72], [-0.8, 1.5, 4.72], [0.8, -1.5, 4.62], [-0.8, -1.5, 4.62]]; // [V] conos de flor en las cuatro esquinas
const tumba = (O, fn, x, y, z, yaw) => O.at(x, y, z, yaw, () => { O.stack.push(O.stack.at(-1).clone().multiply(new T.Matrix4().makeRotationX(H))); O.normals.push(new T.Matrix3().getNormalMatrix(O.stack.at(-1))); fn(); O.stack.pop(); O.normals.pop(); });
const cuerpo = (O, mat, P, y, perfil) => O.sweep(mat, linePath(P, true), y, perfil);
// Tulipa pequeña de cristal con la llama dentro, y vela suelta en su candelero de plata
function tulipa(O, x, y, z, s, fino) { O.lathe('plataT', x, y - 0.045 * s, z, [[0.006 * s, 0], [0.034 * s, 0.016 * s], [0.028 * s, 0.045 * s]], fino ? 9 : 6); O.lathe('tulipaE', x, y, z, [[0.022 * s, 0], [0.046 * s, 0.032 * s], [0.05 * s, 0.075 * s], [0.038 * s, 0.115 * s], [0.06 * s, 0.155 * s]], fino ? 14 : 7); }
function vela(O, x, y, z, alto, fino) { const n = fino ? 10 : 5; O.lathe('plataT', x, y, z, [[0.034, 0], [0.036, 0.012], [0.014, 0.03], [0.02, 0.055], [0.012, 0.075], [0.028, 0.1], [0.028, 0.112], [0, 0.114]], n); O.lathe('cera', x, y + 0.11, z, [[0.014, 0], [0.014, alto], [0.01, alto + 0.006], [0, alto + 0.003]], n); O.lathe('velaE', x, y + alto + 0.118, z, [[0.002, 0], [0.0105, 0.018], [0.0075, 0.04], [0.001, 0.068]], fino ? 7 : 5); }
// Cono derecho cubierto de flor, por anillos; por dentro, espuma verde oscura
const cono = (A, x, y0, z, h, R, pon, paso) => { A.O.lathe('tapete', x, y0, z, Array.from({ length: 9 }, (_, i) => [R(i / 8) * 0.9, (h * i) / 8]), A.fino ? 12 : 7); const n = Math.ceil(h / paso); for (let i = 0; i <= n; i++) { const t = i / n, r = R(t), m = max(3, round((TAU * r) / (paso * 1.05))); for (let j = 0; j < m; j++) { const g = ((j + (i % 2) * 0.5 + 0.12 * A.rnd()) / m) * TAU; pon([x + r * sin(g), y0 + h * t, z + r * cos(g)], [sin(g) * 0.95, 0.3, cos(g) * 0.95]); } } };
export function construye(A) {
  const { O, fino, ligera, rnd } = A, a = V.w / 2, b = V.l / 2, m = 'caobaS', q = 'plataT', D = V.vara / 2;
  // Varas de caoba con contera de plata, y los travesaños que las unen
  for (const x of BARRAS) { const fuera = abs(x) > 1.2; for (const s of fuera ? [0] : [1, -1]) { const L = fuera ? V.vara - 0.4 : D - b + 0.2; O.box(m, x, V.y - 0.045, fuera ? 0 : s * (b + L / 2 - 0.35), 0.088, 0.09, L, { bevel: 0.016, skip: '' }); } for (const s of [1, -1]) tumba(O, () => O.lathe(q, 0, -0.2, 0, [[0.05, 0], [0.06, 0.015], [0.06, 0.04], [0.05, 0.055], [0.05, 0.14], [0.058, 0.155], [0.058, 0.18], [0.047, 0.2], [0.05, 0.235], [0.036, 0.27], [0.014, 0.285], [0.019, 0.305], [0, 0.325]], fino ? 14 : 8), x, V.y, s * (D - 0.1), s > 0 ? 0 : PI); }
  for (const s of [1, -1]) for (const z of [b + 0.12, D - 0.5]) O.box(m, 0, V.y + 0.047, s * z, BARRAS.at(-1) * 2 + 0.16, 0.075, 0.085, { bevel: 0.015, skip: '' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (a - 0.16), z = sz * (b - 0.4); O.box(m, x, 0.42, z, 0.1, 1.05, 0.1, { bevel: 0.014, skip: '' }); O.lathe(m, x, 0.36, z, [[0.03, 0], [0.06, 0.02], [0.06, 0.07]], 8); } // patas de reposo
  // Tres cuerpos escalonados
  const P1 = planta(a, b, { rc: 0.18, bow: 0.05 }), P2 = planta(a * 0.84, b * 0.86, { rc: 0.15, bow: 0.05 }), P3 = planta(0.62, 0.86, { rc: 0.1, bow: 0.04 });
  cuerpo(O, m, P1, 1.6, [[-0.12, 0, 0.5], [0.07, 0, 0.6], [0.11, 0.03], [0.11, 0.06], [0.06, 0.09, 0.8], [0.03, 0.13], [0.0, 0.19, 0.8], [0.0, 0.42], [0.03, 0.47, 0.8], [0.08, 0.51], [0.11, 0.55], [0.11, 0.6], [0.05, 0.63], [-0.02, 0.64]]); tapa(O, m, P1, 2.235);
  cuerpo(O, m, P2, 2.23, [[0.06, 0, 0.6], [0.06, 0.04], [0.0, 0.08, 0.8], [-0.03, 0.17], [0.0, 0.25, 0.8], [0.05, 0.29], [0.05, 0.33], [0, 0.345]]); tapa(O, 'tapete', P2, 2.57); cuerpo(O, m, P3, 2.55, [[0.04, 0, 0.6], [0.0, 0.08], [0.0, 0.3], [0.05, 0.36, 0.8], [0.05, 0.41], [0, 0.42]]); tapa(O, 'tapete', P3, 2.965);
  for (const [P, y, s] of [[P1, 1.665, 0.112], [P1, 2.17, 0.112], [P2, 2.545, 0.052]]) cuerpo(O, q, P, y, [[s - 0.01, 0, 0.7], [s + 0.012, 0.007], [s + 0.012, 0.022], [s - 0.01, 0.028]]); // cordones de plata
  // Apliques de plata: cartela en cada frente, hojas y veneras entre pilastrillas
  const p = (k, x, y, z, g, w, h = w) => A.pon2(q, k, x, y, z, g, w, h); for (const [x, z, g] of [[0, b + 0.075, 0], [0, -b - 0.075, PI], [a + 0.075, 0, H], [-a - 0.075, 0, -H]]) { p('p_cartela', x, 1.77, z, g, 0.6, 0.4); } for (const s of [-1, 1]) { for (const z of [-1.42, -0.86, 0.86, 1.42]) p(abs(z) > 1 ? 'p_hojas' : 'p_venera', s * (a + 0.04), 1.8, z, s * H, abs(z) > 1 ? 0.42 : 0.3, 0.32); for (const x of [-0.66, 0.66]) p('p_hojas', x, 1.8, s * (b + 0.04), s > 0 ? 0 : PI, 0.42, 0.32); for (const z of [-1.1, -0.4, 0.4, 1.1]) p('p_guirnalda', s * (a * 0.84 + 0.02), 2.5, z, s * H, 0.52, 0.36); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const u = [sx * 0.71, sz * 0.71], x = sx * (a - 0.07), z = sz * (b - 0.07); voluta(O, q, [x, 2.18, z], u, -0.9, 0.62, 5.0, 0.026, fino); voluta(O, q, [x, 1.72, z], u, 0.9, 0.5, -5.0, 0.024, fino); }
  // Torres cónicas: flor blanca apretada, más ancha abajo, con tulipas hundidas entre las flores
  for (const [x, z, alto] of TORRES) { const y0 = 2.56, h = alto - y0, R = (t) => 0.055 + 0.315 * (1 - t) ** 0.92; cono(A, x, y0, z, h, R, (c, n) => { const u = rnd(); A.flor(u < 0.12 ? 'lirioB' : u < 0.2 ? 'nube' : u < 0.235 ? 'hoja' : 'blanco', c, n, 1); }, ligeroPaso(A, 0.088));
    for (let i = 0; i < 6; i++) { const g = (i / 6) * TAU; A.flor(i % 2 ? 'blanco' : 'nube', [x + 0.035 * sin(g), alto + 0.02, z + 0.035 * cos(g)], [0.4 * sin(g), 1, 0.4 * cos(g)], 0.9); } const n = ligera ? 8 : 18; for (let i = 0; i < n; i++) { const t = (i + 0.4) / n, g = i * 2.39996 + x * 3 + z, r = R(t * 0.94) + 0.05; tulipa(O, x + r * sin(g), y0 + 0.12 + (h - 0.16) * t, z + r * cos(g), 1.02, fino); } tulipa(O, x, alto + 0.08, z, 1.25, fino); }
  // Flor en las gradas, todo alrededor
  for (const s of [-1, 1]) { loma(A, ['blanco', 'blanco', 'lirioB', 'nube', 'blanco'], s * (a - 0.1), 2.25, 0, 0.12, b * 0.8, 0.17, 0.08); loma(A, ['blanco', 'nube', 'blanco', 'lirioB'], 0, 2.25, s * (b - 0.13), a * 0.76, 0.14, 0.17, 0.08); loma(A, ['blanco', 'blanco', 'nube', 'hoja', 'blanco'], s * 0.78, 2.56, 0, 0.17, 0.98, 0.34, 0.082); }
  loma(A, ['blanco', 'lirioB', 'blanco', 'nube'], 0, 2.56, -1.4, 0.42, 0.3, 0.36, 0.085); loma(A, ['blanco', 'nube', 'blanco'], 0, 2.95, 0.62, 0.5, 0.17, 0.09, 0.08);
  // Campo de velas delante de la imagen: siete hileras que suben hacia ella
  for (let j = 0; j < 7; j++) { const z = b * 0.86 - 0.16 - j * 0.12, n = j < 2 ? 6 : 5 + (j % 2), w = j < 5 ? 0.4 : 0.44; for (let i = 0; i < n; i++) vela(O, -w + (2 * w * i) / (n - 1), 2.575, z, 0.16 + 0.052 * j + 0.012 * rnd(), fino); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) vela(O, s * (a * 0.84 - 0.07), 2.575, -0.92 + i * 0.3, 0.42, fino);
  // Cruz alta detrás de la imagen
  { const C = CRUZ; O.box('madera', 0, C.y0, C.z, 2 * C.g, C.y1 - C.y0, 2 * C.g * 0.8, { bevel: 0.012, skip: '' }); O.box('madera', 0, C.brazo - C.g, C.z, 2 * C.medio, 2 * C.g, 2 * C.g * 0.8, { bevel: 0.012, skip: '' }); for (const [x, y, w, h] of [[0, C.y1, 0.16, 0.05], [C.medio, C.brazo - 0.08, 0.05, 0.16], [-C.medio, C.brazo - 0.08, 0.05, 0.16]]) O.box(q, x, y, C.z, w, h, 0.13, { bevel: 0.012, skip: '' }); O.box('blancoM', 0, 6.0, C.z + 0.07, 0.3, 0.13, 0.02, { bevel: 0.006, skip: '' }); O.lathe(q, 0, C.y0, C.z, [[0.16, 0], [0.17, 0.03], [0.11, 0.07], [0.1, 0.12]], fino ? 16 : 8); }
  void curva; void round; void cos; void max;
}
// Sudario: pasa por encima de los brazos de la cruz y cae por delante a los dos lados. u a lo largo de la tela, v a lo ancho
export const sudario = (s) => (u, v, alto) => { void alto; const C = CRUZ, L = 1.72, d = u * L, w = 0.34 - 0.05 * u, x0 = s * (0.36 + 0.07 * u), onda = 0.02 * sin(v * 17 + s) * (0.3 + u), R = 0.085; if (d < 0.5) { const y = C.brazo + 0.07 - (0.5 - d); return [x0 + (v - 0.5) * w, y, C.z - R - 0.01 + onda * 0.4]; } if (d < 0.68) { const k = ((d - 0.5) / 0.18) * PI; return [x0 + (v - 0.5) * w, C.brazo + 0.07 + 0.035 * sin(k), C.z - (R + 0.01) * cos(k)]; } return [x0 + (v - 0.5) * w, C.brazo + 0.07 - (d - 0.68), C.z + R + 0.015 + 0.05 * (d - 0.68) + onda]; };
