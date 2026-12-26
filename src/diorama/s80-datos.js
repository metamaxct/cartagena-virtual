// El S-80 Plus, por fuera y por dentro: en el varadero del astillero y a profundidad de periscopio, por turno. Metros; proa hacia −x, el costado que se abre hacia +z.
// [D] consta en una fuente; [F] visto en fotografías, sin calcarlas; [H] hipótesis. La distribución fina de los aparatos es toda [H].
import { suave, dia } from './aire.js';
const { sin, cos, abs, acos, max, min, sqrt, PI, atan2, hypot } = Math, TAU = 2 * PI;
export const B = [-60, 60, -34, 36], BASE = -15, SOL = [-0.4, 0.66, 0.64], CICLO = 240, H = PI / 2;
export const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(...B), BM = [-58, 58, -24, 17], contornoM = rect(...BM);
const N = (x, z) => 0.5 * sin(x * 0.23 + z * 0.17 + 0.6) + 0.3 * sin(x * 0.51 - z * 0.43 + 1) + 0.2 * sin(z * 1.07 + x * 0.7);
// ---------- casco ---------- [D] unos 81 m de eslora y 7,3 de diámetro
export const Y = 5.4, XA = -40.5, XB = 39.6, R = 3.65, XP = [-30.4, 28.4], FLOTA = 1.6; // eje sobre el suelo, puntas del casco, radio, mamparos extremos y altura de la pintura roja
export const radio = (x) => (x < -29.5 ? R * sqrt(max(0, 1 - ((-29.5 - x) / (-29.5 - XA)) ** 2.3)) : x > 13 ? R * (1 - 0.9 * ((x - 13) / (XB - 13)) ** 1.9) : R);
const lomo = (x) => suave(-37.5, -30, x) * suave(29, 20, x); // cuánto levanta la cubierta sobre el casco
export const cubierta = (x) => radio(x) + 0.62 * lomo(x);
export const BORDE = 0.29, FALDA = 0.86; // ángulos entre los que la cubierta plana se une al casco
export function fuera(x, f, m = 0) { // f = 0 arriba, crece hacia +z
  const r = radio(x), a = abs(((f + PI) % TAU + TAU) % TAU - PI), s = sin(f) < 0 ? -1 : 1, k = lomo(x); let y = r * cos(a), z = r * sin(a);
  if (a < FALDA && k > 0) { const yd = cubierta(x), zd = min(1.28, yd * Math.tan(BORDE)), u = a / BORDE; if (a <= BORDE) { const v = a === 0 ? 0 : zd * u; y += (yd - y) * k; z += (v - z) * k; } else { const t = (a - BORDE) / (FALDA - BORDE), e = suave(0, 1, t), y1 = yd * (1 - t) + r * cos(FALDA) * t, z1 = zd * (1 - t) + r * sin(FALDA) * t; y += (y1 + 0.1 * sin(PI * e) - y) * k; z += (z1 + 0.1 * sin(PI * e) - z) * k; } }
  const l = hypot(y, z) || 1; return [x, y * (1 - m / l), s * z * (1 - m / l)];
}
export const dentroC = (x, f, m = 0.1) => { const r = max(0.02, radio(x) - m); return [x, r * cos(f), r * sin(f)]; };
export const TAJO = [BORDE, 2.62], LIMITE = [-39.2, 36.4]; // [H] ángulos y tramo en que se abre
export const flota = (x) => { const r = radio(x); return r > FLOTA ? acos(FLOTA / r) : 0; };
export const ancho = (y, m = 0.12) => sqrt(max(0, (R - m) ** 2 - y * y)); // medio ancho útil a una altura
// ---------- vela ---------- [F] algo a proa del centro, con los planos a media altura
export const VELA = { x: -10.4, l: 11.4, w: 1.02, y0: 4.05, y1: 9.35 }, PLANOS = { x: -11.4, y: 7.05, s: 3.9, c: 2.1 };
export const perfilVela = (a, y) => { const { x, l, w, y0, y1 } = VELA, t = max(0, (y - y0) / (y1 - y0)), e = 1.02 - 0.09 * t, u = cos(a), v = (1 - u) / 2, g = 2.62 * w * (sqrt(max(0, v)) * 0.74 - 0.32 * v - 0.42 * v * v); return [x - (l / 2) * e * u + 0.28 * t, y, (sin(a) >= 0 ? 1 : -1) * max(0, g) * (1.04 - 0.16 * t)]; }; // a = 0 en la proa
export const MASTILES = [['snorkel', -7.6, 0.2, 3.2], ['radar', -8.5, 0.13, 3.9], ['comunica', -9.35, 0.09, 4.6], ['ataque', -10.4, 0.1, 4.1], ['optronico', -11.35, 0.13, 4.4]]; // nombre, x, radio, cuánto asoman
export const HELICE = { x: 40.0, r: 2.1, n: 7 };
// ---------- por dentro ---------- [D] orden de las secciones; [H] cotas
export const P1 = 0.62, P2 = -1.72, MAMPAROS = [18.6, 9.8, -0.6, -4.8, -15.2]; // piso alto, piso bajo y mamparos de popa a proa
export const TUBOS = { x0: -39.4, x1: -30.2, r: 0.2665, y: [-1.02, -0.12], z: [-1.0, 0, 1.0] }; // [D] seis de 533 mm
// ---------- el tiempo ----------
export const FASES = [['dique', 0, 100], ['mar', 100, 240]], HORA = { dique: 6, mar: 106 };
export const fase = (t) => { const u = ((t % CICLO) + CICLO) % CICLO; return u < 100 ? 'dique' : 'mar'; }, sitioDe = (f) => f, dato = { t: 0, cerrada: true };
// ---------- el suelo ----------
export const CANTIL = 25, SUP = Y + VELA.y1 + 3.0, fondo = (x, z) => -7.2 + 0.7 * N(x, z) + 1.5 * suave(38, 56, abs(x)) + 1.2 * suave(-12, -23, z);
export const sueloDique = (x, z) => (z > CANTIL ? -8.6 + 0.2 * N(x, z) : 0), pisa = sueloDique;
export function macizo(x, z, cerrada = dato.cerrada) {
  const s = fase(dato.t), b = s === 'mar' ? BM : B; if (x < b[0] - 1 || x > b[1] + 1 || z < b[2] - 1 || z > b[3] + 1) return -40;
  const enCasco = x > XA - 0.5 && x < 42.6 && abs(z) < 4.0, vela = abs(x - VELA.x) < 6.2 && abs(z) < 1.4; let h = s === 'mar' ? fondo(x, z) + 0.6 : z > CANTIL ? 0.6 : 0.5;
  if (enCasco && (cerrada || z < 0.6 || x < LIMITE[0] || x > LIMITE[1])) h = Y + (x > 30 ? 6.6 : 4.5); else if (enCasco) h = Y - 3; if (vela && (cerrada || z < 0.1)) h = Y + VELA.y1 + 0.3;
  if (s === 'dique') { if (z < -17.5) h = max(h, 19.6); if (abs(z) > 8 && abs(z) < 10.6 && abs(x) < 46) h = max(h, 1.7); }
  return h;
}
const m = (n, seg = 0) => [HORA[n], CICLO, seg], V = (texto, a, b, d, t, seg, o = {}) => ({ texto, a, b, d, ...(d < 60 ? { ancho: 1.3 } : {}), t: [t[0], t[1] + Y, t[2]], momento: m(...(seg || ['mar', 30])), ...o });
export const vistas = {
  conjunto: V('El S-80, abierto', -0.3, 0.2, 92, [0, 0.4, 0], ['mar', 30], { abre: true, vertical: { a: -0.62, b: 0.36, d: 190, t: [0, Y, 0] } }),
  varadero: V('En seco', -0.55, 0.24, 96, [0, 0, 0], ['dique', 30], { vertical: { a: -0.75, b: 0.4, d: 200, t: [0, Y, 0] } }),
  proa: V('La proa redonda', -1.0, 0.08, 27, [-36, 0, 0], ['dique', 30]),
  popa: V('La cruz de popa', 0.95, 0.12, 27, [36, 0.6, 0], ['dique', 30]),
  helice: V('La hélice', 1.15, 0.06, 13, [39.4, 0, 0], ['dique', 30]),
  vela: V('La vela y sus planos', -0.7, 0.24, 30, [-10.4, 6, 0], ['dique', 30]),
  corte: V('El casco, abierto', 0.0, 0.12, 78, [-1, 0.6, 0], ['dique', 30], { abre: true, vertical: { a: -0.6, b: 0.3, d: 160, t: [0, Y, 0] } }),
  operarios: V('A pie de casco', -0.35, 0.12, 17, [4, -3.2, 5.4], ['dique', 30]),
  motor: V('El motor eléctrico', 0.14, 0.14, 14, [23.6, 0.1, 0], 0, { abre: true }),
  diesel: V('Los tres diésel', 0.05, 0.16, 14, [14.2, -0.2, 0], 0, { abre: true }),
  aip: V('La planta de bioetanol', 0.06, 0.12, 15.5, [4.6, 0, 0], 0, { abre: true }),
  tanques: V('Oxígeno y bioetanol', -0.1, 0.04, 10, [4.6, -2.0, 0], 0, { abre: true }),
  mando: V('La cámara de mando', -0.05, 0.16, 13.5, [-10, 1.6, 0], 0, { abre: true }),
  periscopio: V('En el periscopio', -0.5, 0.14, 6.4, [-10.4, 1.9, 0], 0, { abre: true }),
  timon: V('El timón', 0.4, 0.16, 7, [-12.9, 1.7, 0.7], 0, { abre: true }),
  cocina: V('La cocina', 0.06, 0.14, 7.4, [-6.7, -0.7, -0.6], 0, { abre: true }),
  comedor: V('El comedor', -0.1, 0.16, 8.4, [-11.6, -0.8, 0], 0, { abre: true }),
  literas: V('Una cama para cada uno', 0.0, 0.12, 11.5, [-24.6, 1.8, 0], 0, { abre: true }),
  comandante: V('El camarote del comandante', 0.1, 0.12, 6, [-17.1, 1.7, 0], 0, { abre: true }),
  torpedos: V('La cámara de torpedos', -0.12, 0.14, 13.5, [-24, -0.8, 0], 0, { abre: true }),
  tubos: V('Los seis tubos', -0.3, 0.12, 12, [-34, -0.5, 0], 0, { abre: true }),
  sonar: V('Los oídos de proa', -0.6, 0.06, 9, [-36.4, -1.6, 0], 0, { abre: true }),
  baterias: V('Las baterías', 0.1, 0.02, 9.5, [-22.5, -2.5, 0], 0, { abre: true }),
  mastiles: V('Los ojos fuera del agua', -0.5, 0.1, 17, [-9.6, 11.4, 0]),
  crucero: V('A profundidad de periscopio', -0.6, 0.12, 84, [-2, 3, 0], ['mar', 60], { vertical: { a: -0.8, b: 0.3, d: 180, t: [0, Y + 2, 0] } }),
};
export const luz = { ...dia({ sol: 4.0, exposicion: 1.22 }) };
export const silueta = rect(...B).flatMap(([x, z]) => [[x, BASE - 1, z], [x, 12, z]]); void atan2;
