// El submarino Peral abierto por un costado: casco, torreta, tubo, acumuladores, motores, hélices y el trozo de mar que lo rodea.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { materiales as delOlite, bote } from './olite-obra.js';
import { inclina } from './canton-obra.js';
import { peana } from './orden.js';
import { tubo, curva } from './puerto-barcos.js';
import { lin, piel } from './batel-barcos.js';
import { EJE, X0, X1, Z0, Z1, AGUA, BASE, contorno, L, RY, RZ, FORRO, grueso, casco, hueco, TAJO, medio, PISO, cuadernas, TORRE as TR, LENTE, MASTIL, PLATAFORMA as PL, TUBO, TORPEDO, CARRIL, REPUESTO, APARATO as AP, VERTICALES, RUEDA, CUADRO, PURIFICA as PU, BOMBA, MOTOR, EJES, HELICE, TIMON, ACUM, acumuladores, fondo } from './peral-datos.js';
const { sin, cos, abs, PI, max, min, round, sqrt, atan2 } = Math, H = PI / 2, TAU = 2 * PI, K = 1.634;
export const C = { negro: lin(0x191b1e), plomo: lin(0x6d7f8c), crema: lin(0xe6dcc2), blanco: lin(0xe9e5d8), laton: lin(0xc09448), bronce: lin(0x9a7238), cobre: lin(0xb06a40), acero: lin(0x9aa2a6), hierro: lin(0x43484c), oscuro: lin(0x26292c), goma: lin(0x3c3a38), madera: lin(0x8a5f3a), maderaO: lin(0x5a3a24), ebano: lin(0x201e1f), marmol: lin(0xd9d6cc), rojo: lin(0x9c3324), verde: lin(0x3f5a4c), papel: lin(0xece4cc), cuero: lin(0x5a3a26), vidrio: lin(0xa8c4c0) };

export function materiales(uT, U) {
  const c = (h) => new T.Color(h).multiplyScalar(K), P = (hex, op) => painted({ color: c(hex), strokes: 0.6, tone: 0.25, bump: 0.4, sombra2: true, ...op }), m = delOlite(uT, U); m.corteMar.side = T.FrontSide;
  Object.assign(m, {
    dentro: P(0xffffff, { rough: 0.55, tone: 0.22, grime: 0.35, side: T.DoubleSide, key: 'dentroP', fragmentColor: 'gEmi+=base*.05;' }), metal: P(0xffffff, { rough: 0.32, env: 1.5, tone: 0.22, bump: 0.25, side: T.DoubleSide, key: 'metalP' }), mate: P(0xffffff, { rough: 0.75, side: T.DoubleSide, key: 'mateP' }), tablas: P(0xffffff, { rough: 0.6, strokes: 1.1, tone: 0.4, bump: 0.7, side: T.DoubleSide, key: 'tablasP' }), cristal: P(0x9fc4c4, { rough: 0.05, env: 2, bump: 0, side: T.DoubleSide, key: 'cristalP', fragmentColor: 'gEmi=vec3(.05,.09,.09);' }),
    // El agua de detrás: más clara arriba, con haces de sol que se mueven
    aguaF: P(0xffffff, { rough: 0.95, tone: 0, strokes: 0, bump: 0, env: 0, uniforms: { uT }, key: 'aguaFP', fragmentHead: 'uniform float uT;', fragmentColor: `{ float h=clamp(-vObj.y/15.,0.,1.), u=vObj.x+vObj.z*.8-vObj.y*.42; float r=.5+.25*sin(u*.62+uT*.13)+.18*sin(u*1.37-uT*.21+1.)+.12*sin(u*2.9+uT*.17); r=smoothstep(.45,1.,r)*exp(-h*2.); vec3 a=mix(vec3(.055,.30,.36),vec3(.006,.055,.095),pow(h,.7)); base=a*.06; gEmi=a*.92+vec3(.10,.22,.21)*r; }` }),
    madera: P(0xffffff, { rough: 0.7, strokes: 1.1, tone: 0.4, bump: 0.8 }), luz: P(0xffe6b8, { rough: 0.5, key: 'luzP', fragmentColor: 'gEmi=vec3(2.6,2.0,1.2);' }), libre: P(0xffffff, { rough: 0.45, tone: 0.3 }), hoja: P(0xffffff, { rough: 0.8, tone: 0.4, side: T.DoubleSide, key: 'hojaP', fragmentColor: 'base*=vec3(.62,.95,.9);' }),
    faroP: P(0xfff2cc, { rough: 0.2, tone: 0, bump: 0, key: 'faroPP', fragmentColor: 'gEmi=vec3(3.2,2.7,1.7);' }),
    pezP: P(0xffffff, { rough: 0.3, env: 1.2, tone: 0.1, side: T.DoubleSide, key: 'pezP', fragmentColor: 'gEmi+=vec3(.002,.012,.016);' }),
  }); for (const k of ['mar', 'corteMar', 'aguaF']) m[k].userData.noShadow = true; return m;
}
const aX = (O, x, y, z, fn) => inclina(O, x, y, z, 0, 0, -H, fn); // el eje del torno pasa a ser +x
export const barraX = (O, mat, x0, x1, y, z, r, color, n = 14) => aX(O, x0, y, z, () => O.lathe(mat, 0, 0, 0, [[0, 0], [r, 0], [r, x1 - x0], [0, x1 - x0]], n, { color }));
const aZ = (O, x, y, z, fn) => inclina(O, x, y, z, H, 0, 0, fn); // … o +z: esferas que miran al costado abierto
const esfera = (O, x, y, z, r, yaw = 0) => O.at(x, y, z, yaw, () => aZ(O, 0, 0, 0, () => { O.lathe('metal', 0, 0, 0, [[0, 0], [r, 0], [r, 0.05], [r * 0.86, 0.055]], 20, { color: C.laton }); O.lathe('mate', 0, 0.045, 0, [[r * 0.86, 0], [0, 0.001]], 20, { color: C.papel }); }));
export const rueda = (O, r, g, radios, color, mango = 0) => { const p = Array.from({ length: 25 }, (_, i) => [0, r * cos((i / 24) * TAU), r * sin((i / 24) * TAU)]); tubo(O, 'metal', p, g, 7, color); for (let i = 0; i < radios; i++) { const a = (i / radios) * TAU; tubo(O, 'metal', [[0, 0, 0], [0, (r + mango) * cos(a), (r + mango) * sin(a)]], g * 0.62, 6, color); } barraX(O, 'metal', -0.05, 0.05, 0, 0, g * 2.2, C.laton, 10); };

