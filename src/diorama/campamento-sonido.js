// Sonidos del campamento, sintetizados: tambores, carcasas al compás del cielo, fuego, bullicio, vasos y una fanfarria compuesta para esta maqueta.
import { pista, nivela, sopla, golpea, ruido, murmullo, palmas, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { CICLO, FUEGOS, APAGA, pebetero, ruta } from './campamento-datos.js';
import { programa, SUBE } from './fuegos.js';
const { sin, exp, min, max, PI, round, floor } = Math, TAU = 2 * PI, hz = (m) => 440 * 2 ** ((m - 69) / 12);
// El trueno llega más tarde que la luz: el castillo se dispara a unos 75 m
const RETRASO = 75 / 343;
export function castillo() {
  const p = pista(CICLO, 22050), { sr, datos: d } = p, r = azar(401);
  for (const s of programa(FUEGOS)) {
    const o = round((s.t + RETRASO) * sr), n = round(SUBE * sr); let a = 0; for (let i = 0; i < n; i += 1) { const u = i / n; a += 0.25 * (r() * 2 - 1 - a); d[(o + i) % d.length] += 0.05 * a * sin(PI * u) + 0.012 * sin(TAU * (1500 - 500 * u) * (i / sr)) * sin(PI * u) * (s.tipo === 'sauce' ? 1 : 0.2); }
    const t = s.t + SUBE + RETRASO; golpea(p, t, 44 + 18 * r(), { vol: 1.1, dura: 1.1, baja: 1.6, piel: 0.9, rnd: r }); golpea(p, t + 0.02, 85, { vol: 0.5, dura: 0.4, baja: 1, piel: 1.4, rnd: r });
    const m = round(1.8 * sr), q = round(t * sr); let b = 0; for (let i = 0; i < m; i++) { b += 0.05 * (r() * 2 - 1 - b); d[(q + i) % d.length] += 1.3 * b * exp((-3.2 * i) / m) * min(1, i / 900); }
    if (s.tipo === 'palmera' || s.tipo === 'crisantemo') for (let k = 0; k < 60; k++) { const w = round((t + 0.8 + 1.7 * r()) * sr), l = 60 + round(120 * r()), v = 0.05 + 0.09 * r(); for (let i = 0; i < l; i++) d[(w + i) % d.length] += v * (r() * 2 - 1) * (1 - i / l); }
  }
  return nivela(p, 0.085);
}
export function llama() { const p = pista(9), { sr, datos: d } = p, r = azar(409); ruido(p, { grave: 60, agudo: 420, vol: 1, onda: (u) => 0.7 + 0.3 * sin(TAU * 7 * u) * sin(TAU * 3 * u), rnd: r }); nivela(p, 0.05); for (let k = 0; k < 90; k++) { const o = floor(r() * d.length), n = 40 + floor(r() * 260), v = 0.08 + 0.4 * r() ** 3; for (let i = 0; i < n; i++) d[(o + i) % d.length] += v * (r() * 2 - 1) * (1 - i / n) ** 2; } return nivela(p, 0.05); }
const GOLPE = 1 / 2.2; // s: el mismo ritmo que llevan los brazos
export const tambores = (semilla, f0) => () => { const p = pista(GOLPE * 32), r = azar(semilla); for (let i = 0; i < 64; i++) { const t = (i * GOLPE) / 2, fuerte = i % 8 === 0 || i % 8 === 3 || i % 8 === 6; golpea(p, t + 0.006 * r(), (fuerte ? f0 : f0 * 1.7) * (1 + 0.03 * r()), { vol: fuerte ? 0.9 : 0.35, dura: fuerte ? 0.5 : 0.2, baja: 0.7, piel: 0.5, rnd: r }); } return nivela(p, 0.07); };
// Fanfarria lenta en modo dórico, para el apagado del fuego
const MELODIA = [[62, 2], [65, 1], [67, 1], [69, 3], [67, 1], [65, 1], [64, 1], [62, 2], [60, 2], [62, 2], [69, 2], [71, 1], [72, 1], [74, 3], [72, 1], [69, 2], [67, 1], [65, 1], [62, 4]];
export function fanfarria() { const p = pista(CICLO, 22050), r = azar(419), u = 0.62; let t = 0.5; for (const [n, l] of MELODIA) { for (const [k, v] of [[1, 1], [0.5, 0.6], [1.003, 0.7], [1.5, 0.22]]) sopla(p, t + 0.015 * r(), l * u * 0.92, hz(n) * k, { tono: [1, 0.9, 0.75, 0.55, 0.35, 0.2, 0.12], vol: 0.09 * v, ataque: 0.05, cae: 0.14, vibra: 0.004, hz: 4.8, aire: 0.05, desde: 0.985, rnd: r }); t += l * u; } return nivela(p, 0.04); }
export function vasos() { const p = pista(10), r = azar(431); for (let i = 0; i < 34; i++) { const f = 1700 + 2600 * r(), t = r() * 10; for (const [k, v] of [[1, 1], [2.63, 0.4]]) sopla(p, t, 0.004, f * k, { tono: [1], vol: (0.1 + 0.25 * r() ** 2) * v, ataque: 0.001, cae: 0.1 + 0.18 * r(), vibra: 0 }); } return nivela(p, 0.03); }
// Aplausos: suben al apagarse el fuego y con la traca
export function ovacion() { const p = palmas(CICLO, { gente: 46, semilla: 433, sr: 22050 }), d = p.datos, n = d.length; for (let i = 0; i < n; i++) { const t = (i / n) * CICLO, e = (a, b) => max(0, min(1, (t - a) / 1.5, (b - t) / 2.5)); d[i] *= 0.02 + 0.8 * e(APAGA + 1, APAGA + 6) + e(FUEGOS[1] - 6, FUEGOS[1] + 5); } return nivela(p, 0.05); }
const c = (s) => { const r = ruta(s); return [(r[0][0] + r[1][0]) / 2, 1.2, 0]; };
export const sonidos = ({ tropa = c(-1), legion = c(1) } = {}) => [
  { id: 'castillo', crea: castillo, pos: [0, 45, -66], cerca: 95, vol: 1, eco: 0.55, compas: true },
  { id: 'fuego sagrado', crea: llama, pos: [pebetero[0], 3, pebetero[1]], cerca: 7, vol: 0.7 },
  { id: 'fanfarria', crea: fanfarria, pos: [0, 5, 28], cerca: 30, vol: 0.6, eco: 0.35, compas: true },
  { id: 'tropa', crea: tambores(439, 78), pos: tropa, cerca: 12, vol: 0.62, eco: 0.2, compas: true },
  { id: 'legión', crea: tambores(443, 66), pos: legion, cerca: 12, vol: 0.62, eco: 0.2, compas: true },
  { id: 'ovación', crea: ovacion, pos: [0, 1.6, 40], cerca: 24, vol: 0.5, compas: true },
  { id: 'público', crea: () => murmullo(12, { voces: 24, semilla: 449 }), pos: [0, 1.6, 40], cerca: 26, vol: 0.4, eco: 0.15 },
  { id: 'vía aníbal', crea: () => murmullo(11, { voces: 18, semilla: 457 }), pos: [-32, 1.6, -8], cerca: 18, vol: 0.4, eco: 0.1 },
  { id: 'vía scipión', crea: () => murmullo(13, { voces: 18, semilla: 461 }), pos: [32, 1.6, -8], cerca: 18, vol: 0.4, eco: 0.1 },
  { id: 'vasos', crea: vasos, pos: [36, 1.2, -20], cerca: 9, vol: 0.5 },
  { id: 'noche', crea: brisa, pos: [0, 14, 0], cerca: 70, vol: 0.2 },
];
