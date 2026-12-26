// Una fábrica de salazones de la bahía de Mazarrón hacia el año 400, con el alfar que le hacía las ánforas.
import { monta, luzDe } from './aire.js';
import { materiales, moldesS, PIEZAS, terreno, fabrica, alfar, vecindad, playa } from './salazones-obra.js';
import { construir } from './salazones-escena.js';
import { sonidos } from './salazones-sonido.js';
import { ficha } from './salazones-ficha.js';
import * as D from './salazones-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/salazones.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 400, recursos, levanta: 'Echando la red…', materiales, fases: [moldesS, terreno, fabrica, alfar, vecindad, playa], construir, sonidos, ficha, capa: { texto: 'Quitar los tejados', quita: true }, piezas: PIEZAS });