export function moldes({ molde }) {
  // Vaso de ebonita con sus dos bornes
  molde('x_acu', (O) => { O.box('x', 0, 0, 0, ACUM.w - 0.012, ACUM.h - 0.035, ACUM.d - 0.012, { color: C.ebano, bevel: 0.008 }); O.box('x', 0, ACUM.h - 0.035, 0, ACUM.w - 0.03, 0.012, ACUM.d - 0.03, { color: C.goma }); for (const s of [-1, 1]) O.lathe('x', s * 0.035, ACUM.h - 0.024, s * 0.035, [[0.013, 0], [0.013, 0.022], [0, 0.024]], 6, { color: s > 0 ? C.cobre : C.acero }); }, (O) => O.box('x', 0, 0, 0, ACUM.w - 0.012, ACUM.h - 0.02, ACUM.d - 0.012, { color: C.ebano }));
  molde('x_posi', (O) => { for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.05 + 0.02 * i, x = r * cos(a), z = r * sin(a), h = 0.45 + 0.3 * sin(i * 3.1) ** 2, g = a + 1, w = 0.028, d = 0.12 + 0.05 * sin(i); for (let k = 0; k < 3; k++) { const p = (u) => [x + d * u * u * cos(a), h * u, z + d * u * u * sin(a)], A = p(k / 3), B = p((k + 1) / 3); O.quad('x', [A[0] - w * cos(g), A[1], A[2] - w * sin(g)], [A[0] + w * cos(g), A[1], A[2] + w * sin(g)], [B[0] + w * cos(g), B[1], B[2] + w * sin(g)], [B[0] - w * cos(g), B[1], B[2] - w * sin(g)], lin([0x4d6b35, 0x3d5a30, 0x6b7a40][i % 3], 0.7 + 0.25 * k)); } } });
  molde('x_piedra', (O) => { const f = []; for (let i = 0; i <= 5; i++) { const b = -0.2 + (i / 5) * (H + 0.2); f.push(Array.from({ length: 10 }, (_, j) => { const a = (j / 9) * TAU, r = 0.5 * (1 + 0.16 * sin(a * 3 + i) + 0.1 * sin(a * 5 + 2 * i)) * (j % 9 ? 1 : 1); return [r * cos(b) * cos(a % TAU), 0.36 * sin(b) * (1 + 0.1 * sin(a * 2)), r * cos(b) * sin(a % TAU)]; })); } piel(O, 'x', f, lin(0x8a7a62), { lado: -1 }); });
}

// ---------- mar, fondo y peana ----------
export function mar(A) {
  const { O, rnd, det, fino } = A, e = 0.42, y0 = BASE + 1.2; O.at(0, y0, 0, 0, () => peana(O, contorno.map((p) => p.map((v) => v / e)), (x, z) => (fondo(x * e, z * e) - y0) / e, { fondo: -1.4 }), e);
  const nx = fino ? 68 : 30, nz = fino ? 30 : 14; piel(O, 'roca', Array.from({ length: nz + 1 }, (_, j) => { const z = Z0 + ((Z1 - Z0) * j) / nz; return Array.from({ length: nx + 1 }, (_, i) => { const x = X0 + ((X1 - X0) * i) / nx; return [x, fondo(x, z), z]; }); }), 0.8, { lado: -1 });
  // El agua: tres paredes de una pieza con las esquinas redondeadas, y la superficie encima
  const n = 22, tr = (a, b) => Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]), R = 2.6, arc = (cx, a0) => Array.from({ length: 10 }, (_, i) => { const a = a0 + ((i / 10) * PI) / 2; return [cx + R * cos(a), Z0 + R - R * sin(a)]; }).reverse();
  const giro = (cx, a0) => { const l = arc(cx, a0); return l; }, P = [...tr([X0, AGUA], [X0, Z0 + R]), ...giro(X0 + R, H), ...tr([X0 + R, Z0], [X1 - R, Z0]), ...giro(X1 - R, 0), ...tr([X1, Z0 + R], [X1, AGUA]), [X1, AGUA]];
  piel(O, 'aguaF', [P.map(([x, z]) => [x, fondo(x, z) - 0.05, z]), P.map(([x, z]) => [x, 0, z])], 1, { lado: 1 }); piel(O, 'corteMar', [P.map(([x, z]) => [x, fondo(x, z) - 0.05, z]), P.map(([x, z]) => [x, 0, z])], 1, { lado: -1 });
  for (let i = 0, j = P.length - 1; i + 1 < j; i++, j--) { const [a, b, c, d] = [P[i], P[j], P[j - 1], P[i + 1]].map(([x, z]) => [x, 0, z]); O.quad('mar', a, b, c, d); }
  for (let i = 0; i < 620 * det; i++) { const x = rnd(X0 + 0.4, X1 - 0.4), z = rnd(Z0 + 0.3, Z1 - 0.3); if (sin(x * 0.55 + 1.1) + cos(z * 0.8 + x * 0.2) < 0.25) continue; A.pon('x_posi', x, fondo(x, z) - 0.03, z, rnd(0, TAU), rnd(0.7, 1.5)); }
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = i < 34 ? s * rnd(9.5, 16.4) : rnd(-9, 9), z = rnd(Z0 + 0.6, Z1 - 0.6), k = rnd(0.3, i < 34 ? 2.2 : 0.7); A.pon('x_piedra', x, fondo(x, z) - 0.12 * k, z, rnd(0, TAU), k, k * rnd(0.7, 1.4), k * rnd(0.7, 1.2)); }
}

