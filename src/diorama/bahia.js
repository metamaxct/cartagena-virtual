// La bahía de Portmán, en La Unión: el puerto de 1957, el vertido de los estériles, la bahía cegada y la de hoy. Toda a una misma escala.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, moldes, epocas, terreno, construido, fin, PIEZAS_B } from './bahia-obra.js';
import { construir } from './bahia-escena.js';
import { sonidos } from './bahia-sonido.js';
import { ficha } from './bahia-ficha.js';
import * as D from './bahia-datos.js';
const E = D.ESC, B = D.B.map((v) => v * E);
export const luz = luzDe(D.luz, D.SOL, 'dia', [8, 14, 6]);
export const recursos = ['./assets/dioramas/refineria.bin.gz', './assets/dioramas/plazas.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1957, escala: E, recursos, sirve: (k) => /^(w_|q_|l_)/.test(k), levanta: 'Midiendo la bahía…', materiales, fases: [moldes, epocas, terreno, construido, fin], piezas: { ...PIEZAS, ...PIEZAS_B }, construir, sonidos, ficha, capa: { texto: 'Quitar los estériles', quita: true }, centro: [(B[0] + B[1]) / 2, 0, (B[2] + B[3]) / 2], radio: Math.hypot(B[1] - B[0], B[3] - B[2]) * 0.52, limites: { x: [B[0] - 20, B[1] + 20], y: [-5, 60], z: [B[2] - 20, B[3] + 20], borde: B, lejos: 640, suelo: D.BASE * E + 0.6 } });
