// Cartagena en la Gran Guerra: el U-35 en el puerto, el despacho del consulado alemán y Cala Salitrona, por turno.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, epocas, PIEZASE, puerto, barcos, casa, cala, fin } from './espias-obra.js';
import { construir } from './espias-escena.js';
import { sonidos } from './espias-sonido.js';
import { ficha } from './espias-ficha.js';
import * as D from './espias-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/espias.bin.gz', './assets/dioramas/plazas.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1916, recursos, levanta: 'Llenando el puerto…', materiales, fases: [epocas, puerto, barcos, casa, cala, fin], construir, sonidos, ficha, capa: { texto: 'Abrir la casa', quita: true }, piezas: { ...PIEZAS, ...PIEZASE }, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 2, 100], z: [D.B[2] - 26, D.B[3] + 26], borde: D.B, lejos: 640, suelo: -0.2 } });
