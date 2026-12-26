// Sonidos del paseo en 1992, sintetizados: voces a lo lejos, el fuego, el agua de la manguera y la brisa. Sin sirenas ni estallidos.
import { son } from './aire.js';
import { pista, nivela, ruido, azar } from './sonido.js';
import { estado, dato } from './asamblea-datos.js';
const agua = () => { const p = pista(7); ruido(p, { grave: 700, agudo: 4200, vol: 0.6, onda: (u) => 0.8 + 0.12 * Math.sin(Math.PI * 6 * u), rnd: azar(1993) }); return nivela(p, 0.026); };
export const sonidos = () => [
  { id: 'gente', crea: son.voces(12, 1992, 0.034), pos: [-1, 2, -1], cerca: 13, vol: 0.55, nivel: () => estado(dato.t).alba },
  { id: 'fuego', crea: son.fuego(1991), pos: [5, 8, -7], cerca: 13, vol: 0.6, nivel: () => estado(dato.t).tarde },
  { id: 'agua', crea: agua, pos: [3.4, 3, 0], cerca: 9, vol: 0.4, nivel: () => estado(dato.t).tarde },
  { id: 'enfrente', crea: son.voces(6, 1994, 0.024), pos: [1, 2, 26], cerca: 9, vol: 0.4, nivel: () => estado(dato.t).tarde },
  { id: 'paseo', crea: son.voces(5, 1995, 0.024), pos: [-4, 2, 1], cerca: 11, vol: 0.4, nivel: () => estado(dato.t).hoy },
  { id: 'pajaros', crea: son.pajaros(1996), pos: [-5, 9, 14], cerca: 18, vol: 0.4, nivel: () => estado(dato.t).hoy },
  { id: 'brisa', crea: son.brisa(1997), pos: [0, 14, 4], cerca: 50, vol: 0.4 },
];
