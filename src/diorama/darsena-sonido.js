// Sonidos de la dársena, sintetizados: cadenas de las bombas, picos, canteros, agua del canal; en el muelle, agua, gaviotas lejanas y voces.
import { son } from './aire.js';
import { estado, dato } from './darsena-datos.js';
const obra = () => (estado(dato.t).obra > 0.5 ? 1 : 0), nave = () => estado(dato.t).nave, hoy = () => estado(dato.t).hoy;
export const sonidos = () => [
  { id: 'cadenas', crea: son.golpes(0.6, 12, 190, 1754, { filo: 0.35, rms: 0.034 }), pos: [9.4, 2.4, 12.8], cerca: 9, vol: 0.5, nivel: obra },
  { id: 'canteros', crea: son.golpes(0.42, 16, 620, 1755, { filo: 0.7, rms: 0.03 }), pos: [0.6, 2.6, -18.6], cerca: 9, vol: 0.45, nivel: obra },
  { id: 'picos', crea: son.golpes(1.7, 8, 230, 1756, { filo: 0.4, rms: 0.032 }), pos: [-24, -7, 22], cerca: 10, vol: 0.45, nivel: obra },
  { id: 'peones', crea: son.voces(8, 1757, 0.026), pos: [-30, -4, 16], cerca: 14, vol: 0.4, nivel: obra },
  { id: 'agua', crea: son.olas(1758, 0.034), pos: [10, 0, 30], cerca: 22, vol: 0.45 },
  { id: 'marineria', crea: son.voces(6, 1782, 0.024), pos: [-6, 3, -3], cerca: 13, vol: 0.4, nivel: nave },
  { id: 'martillo', crea: son.golpes(1.1, 9, 130, 1783, { filo: 0.1, rms: 0.03 }), pos: [-30, 2.6, -8], cerca: 10, vol: 0.4, nivel: nave },
  { id: 'visita', crea: son.voces(5, 2026, 0.024), pos: [-12, 3, -4], cerca: 9, vol: 0.45, nivel: hoy },
  { id: 'pajaros', crea: son.pajaros(2027), pos: [30, 9, -16], cerca: 20, vol: 0.4, nivel: hoy },
  { id: 'brisa', crea: son.brisa(1759), pos: [0, 14, 0], cerca: 50, vol: 0.4 },
];
