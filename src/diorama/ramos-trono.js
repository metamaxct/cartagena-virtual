// El trono de la Entrada en Jerusalén: cuerpo de color vino con talla dorada, peana en gradas, cuatro brazos de luz en las esquinas y flor blanca y amarilla. Va sobre ruedas, tapadas por el faldón.
// Origen en el suelo, bajo el centro; mira a +Z. El tipo sigue fotografías; medidas y dibujo de la talla, propios.
import { linePath } from './obra.js';
import { tubo, curva } from './puerto-barcos.js';
import { planta, tapa, voluta, loma } from './encuentro-tronos.js';
import { tulipa, recorre, perlas } from './resucitado-tronos.js';
import { trono as V } from './ramos-datos.js';
const { sin, cos, PI, abs, round, atan2 } = Math, H = PI / 2;
export const ALTO = 2.13; // donde pisan las figuras
export const SITIO = { jesus: [0, ALTO + 0.02, 0.32], pollino: [0.62, ALTO + 0.02, -0.1, 0.12], hombre: [-0.52, ALTO + 0.02, -1.05, 0.35], mujer: [-0.48, ALTO + 0.02, 1.42, 2.7] };
export function construye(A) {
  const { O, fino, ligera } = A, a = V.w / 2, b = V.l / 2, G = 'oroT', M = 'vinoR', q = A.pon2, P0 = planta(a - 0.1, b - 0.1, { rc: 0.26, bow: 0.06 }), P1 = planta(a * 0.8, b * 0.86, { rc: 0.2, bow: 0.05 }), s0 = linePath(P0, true), s1 = linePath(P1, true);
  // Faldón hasta casi el suelo: tapa las ruedas
  { const f = linePath(planta(a - 0.12, b - 0.12, { bow: 0.03, n: 16 }), true).map((p, i) => ({ ...p, x: p.x + p.nx * 0.017 * (i % 2 ? 1 : -1), z: p.z + p.nz * 0.017 * (i % 2 ? 1 : -1) })); O.at(0, 0.19, 0, 0, () => O.sweep('faldonV', f, 0, [[0.05, 0, 0.7], [0.03, 0.35, 0.9], [0, 0.72, 0.7]])); }
  O.sweep(G, s0, 0.86, [[-0.05, 0, 0.5], [0.09, 0.02], [0.13, 0.05], [0.13, 0.1], [0.07, 0.14, 0.7], [0.05, 0.18]]); O.sweep(M, s0, 1.04, [[0.05, 0, 0.7], [0.0, 0.08], [-0.02, 0.2], [0.02, 0.34], [0.09, 0.44, 0.8]]); O.sweep(G, s0, 1.47, [[0.06, 0, 0.7], [0.12, 0.03], [0.16, 0.07], [0.16, 0.12], [0.09, 0.16], [0.0, 0.18]]); tapa(O, 'tapete', P0.map(([x, z]) => [x * 0.99, z * 0.99]), 1.64, 0.9);
  // Talla: cartela central, guirnaldas y roleos en los cuatro lados
  const lados = [[0, 1, a, b], [0, -1, a, b], [1, 0, b, a], [-1, 0, b, a]], X = ([nx, nz, L, d], u, y, k = 0) => { const D = d - 0.1 + k + 0.06 * cos((u / L) * H); return nx ? [nx * D, y, u] : [u, y, nz * D]; };
  for (const L of lados) { const g = atan2(L[0], L[1]), t = L[0] ? [0, 1] : [1, 0]; q(G, 'p_cartela', ...X(L, 0, 1.05, 0.06), g, 0.78, 0.5); for (const k of [-1, 1]) { q(G, 'p_guirnalda', ...X(L, k * L[2] * 0.5, 1.47, 0.06), g, L[2] > 1.5 ? 0.86 : 0.5, 0.36); if (L[2] > 1.5) { q(G, 'p_venera', ...X(L, k * 1.02, 1.12, 0.045), g, 0.32, 0.28); q(G, 'p_hojas', ...X(L, k * 1.6, 1.08, 0.055), g, 0.4, 0.34); } for (const [u, y, r, l, v, w] of [[0.46, 1.15, 0.5, 0.42, -4.7, 0.021], [0.46, 1.4, -0.45, 0.36, 4.7, 0.017]]) voluta(O, G, X(L, k * u, y, 0.055), [t[0] * k, t[1] * k], r, l, v, w, fino); } }
  for (const [y, sal, r, paso] of ligera ? [[1.56, 0.17, 0.016, 0.11]] : [[1.555, 0.165, 0.0135, 0.037], [0.955, 0.135, 0.012, 0.033]]) perlas(O, G, P0, y, sal, r, paso, fino); if (fino) recorre(P0, 0.13, 0.098, (x, z, g) => q(G, 'p_venera', x, 1.0, z, g + PI, 0.11, 0.08));
  // Peana en gradas, dorada
  O.sweep(G, s1, 1.64, [[0.12, 0, 0.6], [0.12, 0.05], [0.07, 0.07], [0.07, 0.1, 0.7]]); O.sweep('tallaD', s1, 1.74, Array.from({ length: 6 }, (_, i) => [0.07 * (1 - i / 5) ** 1.8 - 0.02, 0.05 * i])); O.sweep(M, s1, 1.98, [[-0.02, 0], [-0.02, 0.05]]); O.sweep(G, s1, 2.02, [[-0.02, 0, 0.7], [0.05, 0.03], [0.07, 0.06], [0.04, 0.1], [-0.04, 0.115]]); tapa(O, 'tapete', P1, ALTO, 0.9); recorre(P1, 0.42, 0.055, (x, z, g) => q(G, 'p_hojas', x, 1.73, z, g, 0.32, 0.25));
  // Cuatro brazos de luz en ese, con cinco tulipas de cristal blanco cada uno
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const u = [sx * 0.6, sz * 0.8], c = [sx * (a - 0.2), sz * (b - 0.24)], E = (d, y, l = 0) => [c[0] + u[0] * d - u[1] * l, y, c[1] + u[1] * d + u[0] * l], n = fino ? 7 : 3, T = (p, s) => tulipa(O, p[0], p[1] + 0.045, p[2], s, G, fino, 'tulipaO', [1, 0.97, 0.9]);
    q(G, 'p_venera', c[0] + u[0] * 0.13, 1.6, c[1] + u[1] * 0.13, atan2(...u), 0.34, 0.4); tubo(O, G, curva([E(0.0, 1.6), E(0.22, 1.8), E(0.3, 2.12), E(0.08, 2.48), E(0.0, 2.82), E(0.16, 3.12), E(0.36, 3.2)], n), (t) => 0.062 - 0.032 * t, fino ? 10 : 6); voluta(O, G, E(0.24, 1.84), u, 0.4, 0.42, -5.2, 0.028, fino); voluta(O, G, E(0.05, 2.5), [-u[0], -u[1]], 0.8, 0.34, 5.2, 0.022, fino); voluta(O, G, E(0.34, 3.2), u, 0.1, 0.3, -5.4, 0.02, fino);
    const pun = [E(0.02, 3.5)]; tubo(O, G, curva([E(0.02, 2.92), E(-0.03, 3.2), E(0.02, 3.5)], n), 0.021, 7); for (const [d, y, l] of [[0.42, 2.72, 0.24], [0.42, 2.72, -0.24], [0.4, 3.14, 0.27], [0.4, 3.14, -0.27]]) { const p = E(d, y, l); tubo(O, G, curva([E(0.05, y - 0.2), E(d * 0.6, y - 0.26, l * 0.6), E(d, y - 0.12, l), p], n), 0.0165, 6); pun.push(p); } pun.push(E(0.5, 3.36)); tubo(O, G, [E(0.4, 3.2), E(0.5, 3.26), E(0.5, 3.36)], 0.016, 6); for (const p of pun) T(p, 1.36); }
  // Flor blanca y amarilla al pie de la peana y entre las figuras
  const D = ['blanco', 'amarilla', 'blanco', 'lirioB', 'amarilla', 'nube', 'blanco']; for (const s of [-1, 1]) { loma(A, D, s * (a - 0.18), 1.62, 0, 0.13, b * 0.66, 0.2, 0.082); loma(A, D, 0, 1.62, s * (b - 0.2), a * 0.6, 0.13, 0.2, 0.082); }
  for (const [x, z, p, r, h] of [[0.0, 1.62, 0.46, 0.14, 0.17], [0.72, 1.1, 0.13, 0.4, 0.2], [0.72, -1.25, 0.14, 0.42, 0.24], [0.1, -1.66, 0.5, 0.13, 0.24], [-0.78, 0.2, 0.1, 0.62, 0.16]]) loma(A, D, x, ALTO, z, p, r, h, 0.082);
  // Verde entre la flor, para que no se vea la tabla
  for (let i = -5; i <= 5; i++) for (let j = -11; j <= 11; j++) { const x = i * 0.15 + (j & 1) * 0.07, z = j * 0.155; if (abs(x) > a * 0.72 || abs(z) > b * 0.78 || (ligera && (i + j) & 1)) continue; A.flor('hoja', [x, ALTO - 0.02, z], [0.2 * sin(i * 3 + j), 1, 0.2 * cos(i + j * 2)], 0.85); }
  void round;
}
