// Tallas propias del Foro y el Augusteum: gente de pie, oficiantes, estatuas, antefijas y animales.
import { figure, face } from './figuras.mjs';
import { capsule, ellipsoid, sphere, roundBox, smin, smax, clamp, smooth, mix, noise, cells, mesh, simplify, shade } from './taller.mjs';
const { sin, cos, abs, min, max, sqrt, atan2, hypot, PI } = Math;
const wood = [0.42, 0.25, 0.13], gold = [0.86, 0.62, 0.22], purple = [0.42, 0.07, 0.17], bronze = [0.62, 0.42, 0.2], mimbre = [0.72, 0.52, 0.28];
const walkL = [[0.245, 1.12, -0.02], [0.24, 0.9, 0.12]], walkR = [[-0.245, 1.12, -0.02], [-0.24, 0.9, 0.12]];
const staff = (h) => ({ name: 'baston', bones: 'armR', c: [h[0], 0.72, h[2]], r: 0.84, color: wood, sdf: (p) => min(capsule(p, [h[0], 0.02, h[2]], [h[0], 1.4, h[2]], 0.013), sphere(p, [h[0], 1.4, h[2]], 0.024)) });
const basket = (c, bones, R = 0.16, H = 0.09) => ({ name: 'cesto', bones, c, r: R + 0.12, color: mimbre, fine: true, sdf: (p) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], r = hypot(x, z), w = max(abs(r - R + 0.03 - 0.25 * y) - 0.008, abs(y) - H), b = max(r - R + 0.05, abs(y + H - 0.008) - 0.008); return min(w, b) * 0.8 - 0.003 * sin(atan2(x, z) * 30) * sin(y * 190); } });
const heap = (c, bones, R, color, k = 15, s = 0.032) => ({ name: 'genero', bones, c, r: R + 0.1, color, fine: true, sdf: (p) => { let d = 9; for (let i = 0; i < k; i++) { const a = i * 2.4, r = (R * sqrt(i)) / sqrt(k); d = min(d, sphere(p, [c[0] + r * cos(a), c[1] + 0.02 - r * r * 0.9, c[2] + r * sin(a)], s)); } return d; } });

