// Sonidos de la plaza, sintetizados: conversación en las terrazas, hojas y pájaros en los ficus y la campana del convento.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
export const sonidos = () => [
  { id: 'terraza', crea: son.voces(8, 4301, 0.026), pos: [20, 1.4, -4], cerca: 9, vol: 0.45 },
  { id: 'terraza2', crea: son.voces(6, 4303, 0.026), pos: [-12, 1.4, 16], cerca: 8, vol: 0.4 },
  { id: 'pajaros', crea: son.pajaros(4305), pos: [-33, 11, 0], cerca: 14, vol: 0.55 },
  { id: 'pajaros2', crea: son.pajaros(4307), pos: [4, 11, -13], cerca: 14, vol: 0.5 },
  { id: 'gaviotas', crea: gaviotas, pos: [30, 26, 30], cerca: 20, vol: 0.3 },
  { id: 'hojas', crea: son.brisa(4309), pos: [-10, 10, -5], cerca: 34, vol: 0.5 },
];
