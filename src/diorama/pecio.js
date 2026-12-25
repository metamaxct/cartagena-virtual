// Mazarrón II: el barco en el mar, su pecio en la excavación y el laboratorio donde se conserva.
import { monta, luzDe } from './aire.js';
import { materiales, moldes, PIEZAS, terreno, laboratorio } from './pecio-obra.js';
import { construir } from './pecio-escena.js';
import { sonidos } from './pecio-sonido.js';
import { ficha } from './pecio-ficha.js';
import * as D from './pecio-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/pecio.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 2024, recursos, levanta: 'Llenando el mar…', materiales, fases: [moldes, terreno, laboratorio], construir, sonidos, ficha, capa: { texto: 'Abrir el laboratorio', quita: true }, piezas: PIEZAS });
