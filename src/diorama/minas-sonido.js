// Sonidos de la mina, sintetizados: los picos, el torno, la noria, las mazas, la criba, los fuelles, los cascos y las voces.
import { pista, nivela, golpea, ruido, murmullo, azar } from './sonido.js';
import { agua as chorro, hilo } from './agua-sonido.js';
const { sin, floor, PI } = Math;
// Hierro contra roca: golpe seco, un filo metálico corto y la esquirla
const metal = (p, t, f, v, r, cola = 0.09) => { const o = floor(t * p.sr), L = floor(cola * 6 * p.sr); for (const [k, a] of [[1, 1], [2.76, 0.5], [5.4, 0.25]]) for (let i = 0; i < L && o + i < p.datos.length; i++) { const s = i / p.sr; p.datos[o + i] += v * a * 0.3 * sin(2 * PI * f * k * s) * Math.exp(-s / (cola / k ** 0.5)) * Math.min(1, s * 900); } golpea(p, t, 150 + 60 * r(), { vol: v, dura: 0.05, baja: 0.5, piel: 1.4, rnd: r }); };
const serie = (seg, n, semilla, fn, rms) => () => { const p = pista(seg), r = azar(semilla); for (let i = 0; i < n; i++) fn(p, 0.06 + (i * seg) / n + 0.05 * r(), r, i); return nivela(p, rms); };
export const picos = serie(11.4, 6, 2301, (p, t, r) => { metal(p, t, 1500 + 500 * r(), 0.6 + 0.2 * r(), r); for (let k = 0; k < 4; k++) golpea(p, t + 0.14 + 0.09 * k + 0.05 * r(), 700 + 900 * r(), { vol: 0.08 + 0.06 * r(), dura: 0.03, baja: 0.7, piel: 0.8, rnd: r }); }, 0.04);
export const picosSala = serie(12, 14, 2309, (p, t, r) => { if (t < 11.2) metal(p, t + 0.2 * r(), 1300 + 900 * r(), 0.25 + 0.4 * r(), r, 0.07); }, 0.035);
export const mazas = serie(12, 24, 2311, (p, t, r, i) => { if (t < 11.6) { golpea(p, t, 120 + 50 * r(), { vol: 0.5 + 0.25 * r(), dura: 0.07, baja: 0.5, piel: 1.5, rnd: r }); if (i % 2) metal(p, t + 0.1, 2100 + 400 * r(), 0.15, r, 0.05); } }, 0.045);
// Madera que gime y el trinquete de las clavijas
export const engranaje = () => { const p = pista(10), r = azar(2333); for (let i = 0; i < 40; i++) golpea(p, 0.04 + i * 0.25 - 0.0 + 0.012 * r(), 260 + 70 * r(), { vol: 0.35 + 0.12 * r(), dura: 0.05, baja: 0.7, piel: 0.5, rnd: r }); gime(p, r, 5, 9.2); return nivela(p, 0.035); };
const gime = (p, r, n, fin) => { for (let i = 0; i < n; i++) { const t = 0.3 + (i * fin) / n + 0.2 * r(), L = floor((0.5 + 0.3 * r()) * p.sr), o = floor(t * p.sr), f = 210 + 120 * r(); let a = 0; for (let k = 0; k < L && o + k < p.datos.length; k++) { const u = k / L, s = k / p.sr; a += (2 * PI * f * (1 + 0.12 * sin(u * PI) + 0.012 * sin(2 * PI * 31 * s))) / p.sr; p.datos[o + k] += 0.09 * (sin(a) + 0.6 * sin(2 * a) + 0.35 * sin(3.01 * a)) * sin(u * PI) ** 2 * (0.6 + 0.4 * sin(2 * PI * 23 * s)); } } };
export const torno = () => { const p = pista(9), r = azar(2339); gime(p, r, 6, 8); for (let i = 0; i < 9; i++) golpea(p, 0.2 + i * 0.95 + 0.1 * r(), 170, { vol: 0.12, dura: 0.06, baja: 0.7, piel: 0.7, rnd: r }); return nivela(p, 0.03); };
export const cangilones = () => { const a = chorro({ semilla: 2341, segundos: 11, densidad: 130, r0: 1.4, r1: 6, fino: 1.1, golpes: 5, espuma: 0.18, rms: 0.045 }); return a; };
export const lavado = () => { const p = pista(10), r = azar(2347); ruido(p, { grave: 1400, agudo: 5200, vol: 0.5, onda: (u) => 0.12 + 0.88 * sin(u * 14 * PI) ** 4, rnd: r }); return nivela(p, 0.028); };
export const balsas = () => hilo({ semilla: 2351 });
export const fuelles = () => { const p = pista(10.472), r = azar(2357); ruido(p, { grave: 70, agudo: 620, vol: 0.7, onda: (u) => 0.3 + 0.7 * (0.5 + 0.5 * sin(u * 8 * PI)) ** 1.5, rnd: r }); nivela(p, 0.045); for (let i = 0; i < 44; i++) golpea(p, 0.1 + r() * 10, 900 + 1800 * r(), { vol: 0.05 + 0.12 * r() ** 3, dura: 0.02, baja: 0.7, piel: 1.2, rnd: r }); return nivela(p, 0.045); };
export const cascos = () => { const p = pista(9.6), r = azar(2371); for (let i = 0; i < 32; i++) golpea(p, 0.05 + i * 0.3 + (i % 2) * 0.06 + 0.02 * r(), 240 + 90 * r(), { vol: 0.3 + 0.2 * r(), dura: 0.05, baja: 0.6, piel: 0.9, rnd: r }); return nivela(p, 0.028); };
export const gotas = () => { const p = pista(12), r = azar(2377); for (let i = 0; i < 15; i++) { const t = 0.2 + r() * 11.2, o = floor(t * p.sr), L = floor(0.09 * p.sr), f = 900 + 1100 * r(); let a = 0; for (let k = 0; k < L; k++) { const u = k / L; a += (2 * PI * f * (1 + 0.6 * u)) / p.sr; p.datos[o + k] += (0.15 + 0.2 * r() * 0) * sin(a) * (1 - u) ** 2 * Math.min(1, u * 30); } } return nivela(p, 0.018); };
export const cigarras = () => { const p = pista(12), r = azar(2381); ruido(p, { grave: 4200, agudo: 7400, vol: 0.4, onda: (u) => (0.55 + 0.45 * sin(u * 6 * PI)) * (0.5 + 0.5 * sin(u * 12 * 2 * PI * 21)), rnd: r }); return nivela(p, 0.014); };
export const cuadrilla = () => nivela(murmullo(11, { voces: 5, semilla: 2383 }), 0.032), plaza = () => nivela(murmullo(12, { voces: 7, semilla: 2389 }), 0.032);
export const sonidos = () => [
  { id: 'picos', crea: picos, pos: [23, -16, -1.2], cerca: 5, vol: 0.65, eco: 0.35 },
  { id: 'picos del anchurón', crea: picosSala, pos: [-1, -3, -5], cerca: 8, vol: 0.5, eco: 0.45 },
  { id: 'cuadrilla', crea: cuadrilla, pos: [0, -4.8, -2.4], cerca: 7, vol: 0.4, eco: 0.35 },
  { id: 'engranaje', crea: engranaje, pos: [11, -4, -3], cerca: 5, vol: 0.6, eco: 0.25 },
  { id: 'torno', crea: torno, pos: [-22, 11, -0.8], cerca: 6, vol: 0.55 },
  { id: 'noria', crea: cangilones, pos: [-8.8, -14, -1.9], cerca: 5, vol: 0.55, eco: 0.3 },
  { id: 'gotas', crea: gotas, pos: [-16, -13, -1], cerca: 6, vol: 0.45, eco: 0.5 },
  { id: 'mazas', crea: mazas, pos: [-4, 6.8, -4.6], cerca: 7, vol: 0.55 },
  { id: 'cribas', crea: lavado, pos: [9, 4.2, -3.6], cerca: 6, vol: 0.45 },
  { id: 'balsas', crea: balsas, pos: [12, 4, -6.6], cerca: 6, vol: 0.4 },
  { id: 'fuelles', crea: fuelles, pos: [23, 0.8, -5], cerca: 5, vol: 0.6 },
  { id: 'recua', crea: cascos, pos: [35, 0, -8], cerca: 8, vol: 0.45 },
  { id: 'voces de fuera', crea: plaza, pos: [2, 7, -5], cerca: 9, vol: 0.35 },
  { id: 'monte', crea: cigarras, pos: [-6, 13, -21], cerca: 16, vol: 0.35 },
];
