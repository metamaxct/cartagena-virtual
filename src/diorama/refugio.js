// El refugio antiaéreo de la calle Gisbert, con el cerro que se levanta: una alarma de día en 1938.
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, moldes, terreno, calle, dentro, cima } from './refugio-obra.js';
import { construir } from './refugio-escena.js';
import { sonidos } from './refugio-sonido.js';
import { ficha } from './refugio-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X0, X1, Z0, Z1, BASE } from './refugio-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.1, 0.2, 0.38], medio: [0.27, 0.38, 0.54], bajo: [0.6, 0.62, 0.62], fuego: [1.0, 0.88, 0.68], hacia: SOL, abre: 9, nube: [0.82, 0.82, 0.8], cuanta: 0.4, suelo: [0.3, 0.27, 0.22], disco: 5, linea: 0.5 }), acabado: Revelado, reflejo: [2, 6, 4], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['guerra', 'refugio'].map((n) => `./assets/dioramas/${n}.bin.gz`);
const piedra = { mat: 'canto', lim: [], radio: 0.4, sombra: false };
export const crear = (op) => maqueta(op, {
  semilla: 1937, recursos, levanta: 'Abriendo las galerías…', focos: (n) => focosDe[n], materiales, brillo: {}, fases: [moldes, terreno, calle, dentro, cima], construir, sonidos, dato: { u: 0 }, vistas, ficha, macizo,
  piezas: { x_saco_t: { mat: 'trapo', lim: [], radio: 0.5 }, x_piedra0: piedra, x_piedra1: piedra, x_piedra2: piedra, x_cantaro: { mat: 'libre', lim: [], radio: 0.5 }, x_cubo: { mat: 'libre', lim: [], radio: 0.4 }, x_mata: { mat: 'hoja', lim: [], radio: 0.8, sombra: false }, x_lentisco: { mat: 'hoja', lim: [], radio: 1 }, x_roca: { mat: 'canto', lim: [], radio: 1.2 } }, capa: { texto: 'Quitar la cima del cerro', quita: true },
  limites: { x: [X0 - 26, X1 + 26], y: [0.25, 70], z: [Z0 - 26, Z1 + 60], borde: [X0, X1, Z0, Z1], lejos: 430, suelo: BASE + 0.6 }, radio: 58, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, z < 0 ? 16 : 3, z]]), centro: [0, 1, -5],
});
