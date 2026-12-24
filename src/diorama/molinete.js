// El Molinete de los cafés cantantes: la cuesta, un café tipo en sección, la taberna, los vecinos y los dos molinos. Una noche, hacia 1900.
import { maqueta } from './foto-maqueta.js';
import { cieloNoche, Revelado } from './foto.js';
import { materiales, terreno, lasCasas, molinos, cafe, taberna, calle, pie } from './molinete-obra.js';
import { construir } from './molinete-escena.js';
import { sonidos } from './molinete-sonido.js';
import { ficha } from './molinete-ficha.js';
import { vistas, luz as noche, contorno, macizo, focosDe, LUNA, X0, X1, Z0, Z1 } from './molinete-datos.js';
export const luz = { ...noche, foto: { cielo: cieloNoche, acabado: Revelado, reflejo: [0, 5, 2], entorno: 1, sombra: true, haciaSol: LUNA } };
export const recursos = ['molinete'].map((n) => `./assets/dioramas/${n}.bin.gz`);
export const crear = (op) => maqueta(op, {
  semilla: 1900, recursos, levanta: 'Encalando las casas de la cuesta…', focos: (n) => focosDe[n], materiales, brillo: {}, fases: [terreno, lasCasas, molinos, cafe, taberna, calle, pie], construir, sonidos, dato: {}, vistas, ficha, macizo,
  piezas: {}, capa: { texto: 'Quitar el tejado y la fachada', quita: true }, limites: { x: [X0 - 4, X1 + 4], y: [0.3, 40], z: [Z0 - 3, Z1 + 5], borde: [X0, X1, Z0, Z1], lejos: 160 }, radio: 44, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, z < 0 ? 17 : 8, z]]), centro: [0, 3.6, -1.5],
});
