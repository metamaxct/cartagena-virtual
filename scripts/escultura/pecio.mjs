// Gente del laboratorio de arqueología subacuática, hoy: bata blanca, guantes y manos ocupadas. Nadie es un retrato.
import { roundBox } from './taller.mjs';
import { mangaLarga } from './marina.mjs';
import { carve, pz, agarre } from './palacio-figuras.mjs';
import { hombreV, mujerV } from './verano.mjs';
const { min, max, abs, hypot } = Math, RAW = 4, TELA = 2, MANTO = 3, uno = [1, 1, 1], guante = [0.32, 0.5, 0.72], negro = [0.1, 0.1, 0.11];
const manos2 = { armL: [[0.25, 1.13, 0.12], [0.13, 1.0, 0.36]], armR: [[-0.25, 1.13, 0.12], [-0.12, 1.02, 0.37]], dir: [[-0.3, -0.5, 0.8], [0.3, -0.5, 0.8]], palm: [[0, -1, 0.1], [0, -1, 0.1]], curl: [0.45, 0.55] };
const bata = { arriba: { t: TELA, c: uno, bajo: 0.56, off: 0.046 }, abajo: { t: MANTO, c: uno, corte: 0.05, ancho: 0.012, zap: negro }, manga: { largo: 1.02, vuelo: 0.02, t: TELA } };
const guantes = (B) => [0, 1].forEach((i) => { const g = agarre(B, i); pz(B, 'puno' + i, guante, (p) => max(hypot(p[0] - g[0], p[1] - g[1], p[2] - g[2] + 0.05) - 0.052, p[2] - g[2] - 0.01), [g.map((v) => v - 0.08), g.map((v) => v + 0.06)], { tris: 70, bone: i ? 'foreR' : 'foreL', arm: 1, cell: 0.006 }); });
const tableta = (B) => { const g = agarre(B, 0), h = agarre(B, 1), m = g.map((v, i) => (v + h[i]) / 2); pz(B, 'tableta', (p) => (p[1] > m[1] + 0.012 ? [0.55, 0.72, 0.82] : negro), (p) => roundBox(p, [m[0], m[1] + 0.02 + 0.3 * (p[2] - m[2]), m[2] + 0.03], [0.14, 0.008, 0.1], 0.004), [m.map((v) => v - 0.2), m.map((v) => v + 0.2)], { tris: 80, bone: 'chest', arm: 1, cell: 0.006 }); };
const conMangas = (B) => { mangaLarga(B); guantes(B); };
const defs = {
  w_k_conserva: () => mujerV({ seed: 2601, lean: 0.16, ...manos2 }, { ...bata, pelo: 'coleta', extra: conMangas }),
  w_k_conserva2: () => hombreV({ seed: 2602, lean: 0.2, ...manos2 }, { ...bata, extra: conMangas }),
  w_k_tableta: () => mujerV({ seed: 2603, armL: [[0.25, 1.12, 0.08], [0.1, 1.1, 0.33]], armR: [[-0.25, 1.12, 0.08], [-0.1, 1.1, 0.33]], dir: [[-0.3, 0, 0.9], [0.3, 0, 0.9]], palm: [[0, 1, 0], [0, 1, 0]], curl: [0.4, 0.4] }, { ...bata, pelo: 'melena', extra: (B) => { mangaLarga(B); tableta(B); } }),
  w_k_tecnico: () => hombreV({ seed: 2604, beard: 1, mustache: 0.6, hair: 'corto', armR: [[-0.27, 1.16, 0.08], [-0.2, 1.25, 0.33]], dir: [null, [0.2, 0.3, 0.9]], palm: [null, [0, -1, 0]] }, { arriba: { t: TELA, c: uno, bajo: 0.86, cuello: 'polo' }, abajo: { t: MANTO, c: uno, corte: 0.05, ancho: 0.016, zap: negro }, manga: { largo: 0.5 } }),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9000, [2100, 420, 130])])); void min; void abs;
