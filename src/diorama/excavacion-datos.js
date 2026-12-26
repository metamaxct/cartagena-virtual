// La excavación del Teatro Romano en febrero de 1990. Metros; origen en el centro de la orchestra, −z hacia la ladera (el graderío), +z hacia la calle Orcel; la Catedral Vieja a la derecha.
// [D] consta en una fuente; [H] hipótesis: los cortes de cada época están colocados en escalera, uno detrás de otro, para que se lean de un vistazo.
import { suave, dia } from './aire.js';
import { gradas, medidas } from './teatro-datos.js';
const { sin, abs, max, min, hypot } = Math;
export { gradas, medidas };
export const BP = [-40, 66, -45, 28.6], BASE = -7, contorno = [[BP[0], BP[2]], [BP[1], BP[2]], [BP[1], BP[3]], [BP[0], BP[3]]], B = BP;
export const SOL = [0.74, 0.5, 0.42], CICLO = 150;
// Corte: de x0 a x1 y de z0 a z1. A la izquierda, cinco escalones de tiempo; a la derecha, el fondo romano
export const CORTE = { x0: -15, x1: 19, z0: -13, z1: 3.2, xm: 3.6 };
export const PASOS = [ // z de atrás, z de delante, altura, época
  [-13, -9.6, 5.3, 'pescadores'], [-9.6, -6, 4.0, 'islamica'], [-6, -2, 2.6, 'bizantina'], [-2, 3.2, 1.0, 'mercado']];
