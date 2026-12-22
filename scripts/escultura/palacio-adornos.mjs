// Tallas del Palacio Consistorial: mármol modernista-ecléctico de 1900. Campos de distancia; todas miran a +Z con la espalda en z = 0.
import { capsule, ellipsoid, sphere, roundBox, smin, smax, clamp, smooth, mix, noise, mesh, simplify, shade } from './taller.mjs';
import { figure } from './figuras.mjs';
import { carveOrnament } from './ornamento.mjs';
const { sin, cos, abs, min, max, sqrt, atan2, hypot, PI, round, floor, pow } = Math;

// ---------- vocabulario ----------
const sum = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], por = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const uni = (a) => por(a, 1 / (hypot(...a) || 1)), cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const azar = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const caja = (pts, m) => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p[i] - m); hi[i] = max(hi[i], p[i] + m); } return { c: [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2), h: [0, 1, 2].map((i) => (hi[i] - lo[i]) / 2) }; };
const pieza = (f, pts, m) => ({ ...caja(pts, m), f });
const bola = (c, r, f) => ({ c, h: [r, r, r], f });
// Unión suave de muchas piezas; las que quedan lejos ni se calculan.
function unir(partes, k = 0) {
  return (p) => {
    let d = 9;
    for (let i = 0; i < partes.length; i++) {
      const q = partes[i], x = abs(p[0] - q.c[0]) - q.h[0], y = abs(p[1] - q.c[1]) - q.h[1], z = abs(p[2] - q.c[2]) - q.h[2], lim = d + k;
      if (x > lim || y > lim || z > lim) continue;
      const v = q.f(p); d = k ? smin(d, v, k) : min(d, v);
    }
    return d;
  };
}
// Lámina que sigue una línea en el plano (arriba U, frente F): hoja de acanto (nervio, lóbulos, borde vuelto) o cinta.
function lamina(base, U, F, spine, { w = 0.1, th = 0.012, lob = 0.34, nl = 4, rib = 0.012, vena = 0.0045, copa = 0.35, punta = 1 } = {}) {
  U = uni(U); F = uni(sum(F, por(U, -dot(F, U)))); const S = cruz(U, F), n = spine.length - 1, seg = [];
  for (let i = 0; i < n; i++) { const [a, b] = spine[i], [c, d] = spine[i + 1], l = hypot(c - a, d - b) || 1e-6; seg.push([a, b, (c - a) / l, (d - b) / l, l]); }
  const f = (p) => {
    const x = p[0] - base[0], y = p[1] - base[1], z = p[2] - base[2], u = x * S[0] + y * S[1] + z * S[2], a = x * U[0] + y * U[1] + z * U[2], b = x * F[0] + y * F[1] + z * F[2];
    let best = 81, h = 0, over = 0, s = 0;
    for (let i = 0; i < n; i++) {
      const [sa, sb, ta, tb, l] = seg[i], da = a - sa, db = b - sb, t = clamp(da * ta + db * tb, 0, l), ea = da - ta * t, eb = db - tb * t, q = ea * ea + eb * eb;
      if (q < best) { best = q; h = eb * ta - ea * tb; over = abs(ea * ta + eb * tb); s = (i + t / l) / n; }
    }
    const au = abs(u);
    let W = w;
    if (punta) W = w * max(0.2, pow(max(0, sin(PI * (0.17 + 0.8 * s))), 0.6)) * (1 - lob * (1 - sqrt(abs(cos(s * PI * nl + 0.5)))) * smooth(0.04, 0.14, s));
    const k = au / (W || 1e-4);
    const hh = h + copa * au * k * 0.5;
    const gr = th + rib * max(0, 1 - au / (0.17 * w)) * (1 - 0.7 * s) + (vena ? vena * cos((au / w) * 9 - s * nl * 5.5) * smooth(0.1, 0.3, au / w) : 0);
    const dh = abs(hh) - gr, du = au - W, d = dh > 0 && du > 0 ? hypot(dh, du) : max(dh, du);
    return max(d, over - th * 0.6) * 0.72;
  };
  return pieza(f, spine.map(([a, b]) => sum(base, sum(por(U, a), por(F, b)))), w * 1.1 + th + rib + 0.01);
}
// Línea que arranca hacia arriba y se enrosca hacia el frente: a0 → a1 son los ángulos (0 = arriba, π/2 = al frente).
function onda(len, a0, a1, exp = 2.2, n = 11) {
  const out = [[0, 0]]; let a = 0, b = 0;
  for (let i = 0; i < n; i++) { const t = a0 + (a1 - a0) * pow((i + 0.5) / n, exp); a += (cos(t) * len) / n; b += (sin(t) * len) / n; out.push([a, b]); }
  return out;
}
const hoja = (base, U, F, len, a0, a1, op = {}) => lamina(base, U, F, onda(len, a0, a1, op.exp), { w: len * 0.27, th: max(0.0125, len * 0.03), rib: len * 0.03, vena: len * 0.011, ...op });
const cinta = (pts, F, w = 0.04, th = 0.008) => { // cinta plana que ondea por puntos [x, y, z]
  const partes = [];
  for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], U = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); partes.push(lamina(a, U, sum(F, [0, 0, 0.001]), [[0, 0], [l * 1.06, 0]], { w: w * (i === pts.length - 2 ? 1.15 : 1), th, lob: 0, rib: 0, vena: 0, copa: -0.5, punta: 0 })); }
  return partes;
};
// Cordón torneado a lo largo de puntos, con radio que mengua de r0 a r1.
function tubo(pts, r0, r1 = r0) {
  const n = pts.length - 1;
  const f = (p) => { let d = 9; for (let i = 0; i < n; i++) d = min(d, capsule(p, pts[i], pts[i + 1], mix(r0, r1, i / n), mix(r0, r1, (i + 1) / n))); return d; };
  return pieza(f, pts, max(r0, r1) + 0.005);
}
const trozos = (pts, r0, r1 = r0, m = 5) => { const out = [], n = pts.length - 1; for (let i = 0; i < n; i += m) out.push(tubo(pts.slice(i, min(n, i + m) + 1), mix(r0, r1, i / n), mix(r0, r1, min(n, i + m) / n))); return out; };
// Voluta que se enrosca de verdad en el plano (A, B) alrededor de C, de radio R a R·fin, con botón en el ojo.
function voluta(C, A, B, R, { vueltas = 2.1, g = R * 0.17, dir = 1, a0 = 0, fin = 0.16, ojo = 1 } = {}) {
  const n = Math.ceil(vueltas * 18), pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + dir * t * vueltas * 2 * PI, r = R * pow(fin, t); pts.push(sum(C, sum(por(A, r * cos(a)), por(B, r * sin(a))))); }
  const out = trozos(pts, g, g * 0.5, 8);
  if (ojo) out.push(bola(C, g * 1.15, (p) => sphere(p, C, g * 1.05)));
  return out;
}
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
// Flor de n pétalos en copa, mirando según N.
function flor(C, N, R, n = 5, giro = 0.3) {
  N = uni(N); const A = uni(cruz(abs(N[1]) > 0.9 ? X : Y, N)), B = cruz(N, A), paso = (2 * PI) / n;
  return bola(C, R * 1.15, (p) => {
    const x = p[0] - C[0], y = p[1] - C[1], z = p[2] - C[2], u = x * A[0] + y * A[1] + z * A[2], v = x * B[0] + y * B[1] + z * B[2], h = x * N[0] + y * N[1] + z * N[2];
    const r = hypot(u, v), a = atan2(v, u) - giro, da = a - round(a / paso) * paso, q = [r * cos(da), r * sin(da), h - (0.3 * r * r) / R + 0.04 * R];
    let d = ellipsoid(q, [R * 0.58, 0, 0], [R * 0.45, R * 0.42 * min(1.2, 5 / n), R * 0.2]);
    d = smax(d, -sphere(q, [R * 0.66, 0, R * 0.34], R * 0.26), R * 0.06);
    return min(d, sphere([u, v, h], [0, 0, R * 0.12], R * 0.26) + R * 0.03 * sin(u * (38 / R)) * sin(v * (38 / R))) * 0.85;
  });
}
const fruta = (C, r, tipo = 0) => bola(C, r * 1.5, tipo === 1 ? (p) => smin(sphere(p, C, r), sphere(p, [C[0], C[1] + r * 0.85, C[2]], r * 0.55), r * 0.5) : tipo === 2 ? (p) => sphere(p, C, r) + r * 0.22 * sin((p[0] - C[0]) * (9 / r)) * sin((p[1] - C[1]) * (9 / r)) * sin((p[2] - C[2]) * (9 / r) + 1) : (p) => smax(sphere(p, C, r), -sphere(p, [C[0], C[1], C[2] + r * 1.12], r * 0.3), r * 0.15));
// Festón: núcleo de follaje, frutas, hojas y flores a lo largo de una curva. grueso(t) da el radio.
function feston(curva, grueso, { n = 26, semilla = 7, hojas = 1, flores = 3 } = {}) {
  const r = azar(semilla), out = [], eje = []; for (let i = 0; i <= 14; i++) eje.push(curva(i / 14));
  for (let i = 0; i < 14; i++) out.push(tubo([eje[i], eje[i + 1]], grueso(i / 14) * 0.72, grueso((i + 1) / 14) * 0.72));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, c = curva(t), g = grueso(t), t2 = curva(min(1, t + 0.02)), t1 = curva(max(0, t - 0.02)), T = uni([t2[0] - t1[0], t2[1] - t1[1], t2[2] - t1[2]]), L = uni(cruz(Z, T));
    const a = (((i * 0.618) % 1) - 0.5) * 2.6, q = sum(c, sum(por(L, sin(a) * g * 0.72), [0, 0, cos(a) * g * 0.62]));
    if (flores && i % flores === 1) out.push(flor(sum(q, [0, 0, g * 0.2]), [sin(a) * L[0], sin(a) * L[1], 1], g * 0.82, 5, i));
    else out.push(fruta(q, g * (0.45 + 0.17 * r()), floor(r() * 2.4)));
    if (hojas && i % 2 === 0) { const s = i % 4 ? 1 : -1, dir = uni(sum(por(L, s), por(T, (t < 0.5 ? -1 : 1) * 0.8))); out.push(hoja(sum(c, por(dir, g * 0.3)), dir, Z, g * 1.55, 0.15, -0.5, { w: g * 0.5, lob: 0.42, nl: 3, th: g * 0.1, rib: g * 0.1, vena: 0 })); }
  }
  return out;
}
const perlas = (pts, r) => pts.map((c) => bola(c, r, (p) => sphere(p, c, r)));
const linea = (a, b, n) => Array.from({ length: n }, (_, i) => [0, 1, 2].map((k) => mix(a[k], b[k], n > 1 ? i / (n - 1) : 0)));
const solido = (c, h, f) => ({ c, h, f });
const losa = (c, h, r = 0.012) => ({ c, h, f: (p) => roundBox(p, c, h, r) });
// Distancia a un polígono en el plano (para extruir perfiles)
const poli = (P) => (x, y) => {
  let d = 1e9, s = 1;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[i], [bx, by] = P[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-9)), dx = wx - ex * t, dy = wy - ey * t;
    d = min(d, dx * dx + dy * dy);
    const c1 = y >= ay, c2 = y < by, c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * sqrt(d);
};
const extruye = (d2, z, z0, z1, r = 0.01) => { const dz = abs(z - (z0 + z1) / 2) - (z1 - z0) / 2 + r, a = d2 + r; return hypot(max(a, 0), max(dz, 0)) + min(max(a, dz), 0) - r; };

