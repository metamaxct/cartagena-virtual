// Sonidos de la Velada Marítima, todos sintetizados: la megafonía con un vals, el público, los motores, el agua y, después, casi nada.
// El vals está compuesto para esta maqueta: no cita ninguna pieza conocida.
import { son } from './aire.js';
import { pista, nivela, sopla, golpea, palmas, ruido, azar } from './sonido.js';
import { agua } from './agua-sonido.js';
import { fase, hora, dato, TRIBUNA } from './velada-datos.js';
const { sin, max, min, exp, PI } = Math, TAU = 2 * PI, hz = (m) => 440 * 2 ** ((m - 69) / 12), sube = (a, b, x) => max(0, min(1, (x - a) / (b - a)));
const en = (...f) => () => (f.includes(fase(dato.t)) ? 1 : 0);
export const NEGRA = 0.4; // [nota, negras]; 0 es silencio. Treinta y dos compases de tres, en fa mayor
export const VALS = [[72, 2], [69, 1], [77, 3], [76, 1], [74, 1], [72, 1], [69, 3], [70, 2], [74, 1], [79, 3], [77, 1], [76, 1], [74, 1], [72, 3], [72, 2], [69, 1], [77, 3], [81, 2], [79, 1], [77, 1], [76, 1], [74, 1], [70, 1], [74, 1], [79, 1], [76, 2], [72, 1], [77, 3], [0, 3], [81, 3], [81, 1], [82, 1], [81, 1], [79, 3], [77, 3], [74, 3], [74, 1], [76, 1], [77, 1], [79, 3], [76, 3], [81, 3], [84, 2], [81, 1], [82, 2], [79, 1], [74, 3], [76, 1], [77, 1], [79, 1], [72, 2], [76, 1], [77, 3], [77, 2], [0, 1]];
export const compases = (l) => l.reduce((s, [, d]) => s + d, 0) / 3;
const F = [41, 57, 60, 65], Bb = [46, 58, 62, 65], C7 = [36, 58, 60, 64], Gm = [43, 58, 62, 67], Dm = [38, 57, 62, 65], ACORDES = [F, F, F, F, Bb, Gm, C7, F, F, F, F, Dm, Gm, C7, F, F, F, F, C7, Dm, Bb, Gm, C7, C7, F, F, Gm, Bb, C7, C7, F, F];
export function vals() {
  const p = pista(ACORDES.length * 3 * NEGRA, 22050), rnd = azar(1972), nota = (t, m, d, v, tono, a = 0.03, de = 1) => sopla(p, t + 0.01 * rnd(), max(0.1, d * NEGRA * 0.92), hz(m) * de, { tono, vol: v, ataque: a, cae: 0.12, vibra: 0.005, hz: 5.4, aire: 0.02, desde: 0.992, rnd }), CLA = [1, 0.12, 0.55, 0.1, 0.3, 0.05, 0.14], MET = [1, 0.72, 0.55, 0.36, 0.22, 0.12];
  let t = 0; for (const [m, d] of VALS) { if (m) { nota(t, m, d, 0.05, CLA, 0.03, 1); nota(t, m, d, 0.04, CLA, 0.035, 1.004); if (t >= 16 * 3 * NEGRA) { nota(t, m, d, 0.03, MET, 0.03, 0.998); nota(t, m - 12, d, 0.022, MET, 0.04); } } t += d * NEGRA; }
  ACORDES.forEach((a, i) => { const q = i * 3 * NEGRA; nota(q, i % 2 ? a[1] - 12 : a[0], 1.1, 0.08, [1, 0.5, 0.26, 0.1], 0.02); for (const k of [1, 2]) { for (const m of a.slice(1)) nota(q + k * NEGRA, m, 0.5, 0.016, [1, 0.5, 0.3, 0.14], 0.015); golpea(p, q + k * NEGRA, 240, { vol: 0.035, dura: 0.09, baja: 0.3, piel: 1.8, rnd }); } golpea(p, q, 62, { vol: 0.2, dura: 0.34, baja: 0.7, piel: 0.2, rnd }); });
  // Bocina de megafonía: sin graves y con los agudos cortados
  const { datos, sr } = p, A = 1 - exp((-TAU * 3200) / sr), G = 1 - exp((-TAU * 330) / sr); let a = 0, g = 0; for (let v = 0; v < 2; v++) for (let i = 0; i < datos.length; i++) { a += A * (datos[i] - a); g += G * (a - g); if (v) datos[i] = a - 0.86 * g; }
  return nivela(p, 0.05);
}
// Motor de lancha: explosiones de baja frecuencia, algo desiguales
export const motor = (f, semilla, rms = 0.03) => () => { const p = pista(9, 16000), r = azar(semilla), n = Math.round(9 * f); for (let i = 0; i < n; i++) golpea(p, (i / n) * 9 + 0.004 * r(), 74 + 10 * r(), { vol: 0.5 + 0.3 * r(), dura: 0.11, baja: 0.5, piel: 0.8, rnd: r }); ruido(p, { grave: 120, agudo: 700, vol: 0.25, rnd: r }); return nivela(p, rms); };
// Madera que cede. Dura 48 s, la quinta parte del ciclo, para que el último crujido caiga justo antes del negro
export function crujido() { const p = pista(48, 16000), r = azar(1993); for (const [t, v, n] of [[26.4, 0.22, 7], [33.2, 0.36, 9], [39.4, 0.6, 12], [44.3, 1, 20]]) { let s = t; for (let i = 0; i < n; i++) { golpea(p, s, 130 + 190 * r(), { vol: v * (0.35 + 0.4 * r()), dura: 0.09 + 0.1 * r(), baja: 0.25, piel: 1.5, rnd: r }); s += 0.03 + 0.09 * r() * (1 - i / n) + 0.02; } } return nivela(p, 0.016); }
// Sirena de dos tonos, lejos
export function sirena() { const p = pista(16, 16000), r = azar(1994); for (let i = 0; i < 10; i++) sopla(p, 0.6 + i * 0.72, 0.62, i % 2 ? 415 : 554, { tono: [1, 0.35, 0.2, 0.08], vol: 0.1 * (0.5 + 0.5 * sin((PI * (i + 1)) / 11)), ataque: 0.05, cae: 0.12, vibra: 0, rnd: r }); return nivela(p, 0.012); }
const antes = () => (fase(dato.t) === 'desfile' ? 1 : fase(dato.t) === 'escora' ? 1 - sube(137, 142, hora(dato.t)) : 0);
export const sonidos = () => [
  { id: 'megafonía', crea: vals, pos: [TRIBUNA.x + 6, 5, TRIBUNA.z], cerca: 26, vol: 0.5, eco: 0.35, nivel: antes },
  { id: 'público', crea: son.voces(20, 1973, 0.032), pos: [-22, 1.4, 35], cerca: 20, vol: 0.5, nivel: () => ({ desfile: 1, escora: 0.8, rescate: 0.3 }[fase(dato.t)] ?? 0) },
  { id: 'a bordo', crea: son.voces(8, 1974, 0.024), pos: () => [dato.rio?.[0] ?? 0, 4, dato.rio?.[1] ?? 55], cerca: 14, vol: 0.4, nivel: antes },
  { id: 'aplausos', crea: () => nivela(palmas(9, { gente: 90, semilla: 1975, sr: 22050 }), 0.022), pos: [TRIBUNA.x, 1.6, TRIBUNA.z], cerca: 18, vol: 0.4, nivel: en('desfile') },
  { id: 'crujido', crea: crujido, pos: [3, 1, 54], cerca: 30, vol: 0.7, compas: true, nivel: en('escora') },
  { id: 'lanchas', crea: motor(11, 1976, 0.024), pos: [0, -1, 70], cerca: 24, vol: 0.4, nivel: en('desfile', 'escora') },
  { id: 'rescate', crea: motor(17, 1977, 0.03), pos: [-6, -1, 56], cerca: 20, vol: 0.45, nivel: en('rescate') },
  { id: 'sirenas', crea: sirena, pos: [44, 2, 18], cerca: 24, vol: 0.3, eco: 0.5, nivel: en('rescate') },
  { id: 'dársena', crea: son.olas(1978, 0.03), pos: [0, -1, 50], cerca: 34, vol: 0.45 },
  { id: 'agua en la piedra', crea: () => agua({ segundos: 11, sr: 22050, semilla: 1979, densidad: 150, r0: 0.9, r1: 5, espuma: 0.4, golpes: 0.8, rms: 0.022 }), pos: [-10, -1.4, 40], cerca: 12, vol: 0.4 },
  { id: 'brisa', crea: son.brisa(1980), pos: [0, 14, 0], cerca: 60, vol: 0.35 },
];
