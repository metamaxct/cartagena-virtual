// El trono de San Pedro. Origen en el suelo, bajo el centro; mira a +Z. Sigue las fotografías del trono actual: banda de terciopelo con placas de plata,
// greca y crestería doradas, hueco central con la tiara y las llaves, plataforma de caoba, cúpula de plata, dos pares de torres anchas de flor blanca y macizos de color en las esquinas.
// Los escudos y relieves propios de la agrupación no se copian: llevan adornos nuestros. Medidas aproximadas.
import * as T from '../../vendor/three.module.js';
import { linePath } from './obra.js';
import { tubo, curva } from './puerto-barcos.js';
import { piel } from './batel-barcos.js';
import { planta, tapa, voluta, loma, florido, aroEn, ligeroPaso } from './encuentro-tronos.js';
import { trono as V, VARAS, tronos } from './sanpedro-datos.js';
const { sin, cos, PI, max, min, round, hypot, abs, sqrt } = Math, H = PI / 2, TAU = 2 * PI;
export const APOYO = { pedro: [0, 3.66, -0.1], gallo: [0, 3.36, 0.74] }; // dónde pisan la imagen y su gallo
export const TORRES = [[0.9, 0.52, 5.2], [-0.9, 0.52, 5.2], [0.9, -0.72, 5.0], [-0.9, -0.72, 5.0]]; // [V] las de delante, más altas; llegan al hombro de la imagen
export const ESQUINAS = [[1.14, 1.62, 3.95], [-1.14, 1.62, 3.95], [1.14, -1.66, 3.75], [-1.14, -1.66, 3.75]]; // [V] macizos de color
const volcado = (O, x, y, z, s, fn) => O.at(x, y, z, s > 0 ? 0 : PI, () => { O.stack.push(O.stack.at(-1).clone().multiply(new T.Matrix4().makeRotationX(H))); O.normals.push(new T.Matrix3().getNormalMatrix(O.stack.at(-1))); fn(); O.stack.pop(); O.normals.pop(); });
// Remate de bronce en forma de cabeza de pez: boca abierta con labios, ojos saltones, opérculo, escamas y aleta
const remate = (O, x, s, fino) => O.at(x, V.y, s * (V.vara / 2 - 0.3), s > 0 ? 0 : PI, () => {
  const m = 'bronceP', L = 0.4, N = fino ? 30 : 7, S = fino ? 24 : 9, R = (t) => { const c = t < 0.42 ? 0.8 + 0.2 * sin((t / 0.42) * H) : 1 - 0.56 * ((t - 0.42) / 0.58) ** 1.7; return [0.079 * c, 0.1 * c]; };
  piel(O, m, Array.from({ length: N + 1 }, (_, i) => { const t = i / N, [a, b] = R(t), y0 = -0.012 * t; return Array.from({ length: S + 1 }, (_, j) => {
    const f = (j / S) * TAU, k = t / 0.052, e = fino && t < 0.4 ? 0.009 * (1 - (k % 1)) * abs(cos(f * 6 + (Math.floor(k) % 2) * H)) : t < 0.5 && t >= 0.4 ? 0.009 : 0; return [(a + e) * sin(f), y0 + (b + e) * cos(f), t * L]; }); }));
  O.box(m, 0, -0.068, -0.02, 0.145, 0.136, 0.07, { bevel: 0.012, skip: '' });
  const boca = Array.from({ length: 13 }, (_, i) => { const f = (i / 12) * TAU; return [0.036 * sin(f), -0.013 + 0.045 * cos(f), L + 0.004 - 0.02 * abs(sin(f))]; });
  volcado(O, 0, -0.013, L - 0.012, 1, () => O.lathe('oscP', 0, 0, 0, [[0.034, 0], [0.034, 0.004], [0, 0.005]], 10)); tubo(O, m, boca, 0.0125, fino ? 6 : 4);
  for (const q of [-1, 1]) {
    O.at(q * 0.063, 0.026, 0.268, q * 1.35, () => volcado(O, 0, 0, 0, 1, () => { O.lathe(m, 0, 0, 0, [[0.031, 0], [0.031, 0.012], [0.022, 0.018], [0.02, 0.012]], fino ? 14 : 7); O.lathe('oscP', 0, 0.01, 0, [[0.019, 0], [0.016, 0.008], [0, 0.013]], fino ? 12 : 6); }));
    if (fino) { tubo(O, m, curva([[q * 0.02, 0.1, 0.17], [q * 0.076, 0.06, 0.215], [q * 0.092, -0.01, 0.222], [q * 0.07, -0.07, 0.2], [q * 0.02, -0.105, 0.16]], 4), 0.009, 5); tubo(O, m, curva([[q * 0.086, -0.045, 0.16], [q * 0.125, -0.06, 0.1], [q * 0.115, -0.085, 0.05]], 4), 0.011, 5); }
  }
  tubo(O, m, curva([[0, 0.085, 0.03], [0, 0.15, 0.07], [0, 0.135, 0.15], [0, 0.098, 0.2]], 4), 0.012, 5);
});
// Recorre una planta cada «paso» metros y da el punto, el giro y la dirección del lado
const corre = (P, paso, sal, fn) => { const m = P.length; let r = paso / 2, k = 0; for (let i = 0; i < m; i++) { const p = P[i], n = P[(i + 1) % m], L = hypot(n[0] - p[0], n[1] - p[1]) || 1e-6, d = [(n[0] - p[0]) / L, (n[1] - p[1]) / L]; let q = [d[1], -d[0]]; if (q[0] * p[0] + q[1] * p[1] < 0) q = [-q[0], -q[1]]; let t = r; for (; t < L; t += paso) fn(p[0] + d[0] * t + q[0] * sal, p[1] + d[1] * t + q[1] * sal, Math.atan2(q[0], q[1]), d, k++, q); r = t - L; } };
// Hoja de acanto: nervio que sube y se vuelca hacia fuera, con el borde lobulado
function acanto(O, mat, [x, y, z], g, h, w, vuelco, fino) {
  const N = fino ? 9 : 5, S = fino ? 8 : 4; O.at(x, y, z, g, () => piel(O, mat, Array.from({ length: N + 1 }, (_, i) => { const t = i / N, a = t * 2.3, yy = h * (t < 0.72 ? t / 0.72 : 1 - 0.55 * ((t - 0.72) / 0.28) ** 1.6), zz = vuelco * (0.12 * t + 0.88 * t ** 3.2), ww = w * sin(PI * (0.16 + 0.8 * t)) * (0.8 + 0.2 * abs(cos(t * PI * 4))); void a; return Array.from({ length: S + 1 }, (_, j) => { const u = (j / S) * 2 - 1; return [u * ww * 0.5, yy, zz + 0.32 * ww * 0.5 * (1 - u * u) + 0.012 * cos(u * 9)]; }); })));
}

