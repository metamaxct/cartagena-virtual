// Santa María la Vieja en tres momentos: hacia 1910, en 1939 y hoy. Metros; +z hacia el puerto, −z hacia el Teatro Romano, +x a la izquierda de quien mira desde el Teatro.
// [F] visto en fotografías; [H] hipótesis. La huella general sale de OpenStreetMap (unos 35 × 41 m).
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, floor, hypot } = Math;
export const B = [-26, 26, -17, 42], BASE = -12.5, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]];
export const SOL = [0.5, 0.66, -0.56], CICLO = 120;
export const N = { c: 4.4, l: 11, z0: 7.5, z1: 31, tramos: 4, imposta: 5.6, boveda: 8.6 }, TRAMO = (N.z1 - N.z0) / N.tramos;
export const PORTADA = { x: 9, w: 8.2, z1: 7.5, bajo: 6.2, alto: 12.4 }, TORRE = { x: 14.3, z: 28.4, w: 4.8, bajo: 13, alto: 19.5 }, CAPILLA = { x: 16.1, z: 12.6, r: 4.6 };
export const alero = (x) => { const a = abs(x); return a < N.c ? 15.4 - 0.42 * a : 13 - 0.42 * (a - N.c); }; // perfil del hastial [F]
const C = [-6, -62], R0 = 58.6, MURO = -3.2;
export const CAVEA = { C, R0, MURO, alto: 0.38, fondo: 0.76, y: -3.6 };
const cerro = (x, z) => 3.4 * suave(19.5, 26, x) * (1 - suave(30, 34, z)) * suave(-2.6, 5, z);
const RUIDO = (x, z) => 0.03 * sin(x * 1.3 + z) + 0.02 * sin(z * 2.1 - x * 0.7);
// Debajo de todo: la grada excavada y la calle del lado del puerto
export function suelo(x, z) { if (z < MURO) { const r = hypot(x - C[0], z - C[1]); return CAVEA.y - (r < R0 ? CAVEA.alto * (floor((R0 - r) / CAVEA.fondo) + 1) : 0) + cerro(x, z); } if (z > 34.4) return -3.6; return cerro(x, z) + (z > 31.6 || abs(x) > 15.5 ? RUIDO(x, z) : 0); }
export const plaza = (x, z) => -0.12 + cerro(x, z) + RUIDO(x, z); // el barrio que tapaba el Teatro
export const pisa = (x, z) => (z < MURO ? plaza(x, z) : suelo(x, z));
// Tres estados y sus relevos: cuánto hay de cada uno, de 0 a 1
export function estado(t) { const u = ((t % CICLO) + CICLO) % CICLO, a = 1 - suave(50, 53.5, u) + suave(116, 119.6, u), c = suave(80.5, 84, u) - suave(113, 116, u); return { u, a, b: suave(51.5, 54, u) - suave(79, 82, u), c, barrio: 1 - suave(80, 84, u) + suave(114, 118, u) }; }
export const HORA = { pie: 6, herida: 58, hoy: 88 };
const dentro = (x, z, x0, x1, z0, z1, m = 0.4) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m;
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const y = z < MURO ? 0 : suelo(x, z);
  if (z < -9 && abs(x) > 12) return 7.6; if (dentro(x, z, PORTADA.x - 4.1, PORTADA.x + 4.1, 0, PORTADA.z1)) return 13.2; if (dentro(x, z, TORRE.x - 2.4, TORRE.x + 2.4, TORRE.z - 2.4, TORRE.z + 2.4)) return 21; if (hypot(x - CAPILLA.x, z - CAPILLA.z) < CAPILLA.r + 0.4) return 16;
  if (dentro(x, z, -N.l, N.l, N.z1 - 0.7, N.z1 + 0.7)) return alero(min(N.l, max(-N.l, x))) + 0.6; if (hypot(x, z - N.z0) < 5.8 && z < N.z0) return techada ? 13.5 : 10;
  if (dentro(x, z, -15.4, 15.4, 9, 30) && abs(x) > N.l) return y + 7; if (dentro(x, z, -N.l, N.l, N.z0, N.z1)) return techada ? alero(x) + 0.5 : abs(abs(x) - N.l) < 0.9 ? 10 : abs(abs(x) - N.c) < 0.9 ? 11.9 : 1.5; return y + 0.3;
}
const en = (n) => [HORA[n], CICLO, { pie: 40, herida: 18, hoy: 22 }[n]];
export const vistas = {
  conjunto: { texto: 'La Catedral en pie', a: 2.55, b: 0.42, d: 82, t: [0, 3.5, 13], momento: en('pie'), vertical: { a: 2.5, b: 0.5, d: 165, t: [0, 3.5, 13] } },
  puerto: { texto: 'La fachada del puerto', a: 0.28, b: 0.2, d: 42, t: [2, 8, 30], momento: en('pie') },
  portada: { texto: 'La puerta principal', a: 3.0, b: 0.12, d: 17, ancho: 1.3, t: [8.6, 5.6, 0], momento: en('pie') },
  nave: { texto: 'Las tres naves', a: -1.05, b: 0.98, d: 32, ancho: 1.35, t: [0, 3, 17], abre: true, momento: en('pie') },
  altar: { texto: 'El altar mayor', a: 0.0, b: 0.2, d: 13, ancho: 1.3, t: [0, 3, 7.5], abre: true, momento: en('pie') },
  naveB: { texto: '1939: la nave hundida', a: -1.2, b: 0.62, d: 32, ancho: 1.35, t: [0, 3, 18], abre: true, momento: en('herida') },
  herida: { texto: '1939: sin tejados', a: 2.6, b: 0.4, d: 58, ancho: 1.35, t: [0, 5, 15], abre: true, momento: en('herida') },
  hoy: { texto: 'Hoy, sobre el Teatro', a: 2.9, b: 0.3, d: 60, t: [1, 2.5, 6], abre: true, momento: en('hoy') },
  pilar: { texto: 'Columnas y capiteles', a: -1.05, b: 0.22, d: 17, ancho: 1.3, t: [4.4, 4.6, 15.5], abre: true, momento: en('hoy') },
  socorro: { texto: 'La capilla del Socorro', a: 2.35, b: 0.4, d: 26, ancho: 1.3, t: [15, 8, 11], momento: en('hoy') },
  gradas: { texto: 'El Teatro que había debajo', a: 3.35, b: 0.42, d: 27, ancho: 1.35, t: [-4, -4.5, -8], abre: true, momento: en('hoy') },
  visita: { texto: 'De visita', a: -0.2, b: 0.42, d: 13, ancho: 1.3, t: [-7.2, 1.2, 15.6], abre: true, momento: en('hoy') },
};
export const luz = { ...dia({ sol: 4.4, tono: 0xffe4c2, exposicion: 1.34 }), relleno: [0xd4d4d2, 0xb8946a, 1.35], entorno: 0.44 };
export const silueta = [...contorno.flatMap(([x, z]) => [[x, BASE - 4, z], [x, 3.5, z]]), [0, 16, 31], [14, 20, 28], [-11, 12, 8], [16, 16, 12]]; void cos;
