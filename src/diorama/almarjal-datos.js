// El Almarjal de Cartagena en tres momentos: el pantano de 1887, el relleno hacia 1900 y el Ensanche hacia 1928. Metros; la ciudad vieja queda detrás (−z). El suelo nuevo está en Y; el del pantano, cerca de 0.
// [D] consta en una fuente; [F] visto en planos; [H] hipótesis. El lugar es un trozo cualquiera del Almarjal, no una parcela concreta.
import { suave, dia } from './aire.js';
import { dentro } from './plaza-kit.js';
const { sin, cos, abs, max, min, hypot, PI } = Math;
export const B = [-52, 52, -46, 42], BASE = -6, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]], SOL = [-0.52, 0.56, 0.64], CICLO = 180;
export const Y = 1.7, AGUA = -0.26, CANAL = { z: 17, w: 1.5, y: -1.0, x0: -39.4 }, CAMINO = { x: -44, w: 3.6 }, CERRO = { x: 32, z: -13, r: 9, y: 0.95 }, MURO = { z: -36, y: 7.8, g: 4, a: 14 };
const N = (x, z) => 0.5 * sin(x * 0.33 + z * 0.21 + 0.4) + 0.3 * sin(x * 0.71 - z * 0.49 + 1) + 0.2 * sin(z * 1.31 + x * 0.77);
export const CHARCAS = [[-22, 1, 11, 6.5, 0.9], [4, -11, 12, 6, 0.8], [18, 4, 9, 5, 0.9], [-26, -20, 8, 4, 0.7], [40, 7, 8, 4.5, 0.8], [-20, 33, 12, 5, 0.8], [14, 32, 11, 6, 0.95], [40, 31, 8, 6, 0.8]];
export function sueloBase(x, z) {
  const n = N(x, z); let y = 0.12 + 0.1 * n; for (const [a, b, r, s, h] of CHARCAS) { const d = hypot((x - a) / r, (z - b) / s) + 0.1 * n; y -= h * suave(1.02, 0.62, d); }
  { const k = suave(CERRO.r + 4, CERRO.r - 3, hypot(x - CERRO.x, z - CERRO.z)); y += (CERRO.y - y) * k; } { const k = suave(-29, -33.5, z); y += (1.1 + 0.05 * n - y) * k; }
  if (x > CANAL.x0) { const t = abs(z - CANAL.z), k = suave(CANAL.w + 2.1, CANAL.w - 0.2, t + 0.25 * n); y += (CANAL.y + 0.08 * n - y) * k; }
  { const k = suave(CAMINO.w + 2.6, CAMINO.w, abs(x - CAMINO.x)); y = max(y, y + (Y + 0.03 * n - y) * k); } return y;
}
// El terraplén avanza desde el camino: x del frente para cada z
export const frente = (z) => -3 + 2.6 * sin(z * 0.17 + 0.5) + 1.3 * sin(z * 0.43);
export const alturaTierra = (x, z) => { const f = suave(frente(z) + 3.7, frente(z), x) * (x > CANAL.x0 ? suave(CANAL.w + 1.3, CANAL.w + 3.4, abs(z - CANAL.z)) : 1) * suave(-34, -31, z); return f; };
export const sueloTierra = (x, z) => { const b = sueloBase(x, z), k = alturaTierra(x, z); return k < 0.01 ? b - 0.5 : b - 0.5 * (1 - suave(0, 0.16, k)) + (Y + 0.018 * N(x * 1.3, z * 1.7) - b) * k; };
export const sueloObra = (x, z) => max(sueloBase(x, z), sueloTierra(x, z));
// ---------- el Ensanche ----------
export const CALLE = { x: 6, z0: -5, z1: 7, sur: 37.5 }, ACERA = 2.6, FOSO = [-5, 5, 11.5, 34], FONDO = -1.75;
export const P = { chaflan: [[-30, -26], [-8.6, -26], [-8.6, -12.8], [-13.8, -7.6], [-30, -7.6]], casas: [[-49.5, -22], [-30, -22], [-30, -7.6], [-49.5, -7.6]], levante: [[8.6, -12.8], [8.6, -26], [27, -26], [27, -7.6], [13.8, -7.6]], obra: [[27, -21], [43, -21], [43, -7.6], [27, -7.6]] }, ALTO = { chaflan: 17.4, casas: 11.6, levante: 15.6, obra: 8 };
export const VILLAS = [{ x: -19.5, z: 20.5, c: 0 }, { x: -38.5, z: 20.5, c: 1 }], SOLAR = [9.4, 51, 10.4, 34.6];
export const ARBOLES = [...[-46, -38, -30, -22, 18, 26, 34, 42].map((x) => [x, -6.3]), ...[-46, -34, -24, -13, 14, 24, 34, 44].map((x) => [x, 8.3]), ...[14, 22, 30].map((z) => [-7.3, z]), ...[14, 22, 30].map((z) => [7.3, z]), [-7.3, -20], [7.3, -20]], FAROLAS = [[-7.2, 8.2], [7.2, -6.2], [-26, -6.4], [30, 8.4], [-7.3, 34.6], [7.3, 26]], AUTOS = [[-20, -2.4, PI / 2], [3.1, -20, PI]];
export const estado = (t) => { const u = ((t % CICLO) + CICLO) % CICLO, s = (a, b) => suave(a, b, u); return { u, base: 1 - s(117.6, 118) + s(178, 179), antes: 1 - s(57, 60) + s(178, 179.6), terra: s(60, 70) - s(117, 118), obra: s(70, 73) - s(115, 117.5), suelo: s(117.6, 118) - s(178, 179), casas: s(118.5, 124) - s(174, 177.5) }; };
export const dato = { t: 0, tapada: true }, HORA = { charca: 10, relleno: 80, hoy: 130 };
export const enFoso = (x, z) => x > FOSO[0] && x < FOSO[1] && z > FOSO[2] && z < FOSO[3];
export const calzada = (x, z) => abs(x) < CALLE.x || (z > CALLE.z0 && z < CALLE.z1) || z > CALLE.sur;
export const pisa = (x, z) => (calzada(x, z) ? Y - 0.14 : Y);
export const suelo = sueloObra;
export function macizo(x, z) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const e = estado(dato.t);
  if (e.suelo < 0.5) { if (z < MURO.z + 1.2 && z > MURO.z - MURO.g - 0.8) return abs(x) < MURO.a && e.obra > 0.4 ? 3.6 : MURO.y + 1.9; if (z <= MURO.z - MURO.g) return 12; if (abs(x - CERRO.x - 2) < 5.6 && abs(z - CERRO.z + 1) < 4.4) return CERRO.y + 5.6; return max(AGUA, e.terra > 0.05 ? sueloObra(x, z) : sueloBase(x, z)) + 0.5; }
  for (const k in P) if (dentro(x, z, P[k]) || dentro(x + 0.8, z - 0.9, P[k]) || dentro(x - 0.8, z - 0.9, P[k])) return Y + ALTO[k] + 3.4; for (const v of VILLAS) if (abs(x - v.x) < 6.6 && abs(z - v.z) < 7) return Y + 11.4; if (z < -33 && abs(x) > 10) return Y + 9;
  for (const [a, b] of ARBOLES) if (hypot(x - a, z - b) < 1.7) return Y + 5.6; for (const [a, b] of FAROLAS) if (hypot(x - a, z - b) < 0.6) return Y + 5; return (!dato.tapada && enFoso(x, z) ? FONDO : Y) + 0.4;
}
const m = (n, seg) => [HORA[n], CICLO, seg];
export const vistas = {
  conjunto: { texto: 'El Almarjal', a: 0.36, b: 0.46, d: 104, t: [0, 0, -2], momento: m('charca', 44), vertical: { a: 0.36, b: 0.52, d: 184, t: [0, 0, -2] } },
  lavanderas: { texto: 'Las lavanderas', a: 1.05, b: 0.3, d: 12.5, ancho: 1.3, t: [-6, 0.5, 17], momento: m('charca', 44) },
  charca: { texto: 'El agua quieta', a: -0.5, b: 0.17, d: 15, ancho: 1.3, t: [-20, 0.5, 2], momento: m('charca', 44) },
  barrilla: { texto: 'La barrilla', a: 0.7, b: 0.22, d: 11, ancho: 1.3, t: [15, 0.8, 11.4], momento: m('charca', 44) },
  enfermo: { texto: 'Las fiebres', a: 0.3, b: 0.15, d: 11, ancho: 1.3, t: [32, 1.9, -9.6], momento: m('charca', 44) },
  eucaliptos: { texto: 'Los eucaliptos', a: -0.55, b: 0.2, d: 14, ancho: 1.3, t: [24, 1.6, -8], momento: m('charca', 44) },
  muralla: { texto: 'La ciudad encerrada', a: -0.3, b: 0.2, d: 34, ancho: 1.3, t: [-2, 4, -36], momento: m('charca', 44) },
  relleno: { texto: 'El relleno', a: -0.42, b: 0.42, d: 90, t: [0, 0, 0], momento: m('relleno', 30), vertical: { a: -0.42, b: 0.52, d: 170, t: [0, 0, 0] } },
  vagonetas: { texto: 'Las vagonetas', a: 0.75, b: 0.24, d: 15, ancho: 1.3, t: [-3.6, 1.6, 4.4], momento: m('relleno', 30) },
  carros: { texto: 'Carros de tierra', a: 0.9, b: 0.24, d: 14, ancho: 1.3, t: [-7, 1.9, -13], momento: m('relleno', 30) },
  canal: { texto: 'El canal', a: -0.8, b: 0.32, d: 20, ancho: 1.3, t: [2, 0, 17], momento: m('relleno', 30) },
  derribo: { texto: 'Cae la muralla', a: 0.3, b: 0.24, d: 30, ancho: 1.3, t: [0, 3.4, -35], momento: m('relleno', 30) },
  plano: { texto: 'El plano nuevo', a: 0.4, b: 0.3, d: 8.5, ancho: 1.3, t: [-24, 2.6, -4], momento: m('relleno', 30) },
  ensanche: { texto: 'El Ensanche', a: 0.34, b: 0.46, d: 100, t: [0, 2, -2], momento: m('hoy', 40), vertical: { a: 0.34, b: 0.52, d: 180, t: [0, 2, -2] } },
  chaflan: { texto: 'La esquina cortada', a: 0.62, b: 0.16, d: 34, ancho: 1.3, t: [-12, 8.4, -10], momento: m('hoy', 40) },
  hotelitos: { texto: 'Los hotelitos', a: 0.26, b: 0.24, d: 34, ancho: 1.3, t: [-27, 4, 24], momento: m('hoy', 40) },
  solar: { texto: 'Los solares vacíos', a: 0.4, b: 0.24, d: 24, ancho: 1.3, t: [26, 2.2, 21], momento: m('hoy', 40) },
  calle: { texto: 'La calle nueva', a: 0.38, b: 0.13, d: 17, ancho: 1.15, t: [-4, 3, 7.6], momento: m('hoy', 40) },
  debajo: { texto: 'Lo que hay debajo', a: 0.42, b: 0.62, d: 27, ancho: 1.3, t: [0, 0, 22.5], abre: true, momento: m('hoy', 40) },
};
export const luz = { ...dia({ sol: 4.0, exposicion: 1.26 }) };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 1, z], [x, 10, z]]); void cos; void min;
