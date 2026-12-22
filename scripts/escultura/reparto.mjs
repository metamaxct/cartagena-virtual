// Reparto del Teatro: postura, ropa y accesorios de cada figura.
import { tube, V } from './figuras.mjs';
import { capsule, roundBox, sphere, ellipsoid, smin, smax, clamp, noise } from './taller.mjs';
const { sin, cos, abs, max, min, hypot, atan2 } = Math;
const lap = { L: [[0.235, 0.32, 0.05], [0.11, 0.21, 0.27]], R: [[-0.235, 0.32, 0.05], [-0.1, 0.21, 0.27]] };
const wood = [0.42, 0.25, 0.13], gold = [0.86, 0.62, 0.22], purple = [0.42, 0.07, 0.17], bronze = [0.62, 0.42, 0.2];

export const crowd = {
  togado: { sit: 1, hair: 'corto', armL: lap.L, armR: lap.R, palmL: [0, -1, 0], palmR: [0, -1, 0], mantle: 'toga', clavus: 1, border: purple, seed: 1, smile: 0.4 },
  manto: { sit: 1, hair: 'bucles', armL: [[0.25, 0.31, 0.03], [0.17, 0.2, 0.26]], armR: [[-0.24, 0.3, 0.07], [-0.13, 0.2, 0.33]], palmL: [0, -1, 0], palmR: [0, -1, 0], mantle: 'manto', lean: 0.08, seed: 2, smile: 0.9, tunic: { sleeve: 0.8 } },
  matrona: { sit: 1, woman: 1, hair: 'trenza', armL: [[0.2, 0.32, 0.06], [0.07, 0.22, 0.27]], armR: [[-0.2, 0.32, 0.06], [-0.05, 0.23, 0.28]], palmL: [0, -1, 0], palmR: [0, -1, 0], mantle: 'palla', border: gold, seed: 3, smile: 0.9, tunic: { hem: -0.36, sleeve: 0.7 } },
  velada: { sit: 1, woman: 1, hair: 'recogido', hood: 'velo', armL: [[0.2, 0.32, 0.06], [0.08, 0.24, 0.25]], armR: [[-0.2, 0.33, 0.08], [-0.03, 0.42, 0.2]], palmL: [0, -1, 0], palmR: [0.6, 0, -1], mantle: 'palla', seed: 4, tunic: { hem: -0.36 } },
  joven: { sit: 1, hair: 'bucles', armL: [[0.24, 0.3, 0.12], [0.14, 0.17, 0.36]], armR: [[-0.24, 0.3, 0.12], [-0.14, 0.17, 0.36]], palmL: [0, -1, 0], palmR: [0, -1, 0], lean: 0.2, seed: 5, smile: 1.2, tunic: { hem: 0.03, sleeve: 0.55 }, legs: { spread: 0.17 } },
  anciano: { sit: 1, hair: 'calvo', beard: 1, old: 1, armL: lap.L, armR: [[-0.2, 0.28, 0.17], [-0.05, 0.53, 0.19]], palmL: [0, -1, 0], palmR: [0.2, 0.3, -1], curlR: 0.8, mantle: 'manto', lean: 0.12, seed: 6, smile: 0 },
  capote: { sit: 1, hair: 'corto', beard: 1, armL: lap.L, armR: lap.R, palmL: [0, -1, 0], palmR: [0, -1, 0], mantle: 'capa', mantleHem: -0.05, seed: 7, smile: 0.2 },
};

const staff = (hand, bones, h = 1.75, r = 0.013) => ({ name: 'baston', bones, c: [hand[0], h / 2, hand[2]], r: h / 2 + 0.1, color: wood, sdf: (p) => min(capsule(p, [hand[0], 0.02, hand[2]], [hand[0], h, hand[2]], r) + 0.002 * noise(p[1] * 20, 1, 1), sphere(p, [hand[0], h, hand[2]], 0.026)) });
const walkL = [[0.245, 1.12, -0.02], [0.24, 0.9, 0.12]], walkR = [[-0.245, 1.12, -0.02], [-0.24, 0.9, 0.12]];

