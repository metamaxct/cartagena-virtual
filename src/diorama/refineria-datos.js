// El valle de Escombreras hacia 1960: refinería, central térmica, poblado, pantalán con petrolero y lo que queda del pueblo de pescadores. Metros; +z hacia el mar.
// [D] consta en una fuente; [F] visto en fotografías de 1956-1963; [H] hipótesis. Las distancias están muy acortadas.
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, PI, hypot } = Math;
export const BP = [-76, 76, -60, 84], BASE = -11, contorno = [[BP[0], BP[2]], [BP[1], BP[2]], [BP[1], BP[3]], [BP[0], BP[3]]], B = BP;
export const SOL = [-0.62, 0.42, 0.52], CICLO = 150, Y0 = 2.4;
const N = (x, z) => 0.5 * sin(x * 0.21 + z * 0.13) + 0.3 * sin(x * 0.47 - z * 0.39 + 1) + 0.2 * sin(z * 0.9 + x * 0.6);
export const MURO_MAR = { x0: -19, x1: 76, z: 24 }, CARRETERA = { x: 11, w: 6.4 };
// [F] tanques de techo cónico, unos ocres y otros plateados: x, z, radio, alto, color
export const TANQUES = [[-68, -48, 5.6, 8, 0], [-54.5, -48, 5.6, 8, 1], [-41, -48, 5.6, 8, 0], [-27.5, -48, 5.6, 8, 1], [-68, -33.5, 5.2, 7.4, 1], [-55, -33.5, 5.2, 7.4, 0], [-42, -33.5, 5.2, 7.4, 1]], ESFERAS = [[-2, -44], [-2, -34]], ANTORCHA = { x: -14, z: -53, y: 37 };
// [D] unidad de destilación a presión atmosférica y a vacío; [H] medidas y colocación. x, z, perfil [radio, alto]
export const COLUMNAS = [{ x: -31, z: -20, p: [[1.05, 25]] }, { x: -24, z: -20.5, p: [[1.75, 35]] }, { x: -15.6, z: -20.5, p: [[1.5, 8], [2.9, 19], [1.6, 26]] }, { x: -9, z: -20, p: [[0.85, 21]] }];
export const HORNOS = [{ x: -42, z: -18 }, { x: -52.5, z: -18 }], TORRE_AGUA = { x: -65, z: -17, w: 11, d: 5.4, h: 8.5 }, CONTROL = { x: -1, z: -17, w: 9, d: 7, h: 4 };
export const RACK = { z: -6.5, x0: -66, x1: 5, x: -14, y: 5.2 };
// [F] dos chimeneas junto al mar, calderas al aire, nave de turbinas detrás y parque eléctrico al fondo; [D] tres grupos en 1957
export const NAVE = { x: 45, z: -8, w: 46, d: 13, h: 14 }, CALDERAS = [31, 44, 58], CHIMENEAS = [37.5, 51.5], CHIM = { z: 15.5, h: 47 }, DEPOSITOS = [[71.6, -9], [71.6, 1.2]], BLOQUE = { x: 19.2, z: -27, w: 7, d: 8, h: 25 };
export const PARQUE = { x0: 26, x1: 67, z0: -29, z1: -18 }, PILONES = [[70.5, -24], [70.5, -52]];
export const PANTALAN = { x: -14, w: 6, z0: 23, z1: 55, px0: -24, px1: 18, pz0: 55, pz1: 61, y: 3.1 }, BUQUE = { x: 3, z: 68.6, L: 90, B: 13.4, y: 4.4 };
export const IGLESIA_P = { x: -63, z: 3.5, w: 7, d: 12, y: 7.2 };
export const BALCONES = { x: -39, z: 8, w: 26, d: 6.4, y: 3.2, h: 6.4 };
export const CASAS = [[-54.5, 14.6, 6, 5, 3.2, 0], [-26.5, 1.2, 6.5, 5, 3.3, 1], [-50, 2, 6, 5, 3.4, 2], [-43, 0.4, 5.5, 4.6, 3.0, 0], [-35.6, 0.2, 6.2, 4.8, 3.3, 1], [-72, 14.2, 5.4, 5, 3.1, 2]];
// [F] filas de casas de una planta con tejado rojizo
export const FILAS = [[27, -55], [44.5, -55], [27, -46.5], [44.5, -46.5], [60.5, -46.5], [61.6, -38.6]], LARGO = 15, ESCUELA = { x: 26.4, z: -37.6, w: 21, d: 6.4, h: 6.6 }, CAMPO_F = { x: 48.8, z: -36.6, w: 9.6, d: 8 };
export const JABEGA = { a: -67.5, b: -58.8, z0: 11, z1: 27, red: [-62.5, 45] };
const caja = (p, x, z, m) => abs(x - p.x) < p.w / 2 + m && abs(z - p.z) < p.d / 2 + m;
export function suelo(x, z) {
  const o = z + 1.2 * N(x, 3), playa = suave(12, 42, o), pl = Y0 + 1.0 - (6.6 + 0.4 * N(x * 0.5, z * 0.5)) * playa, llano = Y0;
  let y = x < -19 ? pl + (llano - pl) * suave(3, -4, z) : llano; if (x >= -19) y = z > 24 ? -4.6 - 0.4 * N(x * 0.5, z * 0.5) : llano; else if (x > -24) { const k = suave(-24, -19.2, x); y += ((z > 24 ? -4.6 : llano) - y) * k * (z > 18 ? 1 : 0.6); }
  const c = suave(9.5, 4.6, hypot((x - IGLESIA_P.x) * 1.15, (z - IGLESIA_P.z - 0.4) * 0.82)); y += max(0, IGLESIA_P.y - y) * c; // cerro de la iglesia
  if (z < -54) y += 3.2 * suave(-54, -60, z) * suave(16, -4, x) + 1.4 * suave(-57.5, -60, z); if (x > 72) y += 1.2 * suave(73, 76, x) * suave(20, 0, z); return y + 0.05 * N(x * 3, z * 3) * (z < 24 ? 1 : 3);
}
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const y = max(0, suelo(x, z));
  for (const [a, b, r, h] of TANQUES) if (hypot(x - a, z - b) < r + 1) return Y0 + h + 2.5; for (const [a, b] of ESFERAS) if (hypot(x - a, z - b) < 4.4) return Y0 + 9; for (const [a, b] of DEPOSITOS) if (hypot(x - a, z - b) < 4.8) return Y0 + 8.5;
  for (const c of COLUMNAS) if (hypot(x - c.x, z - c.z) < 4) return Y0 + c.p.at(-1)[1] + 3; for (const h of HORNOS) if (abs(x - h.x) < 5 && abs(z - h.z) < 5) return Y0 + 13; if (hypot(x - ANTORCHA.x, z - ANTORCHA.z) < 1.6) return ANTORCHA.y;
  if (caja(TORRE_AGUA, x, z, 0.8)) return Y0 + 10; if (caja(CONTROL, x, z, 0.8)) return Y0 + 5.5; if (abs(z - RACK.z) < 2.6 && !(x > -29.5 && x < -24.5) && x > RACK.x0 - 1 && x < RACK.x1 + 1) return Y0 + 7; if (abs(x - RACK.x) < 3.4 && z > RACK.z && z < 24) return Y0 + 7;
  if (caja(NAVE, x, z, 0.8)) return techada ? Y0 + NAVE.h + 2 : z > NAVE.z + 5.4 ? Y0 + NAVE.h + 1 : Y0 + 0.4; for (const a of CALDERAS) if (abs(x - a) < 6 && z > -2 && z < 12.6) return Y0 + 30; for (const a of CHIMENEAS) if (hypot(x - a, z - CHIM.z) < 3.4) return Y0 + CHIM.h + 1;
  if (caja(BLOQUE, x, z, 0.8)) return Y0 + BLOQUE.h + 1; if (x > PARQUE.x0 - 1 && x < PARQUE.x1 + 1 && z > PARQUE.z0 - 1 && z < PARQUE.z1 + 1) return Y0 + 9; for (const [a, b] of PILONES) if (hypot(x - a, z - b) < 3) return Y0 + 22;
  if (caja(IGLESIA_P, x, z, 1)) return IGLESIA_P.y + 10; if (caja(BALCONES, x, z, 0.9)) return BALCONES.y + 9; for (const [a, b, w, d, h] of CASAS) if (abs(x - a) < w / 2 + 0.7 && abs(z - b) < d / 2 + 0.7) return y + h + 2.4;
  for (const [a, b] of FILAS) if (abs(x - a) < LARGO / 2 + 0.6 && abs(z - b) < 3.4) return Y0 + 5; if (caja(ESCUELA, x, z, 1)) return Y0 + ESCUELA.h + 4;
  if (abs(z - BUQUE.z) < 7.6 && abs(x - BUQUE.x) < 46) return x < BUQUE.x - 20 ? 17 : abs(x - BUQUE.x - 8) < 6 ? 17 : 6.5; if (x > PANTALAN.px0 - 1 && x < PANTALAN.px1 + 1 && z > PANTALAN.pz0 - 1 && z < PANTALAN.pz1 + 1) return abs(x + 5) < 5 ? 16 : PANTALAN.y + 2; if (abs(x - PANTALAN.x) < 4 && z >= 24 && z < 56) return PANTALAN.y + 2;
  return y + 0.4;
}
export const vistas = {
  conjunto: { texto: 'El valle de Escombreras', a: 0.32, b: 0.46, d: 205, t: [0, 4, 8], vertical: { a: 0.42, b: 0.64, d: 320, t: [0, 4, 10] } },
  buque: { texto: 'El petrolero', a: 0.5, b: 0.26, d: 62, ancho: 1.5, t: [3, 7, 67] },
  descarga: { texto: 'Las mangueras', a: 2.62, b: 0.32, d: 21, ancho: 1.3, t: [-2.6, 6.2, 61] },
  tuberias: { texto: 'El camino del petróleo', a: -0.62, b: 0.34, d: 46, ancho: 1.3, t: [-14, 5, 18] },
  torres: { texto: 'Las torres de destilación', a: 0.36, b: 0.24, d: 56, ancho: 1.3, t: [-21, 18, -19] },
  hornos: { texto: 'Los hornos', a: -0.3, b: 0.48, d: 31, ancho: 1.3, t: [-46.6, 7, -15] },
  volante: { texto: 'La válvula', a: 0.36, b: 0.1, d: 5.4, ancho: 1.2, t: [-27.4, 3.8, -9.5] },
  antorcha: { texto: 'La antorcha', a: 0.7, b: 0.12, d: 34, ancho: 1.3, t: [-14, 32, -51] },
  tanques: { texto: 'Los tanques', a: -0.85, b: 0.44, d: 50, ancho: 1.4, t: [-52, 5, -41] },
  central: { texto: 'La central térmica', a: 0.52, b: 0.3, d: 86, ancho: 1.3, t: [46, 19, 3] },
  turbinas: { texto: 'La sala de turbinas', a: 2.3, b: 0.7, d: 27, ancho: 1.3, t: [44, 4, -8], abre: true },
  poblado: { texto: 'El poblado de los trabajadores', a: 2.72, b: 0.42, d: 50, ancho: 1.4, t: [43, 4, -46] },
  recreo: { texto: 'La hora del recreo', a: 2.95, b: 0.62, d: 15, ancho: 1.3, t: [48.6, 3.4, -36.8] },
  pueblo: { texto: 'El pueblo de pescadores', a: 0.2, b: 0.27, d: 50, ancho: 1.4, t: [-49, 6, 9] },
  jabega: { texto: 'La jábega', a: 0.5, b: 0.22, d: 18, ancho: 1.3, t: [-62.4, 3.6, 16.6] },
  puerta: { texto: 'Los últimos vecinos', a: 0.12, b: 0.18, d: 11, ancho: 1.2, t: [-36.2, 4.9, 13] },
};
export const luz = { ...dia({ sol: 4.3, tono: 0xffdcb0, exposicion: 1.3 }), relleno: [0xcfd4d6, 0xa8906c, 1.2], entorno: 0.5 };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 4, z], [x, 4, z]]).concat([[-24, 39, -20], [44, 50, 15], [-14, 40, -53]]); void cos; void PI; void min;
