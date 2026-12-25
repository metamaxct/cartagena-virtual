// Sonidos de la cueva y la playa, sintetizados: olas, lumbre, piedra contra piedra y viento en lo alto.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
export const sonidos = () => [
  { id: 'olas', crea: son.olas(1151), pos: [2, 0, 13], cerca: 14, vol: 0.65 },
  { id: 'rocas', crea: son.olas(1152), pos: [14, 0, 15], cerca: 9, vol: 0.5 },
  { id: 'lumbre', crea: son.fuego(1153), pos: [-1.6, 1.8, -2.2], cerca: 5, vol: 0.55 },
  { id: 'talla', crea: son.golpes(0.85, 9, 1700, 1154, { filo: 1, rms: 0.03 }), pos: [-4.7, 2, -4.4], cerca: 5, vol: 0.35 },
  { id: 'gaviotas', crea: gaviotas, pos: [-12, 9, 16], cerca: 16, vol: 0.28 },
  { id: 'viento', crea: son.brisa(1155), pos: [-12, 13, -11], cerca: 26, vol: 0.4 },
];
