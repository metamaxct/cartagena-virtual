// Por dónde anda la gente de la plaza. Una prueba comprueba que nadie pisa agua, piedra, calzada, mobiliario ni a otra persona parada.
import { enAgua, enPalacio, farolas, portico, suelo } from './palacio-datos.js';
import { rutaBaja, rutaEscalera } from './palacio-escalera.js';
import { obstaculos, rutaCoche } from './palacio-plaza.js';
const { hypot, PI, atan2, max, min } = Math;

// Puestos fijos de personajes: [x, z, giro]
export const puestos = {
  guardia: [-3.05, 3.15, 0.25], florista: [-13.2, 13.4, 0.35], prensa: [6.6, 14.4, -0.4], acordeon: [-27.5, 17.6, 0.55],
};
// Corros y curiosos: [talla, x, z, hacia dónde mira]
export const quietos = [
  ['v_dama2', -26.0, 19.9, [-27.5, 17.6]], ['v_senor', -27.4, 20.4, [-27.5, 17.6]], ['v_nino', -25.0, 18.6, [-27.5, 17.6]], ['v_obrero', -29.6, 20.0, [-27.5, 17.6]], ['v_mujer', -28.7, 20.6, [-27.5, 17.6]],
  ['v_dama', -12.3, 15.2, [-13.2, 13.4]], ['v_bombin', -13.7, 15.4, [-13.2, 13.4]],
  ['v_canotier', 7.3, 16.2, [6.6, 14.4]],
  ['v_senor', 16.4, 17.6, [17.6, 18.3]], ['v_bombin', 17.7, 18.5, [16.6, 17.8]], ['v_senor', 16.4, 18.8, [17.4, 18.1]],
  ['v_marino', 31.2, 17.2, [31, 14]], ['v_canotier', 32.4, 17.0, [31, 14]], ['v_dama', 28.2, 15.6, [31, 14]],
  ['v_marino', -44.0, -13.6, [-46, -16]], ['v_marino', -43.0, -14.2, [-44, -13.4]], ['v_obrero', -26.6, -32.4, [-30, -36]], ['v_obrero', -13.0, -46.4, [-16, -49]],
  ['v_mujer', 32.6, -26.4, [30, -20]], ['v_dama2', 33.7, -26.9, [32.6, -26.4]],
];
// Recorridos de personajes (parejas del brazo, sombrilla, niño con perro)
export const rutas = {
  pareja: [[-34, 13.6], [-20, 14.6], [-15.4, 17.0], [-6, 17.2], [3.4, 18.4], [9.4, 18.0], [12.8, 13.6], [25, 13.4], [26, 20.2], [12.8, 21.6], [-4, 20.4], [-17.6, 19.6], [-24.2, 21.6], [-34, 21.8]],
  pareja2: [[22.4, 22.4], [8, 19.2], [-8, 18.6], [-19.4, 18.4], [-36.4, 12.2], [-38.8, 24.6], [-24.4, 25.8], [0, 26.2], [23.4, 26.2]],
  sombrilla: [[-9.8, 13.6], [2.4, 15.2], [3.6, 23.2], [-11.6, 23.0], [-12.4, 17.4]],
  nino: [[-2.2, 13.8], [2.6, 13.2], [3.8, 19.4], [-0.6, 24.0], [-5.6, 22.6], [-8.8, 16.6]],
};
// Vuelta completa por la escalera: sube por la derecha, cruza la galería y baja por la izquierda.
export const rutaTotal = [...rutaEscalera, ...rutaBaja];
// El farolero recorre los faroles de la plaza y levanta la pértiga ante cada uno.
export const faroles = farolas.slice(0, 4).map(([x, z]) => [x, z + 1.75]);

