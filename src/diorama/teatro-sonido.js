// Sonidos del Teatro. La música es una composición nueva: evoca aulós, cítara y pandero, no reconstruye una melodía antigua.
import { pista, nivela, sopla, pulsa, golpea, ruido, murmullo, palmas, azar } from './sonido.js';
// El pandero golpea cuando la mano del músico llega a la piel: sin(6,24 t) = 1.
export const GOLPE = (2 * Math.PI) / 6.24, PULSO = GOLPE / 2, COMPAS = GOLPE * 16;
const nota = (n) => 329.63 * 2 ** ([0, 1, 3, 5, 7, 8, 10][((n % 7) + 7) % 7] / 12 + Math.floor(n / 7)); // modo dórico griego desde mi
// [grado, pulsos]; 32 pulsos
const canto = [[4, 2], [5, 1], [4, 1], [3, 1.5], [2, 0.5], [3, 2], [4, 1], [5, 1], [7, 2], [6, 1], [5, 1], [4, 2], [7, 1.5], [8, 0.5], [7, 1], [6, 1], [5, 1], [4, 1], [3, 1], [2, 1], [3, 1], [2, 0.5], [1, 0.5], [2, 1], [1, 1], [0, 3], [null, 1]];
export function aulos() {
  const p = pista(COMPAS), rnd = azar(3); let t = GOLPE / 4;
  for (const [g, d] of canto) { if (g !== null) sopla(p, t, d * PULSO * 0.93, nota(g), { tono: [0.7, 0.55, 0.8, 0.4, 0.45, 0.22, 0.18, 0.1], vol: 0.5, vibra: 0.006, aire: 0.12, desde: 0.94, rnd }); t += d * PULSO; }
  for (let i = 0; i < 4; i++) sopla(p, GOLPE / 4 + i * 8 * PULSO, 7.7 * PULSO, nota([-7, -4, -7, -7][i]), { tono: [0.8, 0.5, 0.5, 0.25, 0.2], vol: 0.2, ataque: 0.12, vibra: 0.003, aire: 0.08, rnd }); // segundo tubo
  return nivela(p, 0.11);
}
export function citara() {
  const p = pista(COMPAS), rnd = azar(9), base = [-7, -3, 0, -3, -4, -2, 0, 2]; for (let i = 0; i < 32; i++) { const g = base[i % 8] + (i >= 16 && i < 24 ? 1 : 0); pulsa(p, GOLPE / 4 + i * PULSO, nota(g), { vol: i % 4 ? 0.55 : 0.8, rnd }); if (i % 4 === 0) pulsa(p, GOLPE / 4 + i * PULSO + 0.035, nota(g + 4), { vol: 0.5, rnd }); if (i % 8 === 7) pulsa(p, GOLPE / 4 + (i + 0.5) * PULSO, nota(g + 1), { vol: 0.4, rnd }); }
  return nivela(p, 0.1);
}
export function pandero() {
  const p = pista(COMPAS), rnd = azar(21); for (let i = 0; i < 16; i++) { const t = GOLPE / 4 + i * GOLPE; golpea(p, t, i % 4 ? 128 : 104, { vol: i % 4 ? 0.7 : 1, dura: 0.42, rnd }); if (i % 4 === 3) golpea(p, t + PULSO, 190, { vol: 0.35, dura: 0.16, piel: 0.8, rnd }); }
  return nivela(p, 0.08);
}
export function agua() {
  const p = pista(9, 32000), rnd = azar(31); ruido(p, { grave: 700, agudo: 4200, vol: 0.5, rnd });
  for (let i = 0; i < 210; i++) { const f = 420 + 1300 * rnd() ** 2; sopla(p, rnd() * 9, 0.03 + 0.05 * rnd(), f, { tono: [1], vol: 0.1 + 0.25 * rnd(), ataque: 0.004, cae: 0.05, vibra: 0, desde: 0.75 }); }
  return nivela(p, 0.07);
}
export function brisa() {
  const p = pista(16, 22050), rnd = azar(41); ruido(p, { grave: 90, agudo: 520, vol: 1, onda: (u) => 0.55 + 0.3 * Math.sin(u * 4 * Math.PI) + 0.15 * Math.sin(u * 10 * Math.PI + 1), rnd });
  nivela(p, 0.05); // palomas: arrullo grave de tres sílabas
  for (const t of [2.2, 7.1, 12.4]) for (const [o, d, f] of [[0, 0.22, 395], [0.3, 0.62, 440], [1.0, 0.36, 390]]) sopla(p, t + o, d, f + 12 * rnd(), { tono: [1, 0.12], vol: 0.09, ataque: 0.06, vibra: 0.03, hz: 17, rnd });
  return nivela(p, 0.06);
}
export const sonidos = (aplauso) => [
  { id: 'aulos', crea: aulos, pos: [-5.4, 3, -4.95], cerca: 30, vol: 0.6, eco: 0.5, compas: true },
  { id: 'citara', crea: citara, pos: [-6.75, 2.6, -5.4], cerca: 27, vol: 0.66, eco: 0.45, compas: true },
  { id: 'pandero', crea: pandero, pos: [-4.2, 2.9, -5.9], cerca: 31, vol: 0.7, eco: 0.5, compas: true },
  { id: 'murmullo', crea: () => murmullo(12), pos: [0, 8, 21], cerca: 50, vol: 0.4, eco: 0.35, nivel: () => 1 - 0.6 * aplauso() },
  { id: 'palmas', crea: () => palmas(7), pos: [0, 8, 20], cerca: 65, vol: 0.95, eco: 0.5, nivel: aplauso },
  { id: 'agua', crea: agua, pos: [0, 0.6, -33], cerca: 18, vol: 0.95 },
  { id: 'brisa', crea: brisa, pos: [0, 24, 6], cerca: 90, vol: 0.4 },
];
