// San Ginés de la Jara en febrero de 1612. Metros; +x hacia el sur (monte Miral), +z hacia poniente, que es donde está quien mira. El Mar Menor queda a la izquierda.
// [D] consta en una fuente; [P] medido sobre la planta de 1612 publicada por Sánchez Medrano (±10 %); [H] hipótesis: las alturas y las distancias al monte, muy encogidas.
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, hypot, floor } = Math;
export const B = [-46, 86, -52, 46], BP = B, BASE = -6, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]], SOL = [-0.5, 0.52, 0.62], CICLO = 200;
export const IGLESIA = { x0: -8, x1: 0, z0: -9.2, z1: 13.8, h: 9.2 }, SACRISTIA = { x0: -8, x1: 0, z0: -13.4, z1: -9.2, h: 6.2 }, TORRE = { x0: -13.5, x1: -8, z0: -13.4, z1: 7.6, h: 6.4, h2: 10.6, z2: 0.6 }; // [P]
export const PATIO = { x0: 0, x1: 24, z0: -13.4, z1: 12.9 }, GAL = { n: 4, e: -4.5, r: -7.8, y1: 3.8, y2: 7.3, hecho: 14 }, CUADRA = { x0: 24, x1: 29.6, z0: -11.5, z1: 12.9, h: 3.3 }, COLUMNA = { x: 14, z: 4 }; // [P] patio y cuarto; [D] caballerizas y hospedería
export const HUERTO = [-6, 36, -49.5, -15.4];
// Nueve ermitas en el monte [D]; su sitio, [H]
export const ERMITAS = [[47, 14, 0], [53, 27, 1], [57, 8, 2], [60, -9, 0], [63, -28, 1], [69, -15, 2], [70, 4, 0], [72, 24, 1], [80, 6, 3]];
export const SENDA = [[24, 32], [36, 24], [43, 17.5], [50, 24], [56, 23], [58, 13], [56, 2], [57, -4], [60, -20], [66, -23], [69, -9], [67, -1], [72, 9], [69, 19], [75, 20], [79, 11]];
// Quince capillas del Rosario en el huerto: [D] que las había; [H] una por misterio y su sitio
export const MISTERIOS = [...[-20, -26, -32, -38, -44].map((z) => [-4, z, Math.PI / 2]), ...[3, 9, 15, 21, 27].map((x) => [x, -48, 0]), ...[-44, -38, -32, -26, -20].map((z) => [34, z, -Math.PI / 2])];
const seg = (x, z, [a, b], [c, d]) => { const t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return hypot(x - a - t * (c - a), z - b - t * (d - b)); };
export const camino = (x, z) => { let d = 99; for (let i = 1; i < SENDA.length; i++) d = min(d, seg(x, z, SENDA[i - 1], SENDA[i])); d = min(d, seg(x, z, [-46, 36], [-6, 30]), seg(x, z, [-6, 30], [24, 32]), seg(x, z, [24, 32], [30, 46])); return suave(1.9, 0.8, d); };
const N = (x, z) => 0.5 * sin(x * 0.23 + z * 0.17) + 0.3 * sin(x * 0.51 - z * 0.41 + 1) + 0.2 * sin(z * 0.97 + x * 0.6);
export const monte = (x, z) => { const u = suave(37, 96, x + 4 * sin(z * 0.06 + 1)); return 26 * u * (0.84 + 0.16 * cos((z - 2) * 0.05)) + 1.5 * u * sin(z * 0.17 + x * 0.07) + 0.8 * u * N(x * 1.9, z * 1.7); };
const llano = (x, z) => 0.1 + 0.14 * N(x, z) * suave(-16, -24, x) + 0.1 * N(x, z) * suave(20, 30, z) + monte(x, z);
const COTA = ERMITAS.map(([x, z]) => llano(x, z));
export function suelo(x, z) { let y = llano(x, z); ERMITAS.forEach(([a, b], i) => { const d = hypot(x - a, z - b); if (d < 10) y += (COTA[i] - y) * suave(10, 2.5, d); }); return y; }
export const pisa = (x, z) => (x > IGLESIA.x0 - 6 && x < IGLESIA.x1 && z < IGLESIA.z1 + 0.6 && z > TORRE.z0 ? 0.2 : suelo(x, z) + 0.01);
// El Santísimo sale de la torre, rodea la explanada y entra en la iglesia nueva [D el traslado, H el trayecto]
export const PROCESION = [[-10.75, 3], [-10.75, 20], [-8, 28.5], [4, 30], [17, 27], [17, 20], [7, 18.6], [-4, 19.6], [-4, -5.4], [-10.75, -5.4]];
const caja = (x, z, c, m = 0.7) => x > c.x0 - m && x < c.x1 + m && z > c.z0 - m && z < c.z1 + m;
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const y = suelo(x, z);
  if (caja(x, z, TORRE, 2.4)) return z < TORRE.z2 + 1 ? (abs(z + 6) < 3 ? 15 : 12.6) : 8.4; if (caja(x, z, IGLESIA, 0.5)) return techada ? 12.4 : 9.6; if (caja(x, z, SACRISTIA)) return 9.4;
  if (x > 0 && x < 24.6 && z > -14 && z < GAL.e + 0.8) return x < GAL.hecho + 0.6 ? 10.4 : 9; if (x > -0.5 && x < GAL.n + 0.8 && z < 12.9 && z > -14) return 5.8; if (caja(x, z, CUADRA)) return 6; if (x > 0 && x < 24 && abs(z - 12.6) < 0.9) return 4; if (hypot(x - COLUMNA.x, z - COLUMNA.z) < 2) return 8.4; if (caja(x, z, PATIO, 0)) return 2.3;
  for (const [a, b] of ERMITAS) if (hypot(x - a, z - b) < 3.6) return max(y, suelo(a, b) + 6.2); for (const [a, b] of MISTERIOS) if (hypot(x - a, z - b) < 1.7) return 3.6; if (x > HUERTO[0] && x < HUERTO[1] && z > HUERTO[2] && z < HUERTO[3]) return z < -36 ? 2.2 : 4.6;
  return y + 0.5;
}
export const vistas = {
  conjunto: { texto: 'San Ginés de la Jara, 1612', a: -0.16, b: 0.36, d: 158, t: [14, 5, -2], vertical: { a: -0.3, b: 0.46, d: 250, t: [14, 4, -2] } },
  monasterio: { texto: 'La casa entera', a: 0.3, b: 0.5, d: 66, ancho: 1.3, t: [6, 2.4, 2] },
  fachada: { texto: 'La iglesia nueva', a: 0.2, b: 0.14, d: 28, ancho: 1.3, t: [-4.4, 5, 13] },
  torre: { texto: 'La torre fuerte', a: -0.85, b: 0.26, d: 37, ancho: 1.3, t: [-10.5, 5, -2] },
  esmeriles: { texto: 'Los esmeriles', a: -0.8, b: 0.3, d: 12.5, ancho: 1.2, t: [-11, 7.4, 4.2] },
  santisimo: { texto: 'El Santísimo', a: 0.3, b: 0.2, d: 25, ancho: 1.4, t: [2, 2.2, 25.6] },
  explanada: { texto: 'La fiesta', a: -0.3, b: 0.3, d: 42, ancho: 1.4, t: [3, 2, 22] },
  nave: { texto: 'Dentro de la iglesia', a: 0.1, b: 0.72, d: 30, ancho: 1.2, t: [-4, 2, 3], abre: true },
  altar: { texto: 'El altar', a: 0.2, b: 0.42, d: 17, ancho: 1.1, t: [-4, 3, -5.6], abre: true },
  patio: { texto: 'El patio de los naranjos', a: 0.32, b: 0.5, d: 30, ancho: 1.3, t: [13.6, 1.4, 3.4] },
  columna: { texto: 'San Simeón en su columna', a: 0.5, b: 0.24, d: 15, ancho: 1.2, t: [14, 4.2, 4] },
  claustro: { texto: 'El cuarto nuevo, en obras', a: -0.3, b: 0.24, d: 25, ancho: 1.3, t: [16.6, 4, -4.8] },
  hospederia: { texto: 'Para los que vienen de lejos', a: -0.6, b: 0.26, d: 27, ancho: 1.3, t: [26.4, 2, 12] },
  huerto: { texto: 'El huerto y los misterios', a: 2.7, b: 0.42, d: 48, ancho: 1.3, t: [14, 1.6, -33] },
  capilla: { texto: 'Una capilla del Rosario', a: -0.34, b: 0.12, d: 9.5, ancho: 1.1, t: [14.6, 1.7, -46.6] },
  miral: { texto: 'Nueve ermitas', a: -0.72, b: 0.26, d: 82, ancho: 1.3, t: [62, 14, 2] },
  ermita: { texto: 'Una ermita', a: -0.5, b: 0.2, d: 19, ancho: 1.2, t: [57.4, 9.6, 8.4] },
  mar: { texto: 'De cara al Mar Menor', a: 1.9, b: 0.24, d: 78, ancho: 1.4, t: [2, 9, 0] },
};
export const luz = { ...dia({ sol: 4.1, tono: 0xffe4c0, exposicion: 1.28 }), relleno: [0xcdd6dc, 0xa48c68, 1.2], entorno: 0.48 };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 3, z], [x, suelo(x, z) + 2, z]]).concat([[-11, 14, -6], [80, suelo(80, 6) + 6, 6], [86, suelo(86, 2) + 1, 2]]);
void floor;
