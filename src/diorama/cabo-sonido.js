// Sonidos de Cabo de Palos, sintetizados: mar, gaviotas, viento, voces de la explanada, motor de la barca y, bajo el agua, la respiración de los buzos y el rumor del fondo.
import { pista, nivela, ruido, murmullo, azar } from './sonido.js';
import { mar, gaviotas } from './palacio-sonido.js';
import { brisa } from './teatro-sonido.js';
import { motorBarca } from './olite-sonido.js';
import { FARO, PESCA, BARCO, BUZOS } from './cabo-datos.js';
const { sin, exp, PI, floor, min } = Math, TAU = 2 * PI;
// Regulador: aire que entra con siseo y burbujas que salen, en respiraciones largas
export function regulador() {
  const p = pista(14, 22050), { sr, datos: d } = p, r = azar(811), pon = (t0, dur, fn) => { const o = floor(t0 * sr), n = floor(dur * sr); for (let i = 0; i < n; i++) d[(o + i) % d.length] += fn(i / n, i / sr); };
  for (let k = 0; k < 2; k++) { let a = 0, b = 0; pon(k * 7 + 0.2, 2, (u) => { const x = r() * 2 - 1; a += 0.35 * (x - a); b += 0.08 * (a - b); return 0.5 * (a - b) * sin(PI * u) ** 0.7; }); for (let j = 0; j < 46; j++) { const f = 190 + 520 * r() ** 2, v = 0.10 + 0.16 * r(); pon(k * 7 + 2.9 + 2.6 * r() ** 1.3, 0.05 + 0.08 * r(), (u, t) => v * sin(TAU * f * t * (1 + 0.7 * u)) * exp(-4 * u) * min(1, u * 12)); } }
  return nivela(p, 0.05);
}
export function hondura() { const p = pista(16, 22050); ruido(p, { grave: 30, agudo: 170, vol: 0.8, onda: (u) => 0.7 + 0.3 * sin(TAU * 2 * u), rnd: azar(821) }); return nivela(p, 0.045); }
export function visita() { return nivela(murmullo(11, { voces: 7, semilla: 823 }), 0.045); }
export const sonidos = (dato = { bajo: 0 }) => { const arriba = () => 1 - 0.88 * dato.bajo, abajo = () => dato.bajo, [, x, y, z] = BUZOS[0]; return [
  { id: 'mar', crea: mar, pos: [-20, 0, 10], cerca: 46, vol: 0.6, nivel: arriba }, { id: 'gaviotas', crea: gaviotas, pos: [FARO.x + 8, FARO.y + 24, FARO.z + 6], cerca: 44, vol: 0.35, nivel: arriba }, { id: 'viento', crea: brisa, pos: [FARO.x, FARO.y + 30, FARO.z], cerca: 70, vol: 0.28, nivel: arriba },
  { id: 'visita', crea: visita, pos: [FARO.x + 6, FARO.y + 1.6, FARO.z + 14], cerca: 11, vol: 0.4, nivel: arriba }, { id: 'barca', crea: motorBarca, pos: [PESCA[0], 0.8, PESCA[1]], cerca: 11, vol: 0.4, nivel: arriba }, { id: 'buceo', crea: visita, pos: [BARCO[0], 1.6, BARCO[1]], cerca: 8, vol: 0.3, nivel: arriba },
  { id: 'regulador', crea: regulador, pos: [x, y, z], cerca: 16, vol: 0.6, nivel: abajo }, { id: 'hondura', crea: hondura, pos: [30, -14, 6], cerca: 90, vol: 0.5, nivel: abajo },
]; };
