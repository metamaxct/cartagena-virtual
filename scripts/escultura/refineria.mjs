// Escombreras hacia 1960: operarios de mono y casco, un ingeniero con el plano y los jabegueros que tiran de la red. Figuras inventadas, sin insignias.
// tela = mono, camisa o jersey; manto = pantalón.
import { capsule, roundBox, smin, smax, sphere } from './taller.mjs';
import { carve, pz, agarre, sombrero } from './palacio-figuras.mjs';
import { fig, mono, manga, gorro } from './castillitos.mjs';
import { hG, mar } from './guerra.mjs';
const { sin, abs, min, max, hypot } = Math, RAW = 4, add = (a, b) => a.map((v, i) => v + b[i]);
const hierro = [0.2, 0.2, 0.21], papel = [0.86, 0.88, 0.9], azul = [0.36, 0.5, 0.66], goma = [0.1, 0.1, 0.1], esparto = [0.6, 0.48, 0.28];
const casco = (c) => (B) => gorro(B, 'casco', RAW, c, (p) => { const y = p[1] - 1.664 - 0.03 * p[2], r = hypot(p[0] / 0.114, y / 0.112, (p[2] + 0.004) / 0.134); return smin(smin(smax((r - 1) * 0.114, -y - 0.006, 0.006), max(abs(y + 0.003) - 0.006, hypot(p[0] / 0.9, p[2] - 0.012) - 0.152, 0.1 - hypot(p[0], p[2])), 0.012), max(abs(p[0]) - 0.012, (r - 1.06) * 0.114, -y), 0.006); }, 420);
const plano = (B) => { const g = agarre(B, 1), h = agarre(B, 0), m = g.map((v, i) => (v + h[i]) / 2 + [0, 0.05, 0.01][i]); pz(B, 'plano', (p) => { const x = p[0] - m[0], y = p[1] - m[1]; return abs(x) < 0.2 && abs(y) < 0.13 && (sin(x * 130) > 0.86 || sin(y * 150) > 0.9) ? azul : papel; }, (p) => { const y = p[1] - m[1], z = p[2] - m[2] + 0.4 * y - 0.014 * sin(p[0] * 12); return max(abs(z) - 0.005, abs(p[0] - m[0]) - 0.23, abs(y) - 0.16); }, [add(m, [-0.25, -0.18, -0.12]), add(m, [0.25, 0.18, 0.12])], { tris: 520, bone: 'chest', arm: 1, cell: 0.006 }); };
const llave = (B) => { const g = agarre(B, 1), a = add(g, [0, -0.1, -0.03]), b = add(g, [0, 0.27, 0.09]); pz(B, 'llave', hierro, (p) => min(capsule(p, a, b, 0.012), max(sphere(p, b, 0.038), -capsule(p, add(b, [0, 0.01, 0]), add(b, [0, 0.08, 0.03]), 0.016))), [a, b], { m: 0.06, tris: 200, bone: 'foreR', arm: 1, cell: 0.005 }); };
// Tramo de cabo o de manguera que pasa por las dos manos y sigue hacia delante y hacia atrás
const tramo = (B, c, r, da, db) => { const g = agarre(B, 1), h = agarre(B, 0); pz(B, 'tramo', c, (p) => smin(capsule(p, add(g, da), g, r), smin(capsule(p, g, h, r), capsule(p, h, add(h, db), r), 0.02), 0.02), [add(g, da), g, h, add(h, db)], { m: 0.05, tris: 260, bone: 'chest', arm: 1, cell: 0.0062 }); };
const lado = { armL: [[0.31, 1.14, 0.14], [0.24, 1.02, 0.42]], armR: [[-0.2, 1.1, 0.16], [0.06, 1.0, 0.28]], dir: [[0, 0.1, 1], [0.6, 0, 0.7]], palm: [[-1, 0, 0], [0.2, -0.6, 0]], curl: [0.95, 0.95] };
const defs = {
  u_casco: () => fig({ seed: 2101, mustache: 0.7, armR: [[-0.33, 1.3, 0.14], [-0.38, 1.52, 0.34]], dir: [null, [-0.1, 0.5, 0.9]], palm: [null, [0.6, -0.4, 0]], curl: [0.4, 0.15] }, mono, casco([0.62, 0.6, 0.55])),
  u_llave: () => fig({ seed: 2102, armR: [[-0.27, 1.13, 0.05], [-0.2, 1.08, 0.28]], dir: [null, [0.1, 0.2, 1]], palm: [null, [1, 0, 0]], curl: [0.4, 0.95] }, mono, casco([0.7, 0.52, 0.16]), llave),
  u_volante: () => fig({ seed: 2103, mustache: 0.9, lean: 0.12, armL: [[0.27, 1.15, 0.12], [0.2, 1.1, 0.4]], armR: [[-0.27, 1.15, 0.12], [-0.2, 1.1, 0.4]], dir: [[-0.2, 0, 1], [0.2, 0, 1]], palm: [[0, -1, 0.2], [0, -1, 0.2]], curl: [0.85, 0.85], step: 0.08 }, mono, casco([0.62, 0.6, 0.55])),
  u_ingeniero: () => fig({ seed: 2104, mustache: 0.6, hair: 'gris', armL: [[0.27, 1.15, 0.12], [0.2, 1.14, 0.36]], armR: [[-0.27, 1.15, 0.12], [-0.2, 1.14, 0.36]], dir: [[-0.2, 0.3, 0.9], [0.2, 0.3, 0.9]], palm: [[-0.6, 0, -0.5], [0.6, 0, -0.5]], curl: [0.8, 0.8] }, manga, casco([0.86, 0.85, 0.8]), plano),
  u_manguera: () => fig({ seed: 2105, lean: 0.14, step: 0.12, ...lado }, mono, casco([0.62, 0.6, 0.55]), (B) => tramo(B, goma, 0.045, [-0.02, -0.12, -0.42], [0.02, 0.06, 0.4])),
  u_jabega: () => hG({ seed: 2106, lean: -0.16, step: 0.16, mustache: 0.9, ...lado }, mar, (B) => sombrero(B, 'boina', { c: [0.07, 0.08, 0.12] }), (B) => tramo(B, esparto, 0.017, [-0.03, -0.1, -0.42], [0.02, 0.0, 0.62])),
  u_jabega2: () => hG({ seed: 2107, lean: -0.13, step: 0.14, hair: 'gris', old: 0.6, beard: 0.6, ...lado }, mar, null, (B) => tramo(B, esparto, 0.017, [-0.03, -0.1, -0.42], [0.02, 0.0, 0.62])),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 8600, [2000, 400, 120])])); void roundBox;
