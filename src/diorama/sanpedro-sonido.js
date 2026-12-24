// Sonidos del permiso a San Pedro, todos sintetizados. La marcha es «Mektub» (Mariano San Miguel, 1925; murió en 1935, dominio público):
// las notas de la introducción y del primer tema, tocadas por nuestro propio sintetizador con armonización y cierre nuestros. No sale de ninguna grabación.
import { pista, nivela, sopla, golpea, murmullo, azar } from './sonido.js';
import { andar } from './encuentro-sonido.js';
import { gaviotas } from './palacio-sonido.js';
import { orilla } from './agua-sonido.js';
import { brisa } from './teatro-sonido.js';
import { PASO_T, COMPAS_T, CICLO, MUELLE, tronos, casa, EJE, buque } from './sanpedro-datos.js';
const { max, min } = Math, hz = (m) => 440 * 2 ** ((m - 69) / 12), u = COMPAS_T / 8; // u: una corchea
const D5 = 74, C5 = 72, E5 = 76, A4 = 69, G4 = 67, E4 = 64, D4 = 62, F5 = 77, G5 = 79, A5 = 81, C6 = 84, D6 = 86, X = 0;
// [nota, corcheas]; 0 es silencio. Diez compases de introducción y catorce del tema
export const INTRO = [[X, 4], [A4, 1], [D5, 2], [C5, 1], [D5, 12], [A4, 1], [D5, 2], [C5, 1], [E5, 1], [D5, 11], [A4, 1], [D5, 2], [C5, 1], [D5, 1], [C5, 2], [D5, 1], [A4, 8], [A4, 1], [G4, 2], [A4, 1], [E4, 9], [A4, 2], [G4, 1], [A4, 12]];
export const TEMA = [[A5, 4], [G5, 4], [A5, 8], [A5, 4], [G5, 4], [A5, 8], [D6, 4], [C6, 3], [D6, 1], [A5, 4], [G5, 3], [A5, 1], [E5, 4], [D5, 3], [E5, 1], [A4, 8], [A5, 4], [G5, 4], [A5, 6], [D5, 2], [A4, 2], [A4, 2], [A4, 2], [G4, 2], [A4, 8], [A5, 4], [G5, 3], [A5, 1], [D5, 8]];
export const compases = (l) => l.reduce((s, [, d]) => s + d, 0) / 8;
// Acordes por medio compás del tema: [bajo, notas…]. Armonización nuestra
const DM = [38, 62, 65, 69], C7 = [40, 60, 64, 70], FA = [41, 60, 65, 69], GM = [43, 58, 62, 67], AS = [45, 57, 62, 64], LA = [45, 57, 61, 64], ACORDES = [DM, C7, DM, DM, DM, C7, DM, DM, DM, FA, FA, C7, GM, GM, AS, LA, DM, C7, DM, GM, DM, DM, AS, LA, DM, LA, DM, DM];
export function mektub() {
  const p = pista(CICLO, 22050), rnd = azar(701), nota = (t, m, d, v, de = 1, tono = [1, 0.7, 0.55, 0.36, 0.22, 0.12], a = 0.04) => sopla(p, t + 0.014 * rnd(), max(0.1, d * u * 0.96), hz(m) * de, { tono, vol: v, ataque: a, cae: 0.12, vibra: 0.004, hz: 5, aire: 0.04, desde: 0.99, rnd }), CLA = [1, 0.12, 0.6, 0.1, 0.34, 0.06, 0.16];
  let t = 0; for (const [m, d] of INTRO) { if (m) { for (const de of [1, 1.004, 0.997]) nota(t, m, d, 0.052, de); nota(t, m - 12, d, 0.075, 1, [1, 0.8, 0.6, 0.4, 0.26, 0.15]); nota(t, m - 24, d, 0.05, 1.002, [1, 0.6, 0.4, 0.2]); } t += d * u; }
  const t1 = t; for (const [m, d] of TEMA) { for (const de of [1, 1.003]) nota(t, m, d, 0.036, de, CLA, 0.05); nota(t, m - 12, d, 0.05, 0.998, CLA, 0.05); nota(t, m - 12, d, 0.026, 1.002, [1, 0.6, 0.42, 0.24], 0.06); t += d * u; }
  ACORDES.forEach((a, i) => { const q = t1 + i * 4 * u; a.forEach((m, j) => (j ? nota(q + (j - 1) * 0.004, m, 3.8, 0.019, 1, [1, 0.5, 0.3, 0.14], 0.07) : nota(q, m, 3, 0.085, 1, [1, 0.62, 0.36, 0.16, 0.08], 0.05))); });
  // Bombo en el primer tiempo y el tercero, plato apagado cada compás y caja muy suave en el tema
  const n = 24; for (let i = 0; i < n; i++) { const q = i * COMPAS_T, f = i < 10 ? 0.75 : 0.5; for (const [k, v] of [[0, 1], [0.5, 0.7]]) golpea(p, q + k * COMPAS_T, 54, { vol: 0.4 * v * f, dura: 0.6, baja: 0.75, piel: 0.22, rnd }); for (const k of i < 10 ? [0.25, 0.75, 0.875] : [0.25, 0.75]) for (let j = 0; j < 3; j++) golpea(p, q + k * COMPAS_T + j * 0.012, 200 + 14 * rnd(), { vol: 0.07 * f, dura: 0.12, baja: 0.3, piel: 1.6, rnd }); }
  return nivela(p, 0.05);
}
// Estachas que crujen y agua contra el casco
export function amarras() { const p = pista(14, 22050), rnd = azar(709); for (let i = 0; i < 7; i++) sopla(p, rnd() * 14, 0.35 + 0.3 * rnd(), 95 + 60 * rnd(), { tono: [1, 0.8, 0.7, 0.5, 0.3], vol: 0.07, ataque: 0.08, cae: 0.16, vibra: 0.06, hz: 17, aire: 0.35, desde: 0.86, rnd }); for (let i = 0; i < 9; i++) golpea(p, rnd() * 14, 70 + 40 * rnd(), { vol: 0.14, dura: 0.3, baja: 0.5, piel: 0.9, rnd }); return nivela(p, 0.03); }
const C = tronos.pedro.en(0);
export const sonidos = ({ pedro = [C[0], 1, C[1]] } = {}) => [
  { id: 'marcha', crea: mektub, pos: [13.4, 1.5, 9], cerca: 34, vol: 0.72, eco: 0.35, compas: true },
  { id: 'trono', crea: andar(719, PASO_T), pos: pedro, cerca: 8, vol: 0.7, compas: true },
  { id: 'residencia', crea: () => murmullo(11, { voces: 4, semilla: 727 }), pos: [casa.x + 1.4, 6, EJE], cerca: 8, vol: 0.16, eco: 0.2 },
  { id: 'público', crea: () => murmullo(13, { voces: 9, semilla: 733 }), pos: [1, 1.6, 11], cerca: 24, vol: 0.22, eco: 0.2 },
  { id: 'dársena', crea: orilla, pos: [MUELLE + 1, -1, 4], cerca: 14, vol: 0.4 },
  { id: 'amarras', crea: amarras, pos: [buque.x - 4, 1, -6], cerca: 9, vol: 0.4 },
  { id: 'gaviotas', crea: gaviotas, pos: [30, 14, -8], cerca: 40, vol: 0.22, eco: 0.3 },
  { id: 'anochecer', crea: brisa, pos: [4, 9, 6], cerca: 60, vol: 0.2 },
];
void min;