// Corrillos y transeúntes: se repiten por instancias con colores propios.
export const people = {
  palio: { hair: 'bucles', beard: 1, smile: 0.2, armL: [[0.27, 1.12, 0.05], [0.06, 1.08, 0.2]], armR: [[-0.2, 1.13, 0.15], [-0.05, 1.36, 0.19]], palmL: [0, -0.3, -1], palmR: [0.3, 0.5, -1], curlL: 0.5, curlR: 0.8, mantle: 'manto', mantleHem: 0.22, seed: 61, tunic: { hem: 0.14, sleeve: 0.7 }, legs: { step: 0.05 } },
  obrero: { hair: 'corto', beard: 1, smile: 0.5, armL: [[0.37, 1.19, -0.05], [0.2, 1.02, 0.09]], armR: [[-0.29, 1.14, 0.08], [-0.33, 1.2, 0.33]], palmL: [-1, 0, -0.2], palmR: [0.2, 1, 0], curlL: 0.6, curlR: 0.2, seed: 62, sash: [0.45, 0.3, 0.18], tunic: { hem: 0.46, sleeve: 0.55 }, legs: { step: 0.07, spread: 0.12 } },
  senora: { woman: 1, hair: 'recogido', hood: 'velo', smile: 0.7, armL: [[0.24, 1.13, 0.05], [0.08, 1.12, 0.24]], armR: [[-0.26, 1.15, 0.09], [-0.2, 1.28, 0.3]], palmL: [0, 0.4, -1], palmR: [0.7, 0.6, 0.2], curlL: 0.6, curlR: 0.2, mantle: 'palla', mantleHem: 0.32, border: gold, seed: 63, tunic: { hem: 0.05, sleeve: 0.7 } },
  cantaro: { woman: 1, hair: 'trenza', smile: 0.4, armR: [[-0.33, 1.48, 0.03], [-0.17, 1.72, 0.03]], armL: walkL, palmR: [1, 0.2, 0], palmL: [-1, 0, 0], curlR: 0.2, seed: 64, sash: [0.75, 0.3, 0.16], tunic: { hem: 0.08, sleeve: 0.45 }, props: () => [basket([0, 1.8, 0], 'head', 0.21, 0.075), heap([0, 1.9, 0], 'head', 0.15, [0.78, 0.45, 0.14])] },
  viejo: { hair: 'calvo', beard: 1, old: 1, beardLong: 0.03, smile: 0, lean: 0.1, armR: [[-0.27, 1.14, 0.1], [-0.3, 1.05, 0.32]], armL: [[0.26, 1.13, 0.04], [0.16, 1.08, 0.24]], palmR: [1, 0, 0], palmL: [-1, 0.2, 0], curlR: 0.95, curlL: 0.6, mantle: 'manto', mantleHem: 0.3, seed: 65, tunic: { hem: 0.12 }, props: (J) => [staff([J.WR[0] + 0.03, 0, J.WR[2] + 0.055])] },
  chico: { hair: 'bucles', smile: 1.2, armL: [[0.27, 1.17, 0.12], [0.2, 1.25, 0.36]], armR: [[-0.27, 1.17, 0.12], [-0.2, 1.25, 0.36]], palmL: [-0.8, 0.5, 0], palmR: [0.8, 0.5, 0], curlL: 0.15, curlR: 0.15, seed: 66, sash: [0.55, 0.12, 0.1], tunic: { hem: 0.5, sleeve: 0.5 }, legs: { step: 0.08 } },
};
const patera = (J) => { const c = [J.WR[0], J.WR[1] + 0.035, J.WR[2] + 0.12]; return { name: 'patera', bones: 'armR', c, r: 0.16, color: gold, fine: true, sdf: (p) => { const r = hypot(p[0] - c[0], p[2] - c[2]), y = p[1] - c[1]; return max(abs(y - 0.9 * r * r) - 0.0045, r - 0.095) * 0.8; } }; };
export const cast = {
  sacerdote: { hood: 'velo', hair: 'corto', old: 1, smile: 0, armR: [[-0.3, 1.17, 0.1], [-0.27, 1.13, 0.37]], armL: [[0.27, 1.13, 0.04], [0.15, 1.12, 0.27]], palmR: [0, 1, 0], palmL: [-1, 0.3, 0], curlR: 0.15, curlL: 0.6, mantle: 'toga', mantleHem: 0.16, clavus: 1, border: purple, fall: 0.5, seed: 71, tunic: { hem: 0.1 }, props: (J) => [patera(J)] },
  camilo: { hair: 'bucles', wreath: [0.35, 0.45, 0.16], smile: 0.3, armL: [[0.26, 1.13, 0.1], [0.11, 1.14, 0.34]], armR: [[-0.26, 1.13, 0.1], [-0.11, 1.14, 0.34]], palmL: [-0.6, 0.8, 0], palmR: [0.6, 0.8, 0], curlL: 0.3, curlR: 0.3, seed: 72, trim: [0.55, 0.12, 0.1], tunic: { hem: 0.4, sleeve: 0.8 }, props: () => [{ name: 'acerra', bones: 'armR', c: [0, 1.2, 0.4], r: 0.17, color: gold, fine: true, sdf: (p) => { const q = [p[0], p[1] - 1.2, p[2] - 0.4]; return min(roundBox(q, [0, 0, 0], [0.1, 0.045, 0.06], 0.006), roundBox(q, [0, 0.052, 0], [0.108, 0.008, 0.068], 0.004)) - 0.003 * abs(sin(q[0] * 90)) * (abs(q[1]) < 0.035 ? 1 : 0); } }] },
  orador: { hair: 'corto', smile: 0.2, talk: 1, armR: [[-0.36, 1.27, 0.13], [-0.44, 1.47, 0.35]], armL: [[0.27, 1.13, 0.02], [0.2, 1.1, 0.25]], palmR: [0.7, 0.3, 0.6], palmL: [-1, 0.3, 0], curlR: 0.2, curlL: 0.7, mantle: 'toga', mantleHem: 0.16, clavus: 1, border: purple, fall: 0.55, seed: 73, tunic: { hem: 0.1 }, legs: { step: 0.06 } },
  augustal: { hair: 'bucles', beard: 1, smile: 0.4, talk: 1, armR: [[-0.3, 1.15, 0.1], [-0.4, 1.17, 0.35]], armL: [[0.27, 1.13, 0.02], [0.2, 1.1, 0.25]], palmR: [0.2, 1, 0.1], palmL: [-1, 0.3, 0], curlR: 0.12, curlL: 0.7, mantle: 'toga', mantleHem: 0.2, border: gold, trim: gold, fall: 0.5, seed: 74, tunic: { hem: 0.1 } },
  lictor: { hair: 'corto', smile: 0, armL: [[0.25, 1.14, 0.06], [0.15, 1.24, 0.24]], armR: walkR, palmL: [-0.3, 0.2, -1], palmR: [1, 0, 0], curlL: 0.9, mantle: 'capa', mantleHem: 0.6, seed: 75, tunic: { hem: 0.44, sleeve: 0.6 }, trim: [0.5, 0.12, 0.08], props: () => [{ name: 'fasces', bones: 'armL', c: [0.17, 1.5, 0.16], r: 0.62, color: [0.6, 0.36, 0.18], fine: true, sdf: (p) => { const a = [0.13, 1.0, 0.3], b = [0.21, 2.0, 0.03], d = capsule(p, a, b, 0.036), t = clamp((p[1] - 1) / 1.0); return d - 0.005 * abs(sin(atan2(p[0] - mix(a[0], b[0], t), p[2] - mix(a[2], b[2], t)) * 5)) - 0.007 * smooth(0.6, 0.9, sin(p[1] * 26)); } }] },
  mercader: { hair: 'corto', beard: 1, smile: 1, talk: 1, armL: [[0.31, 1.17, 0.1], [0.4, 1.24, 0.34]], armR: [[-0.31, 1.17, 0.1], [-0.4, 1.24, 0.34]], palmL: [-0.2, 1, 0.2], palmR: [0.2, 1, 0.2], curlL: 0.15, curlR: 0.15, sash: [0.8, 0.72, 0.55], seed: 76, tunic: { hem: 0.44, sleeve: 0.7 } },
  mercadera: { woman: 1, hair: 'recogido', smile: 1, armL: [[0.26, 1.13, 0.08], [0.17, 1.12, 0.34]], armR: [[-0.28, 1.15, 0.1], [-0.22, 1.24, 0.36]], palmL: [0, 1, 0], palmR: [0, 1, 0], curlL: 0.25, curlR: 0.35, seed: 77, sash: [0.24, 0.36, 0.42], tunic: { hem: 0.07, sleeve: 0.6 }, props: (J) => [heap([J.WR[0], J.WR[1] + 0.05, J.WR[2] + 0.1], 'armR', 0.03, [0.72, 0.16, 0.13], 3, 0.034)] },
  porteador: { hair: 'corto', beard: 1, smile: 0, lean: 0.16, armL: [[0.32, 1.42, 0.12], [0.2, 1.6, 0.1]], armR: [[-0.32, 1.42, 0.12], [-0.2, 1.6, 0.1]], palmL: [0, 0.2, -1], palmR: [0, 0.2, -1], curlL: 0.5, curlR: 0.5, seed: 78, tunic: { hem: 0.5, sleeve: 0.3 }, props: () => [{ name: 'saco', bones: 'torso', c: [0, 1.6, -0.14], r: 0.48, color: [0.74, 0.6, 0.4], sdf: (p) => ellipsoid(p, [0, 1.6, -0.16], [0.4, 0.15, 0.17]) + 0.012 * noise(p[0] * 9, p[1] * 9, p[2] * 9) - 0.01 * sin(p[0] * 40) * smooth(0.25, 0.38, abs(p[0])) }] },
  escriba: { hair: 'corto', smile: 0.1, armL: [[0.25, 1.13, 0.06], [0.08, 1.13, 0.3]], armR: [[-0.26, 1.14, 0.1], [-0.05, 1.24, 0.31]], palmL: [0, 1, 0], palmR: [0.4, -1, 0.2], curlL: 0.2, curlR: 0.7, seed: 79, tunic: { hem: 0.4, sleeve: 0.7 }, trim: [0.5, 0.12, 0.08], props: () => [{ name: 'tablilla', bones: 'armL', c: [0, 1.17, 0.38], r: 0.2, color: [0.35, 0.2, 0.12], fine: true, sdf: (p) => { const y = p[1] - 1.165 - (p[2] - 0.38) * 0.35, q = [p[0], y, p[2] - 0.38]; return max(roundBox(q, [0, 0, 0], [0.13, 0.009, 0.09], 0.004), -roundBox(q, [0, 0.012, 0], [0.11, 0.006, 0.072], 0.002)) * 0.9; } }, { name: 'punzon', bones: 'armR', c: [0.02, 1.24, 0.38], r: 0.12, color: bronze, fine: true, sdf: (p) => capsule(p, [0.03, 1.18, 0.38], [-0.02, 1.33, 0.36], 0.0035, 0.005) }] },
};
export const marbles = {
  velado: { ...cast.sacerdote, old: 0, legs: { step: 0.05 }, seed: 81 }, // togado capite velato de la curia
  principe: { hair: 'corto', wreath: [1, 1, 1], smile: 0, armR: [[-0.38, 1.33, 0.12], [-0.55, 1.44, 0.36]], armL: [[0.27, 1.13, 0.02], [0.2, 1.1, 0.25]], palmR: [0.4, 0.5, 0.6], palmL: [-1, 0.3, 0], curlR: 0.15, curlL: 0.8, mantle: 'toga', mantleHem: 0.16, fall: 0.65, seed: 82, tunic: { hem: 0.08 }, legs: { step: 0.07 } },
};

