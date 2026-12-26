// La muralla de Carlos III: un baluarte en obras hacia 1775, terminado hacia 1790 y hoy, con un trozo que se quita para verlo por dentro.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, epocas, suelos, muroHecho, seccion, obraMuro, andamios, tajo, cales, arriba, guardia, hoy, fin } from './baluarte-obra.js';
import { construir } from './baluarte-escena.js';
import { sonidos } from './baluarte-sonido.js';
import { ficha } from './baluarte-ficha.js';
import * as D from './baluarte-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/baluarte.bin.gz', './assets/dioramas/plazas.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1771, recursos, levanta: 'Abriendo la zanja…', materiales, fases: [epocas, suelos, muroHecho, seccion, obraMuro, andamios, tajo, cales, arriba, guardia, hoy, fin], construir, sonidos, ficha, capa: { texto: 'Abrir la muralla', quita: true }, piezas: { ...PIEZAS, x_canonB: { mat: 'libre', lim: [], radio: 1.8 } }, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 2, 90], z: [D.B[2] - 26, D.B[3] + 26], borde: D.B, lejos: 640, suelo: -0.4 } });
