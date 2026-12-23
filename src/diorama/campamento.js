// El campamento de Carthagineses y Romanos, la última noche de las fiestas de 2026.
import { maqueta } from './foto-maqueta.js';
import { cieloNoche, Revelado } from './foto.js';
import { materiales, preparar, terreno, campamento, escena } from './campamento-obra.js';
import { construir } from './campamento-escena.js';
import { sonidos } from './campamento-sonido.js';
import { ficha } from './campamento-ficha.js';
import { vistas, luz as noche, contorno, macizo, focosDe, ruta } from './campamento-datos.js';
export const luz = { ...noche, foto: { cielo: cieloNoche, acabado: Revelado, reflejo: [0, 4, 37], entorno: 1 } };
export const recursos = ['fiesta', 'verano', 'teatro'].map((n) => `./assets/dioramas/${n}.bin.gz`);
const inicio = (s) => [ruta(s)[0][0], 1.4, 0];
export const crear = (op) => { const dato = { tropa: inicio(-1), legion: inicio(1) }; return maqueta(op, {
  semilla: 1990, recursos, sirve: (k) => /^[fwx]_/.test(k) || k === 'capitel' || k === 'roleo', levanta: 'Montando el campamento…', focos: (n) => focosDe[n], materiales, brillo: {}, fases: [preparar, terreno, campamento, escena], construir, sonidos, dato, vistas, ficha, macizo,
  piezas: { x_silla: { mat: 'plastico', lim: [9], radio: 0.7, alto: 0.4 }, x_mesa: { mat: 'plastico', lim: [9], radio: 0.7, alto: 0.4 }, x_elefante: { mat: 'libre', lim: [16], radio: 2.4, alto: 1.7 }, x_toro: { mat: 'libre', lim: [14], radio: 1.6, alto: 0.8 }, x_hipocampo: { mat: 'libre', lim: [12], radio: 1.2, alto: 0.9 }, capitel: { mat: 'piedraC', lim: [8, 22] }, roleo: { mat: 'marmolG', lim: [8, 22] } },
  capa: { texto: 'Quitar las carpas', quita: true }, limites: { x: [-47, 47], y: [0, 26], z: [-44, 48], borde: [-49, 49, -46, 50], lejos: 210 }, radio: 72, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, 12, z]]), centro: [0, 2, 2],
  extra: { ancla: (n) => [dato[n][0] - vistas[n].t[0], dato[n][2] - vistas[n].t[2]] },
}); };
