// Cartagena en el verano de 1648, al final de la peste. Metros; +x hacia levante, +z hacia el observador.
// [D] consta en una fuente; [H] hipótesis: la distancia entre las puertas, la plaza, el hospital y el cementerio está muy encogida.
import { suave, dia } from './aire.js';
const { sin, abs, max, hypot } = Math;
export const BP = [-64, 66, -44, 44], BASE = -7, contorno = [[BP[0], BP[2]], [BP[1], BP[2]], [BP[1], BP[3]], [BP[0], BP[3]]], B = BP;
export const SOL = [-0.6, 0.5, 0.5], CICLO = 150;
export const MURO = { o: -20, e: 24, g: 1.7, h: 5.6 }, PUERTAS = [{ x: -20, z: 8, s: -1 }, { x: 24, z: 10, s: 1 }]; // de Murcia y de San Ginés
export const HOSPITAL = { x: -7, z: 32, w: 20, d: 12, h: 5.4 }, ALMUDI = { x: 14, z: -2.5, w: 12, d: 9, h: 6.4 }, CONCEJO = { x: -4, z: -4, w: 15, d: 9, h: 7.4 }, CONVENTO = { x: 9, z: -26, w: 9, d: 19, h: 8 }, ERMITA = { x: 48, z: -13, w: 8.4, d: 13, h: 5.2 };
export const FUENTE = { x: 8, z: 14 }, ROPA = { x: -10, z: 15.5 }, CALDERO = { x: -9.6, z: 3.6 }, CARRO = { x: 46, z: 16 };
// Fosas ya cubiertas de cal y tierra: x, z, ancho, fondo
export const FOSAS = [[37.6, 5, 4.4, 8], [57.6, 6, 5, 8], [58, 21, 4.6, 9], [37.4, 28, 5, 6], [49, 31, 8, 3.6]], CERCA = [32.5, 63, -21, 36];
const N = (x, z) => 0.5 * sin(x * 0.23 + z * 0.17) + 0.3 * sin(x * 0.51 - z * 0.41 + 1) + 0.2 * sin(z * 0.97 + x * 0.6);
export const cal = (x, z) => { let k = 0; for (const [a, b, w, d] of FOSAS) k = max(k, suave(0.5, -0.5, max(abs(x - a) - w / 2, abs(z - b) - d / 2) + 0.3 * N(x * 4, z * 4))); return k; };
export const camino = (x, z) => suave(3.2, 1.9, abs(z - (8 + suave(-10, 30, x) * 2 + 0.7 * sin(x * 0.13))));
export function suelo(x, z) { const fuera = max(suave(-24, -30, x), suave(28, 34, x)); return 0.1 + 0.16 * N(x, z) * fuera * (1 - 0.7 * camino(x, z)) + 0.9 * suave(27, 40, x) + 0.32 * cal(x, z); }
// Casas: x, z, ancho, fondo, alto, puerta ('tapia': tapiada; 'cierra': cerrada)
export const CASAS = []; { const r = (n) => abs(sin(n * 12.9 + 4.1) * 43758.5) % 1; let n = 0;
  for (const [z, a, b] of [[-3, -61, -25], [-14, -61, -25], [-24.5, -61, -25], [-35, -61, -25], [27, -61, -25], [37, -61, -25], [-15, -16, 2], [-24.5, -16, 1], [-34, -16, 1], [-15.5, 16, 22], [-26, 16, 22], [-36, 4, 22], [29, 7, 21], [38, 7, 21]])
    for (let x = a; x < b - 3; n++) { const w = 5.2 + 1.8 * r(n), d = 5.4 + r(n + 50), h = r(n + 90) > 0.62 ? 5.9 : 3.5; if (x + w > b + 1.2) break; CASAS.push([x + w / 2, z, w, d, h, x < -22 ? (n % 3 === 1 ? 'cierra' : 'tapia') : n % 4 ? 'cierra' : 'abre']); x += w + (n % 3 === 2 ? 2.2 : 0.08); } }
