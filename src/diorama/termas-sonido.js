// Sonidos de las Termas, todos sintetizados. El repertorio (pelota, pesas, palmadas del masaje, chapuzones, vendedores) sigue el
// ambiente de los baños que oía Séneca desde su casa de Roma (carta 56); no hay noticia de cómo sonaban los de Carthago Nova.
import { pista, nivela, sopla, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { fuente, cano, hilo } from './agua-sonido.js';
import { fuego } from './foro-sonido.js';
import { medidas as M, jugadores } from './termas-datos.js';
export const PASE = 1.15, PESA = 3.4, MASAJE = 0.62, CHAPUZON = 7.5, PALA = 4.6; // segundos de cada gesto; los usa también termas.js
export function pelota() { const p = pista(PASE * 12), rnd = azar(51); for (let i = 0; i < 12; i++) { golpea(p, i * PASE + 0.01, 190 + 30 * rnd(), { vol: 0.8 + 0.2 * rnd(), dura: 0.12, baja: 0.7, piel: 1.1, rnd }); if (i % 4 === 1) for (const [o, f] of [[0.1, 215], [0.26, 262]]) sopla(p, i * PASE + o, 0.13, f, { tono: [1, 0.7, 0.55, 0.35, 0.2], vol: 0.2, ataque: 0.02, vibra: 0.01, aire: 0.12, desde: 1.12, rnd }); } return nivela(p, 0.05); }
// Resuello del que levanta pesas: sopla al subir y suelta un gruñido.
export function resuello() { const p = pista(PESA * 4), rnd = azar(53), n = p.datos.length; ruido(p, { grave: 500, agudo: 2400, vol: 0.9, onda: (u) => { const s = (u * 4) % 1; return s < 0.34 ? Math.sin((s / 0.34) * Math.PI) ** 2 : s > 0.55 && s < 0.85 ? 0.35 * Math.sin(((s - 0.55) / 0.3) * Math.PI) ** 2 : 0; }, rnd }); for (let i = 0; i < 4; i++) sopla(p, i * PESA + 0.12, 0.42, 118 + 8 * rnd(), { tono: [1, 0.8, 0.6, 0.5, 0.3, 0.2], vol: 0.3, ataque: 0.08, vibra: 0.03, hz: 9, aire: 0.4, desde: 1.1, rnd }); void n; return nivela(p, 0.05); }
// Palmada de mano plana y de mano hueca, que suenan distinto.
export function palmadas() { const p = pista(MASAJE * 16), rnd = azar(57); for (let i = 0; i < 16; i++) { const plana = i % 4 < 2; golpea(p, i * MASAJE + MASAJE / 4, plana ? 520 : 240, { vol: 0.7 + 0.3 * rnd(), dura: plana ? 0.05 : 0.09, baja: 0.4, piel: plana ? 2 : 1.1, rnd }); } return nivela(p, 0.05); }
export function chapuzon() {
  const p = pista(CHAPUZON * 2), rnd = azar(59); ruido(p, { grave: 260, agudo: 3200, vol: 1, onda: (u) => { const s = (u * CHAPUZON * 2) % CHAPUZON, a = s - 1.0; return a < 0 ? 0.02 : 0.02 + Math.exp(-a * 3.2) * Math.min(1, a * 40); }, rnd });
  for (let k = 0; k < 2; k++) { golpea(p, k * CHAPUZON + 1.0, 95, { vol: 0.5, dura: 0.3, baja: 0.8, rnd }); for (let i = 0; i < 46; i++) sopla(p, k * CHAPUZON + 1.1 + 2.6 * rnd() ** 1.6, 0.03 + 0.05 * rnd(), 380 + 1500 * rnd() ** 2, { tono: [1], vol: 0.05 + 0.13 * rnd(), ataque: 0.004, cae: 0.05, vibra: 0, desde: 0.72 }); } return nivela(p, 0.06);
}
export function vapor() { const p = pista(8), rnd = azar(61); ruido(p, { grave: 1500, agudo: 5200, vol: 1, onda: (u) => 0.5 + 0.3 * Math.sin(u * 4 * Math.PI) + 0.15 * Math.sin(u * 10 * Math.PI), rnd }); nivela(p, 0.03); for (let i = 0; i < 9; i++) golpea(p, rnd() * 8, 1500 + 900 * rnd(), { vol: 0.12 * rnd(), dura: 0.03, baja: 0.2, piel: 0.4, rnd }); return nivela(p, 0.03); }
// Paletada: la pala raspa el suelo y suelta el carbón en la boca.
export function pala() { const p = pista(PALA * 3), rnd = azar(63); ruido(p, { grave: 900, agudo: 4200, vol: 0.8, onda: (u) => { const s = (u * 3 * PALA) % PALA; return s > 0.35 && s < 1.15 ? Math.sin(((s - 0.35) / 0.8) * Math.PI) : 0; }, rnd }); for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) golpea(p, k * PALA + 2.35 + 0.35 * rnd(), 260 + 700 * rnd(), { vol: 0.3 + 0.4 * rnd(), dura: 0.05, baja: 0.2, piel: 1, rnd }); return nivela(p, 0.05); }
// Tres vendedores que se pisan, cada uno con su canto y sin palabras.
export function vendedores() { const p = pista(19), rnd = azar(67), voz = [1, 0.72, 0.62, 0.45, 0.25, 0.16, 0.18, 0.1]; for (const [t0, f, v, giro] of [[0.5, 208, 0.45, [[0, 0.2, 1], [0.24, 0.7, 1.33], [1.0, 0.5, 1]]], [5.2, 288, 0.3, [[0, 0.16, 1], [0.2, 0.16, 1], [0.4, 0.95, 1.19]]], [9.6, 165, 0.45, [[0, 0.4, 1.2], [0.45, 0.8, 1]]], [13.4, 208, 0.36, [[0, 0.2, 1], [0.24, 0.9, 1.33]]]]) for (const [o, d, k] of giro) sopla(p, t0 + o, d, f * k, { tono: voz, vol: v, ataque: 0.035, cae: 0.12, vibra: 0.015, hz: 5.7, aire: 0.1, desde: 0.92, rnd }); return nivela(p, 0.06); }
export const sonidos = () => {
  const m = (s, y = 1.4) => [(s.x0 + s.x1) / 2, y, (s.z0 + s.z1) / 2], c = jugadores.reduce((a, [x, z]) => [a[0] + x / 3, a[1] + z / 3], [0, 0]);
  return [
    { id: 'gentío', crea: () => murmullo(12, { voces: 22, semilla: 37 }), pos: [0, 1.6, -1], cerca: 66, vol: 0.36, eco: 0.2 },
    { id: 'pelota', crea: pelota, pos: [c[0], 1.1, c[1]], cerca: 8, vol: 1, eco: 0.2, compas: true },
    { id: 'pesas', crea: resuello, pos: [2.9, 1.2, 4.3], cerca: 5, vol: 0.75, compas: true },
    { id: 'vendedores', crea: vendedores, pos: [2.4, 1.5, 17.6], cerca: 13, vol: 0.6, eco: 0.25 },
    { id: 'fuente', crea: fuente, pos: [3.1, 1, -5.6], cerca: 6, vol: 0.6 },
    { id: 'sala fría', crea: () => murmullo(9, { voces: 7, semilla: 39 }), pos: m(M.frigidarium), cerca: 8, vol: 0.6, eco: 1 },
    { id: 'caño', crea: cano, pos: m(M.piscina.vaso, 0.8), cerca: 5, vol: 0.7, eco: 0.7 },
    { id: 'chapuzón', crea: chapuzon, pos: m(M.piscina.vaso, 0.4), cerca: 9, vol: 0.9, eco: 0.8, compas: true },
    { id: 'masaje', crea: palmadas, pos: [-12.4, 1, -5.4], cerca: 5, vol: 1, eco: 0.5, compas: true },
    { id: 'sala caliente', crea: () => murmullo(10, { voces: 5, semilla: 43 }), pos: m(M.caldarium), cerca: 7, vol: 0.6, eco: 1 },
    { id: 'bañera', crea: hilo, pos: m(M.alveus, 0.7), cerca: 6, vol: 0.6, eco: 0.8 },
    { id: 'vapor', crea: vapor, pos: [(M.sudatio.x0 + M.sudatio.x1) / 2, 0.8, 1.6], cerca: 5, vol: 0.85, eco: 0.4 },
    { id: 'horno', crea: fuego, pos: [M.horno.boca, -0.8, 13.9], cerca: 6, vol: 1, eco: 0.15 },
    { id: 'pala', crea: pala, pos: [M.horno.boca, -0.9, 14.6], cerca: 5, vol: 0.8, eco: 0.2, compas: true },
    { id: 'brisa', crea: brisa, pos: [-6, 18, 0], cerca: 90, vol: 0.4 },
  ];
};
