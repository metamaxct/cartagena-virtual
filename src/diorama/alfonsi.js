// La Cartagena castellana de Alfonso X, hacia 1275-1279: el castillo en obras, la Orden de Santa María de España y la vuelta de las tres naos.
import { monta, luzDe } from './aire.js';
import { materiales, moldes, PIEZAS, terreno, castillo, torre, villa, barcos } from './alfonsi-obra.js';
import { construir } from './alfonsi-escena.js';
import { sonidos } from './alfonsi-sonido.js';
import { ficha } from './alfonsi-ficha.js';
import * as D from './alfonsi-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/alfonsi.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1272, recursos, levanta: 'Levantando la torre…', materiales, fases: [moldes, terreno, castillo, torre, villa, barcos], construir, sonidos, ficha, capa: { texto: 'Abrir la torre', quita: true }, piezas: PIEZAS });
