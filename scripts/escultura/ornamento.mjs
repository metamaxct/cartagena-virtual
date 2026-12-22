// Ornamentación del teatro: capitel, aras, friso, cipreses y matorral.
import { capsule, ellipsoid, sphere, roundBox, smin, smax, clamp, smooth, mix, noise, cells, mesh, simplify, shade } from './taller.mjs';
import { figure } from './figuras.mjs';
const { sin, cos, abs, min, max, sqrt, atan2, hypot, PI, round } = Math;

// Capitel corintio. Diámetro inferior 1, altura 1,12; se escala a cada orden.
export function capital(p) {
  const x = p[0], y = p[1], z = p[2], R = hypot(x, z), a = atan2(x, z);
  const bell = (h) => 0.415 + 0.1 * smooth(0.55, 1, h) ** 2;
  let d = max((R - bell(y)) * 0.9, y - 0.98, -y);
  d = min(d, hypot(R - 0.425, y - 0.02) - 0.028); // astrágalo
  if (R > 0.95) return R - 0.93;
  const leaf = (n, shift, h, w0, out) => {
    const step = (2 * PI) / n, k = round((a - shift) / step) * step + shift, da = a - k, u = R * sin(da), r = R * cos(da), t = clamp((y - 0.02) / h), s = abs(u);
    const lobes = 0.8 + 0.2 * abs(cos(t * PI * 3.4)), w = w0 * (0.72 + 0.4 * sin(t * PI * 0.9)) * lobes * (t > 0.93 ? 0.8 : 1);
    const c = bell(y) + 0.02 + out * smooth(0.55, 1, t) ** 2 - 0.35 * u * u;
    const rib = 0.017 * cos(min(1, s / w) * PI * 3.5 - t * 5) + 0.018 * Math.exp(-((s / 0.018) ** 2));
    let l = max(abs(r - c) - 0.026 - rib * 0.7, (s - w) * 0.8, y - h, 0.01 - y);
    // Punta vuelta hacia abajo
    const q = [u, y - h + 0.02, r - bell(h) - out * 0.98];
    l = smin(l, ellipsoid(q, [0, 0, 0], [w0 * 0.62, 0.045, 0.055]) - 0.008 * cos(u * 95), 0.03);
    return l * 0.7;
  };
  d = smin(d, leaf(8, 0, 0.42, 0.155, 0.15), 0.012);
  d = smin(d, leaf(8, PI / 8, 0.7, 0.15, 0.16), 0.012);
  // Volutas de esquina y hélices centrales
  const q4 = (shift, off) => { const k = round((a - shift) / (PI / 2)) * (PI / 2) + shift, da = a - k; return [R * sin(da), y, R * cos(da)]; };
  const scroll = (u, v, r0, half, turns) => { const rr = hypot(u, v), th = atan2(v, u); const g = sin((rr / r0) * turns * 2 * PI - th); return max(rr - r0, half) - 0.012 * g * smooth(r0, r0 * 0.8, rr); };
  let c = q4(PI / 4);
  d = smin(d, scroll(c[2] - 0.655, y - 0.845, 0.105, abs(c[0]) - 0.052, 1.6), 0.015);
  d = smin(d, capsule([abs(c[0]), c[1], c[2]], [0.09, 0.56, 0.47], [0.02, 0.9, 0.62], 0.032, 0.04), 0.025);
  c = q4(0);
  d = smin(d, scroll(abs(c[0]) - 0.075, y - 0.85, 0.068, abs(c[2] - 0.525) - 0.035, 1.3), 0.015);
  d = smin(d, capsule([abs(c[0]), c[1], c[2]], [0.15, 0.55, 0.47], [0.13, 0.86, 0.51], 0.024, 0.026), 0.02);
  // Ábaco de lados cóncavos con su flor
  const side = max(abs(x), abs(z)), other = min(abs(x), abs(z)), e = side - 0.6 + 0.12 * (1 - (other / 0.62) ** 2) - 0.03 * smooth(1.02, 1.05, y);
  const ab = max(e, (side + other) * 0.7071 - 0.79, abs(y - 1.045) - 0.075);
  d = min(d, ab - 0.004);
  const f = [c[0], y - 1.045, c[2] - 0.5], fr = hypot(f[0], f[1]);
  return min(d, max(fr - 0.07 - 0.02 * cos(atan2(f[0], f[1]) * 6), abs(f[2]) - 0.05 + fr * 0.35));
}

