// Sonidos de El Encuentro, todos sintetizados: tambores al paso, marcha, saeta, público, pisadas y cristal de los tronos.
// La marcha y la saeta son melodías compuestas para este proyecto. No citan la Salve cartagenera, el himno ni ninguna marcha conocida, y la voz no dice palabras.
import { pista, nivela, sopla, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { PASO_T, SAETA, CICLO, toques, fachadas, tronos } from './encuentro-datos.js';
const { sin, exp, min, max, abs, floor, round, PI } = Math, TAU = 2 * PI, hz = (m) => 440 * 2 ** ((m - 69) / 12);

// Caja y bombo: los mismos golpes que dan las figuras. Un redoble cierra cada cuarto paso
export function tambores() {
  const p = pista(PASO_T * 8), rnd = azar(311), caja = (t, v) => { golpea(p, t, 190 + 12 * rnd(), { vol: 0.3 * v, dura: 0.13, baja: 0.35, piel: 1.5, rnd }); golpea(p, t + 0.006, 330, { vol: 0.12 * v, dura: 0.07, baja: 0.1, piel: 2.2, rnd }); };
  for (let i = 0; i < 8; i++) { const t0 = i * PASO_T; for (const [j, q] of toques.bombo.entries()) golpea(p, t0 + q * PASO_T, j ? 58 : 52, { vol: j ? 0.62 : 0.9, dura: 0.62, baja: 0.8, piel: 0.25, rnd }); for (const q of toques.tambor) for (let k = 0; k < 3; k++) caja(t0 + q * PASO_T + k * 0.007 * rnd(), (q % 0.5 ? 0.55 : 1) * (0.8 + 0.3 * rnd())); if (i % 4 === 3) for (let k = 0; k < 14; k++) caja(t0 + PASO_T * (0.5 + (k / 14) * 0.5), 0.25 + 0.04 * k); }
  return nivela(p, 0.045);
}
// Marcha lenta en re menor: ocho pasos por frase, melodía en las cornetas y acordes graves. Suena la primera mitad del ciclo
const FRASES = [[74, 3], [69, 1], [74, 2], [77, 2], [76, 3], [74, 1], [73, 2], [69, 2], [70, 3], [72, 1], [74, 2], [76, 2], [77, 4], [76, 4], [81, 3], [79, 1], [77, 2], [76, 2], [74, 3], [76, 1], [77, 2], [74, 2], [70, 2], [74, 2], [79, 2], [77, 2], [76, 2], [73, 2], [74, 4]], ACORDES = [[50, 57, 65], [45, 57, 64], [43, 58, 62], [45, 57, 61], [53, 60, 65], [50, 57, 65], [43, 58, 62], [45, 57, 64]];
export const pulsos = FRASES.reduce((s, [, d]) => s + d, 0);
export function marcha() {
  const p = pista(CICLO, 22050), rnd = azar(317), u = PASO_T / 4; let t = 0;
  for (const [n, d] of FRASES) { for (const [de, v] of [[1, 0.5], [1.004, 0.4], [0.5, 0.26]]) sopla(p, t + 0.012 * rnd(), d * u * 0.93, hz(n) * de, { tono: [1, 0.85, 0.7, 0.5, 0.34, 0.2, 0.1], vol: 0.11 * v, ataque: 0.035, cae: 0.1, vibra: 0.005, hz: 5, aire: 0.05, desde: 0.985, rnd }); t += d * u; }
  ACORDES.forEach((a, i) => { for (let k = 0; k < 2; k++) for (const [j, n] of a.entries()) sopla(p, (i * 8 + k * 4) * u, 3.7 * u, hz(n), { tono: [1, 0.6, 0.4, 0.22, 0.1], vol: j ? 0.036 : 0.075, ataque: 0.07, cae: 0.14, vibra: 0.003, hz: 4.4, rnd }); });
  return nivela(p, 0.04);
}
// La saeta: una voz sola, sobre la vocal «a», con quejíos y caídas. Tono deslizante y formantes
const VOZ = [[0.6, 62, 1.5], [2.1, 65, 0.5], [2.6, 67, 1.5], [4.1, 65, 0.3], [4.4, 67, 0.3], [4.7, 65, 0.3], [5.0, 63, 0.9], [5.9, 62, 1.6], [8.6, 67, 1.2], [9.8, 70, 1.6], [11.4, 69, 0.3], [11.7, 70, 0.3], [12.0, 69, 0.3], [12.3, 67, 0.5], [12.8, 65, 0.4], [13.2, 67, 1.3], [14.5, 65, 0.3], [14.8, 63, 0.7], [15.5, 62, 1.6], [18.4, 70, 1.0], [19.4, 72, 1.4], [20.8, 70, 0.3], [21.1, 69, 0.3], [21.4, 70, 0.3], [21.7, 67, 0.5], [22.2, 65, 0.35], [22.55, 63, 0.35], [22.9, 65, 0.3], [23.2, 63, 0.5], [23.7, 62, 2.2]];
export const respira = VOZ.filter(([t], i) => !i || t - VOZ[i - 1][0] - VOZ[i - 1][2] > 0.4).map(([t]) => t);
export function saeta() {
  const p = pista(CICLO, 22050), { sr, datos: d } = p, rnd = azar(331), n = round(SAETA * sr), F = [[780, 110, 1], [1240, 150, 0.6], [2700, 260, 0.34], [3500, 320, 0.2]], fuerza = (f) => F.reduce((s, [c, w, a]) => s + a * exp(-0.5 * ((f - c) / w) ** 2), 0.035); let fase = 0, m = VOZ[0][1], env = 0, i = 0, aire = 0; const h = new Float32Array(16);
  for (let k = 0; k < n; k++) {
    const t = k / sr; while (i < VOZ.length - 1 && t >= VOZ[i + 1][0]) i++; const [t0, nota, dur] = VOZ[i], suena = t >= t0 && t < t0 + dur, larga = dur > 0.8 ? min(1, max(0, (t - t0 - 0.35) * 2)) : 0; m += (nota - m) * 0.0011; env += ((suena ? 1 : 0) - env) * (suena ? 0.0011 : 0.0005);
    const f = hz(m + 0.32 * larga * sin(TAU * 5.4 * t) - (suena ? 0 : 1.2 * (1 - env))); fase += (TAU * f) / sr; if (k % 64 === 0) for (let q = 0; q < 16; q++) h[q] = f * (q + 1) < sr * 0.45 ? fuerza(f * (q + 1)) / (1 + 0.12 * q) : 0;
    let v = 0; if (env > 0.001) for (let q = 0; q < 16; q++) v += h[q] * sin(fase * (q + 1)); aire += 0.3 * (rnd() * 2 - 1 - aire); d[(k + round((CICLO - SAETA) * sr)) % d.length] = env * (v * (0.9 + 0.1 * sin(TAU * 5.4 * t)) + 0.05 * aire);
  }
  return nivela(p, 0.045);
}
// Un trono al paso: suelas que rozan a la vez y crujido de la madera
export const andar = (semilla, paso = PASO_T) => () => { const p = pista(paso * 6, 22050), rnd = azar(semilla); ruido(p, { grave: 300, agudo: 1500, vol: 1, onda: (u) => 0.12 + max(0, sin(TAU * u * 12)) ** 3, rnd }); nivela(p, 0.016); for (let i = 0; i < 12; i++) for (let k = 0; k < 12; k++) golpea(p, (i * paso) / 2 + 0.05 * rnd(), 85 + 70 * rnd(), { vol: 0.05 + 0.04 * rnd(), dura: 0.07, baja: 0.3, piel: 1.1, rnd }); for (let i = 0; i < 5; i++) sopla(p, rnd() * paso * 6, 0.18 + 0.1 * rnd(), 150 + 90 * rnd(), { tono: [1, 0.8, 0.9, 0.5, 0.4], vol: 0.05, ataque: 0.03, cae: 0.07, vibra: 0.04, hz: 23, aire: 0.3, desde: 0.88, rnd }); return nivela(p, 0.04); };
// Tulipas que tiemblan con cada pisada
export function cristal() { const p = pista(PASO_T * 6), rnd = azar(347); for (let i = 0; i < 12; i++) for (let k = 0; k < 5; k++) { const f = 2300 + 2600 * rnd(); sopla(p, (i * PASO_T) / 2 + 0.03 + 0.25 * rnd() ** 2, 0.008, f, { tono: [1, 0, 0.3], vol: 0.12 + 0.2 * rnd(), ataque: 0.001, cae: 0.16 + 0.2 * rnd(), vibra: 0 }); } return nivela(p, 0.022); }
const en = (n, y) => { const [a, b] = tronos[n].en(0); return [a, y, b]; }, mirador = fachadas.torre.p(fachadas.torre.L / 2, 0.6);
// Los tronos avanzan: el montaje cambia sus posiciones en cada cuadro
export const sonidos = ({ banda = [15.5, 1.4, -14.2], nazareno = en('nazareno', 1), dolorosa = en('dolorosa', 1), sanJuan = en('sanJuan', 1) } = {}) => [
  { id: 'tambores', crea: tambores, pos: banda, cerca: 30, vol: 0.62, eco: 0.3, compas: true },
  { id: 'marcha', crea: marcha, pos: banda, cerca: 40, vol: 0.62, eco: 0.35, compas: true },
  { id: 'saeta', crea: saeta, pos: [mirador[0], 7, mirador[1]], cerca: 38, vol: 0.75, eco: 0.5, compas: true },
  { id: 'nazareno', crea: andar(353), pos: nazareno, cerca: 8, vol: 0.7, compas: true },
  { id: 'dolorosa', crea: andar(359), pos: dolorosa, cerca: 8, vol: 0.7, compas: true },
  { id: 'san juan', crea: andar(367), pos: sanJuan, cerca: 8, vol: 0.7, compas: true },
  { id: 'cristal', crea: cristal, pos: dolorosa, cerca: 6, vol: 0.55, compas: true },
  { id: 'público', crea: () => murmullo(12, { voces: 24, semilla: 373 }), pos: [6, 1.6, 9], cerca: 34, vol: 0.38, eco: 0.2 },
  { id: 'el lago', crea: () => murmullo(11, { voces: 14, semilla: 379 }), pos: [-14, 1.6, 4], cerca: 18, vol: 0.34, eco: 0.2 },
  { id: 'balcones', crea: () => murmullo(10, { voces: 6, semilla: 383 }), pos: [-3, 6.6, -14], cerca: 8, vol: 0.45 },
  { id: 'noche', crea: brisa, pos: [-16, 9, -6], cerca: 60, vol: 0.3 },
]; void abs; void floor;
