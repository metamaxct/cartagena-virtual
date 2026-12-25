// Santa Lucía hacia 1900: la fábrica de vidrio y el barrio de pescadores.
import { monta, luzDe } from './aire.js';
import { materiales, moldes, PIEZAS, terreno, fabrica, muelle, casas, iglesia, playa } from './lucia-obra.js';
import { construir } from './lucia-escena.js';
import { sonidos } from './lucia-sonido.js';
import { ficha } from './lucia-ficha.js';
import * as D from './lucia-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/lucia.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1834, recursos, levanta: 'Encendiendo los hornos…', materiales, fases: [moldes, terreno, fabrica, muelle, casas, iglesia, playa], construir, sonidos, ficha, capa: { texto: 'Quitar los tejados', quita: true }, piezas: PIEZAS });
