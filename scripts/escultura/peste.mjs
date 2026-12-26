// Gente de la Cartagena de 1648: el esclavo que retiró a los muertos, el barbero, albañil, peones que queman ropa, vecinas y niños. Nadie es un retrato.
// Canales: tela = camisa, jubón o vestido; manto = gregüescos; orla = remates.
import { capsule, smax, smooth } from './taller.mjs';
import { carve, agarre, pz } from './palacio-figuras.mjs';
import { fig, bonete, sombrero, greguescos, vara, jubon, pobre, acero, madera, blanco } from './galeras.mjs';
import { dama, hombre, jarro } from './ciega.mjs';
import { mandil } from './minas.mjs';
import { panuelo } from './bizantina.mjs';
import { mangaLarga } from './marina.mjs';
import { add, lerp } from './escipion.mjs';
const { abs, min, max, hypot, sin } = Math, RAW = 4, lino = [0.8, 0.75, 0.64], barro = [0.62, 0.36, 0.24];
// Pala de madera con la hoja en el suelo; el mango sube por la mano
const pala = (B) => { const g = agarre(B, 1), b = [g[0] - 0.02, 0.02, g[2] + 0.06]; vara(B, 1, [b[0] - g[0], 0.28 - g[1], b[2] - g[2]], [0.02, 0.3, -0.04], 0.015, madera, 'mango'); pz(B, 'hoja', [0.36, 0.25, 0.16], (p) => max(abs(p[2] - b[2]) - 0.012 - 0.03 * smooth(0.06, 0.12, abs(p[0] - b[0])), abs(p[0] - b[0]) - 0.115 * smooth(0.36, 0.26, p[1]) - 0.004, b[1] - p[1], p[1] - 0.36), [[b[0] - 0.15, 0, b[2] - 0.06], [b[0] + 0.15, 0.4, b[2] + 0.08]], { tris: 170, bone: 'torso', arm: 1, cell: 0.007 }); };
const bacia = (B) => { const m = add(lerp(agarre(B, 0), agarre(B, 1), 0.5), [0, 0.02, 0.02]); pz(B, 'bacia', [0.62, 0.45, 0.2], (p) => { const r = hypot(p[0] - m[0], p[2] - m[2]), y = p[1] - m[1]; return max(abs(hypot(r, (y - 0.09) * 1.25) - 0.13) - 0.006, y - 0.06); }, [[m[0] - 0.16, m[1] - 0.05, m[2] - 0.16], [m[0] + 0.16, m[1] + 0.1, m[2] + 0.16]], { tris: 420, bone: 'chest', arm: 1, cell: 0.006 }); };
const paleta = (B) => { const g = agarre(B, 1); pz(B, 'paleta', acero, (p) => min(max(abs(p[1] - g[1] + 0.02) - 0.005, abs(p[0] - g[0]) - 0.055 * smooth(0.24, 0.08, p[2] - g[2]), 0.05 - p[2] + g[2], p[2] - g[2] - 0.22), capsule(p, g, add(g, [0, -0.01, 0.07]), 0.013)), [add(g, [-0.07, -0.06, -0.04]), add(g, [0.07, 0.04, 0.24])], { tris: 110, bone: 'foreR', arm: 1, cell: 0.006 }); };
const horca = (B) => { const u = vara(B, 1, [0.05, -0.55, -0.32], [-0.06, 0.62, 0.72], 0.014, madera, 'horca'); for (const s of [-0.07, 0, 0.07]) pz(B, 'puya' + s, madera, (p) => min(capsule(p, u, add(u, [s, 0.03, 0.06]), 0.01), capsule(p, add(u, [s, 0.03, 0.06]), add(u, [s, 0.1, 0.26]), 0.009, 0.005)), [add(u, [-0.1, -0.03, -0.03]), add(u, [0.1, 0.13, 0.3])], { tris: 60, bone: 'foreR', arm: 1, cell: 0.007 }); };
const fardo = (B) => { const m = add(lerp(agarre(B, 0), agarre(B, 1), 0.5), [0, 0.12, 0.03]); pz(B, 'fardo', [0.7, 0.62, 0.48], (p) => { const x = (p[0] - m[0]) / 0.27, y = (p[1] - m[1]) / 0.16, z = (p[2] - m[2]) / 0.17; return (hypot(x, y, z) - 1 - 0.09 * sin(p[0] * 34 + p[1] * 21) * sin(p[2] * 29)) * 0.12; }, [add(m, [-0.34, -0.22, -0.24]), add(m, [0.34, 0.22, 0.24])], { tris: 520, bone: 'chest', arm: 1, cell: 0.009 }); };
const vestida = (spec, ...m) => { const B = mangaLarga(dama({ hair: 'corto', ...spec }, { falda: { bajo: 0.05, vuelo: 0.06, tirantes: 0, cinto: [0.3, 0.22, 0.16], pliegues: 18, escote: 1.44 } })); for (const f of m) f(B); return B; };
const abiertas = { armL: [[0.26, 1.13, 0.1], [0.17, 1.02, 0.34]], armR: [[-0.26, 1.13, 0.1], [-0.17, 1.02, 0.34]], dir: [[-0.4, 0, 0.9], [0.4, 0, 0.9]], palm: [[-0.6, 0.8, 0], [0.6, 0.8, 0]], curl: [0.5, 0.5] };
const defs = {
  w_ps_esclavo: () => fig({ seed: 1701, hair: 'corto', beard: 0.6, mustache: 0.6, step: 0.03, armR: [[-0.29, 1.15, 0.06], [-0.27, 1.13, 0.31]], armL: [[0.27, 1.12, -0.02], [0.24, 0.9, 0.08]], dir: [null, [0.1, 0.3, 0.9]], palm: [null, [1, 0, 0]], curl: [0.35, 0.95] }, { ...pobre, coatT: RAW, coatC: lino }, null, greguescos, pala),
  w_ps_barbero: () => fig({ seed: 1702, mustache: 1, beard: 0.5, lean: 0.06, ...abiertas }, { ...jubon, hem: 0.84 }, null, greguescos, mandil, bacia),
  w_ps_albanil: () => fig({ seed: 1703, beard: 0.7, lean: 0.12, step: 0.12, armL: [[0.26, 1.12, 0.08], [0.2, 1.0, 0.3]], armR: [[-0.27, 1.17, 0.16], [-0.18, 1.14, 0.42]], dir: [null, [0.1, 0, 1]], palm: [null, [0, -1, 0]], curl: [0.4, 0.9] }, pobre, bonete(RAW, [0.4, 0.34, 0.24]), greguescos, paleta),
  w_ps_peon: () => fig({ seed: 1704, step: 0.14, lean: 0.08, armL: [[0.24, 1.16, 0.14], [0.02, 1.12, 0.36]], armR: [[-0.28, 1.14, 0.04], [-0.2, 1.02, 0.24]], dir: [[-0.6, 0.2, 0.7], [0.2, 0.4, 0.8]], palm: [[0, 1, 0], [1, 0, 0]], curl: [0.7, 0.95] }, pobre, sombrero([0.44, 0.34, 0.2]), greguescos, horca),
  w_ps_ropa: () => fig({ seed: 1705, beard: 0.4, mustache: 0.5, step: 0.1, ...abiertas }, { ...pobre, coatT: RAW, coatC: [0.52, 0.42, 0.3] }, bonete(RAW, [0.24, 0.28, 0.3]), greguescos, fardo),
  w_ps_aguadora: () => vestida({ seed: 1706, step: 0.03, armL: [[0.28, 1.12, 0.02], [0.24, 0.94, 0.16]], armR: [[-0.25, 1.13, 0.08], [-0.13, 1.02, 0.3]], curl: [0.4, 0.6] }, panuelo, (B) => jarro(B, [-0.13, 0.86, 0.34], 1.25, barro)),
  w_ps_vecina: () => vestida({ seed: 1707, hair: 'gris', old: 0.8, armL: [[0.25, 1.13, 0.08], [0.05, 1.2, 0.26]], armR: [[-0.25, 1.13, 0.08], [-0.04, 1.19, 0.26]], dir: [[-0.5, 0.6, 0.5], [0.5, 0.6, 0.5]], curl: [0.5, 0.5] }, panuelo),
  w_ps_madre: () => vestida({ seed: 1708, armL: [[0.27, 1.12, 0.0], [0.26, 0.9, 0.1]], armR: [[-0.25, 1.13, 0.06], [-0.05, 1.14, 0.24]], curl: [0.4, 0.5] }, panuelo),
  w_ps_nina: () => vestida({ seed: 1709, nino: 1, s: 0.66, hs: 1.28, armL: [[0.27, 1.13, 0.0], [0.25, 0.95, 0.08]], armR: [[-0.27, 1.13, 0.0], [-0.24, 0.95, 0.08]], curl: [0.4, 0.4] }, panuelo),
  w_ps_nino: () => mangaLarga(hombre({ seed: 1710, nino: 1, s: 0.7, hs: 1.26, armL: [[0.27, 1.13, 0.0], [0.24, 0.95, 0.1]], armR: [[-0.26, 1.13, 0.06], [-0.1, 1.05, 0.24]], curl: [0.4, 0.4] }, { largo: 0.62 })),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9500, [2300, 440, 130])])); void smax; void blanco;
