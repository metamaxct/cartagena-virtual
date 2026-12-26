// Sonidos sintetizados: rumor de la gente, tambores de la banda, el rezo, la voz del orador, el agua del muelle y la campana de a bordo.
import { son } from './aire.js';
import { fase, dato } from './cavite-datos.js';
const en = (...f) => () => (f.includes(fase(dato.t)) ? 1 : 0);
export const sonidos = () => [
  { id: 'gentio', crea: son.voces(18, 1923, 0.03), pos: [0, 1.6, -40], cerca: 20, vol: 0.5 },
  { id: 'publico', crea: son.voces(9, 1924, 0.022), pos: [30, 1.6, -8], cerca: 14, vol: 0.4 },
  { id: 'rezo', crea: son.voces(2, 1925, 0.016), pos: [0, 1.8, -9], cerca: 7, vol: 0.4, nivel: en('misa') },
  { id: 'campanilla', crea: son.campana(1320, 14, 3, 1926, 0.018), pos: [0, 1.4, -8.6], cerca: 9, vol: 0.35, nivel: en('misa') },
  { id: 'tambores', crea: son.golpes(0.56, 10, 160, 1927, { filo: 0.35, rms: 0.028 }), pos: [19.8, 1.1, 1], cerca: 12, vol: 0.4, nivel: en('medallas') },
  { id: 'medallas', crea: son.voces(3, 1928, 0.016), pos: [4, 1.6, -17.8], cerca: 7, vol: 0.4, nivel: en('medallas') },
  { id: 'orador', crea: son.voces(1, 1929, 0.022), pos: [-12.6, 1.6, -14.6], cerca: 9, vol: 0.45, nivel: en('ofrenda') },
  { id: 'muelle', crea: son.olas(1930, 0.03), pos: [0, -1, 44], cerca: 30, vol: 0.5 },
  { id: 'abordo', crea: son.campana(780, 26, 2, 1931, 0.02), pos: [20, 8, 62], cerca: 26, vol: 0.35 },
  { id: 'brisa', crea: son.brisa(1932), pos: [0, 14, 0], cerca: 60, vol: 0.45 },
];