// ---------- animales ----------
// Mira hacia +Z; pezuñas en y = 0. Huesos como los de la persona: brazos = patas delanteras, muslos = traseras.
function beast(o) {
  const { h, w, l, neck, head, muzzle } = o, r = h * w, hy = h - r, zf = l * 0.42, zb = -l * 0.42, lx = r * 0.62, n0 = [0, hy + r * 0.35, zf + r * 0.25], n1 = [0, n0[1] + neck[0], n0[2] + neck[1]], m1 = [0, n1[1] + muzzle[0], n1[2] + muzzle[1]];
  const legs = [[1, zf, 0], [-1, zf, 0], [1, zb, 1], [-1, zb, 1]].map(([s, z, back], i) => { const up = o.lift && i === 0 ? 1 : 0, k = [s * lx, h * (0.36 + 0.12 * up), z + (back ? -0.09 * h : 0.015 * h + 0.22 * h * up)]; return { a: [s * lx, hy - r * 0.1, z], k, f: [s * lx, h * (0.075 + 0.17 * up), z + (back ? -0.035 * h : up * 0.08 * h)], back }; });
  const body = (p) => {
    let d = capsule(p, [0, hy, zb + r * 0.1], [0, hy, zf - r * 0.1], r * 0.98, r);
    d = smin(d, ellipsoid(p, [0, hy - r * 0.18, 0], [r * 1.02, r * 1.03, l * 0.42]), r * 0.4);
    d = smin(d, ellipsoid(p, [0, hy + r * 0.12, zb], [r * 0.96, r * 1.02, r * 1.15]), r * 0.4); d = smin(d, ellipsoid(p, [0, hy - r * 0.05, zf + r * 0.2], [r * 0.86, r * 1.02, r * 0.9]), r * 0.4);
    if (o.hump) d = smin(d, ellipsoid(p, [0, hy + r * 0.75, zf - r * 0.1], [r * 0.45, r * 0.5, r * 0.8]), r * 0.4);
    d = smin(d, capsule(p, n0, n1, head * o.thick, head * 1.02), r * 0.55);
    if (o.dewlap) d = smin(d, capsule(p, [0, n0[1] - r * 0.7, n0[2] + r * 0.4], [0, n1[1] - head * 1.5, n1[2] - head * 0.2], r * 0.2, r * 0.12), r * 0.4);
    return d;
  };
  const skull = (p) => {
    let d = smin(ellipsoid(p, n1, [head, head * 1.05, head * 1.15]), capsule(p, n1, m1, head * 0.86, head * o.snout), head * 0.5);
    const q = [abs(p[0]), p[1], p[2]], e = [head * 0.8, mix(n1[1], m1[1], 0.22) + head * 0.25, mix(n1[2], m1[2], 0.22) + head * 0.15]; d = smax(d, -sphere(q, [head * 1.02, e[1], e[2]], head * 0.24), head * 0.1); d = min(d, sphere(q, [head * 0.78, e[1], e[2]], head * 0.17));
    d = smax(d, -sphere(q, [head * o.snout * 0.5, m1[1] - 0.05 * head, m1[2] + head * o.snout * 0.95], head * 0.13), head * 0.08);
    return smin(d, max(capsule(q, [head * 0.55, n1[1] + head * 0.7, n1[2] - head * 0.25], [head * o.ear[0], n1[1] + head * o.ear[1], n1[2] - head * o.ear[2]], head * 0.26, head * 0.1), -capsule(q, [head * 0.6, n1[1] + head * 0.9, n1[2] - head * 0.02], [head * o.ear[0], n1[1] + head * o.ear[1], n1[2] - head * (o.ear[2] - 0.2)], head * 0.12, head * 0.04)), head * 0.15);
  };
  const limbs = (p) => { let d = 9; for (const g of legs) { const t = g.back ? r * 0.62 : r * 0.48, c = h * o.bone; let e = capsule(p, g.a, g.k, t, c * 1.25); e = smin(e, sphere(p, g.k, c * 1.3), c * 0.5); e = smin(e, capsule(p, g.k, g.f, c * 1.05, c * 0.85), c * 0.5); e = smin(e, capsule(p, g.f, [g.f[0], g.f[1] - h * 0.055, g.f[2] + h * 0.02], c * 0.95, c * 1.2), c * 0.4); d = min(d, max(e, -p[1])); } return d; };
  const tail = (p) => { if (o.rabo) return capsule(p, [0, hy + r * 0.5, zb - r * 0.95], [0, hy + r * 0.5 - h * o.rabo, zb - r * 1.2], h * 0.02, h * 0.011); const a = [0, hy + r * 0.5, zb - r * 0.95], b = [0, hy - r * 0.4 + (o.tailUp || 0) * h, zb - r * 1.25 - (o.tailUp || 0) * h * 0.4], c = [0, h * 0.3 + (o.tailUp || 0) * h * 1.1, zb - r * 1.2 - (o.tailUp || 0) * h * 0.3]; return smin(capsule(p, a, b, h * 0.03, h * 0.022), capsule(p, b, c, h * 0.022, h * (o.tailUp ? 0.014 : 0.045)), h * 0.03); };
  const extras = [];
  if (o.horns) extras.push([[0.9, 0.72, 0.3], (p) => { const q = [abs(p[0]), p[1], p[2]], y = n1[1] + head * 0.85, z = n1[2] - head * 0.1; return smin(capsule(q, [head * 0.55, y, z], [head * 1.75, y + head * 0.35, z + head * 0.2], head * 0.25, head * 0.17), capsule(q, [head * 1.75, y + head * 0.35, z + head * 0.2], [head * 1.95, y + head * 1.5, z + head * 0.45], head * 0.17, head * 0.04), head * 0.15); }]);
  if (o.mane) extras.push([o.maneColor, (p) => { const t = clamp(((p[1] - n0[1]) * (n1[1] - n0[1]) + (p[2] - n0[2]) * (n1[2] - n0[2])) / ((n1[1] - n0[1]) ** 2 + (n1[2] - n0[2]) ** 2)), L = hypot(neck[0], neck[1]), ux = -neck[1] / L, uz = neck[0] / L, c = [0, mix(n0[1], n1[1], t), mix(n0[2], n1[2], t)], up = (p[1] - c[1]) * -ux + (p[2] - c[2]) * -uz; return max(hypot(p[0], (p[1] - c[1]) * uz - (p[2] - c[2]) * -ux * 0) * 0 + abs(p[0]) - head * 0.24, abs(up - head * 1.15) - head * 0.5, t <= 0 || t >= 1 ? abs(p[1] - c[1]) - head * 0.6 : -1) - 0.006 * sin(p[1] * 90 + p[2] * 60); }]);
  if (o.garland) extras.push([[0.32, 0.45, 0.16], (p) => { const c = [0, mix(n0[1], n1[1], 0.35), mix(n0[2], n1[2], 0.35)], L = hypot(neck[0], neck[1]), ax = [0, neck[0] / L, neck[1] / L], y = p[1] - c[1], z = p[2] - c[2], u = y * ax[1] + z * ax[2], q = hypot(p[0], sqrt(max(0, y * y + z * z - u * u))); return hypot(q - head * o.thick * 1.12, u) - head * 0.3 - head * 0.1 * sin(atan2(p[0], y * ax[2] - z * ax[1]) * 16); }]);
  if (o.panniers) { extras.push([mimbre, (p) => { const x = abs(p[0]) - r * 1.35, y = p[1] - hy + r * 0.05, d = hypot(x / 0.9, p[2] + 0.02); return (max(abs(d - 0.17 - 0.12 * y) - 0.012, abs(y) - 0.17)) * 0.8 - 0.004 * sin(p[2] * 60 + x * 60) * sin(y * 120); }]); extras.push([o.carga || [0.62, 0.3, 0.2], (p) => { let d = max(abs(capsule(p, [0, hy, -0.24], [0, hy, 0.2], r * 1.05)) - 0.012, abs(p[2] + 0.02) - 0.25, hy + r * 0.2 - p[1]); for (let i = 0; i < 9; i++) { const a = i * 2.4, s = i % 2 ? 1 : -1; d = min(d, sphere(p, [s * r * 1.35 + 0.05 * cos(a), hy + 0.13, -0.02 + 0.1 * sin(a)], 0.055)); } return d; }]); }
  if (o.extra) extras.push(...o.extra({ r, hy, zf, zb, n0, n1, m1, head, h }));
  const parts = [['c', (p) => smin(body(p), smin(limbs(p), skull(p), 0.02), r * 0.28)], ['t', tail], ...extras.map(([c, f]) => [c, f])];
  const field = (p) => { let d = 9; for (const [, f] of parts) d = min(d, f(p)); return d; };
  const coat = (p) => { const s = 0.92 + 0.16 * noise(p[0] * 6, p[1] * 6, p[2] * 6), belly = smooth(hy, hy - r * 1.1, p[1]) * (p[1] > h * 0.4 ? 1 : 0), c = o.coat.map((v, i) => mix(v, o.pale[i], belly * 0.8) * s), nose = smooth(head * 1.2, head * 0.5, hypot(p[1] - m1[1], p[2] - m1[2], p[0])), hoof = smooth(h * 0.07, h * 0.05, p[1]), q = [abs(p[0]) - head * 0.8, p[1] - mix(n1[1], m1[1], 0.22) - head * 0.25, p[2] - mix(n1[2], m1[2], 0.22) - head * 0.15], eye = smooth(head * 0.36, head * 0.26, hypot(...q)); return c.map((v, i) => mix(mix(mix(v, o.nose[i], nose * 0.85), 0.14, hoof), [0.05, 0.03, 0.03][i], eye)); };
  const weights = (p) => { const b = new Float32Array(11), nk = smooth(-0.1, 0.55, ((p[1] - n0[1]) * neck[0] + (p[2] - n0[2]) * neck[1]) / (neck[0] ** 2 + neck[1] ** 2)) * (p[2] > zf * 0.6 ? 1 : 0); let left = 1 - nk; b[2] = nk; legs.forEach((g, i) => { const near = smooth(r * 1.5, r * 0.5, abs(p[2] - mix(g.a[2], g.k[2], clamp((g.a[1] - p[1]) / (g.a[1] - g.k[1]))))) * (p[0] * g.a[0] > 0 ? 1 : 0), k = near * smooth(hy - r * 0.35, hy - r * 1.35, p[1]) * left, f = smooth(g.k[1] + 0.04 * h, g.k[1] - 0.04 * h, p[1]), [A, B] = [[3, 4], [5, 6], [7, 8], [9, 10]][i]; b[A] += k * (1 - f); b[B] += k * f; left -= k; }); b[0] = max(0, left); return b; };
  return { field, parts, coat, weights, legs, box: [-r * 2.3, -0.02, zb - r * 2.4 - h * 0.1, r * 2.3, m1[1] + head * 4.2 + h * 0.12, m1[2] + head * 1.8], joints: { cadera: [0, hy, 0], torso: [0, hy, 0.01], cabeza: n0, cara: n1, escala: 1, brazoI: legs[0].a, antebrazoI: legs[0].k, brazoD: legs[1].a, antebrazoD: legs[1].k, musloI: legs[2].a, piernaI: legs[2].k, musloD: legs[3].a, piernaD: legs[3].k, manoI: legs[0].f, manoD: legs[1].f, palmaI: [-1, 0, 0], palmaD: [1, 0, 0] }, back: hy + r };
}
export const herd = {
  burro: { h: 1.12, w: 0.185, l: 1.1, neck: [0.3, 0.26], head: 0.095, thick: 1.35, muzzle: [-0.24, 0.23], snout: 0.62, ear: [0.95, 3.3, 0.5], bone: 0.034, mane: 1, maneColor: [0.2, 0.15, 0.13], panniers: 1, coat: [0.55, 0.47, 0.41], pale: [0.86, 0.8, 0.72], nose: [0.85, 0.79, 0.72] },
  toro: { h: 1.42, w: 0.235, l: 1.7, neck: [0.16, 0.42], head: 0.15, thick: 1.5, muzzle: [-0.3, 0.27], snout: 0.66, ear: [2.1, 0.75, 0.3], bone: 0.041, hump: 1, dewlap: 1, horns: 1, garland: 1, coat: [0.93, 0.89, 0.81], pale: [0.97, 0.94, 0.88], nose: [0.62, 0.45, 0.4] },
  perro: { h: 0.54, w: 0.155, l: 0.52, neck: [0.15, 0.13], head: 0.068, thick: 1.05, muzzle: [-0.035, 0.14], snout: 0.5, ear: [0.75, 1.9, 0.1], bone: 0.034, tailUp: 0.35, coat: [0.66, 0.44, 0.24], pale: [0.92, 0.83, 0.68], nose: [0.14, 0.1, 0.09] },
};
export const animals = Object.keys(herd);
export function carveBeast(name, o = herd[name], cell = { burro: 0.011, toro: 0.014, perro: 0.0062 }[name]) {
  const b = beast(o); let g = simplify(mesh(b.field, b.box, cell), 9000);
  const lods = [9000, 2400, 420].map((n) => {
    g = simplify(g, n); const s = shade(b.field, g, { reach: o.h * 0.14, e: cell * 0.4 }), N = g.pos.length / 3, color = new Float32Array(N * 3), tint = new Float32Array(N * 4), band = new Float32Array(N * 4), bone = new Uint8Array(N * 4), weight = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { const p = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]]; let best = 9, who = 'c'; for (const [k, f] of b.parts) { const d = f(p); if (d < best) { best = d; who = k; } } color.set(who === 'c' ? b.coat(p) : who === 't' ? o.coat.map((v) => v * (p[1] < o.h * 0.5 ? 0.45 : 0.9)) : who, i * 3); const w = b.weights(p), top = [...w.keys()].sort((x, y) => w[y] - w[x]).slice(0, 4), sum = top.reduce((a, k) => a + w[k], 0) || 1; top.forEach((k, j) => { bone[i * 4 + j] = k; weight[i * 4 + j] = w[k] / sum; }); }
    return { ...g, ...s, color, tint, band, bone, weight };
  });
  const v = Object.fromEntries(Object.entries(b.joints).map(([k, a]) => [k, Array.isArray(a) ? a.map((x) => +x.toFixed(4)) : a])); return { lods, joints: v };
}