// ---------- clave de arco ----------
function clave() {
  const cuerpo = poli([[-0.15, 0.02], [0.15, 0.02], [0.23, 0.66], [-0.23, 0.66]]), partes = [];
  partes.push(solido([0, 0.34, 0.05], [0.24, 0.33, 0.09], (p) => { let d = extruye(cuerpo(p[0], p[1]), p[2], -0.03, 0.11, 0.015); return smax(d, -max(cuerpo(p[0], p[1]) + 0.045, 0.085 - p[2]), 0.008); }));
  partes.push(losa([0, 0.715, 0.09], [0.275, 0.035, 0.12], 0.012), losa([0, 0.668, 0.075], [0.25, 0.018, 0.1], 0.008));
  // rollo de arriba con sus dos ojos
  partes.push(solido([0, 0.6, 0.14], [0.25, 0.08, 0.08], (p) => max(hypot(p[1] - 0.6, p[2] - 0.14) - 0.066 + 0.008 * smooth(0.5, 0.9, abs(sin(p[0] * 48))), abs(p[0]) - 0.215)));
  for (const s of [-1, 1]) partes.push(...voluta([s * 0.222, 0.6, 0.14], Z, Y, 0.078, { g: 0.017, vueltas: 1.8, a0: PI / 2, dir: -1 }));
  // acanto grande que baja del rollo y vuelve la punta
  partes.push(hoja([0, 0.62, 0.128], [0, -1, 0], Z, 0.65, -0.02, 2.5, { w: 0.19, th: 0.017, rib: 0.022, nl: 4, lob: 0.45, exp: 3.6, copa: 0.55 }));
  partes.push(...perlas(linea([0, 0.6, 0.212], [0, 0.3, 0.19], 6), 0.017));
  for (const s of [-1, 1]) { partes.push(hoja([s * 0.09, 0.56, 0.11], [s * 0.45, -1, 0], Z, 0.3, 0.05, 1.9, { w: 0.08, th: 0.012 })); partes.push(...voluta([s * 0.125, 0.085, 0.12], [s, 0, 0], Y, 0.062, { g: 0.017, vueltas: 1.6, a0: PI / 2, dir: 1 })); }
  partes.push(flor([0, 0.695, 0.215], Z, 0.05, 6));
  return unir(partes, 0.006);
}
// ---------- cartela con guirnaldas ----------
function cartela() {
  const partes = [], cy = 0.42;
  partes.push(solido([0, cy, 0.11], [0.22, 0.27, 0.15], (p) => { const x = p[0], y = p[1] - cy; let d = ellipsoid([x, y, p[2]], [0, 0, 0.05], [0.17, 0.215, 0.18]); d = smax(d, -0.03 - p[2], 0.01);
    const e = (hypot(x / 0.15, y / 0.19) - 1) * 0.16; return min(d, hypot(e, p[2] - 0.15) - 0.026); }));
  partes.push(solido([0, cy, 0.04], [0.27, 0.31, 0.08], (p) => { const x = p[0], y = p[1] - cy, a = atan2(x, y), r = hypot(x / 0.21, y / 0.255); return max((r - 1 - 0.1 * cos(a * 6)) * 0.2, abs(p[2] - 0.035) - 0.055) * 0.8; }));
  for (const s of [-1, 1]) {
    partes.push(...voluta([s * 0.19, cy + 0.19, 0.16], [s, 0, 0], Y, 0.1, { g: 0.024, vueltas: 1.8, a0: PI * 0.75, dir: -1 }));
    partes.push(...voluta([s * 0.17, cy - 0.2, 0.16], [s, 0, 0], Y, 0.085, { g: 0.021, vueltas: 1.7, a0: -PI * 0.75, dir: 1 }));
    partes.push(...trozos([[s * 0.24, cy + 0.14, 0.16], [s * 0.215, cy, 0.17], [s * 0.235, cy - 0.15, 0.16]], 0.022));
    // festón del costado y su lazo
    partes.push(...feston((t) => [s * mix(0.23, 0.66, t), cy + 0.09 - 0.25 * sin(PI * t) + 0.07 * t, 0.07 + 0.045 * sin(PI * t)], (t) => 0.04 + 0.062 * sin(PI * clamp(t * 0.9 + 0.05)), { n: 10, semilla: s > 0 ? 11 : 23, flores: 4 }));
    const k = [s * 0.68, cy + 0.17, 0.08];
    partes.push(flor(sum(k, [0, 0, 0.04]), Z, 0.072, 6), ...voluta(sum(k, [-s * 0.01, 0.07, 0]), [s, 0, 0], Y, 0.048, { g: 0.016, vueltas: 1.2, a0: -PI / 2 }));
    partes.push(...cinta([k, [s * 0.715, cy - 0.04, 0.07], [s * 0.66, cy - 0.17, 0.035], [s * 0.715, cy - 0.32, 0.055]], Z, 0.032));
  }
  // venera de coronación y máscara de hojas al pie
  for (let i = -3; i <= 3; i++) { const a = i * 0.36; partes.push(tubo([[0, cy + 0.215, 0.2], [sin(a) * 0.135, cy + 0.215 + cos(a) * 0.1, 0.15]], 0.014, 0.027)); }
  partes.push(bola([0, cy + 0.22, 0.2], 0.05, (p) => sphere(p, [0, cy + 0.22, 0.2], 0.045)));
  partes.push(hoja([0, cy - 0.2, 0.15], [0, -1, 0], Z, 0.23, -0.1, 2.0, { w: 0.095 }));
  for (const s of [-1, 1]) partes.push(hoja([s * 0.04, cy - 0.21, 0.12], [s, -0.55, 0], Z, 0.22, 0.1, 1.2, { w: 0.06 }));
  return unir(partes, 0.008);
}
// ---------- capitel plano de pilastra ----------
function capitelp() {
  const partes = [];
  partes.push(solido([0, 0.36, 0.02], [0.45, 0.35, 0.06], (p) => { const y = p[1], w = 0.37 + 0.09 * smooth(0.35, 0.72, y); return extruye(max(abs(p[0]) - w, 0.03 - y, y - 0.71), p[2], -0.035, 0.05 + 0.03 * smooth(0.45, 0.7, y), 0.008); }));
  partes.push(losa([0, 0.022, 0.045], [0.43, 0.022, 0.08], 0.018), losa([0, 0.058, 0.035], [0.4, 0.01, 0.055], 0.006));
  // ábaco de frente cóncavo
  partes.push(solido([0, 0.745, 0.12], [0.5, 0.056, 0.18], (p) => { const x = p[0], y = p[1], sal = 0.19 + 0.1 * pow(clamp(abs(x) / 0.5), 2) + (y > 0.745 ? 0.015 : -0.012); return max(abs(x) - 0.485 - (y > 0.745 ? 0.015 : 0), (p[2] - sal) * 0.9, -p[2] - 0.035, abs(y - 0.745) - 0.052 + 0.006 * smooth(0.6, 1, 1 - abs(y - 0.738) * 140)); }));
  // dos hileras de acanto
  for (const x of [-0.29, 0, 0.29]) partes.push(hoja([x, 0.055, 0.07], Y, Z, 0.36, -0.04, 2.45, { w: 0.138, th: 0.015, nl: 4, lob: 0.45, exp: 3.2, copa: 0.3 }));
  for (const x of [-0.145, 0.145]) partes.push(hoja([x, 0.07, 0.035], Y, Z, 0.55, -0.03, 2.2, { w: 0.125, th: 0.014, nl: 5, exp: 3.6, copa: 0.3 }));
  for (const s of [-1, 1]) {
    partes.push(hoja([s * 0.33, 0.07, 0.04], [s * 0.2, 1, 0], Z, 0.5, -0.03, 2.0, { w: 0.09, exp: 3 }));
    partes.push(...voluta([s * 0.385, 0.6, 0.175], [s, 0, 0.15], Y, 0.105, { g: 0.025, vueltas: 1.9, a0: PI * 0.62, dir: -1 }));
    partes.push(...trozos([[s * 0.12, 0.3, 0.06], [s * 0.19, 0.55, 0.09], [s * 0.27, 0.665, 0.15], [s * 0.36, 0.705, 0.175]], 0.02, 0.028));
    partes.push(...voluta([s * 0.085, 0.61, 0.13], [-s, 0, 0], Y, 0.066, { g: 0.018, vueltas: 1.6, a0: PI * 0.65, dir: -1 }));
    partes.push(...trozos([[s * 0.2, 0.35, 0.06], [s * 0.165, 0.56, 0.09], [s * 0.09, 0.676, 0.13]], 0.014, 0.02));
  }
  partes.push(flor([0, 0.735, 0.225], [0, -0.1, 1], 0.075, 6), tubo([[0, 0.42, 0.07], [0, 0.7, 0.19]], 0.016, 0.012));
  return unir(partes, 0.006);
}
// ---------- remate en venera con volutas ----------
function concha() {
  const partes = [], cy = 0.46;
  // abanico gallonado, cóncavo, de bordes lobulados
  partes.push(solido([0, 0.93, 0.11], [0.86, 0.69, 0.18], (p) => {
    const x = p[0], y = p[1] - cy, r = hypot(x, y), a = atan2(x, y), n = a / 0.27, lob = abs(sin((n + 0.5) * PI)), R = 1.0 + 0.085 * lob - 0.2 * smooth(0.6, 1.7, abs(a));
    const t = clamp(r / R), z = 0.04 + 0.2 * pow(t, 1.8) + 0.075 * sqrt(lob) * smooth(0.14, 0.5, t) - 0.04 * smooth(0.93, 0.86, t) * smooth(0.8, 0.86, t);
    let d = max(abs(p[2] - z) - 0.033, r - R, (abs(a) - 1.75) * r, -p[2]) * 0.6;
    return min(d, max(p[2] - z, -p[2], r - R + 0.04, abs(a) - 1.75) * 0.6);
  }));
  for (let i = -5; i <= 5; i++) { const a = i * 0.27, R = 1.04 - 0.2 * smooth(0.6, 1.7, abs(a)); partes.push(bola([sin(a) * R, cy + cos(a) * R, 0.26], 0.05, (p) => sphere(p, [sin(a) * R, cy + cos(a) * R, 0.26], 0.042))); }
  for (const s of [-1, 1]) {
    partes.push(...voluta([s * 0.78, 0.38, 0.33], [s, 0, 0], Y, 0.3, { g: 0.07, vueltas: 2.0, a0: PI * 0.62, dir: -1 }));
    partes.push(solido([s * 0.78, 0.38, 0.14], [0.29, 0.29, 0.15], (p) => max(hypot(p[0] - s * 0.78, p[1] - 0.38) - 0.27, abs(p[2] - 0.13) - 0.14)));
    partes.push(...trozos([[s * 0.68, 0.66, 0.32], [s * 0.5, 0.5, 0.31], [s * 0.34, 0.27, 0.32], [s * 0.14, 0.2, 0.33]], 0.065, 0.048));
    partes.push(hoja([s * 0.44, 0.2, 0.27], [s * 0.45, 1, 0], Z, 0.34, 0, 1.8, { w: 0.11, exp: 2.6 }));
    partes.push(hoja([s * 0.3, 0.15, 0.3], [s, -0.06, 0], Z, 0.46, 0.1, 1.4, { w: 0.09, exp: 3 }));
    partes.push(...voluta([s * 0.17, 0.33, 0.35], [-s, 0, 0], Y, 0.1, { g: 0.033, vueltas: 1.5, a0: PI, dir: -1 }));
  }
  partes.push(losa([0, 0.055, 0.14], [1.08, 0.055, 0.14], 0.02), losa([0, 0.125, 0.11], [0.98, 0.025, 0.11], 0.012));
  partes.push(flor([0, 0.4, 0.38], Z, 0.17, 8), bola([0, 0.4, 0.36], 0.1, (p) => sphere(p, [0, 0.4, 0.34], 0.085)));
  for (const s of [-1, 0, 1]) partes.push(hoja([s * 0.07, 0.5, 0.28], [s * 0.6, 1, 0], Z, s ? 0.28 : 0.38, 0.05, 1.6, { w: s ? 0.075 : 0.1 }));
  partes.push(hoja([0, 0.35, 0.3], [0, -1, 0], Z, 0.3, 0, 1.6, { w: 0.13 }));
  return unir(partes, 0.014);
}
// ---------- venera de nicho ----------
function venera() {
  const partes = [], n = 11, paso = PI / n, cy = 0.07;
  partes.push(solido([0, 0.38, 0.09], [0.76, 0.38, 0.14], (p) => {
    const x = p[0], y = p[1] - cy, r = hypot(x, y), a = atan2(x, y), f = ((((a + PI / 2) / paso) % 1) + 1) % 1, lomo = pow(max(0, sin(PI * f)), 0.85);
    // gallones redondos que nacen en la charnela y crecen hacia el borde
    const R = 0.625 + 0.05 * lomo, t = clamp(r / 0.66), z = 0.02 + 0.055 * t + 0.105 * lomo * smooth(0.08, 0.7, t);
    return max((p[2] - z) * 0.5, -0.03 - p[2], r - R, -p[1]);
  }));
  partes.push(solido([0, 0.4, 0.07], [0.76, 0.4, 0.11], (p) => { const r = hypot(p[0], p[1]); return max(min(hypot(r - 0.712, p[2] - 0.12) - 0.04, hypot(r - 0.675, p[2] - 0.07) - 0.018, max(abs(r - 0.712) - 0.032, abs(p[2] - 0.05) - 0.075)), -p[1]); }));
  partes.push(losa([0, 0.028, 0.09], [0.75, 0.028, 0.11], 0.012), bola([0, 0.1, 0.12], 0.14, (p) => ellipsoid(p, [0, 0.08, 0.08], [0.13, 0.11, 0.1])));
  for (const s of [-1, 1]) partes.push(...voluta([s * 0.19, 0.125, 0.15], [s, 0, 0], Y, 0.095, { g: 0.028, vueltas: 1.6, a0: PI, dir: -1 }), hoja([s * 0.27, 0.07, 0.15], [s, 0.04, 0], Z, 0.36, 0.1, 1.2, { w: 0.07 }));
  return unir(partes, 0.008);
}
// ---------- marco de óculo ----------
const anillo = (R, g, z) => (p) => hypot(hypot(p[0], p[1]) - R, p[2] - z) - g;
function ojo() {
  const partes = [];
  partes.push(solido([0, 0, 0.06], [0.95, 0.95, 0.2], (p) => { const r = hypot(p[0], p[1]); let d = extruye(abs(r - 0.755) - 0.135, p[2], -0.03, 0.11, 0.012); d = min(d, anillo(0.667, 0.046, 0.15)(p), anillo(0.85, 0.06, 0.13)(p), anillo(0.765, 0.018, 0.11)(p)); return max(d, 0.62 - r); }));
  for (let i = 0; i < 44; i++) { const a = (i * 2 * PI) / 44, c = [sin(a) * 0.765, cos(a) * 0.765, 0.13]; partes.push(bola(c, 0.028, (p) => sphere(p, c, 0.024))); }
  // laurel que sube por los lados y guirnalda colgante al pie
  for (const s of [-1, 1]) {
    partes.push(...feston((t) => { const a = s * mix(0.35, 1.9, t); return [sin(a) * 0.965, cos(a) * 0.965, 0.13]; }, (t) => 0.06 + 0.075 * t, { n: 20, semilla: s > 0 ? 3 : 9, flores: 4 }));
    partes.push(...voluta([s * 0.93, -0.42, 0.14], [s, 0, 0], Y, 0.15, { g: 0.038, vueltas: 1.8, a0: PI / 2, dir: -1 }));
    partes.push(...trozos([[s * 0.95, -0.27, 0.13], [s * 0.76, -0.62, 0.12], [s * 0.46, -0.85, 0.11], [s * 0.2, -0.93, 0.13]], 0.045, 0.03));
    partes.push(hoja([s * 0.72, -0.68, 0.13], [s * 0.85, -0.5, 0], Z, 0.42, 0.1, 1.4, { w: 0.12 }));
    partes.push(...cinta([[s * 0.2, 0.96, 0.13], [s * 0.45, 1.07, 0.15], [s * 0.6, 0.98, 0.11], [s * 0.8, 1.02, 0.1]], Z, 0.05, 0.012));
    partes.push(...cinta([[s * 0.06, -0.93, 0.18], [s * 0.2, -1.07, 0.15], [s * 0.13, -1.19, 0.12]], Z, 0.045, 0.012));
    partes.push(...voluta([s * 0.19, 0.93, 0.18], [s, 0, 0], Y, 0.13, { g: 0.034, vueltas: 1.7, a0: PI * 0.8, dir: -1 }));
    partes.push(hoja([s * 0.04, -0.89, 0.17], [s, 0.25, 0], Z, 0.34, 0.1, 1.6, { w: 0.095 }));
  }
  for (let i = -3; i <= 3; i++) { const a = i * 0.32; partes.push(tubo([[0, 0.9, 0.22], [sin(a) * 0.19, 0.9 + cos(a) * 0.23, 0.15]], 0.022, 0.042)); }
  partes.push(flor([0, 0.89, 0.27], Z, 0.12, 6), flor([0, -0.92, 0.2], Z, 0.125, 7), hoja([0, -0.98, 0.17], [0, -1, 0], Z, 0.24, 0, 1.7, { w: 0.095 }));
  const f = unir(partes, 0.01);
  return (p) => max(f(p), 0.62 - hypot(p[0], p[1]));
}
// ---------- corona mural ----------
function coronaMural(R, H, cx, cy, cz, torres = 8) {
  const paso = (2 * PI) / torres;
  return solido([cx, cy + H / 2, cz], [R * 1.12, H / 2 + 0.01, R * 1.12], (p) => {
    const x = p[0] - cx, y = (p[1] - cy) / H, z = p[2] - cz, r = hypot(x, z), a = atan2(x, z), da = a - round(a / paso) * paso, t = r * sin(da), q = r * cos(da);
    const ra = R * (0.8 + 0.1 * clamp(y));
    let muro = max(abs(r - ra) - R * 0.075, -p[1] + cy, p[1] - cy - H * 0.64);
    muro = max(muro, -max(abs((y * H) % (H * 0.13) - H * 0.065) - H * 0.008, ra + R * 0.04 - r, H * 0.18 - y * H, y * H - H * 0.56));
    const aro = hypot(r - R * 0.84, p[1] - cy - H * 0.09) - H * 0.075;
    const corn = hypot(r - R * 0.9, p[1] - cy - H * 0.64) - H * 0.042;
    let torre = max(abs(t) - R * 0.2, abs(q - R * 0.9) - R * 0.12, cy + H * 0.1 - p[1], p[1] - cy - H * 0.92);
    torre = min(torre, max(abs(t) - R * 0.235, abs(q - R * 0.9) - R * 0.15, abs(p[1] - cy - H * 0.86) - H * 0.04));
    torre = min(torre, max(abs(abs(t) - R * 0.15) - R * 0.062, abs(q - R * 0.9) - R * 0.14, abs(p[1] - cy - H * 0.95) - H * 0.07), max(abs(t) - R * 0.045, abs(q - R * 0.9) - R * 0.14, abs(p[1] - cy - H * 0.95) - H * 0.07));
    const vano = max(abs(t) - R * 0.066, p[1] - cy - H * 0.54 + abs(t) * 0.9, cy + H * 0.27 - p[1], R * 0.93 - q);
    let d = smax(min(muro, torre), -vano, 0.003);
    const da2 = a - (floor(a / paso) + 0.5) * paso, merlon = max(abs(abs(r * sin(da2)) - R * 0.085) - R * 0.05, abs(r - ra) - R * 0.07, abs(p[1] - cy - H * 0.72) - H * 0.09);
    return min(d, aro, corn, merlon) * 0.9;
  });
}
const corona = () => unir([coronaMural(0.37, 0.5, 0, 0, 0.4)], 0);
// ---------- escudo de la ciudad (interpretación) ----------
function escudo() {
  const partes = [], campo = poli([[-0.56, 1.78], [0.56, 1.78], [0.57, 1.05], [0.52, 0.76], [0.37, 0.56], [0.18, 0.47], [0, 0.4], [-0.18, 0.47], [-0.37, 0.56], [-0.52, 0.76], [-0.57, 1.05]]);
  partes.push(solido([0, 1.09, 0.08], [0.66, 0.77, 0.14], (p) => {
    const x = p[0], y = p[1], d2 = campo(x, y);
    let d = extruye(d2 - 0.06, p[2], -0.03, 0.13, 0.015);
    d = smax(d, -extruye(d2 + 0.035, p[2], 0.085, 0.4, 0.008), 0.008); // campo rehundido
    d = min(d, hypot(d2 - 0.008, p[2] - 0.14) - 0.036, hypot(d2 + 0.045, p[2] - 0.105) - 0.014);
    return d;
  }));
  // mar: tres olas rizadas
  partes.push(solido([0, 0.66, 0.11], [0.54, 0.22, 0.09], (p) => { const x = p[0], y = p[1], o = y - 0.035 * sin(x * 17 + floor((y - 0.47) / 0.11) * 2.2); const g = abs((((o - 0.47) / 0.11) % 1 + 1) % 1 - 0.5) * 2; return max((p[2] - 0.085 - 0.055 * (1 - g * g)) * 0.7, 0.05 - p[2], campo(x, y) + 0.035, o - 0.8); }));
  // peña
  partes.push(solido([0, 0.9, 0.12], [0.38, 0.22, 0.1], (p) => { const d2 = poli([[-0.36, 0.74], [-0.27, 0.9], [-0.19, 0.93], [-0.17, 1.05], [0.17, 1.05], [0.21, 0.94], [0.3, 0.91], [0.38, 0.74]])(p[0], p[1]); return max(extruye(d2 + 0.02 * noise(p[0] * 17, p[1] * 17, 3) - 0.01, p[2], 0.05, 0.145 + 0.05 * noise(p[0] * 11, p[1] * 13, 7), 0.02)) * 0.8; }));
  // castillo: dos cubos, muro con puerta y torre del homenaje
  partes.push(solido([0, 1.33, 0.12], [0.34, 0.36, 0.09], (p) => {
    const x = abs(p[0]), y = p[1], z = p[2];
    const alm = (cx, medio, y0) => max(abs(x - cx) - medio, abs(y - y0 - 0.028) - 0.03, -(abs((((x - cx) / (medio * 0.8)) % 1 + 1) % 1 - 0.5) - 0.2) * medio * 0.8, abs(z - 0.11) - 0.06);
    let d = extruye(max(x - 0.25, abs(y - 1.13) - 0.11), z, 0.05, 0.14, 0.008);
    d = min(d, extruye(max(abs(x - 0.225) - 0.072, abs(y - 1.21) - 0.19), z, 0.05, 0.175, 0.012), extruye(max(x - 0.098, abs(y - 1.34) - 0.2), z, 0.05, 0.19, 0.012));
    d = min(d, alm(0.225, 0.09, 1.4), alm(0, 0.125, 1.54), alm(0.135, 0.035, 1.24));
    d = min(d, max(abs(y - 1.4) - 0.014, x - 0.31, abs(z - 0.11) - 0.075), max(abs(y - 1.535) - 0.014, x - 0.125, abs(z - 0.11) - 0.09));
    d = smax(d, -max(x - 0.047, y - 1.15 - sqrt(max(0, 0.047 * 0.047 - x * x)), 1.02 - y, 0.1 - z), 0.004);
    d = smax(d, -max(x - 0.02, abs(y - 1.42) - 0.045, 0.14 - z), 0.004); d = smax(d, -max(abs(x - 0.225) - 0.017, abs(y - 1.27) - 0.042, 0.13 - z), 0.004);
    return d;
  }));
  // corona mural
  partes.push(coronaMural(0.42, 0.56, 0, 1.91, -0.06));
  partes.push(losa([0, 1.89, 0.09], [0.47, 0.035, 0.12], 0.012));
  // cartela de rollos
  for (const s of [-1, 1]) {
    partes.push(...voluta([s * 0.66, 1.76, 0.12], [s, 0, 0], Y, 0.16, { g: 0.042, vueltas: 1.8, a0: PI, dir: -1 }));
    partes.push(...voluta([s * 0.57, 0.6, 0.12], [s, 0, 0], Y, 0.13, { g: 0.036, vueltas: 1.6, a0: PI * 0.7, dir: 1 }));
    // palma: tallo curvo con folíolos en espiga
    const eje = (t) => [s * (0.14 + 0.68 * sin(t * PI * 0.62)), 0.22 + 1.72 * t, 0.1 + 0.04 * sin(PI * t)];
    partes.push(...trozos(Array.from({ length: 13 }, (_, i) => eje(i / 12)), 0.034, 0.012, 3));
    for (let i = 1; i < 15; i++) { const t = i / 15, a = eje(t), b = eje(t + 0.04), T = uni([b[0] - a[0], b[1] - a[1], 0]); for (const l of [-1, 1]) { const L = [-T[1] * l, T[0] * l, 0]; if (s * l > 0 && t > 0.25 && t < 0.62) continue; partes.push(hoja(a, uni(sum(por(T, 0.9), por(L, 0.75))), Z, (s * l > 0 ? 0.2 : 0.3) * (1 - 0.3 * t), 0.2, -0.35, { w: 0.033, lob: 0, th: 0.012, rib: 0.012, vena: 0 })); } }
    partes.push(...cinta([[0, 0.28, 0.17], [s * 0.3, 0.17, 0.14], [s * 0.55, 0.27, 0.12], [s * 0.72, 0.1, 0.11], [s * 0.9, 0.15, 0.1]], Z, 0.065, 0.014));
    partes.push(hoja([s * 0.08, 0.4, 0.13], [s, -0.45, 0], Z, 0.4, 0.1, 1.5, { w: 0.1 }));
  }
  partes.push(flor([0, 0.28, 0.21], Z, 0.12, 6), hoja([0, 0.3, 0.14], [0, -1, 0], Z, 0.27, -0.1, 1.2, { w: 0.095 }));
  return unir(partes, 0.008);
}
// ---------- gran ménsula ----------
function consola() {
  const frente = (t) => 0.2 + 0.56 * pow(t, 1.8) + 0.07 * sin(t * PI * 2);
  const perf = [[-0.04, 0.03]]; for (let i = 0; i <= 20; i++) perf.push([frente(i / 20), 0.03 + 0.85 * (i / 20)]); perf.push([-0.04, 0.88]);
  const cara = poli(perf), partes = [];
  partes.push(solido([0, 0.46, 0.4], [0.22, 0.44, 0.46], (p) => { const d2 = cara(p[2], p[1]); let d = max(extruye(d2, abs(p[0]), -0.3, 0.2, 0.015)); d = smax(d, -max(d2 + 0.055, 0.17 - abs(p[0])), 0.012); return d; }));
  partes.push(losa([0, 0.965, 0.48], [0.3, 0.035, 0.52], 0.014), losa([0, 0.905, 0.45], [0.27, 0.03, 0.47], 0.012));
  // rollo grande arriba y pequeño abajo, con ojo a cada lado
  const rollo = (z, y, r) => solido([0, y, z], [0.23, r, r], (p) => max(hypot(p[2] - z, p[1] - y) - r, abs(p[0]) - 0.19));
  partes.push(rollo(0.74, 0.72, 0.13), rollo(0.16, 0.14, 0.09));
  for (const s of [-1, 1]) {
    partes.push(...voluta([s * 0.215, 0.72, 0.74], Z, Y, 0.165, { g: 0.038, vueltas: 1.9, a0: PI / 2, dir: -1 }));
    partes.push(...voluta([s * 0.215, 0.145, 0.165], Z, Y, 0.12, { g: 0.03, vueltas: 1.7, a0: -PI / 2, dir: -1 }));
    const borde = []; for (let i = 0; i <= 14; i++) { const t = 0.16 + (i / 14) * 0.62; borde.push([s * 0.195, 0.03 + 0.85 * t, frente(t) - 0.04]); }
    partes.push(...trozos(borde, 0.028));
    partes.push(hoja([s * 0.21, 0.18, 0.15], [0, 0.85, 0.45], [s, 0, 0], 0.4, 0, 0.5, { w: 0.085, th: 0.012 }));
  }
  // acanto que baja desde el rollo pegado a la ese y vuelve la punta
  const sp = []; for (let i = 0; i <= 9; i++) { const t = 0.74 - (i / 9) * 0.5; sp.push([0.03 + 0.85 * t, frente(t) + 0.022]); }
  sp.push([0.2, 0.35], [0.195, 0.405], [0.235, 0.43]);
  partes.push(lamina([0, 0, 0], Y, Z, sp, { w: 0.215, th: 0.018, lob: 0.5, nl: 5, rib: 0.026, vena: 0.009, copa: 0.55 }));
  partes.push(flor([0, 0.72, 0.9], [0, -0.1, 1], 0.085, 6));
  partes.push(...perlas(linea([-0.25, 0.905, 0.93], [0.25, 0.905, 0.93], 9), 0.028));
  return unir(partes, 0.01);
}
// ---------- costado en voluta de escalinata ----------
function volutaEscalera() {
  const C = [1.76, 0.44], sobre = [[0, 1.22], [0.22, 1.21], [0.42, 1.08], [0.62, 0.86], [0.88, 0.72], [1.18, 0.74], [1.46, 0.82], [1.76, 0.86], [1.98, 0.79], [2.12, 0.62], [2.18, 0.44], [2.1, 0.22], [1.9, 0.1]];
  const cara = poli([[0, 0.09], ...sobre, [0, 0.09]].slice(0, -1)), partes = [];
  partes.push(solido([0, 0.66, 1.09], [0.21, 0.6, 1.11], (p) => { const d2 = cara(p[2], p[1]); let d = extruye(d2, abs(p[0]), -0.3, 0.19, 0.02); return smax(d, -max(d2 + 0.11, 0.155 - abs(p[0]), 0.035 - hypot(p[2] - C[0], p[1] - C[1]) + 0.33), 0.015); }));
  partes.push(losa([0, 0.055, 1.1], [0.25, 0.055, 1.1], 0.018));
  partes.push(...trozos(sobre.map(([z, y]) => [0, y, z]), 0.075, 0.075, 3));
  for (const s of [-1, 1]) partes.push(...trozos(sobre.map(([z, y]) => [s * 0.19, y - 0.005, z]), 0.05, 0.05, 3));
  for (const s of [-1, 1]) {
    partes.push(...voluta([s * 0.19, C[1], C[0]], Z, Y, 0.37, { g: 0.062, vueltas: 2.3, a0: PI / 2, dir: -1, fin: 0.12 }));
    partes.push(...voluta([s * 0.19, 0.95, 0.24], Z, Y, 0.21, { g: 0.042, vueltas: 1.9, a0: PI / 2, dir: 1 }));
    partes.push(hoja([s * 0.175, 0.72, 0.36], [0, -0.35, 1], [s, 0, 0], 0.66, 0, -0.5, { w: 0.15, th: 0.015, lob: 0.45, nl: 5 }));
    partes.push(hoja([s * 0.175, 0.69, 0.34], [0, -1, 0.25], [s, 0, 0], 0.48, 0, 0.7, { w: 0.12, th: 0.014, lob: 0.45 }));
    partes.push(flor([s * 0.2, 0.7, 0.36], [s, 0, 0], 0.11, 6));
  }
  partes.push(flor([0, 0.46, 2.17], Z, 0.11, 6), hoja([0, 1.24, 0.16], [0, -0.3, 1], Y, 0.5, -0.1, 0.5, { w: 0.17, th: 0.026 }));
  return unir(partes, 0.014);
}
// ---------- ramo de acanto colgante ----------
function hojas() {
  const partes = [];
  partes.push(hoja([0, -0.12, 0.06], [0, -1, 0], Z, 0.95, -0.02, 2.5, { w: 0.22, th: 0.022, nl: 5, lob: 0.45, exp: 3.8 }));
  for (const s of [-1, 1]) {
    partes.push(hoja([s * 0.04, -0.14, 0.035], [s * 0.62, -0.78, 0], Z, 0.82, -0.02, 2.2, { w: 0.165, nl: 5, lob: 0.45, exp: 3.6, th: 0.017 }));
    partes.push(hoja([s * 0.08, -0.1, 0.02], [s, -0.12, 0], Z, 0.55, 0, 1.6, { w: 0.11, exp: 3 }));
    partes.push(...voluta([s * 0.25, -0.13, 0.11], [s, 0, 0], Y, 0.095, { g: 0.028, vueltas: 1.6, a0: PI, dir: -1 }));
    partes.push(...trozos([[s * 0.04, -0.07, 0.11], [s * 0.17, -0.03, 0.12], [s * 0.34, -0.11, 0.11]], 0.03, 0.026));
    for (let i = 0; i < 6; i++) { const c = [s * (0.15 + 0.035 * (i % 3)), -0.34 - 0.045 * i, 0.09 - 0.008 * i]; partes.push(fruta(c, 0.04 - 0.002 * i)); }
    partes.push(...cinta([[s * 0.1, -0.08, 0.09], [s * 0.45, -0.3, 0.06], [s * 0.4, -0.48, 0.05], [s * 0.52, -0.66, 0.04]], Z, 0.032, 0.01));
  }
  partes.push(flor([0, -0.13, 0.17], Z, 0.13, 7), losa([0, -0.035, 0.05], [0.22, 0.035, 0.07], 0.02));
  partes.push(...perlas(linea([0, -0.26, 0.15], [0, -0.55, 0.13], 5), 0.028));
  return unir(partes, 0.009);
}
// ---------- marco del reloj ----------
function marcoreloj() {
  const partes = [];
  partes.push(solido([0, 0, 0.09], [1.0, 1.0, 0.2], (p) => { const r = hypot(p[0], p[1]); let d = extruye(abs(r - 0.855) - 0.135, p[2], 0, 0.16, 0.014); d = min(d, anillo(0.795, 0.045, 0.19)(p), anillo(0.975, 0.058, 0.17)(p)); return d; }));
  for (let i = 0; i < 48; i++) { const a = (i * 2 * PI) / 48, c = [sin(a) * 0.885, cos(a) * 0.885, 0.17]; partes.push(bola(c, 0.028, (p) => sphere(p, c, 0.025))); }
  // frontón curvo partido y venera de remate
  for (let i = -4; i <= 4; i++) { const a = i * 0.29; partes.push(tubo([[0, 0.98, 0.2], [sin(a) * 0.22, 0.98 + cos(a) * 0.185, 0.14]], 0.022, 0.043)); }
  partes.push(bola([0, 1.0, 0.22], 0.1, (p) => sphere(p, [0, 0.99, 0.2], 0.085)), losa([0, 0.955, 0.11], [0.3, 0.035, 0.11], 0.015));
  for (const s of [-1, 1]) {
    partes.push(...trozos([[s * 0.29, 1.1, 0.18], [s * 0.52, 1.03, 0.18], [s * 0.72, 0.87, 0.18], [s * 0.92, 0.66, 0.18], [s * 1.02, 0.46, 0.18]], 0.062, 0.05, 2));
    partes.push(...voluta([s * 0.335, 0.99, 0.19], [-s, 0, 0], Y, 0.12, { g: 0.04, vueltas: 1.7, a0: PI * 0.7, dir: -1 }));
    partes.push(...voluta([s * 1.06, 0.33, 0.18], [s, 0, 0], Y, 0.14, { g: 0.042, vueltas: 1.7, a0: PI / 2, dir: -1 }));
    partes.push(...voluta([s * 0.99, -0.74, 0.18], [s, 0, 0], Y, 0.29, { g: 0.068, vueltas: 2.1, a0: PI * 0.7, dir: -1 }));
    partes.push(solido([s * 0.99, -0.74, 0.05], [0.27, 0.27, 0.06], (p) => max(hypot(p[0] - s * 0.99, p[1] + 0.74) - 0.25, abs(p[2] - 0.045) - 0.05)));
    partes.push(...trozos([[s * 0.82, -0.51, 0.17], [s * 0.95, -0.28, 0.17], [s * 1.04, -0.02, 0.16], [s * 1.07, 0.2, 0.17]], 0.052, 0.046));
    partes.push(...trozos([[s * 0.92, -1.01, 0.16], [s * 0.62, -0.96, 0.15], [s * 0.34, -1.03, 0.16], [s * 0.16, -1.04, 0.18]], 0.06, 0.042));
    partes.push(...feston((t) => [s * (1.07 + 0.09 * sin(PI * t)), mix(0.2, -0.47, t), 0.13], (t) => 0.035 + 0.075 * sin(PI * t * 0.85 + 0.2), { n: 12, semilla: s > 0 ? 31 : 41 }));
    partes.push(hoja([s * 0.56, 0.86, 0.15], [s * 0.2, 1, 0], Z, 0.3, 0, 1.9, { w: 0.09 }), hoja([s * 0.82, 0.62, 0.14], [s * 0.8, 0.65, 0], Z, 0.34, 0, 1.6, { w: 0.095 }));
    partes.push(hoja([s * 0.14, -1.0, 0.18], [s, -0.12, 0], Z, 0.52, 0.05, 1.4, { w: 0.13 }), hoja([s * 0.62, -0.86, 0.14], [s * 0.35, -0.25, 0], Z, 0.3, 0.1, 1.5, { w: 0.09 }));
  }
  partes.push(flor([0, -1.01, 0.26], Z, 0.135, 8), flor([0, 0.99, 0.28], Z, 0.075, 6), hoja([0, -0.98, 0.2], [0, -1, 0], Z, 0.28, -0.1, 1.5, { w: 0.14 }));
  const f = unir(partes, 0.012);
  return (p) => max(f(p), 0.75 - hypot(p[0], p[1]));
}
// ---------- festón ----------
function guirnalda() {
  const partes = [...feston((t) => [-0.69 + 1.38 * t, -0.055 - 0.25 * sin(PI * t), 0.06], (t) => 0.04 + 0.075 * sin(PI * clamp(t * 0.92 + 0.04)), { n: 22, semilla: 5, flores: 4 })];
  for (const s of [-1, 1]) {
    const k = [s * 0.7, -0.062, 0.05];
    partes.push(flor(sum(k, [0, 0, 0.04]), Z, 0.062, 6), bola(k, 0.06, (p) => sphere(p, k, 0.05)));
    partes.push(...voluta([s * 0.735, -0.04, 0.065], [s, 0, 0], Y, 0.038, { g: 0.015, vueltas: 1.2, a0: PI }), ...voluta([s * 0.64, -0.035, 0.065], [-s, 0, 0], Y, 0.035, { g: 0.014, vueltas: 1.2, a0: PI }));
    partes.push(...cinta([k, [s * 0.775, -0.17, 0.065], [s * 0.72, -0.28, 0.035], [s * 0.775, -0.41, 0.05]], Z, 0.026, 0.008), ...cinta([k, [s * 0.66, -0.19, 0.04], [s * 0.7, -0.3, 0.025]], Z, 0.022, 0.008));
  }
  return unir(partes, 0.008);
}
// ---------- jarrón de talla ----------
function florero() {
  const cz = 0.3, prof = poli([[0, 0], [0.17, 0], [0.17, 0.07], [0.1, 0.09], [0.065, 0.16], [0.09, 0.2], [0.17, 0.25], [0.235, 0.37], [0.245, 0.48], [0.21, 0.54], [0.225, 0.57], [0.15, 0.61], [0.115, 0.68], [0.14, 0.74], [0.2, 0.77], [0.2, 0.8], [0.1, 0.83], [0, 0.84]]);
  const partes = [solido([0, 0.42, cz], [0.25, 0.43, 0.25], (p) => { const x = p[0], z = p[2] - cz, y = p[1], r = hypot(x, z), a = atan2(x, z); let d = prof(r, y);
    d -= 0.02 * sqrt(abs(sin(a * 7))) * smooth(0.23, 0.29, y) * smooth(0.47, 0.41, y) - 0.008 * smooth(0.23, 0.29, y) * smooth(0.47, 0.41, y);
    d -= 0.009 * sqrt(abs(sin(a * 12))) * smooth(0.6, 0.64, y) * smooth(0.73, 0.69, y); return d * 0.75; })];
  for (const s of [-1, 1]) {
    partes.push(...trozos([[s * 0.2, 0.5, cz], [s * 0.3, 0.57, cz], [s * 0.3, 0.68, cz], [s * 0.21, 0.76, cz], [s * 0.17, 0.77, cz]], 0.024, 0.02, 2));
    partes.push(...voluta([s * 0.25, 0.51, cz], [s, 0, 0], Y, 0.05, { g: 0.018, vueltas: 1.4, a0: PI / 2, dir: -1 }));
  }
  for (let i = 0; i < 12; i++) { const a = (i * PI) / 6, c = [sin(a) * 0.23, 0.525 - 0.05 * abs(sin(a * 2)), cz + cos(a) * 0.23]; partes.push(fruta(c, 0.028)); if (i % 3 === 0) partes.push(flor([sin(a) * 0.245, 0.52, cz + cos(a) * 0.245], [sin(a), 0, cos(a)], 0.055, 6)); }
  // copete de frutas y piña
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.13 * sqrt((i + 0.5) / 11); partes.push(fruta([r * cos(a), 0.86 - r * 0.25, cz + r * sin(a)], 0.052, i % 3)); }
  partes.push(solido([0, 0.93, cz], [0.07, 0.08, 0.07], (p) => ellipsoid(p, [0, 0.92, cz], [0.058, 0.08, 0.058]) - 0.008 * abs(sin(atan2(p[0], p[2] - cz) * 6 + p[1] * 70) * sin(atan2(p[0], p[2] - cz) * 6 - p[1] * 70))));
  for (let i = 0; i < 6; i++) { const a = (i * PI) / 3 + 0.4; partes.push(hoja([sin(a) * 0.08, 0.81, cz + cos(a) * 0.08], [sin(a) * 0.6, 0.8, cos(a) * 0.6], [sin(a), -0.4, cos(a)], 0.17, 0, 2.0, { w: 0.05 })); }
  return unir(partes, 0.008);
}
// ---------- Minerva ----------
function minerva() {
  const g = figure({ woman: 1, hair: 'recogido', smile: 0.1, armL: [[0.3, 1.1, 0.02], [0.34, 0.9, 0.12]], armR: [[-0.33, 1.2, 0.04], [-0.38, 1.32, 0.22]], palmL: [-1, 0, 0], palmR: [1, 0, 0.3], curlL: 0.4, curlR: 0.9, mantle: 'palla', mantleArm: 0.2, mantleHem: 0.45, seed: 61, tunic: { hem: 0.04, sleeve: 0.45 }, legs: { step: 0.12 } });
  const J = g.joints, h = J.head, W = J.WR, L = J.WL, cuerpo = g.field;
  const casco = (p) => { const q = [p[0] - h[0], p[1] - h[1], p[2] - h[2]];
    let d = ellipsoid(q, [0, 0.045, -0.012], [0.112, 0.112, 0.135]); d = smax(d, -max(q[1] - 0.055 - 0.25 * max(0, q[2]) + 0.14 * smooth(0.04, -0.06, q[2]), -q[2] - 0.2), 0.008);
    d = min(d, max(abs(hypot(q[1] - 0.05, q[2] + 0.01) - 0.135) - 0.006, abs(q[0]) - 0.1, 0.03 - q[1], -q[2] + 0.02)); // visera alzada
    const r = hypot(q[1] - 0.045, q[2] + 0.02), cresta = max(abs(r - 0.175) - 0.038, abs(q[0]) - 0.02, -q[1] + 0.03 + 0.7 * min(0, q[2] + 0.05), q[2] - 0.13) - 0.006 * abs(sin(atan2(q[2], q[1]) * 22));
    return min(d, cresta, capsule(q, [0, 0.14, -0.01], [0, 0.21, -0.01], 0.022, 0.018)); };
  const lx = W[0] - 0.015, lz = W[2] + 0.03;
  const lanza = (p) => min(capsule(p, [lx - 0.03, 0.03, lz], [lx + 0.01, 1.84, lz - 0.02], 0.016), ellipsoid([p[0] - lx - 0.012, p[1] - 1.88, p[2] - lz + 0.02], [0, 0, 0], [0.038, 0.085, 0.018]), sphere(p, [lx + 0.01, 1.81, lz - 0.02], 0.028));
  const e = [L[0] + 0.02, 0.45, L[2] + 0.06];
  const escudito = (p) => { const x = p[0] - e[0], y = p[1] - e[1], z = p[2] - e[2], c = cos(0.45), s = sin(0.45), u = x * c - z * s, v = x * s + z * c, r = hypot(u, y * 0.82), zz = v - 0.07 * (1 - (r / 0.27) ** 2);
    return min(max(abs(zz) - 0.022, r - 0.25), hypot(r - 0.25, zz) - 0.028, sphere([u, y, v], [0, 0, 0.09], 0.06), hypot(r - 0.13, zz - 0.02) - 0.012); };
  const brazo = (p) => capsule(p, L, [e[0], e[1] + 0.2, e[2] - 0.02], 0.022, 0.02);
  const peana = (p) => min(roundBox(p, [0, 0.0, 0.01], [0.34, 0.05, 0.24], 0.02), roundBox(p, [0, -0.04, 0.01], [0.38, 0.03, 0.27], 0.012));
  const todo = (p) => min(cuerpo(p), casco(p), lanza(p), escudito(p), brazo(p), peana(p));
  // de 1,96 m en la figura a 1 m de talla, con la peana abajo en y = 0 y la espalda en z = 0
  const s = 1 / 2.04, y0 = -0.07, z0 = -0.28;
  return (p) => todo([p[0] / s, p[1] / s + y0, p[2] / s + z0]) * s;
}

