// La plaza del Icue: hoy, y antes la muralla con su puerta, la calle de hacia 1905 y el 1969 del estreno.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, terreno, pedreno, casas, icue, plaza, pasado } from './icue-obra.js';
import { construir } from './icue-escena.js';
import { sonidos } from './icue-sonido.js';
import { ficha } from './icue-ficha.js';
import * as D from './icue-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/plazas.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1969, recursos, levanta: 'Levantando la plaza…', materiales, fases: [terreno, pedreno, casas, icue, plaza, pasado], construir, sonidos, ficha, capa: { texto: 'Abrir el palacio', quita: true }, piezas: PIEZAS });
