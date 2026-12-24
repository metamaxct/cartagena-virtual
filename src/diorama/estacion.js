// La estación de ferrocarril de Cartagena recién terminada, con la fachada que se quita: una mañana hacia 1908.
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales, terreno, cuerpo, alas, fachada, interior, marquesinas, trenes, muebles, pie } from './estacion-obra.js';
import { construir } from './estacion-escena.js';
import { sonidos } from './estacion-sonido.js';
import { ficha } from './estacion-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, SOL, X0, X1, Z0, Z1 } from './estacion-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.09, 0.2, 0.42], medio: [0.26, 0.4, 0.58], bajo: [0.62, 0.65, 0.66], fuego: [1.0, 0.86, 0.64], hacia: SOL, abre: 9, nube: [0.86, 0.85, 0.82], cuanta: 0.35, suelo: [0.32, 0.28, 0.22], disco: 5, linea: 0.5 }), acabado: Revelado, reflejo: [0, 5, 6], entorno: 1, sombra: true, haciaSol: SOL } };
export const recursos = ['estacion', 'palacio-figuras', 'palacio-adornos'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => maqueta(op, {
  semilla: 1908, recursos, levanta: 'Tendiendo las vías…', focos: (n) => focosDe[n], materiales, brillo: {}, fases: [terreno, cuerpo, alas, fachada, interior, marquesinas, trenes, muebles, pie], construir, sonidos, dato: {}, vistas, ficha, macizo,
  piezas: {}, capa: { texto: 'Quitar la fachada', quita: true }, limites: { x: [X0 - 24, X1 + 24], y: [0.3, 80], z: [Z0 - 20, Z1 + 60], borde: [X0, X1, Z0, Z1], lejos: 460 }, radio: 58, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, z < 0 ? 9 : 5, z]]), centro: [0, 2, -20],
});