export const ESCENA = { x: 21.8, z0: 3.6, z1: 11.2, y: 1.4 }, ZANJA = { x0: -11, x1: 7, z0: 11.2, z1: 13.6, y: -1.9 }, HORNO = { x: -9.5, z: 7.6 };
export const ADITUS = { x0: 12, x1: 19, z0: -3.1, z1: 0.7, h: 3.6 }, DINTEL = { x: 7.6, z: 0.2 };
export const IGLESIA = { x: 34, z: -16, y: 14.6 }, CALLE = 1.7, SOLAR = { x0: -25, x1: 25, z1: 14.4 };
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.17) + 0.3 * sin(x * 0.73 - z * 0.41 + 1) + 0.2 * sin(z * 1.27 + x * 0.8);
// Lo que tapaba el Teatro: el cerro con el Barrio de Pescadores encima
export const colina = (x, z) => { const r = hypot(x, z); return 6.7 + (r < 33 ? 0.445 * max(0, r - 13.6) : 0.445 * 19.4 + 0.2 * (r - 33)) + 0.1 * N(x, z); };
// Tierra que aún cubre las primeras gradas en el lado hondo del corte
export const talud = (x, z) => { const r = hypot(x, z); return 1.05 + (r - 10.7) * 0.465 + 0.5 * suave(11, 14, r) + 0.06 * N(x * 2, z * 2); };
export const enCorte = (x, z) => x > CORTE.x0 && x < CORTE.x1 && z > CORTE.z0 && z < CORTE.z1;
export const enCapa = (x, z) => z < 1.6 && x < IGLESIA.x && !enCorte(x, z); // lo que se levanta con el botón
const frente = (x, z) => { const a = max(suave(26, 30, x), suave(-26, -30, x)); return CALLE + 5.2 * a * suave(16, 2, z) + 0.03 * N(x * 2, z * 2); };
export function suelo(x, z) {
  if (enCorte(x, z)) { if (x < CORTE.xm) { for (const [a, b, y] of PASOS) if (z >= a && z < b) return y + 0.05 * N(x * 3, z * 3); } return 0.02 + 0.03 * N(x * 3, z * 3); }
  if (x >= IGLESIA.x && z < 1.6) return IGLESIA.y; if (z < 1.6) return 0;
  if (x > ZANJA.x0 && x < ZANJA.x1 && z > ZANJA.z0 && z < ZANJA.z1) return ZANJA.y;
  if (abs(x) < ESCENA.x && z > 3 && z < ESCENA.z1 + 0.2) return ESCENA.y; if (x > SOLAR.x0 && x < SOLAR.x1 && z < SOLAR.z1) return 0.9 + 0.08 * N(x * 2, z * 2) + 0.7 * suave(SOLAR.z1 - 2, SOLAR.z1, z); return frente(x, z);
}
export const CASAS = [ // x, z, ancho, fondo, alto, giro, estado: 0 en pie, 1 sin tejado, 2 sólo muros
  [-9, -18, 6, 5.4, 6.2, 0.2, 0], [-2.6, -17.6, 5.4, 5, 3.6, 0.05, 1], [3.4, -17.4, 5.6, 5.2, 6.4, -0.04, 0], [9.6, -17.6, 5.6, 5, 6.2, -0.14, 2], [16.4, -18.4, 6, 5.4, 3.8, -0.3, 0],
  [-20.6, -10.4, 5.2, 6, 6.2, 0.9, 1], [-21.4, -3.2, 5, 5.6, 3.6, 1.35, 0], [-29.4, -5, 5.2, 5.8, 6.2, 1.4, 0], [-28, -13.6, 5.6, 6, 3.8, 1.1, 2], [24.6, -9, 5.4, 6, 6.2, -1.05, 0], [25.6, -2.4, 5, 5, 3.6, -1.4, 1],
  [-15.6, -27, 6, 5.6, 6.4, 0.5, 0], [-8, -28.6, 5.8, 5.4, 3.8, 0.27, 0], [-1, -29.2, 5.8, 5.4, 6.4, 0.03, 1], [6, -29, 5.8, 5.4, 6.4, -0.2, 0], [13, -27.6, 6, 5.4, 3.8, -0.42, 2], [20, -24.4, 6, 5.6, 6.4, -0.68, 0],
  [-24.4, -21.4, 5.8, 5.6, 6.2, 0.84, 0], [-22.4, -33, 6, 5.6, 3.8, 0.58, 0], [-14, -37.4, 6, 5.4, 6.2, 0.35, 0], [-6, -39.6, 6, 5.2, 3.8, 0.15, 1], [2.4, -40, 6, 5.2, 6.2, -0.05, 0], [10.6, -38.8, 6, 5.4, 3.8, -0.27, 0], [18.6, -35.4, 6, 5.4, 6.2, -0.5, 2], [26.6, -30.4, 6, 5.4, 6.2, -0.72, 0], [-32.6, -25, 6, 5.6, 6.2, 0.9, 0], [-35, -15, 5.4, 6, 3.8, 1.15, 0], [28, -40.6, 6, 5, 3.8, -0.6, 0], [-31, -38, 6, 5.4, 6.2, 0.7, 0], [28.6, -20, 5, 5.6, 6.2, -0.95, 0]];