// ---------- estatua ecuestre, Victoria y relieves ----------
const caballo = beast({ h: 1.5, w: 0.175, l: 1.42, neck: [0.5, 0.3], head: 0.115, thick: 1.5, muzzle: [-0.34, 0.2], snout: 0.6, ear: [0.6, 1.9, 0.1], bone: 0.03, mane: 1, maneColor: [1, 1, 1], lift: 1 });
const jinete = figure({ sit: 1, hair: 'corto', smile: 0, armR: [[-0.36, 0.46, 0.1], [-0.42, 0.72, 0.3]], armL: [[0.27, 0.28, 0.08], [0.17, 0.26, 0.34]], palmR: [0.4, 0.2, 0.8], palmL: [-1, 0, 0], curlR: 0.15, curlL: 0.95, mantle: 'capa', mantleHem: 0.0, seed: 91, tunic: { hem: 0.0, sleeve: 0.5 }, legs: { spread: 0.33 } }).field;
const ecuestre = (p) => min(caballo.field(p), jinete([p[0], p[1] - caballo.back + 0.06, p[2] + 0.05]));
const alada = figure({ woman: 1, hair: 'recogido', smile: 0.3, armR: [[-0.32, 1.4, 0.1], [-0.3, 1.68, 0.22]], armL: [[0.3, 1.18, 0.02], [0.33, 0.95, 0.14]], palmR: [0.4, 0.2, 1], palmL: [-1, 0, 0], curlR: 0.8, curlL: 0.7, seed: 92, tunic: { hem: 0.05, sleeve: 0.3 }, legs: { step: 0.14 } }).field;
const pluma = (p) => { const x = abs(p[0]), y = p[1], z = p[2] + 0.16 + 0.12 * x; let d = capsule([x, y, z], [0.05, 1.32, 0], [0.42, 1.72, 0], 0.045, 0.03); for (let i = 0; i < 15; i++) { const t = i / 14, a = [0.07 + 0.37 * t, 1.36 + 0.37 * t, 0], b = [0.15 + 0.5 * t, 0.7 + 0.62 * t + 0.35 * t * t, 0.024 * (i % 2)]; d = smin(d, capsule([x, y, z * 1.7], a, b, 0.036, 0.029), 0.008); } for (let i = 0; i < 9; i++) { const t = i / 8, a = [0.08 + 0.34 * t, 1.38 + 0.35 * t, 0.03], b = [0.13 + 0.4 * t, 1.08 + 0.45 * t, 0.045]; d = smin(d, capsule([x, y, z * 1.7], a, b, 0.036, 0.03), 0.008); } return d * 0.8; };
const corona = (p) => { const q = [p[0] + 0.29, p[1] - 1.88, p[2] - 0.26], r = hypot(q[0], q[1]); return hypot(r - 0.12, q[2]) - 0.018 - 0.01 * abs(sin(atan2(q[1], q[0]) * 12)); };
const victoria = (p) => min(alada(p), pluma(p), corona(p), max(ellipsoid(p, [0, 0.0, 0], [0.34, 0.09, 0.26]), -p[1] - 0.06));

