// Sonidos del Socorro, todos sintetizados. La procesión va sin bandas: solo tambor destemplado, pasos y madera.
import { pista, nivela, sopla, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { andar } from './encuentro-sonido.js';
import { PASO_T, CICLO, cortejo, tronos } from './socorro-datos.js';
const { sin, max, PI } = Math, TAU = 2 * PI;
// Tambor con el bordón flojo y el parche enlutado: golpe grave al paso y dos más leves de contestación
export function tambor() { const p = pista(PASO_T * 6), rnd = azar(613); for (let i = 0; i < 6; i++) { const t = i * PASO_T; for (const [q, v, f] of [[0, 1, 74], [0.5, 0.5, 92], [0.62, 0.36, 96]]) { golpea(p, t + q * PASO_T, f, { vol: 0.8 * v, dura: 0.5, baja: 0.6, piel: 0.35, rnd }); golpea(p, t + q * PASO_T + 0.004, f * 2.3, { vol: 0.16 * v, dura: 0.16, baja: 0.3, piel: 1.4, rnd }); } } return nivela(p, 0.05); }
// Penitentes que arrastran los pies a la vez sobre la piedra
export function pasos() { const p = pista(PASO_T * 6, 22050), rnd = azar(617); ruido(p, { grave: 260, agudo: 1300, vol: 1, onda: (u) => 0.1 + max(0, sin(TAU * u * 12)) ** 4, rnd }); nivela(p, 0.02); for (let i = 0; i < 12; i++) for (let k = 0; k < 16; k++) golpea(p, (i * PASO_T) / 2 + 0.09 * rnd(), 80 + 60 * rnd(), { vol: 0.03 + 0.03 * rnd(), dura: 0.06, baja: 0.3, piel: 1.2, rnd }); return nivela(p, 0.03); }
// Soga gruesa que roza la vara
export function soga() { const p = pista(PASO_T * 6, 22050), rnd = azar(619); for (let i = 0; i < 12; i++) { const t = (i * PASO_T) / 2 + 0.15 * rnd(); for (let k = 0; k < 5; k++) sopla(p, t + k * 0.06, 0.05 + 0.04 * rnd(), 120 + 60 * rnd(), { tono: [1, 0.7, 0.8, 0.4, 0.3], vol: 0.09, ataque: 0.01, cae: 0.05, vibra: 0.05, hz: 27, aire: 0.5, desde: 0.9, rnd }); } return nivela(p, 0.025); }
// Una campana de la iglesia, tres toques por vuelta. Es una licencia de la maqueta
export function campana() { const p = pista(CICLO / 2, 22050); for (const t of [0.4, 5.6, 10.8]) for (const [q, v, c] of [[0.5, 0.5, 6], [1, 1, 4.4], [1.19, 0.6, 3.4], [1.5, 0.4, 2.6], [2, 0.55, 2.2], [2.67, 0.25, 1.4], [4.1, 0.12, 0.8]]) sopla(p, t, 0.01, 311 * q, { tono: [1], vol: 0.2 * v, ataque: 0.002, cae: c, vibra: 0 }); return nivela(p, 0.03); }
const en = (n) => { const [x, z] = tronos[n].en(0); return [x, 1, z]; };
export const sonidos = ({ cristo = en('cristo'), soledad = en('soledad') } = {}) => [
  { id: 'tambor', crea: tambor, pos: [cortejo.tambor[0], 1, cortejo.tambor[1]], cerca: 26, vol: 0.72, eco: 0.45, compas: true },
  { id: 'cristo', crea: andar(631, PASO_T), pos: cristo, cerca: 8, vol: 0.75, compas: true },
  { id: 'soledad', crea: andar(641, PASO_T), pos: soledad, cerca: 8, vol: 0.65, compas: true },
  { id: 'sogas', crea: soga, pos: cristo, cerca: 5, vol: 0.5, compas: true },
  { id: 'filas', crea: pasos, pos: [-19, 0.2, 5.6], cerca: 16, vol: 0.55, eco: 0.2, compas: true },
  { id: 'campana', crea: campana, pos: [1.6, 30, -15.2], cerca: 60, vol: 0.4, eco: 0.5, compas: true },
  { id: 'público', crea: () => murmullo(12, { voces: 9, semilla: 643 }), pos: [6, 1.6, 10], cerca: 26, vol: 0.2, eco: 0.2 },
  { id: 'rezo', crea: () => murmullo(13, { voces: 7, semilla: 647 }), pos: [0, 1.6, -8], cerca: 12, vol: 0.32, eco: 0.55 },
  { id: 'madrugada', crea: brisa, pos: [-10, 9, 8], cerca: 60, vol: 0.28 },
];
