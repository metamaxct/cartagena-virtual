// Gente de la sierra minera de Cartagena-La Unión hacia 1880: gavia, picadores, palanquineros, fundidores y arrieros. Figuras inventadas: ninguna es un retrato.
// tela = blusa; manto = calzón o mandil; orla = faja.
import { capsule, roundBox, smin } from './taller.mjs';
import { carve, pz, agarre, busto, sombrero } from './palacio-figuras.mjs';
import { fig, manga } from './castillitos.mjs';
import { carveBeast, herd } from './foro.mjs';
import { pico, martillo, lingote } from './minas.mjs';
const { abs, min, max, hypot, sin } = Math, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1], add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const esparto = [0.72, 0.6, 0.38], fieltro = [0.17, 0.14, 0.12], cuero = [0.3, 0.19, 0.12], hierro = [0.22, 0.21, 0.22], fresno = [0.52, 0.38, 0.24], papel = [0.86, 0.82, 0.7];
const blusa = { ...manga, hem: 0.84, belt: null, faja: [TELA, [0.5, 0.36, 0.32], 1], legT: MANTO, legC: uno, legR: 0.014, shoes: { c: esparto } };
const corto = { ...blusa, hem: 0.82, legT: RAW, legC: [0.84, 0.62, 0.48], legR: -0.012, shorts: [MANTO, uno] };
const gorra = (B) => sombrero(B, 'gorra', { t: MANTO }), boina = (B) => sombrero(B, 'boina', { c: fieltro });
const ancho = (B) => B.put({ name: 'ala', head: 1, t: RAW, c: fieltro, sdf: (p) => { const y = p[1] - 1.672 - 0.05 * p[2], r = hypot(p[0] / 0.95, p[2] + 0.004), copa = max(hypot(p[0] / 0.098, (p[2] + 0.004) / 0.116) * 0.1 - 0.1 + 0.14 * max(0, y - 0.02), y - 0.088, -y - 0.01), ala = max(abs(y - 0.35 * max(0, r - 0.14) ** 1.4) - 0.005, r - 0.185, 0.085 - r); return smin(copa, ala, 0.01); }, box: [[-0.22, 1.63, -0.24], [0.22, 1.8, 0.24]], cell: 0.0048, tris: 420, bone: 'hat', fine: 'head' });
const mandil = (B) => pz(B, 'mandil', cuero, (p) => max(busto([p[0], max(p[1], 0.98), p[2]], 0.05 + 0.04 * max(0, 1 - p[1]), B.W), abs(p[0]) - 0.17, 0.5 - p[1], p[1] - 1.32, 0.02 - p[2]), [[-0.19, 0.48, 0], [0.19, 1.34, 0.28]], { tris: 440, bone: 'coat', cell: 0.008 });
const union = (B) => { const g = agarre(B, 1), h = agarre(B, 0), u = add(h, g, -1), l = hypot(...u); return { g, h, k: u.map((v) => v / l) }; };
// Espetón o gancho largo que pasa por las dos manos
const vara = (atras, delante, r, c) => (B) => { const { g, h, k } = union(B), a = add(g, k, -atras), b = add(h, k, delante); pz(B, 'vara', c, (p) => capsule(p, a, b, r), [a, b], { m: 0.04, tris: 130, bone: 'chest', arm: 1, cell: 0.0054 }); };
const guia = (B) => { const g = agarre(B, 1), a = add(g, [0.02, -0.55, 0.14]), b = add(g, [-0.03, 0.75, -0.02]); pz(B, 'palo', fresno, (p) => capsule(p, a, b, 0.014), [a, b], { m: 0.04, tris: 110, bone: 'foreR', arm: 1, cell: 0.0056 }); };
const libreta = (B) => { const g = agarre(B, 0), c = add(g, [-0.05, 0.03, 0.03]); pz(B, 'libreta', (p) => (p[1] > c[1] + 0.35 * (p[2] - c[2]) ? papel : cuero), (p) => max(abs(p[0] - c[0]) - 0.075, abs(p[2] - c[2]) - 0.1, abs(p[1] - c[1] - 0.35 * (p[2] - c[2])) - 0.009), [add(c, [-0.09, -0.06, -0.12]), add(c, [0.09, 0.07, 0.12])], { tris: 60, bone: 'foreL', arm: 1, cell: 0.006 }); };
const tarja = (B) => { const g = agarre(B, 1), c = add(g, [0.02, 0.03, 0.03]); pz(B, 'vale', papel, (p) => roundBox(p, c, [0.05, 0.034, 0.003], 0.002), [add(c, [-0.07, -0.05, -0.02]), add(c, [0.07, 0.05, 0.02])], { tris: 24, bone: 'foreR', arm: 1, cell: 0.004 }); };
const capacho = (B) => { const g = agarre(B, 1), h = agarre(B, 0), c = add(add(g, h).map((v) => v / 2), [0, -0.09, 0.04]); pz(B, 'capacho', (p) => (p[1] > c[1] + 0.1 ? [0.2, 0.2, 0.23] : sin(p[1] * 200) > 0 ? esparto : [0.56, 0.45, 0.27]), (p) => { const y = p[1] - c[1], R = 0.13 + 0.35 * max(0, y + 0.13) * 0.4; return max(hypot(p[0] - c[0], p[2] - c[2]) - R, abs(y) - 0.13); }, [add(c, [-0.21, -0.16, -0.21]), add(c, [0.21, 0.16, 0.21])], { tris: 240, bone: 'chest', arm: 1, cell: 0.008 }); };
// Posturas
const pasa = { armL: [[0.25, 1.12, 0.1], [0.13, 1.04, 0.35]], armR: [[-0.25, 1.12, 0.1], [-0.13, 1.04, 0.35]], dir: [[-0.25, -0.1, 1], [0.25, -0.1, 1]], palm: [[-1, 0.3, 0], [1, 0.3, 0]], curl: [0.4, 0.4], lean: 0.12, spread: 0.16 };
const DOS = { armL: [[0.22, 1.24, 0.24], [0.03, 1.3, 0.42]], armR: [[-0.29, 1.2, 0.08], [-0.17, 1.1, 0.3]], dir: [[-0.6, 0.3, 0.6], [0.5, 0.1, 0.8]], palm: [[-0.3, -0.8, 0.2], [0.4, 0.8, 0]], curl: [0.95, 0.95] };
const nino = (s, seed) => ({ s, hs: 1.26 - 0.3 * (s - 0.74), nino: 1, seed });
const frente = (y, z = 0.42, w = 0.18) => ({ armL: [[0.26, y + 0.09, 0.16], [w, y, z]], armR: [[-0.26, y + 0.09, 0.16], [-w, y, z]], dir: [[-0.6, 0, 0.7], [0.6, 0, 0.7]], palm: [[0, -1, 0], [0, -1, 0]], curl: [0.95, 0.95] });
const defs = {
  w_si_nino: () => fig({ ...nino(0.74, 3001), ...pasa }, corto, gorra),
  w_si_nino2: () => fig({ ...nino(0.8, 3002), ...pasa }, corto, null),
  w_si_nino3: () => fig({ ...nino(0.86, 3003), ...pasa }, { ...blusa, hem: 0.82 }, boina),
  w_si_nino_carga: () => fig({ ...nino(0.8, 3004), ...pasa, lean: -0.04, step: 0.08, armL: [[0.27, 1.12, 0.06], [0.15, 0.98, 0.29]], armR: [[-0.27, 1.12, 0.06], [-0.15, 0.98, 0.29]] }, corto, gorra, capacho),
  w_si_pica: () => fig({ seed: 3005, mustache: 0.9, lean: 0.12, step: 0.2, ...DOS }, blusa, boina, pico),
  w_si_pica2: () => fig({ seed: 3006, beard: 0.8, mustache: 0.8, lean: 0.26, step: 0.14, ...DOS, armL: [[0.23, 1.16, 0.22], [0.04, 1.08, 0.42]], armR: [[-0.28, 1.14, 0.06], [-0.17, 0.98, 0.24]] }, blusa, null, pico),
  w_si_maza: () => fig({ seed: 3007, mustache: 0.7, lean: 0.2, step: 0.14, armL: [[0.25, 1.16, 0.18], [0.1, 1.1, 0.42]], armR: [[-0.3, 1.22, 0.06], [-0.22, 1.28, 0.34]], curl: [0.95, 0.95], dir: [[-0.3, 0, 0.9], [0, 0.1, 1]], palm: [[-0.6, 0.6, 0], [1, 0, 0]] }, blusa, boina, martillo, (B) => { const h = agarre(B, 0), a = add(h, [0, 0, -0.05]), b = add(h, [0, 0.02, 0.4]); pz(B, 'barrena', hierro, (p) => capsule(p, a, b, 0.012), [a, b], { m: 0.03, tris: 90, bone: 'foreL', arm: 1, cell: 0.005 }); }),
  w_si_palanca: () => fig({ seed: 3008, mustache: 1, lean: 0.12, step: 0.14, ...frente(1.18, 0.4, 0.1) }, blusa, ancho),
  w_si_capataz: () => fig({ seed: 3009, mustache: 1.2, hair: 'gris', old: 0.6, armL: [[0.26, 1.15, 0.1], [0.12, 1.16, 0.32]], dir: [[-0.4, 0.2, 0.9], null], palm: [[0, 1, 0], null], curl: [0.55, 0.4] }, { ...manga, coat: 'chaqueta', hem: 0.8, belt: null, vtop: 0.055, vbot: 1.25, tie: null, legT: MANTO, legC: uno }, ancho, libreta),
  w_si_vale: () => fig({ seed: 3010, mustache: 0.8, armR: [[-0.27, 1.14, 0.1], [-0.15, 1.14, 0.34]], dir: [null, [0.2, 0.2, 1]], palm: [null, [0.6, 0.6, 0]], curl: [0.4, 0.7] }, blusa, boina, tarja),
  w_si_funde: () => fig({ seed: 3011, beard: 0.8, mustache: 1, lean: 0.12, step: 0.14, armL: [[0.26, 1.13, 0.16], [0.1, 1.0, 0.4]], armR: [[-0.28, 1.13, 0.02], [-0.2, 0.99, 0.2]], dir: [[-0.5, -0.2, 0.8], [0.4, -0.1, 0.9]], palm: [[-0.3, 0.8, 0], [0.4, -0.8, 0]], curl: [0.95, 0.95] }, blusa, ancho, mandil, vara(0.3, 0.95, 0.012, hierro)),
  w_si_galapago: () => fig({ seed: 3012, mustache: 0.8, lean: -0.02, step: 0.08, armL: [[0.27, 1.12, 0.06], [0.17, 1.03, 0.31]], armR: [[-0.27, 1.12, 0.06], [-0.17, 1.03, 0.31]], curl: [0.5, 0.5], dir: [[-0.4, 0, 0.9], [0.4, 0, 0.9]], palm: [[0, 1, 0], [0, 1, 0]] }, blusa, gorra, mandil, lingote),
  w_si_guia: () => fig({ seed: 3013, mustache: 0.9, step: 0.06, armR: [[-0.28, 1.14, 0.02], [-0.24, 1.06, 0.26]], curl: [0.4, 0.95], dir: [null, [0, 0.1, 1]], palm: [null, [1, 0, 0]] }, blusa, ancho, guia),
  w_si_obrero: () => fig({ seed: 3014, beard: 1, mustache: 1 }, blusa, ancho),
};
export const trabajos = { ...Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9000, [2200, 430, 130])])), burro: () => carveBeast('burro', { ...herd.burro, carga: [0.3, 0.31, 0.34] }) }; // lleva mineral en los serones void min;
