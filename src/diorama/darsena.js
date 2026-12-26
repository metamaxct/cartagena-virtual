// El Arsenal de Cartagena, cómo se hizo y cómo es: la dársena en obras hacia 1754, terminada en 1782 y hoy.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, epocas, hoyo, ataguia, bombas, muelleObra, taller, ponton, terminada, agua, deAyer, deHoy, fin } from './darsena-obra.js';
import { construir } from './darsena-escena.js';
import { sonidos } from './darsena-sonido.js';
import { ficha } from './darsena-ficha.js';
import * as D from './darsena-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/darsena.bin.gz', './assets/dioramas/plazas.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1749, recursos, levanta: 'Achicando el hoyo…', materiales, fases: [epocas, hoyo, ataguia, bombas, muelleObra, taller, ponton, terminada, agua, deAyer, deHoy, fin], construir, sonidos, ficha, capa: { texto: 'Vaciar la dársena', quita: true }, piezas: PIEZAS, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 2, 90], z: [D.B[2] - 26, D.B[3] + 26], borde: D.B, lejos: 640, suelo: D.PLAN } });
