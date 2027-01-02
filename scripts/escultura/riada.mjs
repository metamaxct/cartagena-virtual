// Gente de la riada de 1919: quien pide ayuda con los brazos en alto, quien tira de una cuerda y un soldado. Nadie es un retrato.
import { capsule } from './taller.mjs';
import { carve, agarre, pz } from './palacio-figuras.mjs';
import { fig, plato, medio } from './espias.mjs';
const { min, sin } = Math, MANTO = 3, RAW = 4, uno = [1, 1, 1], negro = [0.07, 0.06, 0.06], laton = [0.78, 0.6, 0.26], cuero = [0.3, 0.19, 0.11], esparto = [0.66, 0.54, 0.34], add = (a, b) => a.map((v, i) => v + b[i]);
const vecino = { coat: 'chaqueta', hem: 0.8, vtop: 0.058, vbot: 1.2, tie: null, vest: null, shirt: [0.8, 0.77, 0.7], legT: MANTO, legC: uno, legR: 0, shoes: { c: negro } };
const tropa = { coat: 'cerrada', hem: 0.76, legT: MANTO, legC: uno, legR: 0.02, belt: cuero, shoes: { c: negro }, buttons: { c: laton, r: 0.009, at: [1.36, 1.27, 1.18, 1.09].map((y) => [0, y]) } };
// Cuerda que va de una mano a la otra y cae por delante
const cuerda = (B) => { const g = agarre(B, 1), h = agarre(B, 0), m = medio(B), a = add(h, [0.02, -0.02, 0.06]), b = add(a, [0.02, -0.5, 0.1]); void m; pz(B, 'cuerda', (p) => (sin((p[1] + p[0]) * 260) > 0 ? esparto : [0.52, 0.41, 0.25]), (p) => min(capsule(p, g, h, 0.013), capsule(p, h, a, 0.013), capsule(p, a, b, 0.013), capsule(p, g, add(g, [-0.03, -0.34, -0.04]), 0.013)), [g, h, a, b, add(g, [-0.03, -0.34, -0.04])], { m: 0.03, tris: 240, bone: 'chest', arm: 1, cell: 0.0055 }); };
const defs = {
  w_ri_llama: () => fig({ seed: 1941, mustache: 0.6, lean: 0.03, armL: [[0.36, 1.5, 0.1], [0.34, 1.84, 0.16]], armR: [[-0.36, 1.5, 0.1], [-0.34, 1.84, 0.16]], dir: [[0, 1, 0.1], [0, 1, 0.1]], palm: [[0, 0, 1], [0, 0, 1]], curl: [0.15, 0.15] }, vecino),
  w_ri_cuerda: () => fig({ seed: 1942, mustache: 0.8, lean: 0.1, step: 0.1, armL: [[0.27, 1.13, 0.16], [0.07, 1.06, 0.44]], armR: [[-0.28, 1.13, 0.04], [-0.1, 1.1, 0.26]], dir: [[-0.4, 0, 0.9], [0.4, 0, 0.9]], palm: [[0, 1, 0], [0, -1, 0]], curl: [0.95, 0.95] }, { ...vecino, coat: 'blusa', collar: false, hem: 0.88 }, null, cuerda),
  w_ri_soldado: () => fig({ seed: 1943, mustache: 0.3, step: 0.05, armR: [[-0.28, 1.15, 0.08], [-0.2, 1.05, 0.3]], dir: [null, [0.2, 0.2, 0.9]], palm: [null, [0.4, 1, 0]], curl: [0.4, 0.5] }, tropa, plato([0.46, 0.45, 0.38], 1)),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 8800, [2100, 420, 120])])); void RAW;
