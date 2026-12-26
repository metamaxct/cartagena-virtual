// Sonidos de la muralla, sintetizados: canteros, pisones, fuego de la calera, voces; olas al pie del muro; pájaros y paseo de hoy.
import { son } from './aire.js';
import { estado, dato } from './baluarte-datos.js';
const obra = () => (estado(dato.t).obra > 0.5 ? 1 : 0), guardia = () => estado(dato.t).guardia, hoy = () => estado(dato.t).hoy, agua = () => 1 - estado(dato.t).hoy;
export const sonidos = () => [
  { id: 'canteros', crea: son.golpes(0.42, 16, 620, 1771, { filo: 0.7, rms: 0.03 }), pos: [-30, 1.4, 17], cerca: 9, vol: 0.45, nivel: obra },
  { id: 'pisones', crea: son.golpes(0.8, 12, 95, 1772, { filo: 0.05, rms: 0.034 }), pos: [9, 3, 14], cerca: 8, vol: 0.5, nivel: obra },
  { id: 'calera', crea: son.fuego(1773, 0.03), pos: [45, 1, 22], cerca: 7, vol: 0.5, nivel: obra },
  { id: 'peones', crea: son.voces(8, 1774, 0.026), pos: [20, 3, -6], cerca: 14, vol: 0.4, nivel: obra },
  { id: 'zanja', crea: son.golpes(1.7, 8, 230, 1775, { filo: 0.4, rms: 0.032 }), pos: [50, 0, 0], cerca: 9, vol: 0.4, nivel: obra },
  { id: 'olas', crea: son.olas(1776, 0.034), pos: [0, 0, 48], cerca: 22, vol: 0.45, nivel: agua },
  { id: 'guardia', crea: son.voces(5, 1790, 0.024), pos: [0, 9, 12], cerca: 12, vol: 0.4, nivel: guardia },
  { id: 'paseo', crea: son.voces(6, 2026, 0.024), pos: [0, 9, 10], cerca: 12, vol: 0.45, nivel: hoy },
  { id: 'pajaros', crea: son.pajaros(2027), pos: [6, 14, -20], cerca: 20, vol: 0.4, nivel: hoy },
  { id: 'brisa', crea: son.brisa(1777), pos: [0, 16, 0], cerca: 50, vol: 0.4 },
];