// Antefija con máscara de Apolo: rostro de boca abierta, rizos, corona de laurel y palmetas a los lados.
const losa = (p, w, h) => { const y = p[1], x = abs(p[0]), r = y > h - w ? hypot(x, y - h + w) - w : x - w; return max(r, abs(p[2]) - 0.018, -y); };
const palma = (p, cx, cy, s, n, a0) => { let d = 9; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.42, e = [cx + s * sin(a), cy + s * cos(a), 0.028]; d = min(d, capsule(p, [cx, cy, 0.018], e, 0.008, 0.017), sphere(p, [e[0] + 0.012 * sin(a), e[1] - 0.004, 0.034], 0.011)); } return d; };
export const antefijaApolo = (p) => {
  const q = [p[0] / 1.18, (p[1] - 0.215) / 1.18, (p[2] - 0.03) / 1.05], a = atan2(q[0], q[1]);
  let d = min(losa(p, 0.2, 0.44), roundBox(p, [0, 0.02, 0.012], [0.2, 0.02, 0.022], 0.006));
  let c = smin(face([q[0], q[1], q[2]], { woman: 1, smile: 0.6, seed: 5 }) * 1.05, 9, 0.001); c = smax(c, -ellipsoid([q[0], q[1], q[2]], [0, -0.0585, 0.1], [0.021, 0.0135, 0.03]), 0.004); c = max(c, 0.0 - p[2], -0.112 - q[1]);
  let curls = 9; for (let i = 0; i < 17; i++) { const t = -2.45 + (i * 4.9) / 16, R = 0.1 + 0.012 * (i % 2), y = cos(t) * R * 1.12 + 0.012, x = sin(t) * R, u = [q[0] - x, q[1] - y, q[2] - 0.045 - 0.02 * cos(t)], r = hypot(u[0], u[1]); curls = min(curls, max(r - 0.027, abs(u[2]) - 0.026) - 0.006 * sin(r * 420 - atan2(u[1], u[0]))); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) curls = min(curls, hypot(q[0] - s * (0.092 + 0.006 * sin(q[1] * 130 + i)) - s * i * 0.013, q[2] - 0.045 + i * 0.012, max(0, abs(q[1] + 0.085) - 0.06)) - 0.013);
  const laurel = hypot(hypot(q[0], q[1] - 0.012) - 0.083, (q[2] - 0.078) * 0.8, max(0, 0.02 - q[1])) - 0.007 - 0.007 * abs(sin(a * 9));
  d = smin(d, min(c, curls * 1.05, laurel), 0.006); d = smin(d, min(palma(p, -0.13, 0.06, 0.07, 5, -0.5), palma(p, 0.13, 0.06, 0.07, 5, 0.5)), 0.006); return smin(d, palma(p, 0, 0.345, 0.055, 5, 0), 0.006);
};
// Antefija de la Victoria sobre el orbe entre dos capricornios.
export const antefijaVictoria = (p) => {
  let d = min(losa(p, 0.2, 0.44), roundBox(p, [0, 0.02, 0.012], [0.2, 0.02, 0.022], 0.006));
  const s = 0.155, v = (f) => f([p[0] / s, (p[1] - 0.115) / s, (p[2] - 0.022) / s]) * s; d = smin(d, min(v(alada), v((q) => pluma([q[0], q[1], q[2] - 0.17])), v(corona)), 0.006); d = smin(d, sphere(p, [0, 0.09, 0.024], 0.028), 0.004);
  const x = abs(p[0]) - 0.115, y = p[1] - 0.1, q = [x, y, p[2] - 0.026]; // cuerpo de cabra con cola de pez enroscada
  let c = capsule(q, [-0.03, 0.02, 0], [0.025, 0, 0], 0.021, 0.018); c = smin(c, capsule(q, [-0.035, 0.025, 0], [-0.042, 0.065, 0.004], 0.013, 0.012), 0.012); c = smin(c, capsule(q, [-0.04, 0.07, 0.006], [-0.062, 0.058, 0.008], 0.012, 0.007), 0.006); c = min(c, capsule(q, [-0.038, 0.08, 0.006], [-0.012, 0.105, 0.002], 0.006, 0.003), capsule(q, [-0.035, 0.008, 0.004], [-0.065, -0.015, 0.006], 0.008, 0.006), capsule(q, [-0.03, 0.005, 0], [-0.045, -0.035, 0.003], 0.008, 0.006));
  const t = hypot(x - 0.035, y - 0.03); c = smin(c, max(hypot(t - 0.032, q[2]) - 0.012, -(x - 0.02)), 0.008); c = min(c, capsule(q, [0.03, 0.065, 0], [0.012, 0.09, 0], 0.01, 0.014)); return smin(d, c, 0.005);
};
// Friso de guirnaldas y bucráneos, un metro que se repite.
export const guirnalda = (p) => {
  const x = p[0], y = p[1], z = p[2], u = abs(x), gy = 0.14 - 0.3 * (1 - (2 * u - 1) ** 2) * 0 - 0.27 * sin(PI * (u < 0.5 ? 0.5 - abs(0.5 - (0.5 + x)) : 0)) ** 0.8;
  const k = 0.5 - u, th = 0.03 + 0.045 * sin(PI * clamp(0.5 - u + 0.0)) ** 1; void k; void gy;
  const c = 0.15 - 0.24 * cos(x * PI) ** 0.9 * (u < 0.5 ? 1 : 0); let g = hypot((y - c) / sqrt(1 + (0.6 * sin(x * PI)) ** 2), z - 0.012) - (0.028 + 0.034 * max(0, cos(x * PI))); void th;
  g -= 0.012 * (1 - 1.5 * cells(x * 26, y * 26, z * 20)); let d = g;
  const e = [0.5 - u, y - 0.13, z - 0.015]; let b = smin(ellipsoid(e, [0, 0.03, 0], [0.058, 0.055, 0.04]), ellipsoid(e, [0, -0.06, 0], [0.03, 0.075, 0.03]), 0.03); b = smax(b, -sphere(e, [0.028, 0.03, 0.036], 0.017), 0.006); b = smin(b, smin(capsule(e, [0.035, 0.07, 0], [0.095, 0.085, 0], 0.016, 0.013), capsule(e, [0.095, 0.085, 0], [0.11, 0.15, 0], 0.013, 0.004), 0.01), 0.01); b = min(b, max(hypot(e[0] - 0.075 - 0.01 * sin(y * 40), e[2] + 0.005) - 0.009, y - 0.17, -0.2 - y));
  d = smin(d, b, 0.008); const f = [x, y - 0.12, z - 0.012], r = hypot(f[0], f[1]); d = min(d, max(r - 0.05 - 0.012 * cos(atan2(f[1], f[0]) * 8), abs(f[2]) - 0.022 + r * 0.25)); return min(d, z + 0.004);
};
const paloma = (p) => { let d = ellipsoid(p, [0, 0.105, -0.01], [0.05, 0.052, 0.095]); d = smin(d, capsule(p, [0, 0.13, 0.055], [0, 0.185, 0.085], 0.032, 0.02), 0.03); d = smin(d, sphere(p, [0, 0.2, 0.092], 0.023), 0.012); d = min(d, capsule(p, [0, 0.198, 0.11], [0, 0.19, 0.132], 0.007, 0.002)); d = smin(d, capsule([p[0], p[1] * 1.8 - 0.1, p[2]], [0, 0.07, -0.08], [0, 0.055, -0.18], 0.028, 0.034) * 0.6, 0.02); return min(d, capsule([abs(p[0]), p[1], p[2]], [0.02, 0.07, 0.01], [0.022, 0.0, 0.02], 0.006, 0.005)); };

