// Sonidos de la casa, sintetizados: la cítara del comedor, el telar, la lumbre, el patio y las dos calles.
import { pista, nivela, pulsa, golpea, ruido, murmullo, azar } from './sonido.js';
import { agua as chorro, hilo } from './agua-sonido.js';
const { sin, max, PI } = Math;
export const TELAR = 3.2, PULSO = 0.46, COPLA = PULSO * 64;
// Melodía inventada, en modo menor, con bordón
export function citara() { const p = pista(COPLA), r = azar(1409), la = 220, g = [0, 2, 3, 5, 7, 8, 10, 12], n = [[0, 4], [1.5, 3], [2, 2], [4, 0], [6, 2], [7, 3], [8, 4], [10, 7], [11, 6], [12, 4], [16, 5], [17.5, 4], [18, 3], [20, 2], [22, 1], [23, 2], [24, 0], [28, 2], [30, 3], [32, 4], [33.5, 5], [34, 4], [36, 7], [38, 6], [39, 5], [40, 4], [42, 3], [43, 2], [44, 3], [48, 2], [50, 1], [51, 0], [52, 2], [54, 1], [56, 0]]; for (const [t, i] of n) { pulsa(p, t * PULSO + 0.02 + 0.012 * r(), la * 2 ** (g[i] / 12), { vol: 0.6 + 0.15 * r(), dura: 1.5, brillo: 0.5, rnd: r }); } for (let t = 0; t < 60; t += 4) for (const [d, f] of [[0, 110], [2, 164.8]]) pulsa(p, (t + d) * PULSO + 0.02, f, { vol: 0.3, dura: 1.7, brillo: 0.3, rnd: r }); return nivela(p, 0.08); }
export function telar() { const p = pista(TELAR * 5), r = azar(1411); for (let i = 0; i < 5; i++) { const t = i * TELAR + 0.05; for (const d of [0, 0.34, 0.66]) golpea(p, t + 1.5 + d, 210 + 50 * r(), { vol: 0.5, dura: 0.08, baja: 0.6, piel: 0.8, rnd: r }); for (let k = 0; k < 7; k++) golpea(p, t + 0.2 + 0.09 * k + 0.05 * r(), 900 + 700 * r(), { vol: 0.12, dura: 0.05, baja: 0.8, piel: 0.3, rnd: r }); } return nivela(p, 0.035); }
export function lumbre() { const p = pista(11), r = azar(1423); ruido(p, { grave: 90, agudo: 700, vol: 0.5, onda: (u) => 0.6 + 0.25 * sin(u * 6 * PI) + 0.15 * sin(u * 22 * PI), rnd: r }); nivela(p, 0.03); for (let i = 0; i < 46; i++) golpea(p, 0.1 + r() * 10.6, 900 + 1900 * r(), { vol: 0.06 + 0.16 * r() ** 3, dura: 0.02, baja: 0.7, piel: 1.2, rnd: r }); return nivela(p, 0.035); }
export const guiso = () => chorro({ semilla: 141, segundos: 9, densidad: 90, r0: 1.4, r1: 5, fino: 1.3, golpes: 0, espuma: 0.1, rms: 0.035 });
export function gorriones() { const p = pista(15), r = azar(1427); for (let i = 0; i < 17; i++) { const t = 0.3 + r() * 13.6, n = 1 + ((r() * 4) | 0); for (let q = 0; q < n; q++) { const o = Math.floor((t + q * 0.11) * p.sr), L = Math.floor(0.06 * p.sr), f = 2900 + 900 * r(); let a = 0; for (let k = 0; k < L; k++) { const u = k / L; a += (2 * PI * f * (1 + 0.22 * sin(u * PI))) / p.sr; if (o + k < p.datos.length) p.datos[o + k] += 0.3 * sin(a) * sin(u * PI) ** 2; } } } return nivela(p, 0.02); }
export function pasos() { const p = pista(12), r = azar(1429); for (let i = 0; i < 18; i++) { golpea(p, i * 0.66 + 0.03 + 0.04 * r(), 130 + 60 * r(), { vol: 0.4 + 0.2 * r(), dura: 0.05, baja: 0.6, piel: 1, rnd: r }); } return nivela(p, 0.025); }
export const charla = () => nivela(murmullo(10, { voces: 5, semilla: 1433 }), 0.045), espera = () => nivela(murmullo(9, { voces: 3, semilla: 1439 }), 0.035), calle = () => nivela(murmullo(13, { voces: 14, semilla: 1447 }), 0.045);
export const sonidos = () => [
  { id: 'cítara', crea: citara, pos: [5.6, 1.1, -6.75], cerca: 6, vol: 0.7, eco: 0.25 },
  { id: 'comensales', crea: charla, pos: [2.3, 1, -5.3], cerca: 5, vol: 0.5 },
  { id: 'clientes', crea: espera, pos: [3, 1.2, 0.8], cerca: 5, vol: 0.45 },
  { id: 'telar', crea: telar, pos: [0.45, 1.1, 6.9], cerca: 4, vol: 0.6 },
  { id: 'lumbre', crea: lumbre, pos: [-6.1, 0.9, -0.4], cerca: 3.4, vol: 0.55 },
  { id: 'guiso', crea: guiso, pos: [-5.8, 1, -0.5], cerca: 2.6, vol: 0.45 },
  { id: 'patio', crea: gorriones, pos: [-5.6, 3.4, 4.2], cerca: 8, vol: 0.4 },
  { id: 'calle', crea: calle, pos: [10.4, 1.3, -3], cerca: 8, vol: 0.45 },
  { id: 'pasos', crea: pasos, pos: [10, 0, 4], cerca: 6, vol: 0.4 },
  { id: 'cloaca', crea: hilo, pos: [10.45, -0.8, 11], cerca: 4, vol: 0.4 },
]; void max;
