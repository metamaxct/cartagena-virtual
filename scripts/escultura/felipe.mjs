// Gente de la Cartagena de 1576, con la muralla en obras: ingeniero, tapiadores, peones, medidor, quien recoge barrilla, pescador de anguilas. Figuras inventadas: ninguna es un retrato.
// Canales: tela = camisa, jubón o vestido; manto = gregüescos; orla = remates.
import { capsule, smooth } from './taller.mjs';
import { carve, agarre, pz } from './palacio-figuras.mjs';
import { fig, bonete, sombrero, gola, greguescos, capa, vara, jubon, pobre, acero, madera } from './galeras.mjs';
import { dama, jarro } from './ciega.mjs';
import { mangaLarga } from './marina.mjs';
import { panuelo } from './bizantina.mjs';
import { espuerta } from './alfonsi.mjs';
import { pico, DOS } from './minas.mjs';
import { add } from './escipion.mjs';
const { abs, max, min, hypot, atan2, PI } = Math, RAW = 4, lino = [0.8, 0.75, 0.64], paja = [0.66, 0.54, 0.32], barro = [0.66, 0.42, 0.28];
// Compás grande de trazar: dos piernas abiertas
const compas = (B) => { const g = agarre(B, 1), a = add(g, [0, 0.05, 0.02]); for (const s of [-1, 1]) pz(B, 'compas' + s, [0.62, 0.48, 0.22], (p) => capsule(p, a, add(a, [s * 0.09, -0.3, 0.05]), 0.009, 0.004), [add(a, [-0.12, -0.34, -0.04]), add(a, [0.12, 0.05, 0.1])], { tris: 60, bone: 'foreR', arm: 1, cell: 0.0056 }); };
// Fisga: vara larga con tres púas
const fisga = (B) => { const u = vara(B, 1, [-0.1, 0.72, -0.5], [0.1, -0.86, 0.62], 0.014, madera, 'fisga'); for (const s of [-0.05, 0, 0.05]) pz(B, 'pua' + s, acero, (p) => capsule(p, add(u, [s, 0, 0]), add(u, [s, -0.2, 0.14]), 0.007, 0.003), [add(u, [-0.08, -0.24, -0.03]), add(u, [0.08, 0.03, 0.18])], { tris: 40, bone: 'foreR', arm: 1, cell: 0.005 }); };
const hoz = (B) => { const g = agarre(B, 1), c = add(g, [0, -0.02, 0.2]); pz(B, 'hoz', (p) => (p[2] < g[2] + 0.08 ? madera : acero), (p) => { const y = p[1] - c[1], z = p[2] - c[2], a = atan2(y, z); return min(capsule(p, add(g, [0, 0, -0.05]), add(g, [0, 0, 0.08]), 0.014), a > -2.9 && a < 1.2 ? max(abs(hypot(y, z) - 0.12) - 0.012, abs(p[0] - c[0]) - 0.004) : 1); }, [add(g, [-0.03, -0.18, -0.08]), add(g, [0.03, 0.15, 0.36])], { tris: 120, bone: 'foreR', arm: 1, cell: 0.0054 }); };
const haz = (B) => { const g = agarre(B, 0), h = add(g, [0, -0.02, 0.04]); pz(B, 'haz', (p) => (abs(p[0] - h[0]) < 0.03 ? [0.5, 0.4, 0.24] : [0.42, 0.46, 0.3]), (p) => { const x = p[0] - h[0], r = 0.05 + 0.35 * x * x + 0.012 * Math.sin(p[1] * 90) * Math.sin(p[2] * 80); return max((hypot(p[1] - h[1], p[2] - h[2]) - r) * 0.7, abs(x) - 0.3); }, [add(h, [-0.33, -0.14, -0.14]), add(h, [0.33, 0.14, 0.14])], { tris: 240, bone: 'foreL', arm: 1, cell: 0.009 }); };
const alegra = { armL: [[0.26, 1.13, 0.1], [0.16, 1.06, 0.32]], armR: [[-0.26, 1.13, 0.1], [-0.16, 1.06, 0.32]], dir: [[-0.4, 0.2, 0.9], [0.4, 0.2, 0.9]], palm: [[-0.6, 0.8, 0], [0.6, 0.8, 0]], curl: [0.5, 0.5] };
const vestida = (spec, ...m) => { const B = mangaLarga(dama({ hair: 'corto', ...spec }, { falda: { bajo: 0.05, vuelo: 0.06, tirantes: 0, cinto: [0.3, 0.22, 0.16], pliegues: 18, escote: 1.44 } })); for (const f of m) f(B); return B; };
const camisa = { ...pobre, coatT: RAW, coatC: lino };
const defs = {
  w_fe_ingeniero: () => fig({ seed: 1801, mustache: 1, beard: 1, armL: [[0.29, 1.2, 0.12], [0.3, 1.32, 0.42]], armR: [[-0.27, 1.14, 0.04], [-0.17, 1.08, 0.28]], dir: [[0.05, 0.25, 1], [0.3, 0, 0.9]], palm: [[-0.3, -0.9, 0], [0.8, 0.3, 0]], curl: [0.2, 0.8] }, jubon, sombrero(), gola, greguescos, capa, compas),
  w_fe_pison: () => fig({ seed: 1802, beard: 0.6, mustache: 0.6, lean: 0.1, step: 0.12, armL: [[0.25, 1.16, 0.18], [0.02, 1.08, 0.38]], armR: [[-0.27, 1.2, 0.18], [-0.02, 1.24, 0.38]], dir: [[-0.8, 0.1, 0.5], [0.8, 0.1, 0.5]], palm: [[0, 0, 1], [0, 0, 1]], curl: [0.95, 0.95] }, camisa, bonete(RAW, [0.36, 0.3, 0.22]), greguescos),
  w_fe_pison2: () => fig({ seed: 1803, mustache: 0.9, lean: 0.12, step: 0.12, hair: 'gris', old: 0.5, armL: [[0.25, 1.16, 0.18], [0.02, 1.08, 0.38]], armR: [[-0.27, 1.2, 0.18], [-0.02, 1.24, 0.38]], dir: [[-0.8, 0.1, 0.5], [0.8, 0.1, 0.5]], palm: [[0, 0, 1], [0, 0, 1]], curl: [0.95, 0.95] }, pobre, null, greguescos),
  w_fe_espuerta: () => fig({ seed: 1804, beard: 0.4, mustache: 0.5, step: 0.08, ...alegra, armL: [[0.27, 1.12, 0.06], [0.2, 1.03, 0.31]], armR: [[-0.27, 1.12, 0.06], [-0.2, 1.03, 0.31]] }, camisa, sombrero(paja), greguescos, espuerta),
  w_fe_espuertera: () => vestida({ seed: 1805, step: 0.04, ...alegra, armL: [[0.27, 1.12, 0.06], [0.2, 1.03, 0.31]], armR: [[-0.27, 1.12, 0.06], [-0.2, 1.03, 0.31]] }, panuelo, espuerta),
  w_fe_pico: () => fig({ seed: 1806, beard: 0.7, lean: 0.24, step: 0.16, ...DOS }, camisa, bonete(RAW, [0.5, 0.26, 0.2]), greguescos, pico),
  w_fe_medidor: () => fig({ seed: 1807, mustache: 0.6, armR: [[-0.28, 1.16, 0.06], [-0.26, 1.2, 0.3]], dir: [null, [0.1, 0.2, 0.9]], palm: [null, [1, 0, 0]], curl: [0.4, 0.95] }, jubon, bonete(RAW, [0.2, 0.22, 0.3]), greguescos, (B) => { vara(B, 1, [0, -1.18, 0.02], [0, 1.0, -0.02], 0.014, [0.76, 0.68, 0.5], 'jalon'); }),
  w_fe_hallazgo: () => fig({ seed: 1808, mustache: 0.8, beard: 0.5, lean: 0.04, armL: [[0.26, 1.13, 0.1], [0.09, 1.14, 0.34]], armR: [[-0.26, 1.13, 0.1], [-0.09, 1.14, 0.34]], dir: [[-0.5, 0.4, 0.8], [0.5, 0.4, 0.8]], palm: [[-1, 0.2, 0], [1, 0.2, 0]], curl: [0.4, 0.4] }, camisa, null, greguescos, (B) => jarro(B, [0, 1.1, 0.35], 1.3, barro)),
  w_fe_barrilla: () => fig({ seed: 1809, lean: 0.5, step: 0.14, beard: 0.4, armL: [[0.26, 0.98, 0.34], [0.12, 0.78, 0.55]], armR: [[-0.26, 0.98, 0.34], [-0.16, 0.74, 0.5]], dir: [[-0.2, -0.4, 0.8], [0.2, -0.3, 0.9]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.8, 0.95] }, camisa, sombrero(paja), greguescos, hoz, haz),
  w_fe_fisga: () => fig({ seed: 1810, lean: 0.14, step: 0.2, mustache: 0.7, armL: [[0.27, 1.12, 0.02], [0.28, 0.98, 0.2]], armR: [[-0.3, 1.3, 0.06], [-0.24, 1.38, 0.26]], dir: [null, [0.1, -0.2, 0.9]], palm: [null, [1, 0, 0]], curl: [0.3, 0.95] }, camisa, sombrero(paja), greguescos, fisga),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9500, [2300, 440, 130])])); void smooth; void PI;