const terracota = (p, ao) => { const r = hypot(p[0] / 1.18, (p[1] - 0.225) / 1.18), rostro = p[2] > 0.06 && r < 0.085; const base = rostro ? [0.97, 0.68, 0.5] : p[2] < 0.028 ? [0.72, 0.3, 0.2] : [0.93, 0.55, 0.3]; void ao; const x = abs(p[0] / 1.18), y = (p[1] - 0.215) / 1.18, ojo = rostro ? smooth(1.25, 0.85, hypot((x - 0.0305) / 0.0135, y / 0.0062)) : 0, pupila = rostro ? smooth(1.2, 0.8, hypot(x - 0.0305, y) / 0.0052) : 0, ceja = rostro ? smooth(1.3, 0.7, abs(y - 0.021) / 0.0035) * smooth(0.02, 0.016, abs(x - 0.03)) : 0, boca = rostro ? smooth(1.3, 0.95, hypot(x / 0.026, (y + 0.058) / 0.017)) : 0;
  return base.map((v, i) => { let c = v * (0.94 + 0.12 * noise(p[0] * 30, p[1] * 30, 2)); c = mix(c, [0.62, 0.16, 0.12][i], boca * 0.85); c = mix(c, [0.95, 0.88, 0.76][i], ojo); c = mix(c, [0.25, 0.12, 0.08][i], max(pupila, ceja * 0.8)); return c; }); };
