// Sonidos de la batería, sintetizados: motores, grúa de cadena, vagonetas, ascensor, disparo con su eco, viento y voces.
import { pista, nivela, golpea, ruido, murmullo, azar } from './sonido.js';
import { mar, gaviotas } from './palacio-sonido.js';
import { brisa } from './teatro-sonido.js';
import { CICLO, DISPARO, PIEZA as P, EXP, X1, PENA, FACH } from './castillitos-datos.js';
const { sin, exp, min, max, PI, floor } = Math, TAU = 2 * PI;
// Motor lento de tres cilindros: explosiones graves con cuerpo de hierro y la correa del volante
export function motor() { const p = pista(10, 22050), { sr, datos: d } = p, r = azar(1103), N = 100; ruido(p, { grave: 60, agudo: 380, vol: 0.55, rnd: r }); nivela(p, 0.03); for (let k = 0; k < N; k++) { const o = floor(((k + 0.04 * r()) * 10 * sr) / N), n = floor(0.12 * sr), v = 0.85 + 0.3 * r(); let a = 0; for (let i = 0; i < n; i++) { const s = i / sr; a += 0.22 * (r() * 2 - 1 - a); d[(o + i) % d.length] += v * 0.2 * min(1, i / 50) * (sin(TAU * [54, 61, 57][k % 3] * s) * exp(-26 * s) + 0.35 * sin(TAU * 310 * s) * exp(-60 * s) + 0.8 * a * exp(-38 * s)) * (1 - i / n); } } return nivela(p, 0.06); }
const clic = (p, t, f, v, r) => { const { sr, datos: d } = p, o = floor(t * sr), n = floor(0.09 * sr); for (let i = 0; i < n; i++) { const s = i / sr; d[(o + i) % d.length] += v * min(1, i / 8) * (sin(TAU * f * s) * exp(-60 * s) + 0.5 * sin(TAU * f * 2.76 * s) * exp(-90 * s) + 0.4 * (r() * 2 - 1) * exp(-300 * s)) * (1 - i / n); } };
// Lo que suena abajo, al ritmo de la maqueta: cadena de la grúa y ruedas sobre la vía
export function grua() { const p = pista(CICLO, 22050), r = azar(1109); for (const [a, b] of [[0.3, 5], [14, 18], [19.5, 21], [80, 86]]) for (let t = a; t < b; t += 0.085) clic(p, t, 900 + 260 * r(), 0.3 + 0.3 * r(), r); for (const [a, b] of [[6, 14], [20.5, 29]]) for (let t = a; t < b; t += 0.31) golpea(p, t, 150 + 30 * r(), { vol: 0.35, dura: 0.12, baja: 0.2, piel: 0.5, rnd: r }); golpea(p, 18, 70, { vol: 1.2, dura: 0.4, rnd: r }); return nivela(p, 0.035); }
export function vagoneta() { const p = pista(CICLO, 22050), { sr, datos: d } = p, r = azar(1117); for (const [a, b] of [[9, 27], [19, 30], [36, 53]]) { let q = 0, g = 0; const o = floor(a * sr), n = floor((b - a) * sr); for (let i = 0; i < n; i++) { const e = sin((PI * i) / n) ** 0.5; q += 0.12 * (r() * 2 - 1 - q); g += 0.01 * (q - g); d[(o + i) % d.length] += 0.5 * e * (q - g); } for (let t = a + 0.6; t < b - 0.6; t += 1.1) { golpea(p, t, 120, { vol: 0.35, dura: 0.12, piel: 0.8, rnd: r }); golpea(p, t + 0.16, 130, { vol: 0.25, dura: 0.12, piel: 0.8, rnd: r }); } } return nivela(p, 0.035); }
// Ascensor, atacador y culata, arriba
export function pieza() { const p = pista(CICLO, 22050), { sr, datos: d } = p, r = azar(1123), silba = (a, b, f, v) => { let q = 0, g = 0; const o = floor(a * sr), n = floor((b - a) * sr); for (let i = 0; i < n; i++) { const e = min(1, i / 2000) * min(1, (n - i) / 3000); q += f * (r() * 2 - 1 - q); g += f * 0.35 * (q - g); d[(o + i) % d.length] += v * e * (q - g); } }; silba(34, 43.5, 0.12, 0.45); silba(49, 52, 0.22, 0.6); silba(54, 56, 0.22, 0.6); silba(59.5, 66, 0.09, 0.5); silba(73, 79, 0.09, 0.5); silba(82.5, 86.5, 0.5, 0.35); for (const [t, f, v] of [[33.6, 90, 0.9], [43.8, 82, 1], [52, 74, 1.3], [56, 80, 1], [58.9, 66, 1.6], [79.4, 72, 1.1], [81.9, 78, 0.9]]) { golpea(p, t, f, { vol: v, dura: 0.35, piel: 0.6, rnd: r }); clic(p, t + 0.02, 520, 0.7 * v, r); } return nivela(p, 0.035); }
// El disparo: golpe grave que baja, ruido que se apaga y los ecos en los montes
export function disparo() { const p = pista(CICLO, 22050), { sr, datos: d } = p, r = azar(1129); for (const [ret, v, seco] of [[0, 1, 1], [1.6, 0.3, 0.25], [2.9, 0.2, 0.12], [4.6, 0.12, 0.06]]) { const o = floor((DISPARO + ret) * sr), n = floor(5.5 * sr); let a = 0, b = 0, f = 0; for (let i = 0; i < n; i++) { const s = i / sr, x = r() * 2 - 1; a += (0.05 + 0.4 * exp(-6 * s) * seco) * (x - a); b += 0.02 * (x - b); f += (TAU * (30 + 38 * exp(-5 * s))) / sr; d[(o + i) % d.length] += v * min(1, i / (seco > 0.5 ? 30 : 3000)) * (0.9 * sin(f) * exp(-1.9 * s) + 1.5 * a * exp(-1.6 * s) + 2.6 * b * exp(-0.9 * s)) * (1 - i / n); } } return nivela(p, 0.1, 0.92); }
export const orden = () => nivela(murmullo(10, { voces: 5, semilla: 1151 }), 0.045), patio = () => nivela(murmullo(11, { voces: 4, semilla: 1153 }), 0.045); void max;
export const sonidos = (dato = { bala: [0, 0, 0] }) => [
  { id: 'motores', crea: motor, pos: [-27, 1.4, -1], cerca: 7, vol: 0.55 },
  { id: 'grúa', crea: grua, pos: [-11, 3, -2], cerca: 8, vol: 0.55, compas: true },
  { id: 'vagonetas', crea: vagoneta, pos: [-4, 0.5, 1.8], cerca: 8, vol: 0.5, compas: true },
  { id: 'pieza', crea: pieza, pos: [P.x - 3, EXP + 2, P.z], cerca: 9, vol: 0.6, compas: true },
  { id: 'disparo', crea: disparo, pos: [P.x + 12, EXP + 5, P.z], cerca: 60, vol: 0.8, eco: 0.4, compas: true },
  { id: 'voces abajo', crea: orden, pos: [-9, 1.6, 2], cerca: 8, vol: 0.35 },
  { id: 'patio', crea: patio, pos: [FACH.x - 6, 1.6, -9], cerca: 9, vol: 0.35 },
  { id: 'mar', crea: mar, pos: [X1 + 14, -20, -6], cerca: 26, vol: 0.35 },
  { id: 'gaviotas', crea: gaviotas, pos: [X1, 16, -20], cerca: 26, vol: 0.2 },
  { id: 'viento', crea: brisa, pos: [PENA.x, PENA.alto + 2, PENA.z], cerca: 40, vol: 0.3 },
]; void sin;
