// La explanada del muelle el 9 de noviembre de 1923. Metros; el monumento, en el origen, con el frente al mar (+z) y la Patria hacia el Ayuntamiento (−z).
// [D] consta en una fuente; [F] visto en fotografías; [H] hipótesis. El sitio de cada persona y de la tribuna es [H].
import { suave, dia } from './aire.js';
const { sin, abs, max, hypot, PI } = Math, H = PI / 2;
export const B = [-74, 74, -80, 92], BASE = -18, SOL = [-0.62, 0.56, 0.42], CICLO = 240, AGUA = -1.6;
export const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(...B);
export const CANTIL = 40, MURALLA = { x: 37, z: -51, y: 9 }; // [H] el borde del muelle y el arranque de la muralla
export const PALACIO = { x: -24.9, z: -54, corte: -79.9 }; // [D] posición de OpenStreetMap, girada para que mire al frente
export const JAIME = { x: 2, z: 66, L: 140, B: 24, T: 7.8, yaw: H }; // [D] medidas; [H] fondeado de costado
export const TRIBUNA = { x: -18, z: -13, y: 0.45 }, ALTAR = { x: 0, z: -11.2, y: 0.3 }, FALUA = { x: -15.5, z: 43.4 };
export const MASTILES = [[-24, -34], [24, -34], [-24, 21], [24, 21], [-10, 27], [10, 27]];
const N = (x, z) => 0.5 * sin(x * 0.23 + z * 0.17 + 0.6) + 0.3 * sin(x * 0.51 - z * 0.43 + 1);
export const pisa = (x, z) => (z > CANTIL ? -11 + 0.3 * N(x, z) : x > MURALLA.x && z < MURALLA.z ? MURALLA.y : 0);
// ---------- el tiempo: la misa, las medallas y la ofrenda, por turno ----------
export const FASES = [['misa', 0, 80], ['medallas', 80, 160], ['ofrenda', 160, 240]], HORA = { misa: 6, medallas: 86, ofrenda: 166 };
export const fase = (t) => { const u = ((t % CICLO) + CICLO) % CICLO; return FASES.find((f) => u < f[2])[0]; };
export const dato = { t: 0, cerrada: true };
export function macizo(x, z, cerrada = dato.cerrada) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40;
  if (x < 4.5 && x > -53 && z < PALACIO.z + 1.4) return x > -7 ? 27 : 19; if (x > MURALLA.x - 1 && z < MURALLA.z + 1) return MURALLA.y + 1.6;
  const r = max(abs(x), abs(z)); if (r < 1.5) return 15.4; if (r < 3.4) return 6.3; if (r < 4.4) return 2.9; if (r < 8.4) return 1.5;
  if (abs(x - TRIBUNA.x) < 3.4 && abs(z - TRIBUNA.z) < 4.6) return cerrada ? 5 : 1; if (abs(z - JAIME.z) < 13) { const u = abs(x - JAIME.x); return u < 26 ? 15 : u < 66 ? 7.5 : 5.4; }
  return z > CANTIL ? 0 : 0.6;
}
const m = (n, seg = 0) => [HORA[n], CICLO, seg];
export const vistas = {
  conjunto: { texto: 'Nueve de noviembre de 1923', a: PI * 0.76, b: 0.46, d: 152, t: [-4, 0, 2], momento: m('ofrenda', 26), vertical: { a: PI * 0.8, b: 0.6, d: 330, t: [-8, 0, 0] } },
  monumento: { texto: 'El monumento', a: 0.5, b: 0.14, d: 28, ancho: 1.2, t: [0, 7.4, 0], momento: m('ofrenda', 26), vertical: { a: 0.5, b: 0.14, d: 37, t: [0, 7.4, 0] } },
  heroismo: { texto: 'Los cuatro del cañón', a: 0.42, b: 0.1, d: 7.6, ancho: 1.3, t: [0, 4.75, 1.8], momento: m('ofrenda', 26) },
  escudo: { texto: 'El escudo y los leones', a: 0.2, b: -0.02, d: 5.6, ancho: 1.1, t: [0, 7.95, 0.8], momento: m('ofrenda', 26) },
  letras: { texto: 'La dedicatoria', a: 0.12, b: 0.0, d: 9.4, ancho: 1.0, t: [0, 11.9, 0.6], momento: m('ofrenda', 26) },
  gloria: { texto: 'La Gloria y sus coronas', a: -H + 0.35, b: 0.02, d: 6.2, ancho: 1.2, t: [-0.95, 8.0, 0], momento: m('misa', 26) },
  final: { texto: 'Mármol negro: el final', a: H - 0.12, b: 0.08, d: 5.6, ancho: 1.3, t: [2.3, 3.4, -0.16], momento: m('misa', 26) },
  marcha: { texto: 'Mármol negro: la marcha', a: -H + 0.12, b: 0.08, d: 5.6, ancho: 1.3, t: [-2.3, 3.4, -0.16], momento: m('medallas', 26) },
  patria: { texto: 'La Patria y dos marinos', a: PI + 0.35, b: 0.1, d: 7.8, ancho: 1.3, t: [0, 4.7, -2.0], momento: m('medallas', 26) },
  misa: { texto: 'Una misa al pie de la piedra', a: PI - 0.7, b: 0.24, d: 13, ancho: 1.3, t: [0, 1.6, -11.4], momento: m('misa', 26) },
  tribuna: { texto: 'La tribuna', a: H + 0.15, b: 0.22, d: 14, ancho: 1.3, t: [-17, 1.8, -13], momento: m('misa', 26) },
  tropa: { texto: 'La marinería, formada', a: -H + 0.6, b: 0.24, d: 15, ancho: 1.3, t: [14, 1.2, -26], momento: m('misa', 26) },
  medallas: { texto: 'Medallas, veinticinco años después', a: -0.5, b: 0.24, d: 12, ancho: 1.3, t: [5.6, 1.5, -17.4], momento: m('medallas', 26) },
  ciego: { texto: 'El marino ciego', a: -H - 0.05, b: 0.14, d: 4.4, ancho: 1.2, t: [3.4, 1.4, -17.9], momento: m('medallas', 26) },
  ofrenda: { texto: 'Las flores de Estados Unidos', a: 1.0, b: 0.17, d: 6.4, ancho: 1.3, t: [0.8, 1.4, -8.9], momento: m('ofrenda', 26) },
  discurso: { texto: 'Habla el alcalde', a: H + 0.6, b: 0.16, d: 8, ancho: 1.3, t: [-12.4, 1.6, -14.4], momento: m('ofrenda', 26) },
  banda: { texto: 'La banda', a: -H - 0.5, b: 0.24, d: 13, ancho: 1.3, t: [18, 1.4, 1.5], momento: m('medallas', 26) },
  ciudad: { texto: 'La ciudad, en la explanada', a: PI - 0.3, b: 0.2, d: 24, ancho: 1.3, t: [4, 1.6, -41], momento: m('medallas', 26) },
  fotografos: { texto: 'Los fotógrafos', a: PI + 0.5, b: 0.18, d: 8.6, ancho: 1.3, t: [10.2, 1.4, -11.4], momento: m('ofrenda', 26) },
  palacio: { texto: 'El Ayuntamiento, detrás', a: 0.3, b: 0.2, d: 62, t: [-14, 9, -50], momento: m('misa', 26), vertical: { a: 0.25, b: 0.24, d: 112, t: [-16, 9, -50] } },
  muelle: { texto: 'La escala y la falúa', a: 1.2, b: 0.3, d: 15, ancho: 1.2, t: [-15, 0.2, 42], momento: m('ofrenda', 26) },
  acorazado: { texto: 'El acorazado Jaime I', a: PI - 0.55, b: 0.24, d: 96, t: [0, 6, 62], momento: m('medallas', 26), vertical: { a: PI - 0.5, b: 0.4, d: 210, t: [0, 5, 60] } },
  borda: { texto: 'La dotación, en la borda', a: PI - 0.5, b: 0.16, d: 26, ancho: 1.3, t: [30, 5, 56], momento: m('medallas', 26) },
};
export const luz = { ...dia({ sol: 4.0, exposicion: 1.2 }) };
export const silueta = [...rect(...B).flatMap(([x, z]) => [[x, BASE - 1, z], [x, 6, z]]), [0, 15.5, 0], [-2, 28, -60]]; void suave; void hypot;