// ---------- casco ----------
const arco = (x, a, b, n, m) => Array.from({ length: n + 1 }, (_, i) => casco(x, a + ((b - a) * i) / n, m));
export function elCasco(A) {
  const { O, capa: { R }, fino } = A, N = fino ? 56 : 28, xs = [...Array.from({ length: N + 1 }, (_, i) => (-L / 2) * cos((i / N) * PI)).filter((x) => abs(x - TR.x) > TR.a + 0.03), ...Array.from({ length: 15 }, (_, i) => TR.x + (TR.a - 0.021) * -cos((i / 14) * PI))].sort((a, b) => a - b), F0 = TAJO[1], F1 = TAJO[0] + TAU, nf = fino ? 30 : 16;
  const chapa = (Q, a, b, n, m, mat, color, lado, x0 = -99, x1 = 99) => { const f = []; for (const x of xs) if (x >= x0 && x <= x1) f.push(arco(x, a, b, n, m)); piel(Q, mat, f, color, { lado }); };
  const tajoX = [-9.6, 8.55]; // fuera de estos límites el casco va entero
  O.at(0, EJE, 0, 0, () => {
    // Obra viva negra y obra muerta de color plomo azulado: se dividen a media altura
    for (const [m, mat, c1, c2, lado] of [[0, 'pintado', C.negro, C.plomo, -1], [FORRO, 'dentro', C.crema, C.crema, 1]]) {
      chapa(O, F0, 1.5 * PI, round(nf / 2), m, mat, c1, lado); const ta = TR.x - TR.a + 0.021, tb = TR.x + TR.a - 0.021; for (const [x0, x1] of [[-99, ta], [tb, 99]]) chapa(O, 1.5 * PI, F1, round(nf / 2), m, mat, c2, lado, x0, x1);
      const mx = xs.filter((x) => x >= ta && x <= tb), n = round(nf / 2); piel(O, mat, mx.map((x) => arco(x, 1.5 * PI, TAU - hueco(x), n, m)), c2, { lado }); piel(O, mat, mx.map((x) => arco(x, min(hueco(x), TAJO[0]), TAJO[0], 3, m)), c2, { lado }); // el hueco de la torreta
    }
    for (const [x0, x1] of [[-99, tajoX[0]], [tajoX[1], 99]]) { chapa(O, TAJO[0], H, 8, 0, 'pintado', C.plomo, -1, x0, x1); chapa(O, H, TAJO[1], 8, 0, 'pintado', C.negro, -1, x0, x1); }
    for (const x of [xs.findLast((v) => v <= tajoX[0]), xs.find((v) => v >= tajoX[1])]) { const p = arco(x, TAJO[0], TAJO[1], 14, 0), q = arco(x, TAJO[0], TAJO[1], 14, 0.09); piel(O, 'corteO', [p, q], 1, { lado: 1 }); } O.at(L / 2 - 0.05, 0, 0, 0, () => aX(O, 0, 0, 0, () => O.lathe('pintado', 0, 0, 0, [[0.052, 0], [0.045, 0.05], [0, 0.08]], 12, { color: C.plomo })));
    // Canto del corte, pintado de rojo como en las maquetas de museo
    for (const f of TAJO) for (let i = 0; i + 1 < xs.length; i++) { if (xs[i] < tajoX[0] - 0.4 || xs[i + 1] > tajoX[1] + 0.4) continue; const a = casco(xs[i], f, -0.004), b = casco(xs[i + 1], f, -0.004), c = casco(xs[i + 1], f, FORRO + 0.02), d = casco(xs[i], f, FORRO + 0.02); O.quad('corteO', a, b, c, d); }
    // Cuadernas
    for (const x of cuadernas) { if (grueso(x) < 0.3) continue; const Fz = hueco(x) ? TAU - hueco(x) : F1, p = arco(x, F0, Fz, fino ? 26 : 12, FORRO + 0.03), w = 0.022, q = arco(x, F0, Fz, fino ? 26 : 12, FORRO + 0.085), mv = (l, d) => l.map(([a, b, c]) => [a + d, b, c]); piel(O, 'dentro', [mv(p, -w), mv(q, -w), mv(q, w), mv(p, w)], C.blanco, { lado: 1 }); }
    for (const f of [PI + 0.9, PI + 1.75, TAU - 0.55]) tubo(O, 'dentro', xs.filter((x) => abs(x) < 8.8).map((x) => casco(x, f, FORRO + 0.06)), 0.022, 5, C.blanco); // vagras
    // Quillas de balance, cáncamos y cubierta de paso
    tubo(O, 'pintado', xs.filter((x) => abs(x) < 8.4).map((x) => casco(x, PI, -0.035)), 0.06, 6, C.negro); for (const x of [-6.6, 5.6]) for (const z of [-0.16, 0.16]) O.lathe('pintado', x, RY * grueso(x) - 0.03, z, [[0.075, 0], [0.06, 0.03], [0.05, 0.13], [0.085, 0.16], [0, 0.18]], 10, { color: C.hierro });
    O.box('pintado', -4.05, RY * 0.93, 0, 3.6, 0.07, 0.5, { color: C.plomo, skip: 'b' }); O.box('pintado', 2.7, RY * 0.955, 0, 3.7, 0.07, 0.5, { color: C.plomo, skip: 'b' });
    for (const x of [-5.2, -3.4, 1.6, 3.4, 5.0]) { const y = RY * grueso(x); tubo(O, 'hierro', [[x, y - 0.02, -0.34], [x, y + 0.62, -0.36]], 0.016, 5, C.hierro); } tubo(O, 'cuerda', curva([[-5.2, RY * grueso(5.2) + 0.6, -0.36], [-4.3, RY + 0.42, -0.36], [-3.4, RY * grueso(3.4) + 0.6, -0.36]], 6), 0.01, 4); tubo(O, 'cuerda', curva([[1.6, RY + 0.6, -0.36], [2.5, RY + 0.45, -0.36], [3.4, RY * grueso(3.4) + 0.6, -0.36], [4.2, RY * grueso(4.2) + 0.46, -0.36], [5.0, RY * grueso(5) + 0.6, -0.36]], 6), 0.01, 4);
    timones(O); hierros(O);
  });
  // El costado que se quita
  R.at(0, EJE, 0, 0, () => { chapa(R, TAJO[0], H, 9, 0, 'pintado', C.plomo, -1, tajoX[0] - 0.4, tajoX[1] + 0.4); chapa(R, H, TAJO[1], 9, 0, 'pintado', C.negro, -1, tajoX[0] - 0.4, tajoX[1] + 0.4); torre(R, -0.95, 0.95 + 0.001, false); });
}
function timones(O) {
  const { x0, x1 } = TIMON, m = (x0 + x1) / 2; for (const s of [-1, 1]) { const p = [[x0 + 0.05, 0.16], [x0, 0.4], [x0 + 0.02, 1.1], [x0 + 0.16, 1.27], [x1 - 0.2, 1.27], [x1, 1.1], [x1 - 0.05, 0.3], [x1 - 0.25, 0.16]].map(([x, y]) => [x, s * y, 0]); for (const z of [-0.022, 0.022]) { const c = [m, s * 0.7, z]; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; O.quad('pintado', [a[0], a[1], z], [b[0], b[1], z], c, c, s > 0 ? C.plomo : C.negro); } } tubo(O, 'pintado', [...p, p[0]], 0.034, 6, C.hierro); }
}
function hierros(O) { // arbotantes de los ejes y marcos de las hélices verticales
  for (const s of [-1, 1]) { barraX(O, 'metal', 7.6, HELICE + 0.06, 0, s * EJES, 0.045, C.acero, 10); for (const x of [9.35, 10.15]) for (const k of [-1, 1]) tubo(O, 'pintado', [[x - 0.25, k * RY * grueso(x) * 0.6, s * RZ * grueso(x) * 0.6], [x, k * 0.03, s * EJES]], 0.03, 6, C.hierro); barraX(O, 'pintado', 10.0, 10.3, 0, s * EJES, 0.085, C.hierro, 12); }
  for (const x of VERTICALES) { const y = -RY * grueso(x), d = x < 0 ? 1 : -1; for (const e of [-0.44, 0.44]) tubo(O, 'pintado', curva([[x + e * 1.3, -RY * grueso(x + e * 1.3) + 0.02, 0], [x + e * 1.15, y - 0.3, 0], [x + e * 0.6, y - 0.47, 0], [x, y - 0.5, 0]], 5), 0.034, 6, C.negro); O.lathe('pintado', x, y - 0.12, 0, [[0.1, 0.5], [0.1, 0.05], [0.07, 0]], 12, { color: C.hierro }); }
  O.lathe('pintado', -L / 2 - 0.02, 0, 0, [[0, 0]], 6); aX(O, -L / 2 - 0.02, 0, 0, () => O.lathe('metal', 0, 0, 0, [[0.235, 0], [0.26, 0.02], [0.26, 0.16], [0.2, 0.18]], 20, { color: C.bronce }));
}
// ---------- torreta ---------- da: de qué ángulo a qué ángulo se levanta (0 = +z)
function torre(O, f0, f1, todo) {
  const n = todo ? 26 : 10, en = (f, y, m = 0) => [TR.x + (TR.a - m) * sin(f), y, (TR.b - m) * cos(f)], ang = Array.from({ length: n + 1 }, (_, i) => f0 + ((f1 - f0) * i) / n), Y = [TR.y0, 1.5, 1.95, 2.06, TR.y1];
  piel(O, 'pintado', Y.map((y, k) => ang.map((f) => en(f, y, k > 2 ? (k - 2) * 0.07 : 0))), C.plomo, { lado: 1 }); if (todo) piel(O, 'dentro', Y.slice(0, 4).map((y) => ang.map((f) => en(f, y, 0.035))), C.crema, { lado: -1 });
  for (const f of ang.filter((_, i) => i % (todo ? 4 : 5) === 2)) { const p = en(f, 1.74, -0.004); O.at(p[0], p[1], p[2], atan2(sin(f) / TR.a, cos(f) / TR.b), () => aZ(O, 0, 0, 0, () => { O.lathe('metal', 0, 0, 0, [[0.085, -0.03], [0.115, 0], [0.115, 0.035], [0.08, 0.04]], 16, { color: C.bronce }); O.lathe('cristal', 0, 0.02, 0, [[0.082, 0], [0, 0.012]], 14); })); }
}
export function laTorre(A) {
  const { O } = A; O.at(0, EJE, 0, 0, () => {
    torre(O, 0.95, TAU - 0.95, true); for (const f of [0.95, TAU - 0.95]) { const p = (y, m) => [TR.x + (TR.a - m) * sin(f), y, (TR.b - m) * cos(f)]; O.quad('corteO', p(TR.y0, -0.004), p(TR.y0, 0.045), p(1.95, 0.045), p(1.95, -0.004)); }
    const f = Array.from({ length: 27 }, (_, i) => (i / 26) * TAU); piel(O, 'pintado', [0.14, 0.45, 1].map((m, k) => f.map((q) => [TR.x + (TR.a * (1 - (k ? m : 0)) - (k ? 0 : 0.14)) * sin(q), TR.y1 + [0, 0.05, 0.065][k], (TR.b * (1 - (k ? m : 0)) - (k ? 0 : 0.14)) * cos(q)])), C.plomo, { lado: 1 });
    // Escotilla cerrada, con volante; tubo óptico y asta
    O.lathe('pintado', 0.12, TR.y1 + 0.02, 0, [[0.3, 0], [0.3, 0.1], [0.27, 0.16], [0, 0.2]], 20, { color: C.plomo }); inclina(O, 0.12, TR.y1 + 0.27, 0, 0, 0, H, () => rueda(O, 0.12, 0.014, 4, C.bronce));
    O.lathe('pintado', LENTE.x, TR.y1 - 0.02, 0, [[0.27, 0], [0.24, 0.1], [0.17, 0.75], [0.14, 0.95], [0.14, 1.12]], 18, { color: C.plomo }); O.lathe('metal', LENTE.x, TR.y1 + 1.1, 0, [[0.165, 0], [0.165, 0.05], [0.13, 0.06]], 18, { color: C.bronce }); O.lathe('cristal', LENTE.x, TR.y1 + 1.16, 0, [[0.13, 0], [0.13, 0.13]], 16); O.lathe('metal', LENTE.x, TR.y1 + 1.29, 0, [[0.16, 0], [0.16, 0.04], [0.08, 0.11], [0, 0.12]], 18, { color: C.bronce });
    tubo(O, 'pintado', [[MASTIL.x - 0.34, TR.y1, -0.2], [MASTIL.x - 0.34, MASTIL.y, -0.2]], 0.02, 6, C.hierro); O.lathe('metal', MASTIL.x - 0.34, MASTIL.y, -0.2, [[0.02, 0], [0.04, 0.03], [0, 0.07]], 8, { color: C.laton });
    // Reflector a proa de la torreta
    aX(O, TR.x - TR.a - 0.2, 1.72, 0, () => { O.lathe('metal', 0, 0, 0, [[0.15, 0], [0.17, 0.02], [0.17, 0.12], [0.09, 0.24]], 18, { color: C.bronce }); O.lathe('faroP', 0, 0.02, 0, [[0.148, 0], [0, -0.02]], 16); });
    // Plataforma colgada, con su mesa bajo el tubo óptico
    const w = PL.b; O.box('tablas', (PL.x0 + PL.x1) / 2, PL.y - 0.05, 0, PL.x1 - PL.x0, 0.05, w * 2, { color: C.madera, skip: '' }); for (const x of [PL.x0 + 0.05, PL.x1 - 0.05]) for (const z of [-w + 0.03, w - 0.03]) { const y1 = 1.38 * sqrt(max(0, 1 - (z / 1.4) ** 2)) * grueso(x) - 0.05; if (z < 0) tubo(O, 'metal', [[x, PL.y - 0.04, z], [x, y1, z]], 0.018, 6, C.acero); }
    tubo(O, 'metal', [[PL.x0 + 0.05, PL.y - 0.07, w - 0.03], [PL.x1 - 0.05, PL.y - 0.07, w - 0.03]], 0.022, 6, C.acero); for (const z of [-w + 0.05, w - 0.05]) for (const x of [PL.x0 + 0.1, PL.x1 - 0.1]) tubo(O, 'metal', [[x, PL.y - 0.05, z], [x, PISO.y, z]], 0.02, 6, C.acero);
    O.lathe('metal', LENTE.x, 1.36, 0, [[0.12, 0], [0.14, 0.05], [0.14, 0.8]], 18, { color: C.laton }); O.lathe('metal', LENTE.x, 1.3, 0, [[0.09, 0], [0.12, 0.06]], 18, { color: C.bronce }); O.lathe('tablas', LENTE.x, PL.y + 0.68, 0, [[0, 0], [0.33, 0], [0.34, 0.02], [0.34, 0.045], [0.3, 0.05]], 26, { color: C.maderaO }); O.lathe('tablas', LENTE.x, PL.y, 0, [[0.17, 0], [0.14, 0.05], [0.055, 0.12], [0.05, 0.6], [0.14, 0.68]], 14, { color: C.maderaO });
    O.box('tablas', -0.5, PL.y, 0, 0.34, 0.37, 0.36, { color: C.maderaO }); O.box('mate', -0.5, PL.y + 0.37, 0, 0.36, 0.04, 0.38, { color: C.cuero, bevel: 0.015 });
    // Aguja náutica de bronce, en el techo de la torreta
    O.lathe('metal', -0.16, 1.86, -0.3, [[0, 0], [0.1, 0.02], [0.115, 0.09], [0.115, 0.13]], 16, { color: C.bronce }); O.lathe('mate', -0.16, 1.862, -0.3, [[0, 0.004], [0.09, 0.02]], 14, { color: C.papel }); O.lathe('metal', -0.16, 1.99, -0.3, [[0.02, 0], [0.02, 0.12]], 8, { color: C.bronce });
    tubo(O, 'metal', [[0.62, 0.3, -0.2], [0.62, -0.6, -0.2]], 0.016, 5, C.acero); tubo(O, 'metal', [[0.62, 0.3, 0.16], [0.62, -0.6, 0.16]], 0.016, 5, C.acero); for (let i = 0; i < 4; i++) tubo(O, 'metal', [[0.62, -0.42 + i * 0.2, -0.2], [0.62, -0.42 + i * 0.2, 0.16]], 0.012, 5, C.acero);
  });
}

