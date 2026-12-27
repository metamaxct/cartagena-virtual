// Lo que asusta: figuras al acecho, filos, papel rojo y papel desgarrado. Nadie es un retrato ni lleva nombre.
import { lamina } from './laminas.js';
const TAU = Math.PI * 2, { sin, cos, hypot } = Math;
export const ROJO = '#a3161a', SANGRE = '#7d0f14', NEGRO = '#0b090d';
/** Contorno dentado, como rasgado a mano, alrededor de una lista de puntos */
export function rasga(p, pts, paso = 0.03, k = 0.35) { const o = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], d = hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / paso)); for (let j = 0; j < n; j++) { const t = j / n, q = j ? (p.az() - 0.5) * paso * 2 * k : 0; o.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / d * q, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / d * q]); } }); return o; }
/** Mancha de papel rojo con salpicaduras. radio 1 */
export function mancha(p, x, y, k, c = ROJO, { gotas = 14, chorro = 0 } = {}) {
  c = { [ROJO]: '#74090e', '#6d0e12': '#560a0d' }[c] || c; const pts = [], n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = k * (i % 2 ? 0.52 + p.az() * 0.16 : 0.74 + p.az() * 0.5); pts.push([x + cos(a) * r, y + sin(a) * r * 0.82]); }
  p.rec([['M', (pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2], ...pts.map((q, i) => { const s = pts[(i + 1) % n]; return ['Q', ...q, (q[0] + s[0]) / 2, (q[1] + s[1]) / 2]; }), ['Z']], c, 0.008);
  for (let i = 0; i < gotas; i++) { const a = p.az() * TAU, d = k * (1.05 + p.az() * 0.9), r = k * (0.03 + p.az() * 0.09); p.rec([['M', x + cos(a) * (d - r * 3.2), y + sin(a) * (d - r * 3.2) * 0.85], ['Q', x + cos(a) * d - sin(a) * r * 1.5, y + sin(a) * d * 0.85 + cos(a) * r * 1.5, x + cos(a) * (d + r), y + sin(a) * (d + r) * 0.85], ['Q', x + cos(a) * d + sin(a) * r * 1.5, y + sin(a) * d * 0.85 - cos(a) * r * 1.5, x + cos(a) * (d - r * 3.2), y + sin(a) * (d - r * 3.2) * 0.85], ['Z']], c, 0.004); }
  for (let i = 0; i < chorro; i++) { const a = x + (p.az() - 0.5) * k * 1.1, l = k * (0.7 + p.az() * 1.3), w = k * (0.035 + p.az() * 0.04); p.rec([['M', a - w, y], ['L', a - w * 0.7, y - l], ['Q', a, y - l - w * 3, a + w * 0.7, y - l], ['L', a + w, y], ['Z']], c, 0.003); }
}
/** Navaja abierta. Largo 1 sobre x: la mano la coge por x = −0.28; punta en x = 0.5 */
export function navaja(p, roja) {
  p.rec([['M', -0.02, 0.045], ['L', 0.36, 0.05], ['Q', 0.45, 0.045, 0.5, -0.012], ['Q', 0.3, -0.05, -0.02, -0.045], ['Z']], '#c9d0d6', 0.01); p.rec([['M', 0.0, -0.01], ['L', 0.38, -0.004], ['Q', 0.45, -0.004, 0.5, -0.012], ['Q', 0.3, -0.05, 0.0, -0.043], ['Z']], '#f2f5f6', 0.002); p.raya([[0.03, 0.024], [0.34, 0.028]], '#7d868e', 0.006);
  if (roja) p.rec([['M', 0.2, 0.049], ['Q', 0.24, 0.0, 0.29, 0.012], ['Q', 0.33, -0.05, 0.37, -0.012], ['Q', 0.42, -0.04, 0.5, -0.012], ['Q', 0.45, 0.045, 0.36, 0.05], ['Z']], ROJO, 0.004);
  p.rec([['M', -0.5, -0.02], ['Q', -0.53, 0.035, -0.47, 0.055], ['Q', -0.25, 0.09, 0.03, 0.055], ['L', 0.03, -0.055], ['Q', -0.25, -0.02, -0.5, -0.02], ['Z']], '#3a2418', 0.012); p.caja(-0.02, -0.057, 0.06, 0.115, '#c79a45', 0.006); p.rec([['M', -0.52, -0.02], ['Q', -0.55, 0.035, -0.48, 0.057], ['L', -0.42, 0.064], ['L', -0.42, -0.022], ['Z']], '#c79a45', 0.006); for (const x of [-0.34, -0.22, -0.1]) p.disco(x, 0.022, 0.011, 0.011, '#c79a45', 0.003);
}
/** Hacha de cocina, de pie: el mango acaba en y = 0 y la hoja está arriba, hacia +x. Alto 1 */
export function hacha(p, roja) {
  p.rec([['M', -0.032, 0], ['Q', -0.05, 0.4, -0.03, 0.98], ['L', 0.03, 0.98], ['Q', 0.018, 0.4, 0.045, 0], ['Q', 0, -0.03, -0.032, 0], ['Z']], '#7a5534', 0.012); for (let i = 0; i < 4; i++) p.raya([[-0.024 + i * 0.013, 0.05], [-0.028 + i * 0.014, 0.75]], 'rgba(40,20,8,.45)', 0.004);
  p.rec([['M', -0.07, 0.95], ['L', 0.06, 0.96], ['Q', 0.2, 0.99, 0.33, 1.05], ['Q', 0.41, 0.85, 0.33, 0.62], ['Q', 0.2, 0.74, 0.06, 0.76], ['L', -0.07, 0.77], ['Z']], '#5f676e', 0.014); p.rec([['M', 0.26, 1.02], ['L', 0.33, 1.05], ['Q', 0.41, 0.85, 0.33, 0.62], ['L', 0.26, 0.68], ['Q', 0.32, 0.86, 0.26, 1.02], ['Z']], '#dfe5e8', 0.004);
  if (roja) { p.rec([['M', 0.31, 1.043], ['L', 0.33, 1.05], ['Q', 0.41, 0.85, 0.33, 0.62], ['L', 0.27, 0.675], ['Q', 0.2, 0.78, 0.25, 0.83], ['Q', 0.17, 0.9, 0.24, 0.95], ['Z']], ROJO, 0.004); for (const [x, y, l] of [[0.3, 0.66, 0.12], [0.335, 0.63, 0.07]]) p.rec([['M', x - 0.012, y], ['Q', x - 0.016, y - l, x, y - l - 0.012], ['Q', x + 0.016, y - l, x + 0.012, y], ['Z']], ROJO, 0.003); }
}
/** Revólver con el puño en el origen, cañón hacia +x. Largo 1 */
export function revolver(p) {
  p.rec([['M', -0.02, 0.06], ['L', -0.1, 0.06], ['Q', -0.2, -0.12, -0.24, -0.34], ['Q', -0.12, -0.42, -0.04, -0.34], ['Q', -0.02, -0.12, 0.06, -0.03], ['Z']], '#7a4a2c', 0.012); p.rec([['M', -0.14, 0.16], ['L', -0.17, 0.24], ['L', -0.09, 0.21], ['L', 0.78, 0.21], ['L', 0.78, 0.1], ['L', 0.36, 0.09], ['L', 0.34, -0.03], ['L', 0.04, -0.05], ['L', -0.1, 0.05], ['Z']], '#707a88', 0.012); p.caja(0.08, -0.035, 0.25, 0.2, '#8a95a3', 0.008); for (const y of [0.0, 0.055, 0.11]) p.raya([[0.1, y], [0.31, y]], '#2a3038', 0.012); p.caja(0.74, 0.2, 0.03, 0.04, '#707a88', 0.004); p.raya([[0.06, -0.04], [0.08, -0.12], [0.18, -0.12], [0.2, -0.035]], '#707a88', 0.018); p.raya([[0.4, 0.175], [0.76, 0.175]], '#c3cbd4', 0.008);
}
/** Pistola de bolsillo, con el puño en el origen y el cañón hacia +x. Largo 1 */
export function browning(p) { // de bolsillo, años veinte: corredera estrecha de morro redondo, empuñadura corta con cachas
  p.rec([['M', -0.15, 0.12], ['L', 0.12, 0.12], ['Q', 0.08, -0.08, 0.05, -0.34], ['Q', -0.08, -0.39, -0.2, -0.35], ['Q', -0.17, -0.1, -0.15, 0.12], ['Z']], '#2e333b', 0.012); p.rec([['M', -0.12, 0.04], ['L', 0.06, 0.04], ['Q', 0.04, -0.14, 0.02, -0.29], ['L', -0.15, -0.3], ['Q', -0.13, -0.1, -0.12, 0.04], ['Z']], '#4a2d1c', 0.008); p.disco(-0.05, -0.12, 0.026, 0.026, '#b98a45', 0.004);
  p.rec([['M', -0.24, 0.1], ['Q', -0.29, 0.13, -0.27, 0.19], ['Q', -0.25, 0.24, -0.17, 0.245], ['L', 0.5, 0.235], ['Q', 0.6, 0.225, 0.6, 0.17], ['Q', 0.6, 0.115, 0.52, 0.1], ['L', 0.28, 0.07], ['Z']], '#5b6470', 0.012); p.caja(0.59, 0.145, 0.05, 0.055, '#2a2f36', 0.004);
  for (let i = 0; i < 5; i++) p.raya([[-0.21 + i * 0.024, 0.125], [-0.21 + i * 0.024, 0.215]], '#2b3037', 0.007); p.caja(0.08, 0.16, 0.14, 0.04, '#39404a', 0.003); p.raya([[0.12, 0.08], [0.13, -0.03], [0.2, -0.065], [0.27, -0.02], [0.29, 0.08]], '#5b6470', 0.018); p.raya([[0.17, 0.08], [0.19, 0.0]], '#5b6470', 0.014); p.raya([[-0.17, 0.228], [0.5, 0.218]], '#8d97a3', 0.007); }
