// Sonidos del Lunes Santo, todos sintetizados. La marcha y el coral se han compuesto para esta maqueta: no son ninguna de las piezas que acompañan a la Piedad.
import { pista, nivela, sopla, golpea, murmullo, azar } from './sonido.js';
import { andar } from './encuentro-sonido.js';
import { brisa } from './teatro-sonido.js';
import { PASO_T, COMPAS_T, CICLO, LLEGA, SALE, EJE, andando, hora } from './piedad-datos.js';
const { max, min } = Math, hz = (m) => 440 * 2 ** ((m - 69) / 12), u = COMPAS_T / 8, X = 0; // u: una corchea
// [nota, corcheas]; 0 es silencio. Nueve compases para llegar, en re menor; nueve para irse, en re mayor
export const LLEGADA = [[69, 3], [74, 1], [77, 4], [79, 3], [77, 1], [74, 4], [76, 3], [73, 1], [69, 2], [76, 2], [77, 4], [74, 2], [X, 2], [82, 3], [81, 1], [79, 2], [77, 2], [79, 3], [77, 1], [74, 2], [70, 2], [73, 2], [76, 2], [79, 2], [76, 2], [74, 6], [X, 2], [74, 7], [X, 1]];
export const SALIDA = [[78, 3], [79, 1], [81, 4], [83, 3], [81, 1], [79, 4], [81, 3], [79, 1], [76, 2], [73, 2], [78, 4], [74, 2], [69, 2], [78, 3], [79, 1], [81, 2], [78, 2], [79, 3], [78, 1], [76, 2], [71, 2], [73, 2], [76, 2], [81, 2], [79, 2], [78, 2], [76, 2], [74, 4], [74, 7], [X, 1]];
// Coral de la parada: catorce compases, en fa mayor
export const CORAL = [[72, 4], [69, 4], [74, 4], [70, 4], [72, 6], [69, 2], [67, 8], [69, 4], [74, 4], [77, 4], [74, 4], [72, 4], [69, 4], [67, 8], [70, 4], [74, 4], [72, 4], [69, 4], [70, 4], [67, 4], [64, 4], [67, 4], [65, 8], [65, 7], [X, 1]];
export const compases = (l) => l.reduce((s, [, d]) => s + d, 0) / 8;
const DM = [38, 57, 62, 65], GM = [43, 58, 62, 67], A7 = [45, 57, 61, 67], BB = [46, 58, 62, 65], D = [38, 57, 62, 66], G = [43, 59, 62, 67], BM = [47, 59, 62, 66], EM = [40, 59, 64, 67], F = [41, 57, 60, 65], C = [36, 55, 60, 64];
const IDA = [DM, GM, A7, DM, BB, GM, A7, DM, DM], VUELTA = [D, G, A7, D, BM, EM, A7, D, D], PARADA = [F, BB, F, C, DM, BB, F, C, BB, F, GM, C, F, F];
export const PAUSA = 7; // el coral empieza dos compases después de parar
export function marcha() {
  const p = pista(CICLO, 22050), rnd = azar(1925), CLA = [1, 0.12, 0.6, 0.1, 0.34, 0.06, 0.16], METAL = [1, 0.74, 0.52, 0.32, 0.18, 0.1];
  const nota = (t, m, d, v, de, tono, a = 0.05) => sopla(p, t + 0.02 * rnd(), max(0.12, d * u * 0.93), hz(m) * de, { tono, vol: v, ataque: a, cae: 0.16, vibra: 0.004, hz: 5.1, aire: 0.03, desde: 0.992, rnd });
  // La banda va detrás y fuera de la maqueta: llega y se va, y su fuerza cambia con la distancia
  for (const [t0, l, ac, menor] of [[0, LLEGADA, IDA, 1], [SALE, SALIDA, VUELTA, 0]]) {
    const F0 = (t) => (menor ? 0.55 + 0.45 * min(1, t / 9) : 1 - 0.55 * max(0, (t - 14) / 17.5)); let t = 0;
    for (const [m, d] of l) { if (m) { const k = F0(t); for (const de of [1, 1.004, 0.996]) nota(t0 + t, m, d, 0.03 * k, de, METAL); nota(t0 + t, m, d, 0.036 * k, 1.002, CLA); nota(t0 + t, m - 12, d, 0.04 * k, 1, [1, 0.7, 0.45, 0.24], 0.06); } t += d * u; }
    ac.forEach((a, i) => { const q = t0 + i * COMPAS_T, k = F0(i * COMPAS_T); for (const [j, m] of [[0, a[0]], [4, a[0] > 41 ? a[0] - 5 : a[0] + 7]]) nota(q + j * u, m, 3.6, 0.085 * k, 1, [1, 0.6, 0.32, 0.14], 0.05); for (const m of a.slice(1)) for (const j of [0, 4]) nota(q + j * u, m, 3.7, 0.018 * k, 1, [1, 0.5, 0.26, 0.1], 0.08);
      for (let j = 0; j < 4; j++) golpea(p, q + 2 * j * u, 56, { vol: (j % 2 ? 0.2 : 0.36) * k, dura: 0.5, baja: 0.7, piel: 0.25, rnd }); for (const j of [0, 2, 3, 3.5, 4, 6, 6.5, 7, 7.5]) for (let r = 0; r < 3; r++) golpea(p, q + j * u + r * 0.017, 170 + 14 * rnd(), { vol: (j % 4 ? 0.035 : 0.06) * k, dura: 0.1, baja: 0.3, piel: 1.5, rnd }); });
  }
  let t = LLEGA + PAUSA; for (const [m, d] of CORAL) { if (m) { nota(t, m, d, 0.04, 1, CLA, 0.16); nota(t, m, d, 0.022, 1.003, [1, 0.24, 0.06], 0.2); } t += d * u; }
  PARADA.forEach((a, i) => { const q = LLEGA + PAUSA + i * COMPAS_T; a.forEach((m, j) => nota(q, m, 7.6, j ? 0.02 : 0.045, 1 + 0.002 * j, j ? CLA : [1, 0.4, 0.16], 0.28)); });
  return nivela(p, 0.042);
}
// Toque del capataz para parar y para seguir. Cómo se dan las órdenes en este trono no consta en lo que hemos leído
export function llamador() { const p = pista(CICLO, 22050); for (const [t, n] of [[LLEGA - 0.9, 1], [SALE - 4.4, 2], [SALE - 1.8, 1]]) for (let i = 0; i < n; i++) for (const [q, v, c] of [[1, 1, 0.9], [2.4, 0.5, 0.6], [4.2, 0.24, 0.3]]) sopla(p, t + i * 0.42, 0.01, 1150 * q, { tono: [1], vol: 0.2 * v, ataque: 0.001, cae: c, vibra: 0 }); return nivela(p, 0.012); }
export const sonidos = (dato = {}) => { const t = () => dato.t ?? 40, anda = () => andando(t()), quieta = (v) => () => 1 - (1 - v) * (1 - anda()), sitio = (dato.cortejo ||= [0, 1, EJE]); return [
  { id: 'marcha', crea: marcha, pos: [16, 2, EJE], cerca: 30, vol: 0.6, eco: 0.4, compas: true },
  { id: 'llamador', crea: llamador, pos: sitio, cerca: 12, vol: 0.4, eco: 0.3, compas: true },
  { id: 'trono', crea: andar(1931, PASO_T), pos: sitio, cerca: 9, vol: 0.75, compas: true, nivel: anda },
  { id: 'tercio', crea: andar(1933, PASO_T), pos: [-14, 0.4, EJE], cerca: 10, vol: 0.4, compas: true, nivel: anda },
  { id: 'promesas', crea: () => murmullo(14, { voces: 7, semilla: 1935 }), pos: [12, 1.5, EJE], cerca: 14, vol: 0.34, eco: 0.25, nivel: quieta(0.45) },
  { id: 'público', crea: () => murmullo(13, { voces: 10, semilla: 1937 }), pos: [-4, 1.6, 9.8], cerca: 24, vol: 0.26, eco: 0.2, nivel: quieta(0.3) },
  { id: 'iglesia', crea: () => murmullo(11, { voces: 5, semilla: 1939 }), pos: [0, 1.6, -8], cerca: 11, vol: 0.26, eco: 0.6 },
  { id: 'noche', crea: brisa, pos: [0, 13, 6], cerca: 60, vol: 0.18 },
]; };
void hora;
