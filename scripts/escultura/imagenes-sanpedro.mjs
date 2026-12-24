// Aureola, llaves y gallo en versión propia, para el trono de Martes Santo de la maqueta «San Pedro pide permiso».
// Siguen lo que cuenta la agrupación de la imagen (túnica de terciopelo rojo bordada, manto negro, dos llaves, aureola, fajín, gallo a los pies);
// la figura se genera aparte (scripts/escultura/tripo-sanpedro.py) y nada calca la talla de Sánchez Lozano.
import { capsule, ellipsoid, sphere, roundBox, smin, smax, clamp, smooth, mix, noise } from './taller.mjs';
import { chain } from './palacio-figuras.mjs';
import { M, taller, acaba, mechones, mecha, marco, cabeza, cajaDe, add, sub, uni, cruz, dot, lerp, azar } from './imagenes.mjs';
import { AUREOLA, LLAVES } from '../../src/diorama/sanpedro-imagen-datos.js';
const { sin, cos, abs, min, max, hypot, atan2, PI, sign } = Math, TAU = 2 * PI;

function llave(T, nombre, m, base, eje, lado, largo) {
  // Eje: del anillo hacia las guardas; lado: hacia donde miran las guardas
  const Y = uni(eje), X = uni(add(lado, Y, -dot(lado, Y))), Z = cruz(X, Y), L = (p) => { const v = sub(p, base); return [dot(v, X), dot(v, Y), dot(v, Z)]; }, W = (q) => [0, 1, 2].map((i) => base[i] + X[i] * q[0] + Y[i] * q[1] + Z[i] * q[2]);
  T.pon(nombre, m, (P) => {
    const p = L(P), r = hypot(p[0], p[2]); let d = capsule(p, [0, 0, 0], [0, largo, 0], 0.0058, 0.0052);
    for (const [y, a, h] of [[0.006, 0.0115, 0.004], [0.017, 0.0088, 0.0028], [0.03, 0.0098, 0.0035], [0.155, 0.0088, 0.004], [0.168, 0.0076, 0.0025], [largo - 0.074, 0.0088, 0.003], [largo + 0.003, 0.0085, 0.005]]) d = min(d, smax(r - a, abs(p[1] - y) - h, 0.002));
    // Anillo de tres lóbulos con calado y remate en cruz
    for (const [x, y, R] of [[0, -0.052, 0.0185], [0.0225, -0.025, 0.0155], [-0.0225, -0.025, 0.0155]]) d = smin(d, hypot(hypot(p[0] - x, p[1] - y) - R, p[2] * 1.15) - 0.0042, 0.003);
    d = smin(d, sphere(p, [0, -0.031, 0], 0.0068), 0.003); d = min(d, sphere(p, [0, -0.0765, 0], 0.0062), sphere([abs(p[0]), p[1], p[2]], [0.0405, -0.022, 0], 0.0052));
    // Guardas: paletón recortado en cruz y dientes
    const q = [p[0] - 0.029, p[1] - (largo - 0.036), p[2]]; let g = roundBox(q, [0, 0, 0], [0.023, 0.026, 0.0026], 0.0012);
    g = max(g, -max(abs(q[0] - 0.001) - 0.0032, abs(q[1]) - 0.0155), -max(abs(q[0] - 0.001) - 0.0115, abs(q[1]) - 0.0032), -max(abs(abs(q[1]) - 0.0125) - 0.0028, 0.0165 - q[0]), -max(abs(q[1]) - 0.0026, 0.0175 - q[0]));
    return min(d, g);
  }, [W([-0.05, -0.09, -0.02]), W([0.06, -0.09, 0.02]), W([-0.05, largo + 0.02, -0.02]), W([0.06, largo + 0.02, 0.02]), W([0.06, largo + 0.02, -0.02]), W([-0.05, -0.09, 0.02])], { cell: 0.0014, tris: 9000, leve: 1, e: 0.0009 });
  return W;
}

