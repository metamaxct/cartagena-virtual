// El Campo de Cartagena hacia 1900: molino de harina, molino de agua con su balsa, noria de sangre, aljibe, era y casa. Metros; +z mira al sur.
// Es una escena de conjunto: cada pieza sigue el tipo descrito en las fuentes, pero no retrata una finca concreta.
import { suave, dia } from './aire.js';
const { hypot, sin, cos } = Math;
export const B = [-38, 40, -28, 30], BASE = -4.4, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]], SOL = [-0.52, 0.6, 0.62], CICLO = 120, VIENTO = 1.12;
export const HARINA = { x: -20, z: -12, y: 2.4, alto: 10, r0: 3.4, r1: 2.65, cap: 2.2, eje: 11.15, sale: 3.75, L: 6.2, palos: 8, pisos: [3.4, 6.7], vuelta: 11 };
export const AGUA = { x: 15, z: -10, y: 1.5, alto: 8, r0: 2.95, r1: 2.3, cap: 2.0, eje: 9.1, sale: 3.4, L: 5.4, palos: 8, pisos: [4.6], rueda: { y: 1.55 }, vuelta: 9 };
export const RUEDA = { x: AGUA.x + 4.5, y: AGUA.y + AGUA.rueda.y, z: AGUA.z, r: 1.5, fondo: -3.1 }, BALSA = { x: 27, z: 7, r: 8, h: 1.25, agua: 0.95 };
export const NORIA = { x: 4, z: 9, r: 4.5, h: 0.8, tiro: 3.55, rueda: { x: 1.05, r: 1.15 } }, ERA = { x: -16, z: 8, r: 8, tiro: 4.6 }, ALJIBE = { x: -31, z: 10, w: 3.6, l: 8, h: 1.5 }, CASA = { x: -1, z: -18, w: 12, l: 6.4, h: 3.5 };
export const HUERTA = [9, 39, 18.5, 29.4], TRIGO = [-37.4, 6, 20, 29.4];
export const alt = (x, z) => HARINA.y * (1 - suave(5.2, 11.5, hypot(x - HARINA.x, (z - HARINA.z) * 1.08))) + 0.05 * sin(x * 0.31 + 1) * cos(z * 0.27);
export const pisa = (x, z) => { const a = hypot(x - AGUA.x - 1.2, z - AGUA.z); if (a < 5.6) return AGUA.y; if (hypot(x - NORIA.x, z - NORIA.z) < NORIA.r) return NORIA.h; return alt(x, z) + (hypot(x - ERA.x, z - ERA.z) < ERA.r ? 0.12 : 0); };
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40;
  for (const m of [HARINA, AGUA]) if (hypot(x - m.x, z - m.z) < m.r0 + 0.3 && (techada || z < m.z - 1.5)) return m.y + m.alto + m.cap; if (Math.abs(x - CASA.x) < 6.5 && Math.abs(z - CASA.z) < 3.8) return 5.4; if (hypot(x - RUEDA.x, z - RUEDA.z) < 1.8) return 4.8; if (hypot(x - BALSA.x, z - BALSA.z) < BALSA.r + 0.4) return 1.4; if (Math.abs(x - ALJIBE.x) < 2.2 && Math.abs(z - ALJIBE.z) < 4.6) return 3.2; return pisa(x, z) + 0.25;
}
export const vistas = {
  conjunto: { texto: 'El campo entero', a: 0.12, b: 0.4, d: 70, t: [0, 2, 0], vertical: { a: 0.12, b: 0.52, d: 118, t: [0, 1, 0] } },
  harina: { texto: 'El molino de harina', a: 0.5, b: 0.1, d: 25, ancho: 1.2, t: [-19, 8.6, -11] },
  muelas: { texto: 'Dentro del molino de harina', a: 0.0, b: 0.12, d: 15.5, ancho: 1.2, t: [-20, 8.2, -12], abre: true },
  piedras: { texto: 'Las muelas', a: -0.1, b: 0.24, d: 6.2, ancho: 1.2, t: [-20, 10.6, -12], abre: true },
  agua: { texto: 'El molino de agua', a: 0.55, b: 0.14, d: 25, ancho: 1.2, t: [17.5, 6, -9] },
  engranaje: { texto: 'El engranaje y la rueda', a: 0.25, b: 0.16, d: 13, ancho: 1.2, t: [17.2, 4.6, -10], abre: true },
  arcaduces: { texto: 'Los arcaduces', a: 1.15, b: 0.22, d: 7.4, ancho: 1.2, t: [19.6, 3.3, -9.6] },
  balsa: { texto: 'La balsa', a: 0.35, b: 0.42, d: 25, ancho: 1.2, t: [26, 1, 7] },
  noria: { texto: 'La noria de sangre', a: 0.4, b: 0.34, d: 12, ancho: 1.2, t: [4, 1.6, 9] },
  era: { texto: 'La era', a: -0.25, b: 0.34, d: 19, ancho: 1.2, t: [-16, 0.8, 8] },
  aljibe: { texto: 'El aljibe', a: 0.75, b: 0.26, d: 14, ancho: 1.2, t: [-30.6, 1.2, 10.4] },
  casa: { texto: 'La casa', a: 0.25, b: 0.16, d: 17, ancho: 1.2, t: [-0.5, 2.2, -16.5] },
};
export const luz = { ...dia({ sol: 4.6, tono: 0xffe6bc, exposicion: 1.24 }), relleno: [0xd4dce4, 0xb8935c, 1.25], entorno: 0.45 };
export const silueta = [...contorno.map(([x, z]) => [x, BASE - 1, z]), ...contorno.map(([x, z]) => [x, 4, z]), [HARINA.x, 19.5, HARINA.z], [AGUA.x, 15.5, AGUA.z]];
