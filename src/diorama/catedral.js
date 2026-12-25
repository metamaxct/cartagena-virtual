// La Catedral Vieja de Cartagena en tres momentos: hacia 1910, en 1939 y hoy.
import { monta, luzDe, moldes } from './aire.js';
import { materiales, terreno, iglesia, estados } from './catedral-obra.js';
import { construir } from './catedral-escena.js';
import { sonidos } from './catedral-sonido.js';
import { ficha } from './catedral-ficha.js';
import * as D from './catedral-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/catedral.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 2003, recursos, levanta: 'Levantando la Catedral…', materiales, fases: [moldes, terreno, iglesia, estados], construir, sonidos, ficha, capa: { texto: 'Quitar los tejados', quita: true } });
