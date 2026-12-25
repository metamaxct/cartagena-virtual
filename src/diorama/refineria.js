// Escombreras hacia 1960: la refinería, la central térmica, el poblado nuevo y el pueblo de pescadores que se apaga.
import { monta, luzDe } from './aire.js';
import { materiales, moldes, PIEZAS, terreno, refineria, tanques, central, puerto, poblado, pueblo } from './refineria-obra.js';
import { construir } from './refineria-escena.js';
import { sonidos } from './refineria-sonido.js';
import { ficha } from './refineria-ficha.js';
import * as D from './refineria-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'tarde', [2, 6, 3]);
export const recursos = ['./assets/dioramas/refineria.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1950, recursos, levanta: 'Montando las torres…', materiales, fases: [moldes, terreno, refineria, tanques, central, puerto, poblado, pueblo], construir, sonidos, ficha, capa: { texto: 'Abrir la central', quita: true }, piezas: PIEZAS });
