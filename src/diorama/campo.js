// El Campo de Cartagena hacia 1900: un molino de harina y otro de agua que se abren, balsa, noria de sangre, aljibe, era y casa.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, terreno, harina, agua, noria, aljibe, era, casa, PIEZAS_C } from './campo-obra.js';
import { construir } from './campo-escena.js';
import { sonidos } from './campo-sonido.js';
import { ficha } from './campo-ficha.js';
import * as D from './campo-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/campo.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1898, recursos, levanta: 'Levantando los molinos…', materiales, fases: [terreno, harina, agua, noria, aljibe, era, casa], construir, sonidos, ficha, capa: { texto: 'Abrir los molinos', quita: true }, piezas: { ...PIEZAS, ...PIEZAS_C } });
