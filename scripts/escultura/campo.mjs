// Gente de la era y mula de tiro para el Campo de Cartagena. Nadie es un retrato.
import { capsule, roundBox, smooth } from './taller.mjs';
import { caballero, carve, pz as pieza, agarre } from './palacio-figuras.mjs';
import { carveBeast } from './foro.mjs';
import { palo } from './escipion.mjs';
const { max, min, abs, hypot } = Math, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), haya = [0.62, 0.48, 0.32], esparto = [0.62, 0.52, 0.34], cuero = [0.3, 0.19, 0.11];
const labriego = { coat: 'blusa', collar: false, hem: 0.84, faja: [4, [0.12, 0.11, 0.12], 1], shoes: { c: esparto }, sleeves: { r: [0.062, 0.048, 0.036] } };
const horca = (B, largo = 1.0) => { const [a, b] = palo(B, 1, [0.14, -0.42, -0.36], [-0.14, 0.42, 0.62], 0.014, haya, 'mango'); const u = add(b, a, -1), l = hypot(...u), d = u.map((v) => v / l); for (const s of [-1.5, -0.5, 0.5, 1.5]) { const p = add(b, d, -0.02), m = add(add(b, d, 0.1), [s * 0.05, 0, 0]), q = add(add(m, d, 0.26), [0, 0.05, 0]); pieza(B, 'pua' + s, haya, (x) => min(capsule(x, p, m, 0.009, 0.008), capsule(x, m, q, 0.008, 0.004)), [p, m, q], { m: 0.03, tris: 60, bone: 'foreR', arm: 1, cell: 0.0056 }); } void largo; };
const defs = {
  l_aventa: () => caballero({ armL: [[0.25, 1.12, 0.12], [0.1, 1.02, 0.34]], armR: [[-0.27, 1.16, 0.08], [-0.17, 1.22, 0.36]], dir: [[-0.5, 0, 0.8], [0.5, 0.2, 0.8]], palm: [[0, 1, 0], [0.3, -0.9, 0]], curl: [0.9, 0.9], lean: 0.12, step: 0.14, seed: 4201, mustache: 0.7, smile: 0, body: labriego }, ['gorra', { t: 3 }], { props: horca }),
  l_trilla: () => caballero({ armL: [[0.25, 1.14, 0.12], [0.11, 1.12, 0.38]], armR: [[-0.25, 1.14, 0.12], [-0.11, 1.14, 0.38]], dir: [[-0.2, 0, 1], [0.2, 0, 1]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.95, 0.95], step: 0.1, seed: 4202, hair: 'gris', old: 1, mustache: 1, smile: 0.2, body: labriego }, ['gorra', { t: 3 }], {}),
};
const mula = { h: 1.42, w: 0.18, l: 1.38, neck: [0.42, 0.32], head: 0.112, thick: 1.35, muzzle: [-0.31, 0.27], snout: 0.6, ear: [0.95, 2.6, 0.45], bone: 0.036, mane: 1, maneColor: [0.12, 0.09, 0.08], coat: [0.36, 0.25, 0.18], pale: [0.66, 0.54, 0.42], nose: [0.7, 0.6, 0.5] };
export const trabajos = { ...Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9000, [2200, 420, 120])])), l_mula: () => carveBeast('burro', mula, 0.0125) }; void roundBox; void smooth; void abs; void max; void cuero;
