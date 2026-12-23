// El Teatro Romano hoy, con el Museo de Rafael Moneo en sección, una mañana de visita.
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, preparar, terreno, teatro, iglesia, museo, palacio } from './museo-obra.js';
import { construir } from './museo-escena.js';
import { sonidos } from './museo-sonido.js';
import { ficha } from './museo-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, PLAZA, HONDO } from './museo-datos.js';
const SOL = [-52, 62, -34];
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.055, 0.13, 0.33], medio: [0.13, 0.25, 0.5], bajo: [0.42, 0.52, 0.64], fuego: [0.9, 0.8, 0.62], hacia: SOL, abre: 9, nube: [0.72, 0.74, 0.78], cuanta: 0.42, suelo: [0.25, 0.26, 0.28], disco: 6 }), acabado: Revelado, reflejo: [-10, 6, -12], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['teatro', 'visita', 'verano'].map((n) => `./assets/dioramas/${n}.bin.gz`);
const marmol = { mat: 'tallaMus', lim: [9, 32], radio: 0.9, alto: 0.6 };
export const crear = (op) => maqueta(op, {
  semilla: 1988, recursos, sirve: (k) => /^[vwx]_/.test(k) || ['capitel', 'e_togado', 'e_apolo', 'aguila', 'pavo', 'lechuza'].includes(k), levanta: 'Abriendo el museo…', focos: (n) => focosDe[n], materiales, brillo: {}, fases: [preparar, terreno, teatro, iglesia, museo, palacio], construir, sonidos, dato: {}, vistas, ficha, macizo,
  piezas: { capitel: marmol, e_togado: marmol, e_apolo: marmol, aguila: marmol, pavo: marmol, lechuza: marmol, x_cipres: { mat: 'hojaP', lim: [26, 70], radio: 3.6, alto: 3 }, x_mata: { mat: 'hojaP', lim: [22], radio: 0.8, sombra: false }, x_farol: { mat: 'plastico', lim: [], radio: 2.6, alto: 2 }, x_barrote: { mat: 'acero', lim: [], radio: 0.8, alto: 0.5, sombra: false }, x_silla: { mat: 'plastico', lim: [], radio: 0.7, alto: 0.4 } },
  lod: { alta: [8, 18, 36], media: [8, 18, 38], ligera: [8, 20, 46] }, capa: { texto: 'Abrir el museo', quita: true }, limites: { x: [-182, 58], y: [HONDO + 1.4, 62], z: [-46, 62], borde: [-178, 52, -38, 56], lejos: 520 }, radio: 170, silueta: contorno.flatMap(([x, z]) => [[x, PLAZA - 5, z], [x, z > 20 && x > -90 ? 26 : 4, z]]), centro: [-62, -2, 9],
});
