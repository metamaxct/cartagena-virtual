// Sonidos de la Cueva Victoria, sintetizados: goteo en la sala, pájaros del monte, picos y palas de 1891, martillos de la excavación y viento. Las hienas no suenan: nadie sabe cómo eran sus voces.
import { son } from './aire.js';
import { pista, nivela, golpea, azar } from './sonido.js';
import { estado, dato, POZO } from './victoria-datos.js';
const fieras = () => estado(dato.t).fieras, mina = () => estado(dato.t).cuadrilla, hoy = () => estado(dato.t).hoy, { max } = Math;
// Gotas sueltas que caen en la roca, con su eco corto
const goteo = () => { const p = pista(13), r = azar(355); for (let i = 0; i < 11; i++) { const t = 0.4 + i * 1.1 + 0.5 * r(), f = 620 + 520 * r(), v = 0.35 + 0.35 * r(); for (const [d, k] of [[0, 1], [0.11, 0.3], [0.24, 0.14]]) golpea(p, t + d, f * (1 - d * 0.1), { vol: v * k, dura: 0.05, baja: 1.5, piel: 0.15, rnd: r }); } return nivela(p, 0.014); };
export const sonidos = () => [
  { id: 'goteo', crea: goteo, pos: [-18, 4, -5], cerca: 12, vol: 0.5, nivel: () => max(0, 1 - mina()) },
  { id: 'monte', crea: son.pajaros(900), pos: [-4, 22, -14], cerca: 18, vol: 0.45, nivel: fieras },
  { id: 'picos', crea: son.golpes(1.6, 9, 290, 1891, { filo: 0.5, rms: 0.032 }), pos: [20, 1.5, -4], cerca: 11, vol: 0.5, nivel: mina },
  { id: 'palas', crea: son.golpes(2.6, 6, 230, 1892, { filo: 0.55, rms: 0.026 }), pos: [-15, 1, -4], cerca: 10, vol: 0.42, nivel: mina },
  { id: 'cuadrilla', crea: son.voces(7, 1893, 0.026), pos: [POZO.x + 2, 18, -4], cerca: 14, vol: 0.4, nivel: mina },
  { id: 'martillo', crea: son.golpes(0.75, 11, 1500, 2008, { filo: 0.9, rms: 0.024 }), pos: [23, 5, -9], cerca: 9, vol: 0.4, nivel: hoy },
  { id: 'visita', crea: son.voces(5, 2009, 0.024), pos: [-12, 1.6, -3], cerca: 10, vol: 0.4, nivel: hoy },
  { id: 'brisa', crea: son.brisa(1894), pos: [0, 22, -10], cerca: 50, vol: 0.4 },
];
