// Una fábrica de salazones en la bahía de Mazarrón, hacia el año 400. Metros; +z hacia el mar, y = 0 en el agua.
// [D] consta en una fuente; [H] hipótesis. La fábrica está en el Puerto de Mazarrón y el alfar en El Mojón, a varios kilómetros: aquí van juntos.
import { suave, dia } from './aire.js';
const { sin, abs, hypot, max } = Math;
export const B = [-58, 60, -42, 40], BASE = -7, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]];
export const SOL = [-0.55, 0.62, 0.56], CICLO = 150, P = 1.7;
export const FAB = { x0: -36, x1: -6, z0: -25, z1: -3, h: 3.5 }, F = P + 0.12; // [H] medidas y planta
// Piletas: x, z, contenido. 3,2 × 2,9 m y 1,6 de hondo [H]
export const PILA = { w: 3.2, d: 2.9, h: 1.6, borde: 0.32 };
export const PILETAS = [[-33.6, -22.9, 'sal'], [-29.4, -22.9, 'sal'], [-25.2, -22.9, 'sardina'], [-21.0, -22.9, 'garum'], [-16.8, -22.9, 'garum'], [-33.6, -17.6, 'vacia'], [-33.6, -13.4, 'atun'], [-33.6, -9.2, 'sal']];
export const JARRITA = [-30.9, -11.3], MESAS = [[-25.4, -13.6], [-18.6, -13.6]];
export const HORNOS = [{ x: 40, z: -21, r: 2.3 }, { x: 31, z: -23, r: 2.1, abierto: true }], TALLER = { x: 24.5, z: -11.5, w: 9, d: 6 }, DECANTA = [[43.6, -10.4], [47.8, -10.4]], TESTAR = [53, -20];
export const TUMBAS = []; for (let i = 0; i < 15; i++) TUMBAS.push([35 + (i % 5) * 4.3 + (i % 3) * 0.5, -39.6 + Math.floor(i / 5) * 2.9, 0.1 * sin(i * 5), i % 6 === 4 ? 0.62 : 1]);
export const CASAS = [[-51, -28, 9, 6, 1], [-51.4, -18, 8.4, 6, 0], [-50.8, -8.6, 9, 5.6, 1]], ALJIBE = { x: -41.6, z: -34.6, w: 5, d: 4 };
export const SALINAS = [-57, -40.5, -4.2, 1.6], MUELLE = { x: 13, w: 2.6, z0: 9, z1: 29, y: 1.15 }, NAVE = { x: 17.2, z: 21.5, L: 15, B: 5 };
export const OLIVOS = [[-14, -36, 1.1], [-4, -38.5, 0.9], [6, -34, 1.2], [15, -37.6, 1], [12, -26, 1.05], [24, -36, 0.9], [-56, -37.6, 1], [-34, -39.4, 0.9]], TENDAL = [9, -3.4];
export const CUADRILLAS = [[-45.9, 7.9, 0.45, 4], [-18.6, 8.8, -0.5, 4]]; // x, z, rumbo y cuántos tiran
export const RED = { x: -32, z: 19, rx: 11, rz: 12 };
const N = (x, z) => 0.5 * sin(x * 0.27 + z * 0.17) + 0.3 * sin(x * 0.61 - z * 0.43 + 1) + 0.2 * sin(z * 1.1 + x * 0.8);
export function suelo(x, z) {
  const llano = max(suave(1.5, 0, max(FAB.x0 - x, x - FAB.x1, FAB.z0 - z, z - FAB.z1)), suave(2, 0, max(18 - x, x - 52, -27 - z, z + 3)));
  return P + 0.09 * N(x * 1.6, z * 1.6) * (1 - llano) + 4.4 * suave(-28, -40, z) * suave(12, 34, x) + 1.5 * suave(-30, -42, z) - 5.4 * suave(3, 37, z + 1.3 * N(x, z) - 0.03 * (x + 58));
}
const en = (x, z, a, b, w, d, m = 0.6) => abs(x - a) < w / 2 + m && abs(z - b) < d / 2 + m;
// Pilares del pórtico [x, z]; la cámara no puede pasar por ellos
export const PILARES = [...[-29.2, -25.1, -21, -16.9].map((x) => [x, -17.9]), ...[-13.4, -8.9, -4.2].map((z) => [-29.2, z])];
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40;
  for (const [a, b] of PILARES) if (hypot(x - a, z - b) < 0.75) return F + 3.2;
  if (x > FAB.x0 - 0.7 && x < FAB.x1 + 0.7 && z > FAB.z0 - 0.7 && z < FAB.z1 + 0.7) { const patio = x > -29 && x < -13.2 && z > -17.6 && z < FAB.z1 - 0.8; if (techada && !patio) return F + 5; if (x < FAB.x0 + 0.6 || x > FAB.x1 - 0.6 || z < FAB.z0 + 0.6 || z > FAB.z1 - 0.6 || abs(x + 12.6) < 0.6) return F + FAB.h + 0.2; return F + 0.9; }
  for (const h of HORNOS) if (hypot(x - h.x, z - h.z) < h.r + 0.7) return P + 4.4; if (en(x, z, TALLER.x, TALLER.z, TALLER.w, TALLER.d)) return techada ? P + 4.2 : P + 1;
  for (const [a, b, w, d] of CASAS) if (en(x, z, a, b, w, d)) return P + 4.6; if (en(x, z, NAVE.x, NAVE.z, NAVE.B, NAVE.L)) return 3.6; if (en(x, z, MUELLE.x, 19, MUELLE.w, 20)) return MUELLE.y + 0.4;
  return max(suelo(x, z), 0) + 0.4;
}
export const vistas = {
  conjunto: { texto: 'La bahía hacia el año 400', a: 0.24, b: 0.5, d: 122, t: [2, -4, 8], vertical: { a: 0.4, b: 0.66, d: 205, t: [1, 0, 1] } },
  red: { texto: 'La red llega a la playa', a: -0.55, b: 0.24, d: 30, ancho: 1.3, t: [-32, 0.8, 14] },
  playa: { texto: 'El pescado, en la arena', a: 0.35, b: 0.2, d: 13, ancho: 1.2, t: [-14, 1.7, 5.4] },
  fabrica: { texto: 'La fábrica por dentro', a: 0.12, b: 0.72, d: 38, ancho: 1.3, t: [-21, 1.6, -13], abre: true },
  mesas: { texto: 'Limpiar y trocear', a: 0.3, b: 0.36, d: 10.5, ancho: 1.2, t: [-22, 2.6, -13.4], abre: true },
  piletas: { texto: 'Las piletas', a: 0.0, b: 0.6, d: 16, ancho: 1.3, t: [-27.4, 1.6, -21.6], abre: true },
  sal: { texto: 'Una capa de pescado y otra de sal', a: 0.3, b: 0.8, d: 6.6, ancho: 1, t: [-31.4, 1.9, -22.3], abre: true },
  garum: { texto: 'La salsa', a: -0.5, b: 0.82, d: 6.6, ancho: 1, t: [-19, 1.9, -22.4], abre: true },
  vacia: { texto: 'Una pileta vacía', a: 0.75, b: 0.75, d: 6.4, ancho: 1, t: [-33.2, 1.1, -17.6], abre: true },
  jarrita: { texto: 'La jarrita enterrada', a: 1.25, b: 0.62, d: 3.4, ancho: 1, t: [-30.9, 1.75, -11.3], abre: true },
  envase: { texto: 'Llenar y tapar', a: -0.3, b: 0.85, d: 8.2, ancho: 1.1, t: [-9.3, 2.5, -8.4], abre: true },
  salero: { texto: 'El almacén de la sal', a: -0.15, b: 0.95, d: 9, ancho: 1.1, t: [-9.3, 2.3, -19.4], abre: true },
  alfar: { texto: 'El alfar', a: 0.2, b: 0.42, d: 32, ancho: 1.3, t: [35, 2.4, -15] },
  torno: { texto: 'El torno', a: 0.12, b: 0.3, d: 5.2, ancho: 1.1, t: [22.3, 2.3, -11.3], abre: true },
  horno: { texto: 'El horno de ánforas', a: 0.25, b: 0.34, d: 13, ancho: 1.2, t: [35.4, 3, -21.4] },
  tumbas: { texto: 'El cementerio de los alfareros', a: 0.3, b: 0.42, d: 19, ancho: 1.2, t: [44.6, 6.4, -36.4] },
  salinas: { texto: 'Las balsas de sal', a: 0.5, b: 0.36, d: 19, ancho: 1.2, t: [-48.6, 1.7, -1.2] },
  muelle: { texto: 'El barco espera', a: 0.75, b: 0.26, d: 24, ancho: 1.3, t: [15, 2, 20] },
};
export const luz = { ...dia({ sol: 4.2, tono: 0xffe8c8, exposicion: 1.3 }), entorno: 0.5 };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 3, z], [x, 5, z]]).concat([[NAVE.x, 13, NAVE.z], [44, 8, -40]]);
