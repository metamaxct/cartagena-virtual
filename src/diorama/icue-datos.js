// Plaza del Icue, hoy y en tres momentos anteriores. Metros; el Icue está en el origen y el Palacio Pedreño mira a +z.
// [F] visto en fotografías; [D] documentado; [H] hipótesis. Las huellas de los edificios salen de OpenStreetMap.
import { suave, dia } from './aire.js';
import { PLANTAS as P0 } from './icue-planta.js';
import { media, dentro } from './plaza-kit.js';
const { hypot } = Math;
export const B = [-34, 40, -42, 41], BASE = -3.4, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]], SOL = [0.36, 0.66, 0.66], CICLO = 150;
// Las manzanas se reparten en casas; el corte entre ellas es orientativo [H]
const c1 = [14.6, -3], cn = [-0.325, 0.945], cEsq = media(P0.carmen, c1, cn), cRes = media(P0.carmen, c1, cn.map((v) => -v)), c2 = [18.6, -14.6];
const fEsq = media(P0.florentina, [0, 35], [0, -1]), sEsq = media(P0.sagasta, [0, 33], [0, -1]);
export const PLANTAS = { pedreno: P0.pedreno, detras: P0.detras, carmenA: media(cEsq, [25, 0], [-1, 0]), carmenB: media(cEsq, [25, 0], [1, 0]), carmenC: media(cRes, c2, cn), carmenD: media(cRes, c2, cn.map((v) => -v)), florA: media(fEsq, [22, 0], [-1, 0]), florB: media(fEsq, [22, 0], [1, 0]), florC: media(P0.florentina, [0, 35], [0, 1]), sagA: media(sEsq, [-25, 0], [1, 0]), sagB: media(sEsq, [-25, 0], [-1, 0]), sagC: media(P0.sagasta, [0, 33], [0, 1]), jabA: media(P0.jaboneria, [0, -13], [0, 1]), jabB: media(media(P0.jaboneria, [0, -13], [0, -1]), [0, -28], [0, 1]), jabC: media(P0.jaboneria, [0, -28], [0, -1]) };
export const alto = { pedreno: 16.4, detras: 13, carmenA: 14.7, carmenB: 14.2, carmenC: 13.8, carmenD: 17.4, florA: 15, florB: 17.6, florC: 14.4, sagA: 15.2, sagB: 17, sagC: 14, jabA: 21, jabB: 14.4, jabC: 17 };
export const CARMEN = [[21, -44], [16.6, -27], [11.6, -12], [8.4, 0], [8.6, 8], [14.5, 14.2], [42, 12.9]], SAGASTA = [[-36, 14.2], [-14, 17], [2, 17.2], [14, 16.8], [42, 15.8]];
export const TERRAZAS = [[-7.6, -5, 0], [-7.8, -1.6, 1], [-7.9, 1.8, 0], [-8, 5.2, 1], [5.6, -10.6, 2], [6, 13.6, 2], [-7.4, 11, 2]], BANCOS = [[5.4, -3.4, -1.3], [5.8, 1.2, -1.57], [5.6, 5.6, -1.7], [-3, 11.6, 3.14]], NARANJOS = [[-5.4, -10.6], [8, -12.6], [-5.8, 8.8], [7.2, 11.4], [-3.4, 15.2]];
export function estado(t) {
  const u = ((t % CICLO) + CICLO) % CICLO, s = (a, b) => suave(a, b, u), ido = 1 - s(60, 63);
  return { u, hoy: ido + s(145, 149), muralla: s(63.5, 66.5) - s(83, 86), a00: s(87, 90) - s(112, 115), a69: s(116, 119) - s(141, 144), casas: ido + s(113.5, 117), pedreno: ido + s(88.5, 92), icue: ido + s(117.5, 120) };
}
export const HORA = { hoy: 8, muralla: 69, a00: 94, a69: 123 };
export const pisa = () => 0;
export function macizo(x, z, techada = true) { if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; for (const [k, p] of Object.entries(PLANTAS)) if (dentro(x, z, p)) return k === 'pedreno' ? (techada ? 19.6 : z > -23 ? 0.25 : 19.6) : alto[k] + 1.4; const d = hypot(x, z); return d < 1.4 ? 3.4 : d < 3.8 ? 0.8 : 0.25; }
const m = (n, seg) => [HORA[n], CICLO, seg];
export const vistas = {
  conjunto: { texto: 'La plaza hoy', a: -0.4, b: 0.74, d: 88, t: [1, 2, -1], momento: m('hoy', 48), vertical: { a: -0.4, b: 0.8, d: 128, t: [1, 2, 0] } },
  pedreno: { texto: 'El Palacio Pedreño', a: 0.15, b: 0.1, d: 27, max: 27.5, ancho: 1.3, t: [2.2, 9, -15.3], momento: m('hoy', 48) },
  coronacion: { texto: 'Mercurio y las urnas', a: -0.3, b: 0.1, d: 11.5, ancho: 1.3, t: [2.2, 15.6, -15.3], momento: m('hoy', 48) },
  dentro: { texto: 'El palacio por dentro', a: 0.12, b: 0.1, d: 25, max: 28, ancho: 1.3, t: [2.2, 8.2, -16], abre: true, momento: m('hoy', 48) },
  icue: { texto: 'El Icue', a: 0.35, b: 0.14, d: 6.6, ancho: 1.3, t: [0, 1.7, 0], momento: m('hoy', 48) },
  sagasta: { texto: 'Sagasta y Puerta de Murcia', a: 2.75, b: 0.16, d: 27, max: 28, ancho: 1.3, t: [-6, 7, 20], momento: m('hoy', 48) },
  florentina: { texto: 'La esquina de Santa Florentina', a: 3.6, b: 0.14, d: 25, max: 26, ancho: 1.3, t: [6.4, 7, 21], momento: m('hoy', 48) },
  carmen: { texto: 'La esquina del Carmen', a: -0.95, b: 0.14, d: 23, max: 24, ancho: 1.3, t: [12, 7, 9], momento: m('hoy', 48) },
  jabonerias: { texto: 'El lado de Jabonerías', a: 1.15, b: 0.2, d: 24, max: 25, ancho: 1.3, t: [-10.8, 7, 2], momento: m('hoy', 48) },
  muralla: { texto: 'La muralla y la puerta', a: 2.72, b: 0.36, d: 62, ancho: 1.25, t: [0, 2, 8], momento: m('muralla', 12), vertical: { a: 2.72, b: 0.5, d: 98, t: [0, 2, 8] } },
  novecientos: { texto: 'Hacia 1905', a: -0.42, b: 0.46, d: 52, ancho: 1.25, t: [2, 3, -3], momento: m('a00', 15) },
  sesenta: { texto: '1969: llega el Icue', a: -0.44, b: 0.52, d: 42, ancho: 1.25, t: [1.5, 2, 1], momento: m('a69', 15) },
};
export const luz = { ...dia({ sol: 4.5, tono: 0xffe8c8, exposicion: 1.32 }), relleno: [0xd4d8dc, 0xb0946c, 1.4], entorno: 0.48 };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 1, z], [x, 15, z]]);
