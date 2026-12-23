// El Castillo de Olite: el transporte que nadie avisó y el rescate de sus náufragos. Cartagena, 7 de marzo de 1939.
import * as T from '../../vendor/three.module.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, preparar, terreno, isla, muelle, bateria, barcos } from './olite-obra.js';
import { construir } from './olite-escena.js';
import { sonidos } from './olite-sonido.js';
import { ficha } from './olite-ficha.js';
import { vistas, luz as dia, contorno, contornoB, macizo, focosDe, SOL, SALPICA, BATERIA, FONDO } from './olite-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.055, 0.13, 0.33], medio: [0.13, 0.25, 0.5], bajo: [0.42, 0.52, 0.64], fuego: [0.9, 0.8, 0.62], hacia: SOL, abre: 9, nube: [0.72, 0.74, 0.78], cuanta: 0.5, suelo: [0.12, 0.17, 0.2], disco: 6 }), acabado: Revelado, reflejo: [-10, 12, 46], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['guerra'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => { const dato = { paca: [-51, 1, 5], llegada: true }, U = { uBuque: { value: new T.Vector4() }, uGolpe: { value: new T.Vector3(0, 0, -1) }, uMancha: { value: 0 }, uTapa: { value: 0 } }, rumboPieza = Math.atan2(SALPICA[0] - BATERIA.x, SALPICA[1] - BATERIA.z); return maqueta(op, {
  semilla: 1939, recursos, levanta: 'Botando el barco…', focos: (n) => focosDe[n], materiales: (uT) => materiales(uT, U), brillo: {}, fases: [(A) => { A.rumboPieza = rumboPieza; }, preparar, terreno, isla, muelle, bateria, barcos], construir: (X) => construir({ ...X, U }), sonidos, dato, vistas, ficha, macizo,
  piezas: { x_roca: { mat: 'libre', lim: [], radio: 0.8, alto: 0.2 }, x_caja: { mat: 'libre', lim: [14], radio: 0.6, alto: 0.2 }, x_mata: { mat: 'trapo', lim: [], radio: 0.9, alto: 0.3 } }, capa: { texto: 'Ver el rescate', quita: true },
  limites: { x: [-150, 116], y: [FONDO + 1.5, 90], z: [-64, 64], borde: [-112, 112, -60, 60], lejos: 620 }, radio: 168, silueta: [...contorno.flatMap(([x, z]) => [[x, -33, z], [x, x > 0 ? 50 : 24, z]]), ...contornoB.flatMap(([x, z]) => [[x, -33, z], [x, 18, z]])], centro: [-14, 0, -2],
  extra: { ancla: (n) => { const v = Object.values(vistas).find((q) => q.ancla === n); return [dato[n][0] - v.t[0], dato[n][2] - v.t[2]]; } },
}); };
