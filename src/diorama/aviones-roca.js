// La roca de la Cueva de los Aviones como campo de distancia: la talla la usa para mallarla y la maqueta para saber por dónde se pisa. Metros; +z hacia el mar.
const { sin, cos, abs, max, min, hypot, floor, sqrt } = Math;
export const BP = [-24, 24, -20, 26];
const h3 = (a, b, c) => { const s = sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - floor(s); }, s5 = (t) => t * t * (3 - 2 * t);
export function ruido(x, y, z) { const a = floor(x), b = floor(y), c = floor(z), u = s5(x - a), v = s5(y - b), w = s5(z - c), L = (p, q, t) => p + (q - p) * t; return L(L(L(h3(a, b, c), h3(a + 1, b, c), u), L(h3(a, b + 1, c), h3(a + 1, b + 1, c), u), v), L(L(h3(a, b, c + 1), h3(a + 1, b, c + 1), u), L(h3(a, b + 1, c + 1), h3(a + 1, b + 1, c + 1), u), v), w) * 2 - 1; }
const sm = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }, smax = (a, b, k) => -smin(-a, -b, k);
// [H] medidas propias: abrigo de unos 10 m, poco profundo
export const CUEVA = { x: 0, z: -3.4, rx: 6.6, ry: 4.5, rz: 6.6, y: 1.2 }, LUMBRE = { x: -1.6, z: -2.2 }, PLATAFORMA = { x: 14, z: 9.6, rx: 7.6, rz: 5.4, y: 0.62 }, VIEJA = { x: -9.6, z: 2.6, rx: 3.4, rz: 2.2, y: 1.18 };
export const cima = (x, z) => 9.4 + 1.1 * ruido(x * 0.09 + 3, 1, z * 0.09) + 0.16 * max(0, -z - 3) - 1.6 * sm(10, 24, x) + 0.9 * sm(-10, -22, x);
export const frente = (x, y) => 0.4 + 5.2 * sm(-10.5, -19, x) + 3.4 * sm(9.5, 17, x) + 0.9 * sin(x * 0.42) - 0.24 * y + 0.5 * sin(y * 1.5 + 0.3 * x);
export function suelo(x, z) { // arena de la playa y tierra pisada de la cueva
  const c = 1.32 + 0.34 * sm(-1, -9, z) + 0.05 * ruido(x * 0.8, 2, z * 0.8), o = 9 + 1.3 * sin(x * 0.18 + 1), p = 1.32 - 1.32 * sm(-0.5, o, z), m = p - 2.7 * sm(o - 0.6, o + 15, z) + 0.04 * ruido(x * 0.6, 5, z * 0.6); return z < -0.5 ? c : m; }
