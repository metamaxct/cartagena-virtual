// Gente del Hospital de Marina en 1785: fraile, enfermero, convaleciente, mujer con mantón y médico tomando el pulso. Nadie es un retrato.
import { capsule } from './taller.mjs';
import { carve } from './palacio-figuras.mjs';
import { mangaCorta } from './verano.mjs';
import { dama, hombre, jarro } from './ciega.mjs';
import { panuelo, cesta } from './bizantina.mjs';
import { lerp } from './escipion.mjs';
const TELA = 2;
export const mangaLarga = (B) => { mangaCorta(B, { largo: 1 }); [0, 1].forEach((i) => { const { E, W } = B.pose(i), f = lerp(E, W, 0.94); B.put({ name: 'larga' + i, t: TELA, sdf: (p) => capsule(p, E, f, B.o.woman ? 0.047 : 0.056, B.o.woman ? 0.038 : 0.05), box: [E, f], m: 0.09, cell: 0.006, tris: 220, bone: i ? 'foreR' : 'foreL', arm: 1 }); }); return B; };
// Delantal de cuero ceñido al hábito: calca su superficie, 13 mm por fuera, para que la falda no lo atraviese.
const delantal = (B) => { const de = B.pieces.filter((q) => /^(camiseta|vuelo|cinto)$/.test(q.name)).map((q) => q.sdf), o = (p) => Math.min(...de.map((f) => f(p))); B.put({ name: 'mandil', upper: false, t: 4, c: [0.3, 0.19, 0.11], sdf: (p) => { const d = o(p); return Math.max(d - 0.014, -d - 0.004, Math.abs(p[0]) - 0.15, 0.42 - p[1], p[1] - 1.33, 0.03 - p[2]); }, box: [[-0.17, 0.4, 0], [0.17, 1.35, 0.3]], cell: 0.0065, tris: 760, bone: 'coat' }); };
const habito = (spec, largo = 0.05) => mangaLarga(hombre(spec, { largo }));
const defs = {
  w_j_fraile: () => habito({ seed: 1501, hair: 'gris', old: 0.6, armL: [[0.25, 1.13, 0.08], [0.05, 1.12, 0.25]], armR: [[-0.25, 1.13, 0.08], [-0.05, 1.12, 0.25]], dir: [[-0.8, 0.3, 0.4], [0.8, 0.3, 0.4]], curl: [0.5, 0.5] }),
  w_j_fraile_sirve: () => { const B = habito({ seed: 1502, lean: 0.16, beard: 0.6, armR: [[-0.26, 1.13, 0.12], [-0.12, 1.02, 0.36]], armL: [[0.26, 1.13, 0.1], [0.16, 1.0, 0.33]], curl: [0.4, 0.6] }); jarro(B, [-0.12, 0.92, 0.4], 0.62); return B; },
  w_j_enfermero: () => { const B = mangaLarga(hombre({ seed: 1503, step: 0.06, armL: [[0.27, 1.15, 0.08], [0.17, 1.06, 0.33]], armR: [[-0.27, 1.15, 0.08], [-0.17, 1.06, 0.33]], dir: [[-0.4, 0, 0.9], [0.4, 0, 0.9]], palm: [[-0.6, 0.8, 0], [0.6, 0.8, 0]], curl: [0.3, 0.3] }, { largo: 0.14 })); delantal(B); return B; },
  w_j_convalece: () => mangaLarga(hombre({ seed: 1504, lean: 0.06, beard: 0.5, armL: [[0.26, 1.13, 0.0], [0.13, 1.0, 0.2]], armR: [[-0.27, 1.12, -0.02], [-0.24, 0.93, 0.12]], curl: [0.3, 0.4] }, { largo: 0.3 })),
  w_j_mujer: () => { const B = mangaLarga(dama({ seed: 1505, hair: 'corto', armL: [[0.25, 1.13, 0.06], [0.1, 1.04, 0.24]], armR: [[-0.25, 1.13, 0.06], [-0.1, 1.04, 0.24]], curl: [0.5, 0.5] })); panuelo(B); return B; },
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9500, [2300, 440, 130])])); void cesta;
