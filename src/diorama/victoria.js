// La Cueva Victoria de Cartagena: el cubil de las hienas, la cueva cerrada, la mina de 1891 y la excavación de hoy.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, moldes, epocas, terreno, bosque, osario, mina, hoy, fin, PIEZAS_V } from './victoria-obra.js';
import { construir } from './victoria-escena.js';
import { sonidos } from './victoria-sonido.js';
import { ficha } from './victoria-ficha.js';
import * as D from './victoria-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/victoria.bin.gz', './assets/dioramas/plazas.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1891, recursos, levanta: 'Abriendo la cueva…', materiales, fases: [moldes, epocas, terreno, bosque, osario, mina, hoy, fin], piezas: { ...PIEZAS, ...PIEZAS_V }, construir, sonidos, ficha, capa: { texto: 'Quitar el relleno', quita: true }, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 1.5, 80], z: [D.B[2] - 26, D.B[3] + 70], borde: D.B, lejos: 640, suelo: D.BASE + 0.6 } });
