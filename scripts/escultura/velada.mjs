// Gente del verano de 1972: camisas de cuello grande, pantalón de campana, vestidos cortos, marineros de blanco y quien ayuda desde las lanchas.
// Figuras inventadas: ninguna es un retrato. tela = prenda de arriba o vestido; manto = segunda prenda.
import { capsule, ellipsoid, roundBox, smin, smax, smooth } from './taller.mjs';
import { carve, pz, agarre } from './palacio-figuras.mjs';
import { gorro } from './castillitos.mjs';
import { cuero, bolso } from './encuentro.mjs';
import { mangaLarga } from './concierto.mjs';
import { hombreV, mujerV, sentado, torso, beis } from './verano.mjs';
const { abs, min, max, hypot, sin } = Math, RAW = 4, TELA = 2, MANTO = 3, uno = [1, 1, 1], add = (a, b) => a.map((v, i) => v + b[i]), lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const claro = [0.86, 0.84, 0.78], pardo = [0.3, 0.21, 0.14], gris = [0.4, 0.4, 0.42], azul = [0.16, 0.2, 0.33], blanco = [0.9, 0.9, 0.87], negro = [0.06, 0.055, 0.06];
// Pernera que se abre desde la rodilla
const campana = (c, t = RAW) => (B) => [0, 1].forEach((i) => { const { k, a } = B.L[i], b = lerp(k, a, 1.0), m = lerp(k, a, 0.28); B.put({ name: 'campana' + i, upper: false, t, c, box: [m, b], m: 0.16, cell: 0.0066, tris: 220, bone: i ? 'legR' : 'legL', sdf: (p) => { const d = capsule(p, m, b, 0.05, 0.088) - 0.004 * sin(p[0] * 70 + p[2] * 50); return B.o.piernas ? d : max(d, 0.035 - p[1]); } }); });
const largo = (c, t = RAW) => ({ corte: 0.06, ancho: 0.008, c, t, zap: negro });
const el = (spec, c = beis, arriba = {}, ...mas) => hombreV({ smile: 0.25, hair: 'corto', ...spec }, { arriba: { cuello: 'camisa', bajo: 0.87, off: 0.016, botones: claro, ...arriba }, manga: spec.manga || {}, abajo: largo(c), extra: (B) => { if (!spec.sinCampana) campana(c)(B); for (const f of mas) f(B); } });
const ella = (spec, op = {}, ...mas) => mujerV({ smile: 0.3, ...spec }, { falda: { bajo: 0.6, vuelo: 0.05, tirantes: 2, escote: 1.38, pliegues: 8, ...op.falda }, manga: op.manga === 0 ? null : { largo: 0.42, ...op.manga }, pelo: op.pelo || 'melena', extra: (B) => { for (const f of mas) f(B); } });
const reposo = { armL: [[0.262, 1.12, -0.02], [0.24, 0.9, 0.06]], armR: [[-0.262, 1.12, -0.02], [-0.24, 0.9, 0.06]] };
const espalda = { armL: [[0.24, 1.12, -0.1], [0.05, 1.0, -0.18]], armR: [[-0.24, 1.12, -0.1], [-0.05, 1.02, -0.19]], dir: [[-0.85, -0.2, 0], [0.85, -0.2, 0]], palm: [[0, 0, -1], [0, 0, -1]] };
// El brazo derecho arriba, saludando con la mano abierta
const saluda = { armR: [[-0.33, 1.5, 0.05], [-0.36, 1.74, 0.1]], dir: [null, [-0.1, 1, 0.1]], palm: [[-1, 0, 0], [0, 0, 1]], curl: [0.35, 0.05] };
// Las dos manos en un pasamanos a 0,98 m
const baranda = { lean: 0.05, armL: [[0.27, 1.17, 0.06], [0.2, 1.0, 0.27]], armR: [[-0.27, 1.17, 0.06], [-0.2, 1.0, 0.27]], dir: [[-0.35, -0.1, 0.9], [0.35, -0.1, 0.9]], palm: [[0, -1, 0], [0, -1, 0]], curl: [0.7, 0.7] };
const tiende = { lean: 0.24, step: 0.09, armL: [[0.25, 1.2, 0.18], [0.16, 1.03, 0.43]], armR: [[-0.25, 1.2, 0.18], [-0.16, 1.03, 0.43]], dir: [[-0.1, -0.4, 1], [0.1, -0.4, 1]], palm: [[-0.4, 0.8, 0], [0.4, 0.8, 0]], curl: [0.25, 0.25] };
const palmas = { armL: [[0.26, 1.17, 0.1], [0.05, 1.27, 0.29]], armR: [[-0.26, 1.17, 0.1], [-0.05, 1.27, 0.29]], dir: [[-0.25, 0.75, 0.6], [0.25, 0.75, 0.6]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.08, 0.08] };
const senala = { armR: [[-0.31, 1.33, 0.2], [-0.33, 1.43, 0.46]], dir: [null, [0, 0.25, 1]], palm: [[-1, 0, 0], [0.4, -1, 0]], curl: [0.35, 0.5] };
const timon = { armL: [[0.27, 1.15, 0.1], [0.17, 1.12, 0.36]], armR: [[-0.27, 1.15, 0.1], [-0.17, 1.12, 0.36]], dir: [[-0.2, 0.3, 0.9], [0.2, 0.3, 0.9]], palm: [[-1, -0.1, 0], [1, -0.1, 0]], curl: [0.92, 0.92] };
// Manta que cubre hombros y torso; las manos la cierran delante
const manta = (c, bajo = 0.7) => (B) => pz(B, 'manta', (p) => (abs(sin(p[1] * 42)) > 0.93 ? c.map((v) => v * 0.6) : c), (p) => { const y = p[1], k = smooth(1.42, 1.2, y), rx = 0.15 + 0.125 * k + 0.02 * smooth(1.2, bajo, y), rz = 0.1 + 0.105 * k + (B.o.piernas ? 0.05 * smooth(1.05, 0.9, y) : 0.01), r = hypot(p[0] / rx, (p[2] - 0.03) / rz), pl = 0.006 * sin(9 * Math.atan2(p[0], p[2])) * smooth(1.35, 1.0, y); let d = abs((r - 1) * min(rx, rz) - pl) - 0.012; d = smax(d, max(y - 1.45, bajo - y), 0.01); return max(d, -max(abs(p[0]) - 0.02 - 0.05 * smooth(1.3, 1.44, y), 0.05 - p[2], 1.24 - y)); }, [[-0.34, bajo - 0.03, -0.26], [0.34, 1.48, 0.36]], { tris: 900, bone: 'chest', cell: 0.0075 });
const cierra = { armL: [[0.2, 1.12, 0.09], [0.06, 1.2, 0.235]], armR: [[-0.2, 1.12, 0.09], [-0.05, 1.17, 0.24]], dir: [[-0.7, 0.4, 0.3], [0.7, 0.4, 0.3]], palm: [[0, 0, -1], [0, 0, -1]], curl: [0.8, 0.8], smile: 0 };
const papel = (B) => { const g = agarre(B, 0), c = add(g, [-0.03, 0.07, 0.03]); pz(B, 'papel', blanco, (p) => max(abs(p[2] - c[2] + 0.5 * (p[1] - c[1])) - 0.0035, abs(p[0] - c[0]) - 0.075, abs(p[1] - c[1]) - 0.1), [add(c, [-0.09, -0.12, -0.07]), add(c, [0.09, 0.12, 0.07])], { tris: 60, bone: 'foreL', arm: 1, cell: 0.005 }); };
const corbata = (c) => (B) => pz(B, 'corbata', c, (p) => max(abs(torso(B, 0.024)(p)) - 0.006, abs(p[0]) - 0.014 - 0.02 * smooth(1.4, 1.1, p[1]), 1.02 - p[1], p[1] - 1.44, 0.02 - p[2]), [[-0.05, 1.0, 0], [0.05, 1.46, 0.18]], { tris: 110, bone: 'chest', cell: 0.005 });
// Gorro de marinero: banda oscura y plato blanco
const lepanto = (B) => { gorro(B, 'banda', RAW, azul, (p) => { const y = p[1] - 1.69 + 0.1 * p[2], r = hypot(p[0], (p[2] - 0.0) / 1.16); return max(abs(r - 0.091) - 0.006, abs(y) - 0.02); }, 200); gorro(B, 'plato', RAW, blanco, (p) => { const y = p[1] - 1.722 + 0.1 * p[2], r = hypot(p[0], p[2] / 1.12); return smax(r - 0.122 + 1.6 * abs(y) ** 1.3, abs(y) - 0.02, 0.008); }, 260); };
const cuelloMarino = (B) => pz(B, 'cuello', (p) => (abs(abs(p[0]) - 0.12) < 0.006 || abs(p[1] - 1.27) < 0.006 ? blanco : azul), (p) => max(abs(torso(B, 0.022)(p)) - 0.006, abs(p[0]) - 0.14, (p[2] < 0 ? 1.25 : 1.3 + 0.9 * abs(p[0])) - p[1], p[1] - 1.47), [[-0.17, 1.22, -0.17], [0.17, 1.49, 0.17]], { tris: 360, bone: 'chest', cell: 0.0055 });
const aro = (B) => { const g = agarre(B, 1), c = add(g, [0, -0.27, 0.02]); pz(B, 'salvavidas', (p) => (abs(sin(2 * Math.atan2(p[1] - c[1], p[2] - c[2]))) > 0.86 ? [0.72, 0.1, 0.07] : blanco), (p) => hypot(hypot(p[1] - c[1], p[2] - c[2]) - 0.27, p[0] - c[0]) - 0.05, [add(c, [-0.07, -0.34, -0.34]), add(c, [0.07, 0.34, 0.34])], { tris: 420, bone: 'foreR', arm: 1, cell: 0.008 }); };
const cinta = (B) => pz(B, 'cinta', [0.8, 0.2, 0.3], (p) => max(abs(hypot(p[0] / 0.092, (p[1] - 1.63) / 0.112, (p[2] + 0.004) / 0.108) - 1) * 0.1 - 0.006, abs(p[2] - 0.03 + 0.25 * (p[1] - 1.7)) - 0.014, 1.62 - p[1]), [[-0.12, 1.6, -0.06], [0.12, 1.76, 0.1]], { tris: 120, bone: 'head', head: 1, cell: 0.004 });
// Abanico abierto en la mano derecha
const abanico = (B) => { const g = agarre(B, 1); pz(B, 'abanico', (p) => (abs(sin(9 * Math.atan2(p[0] - g[0], p[1] - g[1]))) > 0.9 ? [0.5, 0.36, 0.2] : [0.78, 0.3, 0.26]), (p) => { const x = p[0] - g[0], y = p[1] - g[1], r = hypot(x, y); return max(abs(p[2] - g[2] - 0.003 * sin(18 * Math.atan2(x, y))) - 0.004, r - 0.2, abs(Math.atan2(x, y)) - 1.05); }, [add(g, [-0.21, -0.02, -0.04]), add(g, [0.21, 0.22, 0.04])], { tris: 160, bone: 'foreR', arm: 1, cell: 0.005 }); };
const defs = {
  w_ve_camisa: () => el({ seed: 7201, mustache: 0.7, ...reposo }, beis),
  w_ve_espalda: () => el({ seed: 7202, hair: 'gris', old: 1, ...espalda }, gris),
  w_ve_senala: () => el({ seed: 7203, smile: 0.4, ...senala }, pardo),
  w_ve_palmas: () => el({ seed: 7204, smile: 0.5, mustache: 0.4, ...palmas }, azul),
  w_ve_mini: () => ella({ seed: 7211, ...reposo }, {}, cinta),
  w_ve_vestido: () => ella({ seed: 7212, armR: [[-0.24, 1.12, 0], [-0.1, 1.04, 0.17]], dir: [null, [0.8, 0.1, 0.5]] }, { falda: { bajo: 0.48 }, pelo: 'coleta' }, bolso),
  w_ve_ellapalmas: () => ella({ seed: 7213, smile: 0.5, ...palmas }, { falda: { bajo: 0.52 } }),
  w_ve_mayor: () => ella({ seed: 7214, hair: 'gris', old: 1, s: 0.94, armL: [[0.24, 1.12, 0], [0.08, 1.02, 0.2]], armR: [[-0.24, 1.12, 0], [-0.06, 1.03, 0.21]], dir: [[-0.8, 0.1, 0.4], [0.8, 0.1, 0.4]] }, { falda: { bajo: 0.4, vuelo: 0.05 } }, bolso),
  w_ve_nino: () => hombreV({ seed: 7221, s: 0.7, hs: 1.32, smile: 0.5, nino: 1, ...senala }, { arriba: { cuello: 'polo' }, abajo: { corte: 0.62, ancho: 0.014, c: azul, zap: cuero, calcetin: blanco } }),
  w_ve_nina: () => mujerV({ seed: 7222, s: 0.68, hs: 1.32, smile: 0.5, nino: 1, ...palmas }, { falda: { bajo: 0.66, vuelo: 0.08, tirantes: 2, escote: 1.38 }, manga: { largo: 0.36 }, pelo: 'coleta' }),
  w_ve_sentado: () => el({ seed: 7231, piernas: sentado, armL: [[0.25, 1.12, 0.06], [0.14, 1.035, 0.29]], armR: [[-0.25, 1.12, 0.06], [-0.14, 1.035, 0.29]], dir: [[-0.2, -0.1, 1], [0.2, -0.1, 1]], palm: [[0, -1, 0], [0, -1, 0]], curl: [0.25, 0.25] }, beis),
  w_ve_sentada: () => mujerV({ seed: 7232, smile: 0.4, piernas: sentado, armL: [[0.24, 1.12, 0.05], [0.07, 1.045, 0.26]], armR: [[-0.24, 1.12, 0.05], [-0.06, 1.05, 0.27]], dir: [[-0.8, 0, 0.5], [0.8, 0, 0.5]] }, { arriba: { cuello: 'barco' }, manga: { largo: 0.42 }, abajo: { corte: 0.44, t: MANTO, c: uno, zap: cuero } }),
  // Más maneras de estar sentado: aplaudir, saludar, abanicarse, señalar y cruzar las manos
  w_ve_sentado2: () => el({ seed: 7235, smile: 0.5, piernas: sentado, ...palmas }, azul),
  w_ve_sentado3: () => el({ seed: 7236, hair: 'gris', old: 1, piernas: sentado, armL: [[0.25, 1.12, 0.06], [0.05, 1.04, 0.26]], armR: [[-0.25, 1.12, 0.06], [-0.05, 1.05, 0.27]], dir: [[-0.8, -0.1, 0.5], [0.8, -0.1, 0.5]], curl: [0.4, 0.4] }, gris),
  w_ve_sentado4: () => el({ seed: 7237, smile: 0.4, piernas: sentado, ...senala, armL: [[0.25, 1.12, 0.06], [0.14, 1.035, 0.29]] }, pardo),
  w_ve_sentada2: () => mujerV({ seed: 7238, smile: 0.5, piernas: sentado, ...palmas }, { arriba: { cuello: 'barco' }, manga: { largo: 0.42 }, pelo: 'coleta', abajo: { corte: 0.44, t: MANTO, c: uno, zap: cuero } }),
  w_ve_sentada3: () => mujerV({ seed: 7239, smile: 0.2, hair: 'gris', old: 1, piernas: sentado, armL: [[0.24, 1.12, 0.05], [0.07, 1.045, 0.26]], armR: [[-0.26, 1.15, 0.08], [-0.1, 1.27, 0.24]], dir: [[-0.8, 0, 0.5], [0.3, 0.9, 0.2]], palm: [[0, -1, 0], [0.4, 0, -1]], curl: [0.4, 0.85] }, { arriba: { cuello: 'barco' }, manga: { largo: 0.42 }, abajo: { corte: 0.4, t: MANTO, c: uno, zap: cuero }, extra: abanico }),
  w_ve_autoridad: () => el({ manga: { largo: 1 }, seed: 7233, hair: 'gris', old: 1, mustache: 0.5, smile: 0.1, piernas: sentado, armL: [[0.25, 1.12, 0.06], [0.14, 1.035, 0.29]], armR: [[-0.25, 1.12, 0.06], [-0.14, 1.035, 0.29]], dir: [[-0.2, -0.1, 1], [0.2, -0.1, 1]], palm: [[0, -1, 0], [0, -1, 0]], curl: [0.25, 0.25] }, gris, { bajo: 0.84, off: 0.022 }, (B) => mangaLarga(B, { t: TELA, c: uno }), corbata([0.25, 0.08, 0.1])),
  w_ve_locutor: () => el({ manga: { largo: 1 }, seed: 7234, smile: 0.2, armL: [[0.27, 1.14, 0.07], [0.17, 1.18, 0.3]], dir: [[-0.3, 0.5, 0.8], null], palm: [[-0.8, 0.2, 0.2], [1, 0, 0]], curl: [0.75, 0.35] }, gris, { bajo: 0.84, off: 0.022 }, (B) => mangaLarga(B, { t: TELA, c: uno }), corbata(azul), papel),
  // A bordo: saludan, se apoyan en la baranda
  w_ve_saluda: () => el({ seed: 7241, smile: 0.6, ...saluda }, claro),
  w_ve_ellasaluda: () => ella({ seed: 7242, smile: 0.6, ...saluda }, { falda: { bajo: 0.56 } }, cinta),
  w_ve_baranda: () => el({ seed: 7243, smile: 0.4, ...baranda }, pardo),
  w_ve_ellabaranda: () => ella({ seed: 7244, smile: 0.4, ...baranda }, { pelo: 'coleta' }),
  // Marineros de blanco y gente de las lanchas
  w_ve_marinero: () => el({ seed: 7251, smile: 0, manga: { largo: 0.98, t: RAW, c: blanco }, ...reposo }, blanco, { t: RAW, c: blanco, cuello: 'pico', botones: null }, cuelloMarino, lepanto),
  w_ve_marinerotiende: () => el({ seed: 7252, smile: 0, manga: { largo: 0.98, t: RAW, c: blanco }, ...tiende }, blanco, { t: RAW, c: blanco, cuello: 'pico', botones: null }, cuelloMarino, lepanto),
  w_ve_tiende: () => el({ seed: 7253, smile: 0, ...tiende }, azul),
  w_ve_timon: () => el({ seed: 7254, smile: 0, hair: 'gris', ...timon }, azul),
  w_ve_aro: () => el({ seed: 7255, smile: 0, armR: [[-0.27, 1.13, 0.02], [-0.27, 1.0, 0.2]], dir: [null, [0, -0.2, 1]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.35, 0.92] }, beis, {}, aro),
  w_ve_manta: () => el({ seed: 7261, sinCampana: 1, ...cierra }, pardo, {}, manta([0.42, 0.38, 0.33])),
  w_ve_ellamanta: () => ella({ seed: 7262, ...cierra }, { falda: { bajo: 0.5 } }, manta([0.46, 0.3, 0.26])),
  w_ve_mantasentado: () => el({ seed: 7263, sinCampana: 1, piernas: sentado, ...cierra }, azul, {}, manta([0.36, 0.38, 0.42], 0.93)),
  w_ve_mantasentada: () => mujerV({ seed: 7264, piernas: sentado, ...cierra }, { arriba: { cuello: 'barco' }, abajo: { corte: 0.44, t: MANTO, c: uno, zap: cuero }, extra: manta([0.45, 0.4, 0.3], 0.93) }),
}; void TELA; void ellipsoid; void roundBox; void smin;
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9000, [3400, 1000, 280])]));
