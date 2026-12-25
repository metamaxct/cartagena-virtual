// Tres figuras para la Catedral Vieja: un sacerdote con sotana, una devota arrodillada y un sacristán con su apagavelas. Nadie es un retrato.
import { smooth, capsule } from './taller.mjs';
import { mangaCorta } from './verano.mjs';
import { carve, pz as pieza, busto } from './palacio-figuras.mjs';
import { dama, hombre } from './ciega.mjs';
import { panuelo } from './bizantina.mjs';
import { palo, tostado, lerp } from './escipion.mjs';
const TELA = 2, reza = { armL: [[0.25, 1.13, 0.06], [0.03, 1.2, 0.235]], armR: [[-0.25, 1.13, 0.06], [-0.03, 1.2, 0.235]], dir: [[-0.3, 0.85, 0.3], [0.3, 0.85, 0.3]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.12, 0.12] };
// Manga larga: del hombro a la muñeca, algo abierta en el puño
const mangaLarga = (B) => { mangaCorta(B, { largo: 1 }); [0, 1].forEach((i) => { const { E, W } = B.pose(i), f = lerp(E, W, 0.94); B.put({ name: 'larga' + i, t: TELA, sdf: (p) => capsule(p, E, f, B.o.woman ? 0.047 : 0.056, B.o.woman ? 0.038 : 0.05), box: [E, f], m: 0.09, cell: 0.006, tris: 220, bone: i ? 'foreR' : 'foreL', arm: 1 }); }); };
const sotana = (spec) => { const B = hombre(spec, { largo: 0.09 }); mangaLarga(B); return B; };
// Casulla: dos paños que caen de los hombros, con su galón
const casulla = (B) => pieza(B, 'casulla', (p) => (Math.abs(p[0]) < 0.022 || p[1] < 0.79 ? [0.76, 0.6, 0.28] : [0.86, 0.82, 0.72]), (p) => Math.max(Math.abs(busto([p[0], Math.max(p[1], 1.08), p[2]], 0.045, B.W)) - 0.008, 0.76 - p[1], p[1] - 1.5, Math.abs(p[0]) - 0.17 - 0.06 * smooth(1.2, 1.42, p[1])), [[-0.28, 0.74, -0.24], [0.28, 1.54, 0.26]], { tris: 900, bone: 'chest', cell: 0.008 });
const defs = {
  w_i_cura: () => { const B = sotana({ seed: 1401, hair: 'gris', old: 1, armL: [[0.27, 1.16, 0.05], [0.24, 1.2, 0.3]], armR: [[-0.27, 1.16, 0.05], [-0.24, 1.2, 0.3]], dir: [[0.1, 0.5, 0.8], [-0.1, 0.5, 0.8]], palm: [[-0.8, 0.4, 0], [0.8, 0.4, 0]], curl: [0.2, 0.2] }); casulla(B); return B; },
  w_i_reza: () => { const B = dama({ seed: 1402, hair: 'corto', lean: 0.1, ...reza }); mangaLarga(B); panuelo(B); return B; },
  w_i_sacristan: () => { const B = sotana({ seed: 1403, step: 0.05, armL: [[0.26, 1.14, 0.02], [0.2, 1.02, 0.2]], armR: [[-0.27, 1.13, 0.05], [-0.23, 1.14, 0.28]], curl: [0.3, 0.9] }); palo(B, 1, [0, -1.0, 0], [0, 1.15, 0.05], 0.013, tostado, 'vara'); return B; },
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9500, [2300, 440, 130])])); void smooth;