// ---------- torpedos ----------
export function torpedo(O, x, y, z) { // el morro hacia −x
  const l = TORPEDO.L, r = TORPEDO.r; aX(O, x - l / 2, y, z, () => { O.lathe('metal', 0, 0, 0, [[0, 0], [0.05, 0.02], [0.1, 0.12], [0.15, 0.36], [r, 0.8], [r, 0.98]], 20, { color: C.cobre }); O.lathe('metal', 0, 0, 0, [[r, 0.98], [r, 2.9], [0.165, 3.2], [0.12, 3.72], [0.055, 4.08], [0.035, 4.12]], 20, { color: C.acero }); for (const u of [0.98, 1.9, 2.9]) O.lathe('metal', 0, u - 0.012, 0, [[r + 0.004, 0], [r + 0.004, 0.024]], 20, { color: C.laton }); O.lathe('metal', 0, 4.12, 0, [[0.04, 0], [0.03, 0.2], [0, 0.23]], 10, { color: C.bronce }); });
  for (const [a, b] of [[1, 0], [0, 1]]) for (const s of [-1, 1]) O.quad('metal', [x + 1.35, y + s * a * 0.1, z + s * b * 0.1], [x + 1.85, y + s * a * 0.05, z + s * b * 0.05], [x + 1.95, y + s * a * r, z + s * b * r], [x + 1.6, y + s * a * r, z + s * b * r], C.bronce);
  for (const d of [1.98, 2.1]) for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + d * 4, e = 0.14; O.quad('metal', [x + d, y, z], [x + d - 0.02, y + e * cos(a - 0.3), z + e * sin(a - 0.3)], [x + d, y + e * 1.05 * cos(a), z + e * 1.05 * sin(a)], [x + d + 0.02, y + e * cos(a + 0.3), z + e * sin(a + 0.3)], C.bronce); }
}
const volanteEn = (O, x, y, z, yaw, r = 0.13, c = C.rojo) => O.at(x, y, z, yaw, () => { rueda(O, r, 0.012, 4, c); });
export function proa(A) {
  const { O } = A, b = REPUESTO; O.at(0, EJE, 0, 0, () => {
    aX(O, TUBO.x0, 0, 0, () => { const l = TUBO.x1 - TUBO.x0; O.lathe('metal', 0, 0, 0, [[TUBO.r, 0], [TUBO.r, l]], 24, { color: C.bronce }); for (const u of [1.3, 2.3, 3.3, l - 0.05]) O.lathe('metal', 0, u - 0.03, 0, [[TUBO.r, 0], [TUBO.r + 0.035, 0], [TUBO.r + 0.035, 0.06], [TUBO.r, 0.06]], 24, { color: C.laton }); });
    // Cierre de popa: puerta redonda con volante, palancas y depósito de aire
    aX(O, TUBO.x1, 0, 0, () => { O.lathe('metal', 0, 0, 0, [[TUBO.r + 0.05, -0.05], [TUBO.r + 0.05, 0.05], [TUBO.r, 0.08], [0.08, 0.12], [0, 0.13]], 24, { color: C.laton }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; O.lathe('metal', 0.228 * cos(a), 0.05, 0.228 * sin(a), [[0.02, 0], [0.02, 0.04], [0, 0.045]], 6, { color: C.acero }); } }); volanteEn(O, TUBO.x1 + 0.2, 0, 0, 0, 0.15);
    barraX(O, 'metal', -8.4, -6.8, 0.38, -0.34, 0.1, C.verde); for (const x of [-8.1, -7.1]) O.lathe('metal', x, 0.16, -0.34, [[0.02, 0], [0.02, 0.14]], 8, { color: C.laton }); tubo(O, 'metal', curva([[-6.8, 0.38, -0.34], [-6.5, 0.36, -0.3], [-6.42, 0.24, -0.14]], 6), 0.018, 6, C.cobre); esfera(O, -6.55, 0.5, -0.42, 0.075, 0.2);
    for (const x of [-8.2, -7.0]) { O.box('metal', x, -0.5 * RY * grueso(x) - 0.05, 0, 0.08, 0.5 * RY * grueso(x) - TUBO.r + 0.07, 0.3, { color: C.hierro }); }
    torpedo(O, CARRIL.x, CARRIL.y, CARRIL.z); for (const s of [-1, 1]) tubo(O, 'metal', [[-6.1, PISO.y + 0.03, CARRIL.z + s * 0.13], [-1.75, PISO.y + 0.03, CARRIL.z + s * 0.13]], 0.022, 6, C.acero); for (const d of [-1.35, 0, 1.1]) O.box('metal', CARRIL.x + d, PISO.y + 0.02, CARRIL.z, 0.12, 0.09, 0.32, { color: C.hierro });
    torpedo(O, b.x, b.y, b.z); for (const d of [-1.2, -0.1, 0.8]) { const x = b.x + d, zz = -medio(x, b.y - 0.2, 0.07); tubo(O, 'metal', curva([[x, b.y + 0.05, zz + 0.02], [x, b.y - 0.17, b.z - 0.06], [x, b.y - 0.19, b.z + 0.08], [x, b.y - 0.02, b.z + 0.2]], 5), 0.018, 6, C.hierro); }
    // Aparejo que levanta el torpedo hasta el tubo
    tubo(O, 'metal', [[-6.2, 0.86, 0.12], [-3.0, 1.2, 0.12]], 0.03, 6, C.acero); for (const x of [-5.1, -3.5]) { tubo(O, 'metal', [[x, 0.86 + (x + 6.2) * 0.106, 0.12], [x, -0.2, 0.3]], 0.008, 4, C.acero); O.lathe('metal', x, 0.72 + (x + 6.2) * 0.106, 0.13, [[0, 0], [0.06, 0.03], [0.06, 0.09], [0, 0.12]], 10, { color: C.bronce }); }
    motorcito(O, VERTICALES[0], 0.5 * -RY * grueso(VERTICALES[0]) - 0.06, 0);
    // Vía inclinada para meter los torpedos desde la torreta
    for (const s of [-1, 1]) tubo(O, 'metal', [[-1.85, 1.2, -0.12 + s * 0.12], [-2.75, 1.0, -0.12 + s * 0.12], [-3.1, 0.92, -0.12 + s * 0.12]], 0.018, 5, C.acero);
  });
}
function motorcito(O, x, y, z) { O.lathe('metal', x, y, z, [[0.11, 0], [0.13, 0.02], [0.13, 0.2], [0.1, 0.24], [0.03, 0.26], [0.03, 0.32]], 14, { color: C.verde }); O.lathe('metal', x, y + 0.06, z, [[0.135, 0], [0.135, 0.02]], 14, { color: C.laton }); O.lathe('metal', x, y - 0.3, z, [[0.03, 0], [0.03, 0.3]], 8, { color: C.acero }); }

