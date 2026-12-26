// La crisis de 1992: la Asamblea Regional la mañana y la tarde del 3 de febrero, y hoy.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, terreno, arboles, cuerpo, dentro, pabellon, planta, calle } from './asamblea-obra.js';
import { construir } from './asamblea-escena.js';
import { sonidos } from './asamblea-sonido.js';
import { ficha } from './asamblea-ficha.js';
import * as D from './asamblea-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'nublado', [2, 6, 3]);
export const recursos = ['./assets/dioramas/asamblea.bin.gz', './assets/dioramas/plazas.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1992, recursos, levanta: 'Poniendo mosaico en la fachada…', materiales, fases: [terreno, arboles, cuerpo, dentro, pabellon, planta, calle], construir, sonidos, ficha, capa: { texto: 'Abrir la Asamblea', quita: true }, piezas: PIEZAS });
