// Sonidos de la fábrica, sintetizados: olas, cuchillos sobre la tabla, voces, el horno y las gaviotas.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
export const sonidos = () => [
  { id: 'mar', crea: son.olas(4001), pos: [-10, 0, 20], cerca: 26, vol: 0.55 },
  { id: 'cuchillos', crea: son.golpes(0.8, 11, 420, 4002, { filo: 0.25, rms: 0.022 }), pos: [-22, 3, -13.6], cerca: 7, vol: 0.4 },
  { id: 'faena', crea: son.voces(6, 4003, 0.024), pos: [-22, 3, -16], cerca: 9, vol: 0.4 },
  { id: 'red', crea: son.voces(5, 4004, 0.024), pos: [-32, 2, 10], cerca: 10, vol: 0.36 },
  { id: 'horno', crea: son.fuego(4005), pos: [40, 2.5, -18], cerca: 7, vol: 0.6 },
  { id: 'gaviotas', crea: gaviotas, pos: [0, 10, 16], cerca: 30, vol: 0.4 },
  { id: 'viento', crea: son.brisa(4006), pos: [0, 16, 0], cerca: 70, vol: 0.4 },
];