// ---------- talla ----------
// adosada: se hunde 2,5 cm en el muro; va cerrada para que no asome el interior si se separa de él.
function talla(sdf, box, cell, budget, reach, { adosada = false, z0 = adosada ? -0.025 : 0 } = {}) {
  const f = (p) => max(sdf(p), z0 - p[2]);
  let g = mesh(f, box, cell);
  return { joints: null, lods: budget.map((n, i) => { g = simplify(g, n); return { ...g, ...shade(f, g, { reach: reach * (1 + 0.25 * i), e: cell * [0.4, 1.4, 3][i], dark: 1.15 }) }; }) };
}
const MUCHO = [2600, 500, 90], UNO = [4500, 900, 150], GRANDE = [9000, 1800, 300];
export const trabajos = {
  p_clave: () => talla(clave(), [-0.36, -0.06, -0.08, 0.36, 0.83, 0.42], 0.0068, MUCHO, 0.07, { adosada: true }),
  p_cartela: () => talla(cartela(), [-0.85, -0.06, -0.08, 0.85, 0.84, 0.4], 0.008, MUCHO, 0.07, { adosada: true }),
  p_capitelp: () => talla(capitelp(), [-0.58, -0.06, -0.08, 0.58, 0.87, 0.42], 0.0068, MUCHO, 0.07, { adosada: true }),
  p_concha: () => talla(concha(), [-1.2, -0.06, -0.08, 1.2, 1.68, 0.6], 0.012, UNO, 0.13),
  p_venera: () => talla(venera(), [-0.83, -0.06, -0.08, 0.83, 0.83, 0.38], 0.0075, UNO, 0.08, { adosada: true }),
  p_ojo: () => talla(ojo(), [-1.24, -1.3, -0.08, 1.24, 1.26, 0.46], 0.0105, UNO, 0.11, { adosada: true }),
  p_escudo: () => talla(escudo(), [-1.06, -0.08, -0.08, 1.06, 2.6, 0.56], 0.01, GRANDE, 0.1, { adosada: true }),
  p_consola: () => talla(consola(), [-0.38, -0.06, -0.08, 0.38, 1.06, 1.1], 0.008, MUCHO, 0.09, { adosada: true }),
  p_voluta: () => talla(volutaEscalera(), [-0.34, -0.05, -0.06, 0.34, 1.42, 2.38], 0.011, UNO, 0.11),
  p_hojas: () => talla(hojas(), [-0.7, -1.1, -0.08, 0.7, 0.08, 0.5], 0.0078, MUCHO, 0.08, { adosada: true }),
  p_marcoreloj: () => talla(marcoreloj(), [-1.42, -1.38, -0.06, 1.42, 1.36, 0.54], 0.0115, GRANDE, 0.12),
  p_corona: () => talla(corona(), [-0.48, -0.04, -0.04, 0.48, 0.58, 0.88], 0.0062, UNO, 0.06),
  p_guirnalda: () => talla(guirnalda(), [-0.88, -0.52, -0.08, 0.88, 0.08, 0.3], 0.0068, MUCHO, 0.07, { adosada: true }),
  p_florero: () => talla(florero(), [-0.38, -0.04, -0.04, 0.38, 1.06, 0.66], 0.0062, UNO, 0.07),
  p_minerva: () => talla(minerva(), [-0.36, -0.04, -0.04, 0.36, 1.05, 0.42], 0.0032, GRANDE, 0.04),
  capitel: () => carveOrnament('capitel'),
};
