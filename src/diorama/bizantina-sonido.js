// Sonidos del barrio bizantino, sintetizados.
import { son } from './aire.js';
import { gallinas } from './casas-sonido.js';
import { gaviotas } from './palacio-sonido.js';
import { cascos } from './minas-sonido.js';
export const sonidos = () => [
  { id: 'plaza', crea: son.voces(8, 3101), pos: [-0.5, 1.5, 13.5], cerca: 6, vol: 0.5 },
  { id: 'callejón', crea: son.voces(4, 3103, 0.026), pos: [0, 3, 4.6], cerca: 6, vol: 0.4 },
  { id: 'muela', crea: son.golpes(0.65, 13, 190, 3107, { rms: 0.028 }), pos: [6, 1, 9], cerca: 3.5, vol: 0.45 },
  { id: 'hogar', crea: son.fuego(3109), pos: [-6.5, 1, 9], cerca: 4, vol: 0.35 },
  { id: 'gallinas', crea: gallinas, pos: [-13, 2.2, 9], cerca: 4, vol: 0.4 },
  { id: 'burro', crea: cascos, pos: [-4.6, 0.5, 12.7], cerca: 3, vol: 0.18 },
  { id: 'gaviotas', crea: gaviotas, pos: [0, 14, 22], cerca: 16, vol: 0.4 },
  { id: 'aire', crea: son.brisa(3119), pos: [0, 9, 0], cerca: 24, vol: 0.45 },
];
