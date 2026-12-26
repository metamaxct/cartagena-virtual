// Sonidos del Almarjal, sintetizados: agua y ropa golpeada, azadas, pájaros; picos, piedras y voces en la obra; en la calle nueva, voces, martillo y pájaros.
import { son } from './aire.js';
import { estado, dato } from './almarjal-datos.js';
const antes = () => estado(dato.t).antes, obra = () => estado(dato.t).obra, casas = () => estado(dato.t).casas;
export const sonidos = () => [
  { id: 'agua', crea: son.olas(1887, 0.022), pos: [-6, 0.2, 17], cerca: 9, vol: 0.4, nivel: antes },
  { id: 'lavado', crea: son.golpes(1.15, 7, 150, 1888, { filo: 0.12, rms: 0.026 }), pos: [-6, 0.4, 17], cerca: 8, vol: 0.42, nivel: antes },
  { id: 'lavanderas', crea: son.voces(6, 1889, 0.026), pos: [-6, 1, 17], cerca: 11, vol: 0.42, nivel: antes },
  { id: 'azadas', crea: son.golpes(2.0, 6, 170, 1890, { filo: 0.25, rms: 0.028 }), pos: [19, 0.5, 17], cerca: 9, vol: 0.4, nivel: antes },
  { id: 'juncal', crea: son.pajaros(1891), pos: [-20, 2, 2], cerca: 16, vol: 0.45, nivel: antes },
  { id: 'derribo', crea: son.golpes(1.7, 9, 320, 1900, { filo: 0.5, rms: 0.032 }), pos: [0, 2, -34], cerca: 14, vol: 0.45, nivel: obra },
  { id: 'palas', crea: son.golpes(2.6, 6, 240, 1901, { filo: 0.6, rms: 0.026 }), pos: [-6, 2, 4], cerca: 10, vol: 0.42, nivel: obra },
  { id: 'cuadrilla', crea: son.voces(8, 1902, 0.026), pos: [-10, 2.4, 0], cerca: 15, vol: 0.4, nivel: obra },
  { id: 'albanil', crea: son.golpes(1.3, 7, 420, 1928, { filo: 0.5, rms: 0.026 }), pos: [36, 6, -7], cerca: 12, vol: 0.4, nivel: casas },
  { id: 'chicos', crea: son.voces(6, 1929, 0.028), pos: [24, 2.6, 21], cerca: 11, vol: 0.45, nivel: casas },
  { id: 'jardin', crea: son.pajaros(1930), pos: [-26, 7, 26], cerca: 17, vol: 0.42, nivel: casas },
  { id: 'brisa', crea: son.brisa(1892), pos: [0, 14, 0], cerca: 50, vol: 0.4 },
];
