// Sonidos del puerto de 1601, sintetizados: agua en los cascos, silbato y boga, maza de calafate, voces, gaviotas y viento en el cabo.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
import { pista, nivela, azar } from './sonido.js';
const { sin, exp, PI } = Math;
const madera = () => { const p = pista(9), { datos: d, sr } = p, r = azar(1601); for (let g = 0; g < 9; g++) { const s0 = Math.floor((g + 0.2 + 0.3 * r()) * sr), f = 150 + 90 * r(); for (let i = 0; i < sr * 0.7; i++) { const t = i / sr, e = sin((PI * t) / 0.7) ** 2; d[(s0 + i) % d.length] += e * 0.5 * sin(2 * PI * f * t + 5 * sin(2 * PI * 23 * t)) * (0.5 + 0.5 * sin(2 * PI * 31 * t)) * exp(-t); } } return nivela(p, 0.03); };
export const sonidos = () => [
  { id: 'agua', crea: son.olas(4101), pos: [-2, 0, 24], cerca: 20, vol: 0.55 },
  { id: 'madera', crea: madera, pos: [-17, 2, 28], cerca: 9, vol: 0.45 },
  { id: 'muelle', crea: son.voces(8, 4103, 0.028), pos: [-2, 2, -5], cerca: 9, vol: 0.45 },
  { id: 'calafate', crea: son.golpes(1.1, 7, 420, 4105, { filo: 0.4, rms: 0.03 }), pos: [-48, 1, 4], cerca: 9, vol: 0.4 },
  { id: 'campana', crea: son.campana(392, 8, 2, 4107, 0.04), pos: [-8, 12, -36], cerca: 14, vol: 0.32 },
  { id: 'gaviotas', crea: gaviotas, pos: [20, 14, 40], cerca: 20, vol: 0.35 },
  { id: 'hoguera', crea: son.fuego(4109), pos: [104, 18, -4], cerca: 7, vol: 0.4 },
  { id: 'cabo', crea: son.olas(4111), pos: [106, 0, 14], cerca: 14, vol: 0.5 },
  { id: 'viento', crea: son.brisa(4113), pos: [40, 16, 20], cerca: 60, vol: 0.4 },
];
