// Sonidos de la bahía de Portmán, sintetizados: mar y brisa, el muelle de pescadores, los molinos del lavadero, la salida de la tubería y la gente de 1986 y de hoy.
import { son } from './aire.js';
import { pista, nivela, ruido, azar } from './sonido.js';
import { fecha, dato, ESC } from './bahia-datos.js';
const { sin, PI, max } = Math, ahora = () => fecha(dato.t), antes = () => max(0, 1 - 12 * ahora().e), hoy = () => max(0, ahora().e * 5 - 24), P = (x, y, z) => [x * ESC, y * ESC, z * ESC];
// Agua espesa que cae: ruido ancho que respira despacio
const caida = () => { const p = pista(9), r = azar(1959); ruido(p, { grave: 160, agudo: 1100, vol: 0.8, onda: (u) => 0.8 + 0.12 * sin(u * 6 * PI) + 0.08 * sin(u * 22 * PI + 1), rnd: r }); return nivela(p, 0.035); };
// Molinos de bolas, lejos: un rodar grave y continuo
const molinos = () => { const p = pista(8), r = azar(1953); ruido(p, { grave: 50, agudo: 320, vol: 0.9, onda: (u) => 0.7 + 0.3 * sin(u * 32 * PI) ** 2, rnd: r }); return nivela(p, 0.03); };
export const sonidos = () => [
  { id: 'olas', crea: son.olas(64, 0.036), pos: P(0, 1, -60), cerca: 60, vol: 0.45 },
  { id: 'brisa', crea: son.brisa(1957), pos: P(0, 60, 0), cerca: 140, vol: 0.35 },
  { id: 'muelle', crea: son.voces(6, 1958, 0.024), pos: P(-332, 3, -90), cerca: 9, vol: 0.45, nivel: antes },
  { id: 'molinos', crea: molinos, pos: P(283, 8, -478), cerca: 14, vol: 0.45, nivel: () => max(0, 1 - max(0, ahora().e - 3) * 4) },
  { id: 'vertido', crea: caida, pos: P(-436, 2, 440), cerca: 8, vol: 0.5, nivel: () => ahora().vierte },
  { id: 'protesta', crea: son.voces(9, 1986, 0.026), pos: P(-428, 3, 436), cerca: 7, vol: 0.4, nivel: () => { const u = ahora().u; return u > 139 && u < 169 ? 1 : 0; } },
  { id: 'paseo', crea: son.voces(4, 2026, 0.02), pos: P(604, 4, 396), cerca: 8, vol: 0.35, nivel: hoy },
];
