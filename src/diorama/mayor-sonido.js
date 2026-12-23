// Sonidos de la Calle Mayor, todos sintetizados. El vals del piano y la tonada del organillo son piezas nuevas, compuestas para esta maqueta.
import { pista, nivela, sopla, pulsa, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { sillones, PIANO, organillo, CAJON, oficios, rutas } from './mayor-datos.js';
const { sin, PI, max } = Math, TAU = 2 * PI, hz = (m) => 440 * 2 ** ((m - 69) / 12);
export const TIEMPO = 0.42, VUELTA = TIEMPO * 96, GOLPE = 0.3, TONADA = GOLPE * 128, CEPILLO = 0.5, NAVAJA = 2.4, ESCOBA = 1.5; // segundos: tiempo del vals, pieza entera, corchea del organillo y gestos de los oficios
// Vals de 32 compases en sol: [compás, tiempo, nota MIDI, duración en tiempos]
const FRASE = [[[0, 74, 2], [2, 71, 1]], [[0, 79, 3]], [[0, 78, 1], [1, 76, 1], [2, 72, 1]], [[0, 74, 3]], [[0, 76, 2], [2, 72, 1]], [[0, 69, 1], [1, 72, 1], [2, 76, 1]], [[0, 74, 1.5], [1.5, 73, 0.5], [2, 74, 1]], [[0, 71, 3]]];
const GIRO = [[[0, 83, 2], [2, 81, 1]], [[0, 79, 1], [1, 76, 2]], [[0, 81, 2], [2, 79, 1]], [[0, 78, 1], [1, 74, 2]], [[0, 76, 1], [1, 78, 1], [2, 79, 1]], [[0, 81, 1], [1, 78, 2]], [[0, 74, 1], [1, 76, 1], [2, 78, 1]], [[0, 79, 3]]];
const G = [43, 59, 62], C = [48, 60, 64], D = [50, 60, 66], Am = [45, 60, 64], Em = [40, 59, 64], AC = [G, Em, D, G, C, Am, D, G], AC2 = [G, C, D, D, Em, D, D, G];
export function piano() {
  const p = pista(VUELTA), rnd = azar(311), toca = (t, m, d, v) => { pulsa(p, t, hz(m), { vol: v, dura: 0.5 + d * 0.8, brillo: 0.62, rnd }); golpea(p, t, 900, { vol: v * 0.05, dura: 0.03, baja: 0.3, piel: 1.5, rnd }); };
  for (let c = 0; c < 32; c++) { const s = c >> 3, k = c % 8, b = c * 3 * TIEMPO + 0.02, mel = s === 2 ? GIRO : FRASE, [bajo, ...voces] = (s === 2 ? AC2 : AC)[k]; for (const [q, m, d] of mel[k]) { toca(b + q * TIEMPO, m, d, 0.55); if (s === 3) toca(b + q * TIEMPO + 0.008, m - 12, d, 0.25); } toca(b, bajo, 1.4, 0.4); for (const q of [1, 2]) for (const m of voces) toca(b + q * TIEMPO, m, 0.3, 0.17); }
  return nivela(p, 0.07);
}
// Organillo: púas brillantes, notas repetidas y bajo a contratiempo; 128 corcheas en re
const PUAS = [74, 0, 78, 81, 79, 78, 76, 0, 73, 0, 76, 79, 78, 76, 74, 0, 71, 74, 78, 0, 76, 74, 71, 0, 69, 73, 76, 73, 74, 0, 0, 0], PUAS2 = [86, 0, 85, 83, 81, 0, 78, 0, 79, 81, 83, 79, 78, 0, 74, 0, 76, 0, 79, 83, 81, 79, 76, 0, 73, 76, 79, 76, 74, 0, 81, 0], BAJOS = [50, 57, 45, 50, 47, 52, 45, 50], BAJOS2 = [50, 50, 55, 50, 52, 52, 45, 50];
export function organo() { const p = pista(TONADA), rnd = azar(313); for (let i = 0; i < 128; i++) { const s = i >> 5, k = i % 32, m = (s === 2 ? PUAS2 : PUAS)[k], t = i * GOLPE + 0.02; if (m) { const n = (s === 2 ? PUAS2 : PUAS)[(k + 1) % 32] ? 1 : 2; for (let r = 0; r < n * 2; r++) pulsa(p, t + (r * GOLPE) / 2, hz(m), { vol: r ? 0.32 : 0.55, dura: 0.5, brillo: 0.85, rnd }); if (s % 2) pulsa(p, t, hz(m - 5 + (k % 3 ? 1 : 0) * 0) * 0.5, { vol: 0.12, dura: 0.4, brillo: 0.7, rnd }); } const b = (s === 2 ? BAJOS2 : BAJOS)[k >> 2]; if (k % 4 === 0) pulsa(p, t, hz(b), { vol: 0.5, dura: 0.7, brillo: 0.5, rnd }); if (k % 4 === 2) for (const q of [12, 19]) pulsa(p, t, hz(b + q), { vol: 0.2, dura: 0.35, brillo: 0.6, rnd }); } ruido(p, { grave: 900, agudo: 2600, vol: 0.012, onda: (u) => 0.5 + 0.5 * sin(u * 64 * TAU), rnd }); return nivela(p, 0.05); }
// Café: cucharillas, platos y la leche al calentarse
export function loza() { const p = pista(13), rnd = azar(317), v = murmullo(13, { voces: 11, semilla: 319, sr: 32000 }).datos; for (let i = 0; i < p.datos.length; i++) p.datos[i] = v[i] * 0.5; for (let s = 0.2; s < 12.6; s += 0.18 + 0.5 * rnd()) { const f = 2300 + 2600 * rnd(), n = rnd() < 0.3 ? 5 : 1; for (let q = 0; q < n && s + q * 0.13 < 12.7; q++) { golpea(p, s + q * 0.13, f, { vol: 0.07 + 0.05 * rnd(), dura: 0.14, baja: 0.02, piel: 0.3, rnd }); golpea(p, s + q * 0.13, f * 1.62, { vol: 0.04, dura: 0.08, baja: 0.02, piel: 0, rnd }); } } return nivela(p, 0.035); }
export function ruedas() { const p = pista(9), rnd = azar(323); ruido(p, { grave: 90, agudo: 620, vol: 0.8, onda: (u) => 0.7 + 0.3 * sin(TAU * 7 * u), rnd }); for (let i = 0; i < 28; i++) golpea(p, 0.05 + i * 0.32, 210 + 90 * rnd(), { vol: 0.12, dura: 0.06, baja: 0.3, piel: 1.2, rnd }); for (let i = 0; i < 6; i++) sopla(p, 0.4 + i * 1.4, 0.16, 760 + 90 * rnd(), { tono: [1, 0.4, 0.5], vol: 0.06, ataque: 0.04, cae: 0.07, aire: 0.2, desde: 0.86, rnd }); return nivela(p, 0.035); }
// Navaja en el asentador y pasadas sobre la espuma
export function navaja() { const p = pista(NAVAJA * 5), rnd = azar(331); for (let i = 0; i < 5; i++) for (const [s, d] of [[0.25, 0.5], [1.35, 0.5]]) for (let q = 0; q < d; q += 0.012) golpea(p, i * NAVAJA + s + q, 2600 + 2600 * rnd(), { vol: 0.22 * sin((PI * q) / d), dura: 0.018, baja: 0.2, piel: 2.4, rnd }); return nivela(p, 0.02); }
export function cepillo() { const p = pista(CEPILLO * 20), rnd = azar(337); ruido(p, { grave: 1100, agudo: 4600, vol: 0.8, onda: (u) => max(0, sin(u * 20 * TAU)) ** 1.3 + 0.5 * max(0, -sin(u * 20 * TAU)) ** 1.6, rnd }); for (const t of [4.2, 9.1]) for (const q of [0, 0.14]) golpea(p, t + q, 620, { vol: 0.4, dura: 0.06, baja: 0.3, piel: 1, rnd }); return nivela(p, 0.025); }
export function escoba() { const p = pista(ESCOBA * 8), rnd = azar(347); ruido(p, { grave: 1000, agudo: 4800, vol: 0.8, onda: (u) => max(0, sin(((u * 8) % 1) * TAU)) ** 1.6, rnd }); return nivela(p, 0.022); }
// Campanilla de la puerta de una tienda y caja registradora
export function campanilla() { const p = pista(16), rnd = azar(349); for (const [t, f] of [[0.6, 1980], [6.4, 2240], [11.3, 1980]]) for (let q = 0; q < 5; q++) for (const [k, v] of [[1, 0.5], [2.76, 0.2], [5.4, 0.08]]) golpea(p, t + q * 0.13 * (1 + 0.1 * q), f * k, { vol: v * (1 - q * 0.17), dura: 1.1 / k, baja: 0, piel: 0, rnd }); for (const t of [3.6, 9.2]) { for (let q = 0; q < 4; q++) golpea(p, t + q * 0.11, 340 + 60 * q, { vol: 0.3, dura: 0.06, baja: 0.3, piel: 1.4, rnd }); golpea(p, t + 0.56, 2650, { vol: 0.35, dura: 0.9, baja: 0, piel: 0, rnd }); } return nivela(p, 0.022); }
export function aro() { const p = pista(8), rnd = azar(353); for (let s = 0.02; s < 7.9; s += 0.09 + 0.02 * rnd()) golpea(p, s, 1500 + 500 * rnd(), { vol: 0.1 + 0.06 * rnd(), dura: 0.07, baja: 0.05, piel: 0.6, rnd }); for (let i = 0; i < 9; i++) golpea(p, 0.5 + i * 0.83, 880, { vol: 0.3, dura: 0.1, baja: 0.1, piel: 1.2, rnd }); return nivela(p, 0.02); }
export function palomas() { const p = pista(12), rnd = azar(359); for (let i = 0; i < 9; i++) { const b = 0.4 + i * 1.25 + 0.3 * rnd(), f = 300 + 60 * rnd(); for (const [q, d, k] of [[0, 0.16, 1], [0.2, 0.34, 1.12], [0.6, 0.2, 0.95]]) sopla(p, b + q, d, f * k, { tono: [1, 0.25, 0.08], vol: 0.4, ataque: 0.05, cae: 0.1, vibra: 0.03, hz: 22, aire: 0.12, desde: 0.92, rnd }); } return nivela(p, 0.025); }
const en = ([x, z, , y], h = 1) => [x, y + h, z];
export const sonidos = ({ carreton = [0, 0.6, 2.6], nina = [rutas.aro[0][0], 0.4, rutas.aro[0][1]] } = {}) => [
  { id: 'calle', crea: () => murmullo(14, { voces: 20, semilla: 307 }), pos: [0, 1.6, 3.6], cerca: 26, vol: 0.55, eco: 0.3 },
  { id: 'piano del café', crea: piano, pos: [PIANO[0], 1.1, PIANO[1]], cerca: 11, vol: 0.95, eco: 0.3, compas: true },
  { id: 'organillo', crea: organo, pos: [organillo[0], 1, 6.35], cerca: 10, vol: 0.9, eco: 0.3, compas: true },
  { id: 'loza del café', crea: loza, pos: [-25, 1, 12], cerca: 9, vol: 0.8, eco: 0.2 },
  { id: 'carretón', crea: ruedas, pos: carreton, cerca: 8, vol: 0.9 },
  { id: 'navaja', crea: navaja, pos: [sillones[0][0], 1.3, sillones[0][1]], cerca: 5, vol: 0.8, compas: true },
  { id: 'cepillo del limpiabotas', crea: cepillo, pos: [CAJON[0], 0.4, CAJON[1]], cerca: 6, vol: 0.9, compas: true },
  { id: 'escoba', crea: escoba, pos: en(oficios.barre, 0.2), cerca: 6, vol: 0.8, compas: true },
  { id: 'campanilla y caja', crea: campanilla, pos: [11, 1.4, 11.8], cerca: 9, vol: 0.8, eco: 0.25 },
  { id: 'aro', crea: aro, pos: nina, cerca: 7, vol: 0.7 },
  { id: 'palomas', crea: palomas, pos: [18, 14, 3], cerca: 14, vol: 0.7, eco: 0.2 },
  { id: 'viento', crea: brisa, pos: [0, 18, 0], cerca: 70, vol: 0.35 },
];
