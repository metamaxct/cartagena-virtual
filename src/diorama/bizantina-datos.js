// El barrio bizantino sobre el Teatro Romano, hacia 590. Metros; +x este, +z sur, y = 0 en la antigua orquesta.
// [D] documentado; [H] hipótesis para la maqueta. Los anillos siguen la curva de la cávea, como las casas excavadas.
import { suave, dia } from './aire.js';
const { sin, cos, atan2, hypot, max, min, floor } = Math;
export const B = [-23, 23, -20, 19], BASE = -7, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]];
export const C = [0, 19]; // centro de la cávea [H]
export const SOL = [-0.55, 0.62, 0.56], CICLO = 110;
export const PELDANO = { alto: 0.38, fondo: 0.74 }; // gradas del teatro
// Anillos de casas: [r interior, r exterior, nivel del suelo]; entre medias, callejones
export const ANILLOS = [[8.6, 13.6, 0.35], [15.2, 20.6, 1.75], [22.2, 27.4, 3.35]], MURO = 0.42, ALTO = 2.55, CORTE = 1.25; // al quitar los tejados, los muros quedan cortados como en una excavación
export const polar = (r, a) => [C[0] + r * sin(a), C[1] - r * cos(a)];
export const rad = (x, z) => hypot(x - C[0], z - C[1]), ang = (x, z) => atan2(x - C[0], C[1] - z);
// Casas: [anillo, ángulo 0, ángulo 1, patio (celda), puerta (celda y lado), almacén?]. Celdas: 0 dentro-oeste, 1 dentro-este, 2 fuera-oeste, 3 fuera-este
export const CASAS = [
  { n: 0, a0: -1.42, a1: -0.82, patio: 1, corte: 0.55 }, { n: 0, a0: -0.68, a1: -0.02, patio: 0, corte: 0.42 }, { n: 0, a0: 0.14, a1: 0.78, patio: 1, corte: 0.56 }, { n: 0, a0: 0.92, a1: 1.44, patio: 0, corte: 0.45 },
  { n: 1, a0: -1.16, a1: -0.8, patio: 1, corte: 0.52 }, { n: 1, a0: -0.7, a1: -0.3, patio: 0, corte: 0.44, taller: 1 }, { n: 1, a0: -0.19, a1: 0.2, patio: 1, corte: 0.57, almacen: 1 }, { n: 1, a0: 0.31, a1: 0.7, patio: 0, corte: 0.43 }, { n: 1, a0: 0.8, a1: 1.15, patio: 1, corte: 0.5 },
  { n: 2, a0: -0.78, a1: -0.5, patio: 0, corte: 0.46 }, { n: 2, a0: -0.42, a1: -0.1, patio: 1, corte: 0.55, ruina: 1 }, { n: 2, a0: 0.02, a1: 0.33, patio: 0, corte: 0.45 }, { n: 2, a0: 0.42, a1: 0.72, patio: 1, corte: 0.54 },
];
const RUIDO = (x, z) => 0.04 * sin(x * 1.7 + z) + 0.03 * sin(z * 2.3 - x * 0.7);
export const nivel = (r) => { let y = 0; ANILLOS.forEach(([r0, , n], i) => { const p = i ? ANILLOS[i - 1][2] : 0; y += (n - p) * suave(r0 - 1.45, r0 - 0.25, r); }); return y + 0.5 * floor(max(0, r - 27.9) / 0.74) * 0.76; };
// Escalones entre callejones: [ángulo, anillo]; andar da la altura de quien pasa por encima
export const ESCALONES = [[-0.75, 0], [0.85, 0], [-0.75, 1], [0.75, 1], [-0.245, 1], [0.255, 1], [-0.46, 2], [-0.04, 2], [0.375, 2]];
export function andar(x, z) { const r = rad(x, z), a = ang(x, z); let y = suelo(x, z); for (const [b, i] of ESCALONES) { const [r0, , n] = ANILLOS[i], p = i ? ANILLOS[i - 1][2] : 0, k = floor((r - r0 + 1.77) / 0.34); if (k < 0 || k > 4) continue; const h = p + ((n - p) * (k + 1)) / 5 + 0.04, d = Math.abs(a - b) * r; y = Math.max(y, y + (h - y) * (1 - suave(0.55, 0.95, d))); } return y; }
export function suelo(x, z) { const r = rad(x, z); return nivel(r) + (r < 27.9 ? RUIDO(x, z) : 0); }
export const enCasa = (x, z, m = 0) => { const r = rad(x, z), a = ang(x, z); return CASAS.find((c) => { const [r0, r1] = ANILLOS[c.n], g = m / max(4, r); return r > r0 - m && r < r1 + m && a > c.a0 - g && a < c.a1 + g; }); };
export function macizo(x, z, techada = true) { if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const c = enCasa(x, z, 0.3); return suelo(x, z) + (c ? (techada ? 3.6 : 1.35) : 0.3); }
// Punto dentro de una casa: u a lo ancho, v de dentro afuera
export const enCelda = (c, u, v) => { const [r0, r1] = ANILLOS[c.n]; return polar(r0 + (r1 - r0) * v, c.a0 + (c.a1 - c.a0) * u); };
const V = (c, u, v, y = 0.9) => { const [x, z] = enCelda(CASAS[c], u, v); return [x, ANILLOS[CASAS[c].n][2] + y, z]; };
export const vistas = {
  conjunto: { texto: 'El barrio entero', a: 0.5, b: 0.62, d: 74, t: [0, 1, 0], vertical: { a: 0.42, b: 0.74, d: 150, t: [0, 1, 0] } },
  casas: { texto: 'Las casas diminutas', a: 0.15, b: 0.86, d: 24, ancho: 1.3, t: [0, 1.5, 1.5], abre: true },
  callejon: { texto: 'El callejón', a: 0.95, b: 0.42, d: 11.5, ancho: 1.3, t: [0.4, 1.6, 4.8], abre: true },
  gradas: { texto: 'Las gradas como suelo', a: 0.34, b: 0.8, d: 9.5, ancho: 1.3, t: V(10, 0.45, 0.6, 0.4), abre: true },
  teatro: { texto: 'Lo que queda del teatro', a: 0.15, b: 0.42, d: 22, ancho: 1.3, t: [-3, 5.6, -12.5] },
  almacen: { texto: 'Ánforas de medio mundo', a: -0.35, b: 0.78, d: 8.6, ancho: 1.3, t: V(6, 0.45, 0.62, 0.5), abre: true },
  monedas: { texto: 'Monedas diminutas', a: -0.2, b: 0.86, d: 3.6, ancho: 1.2, t: V(5, 0.72, 0.28, 0.9), abre: true },
  aguja: { texto: 'Aguja, peine y anillo', a: 0.4, b: 0.86, d: 3.4, ancho: 1.2, t: V(7, 0.7, 0.72, 0.8), abre: true },
  molino: { texto: 'El patio y la muela', a: 0.5, b: 0.82, d: 6.6, ancho: 1.25, t: V(2, 0.74, 0.3, 0.6), abre: true },
  muros: { texto: 'Muros de retales', a: 0.45, b: 0.16, d: 6.5, ancho: 1.25, t: V(1, 0.6, 0.0, 1.2) },
  letrero: { texto: 'Griego y latín', a: 0.1, b: 0.14, d: 3.9, ancho: 1.25, t: [2.9, 0.75, 11.4] },
  plaza: { texto: 'La gente del puerto', a: 0.4, b: 0.3, d: 15, ancho: 1.35, t: [-1, 1, 13] },
};
export const luz = { ...dia({ sol: 4.2, tono: 0xffe8c8, exposicion: 1.34 }), relleno: [0xd8d2c8, 0xb8946a, 1.35], entorno: 0.42 };
export const silueta = [...contorno.flatMap(([x, z]) => [[x, BASE - 4, z], [x, z < 0 ? 9.5 : 3.5, z]])];
void cos; void min;
