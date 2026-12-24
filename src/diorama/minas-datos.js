// Una mina romana de plata de la sierra de Cartagena, en corte, hacia el año 100 a. C. Metros; x a lo largo del corte, z hacia quien mira (el corte es z = 0), y = 0 en la explanada de los hornos.
// Es una mina compuesta: cada parte viene de un yacimiento distinto de la sierra. [R] Cabezo Rajao; [S] Sancti Spiritus; [G] El Gorguel y Cabezo del Pino; [E] escorial Roma; [F] Barranco del Francés; [H] hipótesis para la maqueta.
const { sin, cos, PI, max, min, abs, hypot, sqrt } = Math;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const X0 = -38, X1 = 38, Z0 = -25, Z1 = 0, BASE = -21, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
export const SOL = [-0.42, 0.62, 0.66]; // [H] mañana que entra por el corte
export const CICLO = 110; // [H] un cesto de mineral, desde la veta hasta la piedra de machacar
// ---------- fuera ----------
export const CIMA = 10, T1 = 6, T2 = 3.2, T3 = 0, VIA = -0.9; // [H] plataformas: pozo, machacado, lavado, hornos y camino
export const MURO1 = 3.6, MURO2 = 18.6;
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.17 + 1.7) + 0.3 * sin(x * 0.67 - z * 0.53) + 0.2 * sin(z * 1.13 + x * 0.81 + 2);
export function monte(x, z) {
  const k = suave(-8.6, -10.2, z), paso = (c, w) => suave(c - 0.16 - w * k, c + 0.16 + w * k, x); // rampas al fondo, muros delante
  let y = CIMA - (CIMA - T1) * suave(-15.6, -10.4, x) - (T1 - T2) * paso(MURO1, 3.2) - (T2 - T3) * paso(MURO2, 3.2) - (T3 - VIA) * suave(30.6, 32.4, x);
  y -= 3.4 * suave(-27.5, -37, x) + 0.35 * N(x, z) * suave(-26.5, -29, x);
  const f = suave(-13.2, -18.5, z) * suave(32, 25, x), casa = 1 - suave(0, 2.2, max(abs(x - CASA.x) - 5.2, abs(z - CASA.z) - 3.4, 0)); // la ladera sube por detrás
  return y + f * (1 - casa) * (2.2 + 1.5 * suave(10, -22, x) + 1.1 * N(x, z)) + 0.05 * N(x * 3, z * 3) * suave(30.5, 28, x);
}
export const CASA = { x: -4.4, z: -15.4, w: 8.4, d: 4.6, h: 2.5 }; // [F] dos salas con suelo de losetas; [H] alzado
// ---------- dentro ----------
export const POZO = { x: -22, z: -0.75, r: 1.12, y0: -13.6, forro: 3 }; // [R] pozos de unos dos metros de diámetro; el fondo real pasa de cien metros [H] aquí, 23
export const PINT = { x: 11, z: -0.8, r: 0.95, y0: -17.4, y1: -6 }; // [R] pozo interior
export const NIVEL = -6, HONDO = -17, DESAG = -13.6; // suelo de cada galería
export const SALA = { x: -1.4, y: NIVEL, a: 9, h: 8.2, d: 8.4 }; // [S] anchurón; el mayor medía 36 por 25 metros y 30 de alto
export const PILARES = [[-5.2, -4.6, 1.25], [1.6, -5.2, 1.4], [5.0, -3.0, 0.85]]; // [S] pilares de mineral sin sacar
export const TORNO = { x: 11, z: -3.95, r: 1.42, alto: 2.0, eje: 2.78 }; // [R] cilindro, rueda de clavijas, engranaje y palanca
export const NORIA = { x: -7.6, y: -15.1, z: -1.9, r: 1.95 }; // [H] forma; en la sierra apareció una noria de desagüe
export const FRENTE = { x: 24.2, z: -1.3 }; // donde se pica
// Huecos: distancia con signo, negativa en el aire
const caja = (p, x0, x1, y0, h, d, r = 0.7) => { // galería: suelo plano y techo redondeado, abierta hacia el corte
  const cx = (x0 + x1) / 2, qx = abs(p[0] - cx) - (x1 - x0) / 2, qz = max(-d - p[2], 0) + 0, py = p[1] - y0; const z = -d - p[2], u = max(z + r, 0), v = max(py - h + r, 0); return max(qx, z, py - h, hypot(u, v) - r, -py) + 0 * qz;
};
const pozo = (p, q, y0, y1) => max(hypot(p[0] - q.x, p[2] - q.z) - q.r, y0 - p[1], p[1] - y1);
const rug = (x, y, z) => 0.13 * sin(x * 1.9 + 2 * sin(y * 1.3 + z)) + 0.1 * sin(y * 2.7 + z * 2.1 + x * 0.6) + 0.07 * sin(z * 4.3 - x * 3.1 + y * 2);
export function hueco(x, y, z) {
  const p = [x, y, z], g = rug(x, y, z), S = SALA; let d = 99; const u = (v) => { d = min(d, v); }, piso = (f, y0) => max(f + g * suave(y0 + 0.1, y0 + 0.9, y), y0 - y);
  u(piso(caja(p, POZO.x - 0.4, -9.4, NIVEL, 2.15, 2.3), NIVEL)); // al anchurón
  { const ex = (x - S.x) / S.a, ey = max(0, y - S.y - 0.6) / (S.h - 0.6), ez = max(0, -z) / S.d; let f = (sqrt(ex * ex + ey * ey + ez * ez) - 1) * 4.6; f += 0.8 * g * suave(S.y, S.y + 1.6, y) * 2; for (const [a, b, r] of PILARES) f = max(f, r * (1 + 0.22 * (abs(y + 2.4) / 3.6) ** 2) + 0.22 * sin(y * 1.7 + a) + g - hypot(x - a - 0.25 * sin(y * 0.8), z - b)); u(max(f, S.y - y)); }
  u(piso(caja(p, 6.4, 17.6, NIVEL, 3.8, 6, 1.3), NIVEL)); // sala del torno
  u(piso(caja(p, PINT.x - 1.3, FRENTE.x, HONDO, 1.95, 2.5), HONDO)); // galería honda, hacia la veta
  u(piso(caja(p, -12, PINT.x, HONDO, 1.75, 2.2), HONDO)); u(piso(caja(p, -12.2, -4, HONDO - 0.7, 4.9, 3.5, 1.2), HONDO - 0.7)); // hacia la noria y su cámara
  u(piso(caja(p, POZO.x - 1.6, -8.6, DESAG, 1.75, 2.0), DESAG)); // canal al pie del pozo
  u(pozo(p, POZO, POZO.y0, 40)); u(pozo(p, PINT, PINT.y0, NIVEL + 0.2));
  { const t = suave(17.2, 23, x), y0 = NIVEL + 2.2 * t; u(max(piso(caja(p, 17, 23.4, y0, 1.25 - 0.3 * t, 1.5, 0.4), y0))); } // labor estrecha que busca la veta
  { const t = suave(-7, -12.5, x), y0 = -2 + 2.6 * t; u(piso(caja(p, -13.6, -6.6, y0, 1.5 - 0.35 * t, 1.6, 0.4), y0)); } // otra, por encima
  { const t = suave(-23, -33, x), y0 = -0.3 + 1.6 * t; u(max(piso(caja(p, -33.6, POZO.x - 0.4, y0, 1.6 - 0.3 * t, 1.7, 0.4), y0))); } // al oeste, tras la otra veta
  { const t = suave(9, 0, x), y0 = -11.5 + 1.1 * t; u(max(piso(caja(p, 0.4, PINT.x, y0, 1.6 - 0.35 * t, 1.6, 0.4), y0))); } // a media altura del pozo interior
  return d;
}
export const roca = (x, y, z) => max(y - monte(x, z), -hueco(x, y, z), z - Z1);
// Vetas: 1 en el corazón del mineral
export function veta(x, y, z) {
  const w = 0.5 * sin(x * 0.5 + z * 0.4) + 0.3 * sin(x * 1.3 + 1), a = abs(y - (-1.6 - 0.62 * (x + 4)) + 1.7 * w) / (1.05 + 0.5 * sin(x * 0.37 + 2)), b = abs(x - (13.5 + 0.55 * (y + 6)) + 1.2 * sin(y * 0.6)) / (0.35 + 0.2 * sin(y * 0.9)), c = hypot((x - 24.6) / 2.6, (y + 16) / 1.9) , e = abs(y - (3.6 + 0.24 * (x + 22)) + w) / 0.75;
  return max(1 - a, 0.9 * (1 - b), 1.5 * (1 - c), x < -14 ? 0.95 * (1 - e) : 0, 0);
}
export const caliza = (x, z) => 2.2 + 0.06 * x * 0 + 1.1 * sin(x * 0.13 + 0.6) + 0.5 * sin(x * 0.41 + z * 0.3); // por encima, caliza; por debajo, pizarra [G]
// ---------- el viaje del cesto ----------
const tramo = (t, ...l) => { for (let i = 0; i + 1 < l.length; i++) { const [a, v] = l[i], [b, w] = l[i + 1]; if (t <= b) return a === b ? w : v + (w - v) * max(0, (t - a) / (b - a)); } return l.at(-1)[1]; };
export const PIEDRA = [-7.4, -3.2]; // piedra de machacar donde acaba
export const hombro = 1.42;
export function ciclo(T) {
  const t = ((T % CICLO) + CICLO) % CICLO, b = { t };
  // Tres porteadores: van cargados y vuelven de vacío. Izado en los dos pozos
  b.p1 = tramo(t, [0, FRENTE.x - 2.2], [8, FRENTE.x - 2.2], [17, PINT.x + 1.6], [21, PINT.x + 1.6], [31, FRENTE.x - 2.2]); b.a1 = t > 8 && t < 17 ? -1 : t > 21 && t < 31 ? 1 : 0;
  b.p2 = tramo(t, [0, -14], [4, -20.2], [6, -20.2], [27, 8.6], [32, 8.6], [38, 2.6], [44, 2.6], [63, -20.2], [67, -20.2], [70, -20.2], [80, -8], [104, -8], [110, -14]); b.a2 = t < 4 || (t > 32 && t < 38) || (t > 44 && t < 63) || t > 104 ? -1 : (t > 6 && t < 27) || (t > 70 && t < 80) ? 1 : 0;
  b.p3 = tramo(t, [0, 0], [4, 0], [16, 1], [80, 1], [84, 1], [100, 0], [110, 0]); b.a3 = t > 4 && t < 16 ? 1 : t > 84 && t < 100 ? -1 : 0; // 1 al pie del torno de fuera, 0 junto a la piedra
  b.h1 = tramo(t, [0, NIVEL], [6, NIVEL], [14, HONDO], [20, HONDO], [31, NIVEL + 0.5], [110, NIVEL]); b.g1 = t > 6 && t < 14 ? -1 : t > 20 && t < 31 ? 1 : 0;
  b.h2 = tramo(t, [0, CIMA], [40, CIMA], [58, NIVEL], [66, NIVEL], [83, CIMA + 0.7], [90, CIMA]); b.g2 = t > 40 && t < 58 ? -1 : t > 66 && t < 83 ? 1 : 0;
  // El cesto que se sigue
  const q = senda(b.p3), T4 = [[b.p1 + 0.1, HONDO + hombro * suave(4, 8, t), -0.75], [PINT.x, b.h1, PINT.z], [b.p2, NIVEL + hombro - 0.92 * suave(37, 39, t) * suave(45, 43, t), -0.72], [POZO.x, b.h2, POZO.z], [q[0], q[1] + hombro, q[2]]], e = [0, 0, 0];
  const w = [18, 33, 64, 86].map((c) => suave(c - 1, c + 1, t)), k = [1 - w[0], w[0] - w[1], w[1] - w[2], w[2] - w[3], w[3]]; T4.forEach((v, i) => v.forEach((n, j) => { e[j] += n * k[i]; })); // de mano en mano, sin saltos
  b.cesto = e; return b;
}
// Camino del porteador de fuera: s = 1 junto al pozo, 0 junto a la piedra
export function senda(s) { const x = PIEDRA[0] - 0.9 + (POZO.x + 1.9 - PIEDRA[0] + 0.9) * s, z = PIEDRA[1] - 0.2 + 1.2 * sin(PI * s) * -1 + 1.0 * s; return [x, monte(x, z), z]; }
// ---------- cámara ----------
export const focosDe = { alta: 10, media: 7, ligera: 5 };
export const luz = { sol: [0xffe6c4, 4.2], relleno: [0xcdd3da, 0x9a8468, 1.25], rebote: [0xffffff, 0], entorno: 0.55, acabado: { exposicion: 1.4, halo: 0.06, bruma: [0.6, 0.62, 0.62], densidad: 0.0004 } };
export function macizo(x, z) { if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 0.9) return -40; if (abs(x - CASA.x) < 5 && abs(z - CASA.z) < 3.2) return T1 + 3.8; return monte(x, min(z, -0.1)) + 0.5; }
export const vistas = {
  conjunto: { texto: 'La mina', a: -0.26, b: 0.14, d: 86, t: [0, -4.6, -4], vertical: { a: -0.22, b: 0.3, d: 168, t: [0, -4, -6] } },
  pozo: { texto: 'El pozo maestro', a: -0.35, b: 0.12, d: 20, ancho: 1.3, t: [-21.5, 7.4, -1] },
  forro: { texto: 'El forro de madera', a: 0.2, b: 0.12, d: 9.5, ancho: 1.3, t: [-22, 6, -1] },
  galeria: { texto: 'La galería', a: 0.35, b: 0.06, d: 9.5, ancho: 1.4, t: [-15, -5, -1.2] },
  sala: { texto: 'El anchurón', a: -0.12, b: 0.05, d: 21, ancho: 1.5, t: [-1.4, -2.2, -3] },
  pilar: { texto: 'Los pilares', a: 0.42, b: 0.02, d: 11, ancho: 1.3, t: [0.6, -3, -4] },
  torno: { texto: 'El torno de engranaje', a: 0.28, b: 0.1, d: 10.5, ancho: 1.4, t: [11.2, -4.3, -2.2] },
  veta: { texto: 'La veta', a: -0.35, b: 0.06, d: 8.6, ancho: 1.3, t: [22.4, -16, -1.4] },
  noria: { texto: 'El agua', a: 0.25, b: 0.08, d: 11.5, ancho: 1.4, t: [-8.4, -15.2, -1.8] },
  cesto: { texto: 'El viaje del cesto', ancla: 'cesto', a: 0.12, b: 0.08, d: 8, ancho: 1.3, t: [0, 0, 0] },
  machaca: { texto: 'Machacar', a: -0.35, b: 0.3, d: 12, ancho: 1.3, t: [-5.4, 6.8, -3.4] },
  lava: { texto: 'Lavar', a: -0.3, b: 0.42, d: 18, ancho: 1.3, t: [11, 3.6, -4.6] },
  horno: { texto: 'Los hornos', a: 0.3, b: 0.3, d: 15, ancho: 1.3, t: [24.4, 0.9, -4.4] },
  plata: { texto: 'La plata', a: 0.25, b: 0.5, d: 5.4, ancho: 1.2, t: [28, 0.5, -3] },
  lingotes: { texto: 'Los lingotes', a: 0.5, b: 0.32, d: 11, ancho: 1.3, t: [32, 0.1, -5] },
  casa: { texto: 'La casa del capataz', a: 0.25, b: 0.75, d: 15, ancho: 1.3, t: [-4.4, 7, -15.2], abre: true },
}; void cos;
