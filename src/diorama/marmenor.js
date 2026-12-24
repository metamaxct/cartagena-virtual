// El Mar Menor tradicional, hacia 1955: balnearios de madera, laúdes de vela latina, molino salinero, salinas y encañizada.
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, preparar, terreno, balnearios, pueblo, molino, flota, encanizada } from './marmenor-obra.js';
import { construir } from './marmenor-escena.js';
import { sonidos } from './marmenor-sonido.js';
import { ficha } from './marmenor-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X, Z, BASE, MOLINO as M } from './marmenor-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.075, 0.2, 0.44], medio: [0.22, 0.38, 0.6], bajo: [0.56, 0.63, 0.67], fuego: [1.0, 0.86, 0.66], hacia: SOL, abre: 9, nube: [0.86, 0.85, 0.83], cuanta: 0.24, suelo: [0.17, 0.2, 0.19], disco: 6 }), acabado: Revelado, reflejo: [6, 9, 40], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['./assets/dioramas/marmenor.bin.gz'];
export const silueta = [...contorno.map(([x, z]) => [x, BASE - 4, z]), ...contorno.map(([x, z]) => [x, x < 0 ? 5 : 3, z]), [M.x, M.y + M.eje + M.L, M.z]];
export const crear = (op) => { const U = { uT: null, uTapa: { value: 0 }, uEsp: { value: null }, uEspM: { value: null }, espejo: false }; return maqueta(op, {
  semilla: 1955, recursos, levanta: 'Calmando el agua…', focos: (n) => focosDe[n], materiales: (uT) => { U.uT = uT; return materiales(uT, U); }, brillo: {}, fases: [preparar, terreno, balnearios, pueblo, molino, flota, encanizada], construir: (X0) => construir({ ...X0, U }), sonidos, dato: {}, vistas, ficha, macizo,
  piezas: { x_mata: { mat: 'trapo', lim: [], radio: 0.8, alto: 0.3 }, x_junco: { mat: 'trapo', lim: [26], radio: 0.8, alto: 0.6 }, x_canas: { mat: 'cana', lim: [24, 80], radio: 1.6, alto: 0.6 } }, capa: { texto: 'Abrir el molino y las casetas', quita: true },
  limites: { x: [-X - 26, X + 26], y: [0.35, 150], z: [-Z - 26, Z + 26], borde: [-X, X, -Z, Z], lejos: 640 }, radio: 120, silueta, centro: [0, 2, 0],
}); };
