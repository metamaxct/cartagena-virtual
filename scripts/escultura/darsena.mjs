// Gente de la dársena del Arsenal: canteros y quien maneja la cuchara del pontón, hacia 1754; marinería de hoy en ropa de faena, sin insignias. Figuras inventadas: ninguna es un retrato.
// tela = camisa o ropa de faena; manto = calzón.
import { capsule } from './taller.mjs';
import { carve, agarre, pz } from './palacio-figuras.mjs';
import { fig as figA, camisa, chambergo, panuelo, mazo, hierroCala, vara } from './arsenal.mjs';
import { fig as figM, mono, faena } from './castillitos.mjs';
const { max, min, hypot, abs } = Math, add = (a, b) => a.map((v, i) => v + b[i]), palo = [0.52, 0.38, 0.24], hierro = [0.13, 0.13, 0.14], cabo = [0.68, 0.58, 0.42];
const cincelar = { armL: [[0.24, 1.12, 0.14], [0.06, 1.0, 0.34]], armR: [[-0.29, 1.22, 0.08], [-0.2, 1.28, 0.32]], dir: [[-0.5, -0.4, 0.7], [0.3, 0.1, 0.9]], palm: [[-0.4, -0.6, 0], [0.8, 0, 0]], curl: [0.95, 0.95] };
const llana = (B) => { const g = vara(B, 1, [0, 0, -0.04], [0, 0, 0.09], 0.012, palo, 'mango'), c = add(g, [0, -0.03, 0.18]); pz(B, 'llana', [0.5, 0.51, 0.52], (p) => max(abs(p[1] - c[1]) - 0.004, abs(p[0] - c[0]) - 0.055 * min(1, max(0, 1 - (p[2] - c[2]) / 0.11)), abs(p[2] - c[2]) - 0.1), [add(c, [-0.07, -0.02, -0.11]), add(c, [0.07, 0.02, 0.11])], { tris: 40, bone: 'foreR', arm: 1, cell: 0.004 }); };
// Palo largo de la cuchara: cruza las dos manos y baja hacia el agua
const cuchara = (B) => { const g = agarre(B, 1), h = agarre(B, 0), u = h.map((v, i) => v - g[i]), l = hypot(...u), k = u.map((v) => v / l), a = g.map((v, i) => v - k[i] * 0.7), b = h.map((v, i) => v + k[i] * 1.5); pz(B, 'palo', palo, (p) => capsule(p, a, b, 0.02), [a, b], { m: 0.04, tris: 120, bone: 'chest', arm: 1, cell: 0.008 }); void hierro; };
const amarra = (B) => { const g = agarre(B, 1), h = agarre(B, 0), m = g.map((v, i) => (v + h[i]) / 2); pz(B, 'amarra', cabo, (p) => { let d = 9; for (let i = 0; i < 4; i++) { const c = add(m, [(i - 1.5) * 0.03, -0.12, 0]), r = hypot(p[1] - c[1], (p[2] - c[2]) * 1.2); d = min(d, max(abs(r - 0.13) - 0.014, abs(p[0] - c[0]) - 0.014)); } return d; }, [add(m, [-0.09, -0.29, -0.16]), add(m, [0.09, 0.05, 0.16])], { tris: 320, bone: 'chest', arm: 1, cell: 0.006 }); };
const manos2 = { armL: [[0.26, 1.13, 0.1], [0.07, 1.12, 0.33]], armR: [[-0.26, 1.13, 0.1], [-0.07, 1.12, 0.33]], dir: [[-0.5, 0.1, 0.8], [0.5, 0.1, 0.8]], palm: [[-0.4, 0.8, 0], [0.4, 0.8, 0]], curl: [0.8, 0.8] };
const espalda = { armL: [[0.25, 1.12, -0.07], [0.05, 0.98, -0.2]], armR: [[-0.25, 1.12, -0.07], [-0.05, 1.0, -0.21]], dir: [[-0.9, -0.2, 0], [0.9, -0.1, 0]], palm: [[0, 0, -1], [0, 0, -1]] };
const defs = {
  w_da_cantero: () => figA({ seed: 1901, lean: 0.24, step: 0.1, beard: 0.7, mustache: 0.8, ...cincelar }, camisa, chambergo, mazo, hierroCala),
  w_da_cantero2: () => figA({ seed: 1902, lean: 0.28, step: 0.12, hair: 'gris', old: 0.7, mustache: 0.6, ...cincelar }, camisa, panuelo([0.42, 0.2, 0.16]), mazo, hierroCala),
  w_da_albanil: () => figA({ seed: 1903, lean: 0.42, step: 0.14, mustache: 0.5, armR: [[-0.25, 1.0, 0.3], [-0.16, 0.86, 0.52]], armL: [[0.26, 1.0, 0.26], [0.2, 0.84, 0.44]], dir: [[0, -0.4, 0.9], [0.1, -0.3, 0.9]], palm: [[0, -1, 0], [0, -1, 0]], curl: [0.3, 0.95] }, camisa, chambergo, llana),
  w_da_cuchara: () => figA({ seed: 1904, lean: 0.26, step: 0.2, beard: 0.6, armL: [[0.24, 1.08, 0.2], [0.06, 0.98, 0.44]], armR: [[-0.28, 1.22, 0.04], [-0.12, 1.24, 0.26]], dir: [[-0.6, -0.2, 0.7], [0.6, -0.2, 0.7]], palm: [[0, -0.6, 0.6], [0, 0.6, -0.6]], curl: [0.95, 0.95] }, camisa, panuelo(), cuchara),
  w_da_marino: () => figM({ seed: 1905 }, mono, faena),
  w_da_marino2: () => figM({ seed: 1906, ...espalda }, mono, faena),
  w_da_amarra: () => figM({ seed: 1907, step: 0.08, ...manos2 }, mono, faena, amarra),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 8500, [2000, 400, 120])]));
