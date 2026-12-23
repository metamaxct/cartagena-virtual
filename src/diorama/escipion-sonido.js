// Sonidos del asalto, sintetizados: hachas en la puerta, piedras contra los escudos, el cuerno, pasos dentro del agua, la gente de los dos lados y el fuego.
import { pista, nivela, golpea, ruido, murmullo, azar } from './sonido.js';
import { orilla, agua as chorro } from './agua-sonido.js';
import { gaviotas } from './palacio-sonido.js';
import { cuerno } from './muralla-sonido.js';
import { AGUA, ESTE as E1, NORTE as N1, PUERTA as P, LOMA, HACHA, escalasN, escalasE } from './escipion-datos.js';
const { sin, exp, min, max, PI, floor } = Math, TAU = 2 * PI;
// Golpe sobre madera gruesa: un modo grave que se queda en la hoja y un chasquido
const tajo = (p, t, f, v, r) => { const { sr, datos: d } = p, o = floor(t * sr), n = floor(0.34 * sr); let a = 0; for (let i = 0; i < n; i++) { const s = i / sr; a += 0.45 * (r() * 2 - 1 - a); d[(o + i) % d.length] += v * min(1, i / 10) * (0.9 * sin(TAU * f * s) * exp(-15 * s) + 0.5 * sin(TAU * f * 2.4 * s) * exp(-34 * s) + 0.7 * a * exp(-150 * s)) * (1 - i / n); } };
export function hachas() { const p = pista(HACHA * 6, 22050), r = azar(911); for (let k = 0; k < 6; k++) for (const [f, h, v] of [[0, 128, 1], [0.5, 112, 0.85]]) tajo(p, (((k + 0.7 - f) * HACHA) % (HACHA * 6) + HACHA * 6) % (HACHA * 6), h * (1 + 0.05 * r()), v * (0.8 + 0.3 * r()), r); return nivela(p, 0.055); }
export function piedras() { const p = pista(14, 22050), r = azar(919); for (let i = 0; i < 26; i++) { const t = 13.6 * r(); if (r() < 0.6) tajo(p, t, 190 + 130 * r(), 0.35 + 0.5 * r(), r); else golpea(p, t, 80 + 50 * r(), { vol: 0.5, dura: 0.25, baja: 0.6, piel: 0.5, rnd: r }); } return nivela(p, 0.045); }
// Muchos pares de piernas en el agua: borbotones irregulares, no una corriente
export const vadean = () => chorro({ semilla: 101, segundos: 14, densidad: 380, r0: 1, r1: 12, fino: 1.4, golpes: 3, espuma: 0.9, rms: 0.06 });
export function pasos() { const p = pista(9, 22050), r = azar(929); for (let i = 0; i < 74; i++) golpea(p, 8.9 * r(), 95 + 60 * r(), { vol: 0.2 + 0.35 * r(), dura: 0.09, baja: 0.4, piel: 0.7, rnd: r }); return nivela(p, 0.035); }
export function hoguera() { const p = pista(11, 22050), r = azar(937), { sr, datos: d } = p; ruido(p, { grave: 90, agudo: 480, vol: 0.5, onda: (u) => 0.7 + 0.3 * sin(TAU * 5 * u) * sin(TAU * 3 * u), rnd: r }); for (let k = 0; k < 60; k++) { const o = floor(r() * d.length), n = floor((0.004 + 0.02 * r()) * sr), v = 0.4 + 1.2 * r() ** 3; for (let i = 0; i < n; i++) d[(o + i) % d.length] += v * (r() * 2 - 1) * exp((-5 * i) / n) * min(1, i / 6); } return nivela(p, 0.035); }
export const asalto = () => nivela(murmullo(12, { voces: 34, semilla: 941 }), 0.06), defensa = () => nivela(murmullo(11, { voces: 20, semilla: 947 }), 0.055), porton = () => nivela(murmullo(9, { voces: 9, semilla: 953 }), 0.05); void max;
export const sonidos = () => [
  { id: 'asalto', crea: asalto, pos: [9, 2.5, 14], cerca: 18, vol: 0.55 },
  { id: 'defensores', crea: defensa, pos: [-2, E1.ronda + 1.6, 4], cerca: 12, vol: 0.5 },
  { id: 'puerta por dentro', crea: porton, pos: [-3, 2.6, P.zc], cerca: 6, vol: 0.45 },
  { id: 'hachas', crea: hachas, pos: [1, 2.6, P.zc], cerca: 11, vol: 0.75, compas: true },
  { id: 'piedras', crea: piedras, pos: [3, 2.5, escalasE[1].z], cerca: 11, vol: 0.5 },
  { id: 'vado', crea: vadean, pos: [-6, AGUA, -30], cerca: 15, vol: 0.65 },
  { id: 'pasos en la ronda', crea: pasos, pos: [escalasN[0].x + 1, N1.ronda, -13.4], cerca: 7, vol: 0.5 },
  { id: 'cuerno', crea: cuerno, pos: [LOMA.x + 1, 5, LOMA.z - 2], cerca: 16, vol: 0.35 },
  { id: 'laguna', crea: orilla, pos: [30, AGUA, -30], cerca: 18, vol: 0.35 },
  { id: 'hoguera', crea: hoguera, pos: [57, 2, 22], cerca: 7, vol: 0.5 },
  { id: 'gaviotas', crea: gaviotas, pos: [0, 18, -44], cerca: 36, vol: 0.2 },
];
