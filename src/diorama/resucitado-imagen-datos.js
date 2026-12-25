import { ojosDe, enCabeza } from './imagenes-datos.js';
// Lo que comparten el taller que talla al Resucitado y a la Virgen del Amor Hermoso, sus materiales y los tronos. En metros de la imagen.
// La corona va en coordenadas de la cabeza; ráfaga: centro y radios del sol de rayos que lleva detrás
export const CORONA = { y: 0.093, r: 0.081, alto: 0.082, boca: 0.105 }, RAFAGA = { y: 0.115, z: -0.085, r0: 0.118, rayo: 0.135 };
// Las cabezas se generaron aparte, de frente; aquí, dónde se asientan y cuánto giran, como en tripo-resucitado.py y tripo-amor.py (que además las achican)
const cabeza = (k, sitio, eje, giro, alza, ladea) => ({ k, sitio, eje: eje.map((v) => v * k), giro, alza, ladea }), ojos = (x, y, z, c) => ojosDe([-x * c.k, x * c.k, y * c.k, z * c.k], c);
export const CABEZA_RESUCITADO = cabeza(0.90, [-0.008, 1.508, -0.058], [0, 0.09, -0.03], -0.10, 0.07, 0.04), CABEZA_AMOR = cabeza(0.86, [0, 1.236, 0.150], [0, 0.22, 0.02], -0.06, 0.13, 0.05);
export const OJOS_RESUCITADO = ojos(0.036, 0.265, 0.111, CABEZA_RESUCITADO), OJOS_AMOR = ojos(0.040, 0.345, 0.135, CABEZA_AMOR);
// Lo que llevan puesto: sitio, tamaño y vuelco (la ráfaga, por detrás del velo)
export const PUESTO = { potencias: [[enCabeza([0, 0.253, 0.0], CABEZA_RESUCITADO), 0.86, [0.07, -0.10, 0.04]]], corona: [[[0.002, 1.546, 0.165], 1.13, [0.05, -0.03, 0.03]], [[0.002, 1.5295, 0.062], 1.13, [0.22, 0, 0.03], 'rafaga']] };
export const COLOR_RESUCITADO = {
  resucitado: { piel: 0xc79a74, pelo: 0x2f1b10, tela: 0xd9d6cf, manto: 0xa77b3c, panel: 0xa77b3c, iris: 0x3b2412, carne: [0.45, 0.25, 0.0018, 0.3], ojos: [0.0052, 0.0036, -0.05, 0.0028] },
  amor: { piel: 0xd8ab88, pelo: 0x3a2114, tela: 0xe6dfcd, manto: 0x0b1740, panel: 0x9c1418, iris: 0x33200f, carne: [0.6, 0.15, 0.0012, 0], ojos: [0.0046, 0.0036, -0.1, 0.0032] },
};
