// Sonidos del Mar Menor, sintetizados: agua mansa, brisa, voces de los balnearios, el molino, el tajo de la sal y gaviotas.
import { pista, nivela, golpea, ruido, murmullo, azar } from './sonido.js';
import { gaviotas } from './palacio-sonido.js';
import { brisa } from './teatro-sonido.js';
import { MOLINO as M, BANOS, SALINEROS, REDES } from './marmenor-datos.js';
const { sin, exp, PI, floor, min } = Math, TAU = 2 * PI;
const en = (p, t0, dur, fn) => { const { sr, datos: d } = p, o = floor(t0 * sr), n = floor(dur * sr); for (let i = 0; i < n; i++) d[(o + i) % d.length] += fn(i / n, i / sr); };
// Laguna: sin oleaje, sólo un rumor bajo y chapoteos sueltos contra los pilotes
export function orilla() { const p = pista(15, 22050), r = azar(1901); ruido(p, { grave: 180, agudo: 1100, vol: 0.32, onda: (u) => 0.55 + 0.3 * sin(TAU * 3 * u) + 0.15 * sin(TAU * 7 * u + 1), rnd: azar(1902) }); for (let k = 0; k < 74; k++) { const f = 260 + 700 * r() ** 2, v = 0.05 + 0.12 * r(); en(p, r() * 14.8, 0.05 + 0.1 * r(), (u, t) => v * sin(TAU * f * t * (1 + 0.55 * u)) * exp(-4 * u) * min(1, u * 14)); } return nivela(p, 0.045); }
// Molino: dientes de madera, el crujido del eje y el agua de las ruedas; dura una vuelta entera
export function molienda() { const p = pista(M.vuelta, 22050), r = azar(1911); ruido(p, { grave: 420, agudo: 2600, vol: 0.4, onda: (u) => 0.6 + 0.4 * sin(TAU * 16 * u) ** 2, rnd: azar(1912) }); for (let i = 0; i < 26; i++) golpea(p, (i * M.vuelta) / 26 + 0.02 * r(), 190 + 40 * r(), { vol: 0.5, dura: 0.07, baja: 0.7, piel: 0.5, rnd: r }); for (let i = 0; i < 4; i++) { const f = 150 + 30 * r(); en(p, 1 + i * 3.4, 0.9, (u, t) => 0.16 * sin(PI * u) * ((t * f * (1 + 0.25 * sin(PI * u))) % 1 - 0.5)); } return nivela(p, 0.06); }
export function tajo() { const p = pista(13, 22050), r = azar(1921); for (const [paso, f, v, fase] of [[2.17, 720, 1, 0.3], [2.6, 560, 0.8, 1.1]]) for (let i = 0; i < floor(13 / paso); i++) { const t = fase + i * paso; golpea(p, t, f, { vol: 0.5 * v, dura: 0.05, baja: 0.6, piel: 0.9, rnd: r }); en(p, t + 0.02, 0.22, (u) => 0.2 * v * (r() * 2 - 1) * exp(-6 * u)); } for (let i = 0; i < 4; i++) en(p, 0.9 + i * 3.2, 0.7, (u) => 0.13 * (r() * 2 - 1) * sin(PI * u) ** 2); return nivela(p, 0.05); }
export function banistas() { return nivela(murmullo(12, { voces: 8, semilla: 1931 }), 0.045); }
export const sonidos = () => { const [c, p, b] = BANOS, s = SALINEROS[2]; return [
  { id: 'orilla', crea: orilla, pos: [-20, 0, 8], cerca: 40, vol: 0.55 }, { id: 'viento', crea: brisa, pos: [M.x, M.y + 14, M.z], cerca: 50, vol: 0.26 }, { id: 'gaviotas', crea: gaviotas, pos: [REDES.x, 8, REDES.z], cerca: 24, vol: 0.32 },
  { id: 'banistas', crea: banistas, pos: [p.x1 + 6, 2.4, p.z + 2], cerca: 12, vol: 0.42 }, { id: 'tertulia', crea: banistas, pos: [c.x1 + 4, 2.4, c.z + 2], cerca: 9, vol: 0.32 }, { id: 'molino', crea: molienda, pos: [M.x, M.y + 2, M.z], cerca: 12, vol: 0.6 }, { id: 'sal', crea: tajo, pos: [s[1], 1, s[2]], cerca: 10, vol: 0.55 },
]; void b; };
