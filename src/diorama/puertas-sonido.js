// Sonidos de las Puertas del Muelle hacia 1899, todos sintetizados: agua, gaviotas, carro, grúa de hierro, calafate, remos y acordeón.
// Ninguno reproduce una grabación ni un sonido documentado del lugar. La melodía del acordeón es la compuesta para el Palacio.
import { pista, nivela, sopla, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { orilla } from './agua-sonido.js';
import { fuego } from './foro-sonido.js';
import { mar, gaviotas, acordeon, VALS, VALS_COMPASES } from './palacio-sonido.js';
import { barca, PALADA } from './puerto-sonido.js';
import { grua as G, puestos, suelta, quiosco, remando, edificios } from './puertas-datos.js';
export { VALS, VALS_COMPASES, PALADA };
export const TRANCO = 1.6, CALAFATE = 1.0; // segundos: ciclo de las cuatro patas de la mula al paso y golpe de maza
const { sin, PI } = Math, TAU = 2 * PI;
// Carro al paso: llantas de hierro que ruedan sordas sobre la tierra, cuatro cascos por tranco y algún crujido de la caja
export function carro() {
  const p = pista(TRANCO * 12, 22050), rnd = azar(211); ruido(p, { grave: 60, agudo: 420, vol: 1, onda: (u) => 0.65 + 0.35 * sin(TAU * 9 * u) * sin(TAU * 23 * u), rnd }); nivela(p, 0.018);
  for (let i = 0; i < 48; i++) { const t = (i * TRANCO) / 4 + 0.02, f = [430, 520, 460, 560][i % 4]; golpea(p, t, f, { vol: 0.3 + 0.08 * rnd(), dura: 0.07, baja: 0.35, piel: 0.9, rnd }); }
  for (let i = 0; i < 40; i++) golpea(p, rnd() * TRANCO * 12, 120 + 180 * rnd(), { vol: 0.05 + 0.07 * rnd(), dura: 0.05, baja: 0.2, piel: 1, rnd });
  for (let i = 0; i < 6; i++) sopla(p, 1 + i * 3.1 + rnd(), 0.22 + 0.15 * rnd(), 190 + 120 * rnd(), { tono: [1, 0.8, 0.9, 0.6, 0.5, 0.3], vol: 0.1, ataque: 0.03, cae: 0.06, vibra: 0.05, hz: 21, aire: 0.3, desde: 0.85, rnd }); return nivela(p, 0.045);
}
// Grúa de mano: el trinquete salta diente a diente mientras el torno gira; la carga toca el suelo hacia el segundo 17
export function grua() {
  const p = pista(G.ciclo), rnd = azar(217), diente = (s, v) => { golpea(p, s, 1500 + 500 * rnd(), { vol: v, dura: 0.035, baja: 0.12, piel: 0.8, rnd }); sopla(p, s, 0.01, 2900 + 300 * rnd(), { tono: [1, 0.4], vol: v * 0.22, ataque: 0.001, cae: 0.05, vibra: 0 }); };
  for (let s = 2.4; s < 8.4; s += 0.17) diente(s, 0.36 + 0.1 * rnd()); for (const [a, b, k] of [[13.4, 16.9, 0.13], [19.4, 21.8, 0.12], [24.6, 27.4, 0.12]]) for (let s = a; s < b; s += k) diente(s, 0.2 + 0.08 * rnd());
  for (const [a, b] of [[8.2, 12.9], [21.2, 24.8]]) for (let s = a; s < b; s += 0.45 + 0.4 * rnd()) sopla(p, s, 0.2 + 0.2 * rnd(), 260 + 180 * rnd(), { tono: [1, 0.7, 0.8, 0.5, 0.4], vol: 0.14, ataque: 0.04, cae: 0.08, vibra: 0.03, hz: 17, aire: 0.2, desde: 0.9, rnd });
  for (let k = 0; k < 4; k++) golpea(p, 16.9 + k * 0.06, 150 + 90 * rnd(), { vol: 0.6 / (1 + k * 0.6), dura: 0.14, baja: 0.6, piel: 0.7, rnd }); return nivela(p, 0.04);
}
// Mazo de calafate: golpe hueco de madera con su cola, y un descanso cada ocho
export function calafate() { const p = pista(CALAFATE * 8), rnd = azar(219); for (let i = 0; i < 7; i++) { const t = i * CALAFATE + 0.012, f = 690 + 30 * rnd(); golpea(p, t, 270 + 20 * rnd(), { vol: 0.8, dura: 0.1, baja: 0.3, piel: 0.5, rnd }); sopla(p, t, 0.012, f, { tono: [1, 0, 0.35], vol: 0.5, ataque: 0.001, cae: 0.13, vibra: 0 }); } return nivela(p, 0.04); }
// Niños y palomas en la plaza: voces agudas y cortas
export function plaza() { const p = pista(14, 22050), rnd = azar(223), v = murmullo(14, { voces: 12, semilla: 227 }).datos; for (let i = 0; i < p.datos.length; i++) p.datos[i] = v[i]; nivela(p, 0.03); for (let i = 0; i < 9; i++) { const t = rnd() * 13, f = 520 + 260 * rnd(); for (let k = 0; k < 2 + (i % 2); k++) sopla(p, t + k * 0.24, 0.14, f * (1 + 0.14 * (k % 2)), { tono: [1, 0.55, 0.4, 0.2], vol: 0.05, ataque: 0.03, cae: 0.08, vibra: 0.015, hz: 7, aire: 0.15, desde: 0.86, rnd }); } return nivela(p, 0.035); }
// El carro y la barca se mueven: el montaje cambia sus posiciones en cada cuadro
export const sonidos = ({ carro: pc = [3, 1, 2], barca: pb = [remando.x, 0, remando.z] } = {}) => [
  { id: 'mar', crea: mar, pos: [8, 0, 24], cerca: 46, vol: 0.55 },
  { id: 'dársena', crea: orilla, pos: [-26, -1, 10], cerca: 13, vol: 0.4 },
  { id: 'gaviotas', crea: gaviotas, pos: [10, 12, 18], cerca: 46, vol: 0.5, eco: 0.25 },
  { id: 'gentío', crea: () => murmullo(12, { voces: 20, semilla: 229 }), pos: [0, 2, 4], cerca: 36, vol: 0.38, eco: 0.15 },
  { id: 'carro', crea: carro, pos: pc, cerca: 9, vol: 0.85, eco: 0.15, compas: true },
  { id: 'grúa', crea: grua, pos: [G.torno[0], 1.4, G.torno[1]], cerca: 10, vol: 0.85, eco: 0.1, compas: true },
  { id: 'descarga', crea: () => murmullo(9, { voces: 5, semilla: 233 }), pos: [suelta[0] - 6, 1.6, 12], cerca: 8, vol: 0.55 },
  { id: 'calafate', crea: calafate, pos: [puestos.calafate[0], 0.9, puestos.calafate[1]], cerca: 9, vol: 0.85, eco: 0.2, compas: true },
  { id: 'brea', crea: fuego, pos: [-41.4, 0.5, 10], cerca: 4.5, vol: 0.8 },
  { id: 'barca', crea: barca, pos: pb, cerca: 12, vol: 0.55, compas: true },
  { id: 'rederos', crea: () => murmullo(10, { voces: 3, semilla: 239 }), pos: [-42, 1, 20], cerca: 6, vol: 0.55 },
  { id: 'puesto', crea: () => murmullo(9, { voces: 4, semilla: 241 }), pos: [-9.8, 1.5, -0.6], cerca: 6, vol: 0.6 },
  { id: 'quiosco', crea: () => murmullo(10, { voces: 6, semilla: 251 }), pos: [quiosco.x, 1.5, quiosco.z + 1.5], cerca: 7, vol: 0.55 },
  { id: 'cuerpo de guardia', crea: () => murmullo(10, { voces: 3, semilla: 257 }), pos: [9.3, 1.5, -8], cerca: 6, vol: 0.6, eco: 0.6 },
  { id: 'plaza', crea: plaza, pos: [0, 1.5, -23], cerca: 16, vol: 0.6, eco: 0.2 },
  { id: 'acordeón', crea: acordeon, pos: [puestos.acordeon[0], 1.3, puestos.acordeon[1]], cerca: 13, vol: 0.6, eco: 0.15, compas: true },
  { id: 'viento', crea: brisa, pos: [0, 24, 0], cerca: 90, vol: 0.35 },
]; void edificios;
