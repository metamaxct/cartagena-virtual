// Cartagena en el verano de 1648: la peste se apaga. La ciudad cerrada, el hospital, el arrabal de San Roque y el cementerio donde arde el carro.
import { monta, luzDe } from './aire.js';
import { materiales, moldesP, PIEZAS, terreno, murallas, casas, plaza, hospital, cementerio } from './peste-obra.js';
import { construir } from './peste-escena.js';
import { sonidos } from './peste-sonido.js';
import { ficha } from './peste-ficha.js';
import * as D from './peste-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'tarde', [2, 6, 3]);
export const recursos = ['./assets/dioramas/peste.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1648, recursos, levanta: 'Cerrando las puertas de la muralla…', materiales, fases: [moldesP, terreno, murallas, casas, plaza, hospital, cementerio], construir, sonidos, ficha, capa: { texto: 'Abrir el hospital', quita: true }, piezas: PIEZAS });
