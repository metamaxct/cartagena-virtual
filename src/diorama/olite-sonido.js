// Sonidos del 7 de marzo, sintetizados: mar, máquina de vapor, un disparo lejano con su columna de agua, remos, motor de la barca y voces. La explosión no suena.
import { pista, nivela, golpea, ruido, murmullo, azar } from './sonido.js';
import { mar, gaviotas } from './palacio-sonido.js';
import { brisa } from './teatro-sonido.js';
import { CICLO, AVISO, SALPICA, BATERIA, BUQUE, FARO, MUELLE, BOTE, REMOS, REPISA } from './olite-datos.js';
const { sin, exp, min, max, PI, floor } = Math, TAU = 2 * PI;
// Máquina de triple expansión: tres golpes blandos por vuelta y el chapoteo de la hélice
export function maquina() { const p = pista(12, 22050), { sr, datos: d } = p, r = azar(701); ruido(p, { grave: 40, agudo: 210, vol: 0.7, onda: (u) => 0.5 + 0.5 * sin(TAU * 18 * u) ** 2, rnd: r }); nivela(p, 0.05); for (let k = 0; k < 54; k++) { const o = floor((k * 12 * sr) / 54), n = floor(0.16 * sr), f = [52, 61, 57][k % 3]; for (let i = 0; i < n; i++) { const u = i / n; d[(o + i) % d.length] += 0.16 * sin((TAU * f * i) / sr) * sin(PI * u) ** 0.6 * exp(-3 * u); } } return nivela(p, 0.055); }
// Disparo lejano (llega antes que la caída) y agua que sube y vuelve a caer
export function aviso() { const p = pista(CICLO, 22050), { sr, datos: d } = p, r = azar(709); golpea(p, AVISO - 1.4, 44, { vol: 0.7, dura: 1.1, baja: 1.2, piel: 0.4, rnd: r }); let a = 0, b = 0; const o = floor((AVISO - 0.05) * sr), n = floor(6.5 * sr); for (let i = 0; i < n; i++) { const t = i / sr, x = r() * 2 - 1, e = min(1, t / 0.03) * exp(-2.4 * t) + 0.8 * min(1, max(0, (t - 1.5) / 0.8)) * exp(-0.9 * max(0, t - 2.2)); a += 0.32 * (x - a); b += 0.05 * (x - b); d[o + i] += e * (0.5 * a + 1.4 * b * exp(-3 * t)) * (1 - i / n); } return nivela(p, 0.03); }
export function remos() { const p = pista(12.4, 22050), { sr, datos: d } = p, r = azar(719); for (let k = 0; k < 4; k++) for (const [q, v] of [[0.3, 1], [1.7, 0.5]]) { const o = floor((k * 3.1 + q) * sr), n = floor((q < 1 ? 0.9 : 0.4) * sr); let a = 0, b = 0; for (let i = 0; i < n; i++) { const u = i / n, x = r() * 2 - 1; a += (0.14 + 0.2 * u) * (x - a); b += 0.03 * (x - b); d[(o + i) % d.length] += v * (a - b) * sin(PI * u ** 0.6) ** 2; } } return nivela(p, 0.045); }
export function motorBarca() { const p = pista(8, 22050), { sr, datos: d } = p, r = azar(727); for (let k = 0; k < 40; k++) { const o = floor(((k + 0.06 * r()) * 8 * sr) / 40), n = floor(0.11 * sr); let a = 0; for (let i = 0; i < n; i++) { const u = i / n; a += 0.2 * (r() * 2 - 1 - a); d[(o + i) % d.length] += (0.8 * sin((TAU * 78 * i) / sr) + 0.9 * a) * exp(-5 * u) * min(1, i / 60); } } return nivela(p, 0.05); }
export function voces() { return nivela(murmullo(10, { voces: 9, semilla: 733 }), 0.05); }
export function tropa() { return nivela(murmullo(9, { voces: 14, semilla: 739 }), 0.05); }
export const sonidos = (dato = { llegada: true, paca: [0, 0, 0] }) => { const ida = () => (dato.llegada ? 1 : 0), vuelta = () => (dato.llegada ? 0 : 1); return [
  { id: 'mar', crea: mar, pos: [REPISA[0], 1, REPISA[1]], cerca: 34, vol: 0.55 },
  { id: 'máquina', crea: maquina, pos: [BUQUE.x + 2, 6, BUQUE.z], cerca: 34, vol: 0.6, nivel: ida },
  { id: 'tropa', crea: tropa, pos: [-48, 4, BUQUE.z], cerca: 18, vol: 0.4, nivel: ida },
  { id: 'aviso', crea: aviso, pos: [(SALPICA[0] + BATERIA.x) / 2, 6, 24], cerca: 60, vol: 0.7, eco: 0.5, compas: true, nivel: ida },
  { id: 'barca', crea: motorBarca, pos: dato.paca, cerca: 12, vol: 0.55, nivel: vuelta },
  { id: 'remos', crea: remos, pos: [(REMOS[0][0] + BOTE[0]) / 2, 0.4, BOTE[1]], cerca: 12, vol: 0.6, nivel: vuelta },
  { id: 'muelle', crea: voces, pos: [-84, MUELLE.y + 1.5, -46], cerca: 13, vol: 0.45, nivel: vuelta },
  { id: 'gaviotas', crea: gaviotas, pos: [FARO.x, FARO.y - 8, FARO.z], cerca: 40, vol: 0.3 },
  { id: 'viento', crea: brisa, pos: [FARO.x, FARO.y + 6, FARO.z], cerca: 60, vol: 0.2 },
]; };
