// Sonidos del puerto y de El Batel, todos sintetizados. La pieza de concierto está compuesta para esta maqueta.
import { pista, nivela, sopla, golpea, ruido, murmullo, palmas, azar } from './sonido.js';
import { orilla } from './agua-sonido.js';
import { gaviotas } from './palacio-sonido.js';
import { brisa } from './teatro-sonido.js';
import { CICLO, director, crucero, terraza } from './batel-datos.js';
const { max, min, sin, PI, round } = Math, hz = (n) => 440 * 2 ** ((n - 69) / 12);
export const PULSO = 0.75, COMPASES = 28; // 84 s de música y 12 de aplausos y silencio
// Un acorde por compás (4 pulsos); melodía en [nota, pulsos]
const ACORDES = [[38, 57, 62, 65], [43, 58, 62, 67], [36, 55, 60, 64], [41, 57, 60, 65], [46, 58, 62, 65], [43, 55, 62, 67], [45, 57, 61, 64], [45, 55, 61, 64], [38, 57, 62, 65], [48, 55, 60, 64], [46, 58, 62, 65], [41, 57, 60, 65], [43, 58, 62, 67], [38, 57, 62, 65], [45, 57, 61, 67], [38, 57, 62, 66], [43, 59, 62, 67], [48, 60, 64, 67], [41, 57, 60, 65], [46, 58, 62, 65], [40, 55, 58, 64], [45, 57, 61, 64], [38, 57, 62, 65], [46, 58, 62, 65], [43, 58, 62, 67], [45, 57, 61, 67], [38, 57, 62, 66], [38, 57, 62, 66]];
const MELODIA = [[69, 2], [74, 1.5], [72, 0.5], [70, 2], [67, 2], [67, 1], [69, 0.5], [70, 0.5], [72, 2], [69, 3], [65, 1], [70, 1.5], [69, 0.5], [67, 1], [65, 1], [67, 1], [70, 1], [74, 2], [73, 2], [76, 1], [73, 1], [69, 3], [0, 1], [77, 2], [76, 1], [74, 1], [76, 1.5], [74, 0.5], [72, 2], [74, 2], [70, 1], [72, 1], [72, 1], [69, 3], [70, 1], [74, 1], [79, 2], [77, 1.5], [76, 0.5], [74, 2], [76, 1], [73, 1], [70, 1], [67, 1], [66, 2], [69, 2], [71, 1], [74, 1], [79, 2], [76, 2], [72, 1], [76, 1], [77, 2], [72, 2], [74, 1], [77, 1], [82, 2], [79, 1], [76, 1], [70, 2], [73, 1], [76, 1], [81, 2], [77, 2], [74, 2], [70, 1], [74, 1], [77, 2], [79, 1.5], [77, 0.5], [74, 1], [70, 1], [76, 2], [73, 2], [74, 4], [78, 1], [74, 1], [69, 2]];
export function concierto() {
  const p = pista(CICLO, 22050), r = azar(601), cuerda = (n, t, d, v, at = 0.12) => { for (const e of [0.996, 1.003]) sopla(p, t + 0.02 * r(), d, hz(n) * e, { tono: [1, 0.72, 0.5, 0.36, 0.24, 0.17, 0.11, 0.07], vol: v, ataque: at, cae: 0.28, vibra: 0.0045, hz: 5.3 + 0.6 * r(), aire: 0.02, rnd: r }); };
  const fuerza = (i) => (i < 8 ? 0.62 + 0.03 * i : i < 16 ? 0.8 : i < 24 ? 1 : 1 - 0.12 * (i - 24));
  ACORDES.forEach((a, i) => { const t = 0.4 + i * 4 * PULSO, f = fuerza(i), d = 4 * PULSO * 0.97; cuerda(a[0], t, d, 0.17 * f, 0.16); cuerda(a[0] + 12, t, d, 0.09 * f, 0.2); for (const n of a.slice(1)) cuerda(n, t, d, 0.055 * f, 0.25); if (i >= 8) for (let k = 0; k < 8; k++) { const n = [a[1], a[2], a[3], a[2]][k % 4] + 12; sopla(p, t + k * PULSO * 0.5, PULSO * 0.42, hz(n), { tono: [1, 0.12, 0.3, 0.06], vol: 0.035 * f, ataque: 0.03, cae: 0.1, vibra: 0.002, aire: 0.05, rnd: r }); } if (i === 15 || i === 23 || i >= 26) for (let k = 0; k < 10; k++) golpea(p, t + k * 0.13, hz(38), { vol: 0.07 + 0.012 * k, dura: 0.5, baja: 0.2, piel: 0.1, rnd: r }); });
  let t = 0.4; for (const [n, d] of MELODIA) { const f = fuerza((t / (4 * PULSO)) | 0); if (n) { cuerda(n, t, d * PULSO * 0.98, 0.12 * f, 0.07); if (t > 48) cuerda(n + 12, t, d * PULSO * 0.98, 0.035 * f, 0.09); } t += d * PULSO; } return nivela(p, 0.07);
}
export function aplauso() { const p = palmas(CICLO, { gente: 60, semilla: 613, sr: 22050 }), d = p.datos, n = d.length; for (let i = 0; i < n; i++) { const u = (i / n) * CICLO; d[i] *= max(0, min(1, (u - 85) / 1, (CICLO - 1 - u) / 2.5)); } return nivela(p, 0.05); }
export function drizas() { const p = pista(14), r = azar(617); for (let i = 0; i < 46; i++) { const t = r() * 13.4, f = 1500 + 1500 * r(); for (const [k, v] of [[1, 1], [2.71, 0.5], [5.2, 0.2]]) sopla(p, t, 0.003, f * k, { tono: [1], vol: (0.05 + 0.2 * r() ** 2) * v, ataque: 0.001, cae: 0.14 + 0.2 * r(), vibra: 0, rnd: r }); } return nivela(p, 0.022); }
export function paladas() { const T = 2.3, p = pista(T * 6), r = azar(619); for (let i = 0; i < 6; i++) { golpea(p, i * T + 0.05, 170, { vol: 0.5, dura: 0.12, baja: 0.4, piel: 0.6, rnd: r }); golpea(p, i * T + 1.2, 120, { vol: 0.35, dura: 0.1, baja: 0.4, piel: 0.5, rnd: r }); } ruido(p, { grave: 500, agudo: 3600, vol: 0.5, onda: (u) => max(0, sin(((u * 6) % 1) * 2 * PI)) ** 2, rnd: r }); return nivela(p, 0.05); }
export function maquinas() { const p = pista(12), r = azar(631); ruido(p, { grave: 40, agudo: 180, vol: 1, onda: (u) => 0.9 + 0.1 * sin(2 * PI * 5 * u), rnd: r }); return nivela(p, 0.05); }
void round;
export const sonidos = ({ batel = [69, 0, 50] } = {}) => [
  { id: 'concierto', crea: concierto, pos: [director[0] + 4, director[1] + 1, director[2]], cerca: 16, vol: 1, eco: 0.5, compas: true },
  { id: 'aplausos', crea: aplauso, pos: [64, 0, director[2]], cerca: 14, vol: 0.8, eco: 0.3, compas: true },
  { id: 'agua', crea: orilla, pos: [0, -1, 9], cerca: 34, vol: 0.55 },
  { id: 'drizas', crea: drizas, pos: [-30, 7, 30], cerca: 26, vol: 0.5 },
  { id: 'gaviotas', crea: gaviotas, pos: [10, 14, 40], cerca: 60, vol: 0.35, eco: 0.2 },
  { id: 'remos', crea: paladas, pos: batel, cerca: 7, vol: 0.6, compas: true },
  { id: 'paseo', crea: () => murmullo(12, { voces: 18, semilla: 641 }), pos: [-60, 1.6, -14], cerca: 26, vol: 0.32, eco: 0.08 },
  { id: 'terraza', crea: () => murmullo(11, { voces: 14, semilla: 643 }), pos: [terraza[2][0], 1.4, -22], cerca: 13, vol: 0.42, eco: 0.08 },
  { id: 'crucero', crea: maquinas, pos: [crucero.x, 6, crucero.z], cerca: 32, vol: 0.4 },
  { id: 'brisa', crea: brisa, pos: [0, 16, 20], cerca: 90, vol: 0.24 },
];
