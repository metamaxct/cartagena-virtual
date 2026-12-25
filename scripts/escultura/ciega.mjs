// Gente de la necrópolis romana: quien trae la urna, quien vierte el vino, quien pone la corona y quien graba la lápida. Nadie es un retrato.
// Canales: tela = túnica; manto = capa o velo; orla = remates.
import { capsule, ellipsoid, smooth } from './taller.mjs';
import { carve, agarre, pz as pieza } from './palacio-figuras.mjs';
import { mujerV } from './verano.mjs';
import { cuerpo, mano } from './fiesta.mjs';
import { vuelo, cinto, palo, cuero, tostado, add, lerp } from './escipion.mjs';
const { sin, cos, abs, min, max, hypot, atan2 } = Math, barro = [0.62, 0.34, 0.2], vidrio = [0.42, 0.6, 0.58], hierro = [0.2, 0.2, 0.21];
export const dama = (spec, op = {}) => mujerV({ smile: 0, ...spec }, { falda: { bajo: 0.07, vuelo: 0.045, tirantes: 2, cinto: tostado, pliegues: 16, escote: 1.38 }, manga: { largo: 0.55 }, pelo: 'coleta', ...op });
export const hombre = (spec, { largo = 0.6, zap = cuero } = {}) => { const B = cuerpo({ hair: 'corto', smile: 0, ...spec }, { tunica: { bajo: 0.72 }, zap }); if (!spec.sit) vuelo(B, largo); cinto(B); mano(B, { curl: spec.curl || [0.5, 0.5], dir: spec.dir, palm: spec.palm }); return B; };
export const jarro = (B, o, k = 1, c = barro, bone = 'foreR') => pieza(B, 'jarro', c, (p) => { const q = add(p, o, -1).map((v) => v / k), r = hypot(q[0], q[2]), R = q[1] < 0.1 ? 0.05 + 0.03 * sin(min(1, max(0, q[1] / 0.1)) * 3.1) : 0.05 - 0.025 * smooth(0.1, 0.17, q[1]) + 0.012 * smooth(0.19, 0.22, q[1]); return min(max(abs(r - R) - 0.007, -q[1], q[1] - 0.22), max(r - R, abs(q[1]) - 0.008), capsule(q, [R + 0.01, 0.19, 0], [0.085, 0.13, 0], 0.008), capsule(q, [0.085, 0.13, 0], [0.07, 0.06, 0], 0.008)) * k * 0.8; }, [add(o, [-0.11 * k, -0.02, -0.11 * k]), add(o, [0.11 * k, 0.25 * k, 0.11 * k])], { tris: 260, bone, arm: 1, cell: 0.005 });
const urna = (B) => { const l = agarre(B, 0), r = agarre(B, 1), o = add(lerp(l, r, 0.5), [0, -0.05, 0.03]); pieza(B, 'urna', vidrio, (p) => { const q = add(p, o, -1), a = hypot(q[0], q[2]); return min(ellipsoid(q, [0, 0.09, 0], [0.13, 0.12, 0.13]), max(a - 0.075, abs(q[1] - 0.21) - 0.02), max(a - 0.095, abs(q[1] - 0.235) - 0.008), ellipsoid(q, [0, 0.26, 0], [0.07, 0.03, 0.07]), capsule(q, [0, 0.27, 0], [0, 0.31, 0], 0.014)); }, [add(o, [-0.15, -0.05, -0.15]), add(o, [0.15, 0.34, 0.15])], { tris: 420, bone: 'chest', arm: 1, cell: 0.006 }); };
const corona = (B) => { const l = agarre(B, 0), r = agarre(B, 1), o = add(lerp(l, r, 0.5), [0, -0.02, 0.03]), R = 0.16; pieza(B, 'corona', (p) => { const q = add(p, o, -1), a = atan2(q[1], q[0]); return sin(a * 9) > 0.86 ? [0.75, 0.2, 0.2] : sin(a * 9 + 2) > 0.9 ? [0.85, 0.7, 0.4] : sin(a * 40) > 0 ? [0.24, 0.32, 0.12] : [0.32, 0.4, 0.17]; }, (p) => { const q = add(p, o, -1), a = atan2(q[1], q[0]); return hypot(hypot(q[0], q[1]) - R, q[2]) - 0.026 - 0.008 * sin(a * 40) * cos(q[2] * 60); }, [add(o, [-0.21, -0.21, -0.05]), add(o, [0.21, 0.21, 0.05])], { tris: 700, bone: 'chest', arm: 1, cell: 0.006 }); };
const LLEVA = (y, z = 0.32, w = 0.13) => ({ armL: [[0.26, y - 0.02, 0.1], [w, y, z]], armR: [[-0.26, y - 0.02, 0.1], [-w, y, z]], dir: [[-0.5, 0, 0.8], [0.5, 0, 0.8]], palm: [[-0.7, 0.7, 0], [0.7, 0.7, 0]], curl: [0.4, 0.4] });
const banco = { sit: 1, piernas: [0, 1].map((i) => { const s = i ? -1 : 1; return { h: [s * 0.09, 0.09, 0], k: [s * 0.15, 0.115, 0.42], a: [s * 0.16, -0.3, 0.6 + s * 0.03] }; }) };
const defs = {
  w_n_urna: () => { const B = hombre({ seed: 1201, beard: 0.3, step: 0.05, lean: 0.03, ...LLEVA(1.1) }, { largo: 0.45 }); urna(B); return B; },
  w_n_vierte: () => { const B = dama({ seed: 1202, lean: 0.12, armL: [[0.25, 1.12, 0.03], [0.16, 1.02, 0.22]], armR: [[-0.29, 1.17, 0.1], [-0.22, 1.13, 0.37]], curl: [0.4, 0.85], dir: [[-0.5, 0, 0.8], [0.2, -0.2, 1]] }); jarro(B, add(agarre(B, 1), [-0.09, -0.1, 0.02])); return B; },
  w_n_corona: () => { const B = dama({ seed: 1203, hair: 'gris', old: 1, s: 0.95, lean: 0.06, ...LLEVA(1.1, 0.34, 0.16) }); corona(B); return B; },
  w_n_graba: () => { const B = hombre({ seed: 1204, ...banco, beard: 0.9, mustache: 0.7, hair: 'gris', lean: 0.22, armL: [[0.25, 1.16, 0.16], [0.08, 1.2, 0.42]], armR: [[-0.3, 1.18, 0.1], [-0.22, 1.24, 0.36]], curl: [0.8, 0.95], dir: [[-0.4, 0, 0.9], [0.1, 0.1, 1]] }); palo(B, 0, [0, 0, 0.13], [0, 0, -0.08], 0.009, hierro, 'cincel'); palo(B, 1, [0, 0.1, 0.06], [0, -0.09, -0.05], 0.013, tostado, 'mango'); return B; },
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9500, [2300, 440, 130])]));
export { LLEVA, banco };
