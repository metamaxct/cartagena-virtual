// Sonidos del Domingo de Resurrección, todos sintetizados. La marcha está compuesta para esta maqueta: no es ninguna de las que toca la cofradía.
import { pista, nivela, sopla, golpea, murmullo, palmas, azar } from './sonido.js';
import { andar } from './encuentro-sonido.js';
import { brisa } from './teatro-sonido.js';
import { PASO_T, COMPAS_T, CICLO, EJE, iglesia, tronos } from './resucitado-datos.js';
const { max } = Math, hz = (m) => 440 * 2 ** ((m - 69) / 12), u = COMPAS_T / 8, X = 0; // u: una corchea
// [nota, corcheas]; 0 es silencio. Ocho compases de llamada, ocho de tema y ocho de final, en sol mayor
export const LLAMADA = [[67, 2], [71, 2], [74, 4], [76, 3], [74, 1], [72, 4], [71, 2], [74, 2], [79, 4], [78, 3], [76, 1], [74, 4], [76, 2], [78, 2], [79, 4], [81, 3], [79, 1], [76, 4], [78, 2], [81, 2], [74, 2], [78, 2], [79, 6], [X, 2]];
export const TEMA = [[83, 3], [81, 1], [79, 2], [74, 2], [79, 2], [81, 2], [83, 4], [84, 3], [83, 1], [81, 2], [76, 2], [81, 6], [74, 2], [83, 3], [84, 1], [86, 2], [83, 2], [79, 4], [83, 4], [81, 2], [85, 2], [88, 2], [85, 2], [86, 6], [74, 2]];
export const FINAL = [[86, 4], [83, 2], [79, 2], [81, 3], [78, 1], [75, 4], [79, 2], [83, 2], [88, 4], [88, 3], [86, 1], [84, 4], [83, 2], [86, 2], [79, 4], [81, 2], [83, 2], [84, 2], [78, 2], [76, 2], [79, 2], [84, 2], [81, 2], [79, 6], [X, 2]];
export const compases = (l) => l.reduce((s, [, d]) => s + d, 0) / 8;
const G = [43, 59, 62, 67], C = [36, 60, 64, 67], D7 = [38, 60, 62, 66], EM = [40, 59, 64, 67], AM = [45, 60, 64, 69], A7 = [45, 61, 64, 67], D = [38, 57, 62, 66], B7 = [47, 57, 63, 66], GD = [38, 59, 62, 67], ACORDES = [G, C, G, D7, EM, C, D7, G, G, G, AM, D7, G, EM, A7, D, G, B7, EM, C, GD, D7, C, G];
export function marcha() {
  const p = pista(CICLO, 22050), rnd = azar(801), nota = (t, m, d, v, de = 1, tono = [1, 0.8, 0.66, 0.46, 0.3, 0.18, 0.1], a = 0.025) => sopla(p, t + 0.012 * rnd(), max(0.1, d * u * 0.92), hz(m) * de, { tono, vol: v, ataque: a, cae: 0.09, vibra: 0.004, hz: 5.4, aire: 0.03, desde: 0.99, rnd }), CLA = [1, 0.12, 0.6, 0.1, 0.34, 0.06, 0.16];
  let t = 0; for (const [parte, l] of [[0, LLAMADA], [1, TEMA], [2, FINAL]]) for (const [m, d] of l) { if (m) { for (const de of [1, 1.004, 0.997]) nota(t, m, d, parte === 1 ? 0.022 : 0.046, de); nota(t, m, d, 0.036, 1.002, CLA, 0.04); nota(t, m - 12, d, 0.05, 1, [1, 0.7, 0.5, 0.3, 0.16], 0.04); if (parte) nota(t, m + 12, d, 0.012, 1, [1, 0.2, 0.05], 0.03); } t += d * u; }
  // Bajo en las partes, acordes a contratiempo; bombo, plato y caja a paso vivo
  ACORDES.forEach((a, i) => { const q = i * COMPAS_T; for (let k = 0; k < 4; k++) { nota(q + 2 * k * u, k % 2 ? (a[0] > 40 ? a[0] - 5 : a[0] + 7) : a[0], 1.5, 0.085, 1, [1, 0.62, 0.36, 0.16, 0.08], 0.03); for (const m of a.slice(1)) nota(q + (2 * k + 1) * u, m, 0.7, 0.024, 1, [1, 0.6, 0.36, 0.18], 0.02); golpea(p, q + 2 * k * u, 58, { vol: k % 2 ? 0.26 : 0.4, dura: 0.42, baja: 0.7, piel: 0.25, rnd }); if (!(k % 2)) golpea(p, q + 2 * k * u, 5200, { vol: 0.05, dura: 0.5, baja: 0.05, piel: 3, rnd }); } for (const k of [0, 2, 3, 4, 6, 6.5, 7]) for (let j = 0; j < 2; j++) golpea(p, q + k * u + j * 0.014, 210 + 16 * rnd(), { vol: k % 4 ? 0.06 : 0.09, dura: 0.1, baja: 0.3, piel: 1.7, rnd }); });
  return nivela(p, 0.055);
}
// Repique: tres campanas que se cruzan. Notas supuestas
export function repique() { const p = pista(CICLO / 2, 22050), rnd = azar(809); for (const [f, cada, a0] of [[392, 1.8, 0.1], [523, 1.2, 0.5], [659, 0.9, 0.25]]) for (let t = a0; t < CICLO / 2 - 0.1; t += cada) for (const [q, v, c] of [[0.5, 0.4, 3.4], [1, 1, 2.4], [1.19, 0.5, 1.8], [2, 0.5, 1.2], [2.67, 0.22, 0.8]]) sopla(p, t, 0.01, f * q, { tono: [1], vol: 0.1 * v * (0.8 + 0.2 * rnd()), ataque: 0.002, cae: c, vibra: 0 }); return nivela(p, 0.03); }
// Cohetes lejos, por encima de los tejados: silbido breve y estallido sordo
export function cohetes() { const p = pista(19, 22050), rnd = azar(811); for (const t of [1.2, 3.9, 4.6, 9.3, 12.8, 13.3, 13.9]) { sopla(p, t, 0.7, 900 + 300 * rnd(), { tono: [1, 0.2], vol: 0.012, ataque: 0.1, cae: 0.1, aire: 0.9, desde: 0.5, rnd }); golpea(p, t + 1.1, 70 + 20 * rnd(), { vol: 0.5, dura: 0.5, baja: 0.6, piel: 1.4, rnd }); golpea(p, t + 1.32, 60, { vol: 0.16, dura: 0.8, baja: 0.5, piel: 0.9, rnd }); } return nivela(p, 0.022); }
const V = tronos.amor.en(0), R = tronos.resucitado.en(0);
export const sonidos = ({ amor = [V[0], 1, V[1]], resucitado = [R[0], 1, R[1]] } = {}) => [
  { id: 'marcha', crea: marcha, pos: [-18, 1.5, EJE], cerca: 32, vol: 0.62, eco: 0.35, compas: true },
  { id: 'trono de la Virgen', crea: andar(821, PASO_T), pos: amor, cerca: 9, vol: 0.8, compas: true },
  { id: 'trono del Resucitado', crea: andar(823, PASO_T), pos: resucitado, cerca: 8, vol: 0.55, compas: true },
  { id: 'campanas', crea: repique, pos: [iglesia.torre.x, 14.8, iglesia.torre.z], cerca: 40, vol: 0.34, eco: 0.4, compas: true },
  { id: 'cohetes', crea: cohetes, pos: [30, 60, -50], cerca: 90, vol: 0.4, eco: 0.6 },
  { id: 'aplausos', crea: () => palmas(9, { gente: 150, semilla: 827, sr: 22050 }), pos: [2, 1.8, 10.6], cerca: 16, vol: 0.2, eco: 0.2 },
  { id: 'público', crea: () => murmullo(13, { voces: 12, semilla: 829 }), pos: [0, 1.6, 10.4], cerca: 24, vol: 0.3, eco: 0.2 },
  { id: 'aire', crea: brisa, pos: [4, 12, 6], cerca: 60, vol: 0.14 },
];