export const ABAJO = [[-34, 8.4, 7, 7, 6.6, 0.0, 0], [33.4, 9.4, 7, 7.4, 6.4, 0, 0], [41.6, 9.6, 7.6, 7, 3.8, 0, 1], [50.4, 9.6, 7.8, 7.4, 6.4, 0, 0], [59.6, 9.6, 8.4, 7, 6.6, 0, 0]]; // al pie, en suelo firme
const cerca = (x, z, l, m = 1) => l.some(([a, b, w, d]) => hypot(x - a, z - b) < max(w, d) * 0.62 + m);
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40;
  if (x > IGLESIA.x - 1 && z < 1.6) { const u = x - IGLESIA.x, v = -(z - IGLESIA.z); if (abs(u - 28.4) < 3.4 && abs(v - 14.3) < 3.4) return IGLESIA.y + 21; if (hypot(u - 12.6, v - 16.1) < 5.4) return IGLESIA.y + 16.5; if (u > -0.6 && u < 32 && v > -12 && v < 14) return IGLESIA.y + (v > 3 ? 13.6 : 10.5); return IGLESIA.y + 0.4; }
  const c = ABAJO.find(([a, b, w, d]) => abs(x - a) < w / 2 + 0.7 && abs(z - b) < d / 2 + 0.7); if (c) return CALLE + 5 + c[4]; if (hypot(x - 27.4, z - 17.4) < 2.6) return 7.4;
  if (z < 1.6 && !enCorte(x, z)) { if (techada) return colina(x, z) + (cerca(x, z, CASAS) ? 9 : 0.6); const r = hypot(x, z); let y = 0.4; for (const g of gradas) if (r >= g.r - 0.3) y = g.y + 0.5; return r > 38 && r < 43 ? 16.2 : y; }
  if (x > ADITUS.x0 - 0.8 && z > ADITUS.z0 - 0.9 && z < ADITUS.z1 + 0.9 && x < CORTE.x1) return 4.2; return suelo(x, z) + 0.4;
}
export const vistas = {
  conjunto: { texto: 'El solar, febrero de 1990', a: 0.14, b: 0.5, d: 118, t: [10, 5, -9], vertical: { a: 0.2, b: 0.62, d: 190, t: [8, 2, -5] } },
  corte: { texto: 'La escalera del tiempo', a: 0.12, b: 0.52, d: 34, ancho: 1.3, t: [-4, 2.6, -5] },
  barrio: { texto: 'El Barrio de Pescadores', a: 0.3, b: 0.42, d: 40, ancho: 1.3, t: [-2, 11, -22] },
  tinte: { texto: 'El horno del tinte', a: 0.5, b: 0.56, d: 13, ancho: 1.2, t: [-9.2, 1.6, 7.6] },
  islamica: { texto: 'La casa andalusí', a: 0.2, b: 0.72, d: 10.6, ancho: 1.1, t: [-7.6, 4.2, -7.8] },
  bizantina: { texto: 'El barrio bizantino', a: -0.16, b: 0.7, d: 11, ancho: 1.1, t: [-5, 2.8, -4] },
  mercado: { texto: 'El mercado del siglo V', a: 0.34, b: 0.42, d: 14.5, ancho: 1.2, t: [-6, 1.6, 0.4] },
  escena: { texto: 'La gran plataforma', a: -0.5, b: 0.4, d: 33, ancho: 1.3, t: [-3, 0.8, 8] },
  aditus: { texto: 'La puerta', a: -0.72, b: 0.42, d: 15, ancho: 1.2, t: [12, 1.7, -0.9] },
  dintel: { texto: 'El dintel partido', a: 0.02, b: 0.6, d: 6.2, ancho: 1, t: [7.6, 0.6, 0.3] },
  letras: { texto: 'Las letras', a: 0.0, b: 1.0, d: 3.6, ancho: 1, t: [7.6, 0.5, 0.25] },
  nivel: { texto: 'El nivel y la mira', a: -0.42, b: 0.22, d: 12, ancho: 1.2, t: [12.6, 2.4, 8] },
  mesa: { texto: 'Lavar, numerar, dibujar', a: 0.32, b: 0.34, d: 11, ancho: 1.2, t: [-18.6, 2.4, 19.6] },
  valla: { texto: 'Los que miran', a: 3.42, b: 0.2, d: 13, ancho: 1.2, t: [6, 2.7, 17] },
  catedral: { texto: 'La Catedral, encima', a: -0.62, b: 0.36, d: 56, ancho: 1.3, t: [42, 17, -16] },
  teatro: { texto: 'Lo que había debajo', a: 0.1, b: 0.62, d: 86, ancho: 1.3, t: [1, 6, -14], abre: true },
};
export const luz = { ...dia({ sol: 4.1, tono: 0xffe6c6, exposicion: 1.24 }), relleno: [0xcfd6de, 0xa8906c, 1.2], entorno: 0.46 };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 3, z], [x, 6, z]]).concat([[34, 34, -30], [64, 34, -2], [-30, 22, -42]]); void min;
