// Artilleros de una batería de costa, 1977: ropa de faena sin insignias, gorra con visera, monos de taller y casco.
// Son figuras inventadas: ninguna retrata a una persona real. Canales: tela = guerrera o mono; manto = pantalón; orla = correaje.
import { capsule, ellipsoid, roundBox, smin, smax, clamp } from './taller.mjs';
import { obra, hombre, manos, sombrero, carve, pz, agarre } from './palacio-figuras.mjs';
import { cabeza, abajoL, abajoR } from './encuentro.mjs';
const { abs, min, max, hypot, sin } = Math, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1];
const add = (a, b) => a.map((v, i) => v + b[i]), negro = [0.055, 0.05, 0.055], metal = [0.2, 0.2, 0.21], madera = [0.36, 0.22, 0.12], cuero = [0.2, 0.13, 0.08], blanco = [0.84, 0.82, 0.76], laton = [0.7, 0.55, 0.28];
const gorro = (B, name, t, c, sdf, tris = 260) => B.put({ name, head: 1, t, c, sdf, box: [[-0.2, 1.58, -0.2], [0.2, 1.84, 0.25]], cell: 0.0046, tris, bone: 'hat', fine: 'head' });
// Gorra de faena: copa baja, plana por arriba y visera corta
const faena = (B) => { const q = (p) => [p[0], p[1] - 1.672 - 0.06 * p[2], p[2] - 0.002]; gorro(B, 'gorra', TELA, (p) => { const y = q(p)[1]; return y > 0.004 && y < 0.03 ? [0.86, 0.86, 0.86] : uno; }, (p) => { const [x, y, z] = q(p), w = 0.094 + 0.012 * clamp(y / 0.05); let d = smax((hypot(x / w, z / (w * 1.16)) - 1) * w, max(y - 0.056 - 0.16 * z, -0.004 - y), 0.02); return smin(d, max(hypot(x / 0.082, (z - 0.095) / 0.098) * 0.085 - 0.085, abs(y + 0.004 + 0.28 * max(0, z - 0.1) + 1.6 * x * x) - 0.005, 0.075 - z), 0.006); }, 420); };
const boina = (B) => sombrero(B, 'boina', { c: negro });
const casco = (B) => gorro(B, 'casco', RAW, [0.2, 0.22, 0.13], (p) => { const y = p[1] - 1.662 - 0.03 * p[2], r = hypot(p[0] / 0.118, y / 0.118, (p[2] + 0.004) / 0.138); return smin(smax((r - 1) * 0.118, -y - 0.006, 0.006), max(abs(y + 0.004 + 0.1 * abs(p[0])) - 0.006, hypot(p[0] / 0.9, p[2] + 0.004) - 0.152, 0.1 - hypot(p[0], p[2])), 0.012); }, 380);
// ---------- ropa ----------
const bot = (y, x = 0) => ({ c: [0.16, 0.16, 0.1], r: 0.0065, at: y.map((v) => [x, v]) });
const inst = { coat: 'cerrada', hem: 0.9, belt: [0.09, 0.07, 0.05], legR: 0.012, shoes: { c: negro }, buttons: bot([1.4, 1.31, 1.22, 1.13]), sleeves: { r: [0.062, 0.05, 0.039] } };
const manga = { ...inst, coat: 'blusa', belt: [0.12, 0.1, 0.07], sleeves: { r: [0.064, 0.052, 0.043] } };
const mono = { coat: 'cerrada', hem: 0.9, legT: TELA, legC: uno, legR: 0.012, belt: null, shoes: { c: negro }, buttons: bot([1.4, 1.28, 1.16, 1.04]), sleeves: { r: [0.064, 0.052, 0.042] } };
function fig(spec, body, tocado, ...props) {
  const B = obra({ armL: abajoL, armR: abajoR, ...spec }); cabeza(B, { hair: 'corto', mustache: spec.mustache ?? 0, seed: spec.seed, smile: 0 });
  hombre(B, { ...body, legs: spec.legs || { spread: spec.spread ?? 0.1, step: spec.step ?? 0.03 } }); manos(B, { curl: spec.curl || [0.4, 0.4], dir: spec.dir, palm: spec.palm }); tocado?.(B); for (const p of props) p(B); return B;
}
// ---------- lo que llevan ----------
const aceitera = (B) => { const g = agarre(B, 1), c = add(g, [0, -0.02, 0.02]); pz(B, 'aceitera', laton, (p) => { const q = p.map((v, i) => v - c[i]), r = hypot(q[0], q[2]); return min(smin(max(r - 0.045, abs(q[1]) - 0.04), max(r - 0.045 + 0.7 * (q[1] - 0.03), abs(q[1] - 0.06) - 0.03), 0.006), capsule(q, [0, 0.08, 0], [0.02, 0.15, 0.17], 0.006, 0.003)); }, [add(c, [-0.06, -0.06, -0.06]), add(c, [0.06, 0.18, 0.2])], { tris: 220, bone: 'foreR', arm: 1, cell: 0.004 }); };
const botonera = (B) => { const g = agarre(B, 1), c = add(g, [0, 0.03, 0.01]); pz(B, 'botonera', (p) => (p[1] > c[1] + 0.03 ? [0.62, 0.08, 0.06] : [0.78, 0.6, 0.12]), (p) => min(roundBox(p, c, [0.03, 0.085, 0.026], 0.01), capsule(p, add(c, [0, 0.08, 0]), add(c, [0, 0.62, -0.02]), 0.008)), [add(c, [-0.05, -0.11, -0.05]), add(c, [0.05, 0.64, 0.05])], { tris: 200, bone: 'foreR', arm: 1, cell: 0.005 }); };
const auricular = (B) => { const g = agarre(B, 1), a = add(g, [0.02, 0.09, 0.02]), b = add(g, [0.03, -0.07, 0.05]); pz(B, 'auricular', negro, (p) => min(capsule(p, a, b, 0.013), ellipsoid(p, add(a, [0.012, 0, 0]), [0.024, 0.032, 0.032]), ellipsoid(p, add(b, [0.014, 0, 0]), [0.024, 0.03, 0.03])), [a, b], { m: 0.05, tris: 180, bone: 'foreR', arm: 1, cell: 0.004 }); };
const gemelos = (B) => { const g = agarre(B, 1), h = agarre(B, 0), m = g.map((v, i) => (v + h[i]) / 2); pz(B, 'gemelos', negro, (p) => { let d = 9; for (const s of [-1, 1]) d = min(d, capsule(p, add(m, [s * 0.034, 0.0, -0.05]), add(m, [s * 0.04, 0.005, 0.035]), 0.021), capsule(p, add(m, [s * 0.045, 0.005, 0.045]), add(m, [s * 0.048, 0.006, 0.085]), 0.031)); return min(d, capsule(p, add(m, [-0.03, 0, 0]), add(m, [0.03, 0, 0]), 0.012)); }, [add(m, [-0.1, -0.05, -0.09]), add(m, [0.1, 0.05, 0.13])], { tris: 260, bone: 'head', cell: 0.004 }); };
const saquete = (B) => { const g = agarre(B, 1), h = agarre(B, 0), m = g.map((v, i) => (v + h[i]) / 2), c = add(m, [0, 0.05, 0.0]); pz(B, 'saquete', (p) => (abs(abs(p[0] - c[0]) - 0.13) < 0.012 ? [0.5, 0.38, 0.24] : blanco), (p) => smax(hypot(p[1] - c[1], p[2] - c[2]) - 0.165 + 0.01 * sin(p[0] * 40) * 0.3, abs(p[0] - c[0]) - 0.22, 0.03), [add(c, [-0.25, -0.19, -0.19]), add(c, [0.25, 0.19, 0.19])], { tris: 260, bone: 'chest', arm: 1, cell: 0.008 }); };
const carpeta = (B) => { const g = agarre(B, 0), c = add(g, [-0.07, 0.03, 0.02]); pz(B, 'carpeta', (p) => (p[1] > c[1] + 0.006 + 0.35 * (p[2] - c[2]) ? [0.86, 0.84, 0.76] : madera), (p) => { const y = p[1] - c[1] - 0.35 * (p[2] - c[2]); return max(abs(p[0] - c[0]) - 0.11, abs(p[2] - c[2]) - 0.15, abs(y) - 0.008); }, [add(c, [-0.13, -0.08, -0.17]), add(c, [0.13, 0.1, 0.17])], { tris: 60, bone: 'foreL', arm: 1, cell: 0.006 }); };
const fusil = (B) => { const a = [-0.2, 1.52, -0.13], b = [-0.17, 0.72, -0.17]; pz(B, 'fusil', (p) => (p[1] > 1.3 || (p[1] < 1.12 && p[1] > 1.02) ? metal : madera), (p) => { let d = min(capsule(p, [-0.215, 1.78, -0.12], a, 0.011), capsule(p, a, [-0.19, 1.2, -0.145], 0.02), capsule(p, [-0.19, 1.2, -0.145], [-0.18, 0.98, -0.155], 0.026)); d = smin(d, capsule(p, [-0.18, 0.98, -0.155], b, 0.022, 0.04), 0.015); return min(d, capsule(p, [-0.185, 1.08, -0.15], [-0.18, 1.0, -0.24], 0.013)); }, [[-0.25, 0.66, -0.27], [-0.13, 1.8, -0.09]], { m: 0.02, tris: 260, bone: 'chest', cell: 0.006 }); };
// ---------- posturas ----------
const espalda = { armL: [[0.25, 1.12, -0.07], [0.05, 0.98, -0.2]], armR: [[-0.25, 1.12, -0.07], [-0.05, 1.0, -0.21]], dir: [[-0.9, -0.2, 0], [0.9, -0.1, 0]], palm: [[0, 0, -1], [0, 0, -1]] };
const empujar = { armL: [[0.23, 1.16, 0.14], [0.17, 1.05, 0.38]], armR: [[-0.23, 1.16, 0.14], [-0.17, 1.05, 0.38]], dir: [[0, 0.1, 1], [0, 0.1, 1]], palm: [[0, -1, 0.2], [0, -1, 0.2]], curl: [0.8, 0.8] };
const alOido = { armR: [[-0.27, 1.3, 0.13], [-0.115, 1.56, 0.075]], dir: [null, [0.35, 0.9, -0.1]], palm: [null, [1, 0, 0]], curl: [0.4, 0.8] };
const defs = {
  w_c_mozo: () => fig({ seed: 701 }, inst, faena),
  w_c_guia: () => fig({ seed: 702, armL: [[0.27, 1.38, 0.16], [0.18, 1.5, 0.38]], armR: [[-0.26, 1.24, 0.14], [-0.18, 1.28, 0.4]], dir: [[0, 0.3, 1], [0, 0.2, 1]], palm: [[-0.8, 0, -0.2], [0.8, 0, -0.2]], curl: [0.35, 0.4], step: 0.1 }, manga, boina),
  w_c_boton: () => fig({ seed: 703, mustache: 0.8, armR: [[-0.26, 1.15, 0.1], [-0.17, 1.24, 0.32]], dir: [null, [0.1, 0.3, 1]], palm: [null, [1, 0, 0]], curl: [0.4, 0.9] }, manga, faena, botonera),
  w_c_maquinista: () => fig({ seed: 704, ...espalda }, mono, boina),
  w_c_engrasa: () => fig({ seed: 705, lean: 0.12, mustache: 0.9, armL: [[0.27, 1.14, 0.06], [0.22, 1.04, 0.3]], armR: [[-0.26, 1.2, 0.14], [-0.16, 1.28, 0.4]], dir: [[0, -0.1, 1], [0.1, 0.1, 1]], palm: [[0, -1, 0], [1, 0, 0]], curl: [0.6, 0.9] }, mono, faena, aceitera),
  w_c_empuja: () => fig({ seed: 706, lean: 0.14, ...empujar, step: 0.12 }, manga, faena),
  w_c_saca: () => fig({ seed: 707, lean: 0.1, armL: [[0.26, 1.2, 0.16], [0.2, 1.18, 0.42]], armR: [[-0.26, 1.2, 0.16], [-0.2, 1.18, 0.42]], dir: [[-0.2, 0, 1], [0.2, 0, 1]], palm: [[-0.4, 0.8, 0], [0.4, 0.8, 0]], curl: [0.3, 0.3], step: 0.08 }, manga, boina),
  w_c_abraza: () => fig({ seed: 708, lean: -0.05, armL: [[0.27, 1.12, 0.08], [0.13, 1.03, 0.3]], armR: [[-0.27, 1.12, 0.08], [-0.13, 1.03, 0.3]], dir: [[-0.5, 0.1, 0.8], [0.5, 0.1, 0.8]], palm: [[-0.3, 1, 0], [0.3, 1, 0]], curl: [0.3, 0.3] }, manga, faena, saquete),
  w_c_palanca: () => fig({ seed: 709, mustache: 1, armL: [[0.25, 1.14, 0.1], [0.14, 1.12, 0.34]], armR: [[-0.26, 1.2, 0.12], [-0.2, 1.24, 0.38]], dir: [[0, 0, 1], [0, 0.1, 1]], palm: [[0, -1, 0.2], [0, -1, 0.2]], curl: [0.9, 0.9] }, manga, faena),
  w_c_telefono: () => fig({ seed: 710, ...alOido }, inst, faena, auricular),
  w_c_punteria: () => fig({ seed: 711, sit: 1, lean: 0.08, armL: [[0.25, 1.16, 0.12], [0.16, 1.12, 0.4]], armR: [[-0.25, 1.18, 0.12], [-0.16, 1.24, 0.4]], dir: [[-0.1, 0.1, 1], [0.1, 0.1, 1]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.9, 0.9], legs: { kx: 0.15 } }, manga, boina),
  w_c_cierre: () => fig({ seed: 712, mustache: 0.8, lean: 0.06, armL: [[0.27, 1.2, 0.1], [0.24, 1.26, 0.35]], armR: [[-0.28, 1.26, 0.1], [-0.22, 1.38, 0.34]], dir: [[0, 0.2, 1], [0, 0.3, 1]], palm: [[-0.6, -0.6, 0], [0.6, -0.6, 0]], curl: [0.8, 0.9], step: 0.1 }, manga, boina),
  w_c_jefe: () => fig({ seed: 713, mustache: 1, armR: [[-0.33, 1.42, 0.02], [-0.34, 1.68, 0.06]], dir: [null, [0, 1, 0.1]], palm: [null, [0.2, 0, 1]], curl: [0.4, 0.1] }, inst, faena),
  w_c_oficial: () => fig({ seed: 714, mustache: 0.7, armL: [[0.26, 1.13, 0.05], [0.13, 1.1, 0.29]], armR: [[-0.26, 1.13, 0.06], [-0.05, 1.18, 0.3]], dir: [[-0.4, 0, 0.9], [0.5, 0, 0.8]], palm: [[-0.3, 1, 0], [0.3, -1, 0]], curl: [0.6, 0.7] }, inst, faena, carpeta),
  w_c_oidos: () => fig({ seed: 715, lean: 0.06, armL: [[0.3, 1.46, 0.05], [0.115, 1.6, 0.03]], armR: [[-0.3, 1.46, 0.05], [-0.115, 1.6, 0.03]], dir: [[-0.35, 0.9, -0.2], [0.35, 0.9, -0.2]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.2, 0.2] }, inst, casco),
  w_c_mira: () => fig({ seed: 716, armL: [[0.27, 1.4, 0.16], [0.07, 1.6, 0.2]], armR: [[-0.27, 1.4, 0.16], [-0.07, 1.6, 0.2]], dir: [[-0.35, 0.5, 0.6], [0.35, 0.5, 0.6]], palm: [[-0.7, 0, 0.3], [0.7, 0, 0.3]], curl: [0.7, 0.7] }, inst, faena, gemelos),
  w_c_guardia: () => fig({ seed: 717, armR: [[-0.26, 1.17, 0.05], [-0.19, 1.36, 0.17]], dir: [null, [0, 0.7, -0.3]], palm: [null, [1, 0, 0]], curl: [0.45, 0.9] }, inst, casco, fusil),
}; void ellipsoid; void MANTO; void cuero;
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 8000, [1700, 340, 110])]));
export { fig, mono, manga, inst, boina, faena, gorro };
