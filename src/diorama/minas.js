// Una mina romana de plata en corte: de la veta al lingote. Sierra de Cartagena, hacia el año 100 a. C.
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, moldes, terreno, labores, maquinas, fuera, casa } from './minas-obra.js';
import { construir } from './minas-escena.js';
import { sonidos } from './minas-sonido.js';
import { ficha } from './minas-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X0, X1, Z0, Z1, BASE } from './minas-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.08, 0.19, 0.4], medio: [0.24, 0.37, 0.56], bajo: [0.62, 0.64, 0.63], fuego: [1.0, 0.84, 0.6], hacia: SOL, abre: 9, nube: [0.84, 0.82, 0.79], cuanta: 0.22, suelo: [0.3, 0.27, 0.22], disco: 6, linea: 0.55 }), acabado: Revelado, reflejo: [2, 7, 3], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['minas'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => { const dato = { cesto: [22, -15.6, -1.2], t: 0 }; return maqueta(op, {
  semilla: 1100, recursos, levanta: 'Abriendo las galerías…', focos: (n) => focosDe[n], materiales, brillo: {}, fases: [moldes, terreno, labores, maquinas, fuera, casa], construir, sonidos, dato, vistas, ficha, macizo,
  piezas: { x_cesto: { mat: 'esparto', lim: [12, 30], radio: 0.5 }, x_vacio: { mat: 'esparto', lim: [12, 30], radio: 0.5 }, x_trozo: { mat: 'plomo', lim: [], radio: 0.3, sombra: false }, x_lingote: { mat: 'plomo', lim: [], radio: 0.4 }, x_anfora: { mat: 'libre', lim: [], radio: 0.7 }, x_lucerna: { mat: 'libre', lim: [], radio: 0.3 }, x_escoria: { mat: 'canto', lim: [], radio: 0.5 }, x_mata: { mat: 'hoja', lim: [], radio: 0.8, sombra: false }, x_lentisco: { mat: 'hoja', lim: [], radio: 1 }, x_roca: { mat: 'canto', lim: [], radio: 1.2 } }, capa: { texto: 'Quitar el tejado', quita: true },
  limites: { x: [X0 - 26, X1 + 26], y: [BASE + 1.5, 70], z: [Z0 - 26, Z1 + 60], borde: [X0, X1, Z0, Z1], lejos: 430, suelo: BASE + 0.6 }, radio: 60, silueta: contorno.flatMap(([x, z]) => [[x, BASE - 5, z], [x, 13, z]]), centro: [0, -4, -9],
  extra: { ancla: (n) => { const v = Object.values(vistas).find((q) => q.ancla === n); return [dato[n][0] - v.t[0], dato[n][2] - v.t[2], dato[n][1] - v.t[1]]; } },
}); };