export const construye = {
  pedro(A) {
    const { O, fino, rnd } = A, { w, l } = tronos.pedro, a = w / 2, b = l / 2, q = A.pon2, Pb = planta(a - 0.04, b - 0.04, { rc: 0.14, bow: 0.03 }), P1 = planta(a, b, { rc: 0.16, bow: 0.05 }), P2 = planta(a - 0.1, b - 0.1, { rc: 0.16, bow: 0.05 }), sb = linePath(Pb, true), s1 = linePath(P1, true), s2 = linePath(P2, true);
    // Varas de sección cuadrada, travesaños y pies que suben la mesa por encima de las cabezas
    for (const x of VARAS) { O.box('caobas', x, V.y - 0.05, 0, 0.09, 0.1, V.vara - 0.5, { bevel: 0.014, skip: '' }); for (const s of [1, -1]) remate(O, x, s, fino); for (const z of [-1.86, 1.86]) O.box('caobas', x, V.y + 0.04, z, 0.07, V.bajo - V.y, 0.1, { bevel: 0.01, skip: 'bt' }); }
    for (const z of [-1.86, 1.86]) O.box('caobas', 0, V.bajo - 0.07, z, 2.7, 0.09, 0.12, { bevel: 0.012, skip: '' });
    O.quad('madera', [-a + 0.1, V.bajo + 0.01, -b + 0.1], [a - 0.1, V.bajo + 0.01, -b + 0.1], [a - 0.1, V.bajo + 0.01, b - 0.1], [-a + 0.1, V.bajo + 0.01, b - 0.1], 0.6);
    // Campana de órdenes, delante, con su cuerda
    { const z = V.vara / 2 - 0.34, y = V.y + 0.34; tubo(O, 'bronceP', curva([[-0.25, V.y + 0.05, z], [-0.22, y - 0.02, z], [0, y + 0.06, z], [0.22, y - 0.02, z], [0.25, V.y + 0.05, z]], 5), 0.014, 6); O.lathe('bronceP', 0, y - 0.14, z, [[0.0, 0.03], [0.07, 0.025], [0.086, 0], [0.09, 0.006], [0.07, 0.04], [0.054, 0.09], [0.046, 0.13], [0.03, 0.155], [0.012, 0.165], [0.016, 0.19], [0, 0.2]], fino ? 22 : 11); tubo(O, 'cabo', curva([[0, y - 0.12, z], [0.01, y - 0.35, z + 0.03], [0, y - 0.62, z + 0.02]], 4), 0.011, 5); O.lathe('cabo', 0, y - 0.7, z + 0.02, [[0, 0], [0.02, 0.02], [0.02, 0.07], [0, 0.09]], 7); }
    // Banda de terciopelo granate con placas de plata
    O.sweep('terciopelo', sb, V.bajo, [[-0.02, 0, 0.6], [0.0, 0.01, 0.8], [0.0, 0.17], [-0.02, 0.18, 0.7]]); O.sweep('oroT', sb, V.bajo - 0.012, [[-0.03, 0, 0.6], [0.018, 0.004], [0.022, 0.016], [0.004, 0.03]]);
    corre(Pb, 0.385, 0.006, (x, z, g) => { q('plataT', 'p_cartela', x, V.bajo + 0.028, z, g, 0.2, 0.165); if (fino) for (const s of [-1, 1]) q('plataT', 'p_venera', x + s * 0.13 * cos(g), V.bajo + 0.06, z - s * 0.13 * sin(g), g, 0.085, 0.09); });
    // Moldura dorada: contario, hojas repetidas y luces rojas
    O.sweep('oroT', s1, V.bajo + 0.17, [[-0.1, 0, 0.5], [0.0, 0.004], [0.03, 0.02], [0.03, 0.045], [0.0, 0.06, 0.7], [0.0, 0.13], [0.035, 0.145], [0.055, 0.17], [0.05, 0.19], [0.0, 0.2, 0.7], [-0.08, 0.2]]);
    corre(P1, A.ligera ? 0.2 : 0.112, 0.008, (x, z, g, d, i) => { q('oroT', 'p_venera', x, V.bajo + 0.232, z, g, 0.1, 0.078); if (i % 2) O.lathe('rojoL', x + 0.045 * sin(g), V.bajo + 0.2, z + 0.045 * cos(g), [[0, 0], [0.012, 0.01], [0.012, 0.022], [0, 0.034]], 6); }); if (fino) corre(P1, 0.034, 0.036, (x, z) => O.lathe('oroT', x, V.bajo + 0.193, z, [[0.001, 0], [0.011, 0.007], [0.011, 0.017], [0.001, 0.024]], 6));
    tapa(O, 'tapete', P1.map(([x, z]) => [x * 0.985, z * 0.99]), V.suelo + 0.02, 0.9);
    // Crestería calada: roleos en parejas, hojas de acanto y broches
    const y0 = V.suelo + 0.02; corre(P2, 0.5, 0.05, (x, z, g, d) => { const N = [sin(g), cos(g)], X = (u, y, k = 0) => [x + d[0] * u + N[0] * k, y, z + d[1] * u + N[1] * k]; for (const s of [-1, 1]) { const u = [d[0] * s, d[1] * s]; voluta(O, 'oroT', X(s * 0.01, y0 - 0.01), u, 1.35, 0.74, -5.6, 0.027, fino); voluta(O, 'oroT', X(s * 0.06, y0 + 0.03, 0.03), u, 0.15, 0.44, 5.0, 0.021, fino); voluta(O, 'oroT', X(s * 0.2, y0 + 0.12, 0.02), u, 1.0, 0.3, 4.4, 0.016, fino);
      for (const [a0, a1, L, k] of [[0.05, 1.15, 0.17, 0.02], [0.13, 0.7, 0.16, 0.035], [0.2, 1.9, 0.12, 0.02], [0.12, 2.3, 0.12, 0.03]]) { const p = X(s * a0, y0 + 0.05 + a0 * 0.5, k), c2 = cos(a1) * L * s, v = sin(a1) * L; tubo(O, 'oroT', curva([p, [p[0] + d[0] * c2 * 0.6 + N[0] * 0.03, p[1] + v * 0.75, p[2] + d[1] * c2 * 0.6 + N[1] * 0.03], [p[0] + d[0] * c2 * 1.1 + N[0] * 0.075, p[1] + v * 0.95, p[2] + d[1] * c2 * 1.1 + N[1] * 0.075]], fino ? 5 : 2), (t) => 0.026 * sin(PI * (0.12 + 0.8 * t)), fino ? 6 : 4, 1, 1.15); } }
      acanto(O, 'oroT', X(0, y0, 0.05), g, 0.24, 0.12, 0.11, fino); O.lathe('oroT', ...X(0, y0 + 0.25, 0.03), [[0, 0], [0.024, 0.022], [0.016, 0.05], [0, 0.075]], fino ? 10 : 6); if (fino) for (let i = 0; i < 3; i++) O.lathe('oroT', ...X(0.25, y0 + 0.01 + i * 0.045, 0.05), [[0, 0], [0.02 - i * 0.004, 0.018], [0, 0.036]], 7); });
    // Cartela central de cada frente, con óvalo de plata liso
    for (const [x, z, g] of [[0, b + 0.05, 0], [0, -b - 0.05, PI], [a + 0.05, 0, H], [-a - 0.05, 0, -H]]) { q('oroT', 'p_cartela', x, y0 - 0.06, z, g, 0.66, 0.6); O.at(x, y0 + 0.2, z, g, () => { const n = fino ? 24 : 12; for (let i = 0; i < n; i++) { const e = (i / n) * TAU, f = ((i + 1) / n) * TAU; O.quad('plataT', [0, 0, 0.15], [0.11 * sin(f), 0.14 * cos(f), 0.115], [0.11 * sin(e), 0.14 * cos(e), 0.115], [0.11 * sin(e), 0.14 * cos(e), 0.115]); } tubo(O, 'oroT', Array.from({ length: n + 1 }, (_, i) => [0.115 * sin((i / n) * TAU), 0.146 * cos((i / n) * TAU), 0.115]), 0.012, 6); }); }
    // Cabezas de voluta en las esquinas
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = [sx * (a - 0.16), sz * (b - 0.16)], u = [sx * 0.707, sz * 0.707]; for (const [y, r, L, v, g] of [[y0, 0.9, 0.62, -5.4, 0.032], [y0 + 0.02, 0.1, 0.46, 5.2, 0.024]]) voluta(O, 'oroT', [c[0], y, c[1]], u, r, L, v, g, fino); acanto(O, 'oroT', [c[0] + u[0] * 0.05, y0, c[1] + u[1] * 0.05], Math.atan2(u[0], u[1]), 0.34, 0.17, 0.2, fino); }

    // ---- hueco central: cartelas que suben la plataforma, tiara y llaves ----
    const yp = 2.86, soporte = (x, z, u, m, gr) => { const X = (r, y) => [x + u[0] * r, y, z + u[1] * r]; tubo(O, m, curva([X(0.26, y0), X(0.34, y0 + 0.16), X(0.2, y0 + 0.36), X(0.02, y0 + 0.52), X(0.06, yp)], fino ? 7 : 3), (k) => gr * (1.15 - 0.35 * k), fino ? 9 : 5); voluta(O, m, X(0.26, y0 + 0.02), u, 0.2, 0.4, 5.2, gr * 0.8, fino); voluta(O, m, X(0.03, yp - 0.1), u, 0.4, 0.42, -5.2, gr * 0.8, fino); acanto(O, m, X(0.1, y0 + 0.34), Math.atan2(u[0], u[1]), 0.3, 0.2, 0.2, fino); };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) soporte(sx * 0.5, sz * 0.62, [sx * 0.6, sz * 0.8], 'oroT', 0.036); for (const [x, z, u] of [[0.62, 0.3, [1, 0]], [0.62, -0.3, [1, 0]], [-0.62, 0.3, [-1, 0]], [-0.62, -0.3, [-1, 0]], [0.24, 0.8, [0, 1]], [-0.24, 0.8, [0, 1]], [0.24, -0.8, [0, -1]], [-0.24, -0.8, [0, -1]]]) soporte(x, z, u, 'plataT', 0.026);
    tiara(O, 0, y0 + 0.24, 1.3, fino); llaves(O, 0, y0 + 0.2, 1.42, fino); O.lathe('caobas', 0, y0, 1.3, [[0.24, 0], [0.24, 0.05], [0.17, 0.08], [0.15, 0.2], [0.2, 0.24], [0, 0.245]], fino ? 24 : 12);
    // Plataforma de caoba con relieves de plata
    const P3 = planta(0.76, 0.94, { rc: 0.1, bow: 0.05 }), s3 = linePath(P3, true); O.quad('caobas', [-0.7, yp, -0.88], [0.7, yp, -0.88], [0.7, yp, 0.88], [-0.7, yp, 0.88], 0.6); O.sweep('caobas', s3, yp, [[-0.1, 0, 0.5], [0.0, 0.0, 0.7], [0.04, 0.02], [0.04, 0.04], [0.0, 0.055, 0.7], [0.0, 0.155], [0.04, 0.17], [0.05, 0.19], [0.03, 0.205], [-0.04, 0.21]]); tapa(O, 'caobas', P3.map(([x, z]) => [x * 0.96, z * 0.96]), yp + 0.21, 1); O.sweep('plataT', s3, yp + 0.056, [[0, 0, 0.7], [0.012, 0.004], [0.012, 0.012], [0, 0.016]]); O.sweep('plataT', s3, yp + 0.14, [[0, 0, 0.7], [0.012, 0.004], [0.012, 0.012], [0, 0.016]]);
    corre(P3, 0.3, 0.004, (x, z, g, d, i) => { O.at(x, yp + 0.07, z, g, () => O.box('plataT', 0, 0, 0.004, 0.22, 0.076, 0.012, { bevel: 0.004, skip: 'n' })); q('plataT', i % 2 ? 'p_guirnalda' : 'p_cartela', x + 0.01 * sin(g), yp + (i % 2 ? 0.125 : 0.076), z + 0.01 * cos(g), g, i % 2 ? 0.15 : 0.1, i % 2 ? 0.1 : 0.075); });
    cupula(O, q, yp + 0.21, fino);
    { const [gx, gy, gz] = APOYO.gallo, h = gy - yp - 0.21; O.lathe('caobas', gx, yp + 0.21, gz, [[0.17, 0], [0.17, 0.03], [0.11, 0.05], [0.09, h - 0.07], [0.15, h - 0.04], [0.16, h - 0.015], [0.15, h - 0.004], [0, h]], fino ? 26 : 12); aroEn(O, 'plataT', [gx, gy - 0.1, gz], 0.001, 0.001, 4, 3); }

    // ---- flor ----
    const L = (t, x, z, p, r, h, y = y0) => loma(A, t, x, y, z, p, r, h, A.ligera ? 0.13 : 0.095), brote = (eje, R, tipos, op = {}) => florido(A, eje, R, (p, n) => A.flor(tipos[Math.floor(rnd() * tipos.length * 0.9999)], p, n, op.s ?? 1), { rnd, paso: ligeroPaso(A, op.paso ?? 0.1), abajo: -0.9 });
    // Fondo rojo y verde por delante y por detrás; amarillo menudo por los costados
    for (const sz of [-1, 1]) { L(['rojo', 'rojo', 'hoja', 'rojo', 'burdeos'], 0, sz * 1.72, 0.66, 0.2, 0.2); L(['hoja', 'nube', 'rojo', 'hoja'], 0, sz * 1.93, 1.3, 0.07, 0.08); } for (const sx of [-1, 1]) { L(['amarilla', 'nube', 'amarilla', 'hoja', 'blanco'], sx * 1.22, 0, 0.2, 1.15, 0.4); L(['hoja', 'nube', 'amarilla'], sx * 1.36, 0, 0.07, 1.8, 0.1); L(['blanco', 'nube', 'hoja', 'blanco'], sx * 0.84, -0.1, 0.3, 0.95, 0.34); }
    // Macizos de las esquinas: amarillos y anaranjados, con espigas arriba
    for (const [x, z, alto] of ESQUINAS) { const h = alto - y0, eje = Array.from({ length: 9 }, (_, i) => [x + 0.03 * sin(i * 1.3), y0 + (h * i) / 8, z]), R = (t) => 0.06 + 0.36 * sin(PI * (0.3 + 0.62 * t)) ** 0.8; brote(eje, R, ['amarilla', 'amarilla', 'naranja', 'amarilla', 'amarilla', 'amarilla', 'nube', 'amarilla', 'amarilla', 'hoja', 'naranja', 'amarilla'], { paso: 0.105, s: 1.08 });
      for (let i = 0; i < (A.ligera ? 7 : 16); i++) { const g = i * 2.4, r0 = 0.12 + 0.012 * i, t = rnd(0.35, 0.95), y = y0 + h * t, e = [x + (R(t) + 0.02) * sin(g), y, z + (R(t) + 0.02) * cos(g)], f = [e[0] + 0.2 * sin(g), y + 0.24, e[2] + 0.2 * cos(g)]; void r0; tubo(O, 'tapete', [e, f], 0.008, 4); for (let j = 0; j < 4; j++) { const k = (j + 1) / 4; A.flor(j > 2 ? 'hoja' : i % 3 ? 'amarilla' : 'lirioN', e.map((v, m) => v + (f[m] - v) * k), [sin(g), 0.7, cos(g)], 0.8 - 0.1 * j); } }
      luces(A, x, z, y0 + 0.2, alto, (t) => R(t) + 0.05, A.ligera ? 5 : 11); }
    // Torres anchas de flor blanca, muy tupidas, con ramas sueltas, bombillas y tulipas de cristal arriba
    for (const [x, z, alto] of TORRES) { const y1 = 2.5, h = alto - y1, eje = Array.from({ length: 13 }, (_, i) => [x + 0.02 * sin(i * 1.1), y1 + (h * i) / 12, z]), R = (t) => 0.1 + (0.33 + 0.025 * sin(t * 17 + x * 3)) * sin(PI * (0.2 + 0.66 * t)) ** 0.75 - 0.06 * t; brote(eje, R, ['blanco', 'blanco', 'lirioB', 'nube', 'blanco', 'blanco', 'lirioB', 'blanco', 'nube', 'blanco', 'blanco', 'lirioB', 'nube', 'blanco', 'blanco', 'lirioB', 'blanco', 'blanco', 'nube', 'blanco', 'lirioB', 'blanco', 'hoja'], { paso: 0.108, s: 1.1 });
      for (let i = 0; i < (A.ligera ? 10 : 30); i++) { const t = (i + 0.5) / (A.ligera ? 10 : 30), g = i * 2.39996 + x, y = y1 + h * t, r = R(t), e = [x + r * sin(g), y, z + r * cos(g)], L2 = rnd(0.12, 0.26); for (let j = 1; j < 4; j++) A.flor(j === 3 ? 'nube' : i % 4 ? 'nube' : 'lirioB', [e[0] + (L2 * j / 3) * sin(g), y + 0.05 * j, e[2] + (L2 * j / 3) * cos(g)], [sin(g), 0.6, cos(g)], 0.95 - 0.14 * j); }
      luces(A, x, z, y1, alto, (t) => R(t) + 0.07, A.ligera ? 9 : 22); for (let i = 0; i < 5; i++) { const g = (i / 4) * TAU, r = i === 4 ? 0 : 0.13; cristal(O, x + r * sin(g), alto + (i === 4 ? 0.06 : -0.04), z + r * cos(g), i === 4 ? 1.15 : 0.95, fino); } }
    void round;
  },
};
// Tulipa de cristal con la bombilla dentro
function cristal(O, x, y, z, s, fino) { O.lathe('plataT', x, y - 0.03 * s, z, [[0.006 * s, 0], [0.03 * s, 0.012 * s], [0.026 * s, 0.03 * s]], fino ? 9 : 6); O.lathe('tulipaE', x, y, z, [[0.02 * s, 0], [0.042 * s, 0.03 * s], [0.045 * s, 0.065 * s], [0.036 * s, 0.1 * s], [0.058 * s, 0.135 * s]], fino ? 14 : 7); }
function luces(A, x, z, y0, y1, R, n) { for (let i = 0; i < n; i++) { const t = (i + 0.7) / (n + 0.4), g = i * 2.39996 + z * 2, r = R(t); cristal(A.O, x + r * sin(g), y0 + (y1 - y0) * t, z + r * cos(g), 0.86, A.fino); } }
// Tiara de tres coronas
function tiara(O, x, y, z, fino) {
  const n = fino ? 36 : 16, m = 'plataT', C = [[0.15, 0], [0.165, 0.05], [0.172, 0.12], [0.165, 0.2], [0.145, 0.29], [0.105, 0.37], [0.05, 0.42], [0, 0.43]], r = (h) => { for (let i = 1; i < C.length; i++) if (h <= C[i][1]) { const k = (h - C[i - 1][1]) / (C[i][1] - C[i - 1][1]); return C[i - 1][0] + (C[i][0] - C[i - 1][0]) * k; } return 0; }; O.lathe(m, x, y, z, C, n);
  for (const h of [0.02, 0.15, 0.275]) { const R = r(h) + 0.008; O.lathe('oroT', x, y + h, z, [[R - 0.01, 0], [R + 0.004, 0.004], [R + 0.004, 0.03], [R - 0.01, 0.036]], n); const k = fino ? 10 : 6; for (let i = 0; i < k; i++) { const g = (i / k) * TAU, p = [x + (R + 0.004) * sin(g), y + h + 0.03, z + (R + 0.004) * cos(g)]; for (const [e, L] of [[0, 0.05], [0.13, 0.034], [-0.13, 0.034]]) tubo(O, 'oroT', [p, [x + (R + 0.012) * sin(g + e), y + h + 0.03 + L, z + (R + 0.012) * cos(g + e)]], 0.007, 4); O.lathe(i % 2 ? 'rojoL' : 'plataT', p[0] + 0.006 * sin(g), p[1] - 0.023, p[2] + 0.006 * cos(g), [[0, 0], [0.008, 0.007], [0, 0.014]], 6); } }
  O.lathe('oroT', x, y + 0.42, z, [[0, 0], [0.026, 0.022], [0, 0.046]], 10); tubo(O, 'oroT', [[x, y + 0.46, z], [x, y + 0.56, z]], 0.007, 5); tubo(O, 'oroT', [[x - 0.03, y + 0.525, z], [x + 0.03, y + 0.525, z]], 0.007, 5);
}
// Dos llaves doradas cruzadas, delante de la tiara
function llaves(O, x, y, z, fino) {
  for (const s of [-1, 1]) { const D = [s * 0.707, 0.707], N = [-D[1], D[0]], P = (t, u = 0, w = 0) => [x + D[0] * t + N[0] * u, y + 0.16 + D[1] * t + N[1] * u, z + s * 0.018 + w]; tubo(O, 'oroT', [P(-0.3), P(0.34)], 0.018, fino ? 9 : 5); for (const t of [-0.24, 0.28]) tubo(O, 'oroT', [P(t), P(t + 0.022)], 0.028, 8);
    for (const k of [0, 1, 2]) { const g = (k / 3) * TAU, c = P(-0.37 + 0.045 * cos(g), 0.045 * sin(g)); tubo(O, 'oroT', Array.from({ length: 15 }, (_, i) => [c[0] + 0.042 * sin((i / 14) * TAU), c[1] + 0.042 * cos((i / 14) * TAU), c[2]]), 0.01, 5); }
    for (const [t, L] of [[0.2, 0.12], [0.245, 0.09], [0.29, 0.12]]) tubo(O, 'oroT', [P(t, 0), P(t, s * L)], 0.015, 5); tubo(O, 'oroT', [P(0.2, s * 0.115), P(0.29, s * 0.115)], 0.013, 5); }
}
// Media naranja de plata: tambor bajo, gajos calados en rombos entre nervios y linterna plana donde pisa la imagen
function cupula(O, q, y, fino) {
  const m = 'plataT', n = fino ? 64 : 32, R = 0.66, top = 0.33, g = 12, y1 = APOYO.pedro[1] - 0.05, Hc = y1 - y - 0.07; O.lathe(m, 0, y, 0, [[R + 0.08, 0], [R + 0.08, 0.018], [R + 0.035, 0.03], [R + 0.03, 0.05], [R + 0.05, 0.06], [R + 0.05, 0.072], [R, 0.08]], n);
  const C = (t) => { const a = t * 1.05; return [R * cos(a), y + 0.075 + (Hc * sin(a)) / sin(1.05)]; }, N = fino ? 16 : 7; O.lathe(m, 0, 0, 0, Array.from({ length: N + 1 }, (_, i) => C(i / N)), n);
  const P = (t, a, d = 0.008) => { const [r, h] = C(t); return [(r + d) * sin(a), h + d * 0.6 * t, (r + d) * cos(a)]; };
  for (let i = 0; i < g; i++) { const a = (i / g) * TAU, w = TAU / g; tubo(O, 'oroT', Array.from({ length: N + 1 }, (_, j) => P(j / N, a, 0.012)), 0.0155, fino ? 7 : 4); for (const s of [-1, 1]) tubo(O, m, Array.from({ length: N + 1 }, (_, j) => P(j / N, a + s * 0.05, 0.008)), 0.0065, 4);
    if (fino) for (let j = 0; j < 7; j++) for (const s of [-1, 1]) { const t0 = j / 7, t1 = (j + 1) / 7, u = (v) => a + w / 2 + s * (v - 0.5) * (w - 0.12); tubo(O, m, [P(t0, u(0), 0.006), P((t0 + t1) / 2, u(0.5), 0.007), P(t1, u(1), 0.006)], 0.0058, 4); } O.at(0, 0, 0, a + w / 2, () => { const [r, h] = C(0.12); q(m, 'p_venera', ...[(r + 0.012) * sin(a + w / 2), h, (r + 0.012) * cos(a + w / 2)], a + w / 2, 0.12, 0.1); }); }
  O.lathe(m, 0, y1 - 0.035, 0, [[top - 0.01, 0], [top + 0.05, 0.015], [top + 0.055, 0.035], [top + 0.03, 0.05], [0, 0.052]], n); for (let i = 0; i < (fino ? 40 : 18); i++) { const a = (i / (fino ? 40 : 18)) * TAU; O.lathe('oroT', (top + 0.05) * sin(a), y1 - 0.02, (top + 0.05) * cos(a), [[0.001, 0], [0.011, 0.01], [0.001, 0.02]], 6); }
}
