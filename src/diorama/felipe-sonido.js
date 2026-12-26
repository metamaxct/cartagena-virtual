// Sonidos de la obra en 1576, sintetizados: pisones, voces, picos, molinos, el fuego del horno, pájaros y el viento.
import { son } from './aire.js';
import { MOLINOS, HORNO, suelo } from './felipe-datos.js';
export const sonidos = () => [
  { id: 'pisones', crea: son.golpes(0.8, 10, 62, 1576, { filo: 0.1, rms: 0.045 }), pos: [17, 7.6, -2], cerca: 10, vol: 0.6 },
  { id: 'picos', crea: son.golpes(1.4, 8, 240, 1577, { filo: 0.5, rms: 0.03 }), pos: [32, 1, -2], cerca: 9, vol: 0.45 },
  { id: 'obra', crea: son.voces(7, 1578, 0.026), pos: [18, 4, 3], cerca: 12, vol: 0.4 },
  { id: 'horno', crea: son.fuego(1579), pos: [HORNO.x - 2.4, suelo(HORNO.x, HORNO.z) + 1.4, HORNO.z], cerca: 7, vol: 0.5 },
  { id: 'aspas', crea: son.brisa(1580), pos: [MOLINOS[1].x, suelo(MOLINOS[1].x, MOLINOS[1].z) + 6, MOLINOS[1].z], cerca: 12, vol: 0.5 },
  { id: 'pajaros', crea: son.pajaros(1581), pos: [-24, 2, 28], cerca: 18, vol: 0.45 },
  { id: 'brisa', crea: son.brisa(1582), pos: [0, 14, 0], cerca: 50, vol: 0.35 },
];
