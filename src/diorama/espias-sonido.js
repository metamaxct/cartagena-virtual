// Sonidos sintetizados: agua, gaviotas lejanas y gentío en el muelle; campana de a bordo; teclas y pluma en la casa; oleaje, cabras y la bomba de los buzos en la cala.
import { son } from './aire.js';
import { fase, dato } from './espias-datos.js';
const en = (...f) => () => (f.includes(fase(dato.t)) ? 1 : 0);
export const sonidos = () => [
  { id: 'agua', crea: son.olas(1916, 0.03), pos: [0, 0, 6], cerca: 40, vol: 0.45, nivel: en('roma', 'cataluna') },
  { id: 'curiosos', crea: son.voces(14, 1917, 0.03), pos: [-10, 2, -38], cerca: 22, vol: 0.5, nivel: en('roma', 'cataluna') },
  { id: 'cajas', crea: son.golpes(2.6, 6, 130, 1918, { filo: 0.25, rms: 0.03 }), pos: [-40, 2, -7], cerca: 12, vol: 0.4, nivel: en('roma') },
  { id: 'tripulacion', crea: son.voces(5, 1919, 0.022), pos: [-26, 2.6, -4.6], cerca: 11, vol: 0.4, nivel: en('roma') },
  { id: 'campana', crea: son.campana(880, 22, 4, 1920, 0.02), pos: [30, 9, 38], cerca: 30, vol: 0.35, nivel: en('cataluna') },
  { id: 'visitas', crea: son.voces(8, 1921, 0.024), pos: [20, 2.6, 25], cerca: 13, vol: 0.45, nivel: en('cataluna') },
  { id: 'calle', crea: son.voces(4, 1922, 0.02), pos: [-6, 1.6, 9], cerca: 14, vol: 0.4, nivel: en('consulado') },
  { id: 'teclas', crea: son.golpes(0.21, 22, 1500, 1923, { filo: 0.8, rms: 0.02 }), pos: [-8, 5.5, -8.2], cerca: 5, vol: 0.4, nivel: en('consulado') },
  { id: 'despacho', crea: son.voces(2, 1924, 0.016), pos: [0, 6, -8], cerca: 5, vol: 0.35, nivel: en('consulado') },
  { id: 'olas', crea: son.olas(1925, 0.036), pos: [0, 0, 4], cerca: 24, vol: 0.55, nivel: en('cala') },
  { id: 'bomba', crea: son.golpes(1.35, 7, 95, 1926, { filo: 0.15, rms: 0.028 }), pos: [-5.5, 0.8, 18.5], cerca: 9, vol: 0.45, nivel: en('cala') },
  { id: 'guardias', crea: son.voces(4, 1927, 0.02), pos: [2, 1.6, -10], cerca: 13, vol: 0.4, nivel: en('cala') },
  { id: 'brisa', crea: son.brisa(1928), pos: [0, 14, 0], cerca: 60, vol: 0.45 },
];
