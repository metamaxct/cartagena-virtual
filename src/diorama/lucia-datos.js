// Santa Lucía hacia 1900: la fábrica de vidrio con su muelle, y al lado el barrio de pescadores. Metros; +z hacia el mar, y = 0 en el agua.
// [D] consta en una fuente; [H] hipótesis. El sitio relativo de cada cosa está arreglado para que quepa.
import { suave, dia } from './aire.js';
const { sin, abs, hypot } = Math;
export const B = [-58, 58, -51, 32], BASE = -7, rect = ([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(B);
export const SOL = [-0.5, 0.62, 0.6], CICLO = 100;
export const P = 1.4, MU = { x: 20, z: 14 }; // piso del barrio y canto del muelle
export const NAVES = [{ x: -45.5, z: -26, w: 18, l: 32 }, { x: -22.5, z: -26, w: 18, l: 32 }], ALERO = 6, CUMBRE = 9.6, ZOCALO = 3.3; // [D] dos naves; [H] medidas
export const HORNOS = [[-45.5, -29], [-22.5, -34]], RH = 3.1; // [D] dos hornos de gas; [H] forma
export const CHIM = [[-34, -46, 22], [-9.6, -46, 19]];
export const TAPIA = 4.6, PUERTA = [-34, 4.4]; // centro y ancho
export const TALLA = { x: -28.4, z0: -24, n: 4, paso: 3.1 }, EMPACA = [[-17.6, -22.4], [-17.6, -17.4]];
export const IGLESIA = { x: 39, z0: -49.6, z1: -8.1, w: 16.2, t: 4.4 }; // [D] 41,5 × 16,2 m
export const FUENTE = [13.5, -2.4], LONJA = [11.5, 10.4], REDES = [40, 9], BARCO = { x: -31, z: 17.9, L: 21, B: 5.6 }, VIAS = [9.2, 10.4];
export const CASAS = [[2.6, -46.4, 8, 6.4], [11, -46.4, 7.6, 6.4], [19.2, -46.4, 8, 6.4], [2.2, -33.4, 7.4, 6.6], [10.2, -33.4, 8, 6.6], [18.6, -33.4, 8, 6.6], [2.4, -21, 7.8, 6.6], [10.6, -21, 7.8, 6.6], [18.8, -21, 8, 6.6], [2.2, -9.4, 6.6, 5.6], [24.4, -9.6, 6.6, 6], [52.6, -42, 7, 9], [52.8, -30.6, 7, 9.4], [52.6, -19.4, 7, 8.6]];
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.17) + 0.3 * sin(x * 0.67 - z * 0.49 + 1) + 0.2 * sin(z * 1.3 + x * 0.9);
export function suelo(x, z) { if (x < MU.x) return z > MU.z ? -3 + 0.2 * N(x, z) : P + 0.015 * N(x * 2, z * 2); return P + 0.02 * N(x * 2, z * 2) - 4.6 * suave(5, 34, z + 0.8 * N(x, z)); }
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const c = (a, b, w, d, m = 0.5) => abs(x - a) < w / 2 + m && abs(z - b) < d / 2 + m;
  for (const n of NAVES) if (c(n.x, n.z, n.w, n.l, 0.6)) { if (techada) return P + ALERO + (CUMBRE - ALERO) * (1 - abs(x - n.x) / (n.w / 2 + 0.7)) + 0.9; if (!c(n.x, n.z, n.w - 1.6, n.l - 1.6, 0)) return P + ZOCALO + 0.2; for (const [a, b] of HORNOS) if (hypot(x - a, z - b) < RH + 0.5) return P + 4.8; return P + 0.4; }
  for (const [a, b, h] of CHIM) if (hypot(x - a, z - b) < 1.9) return P + h; const I = IGLESIA; if (c(I.x, (I.z0 + I.z1) / 2, I.w, I.z1 - I.z0)) return z > I.z1 - 5.4 && x < I.x - I.w / 2 + 5.4 ? P + 23 : P + 13;
  for (const [a, b, w, d] of CASAS) if (c(a, b, w, d)) return P + 5; if (abs(z - TAPIA) < 0.7 && x < -9 && abs(x - PUERTA[0]) > PUERTA[1] / 2) return P + 2.9; if (c(BARCO.x, BARCO.z, BARCO.L, BARCO.B)) return 2.8; return Math.max(suelo(x, z), 0) + 0.3;
}
export const vistas = {
  conjunto: { texto: 'El barrio y la fábrica', a: 0.42, b: 0.5, d: 122, t: [0, 1, -9], vertical: { a: 0.62, b: 0.62, d: 224, t: [0, 0, -8] } },
  muelle: { texto: 'El muelle de la fábrica', a: 0.5, b: 0.2, d: 36, ancho: 1.3, t: [-31, 3, 11] },
  hornos: { texto: 'Las dos naves', a: 0.35, b: 0.78, d: 52, ancho: 1.3, t: [-34, 2, -24], abre: true },
  horno: { texto: 'El horno', a: 0.55, b: 0.36, d: 15, ancho: 1.3, t: [-45.5, 3, -28], abre: true },
  soplador: { texto: 'Soplar el vidrio', a: 0.35, b: 0.12, d: 5.8, ancho: 1.2, t: [-41.0, 2.6, -25.3], abre: true },
  maestro: { texto: 'El banco del maestro', a: 0.5, b: 0.3, d: 5.2, ancho: 1.2, t: [-50.6, 2.2, -21.4], abre: true },
  talla: { texto: 'El taller de talla', a: 0.3, b: 0.24, d: 6.6, ancho: 1.2, t: [-28.3, 2.35, -18.6], abre: true },
  empaque: { texto: 'Vasos entre paja', a: -0.7, b: 0.4, d: 9.4, ancho: 1.2, t: [-17, 2.2, -19.6], abre: true },
  fuente: { texto: 'La fuente', a: 0.35, b: 0.26, d: 15, ancho: 1.3, t: [13.5, 2.4, -2.4] },
  subasta: { texto: 'Pescado en el muelle', a: 0.4, b: 0.28, d: 12.5, ancho: 1.3, t: [11.5, 2, 10.2] },
  redes: { texto: 'Las redes al sol', a: 0.25, b: 0.24, d: 22, ancho: 1.3, t: [39, 1.6, 9] },
  iglesia: { texto: 'La iglesia de Santiago', a: 0.3, b: 0.12, d: 37, ancho: 1.2, t: [37, 8.5, -8] },
  calle: { texto: 'Una calle de casas bajas', a: 1.5, b: 0.1, d: 14, ancho: 1.2, t: [11.5, 2.6, -27.4] },
};
export const luz = { ...dia({ sol: 4.4, tono: 0xffe2b8, exposicion: 1.3 }), relleno: [0xd4d4cc, 0xa08a68, 1.3], entorno: 0.48 };
export const silueta = [...contorno.flatMap(([x, z]) => [[x, BASE - 4, z], [x, 6, z]]), [CHIM[0][0], P + 24, CHIM[0][1]], [IGLESIA.x - 8, P + 24, -8]];
