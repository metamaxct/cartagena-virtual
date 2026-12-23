// Sonidos del Puerto púnico, todos sintetizados: mar, remos, grúa, carpinteros, sierra, brea, redes, mercado y rezo.
import { pista, nivela, sopla, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { orilla } from './agua-sonido.js';
import { fuego } from './foro-sonido.js';
import { mar, gaviotas } from './palacio-sonido.js';
import { grua as G, barcos, caldera, altar, sierra, puestos, suelta, MUELLE } from './puerto-datos.js';
export const BOGA = 3.6, ENSAYO = BOGA * 10, PALADA = 2.6, AZUELA = 1.4, MAZA = 1.1, SIERRA = 1.9, REZO = 24; // segundos de cada gesto; los usa también puerto.js
export const BRAZADAS = 7; // paladas de cada ensayo; después, los remos descansan
const madera = (p, t, f, vol, dura, rnd) => { golpea(p, t, f, { vol, dura, baja: 0.35, piel: 0.9, rnd }); sopla(p, t, 0.01, f * 2.7, { tono: [1, 0.4], vol: vol * 0.4, ataque: 0.001, cae: dura * 0.6, vibra: 0 }); };
const chapoteo = (p, t, dur, vol, rnd) => { const { sr, datos: d } = p, n = Math.round(dur * sr), o = Math.round(t * sr); let a = 0, b = 0; for (let i = 0; i < n; i++) { const u = i / n; a += 0.32 * (rnd() * 2 - 1 - a); b += 0.05 * (a - b); d[(((o + i) % d.length) + d.length) % d.length] += (a - b) * vol * Math.sin(Math.PI * u ** 0.55) ** 1.5; } };
// Remos: golpe de maza que marca, crujido de los toletes, palas que entran y agua que escurre
export function remos() { const p = pista(ENSAYO), rnd = azar(111); for (let i = 0; i < BRAZADAS; i++) { const t = i * BOGA; golpea(p, t + 0.02, 96, { vol: 0.8, dura: 0.22, baja: 0.6, piel: 0.8, rnd }); chapoteo(p, t + 0.05, 1.5, 1.3, rnd); for (let k = 0; k < 7; k++) sopla(p, t + 0.15 + 0.2 * k + 0.08 * rnd(), 0.09, 210 + 150 * rnd(), { tono: [1, 0.8, 0.7, 0.5, 0.4], vol: 0.12, ataque: 0.02, cae: 0.05, vibra: 0.05, hz: 24, aire: 0.4, rnd }); for (let k = 0; k < 22; k++) sopla(p, t + 1.8 + 1.4 * rnd(), 0.03, 500 + 900 * rnd(), { tono: [1], vol: 0.07, ataque: 0.004, cae: 0.04, vibra: 0, desde: 0.75 }); for (const f of [118, 131, 149]) sopla(p, t + 0.1 + 0.05 * rnd(), 0.5, f, { tono: [1, 0.85, 0.7, 0.5, 0.3, 0.2], vol: 0.16, ataque: 0.06, vibra: 0.012, aire: 0.2, desde: 0.94, rnd }); } return nivela(p, 0.05); }
export function barca() { const p = pista(PALADA * 6), rnd = azar(113); for (let i = 0; i < 6; i++) { const t = i * PALADA; chapoteo(p, t + 0.03, 0.9, 1, rnd); madera(p, t + 0.02, 210 + 30 * rnd(), 0.3, 0.05, rnd); madera(p, t + PALADA / 2, 180, 0.2, 0.05, rnd); for (let k = 0; k < 9; k++) sopla(p, t + 1.2 + rnd(), 0.03, 600 + 900 * rnd(), { tono: [1], vol: 0.12, ataque: 0.004, cae: 0.04, vibra: 0, desde: 0.75 }); } return nivela(p, 0.045); }
// Grúa: cruje mientras el torno gira; el golpe suena cuando la red toca el suelo
export function grua() { const p = pista(G.ciclo), rnd = azar(117), mueve = (s) => (s > 2 && s < 13) || (s > 13.4 && s < 17) || (s > 19.4 && s < 27); for (let s = 1; s < G.ciclo - 0.6; s += 0.3 + 0.3 * rnd()) if (mueve(s)) sopla(p, s, 0.12 + 0.14 * rnd(), 180 + 210 * rnd(), { tono: [1, 0.8, 0.9, 0.6, 0.5, 0.4, 0.3], vol: 0.24 + 0.24 * rnd(), ataque: 0.02, cae: 0.05, vibra: 0.05, hz: 22, aire: 0.4, desde: 0.82, rnd }); for (let s = 2.2; s < 8.6; s += 1.25) for (const f of [112, 127, 148]) sopla(p, s + 0.06 * rnd(), 0.34, f, { tono: [1, 0.8, 0.7, 0.5, 0.3, 0.2], vol: 0.28, ataque: 0.05, vibra: 0.012, aire: 0.15, desde: 0.92, rnd }); for (let k = 0; k < 5; k++) golpea(p, 17 + k * 0.05, 420 + 260 * rnd(), { vol: 0.4 / (1 + k * 0.5), dura: 0.09, baja: 0.7, piel: 0.4, rnd }); return nivela(p, 0.045); }
export function azuela() { const p = pista(AZUELA * 8), rnd = azar(119); for (let i = 0; i < 8; i++) if (i !== 5) { madera(p, i * AZUELA + 0.012, 330 + 60 * rnd(), 0.8, 0.07, rnd); ruido2(p, i * AZUELA + 0.02, 0.12, 0.35, rnd); } return nivela(p, 0.04); }
const ruido2 = (p, t, dur, vol, rnd) => { const { sr, datos: d } = p, n = Math.round(dur * sr), o = Math.round(t * sr); let a = 0; for (let i = 0; i < n; i++) { const w = rnd() * 2 - 1; a += 0.5 * (w - a); d[(o + i) % d.length] += (w - a) * vol * (1 - i / n) ** 2; } };
export function plomero() { const p = pista(MAZA * 10), rnd = azar(121); for (let i = 0; i < 10; i++) { if (i === 7) continue; golpea(p, i * MAZA + 0.012, 240 + 40 * rnd(), { vol: 0.9, dura: 0.06, baja: 0.5, piel: 0.6, rnd }); sopla(p, i * MAZA + 0.012, 0.01, 870 + 60 * rnd(), { tono: [1, 0.3], vol: 0.25, ataque: 0.001, cae: 0.04, vibra: 0 }); } return nivela(p, 0.04); }
export function sierraLarga() { const p = pista(SIERRA * 6), rnd = azar(123); ruido(p, { grave: 700, agudo: 4600, vol: 1, onda: (u) => { const s = (u * 6) % 1; return s < 0.5 ? Math.sin(s * 2 * Math.PI) ** 0.8 * (0.7 + 0.3 * Math.sin(u * 6 * SIERRA * 2 * Math.PI * 31)) : 0.35 * Math.sin((s - 0.5) * 2 * Math.PI); }, rnd }); return nivela(p, 0.035); }
export function rezo() { const p = pista(REZO), rnd = azar(127), voz = [1, 0.75, 0.6, 0.42, 0.25, 0.16, 0.1]; for (const [s, d, f] of [[1, 1.4, 147], [2.5, 0.7, 165], [3.3, 2.2, 147], [6.6, 1.2, 165], [7.9, 0.7, 175], [8.7, 2.6, 147], [13, 1.3, 147], [14.4, 0.8, 131], [15.3, 3, 147]]) sopla(p, s, d, f, { tono: voz, vol: 0.5, ataque: 0.12, cae: 0.25, vibra: 0.014, hz: 5, aire: 0.08, rnd }); return nivela(p, 0.045); }
export function asnos() { const p = pista(20), rnd = azar(129); for (let i = 0; i < 5; i++) { sopla(p, 7 + i * 0.86, 0.36, 325 - i * 12, { tono: [1, 0.9, 1, 0.8, 0.7, 0.6, 0.4], vol: 0.35, ataque: 0.05, vibra: 0.04, hz: 21, aire: 0.7, desde: 1.25, rnd }); sopla(p, 7.42 + i * 0.86, 0.34, 188 - i * 5, { tono: [1, 0.9, 0.9, 0.8, 0.6, 0.5], vol: 0.35, ataque: 0.04, vibra: 0.05, hz: 24, aire: 0.8, desde: 0.9, rnd }); } for (let s = 0; s < 19.9; s += 0.33) golpea(p, s + 0.03 * rnd(), 320 + 90 * rnd(), { vol: 0.13, dura: 0.03, baja: 0.3, piel: 0.7, rnd }); return nivela(p, 0.035); }
export const sonidos = () => [
  { id: 'mar', crea: mar, pos: [0, 1, 14], cerca: 60, vol: 0.55 },
  { id: 'agua en el cantil', crea: orilla, pos: [14, 0.8, 1.2], cerca: 14, vol: 0.35 },
  { id: 'gaviotas', crea: gaviotas, pos: [22, 13, 12], cerca: 50, vol: 0.5, eco: 0.25 },
  { id: 'gentío', crea: () => murmullo(12, { voces: 20, semilla: 61 }), pos: [6, 3, -4], cerca: 50, vol: 0.34, eco: 0.2 },
  { id: 'remos', crea: remos, pos: [barcos.guerra.x, 1.6, barcos.guerra.z], cerca: 15, vol: 0.9, eco: 0.1, compas: true },
  { id: 'barca', crea: barca, pos: [16, 1, 17], cerca: 13, vol: 0.55, compas: true },
  { id: 'grúa', crea: grua, pos: [G.x + 1, MUELLE + 2, G.z], cerca: 11, vol: 0.9, eco: 0.1, compas: true },
  { id: 'descarga', crea: () => murmullo(9, { voces: 5, semilla: 67 }), pos: [suelta[0] - 6, 3.4, 0], cerca: 9, vol: 0.55 },
  { id: 'azuela', crea: azuela, pos: [puestos.azuela[0], 2.4, puestos.azuela[1]], cerca: 9, vol: 0.9, eco: 0.15, compas: true },
  { id: 'plomero', crea: plomero, pos: [puestos.plomo[0], 2.8, puestos.plomo[1]], cerca: 8, vol: 0.8, eco: 0.15, compas: true },
  { id: 'sierra', crea: sierraLarga, pos: [sierra.x, 3.8, sierra.z], cerca: 9, vol: 0.8, compas: true },
  { id: 'brea', crea: fuego, pos: [caldera[0], 2.4, caldera[1]], cerca: 5, vol: 0.9 },
  { id: 'rederos', crea: () => murmullo(10, { voces: 3, semilla: 71 }), pos: [-42, 2.6, -8.6], cerca: 6, vol: 0.6 },
  { id: 'rezo', crea: rezo, pos: [altar[0], 3.4, altar[1] - 1.2], cerca: 6, vol: 0.7, eco: 0.2, compas: true },
  { id: 'almacén', crea: () => murmullo(10, { voces: 4, semilla: 73 }), pos: [11, 3.4, -10], cerca: 9, vol: 0.7, eco: 0.5 },
  { id: 'recua', crea: asnos, pos: [36, 3, -10], cerca: 10, vol: 0.6, eco: 0.1 },
  { id: 'viento', crea: brisa, pos: [0, 24, 0], cerca: 90, vol: 0.35 },
];