/** Fogonazo de papel */
export function fogonazo(p, x, y, k) { for (const [c, q, l] of [['#d8481c', 1, 0.6], ['#ff9a2e', 0.72, 0.9], ['#fff0b0', 0.4, 1]]) { const o = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = k * q * (i % 2 ? 0.42 : 0.8 + p.az() * 0.4); o.push([x + cos(a) * r, y + sin(a) * r]); } p.rec(o, c, 0.006, { luz: l }); } }
/** Figura al acecho, de cuerpo entero y mirando al lector. Alto 1, origen entre los pies. `l`: cuerda, navaja, hacha, pistola… */
export const acecho = (p, { l = 'cuerda', ...o } = {}) => p.lamina(l, 0, 0, 1, { s: 0.014, ...o });
/** Cara sin dueño, con las manos contra el cristal. Alto 1, centrada en el origen */
export const espectro = (p, o = {}) => p.lamina('espectro', 0, -0.5, 1, { s: 0.014, ...o });
/** Agujero rasgado: negro por dentro, con jirones claros hacia fuera */
export function desgarro(p, x, y, rx, ry, c = NEGRO) { const n = 18, o = [], i2 = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = i % 2 ? 0.86 : 1.12 + p.az() * 0.22; o.push([x + cos(a) * rx * k, y + sin(a) * ry * k]); i2.push([x + cos(a) * rx * (0.82 + p.az() * 0.12), y + sin(a) * ry * (0.82 + p.az() * 0.12)]); } p.rec(o, '#efe6d2', 0.012); p.rec(i2, c, 0); }

/** Cuerpo que sale arrastrándose, de frente. Ancho 1, alto 0.6 */
export const reptil = (p, o = {}) => p.lamina('reptil', 0, 0, 0.6, { s: 0.012, ...o });
/** Muchedumbre de frente, de x0 a x1; `h` es la altura de los hombros. `u0` elige qué trozo del dibujo sale */
export function muchedumbre(p, x0, x1, h, { u0, sombra = 0, alto = h * 1.75 } = {}) { const w = x1 - x0, i = lamina('turba'), k = i ? Math.min(1, w / (alto * i.width / i.height)) : 1, u = u0 === undefined ? p.az() * (1 - k) : u0 * (1 - k); p.lamina('turba', (x0 + x1) / 2, 0, alto, { corta: [u, u + k, 0, 1], ancho: w, sombra }); }
