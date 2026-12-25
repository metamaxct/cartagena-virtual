// Sonidos de la plaza del Icue, sintetizados: la fuente, las terrazas y la brisa.
import { son } from './aire.js';
import { cano } from './agua-sonido.js';
import { gaviotas } from './palacio-sonido.js';
export const sonidos = () => [
  { id: 'fuente', crea: cano, pos: [0, 0.8, 0.8], cerca: 4, vol: 0.5 },
  { id: 'terraza', crea: son.voces(8, 4401, 0.026), pos: [-7.8, 1.4, 0], cerca: 7, vol: 0.45 },
  { id: 'calle', crea: son.voces(5, 4403, 0.024), pos: [12, 1.4, 14], cerca: 8, vol: 0.38 },
  { id: 'pajaros', crea: son.pajaros(4405), pos: [-5, 4, 9], cerca: 9, vol: 0.4 },
  { id: 'gaviotas', crea: gaviotas, pos: [0, 26, 30], cerca: 20, vol: 0.28 },
  { id: 'aire', crea: son.brisa(4407), pos: [0, 12, 0], cerca: 30, vol: 0.4 },
];
