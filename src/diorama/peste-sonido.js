// Sonidos de una ciudad casi vacía, sintetizados: una campana lenta, fuego, agua, piedra contra piedra y viento.
import { son } from './aire.js';
export const sonidos = () => [
  { id: 'campana', crea: son.campana(262, 9, 2, 1648, 0.04), pos: [9, 14, -17], cerca: 26, vol: 0.4 },
  { id: 'carro', crea: son.fuego(1649), pos: [46, 2, 16], cerca: 8, vol: 0.7 },
  { id: 'ropa', crea: son.fuego(1650), pos: [-10, 1, 15], cerca: 6, vol: 0.55 },
  { id: 'albanil', crea: son.golpes(1.5, 7, 620, 1651, { filo: 0.35, rms: 0.022 }), pos: [-44, 1.5, 1], cerca: 8, vol: 0.4 },
  { id: 'almudi', crea: son.voces(3, 1652, 0.02), pos: [14, 2, 4], cerca: 6, vol: 0.32 },
  { id: 'hospital', crea: son.voces(2, 1653, 0.016), pos: [-7, 2, 32], cerca: 7, vol: 0.26 },
  { id: 'pajaros', crea: son.pajaros(1654), pos: [44, 6, -10], cerca: 24, vol: 0.3 },
  { id: 'viento', crea: son.brisa(1655), pos: [0, 16, 0], cerca: 70, vol: 0.5 },
];
