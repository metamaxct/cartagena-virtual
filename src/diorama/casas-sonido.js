// Sonidos de las casas con patio, todos sintetizados: telar, molino de mano, pozo, escoba, mazo de esparto, pisón, laúd, gallinas, niños, agua y calle.
import { pista, nivela, sopla, pulsa, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { fuego } from './foro-sonido.js';
import { pozos, oficios, tajo, alberca, amasijo, YS, YN } from './casas-datos.js';
export const TELAR = 3.2, MUELA = 1.6, SOGA = 13, MAZO = 1.3, PISON = 1.5, ESCOBA = 1.5, PULSO = 0.5, COPLA = PULSO * 48; // segundos de cada gesto; los usa también casas.js
const { sin, cos, PI, max } = Math;
// Telar: lizo que cruje, lanzadera que roza y dos golpes de peine
export function telar() { const p = pista(TELAR * 5), rnd = azar(211); for (let i = 0; i < 5; i++) { const t = i * TELAR + 0.02; golpea(p, t, 260 + 40 * rnd(), { vol: 0.35, dura: 0.07, baja: 0.7, piel: 0.7, rnd }); for (let s = 0.4; s < 1.0; s += 0.06) golpea(p, t + s, 1300 + 500 * rnd(), { vol: 0.07, dura: 0.03, baja: 0.8, piel: 2.2, rnd }); for (const s of [1.9, 2.35]) { golpea(p, t + s, 150 + 12 * rnd(), { vol: 0.9, dura: 0.1, baja: 0.6, piel: 0.9, rnd }); golpea(p, t + s + 0.004, 720, { vol: 0.25, dura: 0.05, baja: 0.6, piel: 1.4, rnd }); } } return nivela(p, 0.04); }
// Molino: roce de piedra que sube y baja con cada vuelta
export function molino() { const p = pista(MUELA * 8), rnd = azar(213); ruido(p, { grave: 260, agudo: 1500, vol: 0.7, onda: (u) => 0.45 + 0.4 * sin(u * 16 * PI) + 0.15 * sin(u * 48 * PI), rnd }); ruido(p, { grave: 60, agudo: 210, vol: 0.5, onda: (u) => 0.6 + 0.4 * cos(u * 16 * PI), rnd }); return nivela(p, 0.03); }
export function pozo() { const p = pista(SOGA), rnd = azar(217); for (let s = 0.4; s < 11.6; s += 0.42) { if (s > 4.6 && s < 6) continue; sopla(p, s, 0.15, 540 + 160 * rnd(), { tono: [1, 0.5, 0.7, 0.3], vol: 0.13, ataque: 0.04, cae: 0.06, vibra: 0.03, hz: 16, aire: 0.4, desde: 0.88, rnd }); } for (const [s, v] of [[4.9, 0.9], [5.2, 0.4]]) { golpea(p, s, 230, { vol: v, dura: 0.2, baja: 1.8, piel: 0.9, rnd }); golpea(p, s + 0.08, 450, { vol: v * 0.5, dura: 0.12, baja: 1.6, piel: 0.6, rnd }); } for (let s = 6.3; s < 11.6; s += 0.24 + 0.3 * rnd()) golpea(p, s, 1100 + 900 * rnd(), { vol: 0.14, dura: 0.05, baja: 1.5, piel: 0.1, rnd }); return nivela(p, 0.035); }
export function escoba() { const p = pista(ESCOBA * 8), rnd = azar(219); ruido(p, { grave: 1200, agudo: 5200, vol: 0.8, onda: (u) => { const m = (u * 8) % 1; return max(0, sin(m * 2 * PI)) ** 1.6; }, rnd }); return nivela(p, 0.022); }
export function mazo() { const p = pista(MAZO * 9), rnd = azar(223); for (let i = 0; i < 8; i++) { golpea(p, i * MAZO + 0.01, 180 + 20 * rnd(), { vol: 0.9, dura: 0.07, baja: 0.6, piel: 0.9, rnd }); golpea(p, i * MAZO + 0.012, 1400, { vol: 0.2, dura: 0.05, baja: 0.5, piel: 2, rnd }); } return nivela(p, 0.04); }
export function pison() { const p = pista(PISON * 8), rnd = azar(227); for (let i = 0; i < 7; i++) { golpea(p, i * PISON + 0.01, 78 + 12 * rnd(), { vol: 0.9, dura: 0.15, baja: 0.55, piel: 0.7, rnd }); golpea(p, i * PISON + 0.012, 320 + 60 * rnd(), { vol: 0.22, dura: 0.05, baja: 0.4, piel: 1.4, rnd }); } return nivela(p, 0.05); }
// Barro que se bate con la azada
export function barro() { const p = pista(9.6), rnd = azar(229); for (let i = 0; i < 4; i++) { const t = i * 2.4 + 0.9; golpea(p, t, 120 + 30 * rnd(), { vol: 0.8, dura: 0.14, baja: 0.8, piel: 1.3, rnd }); for (let q = 0; q < 6; q++) golpea(p, t + 0.12 + q * 0.09, 340 + 260 * rnd(), { vol: 0.2, dura: 0.07, baja: 1.6, piel: 0.9, rnd }); } return nivela(p, 0.03); }
// Laúd: pieza nueva y tranquila en modo de la, sin melodía conocida
export function laud() { const p = pista(COPLA), rnd = azar(233), la = 110, g = [0, 2, 3, 5, 7, 8, 10, 12], n = [[0, 4], [2, 5], [3, 4], [4, 3], [6, 2], [7, 1], [8, 2], [10, 0], [12, 2], [13, 3], [14, 4], [16, 7], [18, 6], [19, 5], [20, 4], [22, 5], [23, 4], [24, 3], [25, 2], [26, 3], [28, 4], [30, 2], [31, 1], [32, 0], [34, 3], [35, 4], [36, 5], [37, 4], [38, 3], [40, 2], [41, 1], [42, 2], [44, 0]]; for (const [b, k] of n) { const f = 2 * la * 2 ** (g[k] / 12), t = b * PULSO + 0.02 + 0.014 * rnd(); pulsa(p, t, f, { vol: 0.7, dura: 1.2, brillo: 0.36, rnd }); if (b % 8 === 0) pulsa(p, t, la, { vol: 0.6, dura: 2, brillo: 0.22, rnd }); if (b % 8 === 4) pulsa(p, t, la * 1.5, { vol: 0.35, dura: 1.5, brillo: 0.22, rnd }); } return nivela(p, 0.045); }
export function gallinas() { const p = pista(16), rnd = azar(239), coc = (t, f, v) => sopla(p, t, 0.07, f, { tono: [1, 0.8, 0.9, 0.5, 0.4, 0.2], vol: v, ataque: 0.012, cae: 0.05, vibra: 0.02, hz: 30, aire: 0.35, desde: 0.86, rnd }); for (let s = 0.3; s < 15; s += 0.5 + 0.9 * rnd()) coc(s, 420 + 110 * rnd(), 0.3 + 0.2 * rnd()); for (const b of [5.1, 12.2]) { for (let i = 0; i < 4; i++) coc(b + i * 0.2, 470, 0.45); sopla(p, b + 0.85, 0.34, 640, { tono: [1, 0.8, 0.9, 0.6, 0.4], vol: 0.5, ataque: 0.03, cae: 0.12, vibra: 0.02, hz: 26, aire: 0.4, desde: 0.75, rnd }); } return nivela(p, 0.03); }
// Niños: grititos y risas sin palabras
export function chiquillos() { const p = pista(14), rnd = azar(241); for (let i = 0; i < 15; i++) { const b = 0.3 + i * 0.87 + 0.3 * rnd(), f = 430 + 210 * rnd(), n = 1 + ((rnd() * 4) | 0); for (let q = 0; q < n && b + q * 0.16 < 13.4; q++) sopla(p, b + q * 0.16, 0.1, f * (1 - 0.05 * q), { tono: [1, 0.7, 0.45, 0.35, 0.2], vol: 0.4 - 0.05 * q, ataque: 0.02, cae: 0.07, vibra: 0.02, hz: 7, aire: 0.2, desde: 0.85 + 0.3 * rnd(), rnd }); } return nivela(p, 0.03); }
export function chorro() { const p = pista(11), rnd = azar(243); ruido(p, { grave: 700, agudo: 4200, vol: 0.3, onda: (u) => 0.8 + 0.2 * sin(u * 14 * PI), rnd }); for (let s = 0.05; s < 10.8; s += 0.05 + 0.1 * rnd()) golpea(p, s, 700 + 1100 * rnd(), { vol: 0.24, dura: 0.05, baja: 1.6, piel: 0.1, rnd }); return nivela(p, 0.025); }
const en = ([a, b, c], y) => [typeof a === 'string' ? b : a, y, typeof a === 'string' ? c : b];
export const sonidos = () => [
  { id: 'calle', crea: () => murmullo(12, { voces: 9, semilla: 81 }), pos: [0, 4.5, 6], cerca: 22, vol: 0.4, eco: 0.35 },
  { id: 'telar', crea: telar, pos: en(oficios.teje, YN + 1), cerca: 8, vol: 1, eco: 0.2, compas: true },
  { id: 'molino de mano', crea: molino, pos: en(oficios.muele, YS + 0.4), cerca: 6, vol: 0.9, eco: 0.2, compas: true },
  { id: 'hogar', crea: fuego, pos: [-14.5, YS + 0.6, 6.1], cerca: 4, vol: 0.7 },
  { id: 'pozo', crea: pozo, pos: en(pozos.pozo, YS + 1.2), cerca: 7, vol: 0.9, eco: 0.35, compas: true },
  { id: 'escoba', crea: escoba, pos: en(oficios.barre, YS), cerca: 6, vol: 0.9, compas: true },
  { id: 'mazo del esparto', crea: mazo, pos: en(oficios.maja, YS + 0.5), cerca: 8, vol: 0.9, compas: true },
  { id: 'pisón', crea: pison, pos: [tajo.x, tajo.y, 0.3], cerca: 9, vol: 1, eco: 0.15, compas: true },
  { id: 'barro', crea: barro, pos: en(amasijo, YN), cerca: 7, vol: 0.9, compas: true },
  { id: 'laúd', crea: laud, pos: en(oficios.laud, YS + 1), cerca: 8, vol: 0.9, eco: 0.35, compas: true },
  { id: 'agua', crea: chorro, pos: [(alberca.x0 + alberca.x1) / 2, YS, alberca.z0], cerca: 5, vol: 0.8, eco: 0.2 },
  { id: 'niños', crea: chiquillos, pos: [-8.6, YN + 1, -3.6], cerca: 8, vol: 0.8, eco: 0.3 },
  { id: 'gallinas', crea: gallinas, pos: [12.6, 3, 5], cerca: 8, vol: 0.8 },
  { id: 'viento', crea: brisa, pos: [0, 16, 0], cerca: 70, vol: 0.4 },
];
