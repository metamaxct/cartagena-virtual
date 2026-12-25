// Lo que llevan puesto las tallas hechas con Tripo y no viene en su modelo: potencias, corona con su ráfaga y corona de espinas. Cada pieza va en las coordenadas de su cabeza.
//   MODULO=./adornos-tallas.mjs node scripts/escultura/hacer-imagenes.mjs
import { taller, acaba, marco } from './imagenes.mjs';
import { espinas } from './imagenes-socorro.mjs';
import { corona, rafaga, potencias } from './imagenes-resucitado.mjs';
const pieza = (niveles, ...f) => () => { const T = taller(), C = marco([0, 0, 0], 0, 0, 0); for (const g of f) g(T, C); return acaba(T, niveles); };
export const trabajos = { a_espinas: pieza([20000, 7000, 1600, 500], (T) => espinas(T, [0, 0, 0], undefined, (a) => 0.0206 * Math.cos(2 * a) - 0.0157 * Math.cos(a))), a_potencias: pieza([16000, 5000, 1400, 500], potencias), a_corona: pieza([50000, 17000, 4000, 900], corona), a_rafaga: pieza([40000, 13000, 3000, 700], rafaga) };
