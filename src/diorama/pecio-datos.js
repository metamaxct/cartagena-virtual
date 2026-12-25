// Mazarrón II: el barco en el mar hace unos 2.600 años, su pecio en la excavación de 2024 y el laboratorio de Cartagena. Metros; y = 0 en el agua y en el suelo del laboratorio.
// [D] consta en una fuente; [F] visto en fotografías; [H] hipótesis.
import { suave, dia } from './aire.js';
const { sin, cos, abs, hypot, PI } = Math;
export const BM = [-18, 18, -13, 13], BL = [26, 60, -12, 12], B = [-18, 60, -13, 13], BASE = -6, BASEB = -1.6, FONDO = -2.5; // [D] unos dos metros y medio de agua
export const rect = ([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(BM), contornoB = rect(BL);
export const SOL = [-0.42, 0.72, 0.52];
export const CICLO = 110, HUNDE = 38, ENTIERRA = 47, EXCAVA = 62; // navega → se hunde → la arena lo tapa → se excava
export const NAVE = { x: 0, z: 0, yaw: PI / 2 + 0.14, L: 8.1, B: 2.25, posa: FONDO + 0.38, foso: FONDO - 0.78 + 0.42 }; // [D] 8,10 × 2,25 m
const S = sin(NAVE.yaw), K = cos(NAVE.yaw);
export const enNave = (x, z) => [(x - NAVE.x) * K - (z - NAVE.z) * S, (x - NAVE.x) * S + (z - NAVE.z) * K]; // costado, eslora
export const deNave = (v, u) => [NAVE.x + v * K + u * S, NAVE.z - v * S + u * K];
const N = (x, z) => 0.5 * sin(x * 0.41 + z * 0.23) + 0.3 * sin(x * 0.87 - z * 0.69 + 1) + 0.2 * sin(z * 1.9 + x * 1.2);
export const liso = (x, z) => FONDO + 0.14 * N(x, z) * suave(5, 8, hypot(x, z)) + 0.02 * sin(x * 5.2 + 1.6 * sin(z * 0.9)) + 0.9 * suave(-7, -13, z);
export function suelo(x, z) { if (x > 22) return 0; const [v, u] = enNave(x, z); return liso(x, z) - 0.78 * suave(1.12, 0.86, Math.max(abs(u) / 5.2, abs(v) / 2.2)); }
export const LAB = { x0: 27, x1: 59, z0: -11, alto: 5.2 };
export const TINAS = [[31, -7.4, 5.4, 2.1], [31, -3.2, 5.4, 2.1], [38.2, -7.4, 5.4, 2.1]], LIO = { x: 51.6, z: -7.2, r: 1.25, L: 5.4, y: 1.75 }, MESAS = [[33.6, 3.4, 3.8, 1.3], [41.4, 3.4, 4.2, 1.5], [49.6, 3.4, 3.8, 1.3]];
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; if (x < 19) { const [v, u] = enNave(x, z); return abs(u) < 4.6 && abs(v) < 1.6 ? -1.75 : suelo(x, z) + 0.15; } if (x < 25 || z < -13 || z > 13) return -40;
  if (techada && z < 6.5 && x > LAB.x0 - 0.6) return LAB.alto + 1; if (x < LAB.x0 + 0.5 && z < 5 || x > LAB.x1 - 0.5 && z < 5 || z < LAB.z0 + 0.6) return LAB.alto; for (const [cx, cz, w, d] of [...TINAS, ...MESAS]) if (abs(x - cx) < w / 2 + 0.2 && abs(z - cz) < d / 2 + 0.2) return 1.9; if (abs(x - LIO.x) < 4.4 && abs(z - LIO.z) < 2) return 3.4; return 0.4;
}
const V = [2, CICLO, 34], X2 = [EXCAVA + 6, CICLO, 40];
export const vistas = {
  conjunto: { texto: 'El barco, el mar y el laboratorio', a: 0.3, b: 0.5, d: 86, t: [23, -1, 0], momento: X2, vertical: { a: 0.7, b: 0.62, d: 132, t: [22, -1, 0] } },
  navega: { texto: 'Hace 2.600 años', a: 0.55, b: 0.16, d: 13.5, ancho: 1.2, t: [0, 1.5, 0], momento: V },
  carga: { texto: 'Una bodega de plomo', a: 0.4, b: 0.86, d: 7.4, ancho: 1.2, t: [0, 0.2, 0], momento: V },
  hunde: { texto: 'El naufragio', a: 0.5, b: 0.12, d: 15, ancho: 1.2, t: [0, -0.7, 0], momento: [HUNDE - 1, CICLO, 14] },
  arena: { texto: 'Bajo la arena', a: 0.7, b: 0.3, d: 12, ancho: 1.2, t: [0, -2, 0], momento: [ENTIERRA + 1, CICLO, 13] },
  pecio: { texto: 'El pecio en su caja', a: 0.45, b: 0.72, d: 10.5, ancho: 1.2, t: [0, -2.3, 0], momento: X2 },
  costura: { texto: 'Un barco cosido', a: 0.2, b: 0.5, d: 3.0, ancho: 1.1, t: [-1.6, -2.25, 0.5], momento: X2 },
  cuna: { texto: 'Sube una pieza', a: -0.6, b: 0.1, d: 8.2, ancho: 1.2, t: [7.6, -1.1, 3.4], momento: [EXCAVA + 12, CICLO, 26] },
  buzos: { texto: 'Trabajar bajo el agua', a: -0.35, b: 0.06, d: 9, ancho: 1.2, t: [-0.5, -1.6, 1.4], momento: X2 },
  laboratorio: { texto: 'El laboratorio', a: 0.3, b: 0.56, d: 35, ancho: 1.3, t: [43, 0.6, -2], abre: true },
  piscinas: { texto: 'Las piscinas', a: 0.42, b: 0.62, d: 10.5, ancho: 1.2, t: [32, 0.7, -5], abre: true },
  liofiliza: { texto: 'Secar el hielo', a: 0.55, b: 0.24, d: 11.5, ancho: 1.2, t: [50, 1.4, -6.2], abre: true },
  mesa: { texto: 'Lo que llevaba a bordo', a: 0.15, b: 0.46, d: 4.8, ancho: 1.1, t: [33.6, 1.1, 3.3], abre: true },
  ancla: { texto: 'El ancla de madera y plomo', a: -0.25, b: 0.5, d: 5.2, ancho: 1.1, t: [49.6, 1.1, 3.3], abre: true },
};
export const luz = { ...dia({ sol: 4.5, tono: 0xfff0d6, exposicion: 1.26 }), relleno: [0xcfe0e6, 0x9a9074, 1.4], entorno: 0.55 };
export const silueta = [...contorno.flatMap(([x, z]) => [[x, BASE - 3, z], [x, 3, z]]), ...contornoB.flatMap(([x, z]) => [[x, BASEB - 3, z], [x, 5, z]])];
