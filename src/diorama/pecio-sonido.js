// Sonidos del pecio, sintetizados: agua en el casco, velas, burbujas de los buzos y los motores suaves del laboratorio.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
import { pista, nivela, azar } from './sonido.js';
const { sin, exp, PI, floor } = Math;
const burbujas = () => { const p = pista(8), { datos: d, sr } = p, r = azar(2024); for (let b = 0; b < 5; b++) for (let k = 0; k < 26; k++) { const s0 = floor((b * 1.6 + 0.9 * r()) * sr), f = 260 + 620 * r(), a = 0.3 + 0.7 * r(), n = floor(sr * (0.03 + 0.05 * r())); for (let i = 0; i < n; i++) { const t = i / sr; d[(s0 + i) % d.length] += a * sin(2 * PI * (f + 2400 * t) * t) * sin((PI * i) / n) * exp(-t * 20); } } return nivela(p, 0.035); };
const bomba = () => { const p = pista(4), { datos: d, sr } = p; for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = 0.6 * sin(2 * PI * 50 * t) + 0.25 * sin(2 * PI * 100 * t + 0.4 * sin(2 * PI * 0.5 * t)) + 0.12 * sin(2 * PI * 150 * t); } return nivela(p, 0.02); };
export const sonidos = () => [
  { id: 'agua', crea: son.olas(5101), pos: [0, 0, 0], cerca: 12, vol: 0.5 },
  { id: 'burbujas', crea: burbujas, pos: [0, -2, 1], cerca: 6, vol: 0.4 },
  { id: 'gaviotas', crea: gaviotas, pos: [-8, 9, -6], cerca: 14, vol: 0.28 },
  { id: 'bomba', crea: bomba, pos: [55, 1.5, -7], cerca: 6, vol: 0.35 },
  { id: 'voces', crea: son.voces(4, 5103, 0.02), pos: [41, 1.6, 0], cerca: 8, vol: 0.32 },
  { id: 'brisa', crea: son.brisa(5105), pos: [0, 5, 0], cerca: 30, vol: 0.35 },
];
