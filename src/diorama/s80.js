// El submarino S-80 Plus: en el varadero y a profundidad de periscopio, con el costado que se abre.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, epocas, submarino, varadero, elMar, izados, fin, PIEZASS } from './s80-obra.js';
import { dentro } from './s80-dentro.js';
import { construir } from './s80-escena.js';
import { sonidos } from './s80-sonido.js';
import { ficha } from './s80-ficha.js';
import * as D from './s80-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/s80.bin.gz', './assets/dioramas/plazas.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 81, recursos, levanta: 'Uniendo las secciones del casco…', materiales, fases: [epocas, submarino, dentro, varadero, elMar, izados, fin], construir, sonidos, ficha, capa: { texto: 'Abrir el casco', quita: true }, piezas: { ...PIEZAS, ...PIEZASS }, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 2, 90], z: [D.B[2] - 26, D.B[3] + 40], borde: D.B, lejos: 640, suelo: -0.2 } });
