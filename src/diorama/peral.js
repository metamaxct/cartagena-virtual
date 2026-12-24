// El submarino Peral abierto por la mitad, navegando a diez metros. Bahía de Cádiz, 7 de junio de 1890.
import * as T from '../../vendor/three.module.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, moldes, mar, elCasco, laTorre, proa, centro, aparato, popa } from './peral-obra.js';
import { construir } from './peral-escena.js';
import { sonidos } from './peral-sonido.js';
import { ficha } from './peral-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X0, X1, Z0, Z1, BASE } from './peral-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.07, 0.16, 0.34], medio: [0.2, 0.33, 0.5], bajo: [0.56, 0.62, 0.64], fuego: [1.0, 0.86, 0.6], hacia: SOL, abre: 9, nube: [0.82, 0.8, 0.77], cuanta: 0.36, suelo: [0.1, 0.17, 0.2], disco: 6 }), acabado: Revelado, reflejo: [-3, -8, 9], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['peral'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => { const dato = { t: 0, proa: 0, popa: 0, bomba: 0, hondo: 10 }, U = { uBuque: { value: new T.Vector4(0, 0, 0, 0) }, uGolpe: { value: new T.Vector3(0, 0, -1) }, uMancha: { value: 0 }, uTapa: { value: 0 } }; return maqueta(op, {
  semilla: 1890, recursos, levanta: 'Remachando el casco…', focos: (n) => focosDe[n], materiales: (uT) => materiales(uT, U), brillo: {}, fases: [moldes, mar, elCasco, laTorre, proa, centro, aparato, popa], construir: (X) => construir({ ...X, U }), sonidos, dato, vistas, ficha, macizo,
  piezas: { x_acu: { mat: 'libre', lim: [7], radio: 0.3, alto: 0.15 }, x_posi: { mat: 'hoja', lim: [], radio: 0.9, alto: 0.4, sombra: false }, x_piedra: { mat: 'roca', lim: [], radio: 0.8, alto: 0.2 } }, capa: { texto: 'Abrir el casco', quita: true },
  limites: { x: [X0 - 12, X1 + 12], y: [BASE + 1.5, 26], z: [Z0 - 14, Z1 + 32], borde: [X0, X1, Z0, Z1], lejos: 120, suelo: 0.25 }, radio: 27, silueta: contorno.flatMap(([x, z]) => [[x, BASE - 2, z], [x, 3, z]]), centro: [0, -7.4, -0.8],
}); };