// ---------- centro ----------
export function centro(A) {
  const { O, capa, rnd } = A; O.at(0, EJE, 0, 0, () => {
    // Piso de tablas con goma en el pasillo, que se retira para dejar ver los acumuladores
    for (let x = PISO.x0; x < PISO.x1 - 0.1; x += 0.24) { const z0 = -medio(x + 0.12, PISO.y, 0.07), z1 = min(0.5, -z0 * 0.96), k = lin(0x8a5f3a, 0.85 + 0.25 * rnd()); if (-z0 < 0.2) continue; O.box('tablas', x + 0.115, PISO.y - 0.035, (z0 + z1) / 2, 0.225, 0.035, z1 - z0, { color: k, skip: '' }); }
    O.box('mate', 0.5, PISO.y, -0.12, 12, 0.008, 0.5, { color: C.goma, skip: 'b' });
    for (const x of cuadernas) { const w = medio(x, PISO.y - 0.07, 0.07); if (x > -6.2 && x < 7.8) O.box('dentro', x, PISO.y - 0.085, -0.15, 0.04, 0.05, w * 2 - 0.4, { color: C.blanco, skip: '' }); }
    // Barras de cobre que juntan los vasos
    for (const y of [PISO.y - 0.038]) for (const z of [-0.61, -0.26, 0.09, 0.44, 0.79]) tubo(O, 'metal', [[-3.9, y, z], [4.4, y, z]], 0.009, 4, C.cobre);
    for (const [Q, s] of [[O, -1], [capa.R, 1]]) Q.at(0, s > 0 ? EJE : 0, 0, 0, () => { Q.box('tablas', 2.35, -0.62, s * 0.96, 3.3, 0.055, 0.44, { color: C.maderaO, skip: '' }); Q.box('tablas', 2.35, -0.245, s * 0.97, 3.3, 0.04, 0.44, { color: C.madera, skip: '', bevel: 0.01 }); Q.box('tablas', 2.35, -0.565, s * 0.755, 3.3, 0.06, 0.025, { color: C.maderaO, skip: '' }); for (const x of [0.72, 2.35, 3.98]) Q.box('tablas', x, -0.6, s * 0.96, 0.04, 0.36, 0.42, { color: C.maderaO, skip: '' }); });
    // Rueda del timón: pedestal
    O.lathe('metal', RUEDA.x - 0.12, PISO.y, RUEDA.z, [[0.14, 0], [0.12, 0.05], [0.06, 0.12], [0.05, 0.75], [0.08, 0.8], [0.08, 0.92], [0, 0.95]], 14, { color: C.verde }); barraX(O, 'metal', RUEDA.x - 0.2, RUEDA.x + 0.02, 0.22, RUEDA.z, 0.03, C.laton, 10); esfera(O, RUEDA.x - 0.16, 0.62, RUEDA.z - 0.3, 0.11, 0.4); O.lathe('metal', RUEDA.x - 0.16, 0.3, RUEDA.z - 0.33, [[0.012, 0], [0.012, 0.25]], 6, { color: C.laton }); tubo(O, 'metal', [[RUEDA.x - 0.12, 0.2, RUEDA.z], [RUEDA.x - 0.16, 0.36, RUEDA.z - 0.33]], 0.014, 5, C.laton);
    // Cuadro de mármol: cuchillas, amperímetros y fusibles
    const u = CUADRO; O.box('tablas', u.x, PISO.y + 0.42, u.z - 0.03, 1.36, 1.0, 0.05, { color: C.maderaO, skip: '', bevel: 0.012 }); O.box('metal', u.x, PISO.y + 0.47, u.z + 0.02, 1.26, 0.9, 0.03, { color: C.marmol, skip: '' });
    for (const s of [-1, 0, 1]) esfera(O, u.x + s * 0.4, PISO.y + 1.2, u.z + 0.05, 0.105); for (let i = 0; i < 6; i++) { const x = u.x - 0.5 + i * 0.2, y = PISO.y + 0.78; for (const d of [-0.08, 0.1]) O.box('metal', x, y + d, u.z + 0.05, 0.05, 0.04, 0.04, { color: C.cobre, skip: '' }); const a = i % 3 === 1 ? 0.12 : 0.02; tubo(O, 'metal', [[x, y - 0.06, u.z + 0.09], [x, y + 0.12, u.z + 0.09 + a]], 0.012, 5, C.cobre); O.box('tablas', x, y + 0.12, u.z + 0.085 + a, 0.03, 0.09, 0.03, { color: C.ebano, skip: '' }); O.lathe('metal', x, PISO.y + 0.53, u.z + 0.06, [[0.02, 0], [0.02, 0.1], [0, 0.105]], 8, { color: C.blanco }); }
    for (let i = 0; i < 4; i++) tubo(O, 'mate', curva([[u.x - 0.45 + i * 0.3, PISO.y + 1.44, u.z], [u.x - 0.4 + i * 0.3, 0.98, u.z + 0.16], [u.x + 0.5 + i * 0.5, 1.12 - 0.05 * i, -0.62 - 0.04 * i]], 6), 0.013, 5, [C.ebano, C.rojo][i % 2]);
    // Purificador del aire, bomba de oxígeno y botellas a presión
    const p = PU; O.lathe('metal', p.x, PISO.y, p.z, [[0.24, 0], [0.24, 0.62], [0.2, 0.7], [0.07, 0.76], [0.07, 0.86]], 18, { color: C.cobre }); for (const y of [0.06, 0.56]) O.lathe('metal', p.x, PISO.y + y, p.z, [[0.25, 0], [0.25, 0.04]], 18, { color: C.laton }); tubo(O, 'metal', curva([[p.x, 0.2, p.z], [p.x, 0.62, p.z], [p.x - 0.5, 0.92, -0.72], [p.x - 1.6, 1.0, -0.76]], 7), 0.05, 8, C.cobre); tubo(O, 'metal', curva([[p.x - 0.24, -0.4, p.z], [p.x - 0.42, -0.4, p.z + 0.06], [p.x - 0.46, -0.05, p.z + 0.16]], 6), 0.022, 6, C.cobre); volanteEn(O, p.x - 0.24, -0.04, -0.22, -0.8, 0.1); tubo(O, 'metal', [[p.x - 0.24, PISO.y, -0.24], [p.x - 0.24, -0.04, -0.24]], 0.02, 6, C.laton); esfera(O, p.x - 0.02, 0.2, p.z + 0.2, 0.08, 0.2);
    for (let i = 0; i < 3; i++) { const y = 0.52 + 0.23 * i, z = -medio(5.5, y, 0.1) + 0.14; barraX(O, 'metal', 4.95, 6.05, y - 0.05, z, 0.1, C.verde, 14); aX(O, 4.86, y - 0.05, z, () => O.lathe('metal', 0, 0, 0, [[0.03, 0], [0.04, 0.05], [0.1, 0.12]], 10, { color: C.laton })); }
    O.box('tablas', 4.05, PISO.y, -0.42, 0.34, 0.37, 0.36, { color: C.maderaO }); O.box('mate', 4.05, PISO.y + 0.37, -0.42, 0.35, 0.03, 0.37, { color: C.cuero }); O.box('tablas', -5.62, PISO.y, -0.3, 0.36, 0.37, 0.36, { color: C.maderaO }); O.box('mate', 2.15, -0.21, -0.86, 0.5, 0.03, 0.4, { color: C.cuero });
    tubo(O, 'metal', xsTecho(-6.4, 7.6, -0.62), 0.024, 6, C.cobre); tubo(O, 'metal', xsTecho(-6.4, 7.6, -0.78), 0.016, 5, C.laton);
  });
  for (const [x, y, z, s] of acumuladores) (s > 0 ? (...a) => capa.k.poner(...a, 1, 1, 1) : (...a) => A.pon(...a))('x_acu', x, EJE + y, z, 0);
}
const xsTecho = (a, b, z) => Array.from({ length: 24 }, (_, i) => { const x = a + ((b - a) * i) / 23; return [x, RY * grueso(x) * sqrt(max(0, 1 - (z / (RZ * grueso(x))) ** 2)) - 0.15, z * min(1, grueso(x) + 0.12)]; });

