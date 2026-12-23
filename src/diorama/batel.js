// El puerto y El Batel, un atardecer del verano de 2026, con concierto.
import * as T from '../../vendor/three.module.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, preparar, terreno, auditorio, sala, puerto } from './batel-obra.js';
import { construir } from './batel-escena.js';
import { sonidos } from './batel-sonido.js';
import { ficha } from './batel-ficha.js';
import { vistas, luz as tarde, contorno, macizo, focosDe, salas } from './batel-datos.js';
export const luz = { ...tarde, foto: { cielo: () => cieloAbierto(), acabado: Revelado, reflejo: [-10, 5, 12], entorno: 1, haciaSol: [-70, 16, 22] } };
export const recursos = ['concierto', 'verano'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => { const dato = { velero: [55, 1, 40], batel: [69, 0, 50] }, uBarca = { value: new T.Vector3(69, 50, 0) }, techada = { v: true }; return maqueta(op, {
  semilla: 2011, recursos, sirve: (k) => /^[pwx]_/.test(k), levanta: 'Levantando El Batel…', focos: (n) => focosDe[n], materiales: (uT) => materiales(uT, uBarca), brillo: {}, fases: [preparar, terreno, auditorio, sala, puerto], construir: (X) => construir({ ...X, uBarca, techada }), sonidos, dato, vistas, ficha, macizo,
  piezas: { x_silla: { mat: 'plastico', lim: [9], radio: 0.7, alto: 0.4 }, x_mesa: { mat: 'plastico', lim: [9], radio: 0.7, alto: 0.4 }, x_tumbona: { mat: 'plastico', lim: [], radio: 1 }, x_parasol: { mat: 'lonaB', lim: [], radio: 2, alto: 1.6 } },
  capa: { texto: 'Abrir El Batel', quita: true }, limites: { x: [-112, 112], y: [-4, 30], z: [-80, 104], borde: [-118, 118, -84, 108], lejos: 460 }, radio: 150, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, 17, z]]), centro: [0, 2, 12],
  extra: { salas: { concierto: { ...salas.concierto, abierta: false } }, ancla: (n) => { const v = Object.values(vistas).find((q) => q.ancla === n); return [dato[n][0] - v.t[0], dato[n][2] - v.t[2]]; } },
}); };