function aureola() {
  const T = taller();
  { const A = AUREOLA, c0 = [0, 0, 0], Zq = uni([0.02, 0.0, 1]), Yq = [0, 1, 0], Xq = uni(cruz(Yq, Zq)), L2 = (p) => { const v = sub(p, c0); return [dot(v, Xq), dot(v, Yq), dot(v, Zq)]; };
    T.pon('aureola', M.oro, (P) => { const p = L2(P), r = hypot(p[0], p[1]), a = atan2(p[0], p[1]), z = p[2], G = 0.0032; let d = min(hypot(r - A.r0, z) - 0.0052, hypot(r - A.r1, z) - 0.0062, hypot(r - A.r1 - 0.011, z) - 0.0024);
      { const n = 12, w = (abs((((a / TAU) * n) % 1 + 1) % 1 - 0.5) * TAU) / n, u = r * sin(w), v = r * cos(w) - A.r0, H = A.r1 - A.r0; let e = hypot(hypot(u, v - H * 0.36) - H * 0.23, z) - G; e = min(e, hypot(hypot(u - H * 0.36, v - H * 0.66) - H * 0.17, z) - G * 0.9, capsule([u, v, z], [0, 0, 0], [0, H, 0], G * 0.8, G * 0.6), capsule([u, v, z], [H * 0.18, H * 0.05, 0], [H * 0.5, H * 0.34, 0], G * 0.8), sphere([u, v, z], [0, H * 0.36, 0.002], 0.0068), sphere([u, v, z], [H * 0.36, H * 0.66, 0.002], 0.0044)); d = min(d, e); }
      { const n = 36, k = ((a / TAU) * n % 1 + 1) % 1, id = ((Math.floor(((a / TAU) * n) % n) % n) + n) % n, largo = id % 3 === 0 ? A.rayo : A.rayo * (id % 3 === 1 ? 0.66 : 0.74), t = clamp((r - A.r1 - 0.011) / largo), u = (k - 0.5) * (TAU / n) * r + (id % 3 === 0 ? 0 : 0.0032 * sin(t * 9) * (id % 3 === 1 ? 1 : -1)); d = min(d, max(abs(u) - 0.0068 * (1 - t) - 0.0007, abs(z) - 0.0026 * (1 - 0.6 * t), A.r1 + 0.008 - r, r - A.r1 - 0.011 - largo)); if (id % 3 === 0) d = min(d, hypot(hypot(u, r - A.r1 - 0.011 - largo), z) - 0.0052); }
      return d; }, [add(c0, [-A.r1 - A.rayo - 0.03, -A.r1 - A.rayo - 0.03, -0.03]), add(c0, [A.r1 + A.rayo + 0.03, A.r1 + A.rayo + 0.03, 0.03])], { cell: 0.002, tris: 60000, leve: 1, e: 0.0012 }); }
  return acaba(T, [16000, 5000, 900]);
}
function llaves() {
  const T = taller();
  { const g = [0, 0, 0], [e1, e2] = LLAVES.ejes, l = LLAVES.largo, b1 = add(g, uni(e1), -0.075), b2 = add(add(g, uni(e2), -0.095), [0.006, 0, 0.011]); llave(T, 'llaveO', M.oro, b1, e1, [-1, 0, 0.35], l); llave(T, 'llaveP', M.plata, b2, e2, [1, 0, 0.35], l); }
  return acaba(T, [12000, 3600, 700]);
}

