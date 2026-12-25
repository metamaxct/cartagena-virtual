// Las galeras en el puerto, diciembre de 1601. Metros; +z hacia el mar, +x hacia levante. Segunda peana: un cabo con su torre de vigía y una galeota corsaria.
// [D] consta en una fuente; [F] visto en planos o en el terreno; [H] hipótesis.
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, PI, atan2 } = Math;
export const BP = [-64, 64, -50, 84], BASE = -13, rect = ([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(BP);
export const BT = [84, 136, -24, 40], contornoT = rect(BT);
export const B = [-64, 136, -50, 84];
export const SOL = [-0.5, 0.42, 0.62], CICLO = 150;
export const Q = 1.35; // cota del muelle
// [H] galera ordinaria: unos 46 m de eslora, 24 bancos por banda y un remo por banco con cuatro hombres
export const G = { L: 46, B: 5.4, bancos: 24, paso: 1.2, z0: -13.8, asiento: 1.5, tolete: 3.65, ty: 1.55, fuera: 8.6, hombres: 4 };
export const AMARRE = [{ x: -17, z: 28.5 }, { x: 13, z: 28.5 }]; // popa al muelle
export const RUTA = { x: 60, z: 68, R: 45 }, LARGO = 4 * RUTA.x + 2 * PI * RUTA.R, BOGA = 3;
export const PASA = 24; // segundo en que la galera cruza por el centro
export function ruta(t, o = {}) {
  let s = ((60 + ((t - PASA) * LARGO) / CICLO) % LARGO + LARGO) % LARGO; const { x: a, z, R } = RUTA, m = PI * R;
  if (s < 2 * a) return Object.assign(o, { x: s - a, z, yaw: PI / 2 }); s -= 2 * a;
  if (s < m) { const f = s / R; return Object.assign(o, { x: a + R * sin(f), z: z + R - R * cos(f), yaw: atan2(cos(f), sin(f)) }); } s -= m;
  if (s < 2 * a) return Object.assign(o, { x: a - s, z: z + 2 * R, yaw: -PI / 2 }); s -= 2 * a;
  { const f = s / R; return Object.assign(o, { x: -a - R * sin(f), z: z + R + R * cos(f), yaw: atan2(-cos(f), -sin(f)) }); }
}
const N = (x, z) => 0.5 * sin(x * 0.21 + z * 0.13) + 0.3 * sin(x * 0.47 - z * 0.39 + 1) + 0.2 * sin(z * 0.9 + x * 0.6);
export const MURO = { z: -15, x0: -30, x1: 34, alto: 5.2, puerta: -2 }; // [D] la muralla del Deán cerraba la ciudad por el puerto; [H] trazado
export const TORRE = { x: 104, z: -3, r: 3.4, y: 7.5, alto: 10.5 }, GALEOTA = { x: 112, z: 27, yaw: 2.2 };
export function suelo(x, z) {
  if (x > 80) { const c = 8 + 1.6 * N(x, 3), k = suave(c + 5, c - 9, z); return -5.2 + 1.6 * abs(N(x * 1.7, z * 1.9)) * (0.4 + k) + (TORRE.y + 5.2) * k + 1.2 * k * N(x, z) * suave(4.2, 8, Math.hypot(x - TORRE.x, z - TORRE.z)); }
  const fondo = -5.2 - 0.5 * N(x * 0.5, z * 0.5), playa = suave(-27, -33, x);
  const tierra = Q + 11 * suave(24, 62, x) * suave(-13, -46, z) + (z < -4 ? 0.05 * N(x * 2, z * 2) : 0), arena = Q - (Q + 5.2) * suave(-5, 46, z) + 0.06 * N(x * 2, z * 3), roca = suave(38, 44, x + 0.4 * N(z, x)), corte = z > 0.05 ? fondo : tierra;
  const pie = fondo + (Q - fondo) * suave(12, 0, z + 2 * N(x, z)) * (0.75 + 0.35 * abs(N(x * 2, z * 2))), base = roca > 0 && z > 0 ? corte + (pie - corte) * roca : corte;
  return playa > 0 ? base + (min(arena, z > 0 ? arena : tierra) - base) * playa : base;
}
export const CASAS = [ // x, z, ancho, fondo, alto, color, giro del tejado
  [-46, -28, 24, 15, 8.6, 0], [-8, -40, 26, 9, 8.4, 1], [15, -33, 8, 11, 5.6, 2], [24, -35, 8, 12, 6.4, 3], [-26, -40, 8, 12, 5.8, 2], [33, -26, 8, 8, 5.2, 4], [42, -20, 8, 8, 4.8, 2], [43, -32, 9, 8, 5.4, 3], [53, -27, 8, 9, 4.8, 4], [54, -40, 9, 9, 5.6, 2], [34, -43, 9, 8, 5.4, 1], [53, -14, 7, 7, 4.2, 3],
];
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; if (x > BT[0] - 1) { if (z < BT[2] - 1 || z > BT[3] + 1) return -40; const d = Math.hypot(x - TORRE.x, z - TORRE.z); return d < TORRE.r + 0.7 ? TORRE.y + TORRE.alto + 1.5 : Math.hypot(x - GALEOTA.x, z - GALEOTA.z) < 11 ? 3 : max(0, suelo(x, z)) + 0.4; } if (x > BP[1] + 1) return -40;
  for (const [cx, cz, w, d, h] of CASAS) if (abs(x - cx) < w / 2 + 0.7 && abs(z - cz) < d / 2 + 0.7) return suelo(cx, cz) + h + 2.6;
  if (x > MURO.x0 - 1 && x < MURO.x1 + 1 && abs(z - MURO.z) < 1.5) return Q + MURO.alto + 1.4;
  AMARRE.forEach(() => 0); for (const [i, g] of AMARRE.entries()) if (abs(x - g.x) < 4.6 && abs(z - g.z) < 24) return i && techada ? 5 : 2.4;
  return max(0, suelo(x, z)) + 0.4;
}
export const vistas = {
  conjunto: { texto: 'El puerto y las galeras', a: 0.36, b: 0.42, d: 205, t: [42, 0, 14], vertical: { a: 0.5, b: 0.6, d: 330, t: [28, 0, 16] } },
  popas: { texto: 'De popa al muelle', a: 2.72, b: 0.26, d: 38, ancho: 1.3, t: [-3, 2.4, 12] },
  bancos: { texto: 'Cuatro hombres por remo', a: 0.75, b: 0.62, d: 11, ancho: 1.2, t: [-17, 1.6, 31] },
  crujia: { texto: 'El pasillo del cómitre', a: 0.02, b: 0.34, d: 17, ancho: 1.3, t: [-17, 1.8, 24] },
  tienda: { texto: 'Invierno bajo la lona', a: 0.6, b: 0.62, d: 27, ancho: 1.3, t: [13, 2, 27], abre: true },
  espolon: { texto: 'El espolón y los cañones', a: 0.55, b: 0.2, d: 17, ancho: 1.3, t: [-17, 2, 47] },
  boga: { texto: 'A golpe de remo', a: 0.5, b: 0.24, d: 40, ancho: 1.2, t: [2, 2.6, 66], momento: [PASA - 5, CICLO, 12] },
  oferta: { texto: 'Cuatrocientos soldados', a: 0.5, b: 0.16, d: 7.6, ancho: 1.3, t: [-1.8, 2.5, -5.4] },
  plaza: { texto: 'La ciudad y su muralla', a: 0.25, b: 0.42, d: 52, ancho: 1.3, t: [-4, 3, -20] },
  playa: { texto: 'Carena en la playa', a: 0.5, b: 0.24, d: 24, ancho: 1.3, t: [-48, 1.4, 4] },
  torre: { texto: 'La torre de vigía', a: 0.5, b: 0.16, d: 34, ancho: 1.3, t: [104, 12, -3] },
  galeota: { texto: 'La galeota corsaria', a: 0.9, b: 0.24, d: 34, ancho: 1.3, t: [112, 3, 24] },
};
export const luz = { ...dia({ sol: 4.4, tono: 0xffe0b8, exposicion: 1.3 }), relleno: [0xcfd4d6, 0xa8906c, 1.25], entorno: 0.48 };
export const silueta = [...contorno, ...contornoT].flatMap(([x, z]) => [[x, BASE - 4, z], [x, 4, z]]).concat([[TORRE.x, 20, TORRE.z], [-17, 14, 28], [13, 14, 28]]);
