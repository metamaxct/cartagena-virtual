// La plaza de San Francisco: hoy, y lo que fue antes. Foro romano, convento, jardín de 1900 y el Máiquez recién puesto.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, terreno, edificios, plaza, pasado, junta } from './sanfrancisco-obra.js';
import { construir } from './sanfrancisco-escena.js';
import { sonidos } from './sanfrancisco-sonido.js';
import { ficha } from './sanfrancisco-ficha.js';
import * as D from './sanfrancisco-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/plazas.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1846, recursos, levanta: 'Levantando la plaza…', materiales, fases: [terreno, edificios, plaza, pasado, junta], construir, sonidos, ficha, capa: { texto: 'Quitar los ficus', quita: true }, piezas: PIEZAS });
