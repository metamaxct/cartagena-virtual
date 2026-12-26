// La desecación del Almarjal de Cartagena: el pantano en 1887, el relleno hacia 1900 y el Ensanche hacia 1928.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, epocas, pantano, antes, terraplen, relleno, calles, cubre, ensanche, fin } from './almarjal-obra.js';
import { construir } from './almarjal-escena.js';
import { sonidos } from './almarjal-sonido.js';
import { ficha } from './almarjal-ficha.js';
import * as D from './almarjal-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/almarjal.bin.gz', './assets/dioramas/plazas.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1887, recursos, levanta: 'Encharcando el Almarjal…', materiales, fases: [epocas, pantano, antes, terraplen, relleno, calles, cubre, ensanche, fin], construir, sonidos, ficha, capa: { texto: 'Levantar la calle', quita: true }, piezas: PIEZAS, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 2, 90], z: [D.B[2] - 26, D.B[3] + 26], borde: D.B, lejos: 640, suelo: D.FONDO } });