const jobs = {
  ecuestre: [ecuestre, [-0.75, -0.02, -1.35, 0.75, 2.75, 1.5], 0.012, [20000, 5200, 800], 0.22],
  victoria: [victoria, [-0.76, -0.07, -0.46, 0.76, 2.05, 0.5], 0.0115, [11000, 2600, 420], 0.12],
  antefija: [antefijaApolo, [-0.24, -0.02, -0.03, 0.24, 0.47, 0.18], 0.0036, [15000, 2600, 260, 40], 0.035, terracota],
  antefija2: [antefijaVictoria, [-0.24, -0.02, -0.03, 0.24, 0.47, 0.13], 0.0036, [13000, 2400, 240, 40], 0.03, terracota],
  guirnalda: [(p) => max(guirnalda(p), abs(p[0]) - 0.5, abs(p[1]) - 0.31, -0.02 - p[2]), [-0.52, -0.33, -0.03, 0.52, 0.33, 0.09], 0.0062, [6500, 1300, 90], 0.05],
  paloma: [paloma, [-0.09, -0.01, -0.22, 0.09, 0.24, 0.15], 0.0055, [1500, 300, 70], 0.04, (p) => { const g = 0.75 + 0.25 * noise(p[0] * 40, p[1] * 40, p[2] * 20); return p[1] < 0.06 ? [0.8, 0.32, 0.22] : p[2] < -0.12 ? [0.32, 0.34, 0.4] : p[1] > 0.145 ? [0.36 * g, 0.42 * g, 0.5 * g] : [0.66 * g, 0.68 * g, 0.74 * g]; }],
};
export const reliefs = Object.keys(jobs);
export function carveRelief(name) {
  const [sdf, box, cell, budget, reach, paint] = jobs[name]; let g = mesh(sdf, box, cell);
  if (name === 'guirnalda' || name.startsWith('antefija')) { const keep = [], z0 = name === 'guirnalda' ? -0.012 : -0.026; for (let i = 0; i < g.index.length; i += 3) { const t = [0, 1, 2].map((k) => g.index[i + k]); if (t.every((v) => g.pos[v * 3 + 2] > z0)) keep.push(...t); } g = { pos: g.pos, index: Uint32Array.from(keep) }; }
  return { joints: null, lods: budget.map((n) => { g = simplify(g, n); const l = { ...g, ...shade(sdf, g, { reach, e: cell * 0.35 }) }; if (paint) { l.color = new Float32Array(l.pos.length); for (let i = 0; i < l.pos.length; i += 3) l.color.set(paint([l.pos[i], l.pos[i + 1], l.pos[i + 2]]), i); } return l; }) };
}
