// La toma de Cartago Nova por Escipión: el istmo, la laguna y la muralla sin guardia. Año 209 a. C.
import * as T from '../../vendor/three.module.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, moldes, terreno, murallas, puerta, barrio, campamento } from './escipion-obra.js';
import { construir } from './escipion-escena.js';
import { sonidos } from './escipion-sonido.js';
import { ficha } from './escipion-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X0, X1, Z0, Z1 } from './escipion-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.08, 0.15, 0.32], medio: [0.26, 0.32, 0.46], bajo: [0.72, 0.56, 0.42], fuego: [1.0, 0.72, 0.4], hacia: SOL, abre: 8, nube: [0.86, 0.74, 0.62], cuanta: 0.4, suelo: [0.2, 0.17, 0.12], disco: 6 }), acabado: Revelado, reflejo: [16, 7, -34], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['escipion'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => { const dato = {}, U = { uBuque: { value: new T.Vector4(0, 0, 0, 0) }, uGolpe: { value: new T.Vector3(0, 0, -1) }, uMancha: { value: 0 }, uTapa: { value: 0 } }; return maqueta(op, {
  semilla: 209, recursos, levanta: 'Levantando la muralla…', focos: (n) => focosDe[n], materiales: (uT) => materiales(uT, U), brillo: {}, fases: [moldes, terreno, murallas, puerta, barrio, campamento], construir: (X) => construir({ ...X, U }), sonidos, dato, vistas, ficha, macizo,
  piezas: { x_canto: { mat: 'libre', lim: [], radio: 0.4 }, x_junco: { mat: 'hoja', lim: [], radio: 1.2 }, x_mata: { mat: 'hoja', lim: [], radio: 0.9 }, x_anfora: { mat: 'libre', lim: [], radio: 0.8 }, x_escudo: { mat: 'libre', lim: [], radio: 0.9 }, x_pilum: { mat: 'libre', lim: [], radio: 1.4 } }, capa: { texto: 'Abrir la torre de la puerta', quita: true },
  limites: { x: [X0 - 40, X1 + 40], y: [-4, 90], z: [Z0 - 40, Z1 + 40], borde: [X0, X1, Z0, Z1], lejos: 620 }, radio: 96, silueta: contorno.flatMap(([x, z]) => [[x, -9, z], [x, 14, z]]), centro: [6, 0, -10],
}); };
