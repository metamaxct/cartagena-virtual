// Gente del 3 de febrero de 1992 ante la Asamblea Regional: trabajadores, policías y bomberos. Figuras inventadas, sin insignias: ninguna retrata a una persona real.
// tela = mono o cazadora; manto = pantalón o cazadora sobre el mono.
import { capsule, roundBox, smin, smax } from './taller.mjs';
import { carve, pz, agarre, mangas } from './palacio-figuras.mjs';
import { fig, mono, manga, gorro } from './castillitos.mjs';
import { abrigo } from './encuentro.mjs';
const { abs, min, max, hypot, cos, sin } = Math, RAW = 4, MANTO = 3, uno = [1, 1, 1], add = (a, b) => a.map((v, i) => v + b[i]);
const goma = [0.09, 0.09, 0.1], laton = [0.7, 0.55, 0.28], blanco = [0.88, 0.87, 0.83], azul = [0.1, 0.13, 0.24], negro = [0.06, 0.06, 0.07], amarillo = [0.86, 0.72, 0.2], lona = [0.62, 0.55, 0.42];
const casco = (c) => (B) => gorro(B, 'casco', RAW, c, (p) => { const y = p[1] - 1.664 - 0.03 * p[2], r = hypot(p[0] / 0.114, y / 0.112, (p[2] + 0.004) / 0.134); return smin(smin(smax((r - 1) * 0.114, -y - 0.006, 0.006), max(abs(y + 0.003) - 0.006, hypot(p[0] / 0.9, p[2] - 0.012) - 0.152, 0.1 - hypot(p[0], p[2])), 0.012), max(abs(p[0]) - 0.012, (r - 1.06) * 0.114, -y), 0.006); }, 420);
// Casco cerrado hasta la nuca con visera levantada (policía) o ala trasera (bombero)
const cerrado = (c, v) => (B) => { gorro(B, 'casco', RAW, c, (p) => { const y = p[1] - 1.645, r = hypot(p[0] / 0.122, y / 0.135, (p[2] + 0.008) / 0.142), cara = max(0.02 - p[2], abs(p[0]) - 0.085, y - 0.045); return max((r - 1) * 0.12, -y - 0.075 + 0.2 * max(0, p[2]), -cara, -(r - 0.86) * 0.12); }, 520); if (v) gorro(B, 'visera', RAW, v, (p) => { const y = p[1] - 1.745, r = hypot(p[0] / 0.128, (p[1] - 1.645) / 0.142, (p[2] + 0.008) / 0.152); return max(abs(r - 1.03) * 0.13 - 0.004, abs(y) - 0.04, 0.03 - p[2]); }, 160); };
const ala = (c) => (B) => { cerrado(c)(B); gorro(B, 'cresta', RAW, laton, (p) => { const r = hypot((p[1] - 1.645) / 0.135, (p[2] + 0.008) / 0.142); return max(abs(p[0]) - 0.009, abs(r - 1.05) * 0.13 - 0.012, 1.7 - p[1]); }, 160); };
// Cazadora sobre el mono
const cazadora = (o = {}) => (B) => { abrigo(B, { t: MANTO, hem: 0.86, bulto: 0.03, abierto: 1, ...o }); mangas(B, { t: o.t ?? MANTO, c: o.c || uno, r: [0.073, 0.059, 0.047], name: 'mangacaz' }); };
const barra = (B) => { const g = agarre(B, 1), h = agarre(B, 0), a = add(g, [-0.1, 0, 0]), b = add(h, [0.1, 0, 0]); pz(B, 'barra', lona, (p) => capsule(p, a, b, 0.014), [a, b], { m: 0.03, tris: 90, bone: 'chest', arm: 1, cell: 0.005 }); };
const megafono = (B) => { const g = agarre(B, 1), c = add(g, [0.02, 0.06, 0.06]); pz(B, 'megafono', (p) => (p[2] > c[2] + 0.2 ? [0.7, 0.16, 0.12] : blanco), (p) => { const z = p[2] - c[2], R = 0.03 + 0.055 * max(0, z / 0.24) ** 1.6, r = hypot(p[0] - c[0], p[1] - c[1]); return min(max(abs(r - R) - 0.006, abs(z - 0.09) - 0.16), capsule(p, g, add(c, [0, -0.02, 0]), 0.014)); }, [add(c, [-0.11, -0.12, -0.09]), add(c, [0.11, 0.11, 0.27])], { tris: 260, bone: 'foreR', arm: 1, cell: 0.005 }); };
const escudo = (B) => { const g = agarre(B, 0), c = add(g, [-0.02, -0.12, 0.05]); pz(B, 'escudo', (p) => (abs(abs(p[0] - c[0]) - 0.27) < 0.02 || abs(abs(p[1] - c[1]) - 0.5) < 0.02 ? negro : [0.6, 0.66, 0.7]), (p) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2] + 0.55 * x * x; return smax(max(abs(x) - 0.285, abs(y) - 0.515), abs(z) - 0.006, 0.004); }, [add(c, [-0.31, -0.54, -0.08]), add(c, [0.31, 0.54, 0.03])], { tris: 220, bone: 'foreL', arm: 1, cell: 0.009 }); };
// Manguera que pasa por las dos manos; delante acaba en la lanza o sigue
const manguera = (lanza) => (B) => { const g = agarre(B, 1), h = agarre(B, 0), a = add(g, [-0.02, -0.14, -0.4]), b = add(h, lanza ? [0.0, 0.09, 0.1] : [0.02, 0.0, 0.42]); pz(B, 'manguera', lona, (p) => smin(capsule(p, a, g, 0.034), smin(capsule(p, g, h, 0.034), capsule(p, h, b, 0.034), 0.02), 0.02), [a, g, h, b], { m: 0.05, tris: 240, bone: 'chest', arm: 1, cell: 0.0062 }); if (lanza) { const e = add(b, [0.0, 0.27, 0.25]); pz(B, 'lanza', laton, (p) => min(capsule(p, b, e, 0.03, 0.016), capsule(p, add(b, [0, 0, -0.02]), add(b, [0, 0, 0.03]), 0.042)), [b, e], { m: 0.06, tris: 180, bone: 'chest', arm: 1, cell: 0.005 }); } };
const lado = { armL: [[0.31, 1.14, 0.14], [0.24, 1.02, 0.42]], armR: [[-0.2, 1.1, 0.16], [0.06, 1.0, 0.28]], dir: [[0, 0.1, 1], [0.6, 0, 0.7]], palm: [[-1, 0, 0], [0.2, -0.6, 0]], curl: [0.95, 0.95] };
const bolsillos = { armL: [[0.27, 1.12, -0.05], [0.2, 0.945, 0.085]], armR: [[-0.27, 1.12, -0.05], [-0.2, 0.945, 0.085]], dir: [[-0.55, -0.75, 0.1], [0.55, -0.75, 0.1]] };
const sujeta = { armL: [[0.27, 1.16, 0.1], [0.23, 1.16, 0.34]], armR: [[-0.27, 1.16, 0.1], [-0.23, 1.16, 0.34]], dir: [[-0.2, 0.1, 1], [0.2, 0.1, 1]], palm: [[0, -1, 0.2], [0, -1, 0.2]], curl: [0.95, 0.95] };
const cruzados = { armL: [[0.262, 1.135, 0.055], [-0.07, 1.2, 0.215]], armR: [[-0.262, 1.135, 0.055], [0.075, 1.235, 0.245]], dir: [[-0.9, 0.12, 0.1], [0.9, 0.1, -0.1]], palm: [[0, 0.2, -1], [0, 0.2, -1]] };
const antidisturbio = { ...manga, sleeves: { r: [0.07, 0.058, 0.048] } };
const defs = {
  w_as_sujeta: () => fig({ seed: 2801, mustache: 0.8, ...sujeta }, mono, casco([0.62, 0.6, 0.55]), barra),
  w_as_sujeta2: () => fig({ seed: 2802, hair: 'gris', old: 0.6, ...sujeta }, mono, null, cazadora(), barra),
  w_as_bolsillos: () => fig({ seed: 2803, mustache: 0.6, ...bolsillos }, mono, casco([0.7, 0.52, 0.16]), cazadora()),
  w_as_cruzado: () => fig({ seed: 2804, beard: 1, mustache: 1, ...cruzados }, mono, casco([0.86, 0.85, 0.8])),
  w_as_mano: () => fig({ seed: 2805, mustache: 0.7, armR: [[-0.33, 1.45, 0.02], [-0.33, 1.72, 0.06]], dir: [null, [0, 1, 0.1]], palm: [null, [0.2, 0, 1]], curl: [0.4, 0.15] }, mono, null, cazadora()),
  w_as_megafono: () => fig({ seed: 2806, beard: 0.8, mustache: 0.8, armR: [[-0.28, 1.27, 0.14], [-0.1, 1.47, 0.24]], dir: [null, [0.4, 0.7, 0.4]], palm: [null, [0.7, 0, 0.4]], curl: [0.4, 0.9] }, manga, null, cazadora(), megafono),
  w_as_policia: () => fig({ seed: 2807, armL: [[0.27, 1.14, 0.1], [0.13, 1.12, 0.33]], dir: [[-0.5, 0.1, 0.8], null], palm: [[0, 0, -1], [1, 0, 0]], curl: [0.9, 0.5], step: 0.06 }, antidisturbio, cerrado(azul, [0.5, 0.56, 0.6]), escudo),
  w_as_policia2: () => fig({ seed: 2808, mustache: 0.6, armL: [[0.262, 1.12, -0.04], [0.15, 1.0, 0.14]], dir: [[-0.8, -0.1, 0.4], null], curl: [0.4, 0.4] }, antidisturbio, cerrado(azul, [0.5, 0.56, 0.6])),
  w_as_lanza: () => fig({ seed: 2809, lean: 0.1, step: 0.18, ...lado, armL: [[0.31, 1.2, 0.14], [0.2, 1.14, 0.42]] }, manga, ala([0.12, 0.12, 0.13]), cazadora({ abierto: 0, hem: 0.74 }), manguera(1)),
  w_as_manguera: () => fig({ seed: 2810, mustache: 0.8, lean: 0.12, step: 0.14, ...lado }, manga, ala([0.12, 0.12, 0.13]), cazadora({ abierto: 0, hem: 0.74 }), manguera(0)),
  w_as_bombero: () => fig({ seed: 2811, mustache: 0.7, armR: [[-0.35, 1.32, 0.12], [-0.4, 1.52, 0.34]], dir: [null, [-0.1, 0.5, 0.9]], palm: [null, [0.6, -0.4, 0]], curl: [0.4, 0.15] }, manga, ala([0.12, 0.12, 0.13]), cazadora({ abierto: 0, hem: 0.74 })),
  w_as_panuelo: () => fig({ seed: 2812, hair: 'gris', old: 0.7, armR: [[-0.27, 1.27, 0.12], [-0.045, 1.5, 0.17]], dir: [null, [0.75, 0.5, 0.0]], palm: [null, [0, 0.1, -1]], curl: [0.4, 0.55] }, manga, null, cazadora(), (B) => { const g = agarre(B, 1); pz(B, 'panuelo', blanco, (p) => roundBox(p, add(g, [0.03, 0.01, -0.01]), [0.05, 0.04, 0.02], 0.018) - 0.004 * sin(p[0] * 90) * cos(p[1] * 80), [add(g, [-0.05, -0.06, -0.06]), add(g, [0.11, 0.08, 0.05])], { tris: 120, bone: 'foreR', arm: 1, cell: 0.005 }); }),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9000, [2200, 430, 130])])); void goma; void amarillo;