const en = (x, z, p, m = 0.8) => abs(x - p.x) < p.w / 2 + m && abs(z - p.z) < p.d / 2 + m;
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40;
  for (const p of PUERTAS) if (abs(x - p.x) < 2.6 && abs(z - p.z) < 6.4) return 10.4; for (const x0 of [MURO.o, MURO.e]) if (abs(x - x0) < 1.6) return MURO.h + 1.8;
  if (en(x, z, HOSPITAL)) return techada ? 9 : 1.2; if (en(x, z, ALMUDI)) return 9.6; if (en(x, z, CONCEJO)) return 11; if (en(x, z, CONVENTO)) return 17; if (en(x, z, ERMITA)) return 12;
  for (const [a, b, w, d, h] of CASAS) if (abs(x - a) < w / 2 + 0.7 && abs(z - b) < d / 2 + 0.7) return h + 2.6;
  if (hypot(x - FUENTE.x, z - FUENTE.z) < 2.4) return 3; if (hypot(x - CARRO.x, z - CARRO.z) < 2.6) return 4; return suelo(x, z) + 0.45;
}
export const vistas = {
  conjunto: { texto: 'La ciudad en el verano de 1648', a: 0.3, b: 0.5, d: 142, t: [1, 1, 0], vertical: { a: 0.45, b: 0.66, d: 210, t: [2, 0, 2] } },
  almudi: { texto: 'El trigo con tres llaves', a: -0.2, b: 0.14, d: 11.5, ancho: 1.2, t: [13.6, 2.4, 3.4] },
  puerta: { texto: 'La puerta de Murcia, cerrada', a: -0.95, b: 0.24, d: 25, ancho: 1.3, t: [-21.5, 3, 8] },
  espera: { texto: 'Los que esperan fuera', a: -0.45, b: 0.16, d: 9.5, ancho: 1.2, t: [-29.4, 1.3, 9.4] },
  consejo: { texto: 'La plaza vacía', a: 0.35, b: 0.34, d: 36, ancho: 1.3, t: [3, 2.4, 6] },
  hospital: { texto: 'El hospital de Santa Ana', a: 0.12, b: 0.8, d: 21, ancho: 1.2, t: [-7, 0.6, 32], abre: true },
  barbero: { texto: 'El barbero', a: 0.3, b: 0.52, d: 6.4, ancho: 1, t: [-6.4, 1.2, 31.6], abre: true },
  archivo: { texto: 'Papeles para calentar agua', a: 0.5, b: 0.18, d: 7.6, ancho: 1.1, t: [-9.6, 1.2, 3.4] },
  fuente: { texto: 'La fuente de San Sebastián', a: 0.45, b: 0.2, d: 10.4, ancho: 1, t: [8, 1.3, 14] },
  ropa: { texto: 'La ropa, al fuego', a: 1.0, b: 0.2, d: 11.5, ancho: 1.2, t: [-10.4, 1.4, 15] },
  arrabal: { texto: 'El arrabal de San Roque', a: 0.22, b: 0.4, d: 31, ancho: 1.3, t: [-44, 1.6, 0] },
  tapiada: { texto: 'Puertas tapiadas', a: 0.42, b: 0.12, d: 7.4, ancho: 1, t: [-43.6, 1.5, 0.6] },
  cementerio: { texto: 'El cementerio de San José', a: -0.32, b: 0.36, d: 44, ancho: 1.3, t: [48, 2.6, 8] },
  hombre: { texto: 'El hombre que hizo el trabajo', a: 0.18, b: 0.1, d: 5.2, ancho: 1, t: [41.6, 2.1, 19.2] },
  carro: { texto: 'Arde el carro', a: 0.3, b: 0.16, d: 13, ancho: 1.2, t: [45.6, 2.3, 16.6] },
};
export const luz = { ...dia({ sol: 4.0, tono: 0xffe2bc, exposicion: 1.26 }), relleno: [0xcfd4d6, 0xa8906c, 1.2], entorno: 0.46 };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 3, z], [x, 4, z]]).concat([[CONVENTO.x, 17, CONVENTO.z], [ERMITA.x, 11, ERMITA.z]]);
