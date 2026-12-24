// Cartagena sitiada: la sublevación cantonal en diciembre de 1873, con la batería de sitio, la ciudad y la Numancia.
import * as T from '../../vendor/three.module.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, moldes, terreno, murallas, sitio, galeras, ciudad, talleres, parque, numancia } from './canton-obra.js';
import { construir } from './canton-escena.js';
import { sonidos } from './canton-sonido.js';
import { ficha } from './canton-ficha.js';
import { vistas, luz as dia, contorno, contornoB, macizo, focosDe, SOL, X0, X1, Z1, SITIO, BASE } from './canton-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.12, 0.19, 0.33], medio: [0.3, 0.37, 0.48], bajo: [0.66, 0.62, 0.56], fuego: [1.0, 0.78, 0.5], hacia: SOL, abre: 7, nube: [0.78, 0.75, 0.72], cuanta: 0.5, suelo: [0.26, 0.27, 0.27], disco: 6, linea: 0.3 }), acabado: Revelado, reflejo: [-14, 14, 26], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['canton'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => { const dato = { bote: [-24, 0.8, 15.2], t: 0 }, U = { uBuque: { value: new T.Vector4(0, 0, 0, 0) }, uGolpe: { value: new T.Vector3(0, 0, -1) }, uMancha: { value: 0 }, uTapa: { value: 0 } }; return maqueta(op, {
  semilla: 1873, recursos, levanta: 'Cerrando las murallas…', focos: (n) => focosDe[n], materiales: (uT) => materiales(uT, U), brillo: {}, fases: [moldes, terreno, murallas, sitio, galeras, ciudad, talleres, parque, numancia], construir: (X) => construir({ ...X, U }), sonidos, dato, vistas, ficha, macizo,
  piezas: { x_cesta: { mat: 'trapo', lim: [16], radio: 0.8, alto: 0.5 }, x_fajina: { mat: 'trapo', lim: [], radio: 1, alto: 0.1 }, x_bala: { mat: 'hierro', lim: [], radio: 0.2, sombra: false }, x_ojival: { mat: 'hierro', lim: [], radio: 0.4, sombra: false }, x_barril: { mat: 'madera', lim: [], radio: 0.7, alto: 0.4 }, x_cajon: { mat: 'madera', lim: [], radio: 0.6 }, x_saco: { mat: 'trapo', lim: [], radio: 0.5 }, x_mata: { mat: 'hoja', lim: [], radio: 0.9, sombra: false }, x_roca: { mat: 'canto', lim: [], radio: 0.9 }, ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => ['x_cas' + i, { mat: 'canto', lim: [16], radio: 1, sombra: true }])) }, capa: { texto: 'Quitar la fachada', quita: true },
  limites: { x: [X0 - 40, X1 + 40], y: [BASE + 1.5, 90], z: [SITIO.z0 - 34, Z1 + 60], borde: [X0, X1, SITIO.z0, Z1], lejos: 520, suelo: 0.6 }, radio: 112, silueta: [...contorno.flatMap(([x, z]) => [[x, BASE - 5, z], [x, x < 0 ? 40 : 38, z]]), ...contornoB.flatMap(([x, z]) => [[x, BASE - 5, z], [x, 14, z]])], centro: [0, 4, -8],
  extra: { ancla: (n) => { const v = Object.values(vistas).find((q) => q.ancla === n); return [dato[n][0] - v.t[0], dato[n][2] - v.t[2], dato[n][1] - v.t[1]]; } },
}); };
