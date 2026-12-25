// Sonidos de Escombreras hacia 1960, sintetizados: el soplo de los hornos y la antorcha, el zumbido de la central, el poblado y la playa.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
import { pista, nivela, ruido, azar } from './sonido.js';
const TAU = Math.PI * 2;
// Zumbido grave de turbina: 50 Hz y sus armónicos, con el aire de la sala
const turbina = () => { const p = pista(6), d = p.datos; for (let i = 0; i < d.length; i++) { const t = i / p.sr; d[i] += 0.3 * Math.sin(TAU * 50 * t) + 0.2 * Math.sin(TAU * 100 * t) + 0.07 * Math.sin(TAU * 150 * t) + 0.05 * Math.sin(TAU * 300 * t) * (1 + 0.3 * Math.sin((TAU * t) / 3)); } ruido(p, { grave: 300, agudo: 1400, vol: 0.25, rnd: azar(1960) }); return nivela(p, 0.028); };
// Soplo continuo de los quemadores: ruido grave que respira, sin chasquidos de leña
const soplo = (semilla, agudo) => () => { const p = pista(8); ruido(p, { grave: 50, agudo, vol: 0.7, onda: (u) => 0.75 + 0.15 * Math.sin(TAU * 3 * u) + 0.1 * Math.sin(TAU * 7 * u + 1), rnd: azar(semilla) }); return nivela(p, 0.032); };
export const sonidos = () => [
  { id: 'horno', crea: soplo(1951, 340), pos: [-46, 6, -15], cerca: 11, vol: 0.5 },
  { id: 'antorcha', crea: soplo(1952, 620), pos: [-14, 36, -53], cerca: 12, vol: 0.45 },
  { id: 'turbina', crea: turbina, pos: [44, 6, -8], cerca: 13, vol: 0.5 },
  { id: 'recreo', crea: son.voces(9, 1953, 0.03), pos: [46, 4, -37], cerca: 9, vol: 0.45 },
  { id: 'playa', crea: son.olas(1954), pos: [-60, 0, 27], cerca: 17, vol: 0.6 },
  { id: 'jabegueros', crea: son.voces(4, 1955, 0.024), pos: [-62, 3, 17], cerca: 8, vol: 0.4 },
  { id: 'muelle', crea: son.olas(1956), pos: [0, 0, 62], cerca: 18, vol: 0.5 },
  { id: 'gaviotas', crea: gaviotas, pos: [-44, 14, 40], cerca: 20, vol: 0.3 },
  { id: 'viento', crea: son.brisa(1957), pos: [10, 30, -20], cerca: 60, vol: 0.4 },
];