const cerca = (l, x, z) => l.reduce((m, p) => min(m, hypot(p[0] - x, p[2] - z)), 1e9);
export const enCalzada = (x, z, m = 0) => cerca(rutaCoche, x, z) < 2.4 + m;
// ¿Puede estar aquí el centro de una persona?
export function libre(x, z, { gente = true, holgura = 0.35 } = {}) {
  if (x < suelo.x[0] + 1.2 || x > suelo.x[1] - 1.2 || z > suelo.z[1] - 1.2 || z < suelo.z[0] + 1.2) return false;
  for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; if (enAgua(x + Math.cos(a) * 1.1, z + Math.sin(a) * 1.1)) return false; }
  if (enPalacio(x, z, 0.7) || (Math.abs(x) < portico.x + 1.1 && z < portico.z + 2.8 && z > -1) || enCalzada(x, z, 0.35)) return false;
  for (const [a, b, r] of obstaculos) if (hypot(x - a, z - b) < r + holgura) return false;
  if (gente) { for (const [, a, b] of quietos) if (hypot(x - a, z - b) < 0.75) return false; for (const [a, b] of Object.values(puestos)) if (hypot(x - a, z - b) < 0.95) return false; }
  return true;
}
// Vueltas cerradas al azar, comprobadas cada diez centímetros: «dónde» acota la zona.
export function vueltas(n, rnd, zona) {
  const out = [], pasa = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(l / 0.1); for (let i = 0; i <= m; i++) if (!libre(a[0] + ((b[0] - a[0]) * i) / m, a[1] + ((b[1] - a[1]) * i) / m)) return false; return l > 5; };
  const punto = () => { for (let i = 0; i < 900; i++) { const x = rnd(zona[0], zona[1]), z = rnd(zona[2], zona[3]); if (libre(x, z)) return [x, z]; } throw new Error('zona sin sitio'); };
  for (let v = 0; out.length < n && v < 400; v++) { const r = [punto()]; for (let k = 0; k < 160 && r.length < 5; k++) { const p = punto(); if (pasa(r.at(-1), p)) r.push(p); } if (r.length > 2 && pasa(r.at(-1), r[0])) out.push(r); }
  return out;
}
export const ZONAS = [[[-46, 38, 12, 26], 0.62], [[-45, -24, -25, 0], 0.14], [[8, 38, -52, -12], 0.24]]; // plaza, muelle y trasera

// Ida y vuelta entre paradas: anda a velocidad «v» y espera «pausa» segundos mirando hacia «mira» en cada una.
export function recado(paradas, v, pausa) {
  const ida = [...paradas.keys(), ...[...paradas.keys()].slice(1, -1).reverse()], tramos = []; let T = 0;
  ida.forEach((a, i) => { const b = ida[(i + 1) % ida.length], p = paradas[a], q = paradas[b], l = hypot(q[0] - p[0], q[1] - p[1]); tramos.push({ t: T, a, p, q, dur: l / v, giro: atan2(q[0] - p[0], q[1] - p[1]) }); T += pausa + l / v; });
  return (t) => { t %= T; let s = tramos[0]; for (const c of tramos) if (t >= c.t) s = c; const u = t - s.t; if (u < pausa) return { x: s.p[0], z: s.p[1], espera: u / pausa, i: s.a }; const k = (u - pausa) / s.dur; return { x: s.p[0] + (s.q[0] - s.p[0]) * k, z: s.p[1] + (s.q[1] - s.p[1]) * k, espera: -1, giro: s.giro, i: s.a }; };
}
// Coche de caballos: da la vuelta al palacio y para ante la escalinata. Devuelve metros recorridos y si está parado.
export function carrera(L, { v = 2.6, para = 14, a = 0.55 } = {}) {
  const ta = v / a, da = (v * v) / (2 * a), T = (L - 2 * da) / v + 2 * ta + para;
  const f = (t) => { const n = Math.floor(t / T), u = t - n * T - para; let s, w; if (u <= 0) { s = 0; w = 0; } else if (u < ta) { s = (a * u * u) / 2; w = a * u; } else { const r = T - para - u; if (r < ta) { s = L - (a * r * r) / 2; w = a * r; } else { s = da + v * (u - ta); w = v; } } return { s: n * L + s, v: max(0, w) }; };
  f.T = T; return f;
}
