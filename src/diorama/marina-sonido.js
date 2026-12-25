// Sonidos del Hospital de Marina, sintetizados: brisa, voces bajas, la campana de las horas, el mar al pie de la muralla y los mosquitos del Almarjal.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
import { pista, nivela } from './sonido.js';
const { sin, PI } = Math;
const mosquitos = () => { const p = pista(8), { datos: d, sr } = p; for (let i = 0; i < d.length; i++) { const t = i / sr, e = (0.5 + 0.5 * sin((2 * PI * t * 3) / 8)) * (0.5 + 0.5 * sin((2 * PI * t * 5) / 8 + 1)); d[i] = e * (0.6 * sin(2 * PI * 430 * t + 3 * sin((2 * PI * t * 2) / 8)) + 0.3 * sin(2 * PI * 862 * t + 2 * sin((2 * PI * t * 3) / 8))); } return nivela(p, 0.02); };
export const sonidos = () => [
  { id: 'salas', crea: son.voces(8, 3301, 0.022), pos: [23, 12, 34], cerca: 9, vol: 0.38 },
  { id: 'patio', crea: son.voces(5, 3303, 0.024), pos: [30, 2, 0], cerca: 9, vol: 0.4 },
  { id: 'puerta', crea: son.voces(5, 3305, 0.026), pos: [-10, 2, 50], cerca: 8, vol: 0.42 },
  { id: 'campana', crea: son.campana(440, 7, 2, 3307, 0.045), pos: [0, 24, 27], cerca: 16, vol: 0.35 },
  { id: 'mar', crea: son.olas ? son.olas(3309) : son.brisa(3309), pos: [0, -7, 70], cerca: 18, vol: 0.55 },
  { id: 'gaviotas', crea: gaviotas, pos: [20, 14, 74], cerca: 18, vol: 0.35 },
  { id: 'mosquitos', crea: mosquitos, pos: [0, 1, -96], cerca: 7, vol: 0.3 },
  { id: 'aire', crea: son.brisa(3311), pos: [0, 16, 0], cerca: 40, vol: 0.45 },
];
