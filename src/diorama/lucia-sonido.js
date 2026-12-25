// Sonidos de Santa Lucía, sintetizados: horno, muelas, pregón, agua de los caños, mar, gaviotas y campana.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
import { pista, nivela, azar } from './sonido.js';
const { sin, exp, PI, floor } = Math;
// Vidrio que tintinea al ponerlo en la caja
const vidrio = () => { const p = pista(7), { datos: d, sr } = p, r = azar(1834); for (let k = 0; k < 13; k++) { const s0 = floor(r() * d.length), f = 2100 + 1900 * r(), a = 0.3 + 0.7 * r(), n = floor(sr * 0.5); for (let i = 0; i < n; i++) { const t = i / sr; d[(s0 + i) % d.length] += a * exp(-t * 11) * (sin(2 * PI * f * t) + 0.5 * sin(2 * PI * f * 2.71 * t) * exp(-t * 14)); } } return nivela(p, 0.02); };
export const sonidos = () => [
  { id: 'horno', crea: son.fuego(1835), pos: [-45.5, 3, -28], cerca: 9, vol: 0.55 },
  { id: 'muelas', crea: son.golpes(1.9, 4, 520, 1807, { filo: 0.3, rms: 0.012 }), pos: [-28.6, 2.6, -19.4], cerca: 6, vol: 0.4 },
  { id: 'vidrio', crea: vidrio, pos: [-17.4, 2.4, -20], cerca: 6, vol: 0.4 },
  { id: 'pregon', crea: son.voces(9, 1809, 0.03), pos: [11.5, 3, 10], cerca: 8, vol: 0.45 },
  { id: 'plaza', crea: son.voces(5, 1811, 0.022), pos: [13.5, 3, -2], cerca: 8, vol: 0.35 },
  { id: 'mar', crea: son.olas(1813), pos: [20, 0, 20], cerca: 18, vol: 0.45 },
  { id: 'gaviotas', crea: gaviotas, pos: [24, 11, 14], cerca: 16, vol: 0.3 },
  { id: 'campana', crea: son.campana(430, 2.6, 5, 1815, 0.03), pos: [33, 19, -10], cerca: 14, vol: 0.2 },
];
