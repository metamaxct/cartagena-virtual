// Las galeras del rey en el puerto de Cartagena, diciembre de 1601, con la torre de vigía y la galeota corsaria.
import { monta, luzDe } from './aire.js';
import { materiales, moldes, PIEZAS, terreno, ciudad, flota, playa, cabo } from './galeras-obra.js';
import { construir } from './galeras-escena.js';
import { sonidos } from './galeras-sonido.js';
import { ficha } from './galeras-ficha.js';
import * as D from './galeras-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/galeras.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1601, recursos, levanta: 'Amarrando las galeras…', materiales, fases: [moldes, terreno, ciudad, flota, playa, cabo], construir, sonidos, ficha, capa: { texto: 'Quitar las lonas', quita: true }, piezas: PIEZAS });
