// Cabo de Palos hoy: el faro arriba y, bajo el agua en corte, la pradera, un bajo de la reserva marina y el pecio de El Naranjito.
import * as T from '../../vendor/three.module.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, preparar, terreno, cerro, faro, fondo, pecio } from './cabo-obra.js';
import { construir } from './cabo-escena.js';
import { sonidos } from './cabo-sonido.js';
import { ficha } from './cabo-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X, Z, BASE, FARO, FONDO } from './cabo-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.055, 0.15, 0.38], medio: [0.15, 0.3, 0.55], bajo: [0.46, 0.57, 0.66], fuego: [1.0, 0.82, 0.58], hacia: SOL, abre: 9, nube: [0.82, 0.82, 0.82], cuanta: 0.32, suelo: [0.12, 0.18, 0.21], disco: 6 }), acabado: Revelado, reflejo: [10, 14, 50], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['cabo', 'verano', 'visita'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const silueta = [...contorno.map(([x, z]) => [x, BASE - 4, z]), ...contorno.map(([x, z]) => [x, x < 0 ? 26 : 3, z]), [FARO.x, FARO.y + FARO.torre + 2, FARO.z]];
export const crear = (op) => { const U = { uT: null, uBuque: { value: new T.Vector4(0, 0, 0, 0) }, uGolpe: { value: new T.Vector3(0, 0, -1) }, uMancha: { value: 0 }, uTapa: { value: 0 }, uFaro: { value: 0 }, uBajo: { value: 0 }, uLin: { value: Array.from({ length: 4 }, () => new T.Vector4(0, -900, 0, 1)) } }; return maqueta(op, {
  semilla: 1864, recursos, levanta: 'Llenando el mar…', focos: (n) => focosDe[n], materiales: (uT) => { U.uT = uT; return materiales(uT, U); }, brillo: {}, fases: [preparar, terreno, cerro, faro, fondo, pecio], construir: (X0) => construir({ ...X0, U }), sonidos, dato: { bajo: 0 }, vistas, ficha, macizo,
  piezas: { x_roca: { mat: 'libre', lim: [26], radio: 1.6, alto: 0.2 }, x_mata: { mat: 'trapo', lim: [], radio: 1.2, alto: 0.3 }, x_palmito: { mat: 'trapo', lim: [22], radio: 1.6, alto: 0.5 }, x_posi: { mat: 'posi', lim: [9, 26], radio: 1.8, alto: 0.5, sombra: false }, x_gorgonia: { mat: 'abanico', lim: [14, 40], radio: 1.4, alto: 0.5, sombra: false }, x_gorgoniaB: { mat: 'abanico', lim: [14, 40], radio: 1.4, alto: 0.5, sombra: false }, x_esponja: { mat: 'costra', lim: [16], radio: 0.5, sombra: false }, x_costra: { mat: 'roca', lim: [22], radio: 1.6 } }, capa: { texto: 'Abrir el faro', quita: true },
  limites: { x: [-X - 26, X + 26], y: [FONDO + 1.2, 112], z: [-Z - 26, Z + 26], borde: [-X, X, -Z, Z], lejos: 640 }, radio: 150, silueta, centro: [-4, 8, 0],
}); };