// Pájaros de la Tríada en bajorrelieve plano: x hacia un lado, y arriba, profundidad z.
const wing = (p, s, len, up) => { let d = 9; for (let i = 0; i < 7; i++) { const t = i / 6; d = min(d, capsule(p, [s * (0.05 + t * len * 0.75), 0.13 + up * t * 0.8, 0], [s * (0.09 + t * len), 0.0 + up * t - 0.15 * (1 - t * 0.4), 0], 0.02, 0.012)); } return smin(d, capsule(p, [s * 0.04, 0.12, 0], [s * len * 0.8, 0.14 + up * 0.8, 0], 0.03, 0.02), 0.02); };
const birds = {
  aguila: (p) => { let d = ellipsoid(p, [0, 0.06, 0], [0.065, 0.13, 0.07]); d = min(d, wing(p, 1, 0.3, 0.12), wing(p, -1, 0.3, 0.12)); d = smin(d, sphere(p, [0.012, 0.215, 0.01], 0.038), 0.03); d = smin(d, capsule(p, [0.035, 0.215, 0.01], [0.066, 0.198, 0.01], 0.014, 0.004), 0.008); for (let i = -2; i < 3; i++) d = smin(d, capsule(p, [i * 0.012, -0.05, 0], [i * 0.034, -0.17, 0], 0.016, 0.014), 0.008); return min(d, capsule([abs(p[0]), p[1], p[2]], [0.035, -0.03, 0.01], [0.05, -0.12, 0.02], 0.02, 0.014)); },
  pavo: (p) => { let d = ellipsoid(p, [-0.04, 0.03, 0], [0.085, 0.07, 0.07]); d = smin(d, capsule(p, [-0.1, 0.06, 0], [-0.125, 0.2, 0.01], 0.032, 0.017), 0.03); d = smin(d, sphere(p, [-0.13, 0.215, 0.01], 0.024), 0.015); d = min(d, capsule(p, [-0.145, 0.215, 0.01], [-0.172, 0.207, 0.01], 0.008, 0.003)); for (let i = -1; i < 2; i++) d = min(d, capsule(p, [-0.128, 0.235, 0.01], [-0.12 + i * 0.016, 0.275, 0.01], 0.004, 0.007)); for (let i = 0; i < 6; i++) { const a = -0.55 + i * 0.13, e = [0.03 + 0.31 * cos(a), 0.03 + 0.31 * sin(a), 0]; d = min(d, capsule(p, [0.02, 0.03, 0], e, 0.02, 0.014), max(sphere(p, e, 0.026), -sphere(p, [e[0], e[1], 0.026], 0.013))); } return min(d, capsule(p, [-0.04, -0.03, 0.01], [-0.05, -0.13, 0.01], 0.012, 0.01)); },
  lechuza: (p) => { const q = [abs(p[0]), p[1], p[2]]; let d = ellipsoid(p, [0, 0.02, 0], [0.088, 0.13, 0.08]); d = smin(d, ellipsoid(p, [0, 0.165, 0.01], [0.082, 0.07, 0.07]), 0.025); d = smax(d, -ellipsoid(q, [0.034, 0.17, 0.084], [0.031, 0.034, 0.022]), 0.006); d = min(d, sphere(q, [0.034, 0.172, 0.06], 0.0165), capsule(p, [0, 0.172, 0.078], [0, 0.135, 0.09], 0.012, 0.005)); d = smin(d, capsule(q, [0.05, 0.215, 0.02], [0.072, 0.262, 0.012], 0.02, 0.006), 0.012); d = smin(d, ellipsoid(q, [0.082, -0.01, 0.012], [0.03, 0.125, 0.05]), 0.006); if (q[0] < 0.055 && p[1] < 0.09) d -= 0.0035 * max(0, sin(p[1] * 105 + 3 * cos(p[0] * 110))); return min(d, capsule(q, [0.032, -0.1, 0.03], [0.036, -0.15, 0.04], 0.018, 0.018)); },
};
export function altar(kind) {
  const girl = figure({ woman: 1, hair: 'recogido', smile: 0, armL: [[0.3, 1.2, 0.04], [0.46, 1.34, 0.08]], armR: [[-0.27, 1.14, 0.03], [-0.4, 0.96, 0.08]], palmL: [0, 0, 1], palmR: [0, 0, 1], curlL: 0.3, curlR: 0.5, mantle: 'palla', mantleArm: 0.2, mantleHem: 0.4, seed: 40, tunic: { hem: 0.05, sleeve: 0.6 }, legs: { step: 0.13 } }).field;
  const R = 0.36, bird = birds[kind], prof = (y) => R + 0.075 * smooth(0.13, 0.1, y) + 0.05 * smooth(0.055, 0.045, y) + 0.05 * smooth(1.0, 1.04, y) + 0.045 * smooth(1.06, 1.07, y) - 0.03 * smooth(1.135, 1.15, y);
  return (p) => {
    const r = hypot(p[0], p[2]), y = p[1], a = atan2(p[0], p[2]);
    let d = max((r - prof(y)) * 0.8, -y, y - 1.16);
    if (r > 0.6 || d > 0.14) return d;
    for (const at of [1.72, PI, -1.72]) { const da = atan2(sin(a - at), cos(a - at)), s = 0.5; if (abs(da) > 0.95) continue; const g = girl([(da * R) / s, (y - 0.16) / s, (r - R) / 0.24]) * 0.24; d = smin(d, g, 0.008); }
    const da = a; if (abs(da) < 1.1) d = smin(d, bird([(da * R) / 1.12, (y - 0.56) / 1.12, (r - R) / 0.75]) * 0.75, 0.008);
    // Guirnalda que une las figuras
    const gy = 0.93 - 0.05 * abs(cos(a * 3)); d = smin(d, hypot(r - R - 0.012, y - gy) - 0.024 - 0.008 * sin(a * 60) * sin(y * 160), 0.01);
    return d;
  };
}
// Roleo de acanto: un metro de friso que se repite. Relieve sobre fondo plano.
export function scroll(p) {
  const x = p[0], y = p[1], z = p[2];
  let h = 9;
  const stem = 0.075 * cos(x * 2 * PI), slope = -0.075 * 2 * PI * sin(x * 2 * PI);
  h = hypot((y - stem) / sqrt(1 + slope * slope), z - 0.005) - 0.013;
  for (const [cx, s] of [[-0.5, 1], [0, -1], [0.5, 1]]) {
    const u = x - cx, v = (y + s * 0.012) * s, r = hypot(u, v), a = atan2(v, u);
    const sp = r - 0.03 - 0.0145 * (((a + PI * 2.5) % (2 * PI)) + 0), ring = r - 0.112;
    h = min(h, hypot(ring, z - 0.004) - 0.0115 - 0.004 * sin(a * 14));
    h = min(h, max(r - 0.055 - 0.014 * cos(a * 5), abs(z) - 0.03 + r * 0.35));
    h = min(h, ellipsoid([u, v, z], [0, 0, 0.022], [0.016, 0.016, 0.014]));
    for (const w of [-1, 1]) { const l = [u - w * 0.155, v - 0.075, z]; const c = cos(w * 0.8), q = [l[0] * c + l[1] * sin(w * 0.8), -l[0] * sin(w * 0.8) + l[1] * c, z]; h = min(h, ellipsoid(q, [0, 0, 0], [0.037 + 0.012 * cos(q[1] * 150), 0.082, 0.026])); }
    for (let i = 0; i < 6; i++) { const b = (i * PI) / 3 + 0.5, l = [u - 0.083 * cos(b), v - 0.083 * sin(b), z], e = [l[0] * cos(b) + l[1] * sin(b), -l[0] * sin(b) + l[1] * cos(b), z]; h = min(h, ellipsoid(e, [0, 0, 0], [0.036, 0.018, 0.018])); }
    void sp;
  }
  return min(h, z + 0.004);
}
export const cypress = (p) => { const y = p[1], r = hypot(p[0], p[2]), t = clamp(y / 7), R = 0.86 * sin(PI * min(1, t * 0.93 + 0.12)) ** 0.75 * (1 - 0.25 * t); return max(r - R + 0.38 * (cells(p[0] * 2.4, y * 1.15, p[2] * 2.4) - 0.35) + 0.12 * (cells(p[0] * 6, y * 3.6, p[2] * 6) - 0.4), 0.35 - y, y - 7.2) * 0.6; };
const blob = (list, k) => (p) => { let d = 9; for (const [x, y, z, r] of list) d = smin(d, hypot(p[0] - x, (p[1] - y) * 1.35, p[2] - z) - r, 0.12); return (d + k * (cells(p[0] * 3.4, p[1] * 3.4, p[2] * 3.4) - 0.4) + k * 0.4 * (cells(p[0] * 9, p[1] * 9, p[2] * 9) - 0.4)) * 0.6; };
export const olive = (p) => min(blob([[0, 2.6, 0, 0.95], [0.8, 2.3, 0.3, 0.7], [-0.75, 2.4, -0.2, 0.75], [0.1, 2.4, -0.8, 0.7], [-0.2, 2.2, 0.8, 0.65], [0.2, 3.1, 0.1, 0.6]], 0.34)(p), smin(capsule(p, [0, 0, 0], [0.08, 1.0, 0.02], 0.2, 0.13), min(capsule(p, [0.08, 0.95, 0], [0.6, 2, 0.2], 0.12, 0.06), capsule(p, [0.05, 0.9, 0], [-0.6, 2.1, -0.1], 0.12, 0.06)), 0.1) + 0.03 * sin(atan2(p[0], p[2]) * 7 + p[1] * 5));
export const bush = blob([[0, 0.25, 0, 0.42], [0.4, 0.18, 0.12, 0.3], [-0.35, 0.2, -0.1, 0.34], [0.05, 0.2, 0.38, 0.28]], 0.26);

