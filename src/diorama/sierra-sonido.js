// Sonidos de la sierra hacia 1880, sintetizados: picos, voces de la gavia, la máquina, el agua de las cribas, el horno y el viento.
import { son } from './aire.js';
import { pista, nivela, ruido, golpea, azar } from './sonido.js';
import { P2, N2, CASA, T1, LAVA, HORNOS } from './sierra-datos.js';
const { max, sin, PI } = Math;
const maquina = () => { const p = pista(8), r = azar(1874); ruido(p, { grave: 90, agudo: 900, vol: 0.7, onda: (u) => 0.12 + 0.88 * max(0, sin(2 * PI * 12 * u)) ** 3, rnd: r }); for (let i = 0; i < 12; i++) golpea(p, i * (8 / 12) + 0.05, 74, { vol: 0.35, dura: 0.1, baja: 0.6, piel: 0.8, rnd: r }); return nivela(p, 0.036); };
const agua = () => { const p = pista(6), r = azar(1868); ruido(p, { grave: 420, agudo: 2600, vol: 0.6, onda: (u) => 0.25 + 0.75 * max(0, sin(2 * PI * 4 * u)) ** 1.4, rnd: r }); return nivela(p, 0.03); };
export const sonidos = () => [
  { id: 'picos', crea: son.golpes(1.5, 8, 210, 1880, { filo: 0.5, rms: 0.032 }), pos: [24, N2 + 1, -2], cerca: 9, vol: 0.55 },
  { id: 'gavia', crea: son.voces(6, 1878, 0.022), pos: [2, N2 + 1, -1.5], cerca: 9, vol: 0.4 },
  { id: 'maquina', crea: maquina, pos: [CASA.x, T1 + 2, CASA.z], cerca: 11, vol: 0.55 },
  { id: 'cribas', crea: agua, pos: [LAVA[1][0], 4, LAVA[1][1]], cerca: 8, vol: 0.5 },
  { id: 'horno', crea: son.fuego(1846), pos: [HORNOS[0][0] + 3, 1.5, -9], cerca: 9, vol: 0.55 },
  { id: 'pueblo', crea: son.voces(5, 1860, 0.024), pos: [18, 3, -27], cerca: 10, vol: 0.4 },
  { id: 'brisa', crea: son.brisa(1881), pos: [-10, 16, -20], cerca: 50, vol: 0.4 },
]; void P2;
