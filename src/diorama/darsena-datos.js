// La dársena del Arsenal en tres momentos: en obras (hacia 1754), recién terminada (1782) y hoy. Metros; +x hacia levante, +z hacia el agua; el muelle corre por z = 0 y dobla en x = OESTE.
// [D] consta en una fuente; [F] visto en planos o fotografías; [H] hipótesis: la dársena real mide unos 550 × 318 m y aquí se ve una esquina.
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, hypot, PI } = Math;
export const B = [-60, 60, -46, 44], BASE = -14, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]], SOL = [-0.5, 0.56, 0.62], CICLO = 180;
export const Q = 1.7, FONDO = -9.5, PLAN = -9.7, OESTE = -42; // [D] 9,5 m de calado; 30 pies de rey (9,75 m) bajo el agua para fundar el muelle
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.23 + 0.6) + 0.3 * sin(x * 0.67 - z * 0.53 + 1) + 0.2 * sin(z * 1.27 + x * 0.8);
// ---------- la obra ----------
export const ATAGUIA = { x0: 15, x1: 19.4, y: 1.1 }, RAMPA = { x: -42.4, w: 2.5, z0: 1, z1: 40 }, POZA = { x: 8.6, z: 13, w: 6.4, d: 13, y: -11.7 };
export const HILADA = 0.62, NACE = 11.4; // el muro nuevo acaba en x = NACE, en la primera hilada
export const topeMuro = (x) => { if (x < -20) return Q; const n = Math.floor((x + 20) / 1.9); return max(PLAN + HILADA, Q - 0.18 - HILADA * (n + 1)); };
const yRampa = (z) => PLAN + (Q - PLAN) * suave(RAMPA.z0, RAMPA.z1, z) ** 1;
export function sueloObra(x, z) {
  const n = N(x, z), tierra = Q - 0.12 + 0.1 * n; let y;
  if (x > ATAGUIA.x1) { const s = suave(-12, 24, z + 1.5 * sin(x * 0.2)); return z < -11.5 ? tierra : tierra + (-7.6 + 0.5 * n - tierra) * s ** 0.8; } // la orilla que había
  if (x > ATAGUIA.x0) { return z < -11 ? tierra : ATAGUIA.y + 0.06 * n; }
  const oeste = suave(-37.5, -48.5, x), norte = suave(-3.4, -12.5, z), hondo = PLAN + 0.12 * n + (abs(x - POZA.x) < POZA.w / 2 && abs(z - POZA.z) < POZA.d / 2 ? POZA.y - PLAN : 0);
  y = hondo + (tierra - hondo) * max(oeste, norte);
  if (z < -1.8 && x < NACE) { const r = topeMuro(x) - 0.75 + 0.08 * n; if (r > y) y = r; }
  { const d = abs(x - RAMPA.x), k = suave(RAMPA.w + 1.6, RAMPA.w, d) * suave(-3, 1, z); if (k > 0) y += (yRampa(z) + 0.05 * n - y) * k; }
  return min(y, max(tierra, y > Q ? tierra : -99));
}
export const orilla = (x, z) => (x > ATAGUIA.x1 ? sueloObra(x, z) : 5); // para el agua de la obra: solo a levante de la ataguía
// ---------- terminada ----------
export const enAgua = (x, z) => x > OESTE && z > 0;
export const sueloFin = (x, z) => (enAgua(x, z) ? FONDO : Q);
export const estado = (t) => { const u = ((t % CICLO) + CICLO) % CICLO, s = (a, b) => suave(a, b, u); return { u, obra: 1 - s(66, 68) + s(178, 179.6), fin: s(66, 68) - s(178, 179.6), agua: s(69, 79), nave: s(79, 82) - s(116, 118.5), hoy: s(118.5, 121.5) - s(173, 176) }; };
export const dato = { t: 0, llena: true }, HORA = { obra: 8, llena: 86, hoy: 124 };
export const pisaObra = sueloObra, pisa = sueloFin;
// Edificios y barcos
export const ALMACEN = { x: -14, z: -30, w: 66, d: 13, h: 10.2 }, TORRE = { x: 41, z: -32 }, NAVE = { x: 4, y: -5.9, z: 11.6, yaw: PI / 2 }, SUB = { x0: -29, x1: 36, z: 7.2, r: 3.6, y: -2.1 }, REMOLCA = { x: -36.2, z: 26, L: 21, w: 7 };
export const PONTON = { x: 40, z: 25, L: 15, w: 7.4 }, CABRIA = { x: -11.5, z: -4.6 }, TINGLADO = { x: -36, z: -22, w: 15, d: 8 }, CANTERA = { x: 0, z: -21 }, GRUA = { x: 50, z: -8 };
export const PALMAS = [[-52, -14], [-52, 4], [-52, 22], [24, -13], [32, -13], [54, -14]], FAROLAS = [[-46, -4], [-22, -4], [2, -4], [26, -4], [48, -4], [-46, 18], [-46, 34]], PLATANOS = [[-49, -40], [-30, -19.5], [-14, -19.5], [2, -19.5], [18, -19.5]];
export const COCHES = [[-37, -12, 0, 0xb8bcc0], [-34, -12, 0, 0x3a4a5c], [-28, -12, 0, 0x8c2f2a], [12, -9.4, PI / 2, 0xd8d8d4]];
export function macizo(x, z) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const e = estado(dato.t), obra = e.obra > 0.5, y = obra ? sueloObra(x, z) : sueloFin(x, z);
  if (obra) {
    if (x < NACE + 0.5 && x > OESTE && z < 0.6 && z > -2.6) return topeMuro(x) + 0.9; if (abs(x - POZA.x) < 4.4 && abs(z - POZA.z) < 7.6) return 3.4; if (x > ATAGUIA.x0 - 1 && x < ATAGUIA.x1 + 0.7) return ATAGUIA.y + 0.8;
    if (abs(x - PONTON.x) < PONTON.L / 2 + 1 && abs(z - PONTON.z) < PONTON.w / 2 + 1) return 8; if (hypot(x - CABRIA.x, z - CABRIA.z) < 3.6) return Q + 8.6; if (abs(x - TINGLADO.x) < TINGLADO.w / 2 + 0.6 && abs(z - TINGLADO.z) < TINGLADO.d / 2 + 0.8) return Q + 5.4; return max(y, x > ATAGUIA.x1 && z > -4 ? 0 : -99) + 0.4;
  }
  if (abs(x - ALMACEN.x) < ALMACEN.w / 2 + 0.8 && abs(z - ALMACEN.z) < ALMACEN.d / 2 + 0.8) return Q + ALMACEN.h + 4.2;
  if (e.nave > 0.5) { if (abs(x - NAVE.x) < 33 && abs(z - NAVE.z) < 8.6) return 27; } if (e.hoy > 0.5) { if (abs(x - TORRE.x) < 8.6 && abs(z - TORRE.z) < 4.6) return Q + 26; if (x > SUB.x0 - 1 && x < SUB.x1 + 1 && abs(z - SUB.z) < SUB.r + 0.8) return abs(x - 7) < 7 ? 8 : 2.4; if (abs(x - REMOLCA.x) < 4.6 && abs(z - REMOLCA.z) < 12) return 11; for (const [a, b] of PALMAS) if (hypot(x - a, z - b) < 2.4) return Q + 10; for (const [a, b] of FAROLAS) if (hypot(x - a, z - b) < 0.8) return Q + 7; for (const [a, b] of COCHES) if (hypot(x - a, z - b) < 2.6) return Q + 1.9; if (hypot(x - GRUA.x, z - GRUA.z) < 4) return Q + 17; }
  for (const [a, b] of PLATANOS) if (hypot(x - a, z - b) < 3) return Q + 8; return max(y, enAgua(x, z) ? 0 : -99) + 0.35;
}
const m = (n, seg) => [HORA[n], CICLO, seg];
export const vistas = {
  conjunto: { texto: 'La dársena en obras', a: 0.24, b: 0.56, d: 128, t: [0, -2, 0], momento: m('obra', 56), vertical: { a: 0.3, b: 0.66, d: 224, t: [0, -2, 0] } },
  pozo: { texto: 'Casi diez metros bajo el mar', a: -0.32, b: 0.34, d: 46, ancho: 1.3, t: [-8, -4, 6], momento: m('obra', 54) },
  ataguia: { texto: 'La ataguía', a: 0.5, b: 0.42, d: 40, ancho: 1.3, t: [16, -2, 26], momento: m('obra', 54) },
  bombas: { texto: 'Las bombas de cadena', a: -0.9, b: 0.36, d: 17, ancho: 1.3, t: [8.6, 1, 13], momento: m('obra', 54) },
  manivela: { texto: 'A la manivela', a: -0.5, b: 0.2, d: 8, ancho: 1.3, t: [8.4, 1.6, 15.6], momento: m('obra', 54) },
  muro: { texto: 'El muro del muelle', a: 0.5, b: 0.34, d: 25, ancho: 1.3, t: [-6, -3.4, -0.4], momento: m('obra', 54) },
  canteros: { texto: 'Los canteros', a: 0.3, b: 0.34, d: 13, ancho: 1.3, t: [0, 2.4, -20], momento: m('obra', 54) },
  rampa: { texto: 'La rampa', a: 0.86, b: 0.42, d: 27, ancho: 1.3, t: [-41, -2.4, 20], momento: m('obra', 54) },
  picos: { texto: 'A pico y espuerta', a: 0.4, b: 0.36, d: 13, ancho: 1.3, t: [-24, -8.5, 22], momento: m('obra', 54) },
  ponton: { texto: 'Limpiar el fondo', a: 0.4, b: 0.26, d: 27, ancho: 1.3, t: [40, 1.4, 25], momento: m('obra', 54) },
  ingeniero: { texto: 'El ingeniero', a: 0.42, b: 0.22, d: 9, ancho: 1.3, t: [-26, 3, -5.6], momento: m('obra', 54) },
  terminada: { texto: 'La dársena, terminada', a: -0.3, b: 0.47, d: 112, t: [0, 3, -2], momento: m('llena', 28), vertical: { a: -0.3, b: 0.46, d: 190, t: [0, 3, -2] } },
  navio: { texto: 'Un navío al muelle', a: 0.66, b: 0.16, d: 52, ancho: 1.3, t: [2, 7, 8], momento: m('llena', 28) },
  muelle: { texto: 'El muelle en 1782', a: 2.6, b: 0.2, d: 22, ancho: 1.3, t: [-24, 3, -3], momento: m('llena', 28) },
  hoy: { texto: 'El Arsenal hoy', a: 0.34, b: 0.47, d: 114, t: [0, 2, -4], momento: m('hoy', 46), vertical: { a: 0.34, b: 0.48, d: 196, t: [0, 2, -4] } },
  submarino: { texto: 'El submarino', a: 0.6, b: 0.2, d: 44, ancho: 1.3, t: [6, 1.6, 6], momento: m('hoy', 46) },
  bajo: { texto: 'La dársena sin agua', a: 0.42, b: 0.2, d: 60, ancho: 1.3, t: [4, -3, 5], abre: true, momento: m('hoy', 46) },
  visita: { texto: 'La visita', a: 0.3, b: 0.16, d: 11, ancho: 1.3, t: [-12, 3.1, -3.4], momento: m('hoy', 46) },
  reloj: { texto: 'La torre del reloj', a: -0.34, b: 0.12, d: 40, ancho: 1.3, t: [41, 14, -31], momento: m('hoy', 46) },
  remolcador: { texto: 'El remolcador', a: 0.72, b: 0.22, d: 32, ancho: 1.3, t: [-36, 3, 26], momento: m('hoy', 46) },
};
export const luz = { ...dia({ sol: 4.0, exposicion: 1.24 }) };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 1, z], [x, 12, z]]); void cos;
