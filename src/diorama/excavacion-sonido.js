// Sonidos de un solar que se excava a mano, sintetizados: paletines, un pico, voces bajas, agua en los barreños, palomas y el rumor de la ciudad.
import { son } from './aire.js';
export const sonidos = () => [
  { id: 'paletin', crea: son.golpes(0.55, 14, 2300, 1990, { filo: 0.7, rms: 0.014 }), pos: [7.6, 0.5, 0.4], cerca: 5, vol: 0.4 },
  { id: 'paletin2', crea: son.golpes(0.7, 12, 1900, 1991, { filo: 0.7, rms: 0.013 }), pos: [-7, 3.4, -5], cerca: 7, vol: 0.38 },
  { id: 'pico', crea: son.golpes(1.5, 7, 420, 1992, { filo: 0.4, rms: 0.024 }), pos: [9.2, 0.6, -7.4], cerca: 9, vol: 0.4 },
  { id: 'equipo', crea: son.voces(3, 1993, 0.018), pos: [7.6, 1.6, 0], cerca: 6, vol: 0.3 },
  { id: 'vecinos', crea: son.voces(4, 1994, 0.02), pos: [5, 3.2, 16], cerca: 8, vol: 0.34 },
  { id: 'mesas', crea: son.voces(2, 1995, 0.016), pos: [-18.6, 3, 19.6], cerca: 7, vol: 0.28 },
  { id: 'pajaros', crea: son.pajaros(1996), pos: [46, 24, -14], cerca: 30, vol: 0.3 },
  { id: 'viento', crea: son.brisa(1997), pos: [0, 18, -10], cerca: 70, vol: 0.45 },
];
