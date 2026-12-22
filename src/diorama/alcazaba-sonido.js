// Sonidos de la Alcazaba, todos sintetizados: pisones, yunque, arcos, laúd, garrucha, mazo de esparto, recua, corrillos, fuego y viento.
import { pista, nivela, sopla, pulsa, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { fuego } from './foro-sonido.js';
import { arqueros, blanco, yunque, horno, esparto, aljibe as AL, obra as OB, tajo, fuera, puerta as PU, torres } from './alcazaba-datos.js';
export const PISON = 1.5, YUNQUE = 1.2, FLECHA = 7, MAZO = 1.3, SOGA = 14, PULSO = 0.46, COPLA = PULSO * 48; // segundos de cada gesto; los usa también alcazaba.js
const metal = (p, t, f, vol, dura, rnd) => { for (const [k, v] of [[1, 1], [2.76, 0.6], [5.4, 0.35], [8.9, 0.2]]) sopla(p, t, 0.01, f * k, { tono: [1], vol: vol * v, ataque: 0.001, cae: dura / k ** 0.5, vibra: 0 }); golpea(p, t, f * 0.3, { vol: vol * 0.7, dura: 0.05, baja: 0.3, piel: 1, rnd }); };
// Dos pisones a contratiempo: tierra apretada, golpe sordo y corto
export function pisones() { const p = pista(PISON * 8), rnd = azar(141); for (let i = 0; i < 8; i++) for (const o of [0, PISON / 2]) { if (i === 6 && o) continue; golpea(p, i * PISON + o + 0.01, 74 + 12 * rnd(), { vol: 0.9, dura: 0.15, baja: 0.55, piel: 0.7, rnd }); golpea(p, i * PISON + o + 0.012, 310 + 60 * rnd(), { vol: 0.22, dura: 0.05, baja: 0.4, piel: 1.4, rnd }); } return nivela(p, 0.05); }
export function forja() { const p = pista(YUNQUE * 10), rnd = azar(143); for (let i = 0; i < 10; i++) { if (i > 7) continue; metal(p, i * YUNQUE + 0.01, 980 + 50 * rnd(), 0.7 + 0.2 * rnd(), 0.2, rnd); if (i % 2) metal(p, i * YUNQUE + 0.26, 1240, 0.2, 0.12, rnd); } ruido(p, { grave: 200, agudo: 1100, vol: 0.12, onda: (u) => Math.sin(u * 5 * Math.PI) ** 2, rnd }); return nivela(p, 0.04); }
// Arco: cuerda que chasquea, vuelo breve y golpe en la paja. Dos arqueros, a medio ciclo.
export function arcos() { const p = pista(FLECHA * 2), rnd = azar(149); for (let i = 0; i < 4; i++) { const t = (i * FLECHA) / 2 + 3.02; pulsa(p, t, 118 + 10 * (i % 2), { vol: 0.9, dura: 0.22, brillo: 0.6, rnd }); golpea(p, t, 520, { vol: 0.4, dura: 0.04, baja: 0.4, piel: 1.2, rnd }); golpea(p, t + 0.28, 105, { vol: 0.8, dura: 0.12, baja: 0.6, piel: 1.3, rnd }); } return nivela(p, 0.045); }
export function mazo() { const p = pista(MAZO * 9), rnd = azar(151); for (let i = 0; i < 9; i++) { if (i === 8) continue; golpea(p, i * MAZO + 0.01, 190 + 20 * rnd(), { vol: 0.9, dura: 0.07, baja: 0.6, piel: 0.9, rnd }); golpea(p, i * MAZO + 0.012, 1500, { vol: 0.2, dura: 0.05, baja: 0.5, piel: 2, rnd }); } return nivela(p, 0.04); }
// Soga del aljibe: polea que chirría al subir, cubo que toca el agua y vuelve goteando
export function polea() { const p = pista(SOGA), rnd = azar(153); for (let s = 0.4; s < 12.6; s += 0.42) { if (s > 5.2 && s < 6.6) continue; sopla(p, s, 0.16, 620 + 180 * rnd(), { tono: [1, 0.5, 0.7, 0.3], vol: 0.16, ataque: 0.04, cae: 0.06, vibra: 0.03, hz: 17, aire: 0.4, desde: 0.86, rnd }); } for (const [s, v] of [[5.4, 0.9], [5.7, 0.4]]) { golpea(p, s, 210, { vol: v, dura: 0.2, baja: 1.8, piel: 0.9, rnd }); golpea(p, s + 0.08, 420, { vol: v * 0.5, dura: 0.12, baja: 1.6, piel: 0.6, rnd }); } for (let s = 6.9; s < 12.4; s += 0.24 + 0.3 * rnd()) golpea(p, s, 1100 + 900 * rnd(), { vol: 0.14, dura: 0.05, baja: 1.5, piel: 0.1, rnd }); return nivela(p, 0.035); }
// Laúd: copla nueva en modo de re con segunda neutra, sin melodía conocida
export function laud() { const p = pista(COPLA), rnd = azar(157), re = 146.83, g = [0, 1.5, 3, 5, 7, 8.5, 10, 12], n = [[0, 0], [1.5, 1], [2, 2], [3, 1], [4, 0], [6, 3], [7, 4], [8, 3], [9, 2], [9.5, 1], [10, 2], [12, 4], [13, 5], [13.5, 4], [14, 3], [15, 4], [16, 7], [18, 6], [19, 5], [20, 4], [21, 5], [21.5, 4], [22, 3], [24, 4], [26, 3], [27, 2], [28, 3], [28.5, 2], [29, 1], [30, 2], [32, 0], [34, 2], [35, 3], [36, 4], [37, 3], [38, 2], [38.5, 1], [39, 2], [40, 1], [42, 1], [43, 0], [44, 0]]; for (const [b, k] of n) { const f = re * 2 ** (g[k] / 12), t = b * PULSO + 0.02 + 0.012 * rnd(); pulsa(p, t, f, { vol: 0.75, dura: 1.1, brillo: 0.4, rnd }); if (b % 8 === 0) pulsa(p, t, re / 2, { vol: 0.6, dura: 1.9, brillo: 0.25, rnd }); if (b % 8 === 4) pulsa(p, t, (re * 3) / 4, { vol: 0.4, dura: 1.4, brillo: 0.25, rnd }); if (rnd() > 0.72) pulsa(p, t + PULSO / 2, f, { vol: 0.35, dura: 0.6, brillo: 0.45, rnd }); } return nivela(p, 0.05); }
export function herraduras() { const p = pista(20), rnd = azar(163); for (let i = 0; i < 5; i++) { sopla(p, 8 + i * 0.86, 0.36, 318 - i * 12, { tono: [1, 0.9, 1, 0.8, 0.7, 0.6, 0.4], vol: 0.3, ataque: 0.05, vibra: 0.04, hz: 21, aire: 0.7, desde: 1.25, rnd }); sopla(p, 8.42 + i * 0.86, 0.34, 184 - i * 5, { tono: [1, 0.9, 0.9, 0.8, 0.6, 0.5], vol: 0.3, ataque: 0.04, vibra: 0.05, hz: 24, aire: 0.8, desde: 0.9, rnd }); } for (let s = 0; s < 19.9; s += 0.33) golpea(p, s + 0.03 * rnd(), 430 + 160 * rnd(), { vol: 0.2, dura: 0.035, baja: 0.3, piel: 0.8, rnd }); return nivela(p, 0.035); }
const en = ([x, z], y) => [x, y, z];
export const sonidos = () => [
  { id: 'explanada', crea: () => murmullo(12, { voces: 16, semilla: 61 }), pos: [-6, 9.5, -4], cerca: 50, vol: 0.32, eco: 0.2 },
  { id: 'pisones', crea: pisones, pos: en(tajo((OB.encofrado.s0 + OB.encofrado.s1) / 2), 5.4), cerca: 11, vol: 1, eco: 0.15, compas: true },
  { id: 'fragua', crea: forja, pos: en(yunque, 8.9), cerca: 9, vol: 0.8, eco: 0.3, compas: true },
  { id: 'arcos', crea: arcos, pos: [(arqueros[0][0] + blanco[0]) / 2, 9.2, blanco[1]], cerca: 8, vol: 0.9, compas: true },
  { id: 'laúd', crea: laud, pos: [14.6, 8.8, -15.8], cerca: 8, vol: 0.9, eco: 0.35, compas: true },
  { id: 'aljibe', crea: polea, pos: en(AL.brocal, 9.6), cerca: 7, vol: 0.9, eco: 0.5, compas: true },
  { id: 'mazo del esparto', crea: mazo, pos: en(esparto, 8.5), cerca: 7, vol: 0.9, compas: true },
  { id: 'recua', crea: herraduras, pos: en(fuera(PU, 7, 7), 8), cerca: 13, vol: 0.6, eco: 0.2 },
  { id: 'horno', crea: fuego, pos: en(horno, 8.9), cerca: 5, vol: 0.9 },
  { id: 'cuartel', crea: () => murmullo(9, { voces: 5, semilla: 67 }), pos: [-8.8, 9, -13.4], cerca: 8, vol: 0.7, eco: 0.5 },
  { id: 'linterna', crea: fuego, pos: [torres.linterna.x, 18.4, torres.linterna.z], cerca: 6, vol: 0.8 },
  { id: 'viento', crea: brisa, pos: [-4, 24, 0], cerca: 90, vol: 0.45 },
];
