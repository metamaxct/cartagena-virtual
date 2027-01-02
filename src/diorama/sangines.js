// San Ginés de la Jara, febrero de 1612: el Santísimo pasa de la torre vieja a la iglesia nueva. La casa franciscana, su patio de naranjos, el huerto y las nueve ermitas del monte Miral.
import { monta, luzDe } from './aire.js';
import { materiales, moldesG, PIEZAS, terreno, iglesia, torre, patio, claustro, hospederia, huerto, ermitas } from './sangines-obra.js';
import { construir } from './sangines-escena.js';
import { sonidos } from './sangines-sonido.js';
import { ficha } from './sangines-ficha.js';
import * as D from './sangines-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/sangines.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1612, recursos, levanta: 'Encalando la iglesia nueva…', materiales, fases: [moldesG, terreno, iglesia, torre, patio, claustro, hospederia, huerto, ermitas], construir, sonidos, ficha, capa: { texto: 'Quitar el tejado', quita: true }, piezas: PIEZAS });
