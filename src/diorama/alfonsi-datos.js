// La Cartagena de Alfonso X, hacia 1275-1279: castillo en obras, villa en la ladera, iglesia, casa de la Orden de Santa María de España y puerto. Metros; +z hacia el mar, +x hacia levante.
// [D] consta en una fuente; [F] visto en planos o en el terreno; [H] hipótesis.
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, PI, hypot, floor } = Math;
export const BP = [-58, 58, -52, 100], BASE = -12, contorno = [[BP[0], BP[2]], [BP[1], BP[2]], [BP[1], BP[3]], [BP[0], BP[3]]], B = BP;
export const SOL = [-0.55, 0.46, 0.55], CICLO = 150;
const N = (x, z) => 0.5 * sin(x * 0.21 + z * 0.13) + 0.3 * sin(x * 0.47 - z * 0.39 + 1) + 0.2 * sin(z * 0.9 + x * 0.6);
export const ALTO = 15, GRADA = 2.3, ORILLA = 23;
// [F] la alcazaba andalusí ocupa la cima; [H] trazado simplificado de sus lados
export const RECINTO = [[-23, -36], [-17, -43.5], [4, -45], [20, -41], [24.5, -30], [17, -17], [-6, -14.5], [-21, -20]], MURO = { g: 1.6, h: 6.2 }, PUERTA = { x: 5.5, z: -15.75 };
// [D] planta rectangular, muros de 4 m, pilar central y bóvedas de crucería; [H] medidas exteriores
export const TORRE = { x: -5, z: -31, w: 18, d: 15, g: 4, piso: 15.05, b0: 2.5, clave: 5.4, suelo2: 6.2, h: 10.6 }, LINTERNA = { x: 24.5, z: -30, y: 13 };
export const IGLESIA = { x: -36, z: 3, w: 20, d: 8.6, h: 6.4, y: 6.6 }, ORDEN = { x: 40, z: 9, w: 24, d: 17, y: 4.2 }, PLAZA = { x: 5.5, z: 15, w: 19, d: 9, y: 2.9 };
export const MUELLE = { x: 14, z0: 20, z1: 47, w: 3.6, y: 1.5 };
export const GALERA = { x: -14, z: 50, L: 38, B: 4.8, bancos: 24, paso: 1.05, z0: -12.2, asiento: 1.35, tolete: 3.0 }, NAVE = { x: 21.2, z: 46.5, L: 25, B: 8 };
export const NAOS = [{ x: -2, z: 84, yaw: PI - 0.25 }, { x: 32, z: 82, yaw: PI + 0.45 }, { x: -38, z: 80, yaw: PI - 0.7 }]; // [D] tres naos llegaron a Cartagena sin sus capitanes
const llano = (p, x, z, m = 2.6) => suave(m, 0, max(abs(x - p.x) - p.w / 2, abs(z - p.z) - p.d / 2));
const ladera = (x, z) => ALTO - (ALTO - 1.35) * suave(1, 3.12, hypot(x / 27, (z + 30) / 17)) + 0.12 * N(x, z);
export const calle = (z) => PUERTA.x + 1.6 * sin((z + 15) * 0.16);
export function suelo(x, z) {
  const b = ladera(x, z), k = b / GRADA, f = k - floor(k), esc = (floor(k) + suave(0.72, 0.98, f)) * GRADA, villa = suave(1.05, 1.2, hypot(x / 27, (z + 30) / 17)) * suave(21, 17, z) * suave(-34, -27, z); let y = b + (max(1.3, esc) - b) * 0.85 * villa;
  const c = suave(3.6, 2.1, abs(x - calle(z))) * suave(-17, -13, z); y += (b - y) * c;
  for (const p of [IGLESIA, ORDEN, PLAZA]) { const q = p === IGLESIA ? { ...p, w: p.w + 7, d: p.d + 7 } : p; y += (p.y - y) * llano(q, x, z); }
  const mar = -4.8 - 0.5 * N(x * 0.5, z * 0.5), a = suave(ORILLA - 2, ORILLA + 17, z + 1.5 * N(x, 3)); y += (mar - y) * a; if (hypot(x / 27, (z + 30) / 17) < 1.02) y = ALTO + 0.04 * N(x * 3, z * 3); return y;
}
// Casas de la villa: x, z, ancho, fondo, alto, tipo. [H]
const casas = []; { let n = 0; for (const [z, a, b] of [[-7, -46, 52], [0.4, -50, 25], [7.4, -20, 25], [13.6, -52, 25]]) for (let x = a; x < b; x += 7.4) { const h = abs(sin(n * 12.9 + z) * 43.7) % 1, X = x + 1.6 * h, w = 5 + 1.6 * h, d = 4.6 + 0.9 * (h * 7 % 1); n++; const cerca = (p, m) => abs(X - p.x) < p.w / 2 + w / 2 + m && abs(z - p.z) < p.d / 2 + d / 2 + m; if (abs(X - calle(z)) < w / 2 + 2.4 || cerca(IGLESIA, 2.6) || cerca(ORDEN, 1.2) || cerca(PLAZA, 0.6) || (z > 13 && abs(X - IGLESIA.x) < 11)) continue; casas.push([X, z + 0.8 * (h - 0.5), w, d, 3 + 2.4 * (h * 3 % 1), n % 5]); } for (const [x, z] of [[35, -16], [43, -20], [51, -14], [38, -28], [-40, -16], [-48, -21], [-35, -24]]) casas.push([x, z, 6, 5, 3.4, (n++) % 5]); }
export const CASAS = casas;
const enPoli = (x, z, P) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
const aLado = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const dentro = (x, z) => enPoli(x, z, RECINTO);
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const en = (p, m = 0.7) => abs(x - p.x) < p.w / 2 + m && abs(z - p.z) < p.d / 2 + m;
  if (en(TORRE)) return techada || z < TORRE.z + 2 ? TORRE.piso + TORRE.h + 1.5 : TORRE.piso + 0.5; for (let i = 0; i < 8; i++) if (aLado(x, z, RECINTO[i], RECINTO[(i + 1) % 8]) < 1.5) return ALTO + MURO.h + 1.6; for (const p of RECINTO) if (hypot(x - p[0], z - p[1]) < 3.6) return ALTO + 10.5; if (hypot(x - LINTERNA.x, z - LINTERNA.z) < 4) return ALTO + LINTERNA.y + 5;
  if (en(IGLESIA)) return IGLESIA.y + IGLESIA.h + 5; if (en(ORDEN) && (z < ORDEN.z - 1 || x > ORDEN.x + 6)) return ORDEN.y + 9; for (const [cx, cz, w, d, h] of CASAS) if (abs(x - cx) < w / 2 + 0.7 && abs(z - cz) < d / 2 + 0.7) return suelo(cx, cz) + h + 2.4;
  if (abs(x - GALERA.x) < 4.4 && abs(z - GALERA.z) < 21) return 3; if (abs(x - NAVE.x) < 4.8 && abs(z - NAVE.z) < 14) return 7; for (const n of NAOS) if (hypot(x - n.x, z - n.z) < 12) return 7;
  return max(0, suelo(x, z)) + 0.4;
}
export const vistas = {
  conjunto: { texto: 'La villa, el castillo y el puerto', a: 0.42, b: 0.42, d: 190, t: [0, 4, 18], vertical: { a: 0.5, b: 0.6, d: 290, t: [0, 4, 20] } },
  castillo: { texto: 'El castillo en obras', a: 0.5, b: 0.42, d: 66, ancho: 1.3, t: [0, 17, -29] },
  torre: { texto: 'Dentro de la torre', a: 0.08, b: 0.42, d: 12.8, ancho: 1, t: [-5, 17.6, -30], abre: true },
  grua: { texto: 'La grúa de rueda', a: 0.8, b: 0.3, d: 25, ancho: 1.3, t: [-4, 26.5, -31] },
  canteros: { texto: 'El taller de los canteros', a: -0.7, b: 0.36, d: 10.4, ancho: 1, t: [12.6, 16.2, -26] },
  puerta: { texto: 'La puerta de la villa', a: 0.16, b: 0.1, d: 19, ancho: 1.3, t: [5.4, 17.6, -14] },
  iglesia: { texto: 'La iglesia de Santa María', a: -0.35, b: 0.24, d: 31, ancho: 1.3, t: [-36.5, 10.4, 4] },
  fuero: { texto: 'El fuero en la plaza', a: 0.3, b: 0.3, d: 15, ancho: 1.3, t: [4.4, 4.2, 14.6] },
  orden: { texto: 'La casa de la Orden', a: 0.32, b: 0.34, d: 34, ancho: 1.3, t: [39, 7, 9] },
  freires: { texto: 'Los freires de la estrella', a: 0.25, b: 0.14, d: 7.5, ancho: 1.3, t: [35.2, 5.7, 13.4] },
  galera: { texto: 'La galera', a: 0.75, b: 0.36, d: 40, ancho: 1.3, t: [-14, 2.6, 47] },
  bancos: { texto: 'Dos hombres por banco', a: 0.7, b: 0.6, d: 10.5, ancho: 1.2, t: [-14, 1.6, 48] },
  nave: { texto: 'La nave de Ultramar', a: 1.0, b: 0.24, d: 40, ancho: 1.3, t: [20.5, 5, 45] },
  naos: { texto: 'Tres naos sin capitán', a: 0.25, b: 0.2, d: 52, ancho: 1.5, t: [-1, 5, 80] },
  cubierta: { texto: 'Los que volvieron', a: 0.95, b: 0.55, d: 17, ancho: 1.2, t: [-2, 3.6, 84] },
};
export const luz = { ...dia({ sol: 4.4, tono: 0xffe0b8, exposicion: 1.3 }), relleno: [0xcfd4d6, 0xa8906c, 1.25], entorno: 0.48 };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 4, z], [x, 4, z]]).concat([[TORRE.x, 33, TORRE.z], [LINTERNA.x, 33, LINTERNA.z]]);
