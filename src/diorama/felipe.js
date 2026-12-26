// La muralla de Felipe II en obras, Cartagena, 1576: muralla vieja, baluarte, tapia nueva, zanja, puerta, casas, molinos y Almarjal.
import { monta, luzDe, PIEZAS as DEL_AIRE } from './aire.js';
import { PIEZAS as DE_GALERAS } from './galeras-obra.js';
import { materiales, moldesF, PIEZAS, terreno, vieja, baluarte, tapia, zanja, puerta, casas, molinos, horno, mesa } from './felipe-obra.js';
import { construir } from './felipe-escena.js';
import { sonidos } from './felipe-sonido.js';
import { ficha } from './felipe-ficha.js';
import * as D from './felipe-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/felipe.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1576, recursos, levanta: 'Marcando la muralla con cuerdas…', materiales, fases: [moldesF, terreno, vieja, baluarte, tapia, zanja, puerta, casas, molinos, horno, mesa], construir, sonidos, ficha, capa: { texto: 'Quitar el tejado del horno', quita: true }, piezas: { ...DEL_AIRE, ...DE_GALERAS, ...PIEZAS } });