export function carveOrnament(name) {
  const jobs = {
    capitel: [capital, [-0.86, -0.02, -0.86, 0.86, 1.14, 0.86], 0.0115, [9000, 2600, 420], 0.12],
    aguila: [altar('aguila'), [-0.56, -0.01, -0.56, 0.56, 1.18, 0.56], 0.0072, [16000, 3000, 500], 0.05],
    pavo: [altar('pavo'), [-0.56, -0.01, -0.56, 0.56, 1.18, 0.56], 0.0072, [16000, 3000, 500], 0.05],
    lechuza: [altar('lechuza'), [-0.56, -0.01, -0.56, 0.56, 1.18, 0.56], 0.0072, [16000, 3000, 500], 0.05],
    roleo: [(p) => max(scroll(p), abs(p[0]) - 0.5, abs(p[1]) - 0.16, -0.02 - p[2]), [-0.52, -0.18, -0.03, 0.52, 0.18, 0.05], 0.0052, [3200, 700, 60], 0.03],
    cipres: [cypress, [-1.3, 0.2, -1.3, 1.3, 7.4, 1.3], 0.075, [5200, 1300, 200], 0.6],
    olivo: [olive, [-2, -0.05, -2, 2, 4, 2], 0.055, [5600, 1300, 220], 0.6],
    mata: [bush, [-1, -0.05, -1, 1, 0.9, 1], 0.032, [1500, 400, 60], 0.3],
  };
  const [sdf, box, cell, budget, reach] = jobs[name];
  let g = mesh(sdf, box, cell);
  if (name === 'roleo') { // sólo la cara vista
    const keep = []; for (let i = 0; i < g.index.length; i += 3) { const t = [0, 1, 2].map((k) => g.index[i + k]); if (t.every((v) => g.pos[v * 3 + 2] > -0.012)) keep.push(...t); }
    g = { pos: g.pos, index: Uint32Array.from(keep) };
  }
  const lods = budget.map((n) => { g = simplify(g, n); return { ...g, ...shade(sdf, g, { reach, e: cell * 0.35 }) }; });
  if (name === 'olivo') for (const l of lods) { l.color = new Float32Array(l.pos.length); for (let i = 0; i < l.pos.length; i += 3) { const trunk = l.pos[i + 1] < 1.55 && hypot(l.pos[i], l.pos[i + 2]) < 0.75; l.color.set(trunk ? [0.62, 0.42, 0.3] : [0.86, 0.95, 0.72], i); } }
  return { lods, joints: null };
}
export const ornaments = ['capitel', 'aguila', 'pavo', 'lechuza', 'roleo', 'cipres', 'olivo', 'mata'];
