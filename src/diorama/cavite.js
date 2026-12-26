// La inauguración del monumento a los héroes de Cavite y Santiago de Cuba, el 9 de noviembre de 1923.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, epocas, plaza, toldo, piedra, muelle, acorazado, fin, PIEZASC } from './cavite-obra.js';
import { construir } from './cavite-escena.js';
import { sonidos } from './cavite-sonido.js';
import { ficha } from './cavite-ficha.js';
import * as D from './cavite-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/cavite.bin.gz', './assets/dioramas/plazas.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1923, recursos, levanta: 'Descubriendo el monumento…', materiales, fases: [epocas, plaza, toldo, piedra, muelle, acorazado, fin], construir, sonidos, ficha, capa: { texto: 'Quitar el toldo', quita: true }, piezas: { ...PIEZAS, ...PIEZASC }, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 2, 90], z: [D.B[2] - 26, D.B[3] + 26], borde: D.B, lejos: 640, suelo: -0.2 } });
