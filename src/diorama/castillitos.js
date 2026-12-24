// La batería de Castillitos en corte: del pañol al disparo. Ejercicio de tiro de junio de 1977.
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, moldes, terreno, tuneles, motores, fachada, explanada } from './castillitos-obra.js';
import { construir } from './castillitos-escena.js';
import { sonidos } from './castillitos-sonido.js';
import { ficha } from './castillitos-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X0, X1, Z0, Z1 } from './castillitos-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.06, 0.16, 0.38], medio: [0.2, 0.34, 0.55], bajo: [0.58, 0.62, 0.64], fuego: [1.0, 0.84, 0.58], hacia: SOL, abre: 9, nube: [0.84, 0.82, 0.79], cuanta: 0.3, suelo: [0.3, 0.34, 0.36], disco: 6 }), acabado: Revelado, reflejo: [2, 7, 3], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['castillitos'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => { const dato = { bala: [-12.3, 1.2, -6], t: 0 }; return maqueta(op, {
  semilla: 1977, recursos, levanta: 'Excavando los túneles…', focos: (n) => focosDe[n], materiales, brillo: {}, fases: [moldes, terreno, tuneles, motores, fachada, explanada], construir, sonidos, dato, vistas, ficha, macizo,
  piezas: { x_bala: { mat: 'libre', lim: [16, 40], radio: 0.9 }, x_saco: { mat: 'libre', lim: [16, 40], radio: 0.9 }, x_mata: { mat: 'hoja', lim: [], radio: 0.8, sombra: false }, x_lentisco: { mat: 'hoja', lim: [], radio: 1 }, x_roca: { mat: 'canto', lim: [], radio: 1.2 }, x_mojon: { mat: 'canto', lim: [], radio: 0.6 } }, capa: { texto: 'Quitar el carapacho', quita: true },
  limites: { x: [X0 - 30, X1 + 34], y: [-4, 80], z: [Z0 - 30, Z1 + 46], borde: [X0, X1, Z0, Z1], lejos: 460 }, radio: 62, silueta: contorno.flatMap(([x, z]) => [[x, -6, z], [x, 17, z]]), centro: [-4, 2, -11],
  extra: { ancla: (n) => { const v = Object.values(vistas).find((q) => q.ancla === n); return [dato[n][0] - v.t[0], dato[n][2] - v.t[2], dato[n][1] - v.t[1] + 0.3]; } },
}); };
