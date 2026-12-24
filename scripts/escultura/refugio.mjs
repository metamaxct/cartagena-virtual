// Gente del refugio de la calle Gisbert (Cartagena, 1938) que no estaba en guerra.mjs: los que cavan, los que esperan y quien cura.
// Son figuras inventadas: ninguna retrata a una persona real. Canales: tela = blusa o vestido; manto = pantalón, rebeca o falda; orla = adorno.
import { capsule, roundBox } from './taller.mjs';
import { pz, agarre, carve } from './palacio-figuras.mjs';
import { hG, mG, mayor, mono, pana, traje, boina, gorra, conAbrigo, rebeca, panuelo, rodillas, juntas, bajos, brazalete, medias, negro, blanco, madera, hierro } from './guerra.mjs';
import { pico, DOS } from './minas.mjs';
const { sin, cos, abs, min, max, hypot } = Math, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1], add = (a, b) => a.map((v, i) => v + b[i]);
const esparto = [0.55, 0.43, 0.24], piedra = [0.42, 0.34, 0.26], papel = [0.84, 0.8, 0.68];
// Espuerta de esparto con piedras, sujeta delante con las dos manos
const espuerta = (B) => { const c = [0, 1.0, 0.36]; pz(B, 'espuerta', (p) => (p[1] > c[1] + 0.03 && hypot(p[0] - c[0], p[2] - c[2]) < 0.2 ? piedra : esparto), (p) => { const q = p.map((v, i) => v - c[i]), r = hypot(q[0], q[2]), R = 0.19 + 0.3 * q[1]; return min(max(abs(r - R) - 0.01, abs(q[1]) - 0.1), max(r - R, abs(q[1] + 0.09) - 0.01), max(r - R + 0.01, abs(q[1] - 0.05 - 0.035 * sin(q[0] * 40) * sin(q[2] * 37)) - 0.025)); }, [[-0.24, 0.87, 0.1], [0.24, 1.14, 0.62]], { tris: 320, bone: 'chest', cell: 0.008 }); };
const lleva = { armL: [[0.26, 1.12, 0.1], [0.2, 1.03, 0.33]], armR: [[-0.26, 1.12, 0.1], [-0.2, 1.03, 0.33]], dir: [[-0.2, -0.2, 1], [0.2, -0.2, 1]], palm: [[-1, 0.2, 0], [1, 0.2, 0]], curl: [0.6, 0.6] };
// Libro abierto entre las manos
const libro = (B) => { const a = agarre(B, 0), b = agarre(B, 1), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.035, (a[2] + b[2]) / 2 + 0.02]; pz(B, 'libro', (p) => (abs(p[1] - c[1] - abs(p[0] - c[0]) * 0.28 - (p[2] - c[2]) * 0.35) < 0.006 ? papel : [0.34, 0.14, 0.1]), (p) => { const q = p.map((v, i) => v - c[i]), y = q[1] - abs(q[0]) * 0.28 - q[2] * 0.35; return max(abs(q[0]) - 0.115, abs(q[2]) - 0.08, abs(y) - 0.011); }, [add(c, [-0.13, -0.05, -0.1]), add(c, [0.13, 0.09, 0.1])], { tris: 160, bone: 'chest', arm: 1, cell: 0.005 }); };
const sosten = { armL: [[0.24, 1.13, 0.07], [0.1, 1.1, 0.3]], armR: [[-0.24, 1.13, 0.07], [-0.1, 1.1, 0.3]], dir: [[-0.3, 0.2, 0.9], [0.3, 0.2, 0.9]], palm: [[-0.5, 0.8, -0.2], [0.5, 0.8, -0.2]], curl: [0.5, 0.5] };
// Labor de punto con las dos agujas y el ovillo en la falda
const punto = (B) => { const a = agarre(B, 0), b = agarre(B, 1), m = a.map((v, i) => (v + b[i]) / 2); pz(B, 'labor', [0.52, 0.2, 0.18], (p) => { const q = p.map((v, i) => v - m[i]); return max(abs(q[0]) - 0.075, abs(q[1] + 0.07) - 0.085, abs(q[2] - 0.02 - 0.012 * sin(q[1] * 60)) - 0.012); }, [add(m, [-0.1, -0.18, -0.04]), add(m, [0.1, 0.04, 0.08])], { tris: 200, bone: 'chest', arm: 1, cell: 0.005 }); for (const [n, s, g] of [['agujaI', 1, a], ['agujaD', -1, b]]) pz(B, n, hierro, (p) => capsule(p, add(g, [s * 0.05, 0.03, -0.03]), add(m, [-s * 0.05, 0.05, 0.06]), 0.0035), [add(m, [-0.2, -0.05, -0.12]), add(m, [0.2, 0.12, 0.14])], { tris: 40, bone: 'chest', arm: 1, cell: 0.004 }); };
// Abanico de naipes en la izquierda
const naipes = (B) => { const g = add(agarre(B, 0), [-0.03, 0.05, 0.01]); pz(B, 'naipes', (p) => (sin((p[0] - g[0]) * 210) > 0.2 ? [0.75, 0.2, 0.18] : blanco), (p) => { let d = 9; for (let i = -1; i < 2; i++) { const a = i * 0.3, x = p[0] - g[0], y = p[1] - g[1] + 0.05, u = x * cos(a) - y * sin(a), v = x * sin(a) + y * cos(a); d = min(d, max(abs(u) - 0.024, abs(v - 0.07) - 0.036, abs(p[2] - g[2] - i * 0.004) - 0.003)); } return d; }, [add(g, [-0.09, -0.06, -0.03]), add(g, [0.09, 0.08, 0.03])], { tris: 120, bone: 'foreL', arm: 1, cell: 0.004 }); };
// Muñeca de trapo en el regazo
const muneca = (B) => { const g = agarre(B, 1), c = add(g, [0.03, 0.08, 0.02]); pz(B, 'muneca', (p) => (p[1] > c[1] + 0.035 ? [0.8, 0.62, 0.5] : [0.55, 0.22, 0.2]), (p) => min(capsule(p, add(c, [0, -0.09, 0]), add(c, [0, 0.01, 0]), 0.034, 0.018), hypot(p[0] - c[0], p[1] - c[1] - 0.05, p[2] - c[2]) - 0.032), [add(c, [-0.06, -0.14, -0.06]), add(c, [0.06, 0.1, 0.06])], { tris: 140, bone: 'chest', arm: 1, cell: 0.005 }); };
void roundBox; void madera; void TELA;