// ---------- aparato de profundidades ----------
export function aparato(A) {
  const { O } = A, { x, z } = AP; O.at(0, EJE, 0, 0, () => {
    O.box('metal', x, PISO.y, z + 0.02, 0.72, 0.62, 0.34, { color: C.verde, bevel: 0.02 }); O.box('metal', x, PISO.y + 0.62, z + 0.02, 0.78, 0.03, 0.38, { color: C.laton, skip: '' }); O.lathe('metal', x - 0.2, 0.03, z, [[0.12, 0], [0.12, 0.42], [0.09, 0.48], [0.04, 0.52], [0.04, 0.66]], 16, { color: C.laton }); esfera(O, x - 0.2, 0.3, z + 0.13, 0.1, 0.35);
    for (const s of [0.05, 0.31]) tubo(O, 'metal', [[x + s, 0.03, z], [x + s, 0.62, z]], 0.018, 6, C.acero); tubo(O, 'metal', [[x + 0.02, 0.62, z], [x + 0.34, 0.62, z]], 0.022, 6, C.acero); tubo(O, 'metal', curva([[x - 0.2, 0.68, z], [x - 0.2, 0.85, z - 0.02], [x - 0.36, 0.95, z + 0.1]], 5), 0.014, 5, C.cobre);
    for (let i = 0; i < 4; i++) O.lathe('metal', x - 0.24 + i * 0.16, PISO.y + 0.34, z + 0.2, [[0, -0.02], [0.035, -0.02], [0.035, 0.02], [0, 0.02]], 10, { color: C.cobre });
  });
}

