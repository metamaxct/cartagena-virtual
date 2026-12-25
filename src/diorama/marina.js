// El Hospital Real de Marina de Cartagena en el otoño de 1785, con la muralla de Carlos III y la orilla del Almarjal.
import { monta, luzDe } from './aire.js';
import { materiales, moldes, PIEZAS, terreno, hospital, afuera } from './marina-obra.js';
import { construir } from './marina-escena.js';
import { sonidos } from './marina-sonido.js';
import { ficha } from './marina-ficha.js';
import * as D from './marina-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/marina.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1785, recursos, levanta: 'Levantando el hospital…', materiales, fases: [moldes, terreno, hospital, afuera], construir, sonidos, ficha, capa: { texto: 'Quitar los tejados', quita: true }, piezas: PIEZAS });
