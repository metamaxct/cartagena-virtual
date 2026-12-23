// El Arsenal de Cartagena: diques secos, bombas, máquina de fuego y un navío en grada. Octubre de 1775.
import * as T from '../../vendor/three.module.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, moldes, terreno, losDiques, poza, navios, grada, talleres, galera } from './arsenal-obra.js';
import { construir } from './arsenal-escena.js';
import { sonidos } from './arsenal-sonido.js';
import { ficha } from './arsenal-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X0, X1, Z0, Z1 } from './arsenal-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.07, 0.16, 0.36], medio: [0.18, 0.31, 0.52], bajo: [0.52, 0.58, 0.63], fuego: [1.0, 0.86, 0.6], hacia: SOL, abre: 9, nube: [0.78, 0.77, 0.75], cuanta: 0.42, suelo: [0.2, 0.18, 0.14], disco: 6 }), acabado: Revelado, reflejo: [22, 9, -20], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['arsenal'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => { const dato = { lancha: [-40, 1, 15], achica: 0, llena: 0 }, U = { uBuque: { value: new T.Vector4(0, 0, 0, 0) }, uGolpe: { value: new T.Vector3(0, 0, -1) }, uMancha: { value: 0 }, uTapa: { value: 0 } }; return maqueta(op, {
  semilla: 1775, recursos, levanta: 'Levantando los diques…', focos: (n) => focosDe[n], materiales: (uT) => materiales(uT, U), brillo: {}, fases: [moldes, terreno, losDiques, poza, navios, grada, talleres, galera], construir: (X) => construir({ ...X, U }), sonidos, dato, vistas, ficha, macizo,
  piezas: { x_bomba: { mat: 'libre', lim: [12], radio: 1.6, alto: 0 }, x_tablon: { mat: 'madera', lim: [16], radio: 3.2 }, x_viga: { mat: 'madera', lim: [16], radio: 3.9 }, x_barril: { mat: 'madera', lim: [12], radio: 0.7, alto: 0.4 }, x_canon: { mat: 'hierro', lim: [18], radio: 1.6 }, x_virutas: { mat: 'libre', lim: [], radio: 1, sombra: false } }, capa: { texto: 'Quitar los tejados', quita: true },
  limites: { x: [X0 - 40, X1 + 34], y: [-7, 96], z: [Z0 - 30, Z1 + 40], borde: [X0, X1, Z0, Z1], lejos: 620 }, radio: 128, silueta: contorno.flatMap(([x, z]) => [[x, -15, z], [x, 20, z]]), centro: [22, 0, -36],
  extra: { ancla: (n) => { const v = Object.values(vistas).find((q) => q.ancla === n); return [dato[n][0] - v.t[0], dato[n][2] - v.t[2]]; } },
}); };
