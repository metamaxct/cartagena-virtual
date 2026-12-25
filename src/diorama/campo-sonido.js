// Sonidos del Campo de Cartagena, sintetizados: las velas, la muela, el agua de los arcaduces, chicharras y pájaros.
import { son } from './aire.js';
import { pista, nivela, golpea, ruido, azar } from './sonido.js';
import { cano, hilo } from './agua-sonido.js';
import { molino as piedra } from './casas-sonido.js';
import { HARINA, AGUA, RUEDA, BALSA, NORIA, ERA } from './campo-datos.js';
const { sin, PI, exp, floor } = Math, TAU = 2 * PI;
// Ocho velas que pasan, una tras otra, y la madera que cruje
const velas = (vuelta, semilla) => () => { const p = pista(vuelta), r = azar(semilla); ruido(p, { grave: 110, agudo: 620, vol: 0.8, onda: (u) => 0.25 + 0.75 * (0.5 + 0.5 * sin(u * 8 * TAU)) ** 3, rnd: r }); for (let i = 0; i < 8; i++) golpea(p, ((i + 0.3) * vuelta) / 8, 190 + 60 * r(), { vol: 0.12, dura: 0.05, baja: 0.7, piel: 1.4, rnd: r }); return nivela(p, 0.05); };
// Chicharras: chasquidos muy juntos, en oleadas
const chicharras = () => { const p = pista(12), r = azar(4707); for (let t = 0; t < 11.9; t += 0.021) { const v = (0.25 + 0.75 * (0.5 + 0.5 * sin((t / 12) * TAU * 3)) ** 2) * (0.7 + 0.3 * r()), o = floor(t * p.sr); for (let k = 0; k < p.sr * 0.008 && o + k < p.datos.length; k++) { const s = k / p.sr; p.datos[o + k] += v * sin(TAU * 4300 * s) * exp(-s * 520) * 0.4; } } return nivela(p, 0.014); };
export const sonidos = () => [
  { id: 'velas', crea: velas(HARINA.vuelta, 4701), pos: [HARINA.x + 3, HARINA.y + HARINA.eje, HARINA.z + 2], cerca: 9, vol: 0.6 },
  { id: 'velas2', crea: velas(AGUA.vuelta, 4703), pos: [AGUA.x + 3, AGUA.y + AGUA.eje, AGUA.z + 2], cerca: 8, vol: 0.5 },
  { id: 'muela', crea: piedra, pos: [HARINA.x, HARINA.y + 7.6, HARINA.z], cerca: 4, vol: 0.55 },
  { id: 'arcaduces', crea: cano, pos: [RUEDA.x, RUEDA.y + 1, RUEDA.z], cerca: 3.5, vol: 0.5 },
  { id: 'noria', crea: hilo, pos: [NORIA.x + 1, 1.6, NORIA.z], cerca: 3.5, vol: 0.5 },
  { id: 'balsa', crea: hilo, pos: [BALSA.x - 3.4, 1, BALSA.z - 6], cerca: 4, vol: 0.4 },
  { id: 'era', crea: son.voces(4, 4709, 0.02), pos: [ERA.x, 1.4, ERA.z], cerca: 8, vol: 0.32 },
  { id: 'chicharras', crea: chicharras, pos: [-6, 4, -8], cerca: 14, vol: 0.3 },
  { id: 'pajaros', crea: son.pajaros(4711), pos: [8, 6, -20], cerca: 10, vol: 0.45 },
  { id: 'aire', crea: son.brisa(4713), pos: [0, 12, 0], cerca: 30, vol: 0.55 },
];
