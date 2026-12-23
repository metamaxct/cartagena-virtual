// La plaza del Risueño la noche del 25 de noviembre de 1936, durante el bombardeo de las cuatro horas.
import { maqueta } from './foto-maqueta.js';
import { cieloNoche, Revelado } from './foto.js';
import { materiales, preparar, terreno, casasEnPie, ruina, interiores, jardin, pie } from './bombardeo-obra.js';
import { construir } from './bombardeo-escena.js';
import { sonidos } from './bombardeo-sonido.js';
import { ficha } from './bombardeo-ficha.js';
import { vistas, luz as noche, contorno, macizo, focosDe, LUNA, SOTANO, camilla } from './bombardeo-datos.js';
export const luz = { ...noche, foto: { cielo: cieloNoche, acabado: Revelado, reflejo: [0, 5, 2], entorno: 1, sombra: true, haciaSol: LUNA } };
export const recursos = ['guerra'].map((n) => `./assets/dioramas/${n}.bin.gz`);
const cascote = { mat: 'libre', lim: [16], radio: 0.7, alto: 0.2 };
export const crear = (op) => { const dato = { camilla: [camilla.camino[0][0], 0, camilla.camino[0][1]] }; return maqueta(op, {
  semilla: 1936, recursos, levanta: 'Apagando las luces de la plaza…', focos: (n) => focosDe[n], materiales, brillo: {}, fases: [preparar, terreno, casasEnPie, ruina, interiores, jardin, pie], construir, sonidos, dato, vistas, ficha, macizo,
  piezas: { x_cas0: cascote, x_cas1: cascote, x_cas2: cascote, x_cas3: cascote, x_cas4: cascote, x_cas5: cascote }, capa: { texto: 'Quitar las casas de este lado', quita: true }, limites: { x: [-29, 29], y: [SOTANO.y + 0.3, 40], z: [-22.5, 20.5], borde: [-29, 29, -22.5, 20.5], lejos: 180 }, radio: 48, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, 13, z]]), centro: [0, 1, -1],
  extra: { ancla: (n) => [dato[n][0] - vistas[n].t[0], dato[n][2] - vistas[n].t[2]] },
}); };