const defs = {
  // Los que siguen cavando mientras esperan
  w_r_pico: () => hG({ seed: 451, lean: 0.14, step: 0.2, mustache: 0.8, ...DOS, curl: [0.95, 0.95] }, mono, gorra, pico),
  w_r_pico2: () => hG({ seed: 452, lean: 0.26, step: 0.14, armL: [[0.23, 1.16, 0.22], [0.04, 1.08, 0.42]], armR: [[-0.28, 1.14, 0.06], [-0.17, 0.98, 0.24]], dir: DOS.dir, palm: DOS.palm, curl: [0.95, 0.95] }, { ...pana, hem: 0.84 }, null, pico),
  w_r_espuerta: () => hG({ seed: 453, lean: 0.03, ...lleva }, mono, boina(negro), espuerta),
  w_r_senora_espuerta: () => mG({ seed: 454, ...lleva }, { encima: rebeca, tocado: panuelo, pelo: 'coleta', props: espuerta }),
  w_r_carretilla: () => hG({ seed: 455, lean: 0.12, step: 0.1, armL: [[0.27, 1.13, -0.02], [0.27, 0.9, 0.1]], armR: [[-0.27, 1.13, -0.02], [-0.27, 0.9, 0.1]], dir: [[0, -0.6, 0.8], [0, -0.6, 0.8]], palm: bajos.palm, curl: [0.95, 0.95] }, pana, gorra),
  // Los que esperan sentados
  w_r_senora_punto: () => mayor({ seed: 456, sit: 1, lean: 0.12, pelo: 'coleta', ...sosten }, {}, (B) => { rebeca(B); punto(B); }),
  w_r_senora_libro: () => mayor({ seed: 457, sit: 1, lean: 0.12, pelo: 'melena', smile: 0.2, ...sosten }, {}, (B) => { rebeca(B); libro(B); }),
  w_r_naipes: () => hG({ seed: 458, sit: 1, lean: 0.14, mustache: 0.9, armL: [[0.27, 1.1, 0.08], [0.15, 1.12, 0.3]], armR: [[-0.27, 1.09, 0.1], [-0.12, 1.06, 0.36]], dir: [[-0.6, 0.4, 0.7], [0.3, -0.1, 0.9]], palm: [[0.2, 0.3, -0.9], [0, -1, 0]], curl: [0.7, 0.4], legs: { kx: 0.13 } }, pana, gorra, naipes),
  w_r_naipes2: () => hG({ seed: 459, sit: 1, lean: 0.18, hair: 'gris', old: 1, mustache: 0, armL: [[0.27, 1.1, 0.08], [0.15, 1.12, 0.3]], armR: [[-0.27, 1.09, 0.1], [-0.12, 1.06, 0.36]], dir: [[-0.6, 0.4, 0.7], [0.3, -0.1, 0.9]], palm: [[0.2, 0.3, -0.9], [0, -1, 0]], curl: [0.7, 0.4], legs: { kx: 0.15 } }, mono, boina([0.09, 0.1, 0.17]), naipes),
  w_r_nina_banco: () => mayor({ seed: 460, sit: 1, lean: 0.1, s: 0.68, hs: 1.3, nino: 1, pelo: 'coleta', ...juntas }, {}, (B) => { rebeca(B); muneca(B); }),
  // Quien cura y quien ordena la entrada
  w_r_medico: () => hG({ seed: 461, hair: 'gris', mustache: 0.6, lean: 0.16, armL: [[0.24, 1.14, 0.12], [0.12, 1.08, 0.35]], armR: [[-0.24, 1.14, 0.12], [-0.12, 1.1, 0.35]], dir: [[-0.3, -0.3, 0.9], [0.3, -0.3, 0.9]], palm: [[-0.6, -0.7, 0], [0.6, -0.7, 0]] }, traje, null, conAbrigo({ t: RAW, c: blanco, hem: 0.5 })),
  w_r_guia: () => hG({ seed: 462, mustache: 0.7, armR: [[-0.34, 1.3, 0.08], [-0.5, 1.33, 0.28]], dir: [null, [-0.5, 0.1, 0.85]], palm: [[-1, 0, 0], [0.8, 0, 0.5]], curl: [0.4, 0.1] }, { ...pana, hem: 0.8 }, gorra, brazalete),
}; void medias; void MANTO; void uno; void rodillas;
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 8000, [1700, 340, 110])]));
