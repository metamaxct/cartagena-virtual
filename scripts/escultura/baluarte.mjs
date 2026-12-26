// Gente de la muralla de Carlos III, hacia 1775: quien bate la cal, quien lleva el mortero y quien comprueba la hilada. Figuras inventadas: ninguna es un retrato.
import { capsule } from './taller.mjs';
import { carve, agarre, pz } from './palacio-figuras.mjs';
import { fig, camisa, chambergo, panuelo } from './arsenal.mjs';
const { max, min, hypot, abs } = Math, add = (a, b) => a.map((v, i) => v + b[i]), palo = [0.52, 0.38, 0.24], hierro = [0.16, 0.16, 0.17];
// Batidera: mango largo que cruza las dos manos y baja hasta la artesa, con pala de hierro
const batidera = (B) => { const g = agarre(B, 1), h = agarre(B, 0), f = [0.02, 0.2, 1.42], u = f.map((v, i) => v - h[i]), l = hypot(...u), k = u.map((v) => v / l), a = g.map((v, i) => v - k[i] * 0.22); pz(B, 'mango', palo, (p) => min(capsule(p, a, h, 0.015), capsule(p, h, f, 0.015)), [a, h, f], { m: 0.04, tris: 130, bone: 'chest', arm: 1, cell: 0.007 }); pz(B, 'pala', hierro, (p) => max(abs(p[2] - f[2] - 0.35 * (p[1] - f[1])) - 0.007, abs(p[0] - f[0]) - 0.1, abs(p[1] - f[1] + 0.02) - 0.08), [add(f, [-0.12, -0.13, -0.07]), add(f, [0.12, 0.09, 0.07])], { tris: 50, bone: 'chest', arm: 1, cell: 0.006 }); };
const largo = { lean: 0.26, step: 0.16, armL: [[0.26, 1.08, 0.2], [0.08, 0.92, 0.46]], armR: [[-0.29, 1.12, 0.0], [-0.1, 1.04, 0.2]], dir: [[-0.5, -0.4, 0.7], [0.5, -0.3, 0.8]], palm: [[0, 0.7, -0.4], [0, -0.7, 0.4]], curl: [0.95, 0.95] };
// Cubo de madera colgado del brazo derecho
const cubo = (B) => { const g = agarre(B, 1), c = add(g, [0, -0.36, 0]); pz(B, 'cubo', (p) => (abs(p[1] - c[1] - 0.06) < 0.012 || abs(p[1] - c[1] + 0.08) < 0.012 ? hierro : p[1] > c[1] + 0.09 && hypot(p[0] - c[0], p[2] - c[2]) < 0.11 ? [0.82, 0.78, 0.68] : [0.5, 0.35, 0.21]), (p) => { const y = p[1] - c[1], r = hypot(p[0] - c[0], p[2] - c[2]), R = 0.12 + 0.12 * (y + 0.14) * 0.5; return min(max(abs(r - R) - 0.009, abs(y) - 0.14), max(r - R, abs(y + 0.0) - 0.1)); }, [add(c, [-0.17, -0.16, -0.17]), add(c, [0.17, 0.16, 0.17])], { tris: 240, bone: 'foreR', arm: 1, cell: 0.007 }); pz(B, 'asa', hierro, (p) => { const y = p[1] - c[1] - 0.12, x = p[2] - c[2]; return max(hypot(hypot(x / 0.13, y / 0.24) * 0.17 - 0.17, p[0] - c[0]) - 0.007, -y); }, [add(c, [-0.02, 0.11, -0.16]), add(c, [0.02, 0.4, 0.16])], { tris: 90, bone: 'foreR', arm: 1, cell: 0.004 }); };
// Escuadra de hierro en las dos manos
const escuadra = (B) => { const g = agarre(B, 1), h = agarre(B, 0), t = add(g, [0, 0.42, 0.02]); pz(B, 'escuadra', hierro, (p) => { const d = (a, b) => { const q = capsule(p, a, b, 0.018); return max(q, abs(p[2] - (a[2] + ((b[2] - a[2]) * min(1, max(0, (p[0] - a[0]) / (b[0] - a[0] || 1))))) - 0.0) - 0.006); }; return min(d(add(g, [-0.05, 0, 0]), add(h, [0.1, 0, 0])), capsule(p, g, t, 0.013)); }, [g, h, t], { m: 0.12, tris: 120, bone: 'chest', arm: 1, cell: 0.005 }); };
const dos = { armL: [[0.26, 1.13, 0.1], [0.12, 1.1, 0.34]], armR: [[-0.26, 1.13, 0.1], [-0.12, 1.1, 0.34]], dir: [[-0.4, 0.1, 0.9], [0.4, 0.1, 0.9]], palm: [[0, 0.9, 0], [0, 0.9, 0]], curl: [0.9, 0.9] };
const defs = {
  w_ba_batidera: () => fig({ seed: 2001, beard: 0.6, mustache: 0.6, ...largo }, camisa, chambergo, batidera),
  w_ba_batidera2: () => fig({ seed: 2002, hair: 'gris', old: 0.6, mustache: 0.8, ...largo, lean: 0.3 }, camisa, panuelo([0.36, 0.2, 0.17]), batidera),
  w_ba_cubo: () => fig({ seed: 2003, mustache: 0.4, armR: [[-0.3, 1.1, 0.0], [-0.3, 0.86, 0.1]], dir: [null, [0, -1, 0.1]], palm: [null, [1, 0, 0]], curl: [0.4, 0.95] }, camisa, panuelo(), cubo),
  w_ba_escuadra: () => fig({ seed: 2004, beard: 0.4, mustache: 0.9, ...dos }, camisa, chambergo, escuadra),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 8500, [2000, 400, 120])]));
