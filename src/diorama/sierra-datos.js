// La sierra minera de Cartagena-La Unión hacia 1880, en corte. Metros; x a lo largo del corte, z hacia quien mira (el corte es z = 0), y = 0 en la explanada de la fundición.
// Es una mina compuesta. [D] consta en una fuente; [F] visto en fotografías o restos conservados; [H] hipótesis para la maqueta.
import { suave, dia } from './aire.js';
const { sin, abs, max, min, hypot, PI, sqrt, atan2 } = Math;
export const B = [-42, 42, -44, 0], BASE = -15.4, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]], SOL = [-0.5, 0.56, 0.66], CICLO = 100;
// ---------- fuera ----------
export const T1 = 6.5, T2 = 3, T3 = 0, PUEBLO = 1.6, MURO1 = 0, MURO2 = 13, VIA = { x: 37.4, ancho: 1.067 }; // [D] vía de 1.067 mm; [H] cotas y sitios
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.17 + 1.7) + 0.3 * sin(x * 0.67 - z * 0.53) + 0.2 * sin(z * 1.13 + x * 0.81 + 2);
export const CHIM = { x: -12, z: -38, h: 13 }, HUMOS = [[17.2, -15.2], [10, -21], [0, -29], [-8, -35], [CHIM.x, CHIM.z]]; // [H] trazado de la galería de humos
export const CASA = { x: -9, z: -14.6, w: 11.4, d: 6.8, h: 4.2 }, CHIM2 = { x: -17.4, z: -18.2, h: 13.5 }; // [H] casa de máquinas del pozo de vapor
export const TIENDA = { x: 18.4, z: -31, w: 8.6, d: 5.4, h: 3.5 };
export const CASAS = [[27.2, -31.4, 7.2, 5.2, 0], [27.6, -40.2, 7, 5, 1], [18.6, -40.4, 7.6, 5, 2], [10.4, -38.8, 6.4, 4.8, 3]];
export function monte(x, z) {
  const k = suave(-13, -17, z), paso = (c, w) => suave(c - 0.14 - w * k, c + 0.14 + w * k, x);
  let y = T1 - (T1 - T2) * paso(MURO1, 3.4) - (T2 - T3) * paso(MURO2, 3.2);
  const casa = max(abs(x - CASA.x) - 6.8, abs(z - CASA.z + 0.6) - 5, 0), llano = suave(0, 5, casa);
  y += suave(-17, -36, z) * suave(12, -6, x) * (9.5 + 1.6 * N(x, z)) * llano + PUEBLO * suave(-20, -25, z) * suave(8, 14, x) * suave(33.5, 31, x);
  y += 0.35 * N(x, z) * suave(-15, -20, z) * suave(12, 4, x) * llano - 2.6 * suave(-35, -42, x) * suave(-2, -10, z) * suave(-30, -20, z);
  return y + 0.05 * N(x * 3, z * 3) * suave(34, 32, x) * suave(3.8, 4.6, hypot(x + 27, z + 8.6)) * suave(0, 0.8, max(abs(x - 21.6) - 5.8, abs(z + 8.2) - 2.3)); // liso donde da vueltas la mula y ante los hornos
}
// ---------- dentro ----------
export const P1 = { x: -27, z: -0.85, r: 1.15, y0: -5.6 }, P2 = { x: -9, z: -0.85, r: 1.25, y0: -13.6 }; // malacate y vapor
export const N1 = -4.6, N2 = -12.2; // suelo de cada piso
export const LABOR = { x0: 11.4, x1: 27, h: 3.3, d: 7.4 }, PILARES = [[15.4, -3.4, 1.0], [20.6, -4.6, 1.15], [24.2, -2.2, 0.8]]; // se saca el manto y se dejan pilares
export const GAVIA = { x0: 9.6, x1: -6.0, n: 15, z: -1.3, paso: 1.35 }; // niños en fila [D]; número y separación [H]
const caja = (p, x0, x1, y0, h, d, r = 0.6) => { const cx = (x0 + x1) / 2, qx = abs(p[0] - cx) - (x1 - x0) / 2, py = p[1] - y0, z = -d - p[2], u = max(z + r, 0), v = max(py - h + r, 0); return max(qx, z, py - h, hypot(u, v) - r, -py); };
const pozo = (p, q, y1) => max(hypot(p[0] - q.x, p[2] - q.z) - q.r, q.y0 - p[1], p[1] - y1);
const rug = (x, y, z) => 0.12 * sin(x * 1.9 + 2 * sin(y * 1.3 + z)) + 0.1 * sin(y * 2.7 + z * 2.1 + x * 0.6) + 0.06 * sin(z * 4.3 - x * 3.1 + y * 2);
export function hueco(x, y, z) {
  const p = [x, y, z], g = rug(x, y, z), L = LABOR; let d = 99; const u = (v) => { d = min(d, v); }, piso = (f, y0) => max(f + g * suave(y0 + 0.1, y0 + 0.9, y), y0 - y);
  u(piso(caja(p, P1.x - 1.4, -15.4, N1, 2.3, 2.5), N1)); { const t = suave(-29, -38, x), y0 = N1 + 1.5 * t; u(piso(caja(p, -38.6, P1.x - 1, y0, 1.85 - 0.35 * t, 2.1, 0.5), y0)); }
  u(piso(caja(p, P2.x - 1.7, L.x0 + 0.8, N2, 2.45, 2.7), N2)); // galería de la gavia
  { let f = piso(caja(p, L.x0, L.x1, N2, L.h - 0.5 * suave(20, 27, x), L.d, 0.9), N2); for (const [a, b, r] of PILARES) f = max(f, r * (1 + 0.3 * (abs(y - N2 - 1.6) / 1.6) ** 2) + 0.6 * g - hypot(x - a, z - b)); u(max(f, N2 - y)); }
  { const t = suave(26, 34, x), y0 = N2 + 0.9 * t; u(piso(caja(p, 26, 34.6, y0, 1.7 - 0.4 * t, 1.9, 0.4), y0)); } // busca más mineral
  u(pozo(p, P1, 40)); u(pozo(p, P2, 40)); return d;
}
export const roca = (x, y, z) => max(y - monte(x, z), -hueco(x, y, z), z - B[3]);
// El manto: capa de mineral casi tendida [D el término y la forma]; otra, más pobre, arriba
export function veta(x, y, z) { const w = 0.4 * sin(x * 0.4 + z * 0.3) + 0.22 * sin(x * 1.2 + 1), a = abs(y - (-11.0 - 0.03 * (x - 18)) + w) / (1.5 + 0.35 * sin(x * 0.37)), b = abs(y - (-3.4 + 0.05 * (x + 30)) + w) / 0.8; return max((1.25 - a) * suave(3, 12, x), x < -14 ? 0.95 * (1 - b) : 0, 0); }
export const caliza = (x, z) => 1.4 + 1.1 * sin(x * 0.13 + 0.6) + 0.5 * sin(x * 0.41 + z * 0.3);
// ---------- máquinas ----------
export const MAL = { x: P1.x, z: -8.6, r: 3.15, bombo: 1.0, y: 3.35, polea: 5.3 }, CAST = { alto: 8.4, polea: 0.62 }, TAMBOR = { x: P2.x, y: 1.7, z: -13.4, r: 0.85 };
export const LAVA = [[3.6, -4.2], [7.4, -4.2], [11.0, -4.2]], HORNOS = [[18.6, -11.6], [24.6, -11.6]], HORNO = { w: 3.0, d: 2.8, h: 6.2 };
export const TREN = { z: -13.4 };
const tr = (t, ...l) => { for (let i = 0; i + 1 < l.length; i++) { const [a, v] = l[i], [b, w] = l[i + 1]; if (t <= b) { const u = max(0, (t - a) / (b - a)); return v + (w - v) * (u - sin(2 * PI * u) / (2 * PI) * 0.35); } } return l.at(-1)[1]; };
export function estado(t) {
  const u = ((t % CICLO) + CICLO) % CICLO, v = tr(u, [0, 0], [43, 3], [51, 3], [94, 0], [CICLO, 0]), q = ((u * 2) % CICLO), c = tr(q, [0, 0], [38, 1], [50, 1], [88, 0], [CICLO, 0]);
  return { u, v, giro: v * 2 * PI, sentido: 1 - 2 * suave(44.5, 49.5, u) + 2 * suave(95, 99.5, u), a: P1.y0 + 0.35 + (T1 + 0.9 - P1.y0) * (v / 3), b: T1 + 1.25 - (T1 + 0.9 - P1.y0) * (v / 3), cuba: P2.y0 + 0.4 + (T1 + 1.0 - P2.y0) * c, marcha: (q < 38 || (q > 50 && q < 88)) ? 1 : 0, c };
}
export const dato = { t: 0 };
export const pisa = monte, suelo = monte;
const seg = (x, z, [a, b], [c, d]) => { const t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return hypot(x - a - t * (c - a), z - b - t * (d - b)); };
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 0.9) return -40; const y = monte(x, min(z, -0.1));
  if (abs(x - CASA.x) < 6 && abs(z - CASA.z) < 3.8) return T1 + (techada ? 7 : 4.6); if (hypot(x - CHIM2.x, z - CHIM2.z) < 1.5) return T1 + CHIM2.h + 0.5; if (hypot(x - CHIM.x, z - CHIM.z) < 2) return y + CHIM.h + 0.5;
  if (abs(x - P2.x) < 1.9 && z > -6) return T1 + CAST.alto + 1; if (abs(x - P1.x) < 1.6 && z > -2.6) return T1 + 6.4; if (abs(x - MAL.x) < 5.4 && abs(z - MAL.z) < 1.2) return T1 + 5.2;
  if (x > 15.4 && x < 28 && z < -8.6 && z > -17) return 8.4; if (abs(x - TIENDA.x) < 4.8 && abs(z - TIENDA.z) < 3.2) return PUEBLO + (techada ? 5.4 : 3.8); for (const [a, b, w, d] of CASAS) if (abs(x - a) < w / 2 + 0.5 && abs(z - b) < d / 2 + 0.5) return y + 4.4;
  for (let i = 1; i < HUMOS.length; i++) if (seg(x, z, HUMOS[i - 1], HUMOS[i]) < 1.3) return y + 2.4; if (abs(x - VIA.x) < 1.4 && z > -26 && z < -8) return 3.2; for (const [a, b] of LAVA) if (abs(x - a) < 1.2 && abs(z - b) < 2) return y + 2.4;
  return y + 0.4;
}
export const vistas = {
  conjunto: { texto: 'La sierra en corte', a: -0.2, b: 0.24, d: 92, t: [0, -0.6, -12], vertical: { a: -0.2, b: 0.36, d: 178, t: [0, 0, -12] } },
  malacate: { texto: 'El malacate', a: -0.5, b: 0.2, d: 19, ancho: 1.3, t: [-27, 8.6, -6] },
  cuba: { texto: 'La cuba', a: -0.3, b: 0.1, d: 11, ancho: 1.3, t: [-26.6, 7.6, -1] },
  piso: { texto: 'El primer piso', a: 0.3, b: 0.06, d: 11, ancho: 1.3, t: [-21.4, -3.4, -1.2] },
  vapor: { texto: 'El pozo de vapor', a: 0.42, b: 0.12, d: 25, ancho: 1.3, t: [-9, 11, -6] },
  maquina: { texto: 'La máquina', a: 0.35, b: 0.6, d: 15, ancho: 1.3, t: [-9, 7.6, -14.4], abre: true },
  gavia: { texto: 'La gavia', a: -0.22, b: -0.01, d: 13, ancho: 1.3, t: [2, -11.2, -1.4] },
  ninos: { texto: 'De mano en mano', a: 0.3, b: 0.0, d: 5.2, ancho: 1.3, t: [3.2, -11.4, -1.3] },
  manto: { texto: 'El manto', a: -0.16, b: 0.06, d: 17, ancho: 1.3, t: [19.4, -10.5, -2.4] },
  pico: { texto: 'El frente', a: 0.35, b: 0.06, d: 8, ancho: 1.3, t: [25, -11.2, -1.8] },
  lavado: { texto: 'Las cribas', a: -0.35, b: 0.26, d: 15, ancho: 1.3, t: [7, 3.9, -4.6] },
  horno: { texto: 'La fundición', a: 0.2, b: 0.16, d: 21, ancho: 1.3, t: [21.4, 2.6, -9] },
  galapagos: { texto: 'Los galápagos', a: -0.35, b: 0.26, d: 10, ancho: 1.3, t: [28.6, 0.7, -5.4] },
  humos: { texto: 'La chimenea del monte', a: 0.62, b: 0.2, d: 52, ancho: 1.3, t: [2, 9, -27] },
  tienda: { texto: 'La tienda de los vales', a: 0.14, b: 0.43, d: 10.5, ancho: 1.3, t: [18.4, 2.6, -28.2], abre: true },
  tranvia: { texto: 'El tranvía de vapor', a: 0.62, b: 0.16, d: 20, ancho: 1.3, t: [36.4, 1.7, -15] },
  recua: { texto: 'La recua', a: -0.3, b: 0.2, d: 13, ancho: 1.3, t: [20, 1.2, -4] },
};
export const luz = { ...dia({ sol: 4.1, exposicion: 1.26 }) };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 1, z], [x, max(4, monte(x, z)), z]]).concat([[CHIM.x, 30, CHIM.z]]); void sqrt; void atan2;
