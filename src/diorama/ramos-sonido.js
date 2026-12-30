// Sonidos del Domingo de Ramos, todos sintetizados. La marcha se ha compuesto para esta maqueta: alegre, a cien pasos por minuto. No es ninguna de las que se tocan en la procesión.
import { pista, nivela, sopla, golpea, murmullo, azar } from './sonido.js';
import { andar } from './encuentro-sonido.js';
import { brisa } from './teatro-sonido.js';
import { PASO_T, COMPAS_T, CICLO, EJE, marcha as anda } from './ramos-datos.js';
const { max, min, sin, PI } = Math, hz = (m) => 440 * 2 ** ((m - 69) / 12), u = COMPAS_T / 8, X = 0; // u: una corchea
// [nota, corcheas]; 0 es silencio. Frases de ocho compases en fa mayor, con trío en si bemol
const A1 = [[72, 2], [77, 2], [81, 3], [79, 1], [77, 2], [81, 2], [84, 4], [82, 3], [81, 1], [79, 2], [82, 2], [81, 6], [X, 2]];
export const FRASES = {
  A: [...A1, [79, 2], [76, 2], [79, 3], [81, 1], [82, 2], [79, 2], [76, 4], [77, 2], [74, 2], [79, 2], [76, 2], [77, 6], [X, 2]],
  C: [...A1, [81, 2], [84, 2], [86, 3], [84, 1], [82, 2], [81, 2], [79, 4], [81, 2], [79, 2], [76, 2], [79, 2], [77, 6], [X, 2]],
  B: [[74, 1], [76, 1], [77, 2], [81, 4], [79, 1], [77, 1], [76, 2], [73, 4], [74, 2], [77, 2], [82, 3], [81, 1], [81, 6], [X, 2], [82, 1], [81, 1], [79, 2], [82, 4], [81, 1], [79, 1], [77, 2], [81, 4], [79, 2], [77, 2], [76, 2], [74, 2], [72, 6], [X, 2]],
  T: [[74, 4], [77, 3], [75, 1], [74, 2], [72, 2], [70, 4], [72, 3], [74, 1], [75, 2], [79, 2], [77, 6], [X, 2], [79, 3], [77, 1], [75, 2], [74, 2], [77, 2], [74, 2], [70, 4], [72, 2], [75, 2], [74, 2], [72, 2], [70, 6], [X, 2]],
};
const F = [41, 57, 60, 65], G = [43, 58, 62, 67], C7 = [36, 55, 58, 64], D = [38, 57, 62, 65], A7 = [45, 57, 61, 64], BB = [46, 58, 62, 65], EB = [39, 55, 58, 63], CM = [36, 55, 60, 63], F7 = [41, 57, 60, 63];
const ACORDES = { A: [F, F, G, F, C7, C7, C7, F], C: [F, F, G, F, F, BB, C7, F], B: [D, A7, BB, A7, G, D, C7, C7], T: [BB, BB, CM, F7, EB, BB, F7, BB] };
export const FORMA = ['A', 'C', 'B', 'C', 'T', 'C'], compases = (l) => l.reduce((s, [, d]) => s + d, 0) / 8;
export function marcha() {
  const p = pista(CICLO, 22050), rnd = azar(1944), CLA = [1, 0.12, 0.6, 0.1, 0.34, 0.06, 0.16], METAL = [1, 0.74, 0.52, 0.32, 0.18, 0.1], k = (t) => min(1, 0.35 + t / 5, max(0.12, (CICLO - t) / 4));
  const nota = (t, m, d, v, de, tono, a = 0.035) => sopla(p, max(0, t + 0.014 * rnd()), max(0.1, d * u * 0.86), hz(m) * de, { tono, vol: v * k(t), ataque: a, cae: 0.1, vibra: 0.003, hz: 5.3, aire: 0.03, desde: 0.994, rnd });
  const caja = (t, v) => { for (let r = 0; r < 2; r++) golpea(p, t + r * 0.015, 176 + 14 * rnd(), { vol: v * k(t), dura: 0.09, baja: 0.3, piel: 1.5, rnd }); };
  FORMA.forEach((f, n) => { let t = n * 8 * COMPAS_T; const suave = f === 'T';
    for (const [m, d] of FRASES[f]) { if (m) { if (!suave) for (const de of [1, 1.004]) nota(t, m, d, 0.034, de, METAL); nota(t, m, d, suave ? 0.055 : 0.034, 1.002, CLA); nota(t, m - 12, d, suave ? 0.022 : 0.036, 0.998, [1, 0.7, 0.45, 0.24], 0.05); } t += d * u; }
    ACORDES[f].forEach((a, i) => { const q = (n * 8 + i) * COMPAS_T; for (const [j, m] of [[0, a[0]], [4, a[0] > 41 ? a[0] - 5 : a[0] + 7]]) nota(q + j * u, m, 2.4, 0.085, 1, [1, 0.6, 0.32, 0.14], 0.04); for (const m of a.slice(1)) for (const j of [2, 6]) nota(q + j * u, m, 1.5, 0.024, 1, [1, 0.5, 0.26, 0.1], 0.04); for (let j = 0; j < 4; j++) golpea(p, q + 2 * j * u, 58, { vol: (j % 2 ? 0.14 : 0.32) * k(q), dura: 0.4, baja: 0.7, piel: 0.25, rnd }); for (const j of suave ? [0, 2, 4, 6] : [0, 1, 1.5, 2, 3, 4, 5, 5.5, 6, 6.5, 7]) caja(q + j * u, j % 2 ? 0.03 : 0.055); }); });
  return nivela(p, 0.042);
}
// Rumor de ruedas bajo el faldón
export function ruedas() { const p = pista(9.6, 22050), rnd = azar(1972), n = p.datos.length, w = (2 * PI) / n; let a = 0, b = 0; for (let i = 0; i < n; i++) { a += 0.02 * (rnd() - 0.5 - a); b += 0.004 * (a - b); p.datos[i] = (a - b) * (0.75 + 0.25 * sin(w * i * 11)) * min(1, i / 900, (n - 1 - i) / 900); } return nivela(p, 0.03); }
export const sonidos = (dato = {}) => { const m = () => anda(dato.t ?? 21), quieta = (v) => () => 1 - (1 - v) * m(), sitio = (dato.voz ||= [0, 1, 3]), trono = () => { if (dato.trono) { sitio[0] = dato.trono[0]; sitio[2] = dato.trono[1]; } return m(); }; return [
  { id: 'marcha', crea: marcha, pos: [19, 2, EJE], cerca: 30, vol: 0.56, eco: 0.3, compas: true },
  { id: 'ruedas', crea: ruedas, pos: sitio, cerca: 6, vol: 0.4, nivel: trono },
  { id: 'niños', crea: () => murmullo(12, { voces: 8, semilla: 1952 }), pos: [10, 1.1, EJE], cerca: 12, vol: 0.34, nivel: quieta(0.6) },
  { id: 'pasos', crea: andar(1953, PASO_T), pos: [10, 0.3, EJE], cerca: 11, vol: 0.5, compas: true, nivel: m },
  { id: 'público', crea: () => murmullo(14, { voces: 11, semilla: 1954 }), pos: [5, 1.6, 10.4], cerca: 24, vol: 0.32, eco: 0.15 },
  { id: 'iglesia', crea: () => murmullo(11, { voces: 5, semilla: 1955 }), pos: [0, 1.6, -7], cerca: 11, vol: 0.24, eco: 0.6 },
  { id: 'tarde', crea: brisa, pos: [0, 13, 6], cerca: 60, vol: 0.2 },
]; };
