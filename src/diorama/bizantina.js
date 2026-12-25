// El barrio bizantino levantado sobre el Teatro Romano, hacia 590.
import { monta, luzDe, moldes } from './aire.js';
import { materiales, terreno, casas, ajuar, plaza } from './bizantina-obra.js';
import { construir } from './bizantina-escena.js';
import { sonidos } from './bizantina-sonido.js';
import { ficha } from './bizantina-ficha.js';
import * as D from './bizantina-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/bizantina.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 2002, recursos, levanta: 'Levantando el barrio…', materiales, fases: [moldes, terreno, casas, ajuar, plaza], construir, sonidos, ficha, capa: { texto: 'Quitar los tejados', quita: true }, piezas: { d_gato: { mat: 'libre', lim: [], radio: 0.4 }, d_gallina: { mat: 'libre', lim: [], radio: 0.4 } } });
