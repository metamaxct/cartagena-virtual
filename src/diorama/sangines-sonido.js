// Sonidos de una fiesta en el campo, todos sintetizados: la campana, la gente, la maceta del albañil, las bestias y el aire del monte. No hay canto: se ha preferido no inventarlo.
import { son } from './aire.js';
export const sonidos = () => [
  { id: 'campana', crea: son.campana(392, 1.5, 8, 1612, 0.045), pos: [-9.8, 13, -6], cerca: 24, vol: 0.42 },
  { id: 'gente', crea: son.voces(6, 1613, 0.026), pos: [4, 2, 30], cerca: 14, vol: 0.4 },
  { id: 'hospederia', crea: son.voces(3, 1614, 0.02), pos: [27, 2, 16], cerca: 8, vol: 0.3 },
  { id: 'obra', crea: son.golpes(1.5, 7, 640, 1615, { filo: 0.35, rms: 0.022 }), pos: [18, 5, -4], cerca: 8, vol: 0.34 },
  { id: 'azada', crea: son.golpes(1.9, 6, 170, 1616, { rms: 0.022 }), pos: [15, 1, -24], cerca: 7, vol: 0.34 },
  { id: 'pajaros', crea: son.pajaros(1617), pos: [14, 4, -30], cerca: 30, vol: 0.34 },
  { id: 'monte', crea: son.pajaros(1618), pos: [62, 16, 0], cerca: 26, vol: 0.24 },
  { id: 'viento', crea: son.brisa(1619), pos: [0, 18, 0], cerca: 80, vol: 0.5 },
];
