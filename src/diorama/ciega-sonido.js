// Sonidos de la necrópolis, sintetizados: la flauta del entierro, el cincel, la pira, las voces, los pájaros y el camino.
import { tibia } from './foro-sonido.js';
import { cascos } from './minas-sonido.js';
import { son } from './aire.js';
import { QUEMA, CALENA, FAMILIA, TALLER } from './ciega-datos.js';
export const sonidos = () => [
  { id: 'flauta', crea: tibia, pos: [CALENA[0], 1.5, CALENA[1] + 3], cerca: 6, vol: 0.4 },
  { id: 'cincel', crea: son.golpes(1.1, 9, 620, 3001, { filo: 0.5, rms: 0.035 }), pos: [TALLER[0], 1, TALLER[1]], cerca: 5, vol: 0.5 },
  { id: 'pira', crea: son.fuego(3011), pos: [QUEMA[0], 1, QUEMA[1]], cerca: 6, vol: 0.6 },
  { id: 'comida', crea: son.voces(6, 3017), pos: [FAMILIA.x, 1.2, FAMILIA.z], cerca: 6, vol: 0.5 },
  { id: 'camino', crea: son.voces(4, 3019, 0.026), pos: [12, 1.5, -4], cerca: 9, vol: 0.4 },
  { id: 'mula', crea: cascos, pos: [7.4, 0.5, -3], cerca: 4, vol: 0.18 },
  { id: 'pájaros', crea: son.pajaros(3023), pos: [-10, 7, -10], cerca: 14, vol: 0.5 },
  { id: 'aire', crea: son.brisa(3037), pos: [0, 8, 0], cerca: 26, vol: 0.5 },
];
