// Cartagena en la Gran Guerra: el puerto el 21 de junio de 1916, el despacho del consulado y Cala Salitrona en febrero de 1917, por turno. Metros; +z, al sur.
// [D] consta en una fuente; [F] visto en fotografías; [H] hipótesis. El sitio de cada barco dentro del puerto y la casa del consulado son [H].
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, hypot, PI } = Math;
export const B = [-92, 92, -62, 62], BASE = -16, SOL = [-0.42, 0.6, 0.68], CICLO = 240, H = PI / 2;
export const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(...B);
const N = (x, z) => 0.5 * sin(x * 0.23 + z * 0.17 + 0.6) + 0.3 * sin(x * 0.51 - z * 0.43 + 1) + 0.2 * sin(z * 1.07 + x * 0.7);
// ---------- el puerto ----------
export const Q = 1.5, CANTIL = -34, MURALLA = { z: -54, y: 10.4 }; // muelle y muralla del Mar [H] medidas
export const sueloPuerto = (x, z) => (z < MURALLA.z ? MURALLA.y : z < CANTIL ? Q : -9.6 + 0.3 * N(x, z));
export const ROMA = { x: -30, z: -14.4, yaw: -H, s: 0.8 }; // [F] casco oscuro, chimenea alta y dos palos; [H] eslora
export const CATA = { x: 22, z: 38, L: 111, B: 18.59, T: 6.61, yaw: H }; // [D] medidas de la clase
export const U = { L: 64.7, B: 6.32, T: 3.56, y: 1.76, torre: 1.5 }; // [D] Tipo U 31: 64,70 × 6,32 m, calado 3,56, unos 7,8 de alto
export const UR = { x: -30, z: -4.6, yaw: -H }, UC = { x: 14, z: 25, yaw: H }; // [D] primero junto al Roma, después al costado de babor del Cataluña
export const local = (o, x, z, s = 1) => [o.x + (x * cos(o.yaw) + z * sin(o.yaw)) * s, o.z + (-x * sin(o.yaw) + z * cos(o.yaw)) * s];
// ---------- la casa del consulado ----------
export const BC = [-34, 34, -20, 20], contornoC = rect(...BC), CASA = { x0: -11, x1: 11, z0: -15, z1: 0 }, PISOS = [0.16, 4.6, 8.8], ALTOS = [4.44, 4.2, 3.4];
export const sueloCalle = (x, z) => (z < 2.6 || z > 14 ? 0.14 : 0);
// ---------- Cala Salitrona ----------
export const BS = [-52, 52, -40, 30], contornoS = rect(...BS), costa = (x) => -4 + 44 * suave(12, 47, abs(x + 2 * sin(x * 0.2))) + 1.2 * sin(x * 0.31) + 3.4 * suave(12, 24, abs(x)) * sin(x * 0.62 + 1) + 1.5 * suave(12, 24, abs(x)) * sin(x * 1.43);
export function sueloCala(x, z) {
  const d = z - costa(x), n = N(x, z), lado = suave(10, 34, abs(x)); if (d > 0) return max(-9.5, -0.05 - 0.02 * d - 7.6 * suave(0, 27, d) * (1 + 0.25 * lado) - 2.2 * lado * suave(0, 3, d) + 0.25 * n * suave(1, 5, d));
  const u = -d, r = 1 - abs(sin(x * 0.19 + z * 0.13 + 1.3 * sin(z * 0.11))), g = 0.5 + 0.5 * sin(x * 0.33 - z * 0.27 + 2 * sin(x * 0.09)); return 0.06 * min(u, 9) + 9 * (1 - Math.exp(-max(0, u - 9) * 0.045)) * (0.5 + 0.5 * lado) + lado * (3.6 + 2.6 * g) * suave(-0.5, 5 + 5 * g, u) + lado * 1.7 * r * suave(2, 12, u) + 0.8 * n * suave(6, 14, u) * (0.4 + lado) + 0.14 * lado * sin(x * 1.9 + z * 1.3) * sin(z * 1.7 - x * 0.8) * suave(0.5, 4, u);
}
export const BOTE = { x: -5.5, z: 18.5, yaw: 0.5 }, FONDEO = [[3, 25.2], [5.2, 26.6], [3.6, 28.2], [7.6, 25.6], [1.2, 27.4]], MESA = { x: 9.5, z: -9.5 };
// ---------- el tiempo ----------
export const FASES = [['roma', 0, 62], ['cataluna', 62, 118], ['consulado', 118, 176], ['cala', 176, 240]], HORA = { roma: 4, cataluna: 66, consulado: 122, cala: 180 };
export const fase = (t) => { const u = ((t % CICLO) + CICLO) % CICLO; return FASES.find((f) => u < f[2])[0]; }, sitioDe = (f) => (f === 'consulado' ? 'casa' : f === 'cala' ? 'cala' : 'puerto');
export const dato = { t: 0, cerrada: true };
export const pisa = sueloPuerto;
export function macizo(x, z, cerrada = dato.cerrada) {
  const s = sitioDe(fase(dato.t)), b = s === 'casa' ? BC : s === 'cala' ? BS : B; if (x < b[0] - 1 || x > b[1] + 1 || z < b[2] - 1 || z > b[3] + 1) return -40;
  if (s === 'cala') return sueloCala(x, z) + 0.7;
  if (s === 'casa') { if (z < CASA.z1 + 0.8) return abs(x) < 11.4 ? (cerrada ? 13.6 : 0.5) : 12.4; return 0.6; }
  if (z < MURALLA.z + 0.8) return MURALLA.y + 1.6; if (abs(x - ROMA.x) < 45 && abs(z - ROMA.z) < 6.6) return abs(x - ROMA.x) < 11 ? 12 : 4.4; if (abs(x - CATA.x) < 56 && abs(z - CATA.z) < 9.6) return abs(x - CATA.x) < 30 ? 10 : 6.6; const u = fase(dato.t) === 'roma' ? UR : UC; if (abs(x - u.x) < 33 && abs(z - u.z) < 3) return abs(x - u.x) < 4 ? 5.4 : 2.4; return z < CANTIL ? Q + 0.6 : 0.6;
}
const m = (n, seg = 0) => [HORA[n], CICLO, seg];
export const vistas = {
  conjunto: { texto: 'Un submarino en el puerto', a: 0.35, b: 0.46, d: 150, t: [-4, 0, 4], momento: m('roma', 26), vertical: { a: 0.35, b: 0.58, d: 300, t: [-4, 0, 4] } },
  submarino: { texto: 'El U-35', a: 0.5, b: 0.24, d: 44, ancho: 1.3, t: [-28, 2, -4], momento: m('roma', 26), vertical: { a: 0.5, b: 0.6, d: 88, t: [-30, 1, -5] } },
  torre: { texto: 'La torre y el cañón', a: 0.6, b: 0.22, d: 17, ancho: 1.3, t: [-34, 2.8, -4.6], momento: m('roma', 26) },
  cajas: { texto: 'Treinta cajas', a: 0.35, b: 0.3, d: 20, ancho: 1.3, t: [-47, 3, -7], momento: m('roma', 26) },
  carta: { texto: 'La carta del káiser', a: 0.2, b: 0.24, d: 9, ancho: 1.3, t: [-22.6, 2.9, -4.8], momento: m('roma', 26) },
  fotografos: { texto: 'Los fotógrafos, en bote', a: 0.7, b: 0.22, d: 14, ancho: 1.3, t: [-30, 1.2, 6.4], momento: m('roma', 26) },
  muelle: { texto: 'La ciudad, en el muelle', a: 0.3, b: 0.26, d: 24, ancho: 1.3, t: [20, 2.6, -38], momento: m('roma', 26) },
  postales: { texto: 'Postales de esa misma tarde', a: 0.35, b: 0.22, d: 10, ancho: 1.3, t: [27.6, 2.7, -41], momento: m('cataluna', 30) },
  crucero: { texto: 'Junto al crucero Cataluña', a: PI - 0.45, b: 0.34, d: 120, t: [18, 3, 30], momento: m('cataluna', 30), vertical: { a: PI - 0.45, b: 0.5, d: 250, t: [18, 2, 28] } },
  visitas: { texto: 'Se admiten visitas', a: PI - 0.4, b: 0.26, d: 22, ancho: 1.3, t: [26, 2.6, 25], momento: m('cataluna', 30) },
  gemelos: { texto: 'Alguien toma nota', a: PI + 0.55, b: 0.3, d: 9, ancho: 1.3, t: [-20.4, 11.6, -54], momento: m('cataluna', 30) },
  calle: { texto: 'Una casa con dos trabajos', a: 0.35, b: 0.2, d: 42, ancho: 1.2, t: [0, 6, -2], momento: m('consulado', 26) },
  casa: { texto: 'La casa por dentro', a: 0.12, b: 0.2, d: 36, ancho: 1.2, t: [0, 6.2, -5], abre: true, momento: m('consulado', 26) },
  despacho: { texto: 'El despacho del consulado', a: 0.1, b: 0.2, d: 12.5, ancho: 1.3, t: [0.4, 6, -7], abre: true, momento: m('consulado', 26) },
  cifra: { texto: 'El cuarto de la clave', a: -0.12, b: 0.22, d: 10.5, ancho: 1.3, t: [7.6, 6, -7], abre: true, momento: m('consulado', 26) },
  desvan: { texto: 'El vigía del desván', a: 0.15, b: 0.2, d: 12, ancho: 1.3, t: [-4, 10, -6], abre: true, momento: m('consulado', 26) },
  naviera: { texto: 'La oficina de la naviera', a: 0.12, b: 0.2, d: 13, ancho: 1.3, t: [-2, 1.6, -6], abre: true, momento: m('consulado', 26) },
  esquina: { texto: 'El hombre del periódico', a: 0.6, b: 0.14, d: 9, ancho: 1.3, t: [14.6, 1.5, 8.6], momento: m('consulado', 26) },
  cala: { texto: 'Cala Salitrona, 1917', a: 0.4, b: 0.42, d: 82, t: [0, 0, -2], momento: m('cala', 34), vertical: { a: 0.35, b: 0.56, d: 165, t: [0, 0, -2] } },
  buzos: { texto: 'Los buzos de la Marina', a: 0.6, b: 0.24, d: 17, ancho: 1.3, t: [-4.4, 1, 18.4], momento: m('cala', 34) },
  fondo: { texto: 'Las cajas del fondo', a: 0.15, b: 0.1, d: 9, ancho: 1.2, t: [4.0, -5.9, 26.4], momento: m('cala', 34) },
  arsenal: { texto: 'Lo que había dentro', a: 0.3, b: 0.4, d: 9, ancho: 1.3, t: [9.4, 1.6, -8.6], momento: m('cala', 34) },
  pareja: { texto: 'La pareja de la Guardia Civil', a: 0.4, b: 0.2, d: 11, ancho: 1.3, t: [-10, 1.8, -10], momento: m('cala', 34) },
  pastores: { texto: 'Los que lo vieron', a: 0.5, b: 0.26, d: 15, ancho: 1.3, t: [-17, 4, -20], momento: m('cala', 34) },
};
export const luz = { ...dia({ sol: 4.0, exposicion: 1.22 }) };
export const silueta = rect(...B).flatMap(([x, z]) => [[x, BASE - 1, z], [x, 8, z]]); void hypot;
