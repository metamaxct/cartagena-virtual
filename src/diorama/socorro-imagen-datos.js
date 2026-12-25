// Lo que comparten el taller que talla las imágenes del Socorro, sus materiales y los tronos. En metros de la imagen.
// La cruz es el eje Y: pie y alto del palo, y del travesaño y su zt; brazo, medio largo; soga, dónde se atan; inclina, cuánto se reclina sobre el trono
import { ojosDe } from './imagenes-datos.js';
export const CRUZ_SOCORRO = { pie: -0.42, alto: 2.12, y: 1.545, zt: 0.0, r: 0.068, brazo: 1.02, soga: 0.935, inclina: 0.82 };
// Contorno del cráneo a la altura de la frente, para la corona
export const CORONA_CRISTO = { rx: 0.098, rz: 0.103, z: -0.004, y: 0.318, cae: 0.022 };
// Clavos: palma derecha, palma izquierda y empeine, en el sistema de la cruz
export const CLAVOS = [[-0.753, 1.56, 0.13], [0.742, 1.56, 0.13], [-0.012, 0.285, 0.28]];
// Dónde se asienta la cabeza y cuánto gira, como en scripts/escultura/tripo-cristo.py
export const CABEZA_CRISTO = { sitio: [0, 1.368, 0.24], eje: [0, 0.09, -0.02], giro: -0.1, alza: -0.24, ladea: 0.05 };
// La cabeza de la Soledad, como en tripo-soledad.py, que además la agranda un poco (k); espinas: la corona que tiene en el regazo, sitio y vuelco
export const CABEZA_SOLEDAD = { k: 1.04, sitio: [0.020, 1.115, -0.160], eje: [0, 0.175 * 1.04, 0], giro: -0.32, alza: 0.12, ladea: 0.14 }, ESPINAS_SOLEDAD = { p: [-0.035, 0.865, 0.20], vuelco: [0.16, 0.4, 0.05] };
export const OJOS_SOLEDAD = ojosDe([-0.034 * 1.04, 0.034 * 1.04, 0.350 * 1.04, 0.105 * 1.04], CABEZA_SOLEDAD);
export const OJOS_CRISTO = ojosDe([-0.036, 0.036, 0.254, 0.085], CABEZA_CRISTO);
// Colores: los mismos campos que en imagenes-datos.js; panel es el paño blanco (sudario)
export const COLOR_SOCORRO = {
  cristo: { piel: 0xbb8c68, pelo: 0x2a170d, tela: 0xe0d6c2, manto: 0xe0d6c2, panel: 0xe4dac6, iris: 0x3a2010, carne: [0.4, 0.62, 0.0075, 0.4], ojos: [0.0052, 0.0032, 0.85, 0] },
  soledad: { piel: 0xcf9f7c, pelo: 0x4a2413, tela: 0x7a0f12, manto: 0x0d2b30, panel: 0xb9926a, iris: 0x3a2414, carne: [0.5, 0.45, 0.0014, 0], ojos: [0.0036, 0.0026, 0.8, 0] },
};
