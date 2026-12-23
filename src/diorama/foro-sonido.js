// Sonidos del Foro. La melodía de la tibia es una composición nueva para una ceremonia lenta; no reconstruye música antigua.
import { pista, nivela, sopla, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { fuente } from './agua-sonido.js';
import { medidas as M } from './foro-datos.js';

export const PASO = Math.PI / (0.62 * 4.4); // medio ciclo de la zancada del asno: 0,62 m/s
export const COMPAS = 32;
const nota = (n) => 293.66 * 2 ** ([0, 2, 3, 5, 7, 8, 10][((n % 7) + 7) % 7] / 12 + Math.floor(n / 7));
// [grado, segundos]: frases largas con respiración entre ellas
const libacion = [[0, 2], [2, 1], [1, 1], [0, 1.5], [null, 0.5], [4, 2], [3, 1], [2, 1], [1, 1.6], [null, 0.4], [2, 1], [4, 1], [5, 1.5], [4, 0.5], [6, 1], [4, 1], [3, 1.6], [null, 0.4], [4, 1.5], [3, 0.5], [2, 1], [1, 1], [2, 1], [0, 3], [null, 5]];
export function tibia() {
  const p = pista(COMPAS), rnd = azar(13); let t = 0.2;
  for (const [g, d] of libacion) { if (g !== null) { sopla(p, t, d * 0.94, nota(g), { tono: [0.8, 0.5, 0.6, 0.3, 0.3, 0.15, 0.1], vol: 0.5, vibra: 0.007, aire: 0.14, desde: 0.95, rnd }); sopla(p, t, d * 0.94, nota(g > 2 ? 0 : -3), { tono: [0.8, 0.45, 0.35, 0.2], vol: 0.22, ataque: 0.1, vibra: 0.004, aire: 0.08, rnd }); } t += d; }
  return nivela(p, 0.1);
}
// Voz que pregona sin palabras: un canto de tres giros, con otra más lejana que contesta.
export function pregon() {
  const p = pista(17), rnd = azar(23), voz = [1, 0.75, 0.62, 0.5, 0.22, 0.14, 0.2, 0.12, 0.05];
  for (const [t0, f, v] of [[0.6, 196, 0.5], [6.4, 262, 0.24], [10.2, 175, 0.42]]) for (const [o, d, k] of [[0, 0.22, 1], [0.27, 0.2, 1.12], [0.52, 0.85, 1.34], [1.6, 0.2, 1.18], [1.85, 0.24, 1.12], [2.14, 0.95, 1]]) sopla(p, t0 + o, d, f * k, { tono: voz, vol: v, ataque: 0.035, cae: 0.12, vibra: 0.014, hz: 5.6, aire: 0.1, desde: 0.9, rnd });
  return nivela(p, 0.07);
}
export function fuego() {
  const p = pista(7), rnd = azar(33); ruido(p, { grave: 60, agudo: 420, vol: 0.9, onda: (u) => 0.75 + 0.25 * Math.sin(u * 6 * Math.PI), rnd }); nivela(p, 0.035);
  for (let i = 0; i < 46; i++) golpea(p, rnd() * 7, 900 + 2200 * rnd(), { vol: 0.06 + 0.3 * rnd() ** 3, dura: 0.025, baja: 0, piel: 1.6, rnd });
  return nivela(p, 0.05);
}
// Cuatro cascos por zancada, al compás de las patas del asno.
export function cascos() {
  const p = pista(PASO * 16), rnd = azar(43); for (let i = 0; i < 32; i++) { const t = i * PASO * 0.5 + 0.02; golpea(p, t, i % 2 ? 610 : 520, { vol: 0.75 + 0.25 * rnd(), dura: 0.07, baja: 0.3, piel: 0.9, rnd }); golpea(p, t + 0.014, 980, { vol: 0.25, dura: 0.035, baja: 0.1, piel: 0.7, rnd }); }
  return nivela(p, 0.05);
}
// El asno va cambiando de sitio: su posición la escribe la maqueta en cada cuadro.
export const sonidos = (asno = [-15, 0.5, 50]) => {
  const A = M.augusteum, C = M.curia;
  return [
    { id: 'gentío', crea: () => murmullo(12, { voces: 34, semilla: 17 }), pos: [0, 1.6, 54], cerca: 105, vol: 0.42, eco: 0.22 },
    { id: 'mercado', crea: () => murmullo(9, { voces: 11, semilla: 27 }), pos: [-4, 1.6, 75], cerca: 11, vol: 0.85, eco: 0.15 },
    { id: 'pregón', crea: pregon, pos: [-8.4, 1.6, 73], cerca: 15, vol: 0.62, eco: 0.35 },
    { id: 'tibia', crea: tibia, pos: [-2.2, 4.8, 7.3], cerca: 17, vol: 0.8, eco: 0.5, compas: true },
    { id: 'fuego', crea: fuego, pos: [0, 4.4, 8.6], cerca: 5.5, vol: 0.9 },
    { id: 'cascos', crea: cascos, pos: asno, cerca: 6, vol: 0.8, eco: 0.2, compas: true },
    { id: 'orador', crea: () => murmullo(13, { voces: 1, semilla: 3 }), pos: [30.1, C.y + 1.6, 7.3], cerca: 10, vol: 1.15, eco: 0.6 },
    { id: 'augustales', crea: () => murmullo(11, { voces: 3, semilla: 29 }), pos: [A.x, A.y + 1.6, 119.6], cerca: 8, vol: 0.9, eco: 0.75 },
    { id: 'ninfeo oeste', crea: fuente, pos: [A.x - 7.75, 0.8, 113], cerca: 8, vol: 0.9, eco: 0.25 },
    { id: 'ninfeo este', crea: fuente, pos: [A.x + 7.75, 0.8, 113], cerca: 8, vol: 0.9, eco: 0.25 },
    { id: 'brisa', crea: brisa, pos: [12, 24, 40], cerca: 260, vol: 0.45 },
  ];
};