// ---------- popa ----------
export function popa(A) {
  const { O } = A; O.at(0, EJE, 0, 0, () => {
    for (const s of [-1, 1]) {
      const { x } = MOTOR, z = s * MOTOR.z; // motores de 30 caballos
      O.box('metal', x, PISO.y, z, 1.25, 0.13, 0.44, { color: C.hierro, bevel: 0.02 }); for (const d of [-0.52, 0.52]) O.box('metal', x + d, PISO.y + 0.12, z, 0.12, 0.44, 0.2, { color: C.verde, bevel: 0.02 }); aX(O, x - 0.3, 0, z, () => { O.lathe('metal', 0, 0, 0, [[0.2, 0], [0.265, 0.03], [0.265, 0.55], [0.2, 0.58]], 20, { color: C.verde }); for (const u of [0.05, 0.5]) O.lathe('metal', 0, u, 0, [[0.272, 0], [0.272, 0.03]], 20, { color: C.laton }); }); O.box('metal', x, 0.2, z, 0.4, 0.13, 0.22, { color: C.cobre, bevel: 0.03 }); for (const e of [-0.09, 0.09]) O.box('metal', x - 0.42, 0.06, z + e, 0.05, 0.12, 0.04, { color: C.laton, skip: '' });
      barraX(O, 'metal', x - 0.62, 8.4, 0, z, 0.04, C.acero, 10); tubo(O, 'mate', curva([[x - 0.1, 0.3, z], [x - 0.3, 0.5, z * 0.9], [x - 0.9, 0.72, -0.45]], 6), 0.016, 5, C.ebano);
      const B = BOMBA, zz = s * B.z; O.box('metal', B.x, PISO.y, zz, 0.62, 0.1, 0.34, { color: C.hierro }); O.lathe('metal', B.x + 0.16, PISO.y + 0.1, zz, [[0.12, 0], [0.12, 0.34], [0.14, 0.35], [0.14, 0.39], [0, 0.4]], 14, { color: C.bronce }); aX(O, B.x - 0.24, PISO.y + 0.26, zz, () => O.lathe('metal', 0, 0, 0, [[0.09, 0], [0.12, 0.02], [0.12, 0.2], [0.05, 0.22]], 14, { color: C.verde })); tubo(O, 'metal', curva([[B.x + 0.16, PISO.y + 0.46, zz], [B.x + 0.16, 0.05, zz], [B.x + 0.45, 0.12, zz * 1.2]], 5), 0.028, 7, C.cobre); tubo(O, 'metal', curva([[B.x + 0.16, PISO.y + 0.1, zz], [B.x + 0.2, PISO.y - 0.2, zz * 0.7], [B.x + 0.2, -0.98, 0]], 5), 0.03, 6, C.cobre);
    }
    motorcito(O, VERTICALES[1], 0.5 * -RY * grueso(VERTICALES[1]) - 0.08, 0); barraX(O, 'metal', 8.1, 8.95, 0.12, 0, 0.03, C.acero, 8);
  });
}
// ---------- lo que gira ----------
export const helice = (O, r, n, paso, color) => { O.lathe('metal', 0, -0.09, 0, [[0, 0], [0.05, 0.01], [0.075, 0.06], [0.075, 0.14], [0.05, 0.22], [0, 0.26]].map(([a, b]) => [a * (r / 0.47), b * (r / 0.47)]), 12, { color }); for (let i = 0; i < n; i++) { const a0 = (i / n) * TAU, f = []; for (let k = 0; k <= 6; k++) { const u = k / 6, q = 0.12 + 0.88 * u, w = 0.62 * sin(PI * (0.16 + 0.8 * u)) ** 0.7 * (1 - 0.25 * u), t = paso * (1.1 - 0.75 * u); f.push([-1, -0.33, 0.33, 1].map((e) => { const a = a0 + e * w * 0.62 + 0.25 * u; return [r * q * cos(a), e * t * r * 0.24, r * q * sin(a)]; })); } piel(O, 'metal', f, color); } }; // eje en +y
export const lanchaVapor = (O, A) => { bote({ ...A, O }, 9.6, 2.5, { fuera: 0xe6e1d4, banda: 0x27343c, bancos: [-0.34, -0.22, 0.3] }); O.lathe('pintado', 0, 0.2, 0.55, [[0.42, 0], [0.42, 0.62], [0.2, 0.76], [0.15, 0.8], [0.145, 2.2], [0.19, 2.24], [0.13, 2.24]], 16, { color: C.negro }); O.lathe('metal', 0, 2.15, 0.55, [[0.15, 0], [0.15, 0.05]], 16, { color: C.laton }); O.box('madera', 0, 0.15, 1.55, 1, 0.5, 0.9, { color: C.madera, bevel: 0.03 }); const f = [-3.9, -3, -2.1, -1.2, -0.3].map((z, i) => [-1.15, -0.6, 0, 0.6, 1.15].map((x) => [x, 2.12 + 0.22 * (1 - (x / 1.15) ** 2) - 0.04 * (i % 2), z])); piel(O, 'lonaO', f, C.blanco, { lado: 1 }); for (const z of [-3.9, -2.1, -0.3]) for (const s of [-1, 1]) tubo(O, 'hierro', [[s * 1.05, 0.4, z], [s * 1.15, 2.12, z]], 0.024, 5, C.laton); };
