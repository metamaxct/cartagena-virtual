// La sierra minera de Cartagena-La Unión hacia 1880, en corte: malacate, pozo de vapor, gavia, cribas, fundición, tienda y tranvía.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, moldes, terreno, labores, malacate, vapor, lavado, fundicion, pueblo, tranvia } from './sierra-obra.js';
import { construir } from './sierra-escena.js';
import { sonidos } from './sierra-sonido.js';
import { ficha } from './sierra-ficha.js';
import * as D from './sierra-datos.js';
const suelta = (mat, radio) => ({ mat, lim: [], radio, sombra: false });
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/sierra.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1880, recursos, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 1.5, 90], z: [D.B[2] - 26, D.B[3] + 40], borde: D.B, lejos: 640, suelo: D.BASE + 0.6 }, levanta: 'Abriendo los pozos…', materiales, fases: [moldes, terreno, labores, malacate, vapor, lavado, fundicion, pueblo, tranvia], construir, sonidos, ficha, capa: { texto: 'Quitar los tejados', quita: true }, piezas: { ...PIEZAS, x_cesto: suelta('esparto', 0.5), x_trozo: suelta('canto', 0.3), x_lingote: suelta('plomo', 0.5), x_escoria: suelta('canto', 0.4) } });
