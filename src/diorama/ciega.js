// La Torre Ciega y su necrópolis, junto al camino romano de Tarraco. Hacia el año 20 d. C.
import { monta, luzDe, moldes as repetidas } from './aire.js';
import { materiales, terreno, torre, tumbas, fosa, sitios } from './ciega-obra.js';
import { moldes as deMina } from './minas-obra.js';
import { construir } from './ciega-escena.js';
import { sonidos } from './ciega-sonido.js';
import { ficha } from './ciega-ficha.js';
import * as D from './ciega-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 5, 3]);
export const recursos = ['./assets/dioramas/ciega.bin.gz'];
const moldes = (A) => { deMina(A); repetidas(A); };
export const crear = (op) => monta(op, D, { semilla: 2001, recursos, levanta: 'Levantando la torre…', materiales, fases: [moldes, terreno, torre, tumbas, fosa, sitios], construir, sonidos, ficha, capa: { texto: 'Abrir el suelo', quita: true }, piezas: { x_lucerna: { mat: 'libre', lim: [], radio: 0.3 } } });