// Gallo de madera pintada sobre una peña baja. Mira a +z; levanta el cuello como si fuera a cantar
function gallo() {
  const T = taller(), rnd = azar(97), U = (o, X, Y, Z) => ({ o, W: (q) => [0, 1, 2].map((i) => o[i] + X[i] * q[0] + Y[i] * q[1] + Z[i] * q[2]) }), base = 0.075, cu = [0, 0.285, 0.0], hombro = [0, 0.33, 0.085], cab = [0, 0.51, 0.142];
  const cuerpo = (p) => { let d = ellipsoid([p[0], (p[1] - cu[1]) * cos(0.42) - (p[2] - cu[2]) * sin(0.42), (p[1] - cu[1]) * sin(0.42) + (p[2] - cu[2]) * cos(0.42)], [0, 0, 0], [0.078, 0.082, 0.128]); d = smin(d, ellipsoid(p, [0, 0.3, 0.07], [0.066, 0.075, 0.066]), 0.03); d = smin(d, chain([hombro, [0, 0.42, 0.115], [0, 0.488, 0.128]], [0.052, 0.036, 0.026])(p), 0.03); d = smin(d, ellipsoid(p, [0, 0.31, -0.115], [0.035, 0.036, 0.05]), 0.04); return d; };
  void U; const Cb = marco(cab, 0.12, 0.42, 0), Id = { W: (q) => q, L: (q) => q };
  // Cabeza, pico abierto, cresta, barbillas, orejillas y ojos
  T.pon('cabeza', M.tela, (P) => { const p = Cb.L(P); return smin(ellipsoid(p, [0, 0, 0], [0.0225, 0.0245, 0.03]), ellipsoid(p, [0, -0.02, -0.012], [0.022, 0.028, 0.022]), 0.012) - 0.0009 * noise(p[0] * 160, p[1] * 160, p[2] * 160); }, cajaDe(cab, 0.055), { cell: 0.0013, tris: 6000, uv: (p) => [p[2], p[1]] });
  T.pon('cresta', M.tela, (P) => { const p = Cb.L(P), z = p[2], y = p[1]; let top = -9; for (let i = 0; i < 6; i++) { const c = 0.026 - i * 0.0135, h = [0.034, 0.05, 0.06, 0.06, 0.05, 0.034][i]; top = max(top, h - ((z - c + (h - 0.03) * 0.25) / 0.0072) ** 2 * 0.012); } top = max(top, 0.0255) - 0.03 * smooth(0.03, 0.046, z) - 0.02 * smooth(-0.045, -0.06, z); return max(abs(p[0] - 0.0016 * sin(z * 150)) - 0.0042 + 0.045 * max(0, y - 0.02), (y - top) * 0.55, 0.012 - y, abs(z + 0.008) - 0.047) - 0.0012; }, cajaDe(Cb.W([0, 0.035, -0.008]), 0.062), { cell: 0.0013, tris: 7000, uv: (p) => [p[2], p[1]] });
  T.pon('barbas', M.tela, (P) => { const p = Cb.L(P), x = abs(p[0]); let d = ellipsoid([x, p[1], p[2]], [0.0115, -0.04, 0.0155], [0.0058, 0.0255, 0.0135]); d = smin(d, ellipsoid([x, p[1], p[2]], [0.0125, -0.017, 0.013], [0.006, 0.014, 0.012]), 0.008); return min(d, ellipsoid([x, p[1], p[2]], [0.0215, -0.012, -0.011], [0.0042, 0.0115, 0.008])) - 0.0011 * noise(p[0] * 130, p[1] * 90, p[2] * 130); }, cajaDe(Cb.W([0, -0.03, 0.01]), 0.052), { cell: 0.0013, tris: 6000, uv: (p) => [p[2], p[1]] });
  T.pon('pico', M.boca, (P) => { const p = Cb.L(P); const f = (y, ca, l) => { const t = clamp((p[2] - 0.022) / l), yy = y + ca * t * t; return max(hypot(p[0] * 1.25, p[1] - yy) - 0.0128 * (1 - 0.94 * t ** 1.2), 0.012 - p[2], p[2] - 0.022 - l); }; return min(max(f(0.002, -0.012, 0.034), -(p[1] + 0.004 + 0.12 * (p[2] - 0.022))), max(f(-0.004, -0.02, 0.027), p[1] + 0.0052 + 0.42 * max(0, p[2] - 0.022))); }, cajaDe(Cb.W([0, -0.004, 0.036]), 0.036), { cell: 0.001, tris: 3000, leve: 1 });
  for (const s of [-1, 1]) { const c = [s * 0.0195, 0.006, 0.0085], g = uni([s, 0.05, 0.25]), X = uni(cruz([0, 1, 0], g)), Y = cruz(g, X); T.pon('ojo' + s, M.ojo, (P) => hypot(...sub(Cb.L(P), c)) - 0.0056, cajaDe(Cb.W(c), 0.0075), { cell: 0.0007, tris: 900, leve: 1, uv: (P) => { const e = sub(Cb.L(P), c); return dot(e, g) > 0 ? [dot(e, X) * 1.7, dot(e, Y) * 1.7] : [0.5, 0.5]; } }); }
  T.pon('cuerpo', M.manto, (p) => cuerpo(p) - 0.0014 * noise(p[0] * 60, p[1] * 60, p[2] * 60), [[-0.1, 0.18, -0.18], [0.1, 0.53, 0.17]], { cell: 0.0026, tris: 9000, uv: (p) => [p[2], p[1]] });
  // Plumas: cada una es un mechón ancho que sigue el cuerpo
  const pluma = (q, largo, r, dir, x = {}) => mecha(Id, cuerpo, q, { largo, r, onda: 0.0004, paso: 0.2, dir: () => dir, alto: (k) => 0.0016 + (x.sube || 0.004) * k, punta: x.punta ?? 0.35, pl: x.pl ?? 0.3, ...x });
  const pecho = []; for (let f = 0; f < 15; f++) for (let i = 0; i < 17; i++) { const v = f / 14, a = ((i + (f % 2) * 0.5) / 16 - 0.5) * 2 * 1.75, z = 0.13 - 0.25 * v, q = [0.075 * sin(a), 0.36 - 0.13 * v - 0.075 * (1 - cos(a)) + (abs(a) > 1.2 ? -0.02 : 0) + 0.02, z * cos(a * 0.5)]; for (let k = 0; k < 24; k++) { const e = cuerpo(q); if (abs(e) < 0.001) break; const g = uni([q[0], (q[1] - 0.29) * 1, q[2] * 0.5 + 0.0001]); for (let j = 0; j < 3; j++) q[j] -= g[j] * e; } pecho.push(pluma(q, 0.03 + 0.008 * v, 0.0082, [0.15 * sign(q[0]), -1, -0.75 - v])); }
  const f1 = mechones(pecho, { surcos: 6, k: 0.0004 }); T.pon('plumon', M.manto, f1, f1.box, { cell: 0.0017, tris: 42000, e: 0.001, uv: f1.uv });
  // Golilla: plumas largas y finas, doradas, de la nuca a los hombros
  const gol = []; for (let f = 0; f < 6; f++) for (let i = 0; i < 26; i++) { const a = ((i + 0.5 * (f % 2)) / 26) * TAU, t = f / 5, c = lerp([0, 0.486, 0.128], [0, 0.385, 0.1], t), r = mix(0.022, 0.046, t), q = add(c, [r * sin(a), 0, r * cos(a)]); gol.push(pluma(q, mix(0.05, 0.075, t) + 0.012 * rnd(), 0.0056, [0.35 * sin(a), -1, 0.35 * cos(a) - 0.25], { punta: 0.12, pl: 0.34, sube: 0.007 })); }
  const f2 = mechones(gol, { surcos: 5, k: 0.0005 }); T.pon('golilla', M.pelo, f2, f2.box, { cell: 0.0015, tris: 34000, e: 0.0009, uv: f2.uv });
  // Lomo y silla, también dorados, que caen a los lados de la cola
  const silla = []; for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1, t = (i >> 1) / 21, q = [s * (0.012 + 0.035 * (i % 3) / 2), 0.345 - 0.01 * t, 0.0 - 0.115 * t]; for (let k = 0; k < 12; k++) q[1] -= cuerpo(q) * 0.8; silla.push(pluma(q, 0.085 + 0.02 * rnd(), 0.0058, [s * 0.9, -0.75, -0.75], { punta: 0.12, pl: 0.32, sube: 0.006 })); }
  const f3 = mechones(silla, { surcos: 5, k: 0.0005 }); T.pon('silla', M.pelo, f3, f3.box, { cell: 0.0016, tris: 18000, e: 0.0009, uv: f3.uv });
  // Alas: coberteras en tres filas y remeras largas
  const alas = []; for (const s of [-1, 1]) { for (let f = 0; f < 4; f++) for (let i = 0; i < 8; i++) { const z = 0.075 - 0.022 * i - 0.012 * f, y = 0.335 - 0.021 * f - 0.004 * i, q = [s * 0.085, y, z]; for (let k = 0; k < 16; k++) q[0] -= s * cuerpo(q) * 0.8; q[0] += s * (0.007 - 0.001 * f); alas.push(pluma(q, f === 3 ? 0.085 : 0.042, 0.0098, [s * 0.05, -0.42, -1], { punta: 0.5, pl: 0.22, sube: 0.006 })); } }
  const f4 = mechones(alas, { surcos: 7, k: 0.0004 }); T.pon('alas', M.tela, f4, f4.box, { cell: 0.0017, tris: 22000, e: 0.001, uv: f4.uv });
  // Cola: hoces largas que suben y se doblan
  const cola = []; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, t = (i >> 1) / 12, N = 16, l = mix(0.3, 0.15, t) * (0.9 + 0.2 * rnd()), pts = []; let q = [s * 0.008 * (1 + 1.6 * t), 0.335 - 0.03 * t, -0.125 - 0.005 * t], an = mix(1.32, 0.55, t); for (let k = 0; k <= N; k++) { const u = k / N, dv = [s * (0.1 + 0.32 * t + 0.25 * u), sin(an), -cos(an)], v = uni(dv), n = uni(cruz(v, uni(cruz([s * 0.3, 0, 0.0001 + 1], v)))); pts.push({ p: [...q], n: uni([s * 1, 0.25, 0.1]), r: (0.0052 + 0.0085 * sin(PI * min(1, u * 0.95 + 0.12)) ** 0.8) * (1 - 0.72 * smooth(0.75, 1, u)), pl: 0.24 }); void n; q = add(q, v, l / N); an -= (mix(2.7, 1.4, t) / N) * (0.5 + 1.1 * u); } cola.push(pts); }
  const f5 = mechones(cola, { surcos: 7, k: 0.0004, tope: 0.02 }); T.pon('cola', M.pano, f5, f5.box, { cell: 0.0018, tris: 30000, e: 0.001, uv: f5.uv });
  // Patas con escamas, espolones y peña
  for (const s of [-1, 1]) { const a = [s * 0.036, 0.235, 0.0], b = [s * 0.04, 0.165, -0.022], c = [s * 0.04, base + 0.012, 0.018 + 0.012 * s]; T.pon('muslo' + s, M.manto, (p) => capsule(p, add(a, [0, 0.02, 0]), b, 0.036, 0.0145) - 0.0016 * sin(p[1] * 260 + p[0] * 200), [...cajaDe(a, 0.062), ...cajaDe(b, 0.025)], { cell: 0.0022, tris: 2600, uv: (p) => [p[2], p[1]] });
    T.pon('pata' + s, M.boca, (p) => { let d = capsule(p, b, c, 0.0072, 0.0066); if (d < 0.004) d -= 0.0007 * sin(p[1] * 900); for (const [x, z, l] of [[0, 1, 0.046], [0.62, 0.78, 0.038], [-0.62, 0.78, 0.038], [0.12, -1, 0.02]]) { const e = add(c, [x * l, -0.006, z * l]); d = smin(d, capsule(p, c, e, 0.0056, 0.0044), 0.003); d = min(d, capsule(p, e, add(e, [x * 0.011, -0.004, z * 0.011]), 0.0036, 0.0008)); } return smin(d, capsule(p, lerp(b, c, 0.7), add(lerp(b, c, 0.7), [-s * 0.004, 0.008, -0.022]), 0.0042, 0.0008), 0.003); }, [...cajaDe(b, 0.02), ...cajaDe(c, 0.066)], { cell: 0.0013, tris: 6000 }); }
  T.pon('pena', M.pena, (p) => { let d = roundBox([p[0] + 0.02 * p[2], p[1], p[2]], [0, 0.03, 0.0], [0.105, 0.036, 0.13], 0.03); d -= 0.024 * noise(p[0] * 13 + 3, p[1] * 17, p[2] * 13) + 0.006 * noise(p[0] * 46, p[1] * 46, p[2] * 46) - 0.012; return max(d, p[1] - base - 0.002, -p[1]); }, [[-0.17, -0.002, -0.19], [0.17, 0.1, 0.19]], { cell: 0.003, tris: 6000, uv: (p) => [p[0] + p[1], p[2]] });
  return acaba(T, [26000, 6000, 900]);
}
export const trabajos = { s_aureola: aureola, s_llaves: llaves, s_gallo: gallo };
