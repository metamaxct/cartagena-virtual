// La Casa de la Fortuna: una vivienda romana de Carthago Nova por dentro, hacia 150 d. C.
import * as T from '../../vendor/three.module.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, moldes, muros, suelos, techos, muebles, calles, suelosPeana } from './fortuna-obra.js';
import { construir } from './fortuna-escena.js';
import { sonidos } from './fortuna-sonido.js';
import { ficha } from './fortuna-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, salas, SOL, X0, X1, Z0, Z1 } from './fortuna-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.13, 0.22, 0.37], medio: [0.38, 0.46, 0.55], bajo: [0.74, 0.71, 0.63], fuego: [1.0, 0.86, 0.62], hacia: SOL, abre: 9, nube: [0.95, 0.92, 0.86], cuanta: 0.3, suelo: [0.3, 0.24, 0.18], disco: 6 }), acabado: Revelado, reflejo: [0, 6, 0], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['fortuna'].map((n) => `./assets/dioramas/${n}.bin.gz`);
const hoja = (mat, lim, radio) => ({ mat, lim, radio }), cosas = ['anfora', 'olla', 'copa', 'plato', 'fruta', 'pan', 'lampara', 'candelero', 'taburete', 'silla', 'mesa', 'lecho', 'arca', 'armario', 'molino', 'cesto', 'saco', 'brasero'];
export const crear = (op) => { const U = { uBuque: { value: new T.Vector4(0, 0, 0, 0) }, uGolpe: { value: new T.Vector3(0, 0, -1) }, uMancha: { value: 0 }, uTapa: { value: 0 }, salas: Object.fromEntries(Object.entries(salas).map(([k, s]) => [k, { ...s, abierta: false }])) }; return maqueta(op, {
  semilla: 150, recursos, levanta: 'Levantando los muros…', focos: (n) => focosDe[n], materiales: (uT) => materiales(uT, U, op.nivel), brillo: {}, fases: [moldes, muros, suelos, techos, muebles, calles, suelosPeana], construir: (X) => construir({ ...X, U }), sonidos, dato: {}, vistas, ficha, macizo: (x, z) => macizo(x, z, U.cubierta?.() ?? true),
  piezas: { olivo: { mat: 'tallaOlivo', lim: [18, 62], radio: 4 }, ...Object.fromEntries(cosas.map((k) => ['x_' + k, hoja('libre', [], 1.3)])), x_mata2: { mat: 'hoja', lim: [], radio: 0.9, sombra: false } }, capa: { texto: 'Quitar los techos', quita: true },
  limites: { x: [X0 - 6, X1 + 6], y: [-2, 30], z: [Z0 - 6, Z1 + 6], borde: [X0, X1, Z0, Z1], lejos: 200 }, radio: 30, silueta: contorno.flatMap(([x, z]) => [[x, -4.6, z], [x, 4, z]]), centro: [0, 0, 0], extra: { salas: U.salas, cubre: () => U.cubre?.() },
}); };
