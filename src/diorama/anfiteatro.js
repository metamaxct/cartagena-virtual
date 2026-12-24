// El anfiteatro romano de Carthago Nova: una cacería en la arena, hacia 125 d. C.
import * as T from '../../vendor/three.module.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, moldes, terreno, graderio, corte, fachada, cimientos, calles } from './anfiteatro-obra.js';
import { construir } from './anfiteatro-escena.js';
import { sonidos } from './anfiteatro-sonido.js';
import { ficha } from './anfiteatro-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X0, X1, Z0, Z1 } from './anfiteatro-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.12, 0.21, 0.36], medio: [0.36, 0.44, 0.54], bajo: [0.72, 0.7, 0.62], fuego: [1.0, 0.86, 0.62], hacia: SOL, abre: 9, nube: [0.95, 0.92, 0.86], cuanta: 0.34, suelo: [0.26, 0.21, 0.15], disco: 6 }), acabado: Revelado, reflejo: [0, 9, 4], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['anfiteatro'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => { const dato = {}, U = { uBuque: { value: new T.Vector4(0, 0, 0, 0) }, uGolpe: { value: new T.Vector3(0, 0, -1) }, uMancha: { value: 0 }, uTapa: { value: 0 } }; return maqueta(op, {
  semilla: 125, recursos, levanta: 'Levantando el graderío…', focos: (n) => focosDe[n], materiales: (uT) => materiales(uT, U), brillo: {}, fases: [moldes, terreno, graderio, corte, fachada, cimientos, calles], construir: (X) => construir({ ...X, U }), sonidos, dato, vistas, ficha, macizo,
  piezas: { olivo: { mat: 'tallaOlivo', lim: [18, 62], radio: 4 }, cipres: { mat: 'tallaCipres', lim: [18, 62], radio: 5 }, x_silla: { mat: 'libre', lim: [], radio: 0.6 }, x_anfora: { mat: 'libre', lim: [], radio: 0.8 }, x_mata2: { mat: 'hoja', lim: [], radio: 0.9, sombra: false } }, capa: { texto: 'Abrir el edificio', quita: true },
  limites: { x: [X0 - 40, X1 + 40], y: [-4, 95], z: [Z0 - 40, Z1 + 40], borde: [X0, X1, Z0, Z1], lejos: 620 }, radio: 100, silueta: contorno.flatMap(([x, z]) => [[x, -9, z], [x, 16, z]]), centro: [0, 0, 0],
}); };
