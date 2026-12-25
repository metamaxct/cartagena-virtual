// La Cueva de los Aviones hace unos 115.000 años: neandertales, conchas y pigmentos.
import { monta, luzDe } from './aire.js';
import { materiales, moldes, PIEZAS, terreno, restos, tallas } from './aviones-obra.js';
import { construir } from './aviones-escena.js';
import { sonidos } from './aviones-sonido.js';
import { ficha } from './aviones-ficha.js';
import * as D from './aviones-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/aviones.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1150, recursos, tallas, levanta: 'Tallando el acantilado…', materiales, fases: [moldes, terreno, restos], construir, sonidos, ficha, capa: { texto: 'Abrir la cueva', quita: true }, piezas: PIEZAS });
