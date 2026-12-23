// Sonidos de la visita, todos sintetizados: pasos en la grada y en el museo, voces, escaleras mecánicas, vencejos, campana y ciudad.
import { pista, nivela, sopla, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { PLAZA, SALA2, CORREDOR, CALLE, IGLESIA } from './museo-datos.js';
const { sin, PI, max } = Math;
export function escaleraMecanica() { const p = pista(12), r = azar(701); ruido(p, { grave: 60, agudo: 240, vol: 0.8, onda: (u) => 0.9 + 0.1 * sin(2 * PI * 24 * u), rnd: r }); ruido(p, { grave: 700, agudo: 2100, vol: 0.12, onda: (u) => 0.5 + 0.5 * max(0, sin(2 * PI * 36 * u)) ** 3, rnd: r }); return nivela(p, 0.04); }
export function vencejos() { const p = pista(13), r = azar(709); for (let i = 0; i < 26; i++) { const t = r() * 12.2, f = 5200 + 1500 * r(), v = 0.05 + 0.2 * r() ** 2, n = 7 + ((r() * 9) | 0); for (let k = 0; k < n; k++) sopla(p, t + k * 0.034, 0.022, f * (1 - 0.018 * k), { tono: [1, 0.25], vol: v * sin((PI * (k + 0.6)) / (n + 0.2)), ataque: 0.004, cae: 0.012, vibra: 0, rnd: r }); } return nivela(p, 0.03); }
export function pasos(semilla, { cada = 0.13, grava = 0.5, largo = 11 } = {}) { const p = pista(largo), r = azar(semilla); for (let t = 0.05; t < largo - 0.3; t += cada * (0.5 + r())) { golpea(p, t, 95 + 70 * r(), { vol: 0.1 + 0.16 * r(), dura: 0.07, baja: 0.5, piel: grava, rnd: r }); if (r() < 0.6) golpea(p, t + 0.07, 240 + 160 * r(), { vol: 0.05 + 0.05 * r(), dura: 0.04, baja: 0.7, piel: 0.8, rnd: r }); } return nivela(p, 0.03); }
export function disparos() { const p = pista(17), r = azar(719); for (const t of [1.2, 1.9, 5.6, 9.3, 9.75, 14.1]) for (const [d, f] of [[0, 2600], [0.055, 1900]]) golpea(p, t + d, f, { vol: 0.3, dura: 0.018, baja: 0.8, piel: 0.9, rnd: r }); return nivela(p, 0.012); }
export function trafico() { const p = pista(16), r = azar(727); ruido(p, { grave: 45, agudo: 420, vol: 1, onda: (u) => 0.45 + 0.55 * max(0, sin(2 * PI * u + 1) * sin(4 * PI * u)) ** 0.8, rnd: r }); return nivela(p, 0.035); }
export const sonidos = () => [
  { id: 'gradas', crea: () => murmullo(13, { voces: 16, semilla: 733 }), pos: [0, 4, 16], cerca: 22, vol: 0.4, eco: 0.14 },
  { id: 'guia', crea: () => murmullo(9, { voces: 2, semilla: 739 }), pos: [3.4, 1.6, 2.6], cerca: 7, vol: 0.5, eco: 0.2 },
  { id: 'pasosGrada', crea: () => pasos(743), pos: [6, 6, 24], cerca: 16, vol: 0.4 },
  { id: 'fotos', crea: disparos, pos: [-4, 1.6, 4], cerca: 9, vol: 0.4 },
  { id: 'vencejos', crea: vencejos, pos: [-24, 30, 20], cerca: 46, vol: 0.34, eco: 0.12 },
  { id: 'brisa', crea: brisa, pos: [10, 18, 48], cerca: 60, vol: 0.26 },
  { id: 'salas', crea: () => murmullo(12, { voces: 12, semilla: 751 }), pos: [-98, PLAZA + 3, 22], cerca: 12, vol: 0.42, eco: 0.5 },
  { id: 'altares', crea: () => pasos(757, { cada: 0.3, grava: 0.15 }), pos: [-98, SALA2 + 1, 22], cerca: 9, vol: 0.45, eco: 0.55 },
  { id: 'escaleras', crea: escaleraMecanica, pos: [-89.4, -5, 23], cerca: 10, vol: 0.4, eco: 0.2 },
  { id: 'corredor', crea: () => pasos(761, { cada: 0.36, grava: 0.2 }), pos: [-68, CORREDOR + 1, 19], cerca: 9, vol: 0.45, eco: 0.6 },
  { id: 'iglesia', crea: () => murmullo(10, { voces: 5, semilla: 769 }), pos: [-54, IGLESIA + 1.6, 25], cerca: 10, vol: 0.32, eco: 0.15 },
  { id: 'plaza', crea: () => murmullo(14, { voces: 22, semilla: 773 }), pos: [-165, PLAZA + 1.6, 26], cerca: 18, vol: 0.4, eco: 0.08 },
  { id: 'ciudad', crea: trafico, pos: [-150, CALLE, 60], cerca: 70, vol: 0.22 },
];
