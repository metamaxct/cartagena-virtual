// Sonidos del Arsenal, sintetizados: mazos de calafate, bombas de rosario, máquina de fuego, yunques, sierras, agua que sale y que entra, remos y gente.
import { pista, nivela, golpea, ruido, murmullo, azar } from './sonido.js';
import { orilla, cano, hilo, agua as chorro } from './agua-sonido.js';
import { gaviotas } from './palacio-sonido.js';
import { remos } from './olite-sonido.js';
import { MUELLE as Q, VUELTA, GOLPE, POZA as P, FRAGUA as F, TINGLADO as W, OBRA, CARENA, RANCHO, diques, maquinas } from './arsenal-datos.js';
const { sin, exp, min, max, PI, floor, round } = Math, TAU = 2 * PI;
// Golpe seco sobre madera: dos modos muy cortos y un chasquido
const toc = (p, t, f, v, r) => { const { sr, datos: d } = p, o = floor(t * sr), n = floor(0.14 * sr); let a = 0; for (let i = 0; i < n; i++) { const s = i / sr; a += 0.5 * (r() * 2 - 1 - a); d[(o + i) % d.length] += v * min(1, i / 12) * (sin(TAU * f * s) * exp(-46 * s) + 0.6 * sin(TAU * f * 2.63 * s) * exp(-80 * s) + 0.5 * a * exp(-190 * s)) * (1 - i / n); } };
const hierro = (p, t, f, v, r) => { const { sr, datos: d } = p, o = floor(t * sr), n = floor(0.75 * sr); for (let i = 0; i < n; i++) { const s = i / sr; let x = 0; for (const [m, a, c] of [[1, 1, 9], [2.76, 0.7, 13], [4.1, 0.45, 19], [5.4, 0.35, 26]]) x += a * sin(TAU * f * m * s) * exp(-c * s); d[(o + i) % d.length] += v * min(1, i / 8) * (0.4 * x + 0.5 * (r() * 2 - 1) * exp(-160 * s)) * (1 - i / n); } };
export function mazos() { const p = pista(12, 22050), r = azar(811); for (const [paso, f, v, fase, para] of [[0.74, 620, 1, 0, 8], [0.8, 540, 0.7, 0.31, 7], [0.69, 700, 0.55, 0.12, 9], [0.86, 480, 0.4, 0.5, 8]]) { const n = floor(12 / paso); for (let i = 0; i < n; i++) if (i % (para + 3) < para) toc(p, fase + i * paso + 0.02 * r(), f * (1 + 0.04 * r()), v * (0.7 + 0.5 * r()), r); } return nivela(p, 0.05); }
export function martillos() { const p = pista(13, 22050), r = azar(821); for (const [paso, f, v, fase] of [[1.7, 240, 1, 0.2], [1.62, 300, 0.7, 0.9], [2.1, 200, 0.8, 0.5]]) for (let t = fase; t < 12.8; t += paso) toc(p, t + 0.03 * r(), f * (1 + 0.05 * r()), v * (0.7 + 0.5 * r()), r); return nivela(p, 0.045); }
// Rosario: el eje cruje a cada vuelta, los platillos golpean la caja y el agua cae a la canal
export function rosario() { const p = pista(VUELTA * 4, 22050), { sr, datos: d } = p, r = azar(827), N = d.length; for (let k = 0; k < 64; k++) toc(p, ((k + 0.25 * r()) * VUELTA * 4) / 64, 170 + 60 * (k % 3), 0.35 + 0.25 * r(), r); for (let k = 0; k < 8; k++) { const o = floor((k * VUELTA * sr) / 2), n = floor(0.62 * sr), f0 = 300 + 90 * (k % 3); let fase = 0; for (let i = 0; i < n; i++) { const u = i / n; fase += (TAU * f0 * (1 + 0.35 * u + 0.05 * sin(u * 40))) / sr; d[(o + i) % N] += 0.12 * sin(PI * u) ** 2 * (sin(fase) + 0.6 * sin(2.02 * fase) + 0.4 * sin(3.1 * fase)) * (0.6 + 0.4 * sin(u * 300)); } } const a = hilo().datos; for (let i = 0; i < N; i++) d[i] += 2.2 * a[floor(i * (32000 / sr)) % a.length] * sin((PI * i) / N) ** 0.25; return nivela(p, 0.05); }
// Un ciclo de la máquina: entra el vapor, se condensa de golpe, baja el émbolo y suena el agua en el pozo
export function atmosferica() { const p = pista(GOLPE * 2, 22050), { sr, datos: d } = p, r = azar(829), N = d.length; for (let k = 0; k < 2; k++) { const o = k * GOLPE; golpea(p, o + 0.05, 46, { vol: 0.9, dura: 0.5, baja: 1.1, piel: 0.3, rnd: r }); golpea(p, o + 2.1, 62, { vol: 0.6, dura: 0.35, baja: 0.8, piel: 0.35, rnd: r }); toc(p, o + 0.02, 330, 0.5, r); toc(p, o + 2.12, 260, 0.5, r); let a = 0, b = 0; const q = floor(o * sr), n = floor(GOLPE * sr); for (let i = 0; i < n; i++) { const u = i / n, x = r() * 2 - 1, vapor = sin(PI * min(1, max(0, (u - 0.5) / 0.46))) ** 0.8, cae = sin(PI * min(1, max(0, (u - 0.08) / 0.4))) ** 1.2; a += 0.5 * (x - a); b += 0.12 * (x - b); d[(q + i) % N] += 0.16 * vapor * (x - a) + 0.42 * cae * b; } } ruido(p, { grave: 50, agudo: 260, vol: 0.12, onda: () => 1, rnd: r }); return nivela(p, 0.055); }
export function yunques() { const p = pista(8, 22050), r = azar(839), T = 1.6; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) for (let k = 0; k < 5; k++) hierro(p, (((k + 0.76 - i * 0.5) * T - j * 0.35) % 8 + 8) % 8, j ? 1180 : 1010, (i ? 0.6 : 1) * (0.8 + 0.3 * r()), r); return nivela(p, 0.04); }
export function sierras() { const T = TAU / 3.9, p = pista(T * 6, 22050), { sr, datos: d } = p, r = azar(853); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const w = (i / sr) * 3.9, v = -Math.cos(w), x = r() * 2 - 1, g = max(0, v) ** 0.7 + 0.35 * max(0, -v) ** 0.7; a += (0.3 + 0.2 * max(0, v)) * (x - a); b += 0.07 * (x - b); d[i] = g * (a - b) * (0.65 + 0.35 * sin((TAU * 95 * i) / sr)); } return nivela(p, 0.04); }
export const desague = () => cano(); export const entrada = () => chorro({ semilla: 97, segundos: 12, densidad: 700, r0: 0.8, r1: 10, fino: 1.5, golpes: 3, espuma: 2, rms: 0.08 });
export const cuadrilla = () => nivela(murmullo(10, { voces: 11, semilla: 859 }), 0.05), maestranza = () => nivela(murmullo(11, { voces: 7, semilla: 863 }), 0.045);
export const sonidos = (dato = { achica: 1, llena: 0, lancha: [0, 0, 0] }) => [
  { id: 'dársena', crea: orilla, pos: [18, 0.5, 6], cerca: 22, vol: 0.4 },
  { id: 'mazos', crea: mazos, pos: [CARENA.x, -1, CARENA.z + 8], cerca: 16, vol: 0.6 },
  { id: 'martillos', crea: martillos, pos: [OBRA.x, 7, OBRA.z], cerca: 20, vol: 0.5 },
  { id: 'bombas', crea: rosario, pos: [(P.x0 + P.x1) / 2, P.alto + 1, -21], cerca: 9, vol: 0.65 },
  { id: 'máquina', crea: atmosferica, pos: [maquinas[0].x, Q + 4, maquinas[0].cil], cerca: 11, vol: 0.7, compas: true },
  { id: 'fragua', crea: yunques, pos: [(F.x0 + F.x1) / 2, Q + 1, F.z0 + 4], cerca: 9, vol: 0.5, compas: true },
  { id: 'sierras', crea: sierras, pos: [2, Q + 2.3, (W.z0 + W.z1) / 2], cerca: 12, vol: 0.5, compas: true },
  { id: 'desagüe', crea: desague, pos: [(P.x0 + P.x1) / 2, 0.4, 0.6], cerca: 9, vol: 0.5, nivel: () => dato.achica },
  { id: 'entrada', crea: entrada, pos: [diques.chico.x + 3, -4, -8], cerca: 14, vol: 0.7, nivel: () => dato.llena },
  { id: 'rancho', crea: cuadrilla, pos: [RANCHO[0], Q + 1.5, RANCHO[1]], cerca: 9, vol: 0.45 },
  { id: 'obra', crea: maestranza, pos: [58, Q + 1.5, -22], cerca: 13, vol: 0.4 },
  { id: 'remos', crea: remos, pos: dato.lancha, cerca: 10, vol: 0.5 },
  { id: 'gaviotas', crea: gaviotas, pos: [20, 20, 16], cerca: 40, vol: 0.28 },
]; void round;