const llana = (p, x, z) => (1 - sqrt(((x - p.x) / p.rx) ** 2 + ((z - p.z) / p.rz) ** 2)) * min(p.rx, p.rz) + 0.55 * ruido(x * 0.55, 7, z * 0.55);
const POZAS = [[12.4, 8.2, 0.9], [16.4, 10.6, 1.15], [10.9, 11.4, 0.65]]; export { POZAS };
const altoP = (p, x, z) => p.y + 0.13 * ruido(x * 0.7, 3, z * 0.7);
export const suelta = [[-19, 14, 1.5, 0.9], [-15.6, 11.2, 0.9, 0.6], [-20.6, 18.6, 1.1, 0.4], [4.6, 13.6, 0.8, 0.3], [20.4, 18.4, 1.3, 0.6], [-6.4, 6.0, 0.55, 0.95], [6.3, 3.4, 0.7, 1.15]];
export function roca([x, y, z]) {
  const w = 0.42 * ruido(x * 0.42, y * 0.6, z * 0.42) + 0.17 * ruido(x * 1.15, y * 1.8, z * 1.15) + 0.07 * ruido(x * 2.9, y * 3.6, z * 2.9), veta = 0.1 * sin(y * 4.2 + 0.7 * sin(x * 0.3) + 0.5 * ruido(x * 0.3, y, z * 0.3) * 4);
  let d = smax(y - cima(x, z), (z - frente(x, y)) * 0.9, 1.3) - w - veta;
  { const q = [(x - CUEVA.x) / CUEVA.rx, (y - CUEVA.y) / (CUEVA.ry - 0.12 * max(0, -z - 2)), (z - CUEVA.z) / CUEVA.rz], r = hypot(q[0], q[1], q[2]), n = [(x + 5.2) / 2.4, (y - 1.6) / 2.1, (z + 6.6) / 3], k = min((r - 1) * CUEVA.ry * 0.8, (hypot(...n) - 1) * 1.9); d = smax(d, -(k + 0.75 * w + 0.6 * veta), 0.5); }
  const P = smax(y - altoP(PLATAFORMA, x, z), -llana(PLATAFORMA, x, z) - 0.35 * (0.6 - y), 0.3) - 0.1 * w; let e = P; for (const [a, b, r] of POZAS) e = smax(e, -(hypot(x - a, (y - 0.95) * 1.1, z - b) - r), 0.18); d = smin(d, e, 0.5);
  // playa fósil: cantos y conchas cementados
  let g = smax(y - altoP(VIEJA, x, z), -llana(VIEJA, x, z) - 0.2 * (1 - y), 0.22); if (g < 0.4) { let c = 9; const s = 3.1, X = x * s, Y = y * s, Z = z * s, a = floor(X), b = floor(Y), f = floor(Z); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = a + i, v = b + j, t = f + k; c = min(c, hypot(X - u - h3(u, v, t), (Y - v - h3(v, t, u)) * 1.5, Z - t - h3(t, u, v))); } g -= 0.11 * max(0, 0.75 - c); } d = smin(d, g, 0.25);
  for (const [a, b, r, h] of suelta) { const q = [x - a, (y - h + r * 0.55) * 1.25, z - b]; if (hypot(...q) < r + 1) d = min(d, hypot(...q) - r - 0.6 * w - 0.12 * ruido(x * 3 + a, y * 3, z * 3)); }
  return max(d, BP[0] - x, x - BP[1], BP[2] - z, z - BP[3], -2.4 - y);
}
// Lo que se levanta para mirar dentro
export const tapa = ([x, y, z]) => max(abs(x) - 8.2, -9.2 - z, 2.9 + 0.1 * sin(x) - y);
export const alto = (x, z) => { let y = suelo(x, z); for (const p of [PLATAFORMA, VIEJA]) if (llana(p, x, z) > 0.35) y = max(y, altoP(p, x, z)); return y; };
export const enCueva = (x, z, m = 0) => hypot((x - CUEVA.x) / (CUEVA.rx - m), (z - CUEVA.z) / (CUEVA.rz - m)) < 1;
export function tinte([x, y, z], [, ny]) {
  const n = ruido(x * 0.5, y * 0.9, z * 0.5), v = 0.5 + 0.5 * sin(y * 2.1 + n * 2.4 + 0.2 * x), L = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t); let c = L([0.66, 0.58, 0.47], [0.8, 0.7, 0.55], v);
  c = L(c, [0.62, 0.38, 0.24], 0.55 * sm(0.15, 0.6, ruido(x * 0.24 + 9, y * 0.35, z * 0.24))); // manchas de óxido
  if (y > 8 && ny > 0.6) c = L(c, [0.5, 0.45, 0.3], 0.7); if (enCueva(x, z) && y > 3.6) c = L(c, [0.26, 0.23, 0.21], 0.75 * sm(3.4, 0.6, hypot(x - LUMBRE.x, z - LUMBRE.z))); // hollín
  if (hypot((x - VIEJA.x) / VIEJA.rx, (z - VIEJA.z) / VIEJA.rz) < 1.2 && y < 1.6) c = L([0.62, 0.5, 0.36], [0.86, 0.78, 0.66], sm(0, 0.4, ruido(x * 4, y * 4, z * 4)));
  const moja = sm(0.55, 0.0, y) * sm(3, 7, z); c = L(c, [0.24, 0.25, 0.2], 0.75 * moja); void cos; return c.map((q) => min(1, max(0, q * (0.94 + 0.1 * n)))); }