export const players = {
  // Protagonista: máscara trágica, túnica talar y manto carmesí.
  tragico: { mask: 'tragica', onkos: 0.075, armR: [[-0.36, 1.21, 0.1], [-0.56, 1.3, 0.25]], armL: [[0.27, 1.14, 0.03], [0.21, 1.1, 0.27]], palmR: [0.2, 1, 0.3], palmL: [-1, 0.2, 0], curlR: 0.12, curlL: 0.6, mantle: 'manto', border: gold, trim: gold, sash: gold, fall: 0.55, seed: 11, tunic: { hem: 0.06, sleeve: 1.2 }, legs: { step: 0.05 }, box: [-0.74, -0.02, -0.4, 0.62, 1.62, 0.6] },
  heroina: { mask: 'tragica', woman: 1, onkos: 0.05, maskColor: [0.97, 0.91, 0.82], armR: [[-0.29, 1.17, 0.12], [-0.16, 1.3, 0.28]], armL: [[0.34, 1.2, 0.09], [0.49, 1.34, 0.22]], palmR: [0.5, 0.2, -1], palmL: [-0.2, 1, 0.2], curlR: 0.25, curlL: 0.1, mantle: 'palla', mantleArm: 0.35, border: gold, trim: [0.2, 0.3, 0.5], seed: 12, tunic: { hem: 0.05, sleeve: 1.2 } },
  mensajero: { mask: 'comica', maskColor: [0.82, 0.5, 0.33], onkos: 0.02, armR: [[-0.27, 1.16, 0.09], [-0.3, 1.2, 0.33]], armL: [[0.26, 1.13, 0], [0.24, 0.92, 0.14]], palmR: [1, 0, 0], palmL: [-1, 0, 0], curlR: 0.95, mantle: 'capa', mantleHem: 0.72, seed: 13, tunic: { hem: 0.5, sleeve: 0.6 }, trim: [0.5, 0.12, 0.08], props: (J) => [staff([J.WR[0] + 0.03, 0, J.WR[2] + 0.055], 'armR')] },
  corista: { mask: 'tragica', maskColor: [0.88, 0.7, 0.5], woman: 1, onkos: 0.01, armR: [[-0.31, 1.2, 0.08], [-0.38, 1.4, 0.24]], armL: [[0.3, 1.18, 0.08], [0.33, 1.3, 0.28]], palmR: [0.7, 0.2, 0.5], palmL: [-0.7, 0.2, 0.5], curlR: 0.12, curlL: 0.12, mantle: 'manto', mantleArm: 0.2, seed: 14, tunic: { hem: 0.07, sleeve: 0.8 }, sash: [0.75, 0.3, 0.16], legs: { step: 0.07 } },
  flautista: { hair: 'corto', wreath: [0.35, 0.45, 0.16], smile: 0, armR: [[-0.27, 1.19, 0.13], [-0.11, 1.33, 0.32]], armL: [[0.27, 1.19, 0.13], [0.11, 1.33, 0.32]], dirR: [0.45, 0.35, 0.5], dirL: [-0.45, 0.35, 0.5], palmR: [0.3, 1, -0.2], palmL: [-0.3, 1, -0.2], curlR: 0.75, curlL: 0.75, tunic: { hem: 0.1, sleeve: 1.2 }, trim: gold, sash: [0.55, 0.12, 0.1], seed: 15,
    props: (J) => { const m = V.add(J.head, [0, -0.056, 0.1]), pipe = (s) => tube([m, V.add(m, [s * 0.13, -0.13, 0.42])], [0.007, 0.014]); return [{ name: 'tibias', bones: 'head', c: V.add(m, [0, -0.07, 0.2]), r: 0.32, color: [0.86, 0.72, 0.48], fine: true, sdf: (p) => { const d = min(pipe(1)(p), pipe(-1)(p)); return d - 0.0025 * (sin(p[2] * 105) > 0.75 ? 1 : 0); } }]; } },
  citarista: { woman: 1, hair: 'recogido', smile: 0.6, armL: [[0.26, 1.13, 0.04], [0.16, 1.24, 0.24]], armR: [[-0.26, 1.13, 0.07], [-0.02, 1.16, 0.31]], palmL: [-0.4, 0, 1], palmR: [0.2, 0, -1], dirL: [-0.2, 1, 0.15], curlL: 0.3, curlR: 0.5, mantle: 'palla', mantleArm: 0.3, border: gold, seed: 16, tunic: { hem: 0.06, sleeve: 0.75 }, props: (J) => [lyre([0.13, 1.2, 0.235], 'torso')] },
  timpano: { hair: 'bucles', wreath: [0.35, 0.45, 0.16], smile: 1.1, armL: [[0.31, 1.22, 0.1], [0.27, 1.42, 0.27]], armR: [[-0.3, 1.17, 0.13], [-0.09, 1.33, 0.32]], palmL: [-1, 0, 0.2], palmR: [1, 0.1, 0.1], dirR: [0.5, 0.7, 0.2], curlL: 0.6, curlR: 0.1, tunic: { hem: 0.45, sleeve: 0.6 }, sash: [0.2, 0.35, 0.36], trim: [0.55, 0.12, 0.1], seed: 17,
    props: (J) => { const c = [0.16, 1.5, 0.31], n = V.norm([1, 0.1, -0.1]); return [{ name: 'pandero', bones: 'armL', c, r: 0.2, color: [0.9, 0.79, 0.6], fine: true, sdf: (p) => { const q = V.sub(p, c), h = V.dot(q, n), r = Math.sqrt(max(0, V.dot(q, q) - h * h)); const skin = max(r - 0.145, abs(h) - 0.004), rim = max(abs(r - 0.148) - 0.006, abs(h) - 0.026); return min(skin, rim) - 0.002; } }]; } },
  // Paseantes y servicio
  paseante: { hair: 'corto', smile: 0.3, armL: [[0.27, 1.13, 0.02], [0.2, 1.08, 0.24]], armR: walkR, palmL: [-1, 0.3, 0], palmR: [1, 0, 0], curlL: 0.6, mantle: 'toga', mantleHem: 0.16, clavus: 1, border: purple, fall: 0.5, seed: 21, tunic: { hem: 0.12 } },
  dama: { woman: 1, hair: 'trenza', smile: 0.6, armL: [[0.23, 1.14, 0.03], [0.12, 1.1, 0.23]], armR: [[-0.23, 1.13, 0], [-0.2, 0.92, 0.13]], palmL: [-1, 0.2, 0], palmR: [1, 0, 0], curlL: 0.6, mantle: 'palla', mantleHem: 0.3, border: gold, fall: 0.35, seed: 22, tunic: { hem: 0.05, sleeve: 0.7 } },
  aguador: { hair: 'bucles', beard: 1, smile: 0.2, armR: [[-0.3, 1.45, 0.06], [-0.2, 1.62, 0.02]], armL: walkL, palmR: [1, 0, 0], palmL: [-1, 0, 0], curlR: 0.4, seed: 23, tunic: { hem: 0.5, sleeve: 0.5 },
    props: () => [{ name: 'anfora', bones: 'torso', c: [-0.155, 1.66, -0.06], r: 0.36, color: [0.76, 0.42, 0.24], fine: true, sdf: (p) => { const q = [p[0] + 0.155, p[1] - 1.66, p[2] + 0.06], a = q[2] * 0.5 + q[1] * 0.866, r = hypot(q[0], q[1] * 0.5 - q[2] * 0.866), R = a > 0.12 ? 0.045 + 0.9 * max(0, a - 0.24) * 0.2 : 0.112 * Math.sqrt(max(0, 1 - ((a + 0.07) / 0.235) ** 2)) + 0.012; const body = max((r - R) * 0.75, abs(a) - 0.3); const h = hypot(hypot(abs(q[0]) - 0.055, a - 0.13) - 0.055, q[1] * 0.5 - q[2] * 0.866) - 0.011; return smin(body, h, 0.01); } }] },
  vendedor: { hair: 'corto', smile: 1, talk: 1, armL: [[0.27, 1.12, 0.06], [0.2, 1.08, 0.3]], armR: [[-0.27, 1.12, 0.06], [-0.2, 1.08, 0.3]], palmL: [0, 1, 0], palmR: [0, 1, 0], curlL: 0.25, curlR: 0.25, sash: [0.8, 0.72, 0.55], seed: 24, tunic: { hem: 0.47, sleeve: 0.5 },
    props: () => [{ name: 'cesto', bones: 'torso', c: [0, 1.15, 0.4], r: 0.3, color: [0.72, 0.52, 0.28], fine: true, sdf: (p) => { const q = [p[0], p[1] - 1.12, p[2] - 0.4], r = hypot(q[0] / 1.35, q[2]); const wall = max(abs(r - 0.135 - 0.25 * q[1] * 0.4) - 0.006, abs(q[1]) - 0.05), base = max(r - 0.135, abs(q[1] + 0.045) - 0.006); return min(wall, base) * 0.8 - 0.003 * sin(atan2(q[0], q[2]) * 34) * sin(q[1] * 220); } },
      { name: 'fruta', bones: 'torso', c: [0, 1.18, 0.4], r: 0.25, color: [0.72, 0.16, 0.13], fine: true, sdf: (p) => { let d = 9; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.03 * Math.sqrt(i); d = min(d, sphere(p, [r * 1.3 * cos(a), 1.165 - r * 0.15, 0.4 + r * sin(a)], 0.029)); } return d; } }] },
  acomodador: { hair: 'corto', smile: 0.2, armR: [[-0.33, 1.2, 0.09], [-0.5, 1.3, 0.24]], armL: walkL, palmR: [0, 1, 0.2], palmL: [-1, 0, 0], curlR: 0.1, seed: 25, tunic: { hem: 0.48, sleeve: 0.6 }, clavus: 1 },
};
function lyre(c, bones) {
  return { name: 'citara', bones, c: [c[0], c[1] + 0.1, c[2]], r: 0.4, color: [0.66, 0.4, 0.17], fine: true, sdf: (p) => {
    const x = abs(p[0] - c[0]), y = p[1] - c[1], z = p[2] - c[2];
    let d = roundBox([x, y, z], [0, -0.06, 0], [0.12 + 0.12 * clamp(y + 0.06, -0.08, 0.08), 0.09, 0.02], 0.02);
    d = smin(d, max(tube([[0.11, 0, 0], [0.15, 0.12, 0], [0.135, 0.24, 0], [0.155, 0.33, 0]], 0.014)([x, y, z]), abs(z) - 0.012), 0.015);
    d = min(d, capsule([x, y, z], [0, 0.265, 0], [0.18, 0.265, 0], 0.011));
    if (z > -0.02 && x < 0.08) { const s = Math.round(x / 0.02) * 0.02; d = min(d, capsule([x, y, z], [s, -0.08, 0.02], [s, 0.265, 0.014], 0.0024)); }
    return d;
  } };
}
// Estatuas de mármol del frente y relieves
export const statues = {
  apolo: { ...players.citarista, woman: 0, hair: 'bucles', wreath: [1, 1, 1], smile: 0, tunic: { hem: 0.05, sleeve: 0.6 }, seed: 31 },
  musa: { woman: 1, hair: 'recogido', smile: 0, armL: [[0.23, 1.14, 0.02], [0.13, 1.1, 0.22]], armR: [[-0.25, 1.16, 0.05], [-0.12, 1.3, 0.2]], palmL: [-1, 0.2, 0], palmR: [0.5, 0, -1], curlL: 0.7, mantle: 'palla', mantleArm: 0.6, mantleHem: 0.32, fall: 0.5, seed: 32, tunic: { hem: 0.04, sleeve: 0.7 }, legs: { step: 0.05 } },
  togado: { hair: 'corto', smile: 0, armL: [[0.27, 1.13, 0.02], [0.2, 1.1, 0.25]], armR: [[-0.3, 1.17, 0.08], [-0.33, 1.2, 0.33]], palmL: [-1, 0.3, 0], palmR: [0, 1, 0], curlL: 0.8, curlR: 0.3, mantle: 'toga', mantleHem: 0.16, fall: 0.6, seed: 33, tunic: { hem: 0.1 }, legs: { step: 0.05 } },
};
export { lyre, bronze, wood, gold };
