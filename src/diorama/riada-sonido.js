// Sonidos sintetizados: el agua que corre, la lluvia, la campana a rebato, voces desde los balcones y los remos.
import { son } from './aire.js';
import { pista, nivela, ruido, azar } from './sonido.js';
import { dato, llueve, AGUA } from './riada-datos.js';
import { CAMPANA } from './riada-obra.js';
const { sin, PI } = Math, TAU = 2 * PI;
const corre = (s) => () => { const p = pista(13), r = azar(s); ruido(p, { grave: 120, agudo: 900, vol: 0.8, onda: (u) => 0.62 + 0.2 * sin(u * 3 * TAU) + 0.14 * sin(u * 7 * TAU + 2), rnd: r }); ruido(p, { grave: 900, agudo: 3200, vol: 0.25, onda: (u) => 0.4 + 0.3 * sin(u * 5 * TAU + 1) + 0.2 * sin(u * 11 * TAU), rnd: r }); return nivela(p, 0.045); };
const cae = (s) => () => { const p = pista(11), r = azar(s); ruido(p, { grave: 700, agudo: 7000, vol: 0.8, onda: (u) => 0.75 + 0.15 * sin(u * 2 * TAU) + 0.08 * sin(u * 9 * TAU), rnd: r }); return nivela(p, 0.04); };
export const sonidos = () => [
  { id: 'agua', crea: corre(1919), pos: [-6, AGUA, 2], cerca: 34, vol: 0.55 },
  { id: 'lluvia', crea: cae(1920), pos: [0, 10, 0], cerca: 60, vol: 0.5, nivel: () => llueve(dato.t) },
  { id: 'rebato', crea: son.campana(392, 0.85, 14, 1921, 0.05), pos: [CAMPANA.x, CAMPANA.y, CAMPANA.z], cerca: 30, vol: 0.6 },
  { id: 'iglesia', crea: son.voces(16, 1922, 0.035), pos: [13, 6, -7], cerca: 15, vol: 0.5 },
  { id: 'balcones', crea: son.voces(6, 1923, 0.028), pos: [-10, 6, -5], cerca: 14, vol: 0.45 },
  { id: 'remos', crea: son.golpes(3, 4, 120, 1924, { rms: 0.022 }), pos: [-4, AGUA, 2], cerca: 14, vol: 0.4 },
];
