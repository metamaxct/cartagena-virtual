// Gente de la guerra (Cartagena, 1936-1939): vecinos de la plaza del Risueño, sanitarios, bomberos, marineros, soldados y pescadores.
// Son figuras inventadas: ninguna retrata a una persona real. Mismo escultor que la gente de El Encuentro y de verano.mjs.
// Canales: tela = chaqueta, vestido o mono; manto = pantalón, abrigo o manta; orla = adorno. Los sentados llevan y = 0 en el asiento.
import { capsule, ellipsoid, sphere, roundBox, smin, smax, smooth, noise, clamp } from './taller.mjs';
import { obra, hombre, dama, manos, mangas, sombrero, carve, pz, agarre, busto, chain, loft, toquilla } from './palacio-figuras.mjs';
import { cabeza, pelos, abrigo, abajoL, abajoR, cuero } from './encuentro.mjs';
import { hombreV, mujerV } from './verano.mjs';
const { sin, cos, abs, min, max, hypot, atan2, PI } = Math, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1];
const add = (a, b) => a.map((v, i) => v + b[i]), caja = (c, w, h, d) => [add(c, [-w, -h, -d]), add(c, [w, h, d])];
const pleat = (u) => { const t = abs((((u % 1) + 1) % 1) * 2 - 1); return 1 - 1.7 * t * t * t - 0.25; };
const negro = [0.06, 0.055, 0.06], blanco = [0.86, 0.85, 0.8], madera = [0.42, 0.27, 0.15], hierro = [0.12, 0.12, 0.13], medias = [0.42, 0.3, 0.22], alpargata = [0.62, 0.55, 0.42], fieltroC = [0.14, 0.12, 0.11];

// ---------- cabezas ----------
const gorro = (B, name, c, sdf, tris = 260, t = RAW) => B.put({ name, head: 1, t, c, sdf, box: [[-0.2, 1.6, -0.22], [0.2, 1.84, 0.24]], cell: 0.0046, tris, bone: 'hat', fine: 'head' });
const fieltro = (B, c = fieltroC) => { // sombrero de ala corta con la copa hendida
  const q = (p) => [p[0], p[1] - 1.672 - 0.12 * p[2], p[2] - 0.002];
  gorro(B, 'copa', (p) => { const [, y] = q(p); return y > 0.008 && y < 0.03 ? c.map((v) => v * 0.45) : c; }, (p) => { const [x, y, z] = q(p), r = hypot(x / 0.098, z / 0.116), alto = 0.108 - 0.03 * Math.exp(-((x / 0.03) ** 2)) * smooth(-0.09, 0.05, z) - 0.2 * max(0, abs(x) - 0.06); let d = smax((r - 1 + 1.1 * max(0, y) * smooth(0, 0.12, z)) * 0.095, max(y - alto, -0.012 - y), 0.014); const R = hypot(x / 0.94, z), ala = max(abs(y + 0.004 - 0.02 * smooth(0.1, 0.17, R) * (z > 0 ? -0.6 : 1) - 0.12 * abs(x) * smooth(0.1, 0.17, R)) - 0.0055, R - 0.163, 0.06 - R); return smin(d, ala, 0.01); }, 420);
};
const gorrillo = (B, c, borla) => { // gorro cuartelero
  gorro(B, 'gorrillo', c, (p) => { const y = p[1] - 1.662 - 0.05 * p[2] - 0.1 * p[0], z = p[2] + 0.004, w = 0.084 * (1 - clamp(y / 0.105) ** 1.6 * 0.86), L = 0.108 - 0.012 * clamp(y / 0.1); return smax(smax((hypot(p[0] / w, z / L) - 1) * w, abs(y - 0.04) - 0.055, 0.012), -max(abs(y - 0.024) - 0.0022, 0.07 - hypot(p[0], z * 0.8)), 0.003); }, 320);
  if (borla) gorro(B, 'borla', borla, (p) => min(capsule(p, [0.004, 1.752, 0.095], [0.006, 1.715, 0.122], 0.003), ellipsoid(p, [0.007, 1.7, 0.125], [0.008, 0.017, 0.008])), 60);
};
const casco = (B, c) => gorro(B, 'casco', c, (p) => { const y = p[1] - 1.665, r = hypot(p[0] / 0.105, y / 0.11, (p[2] + 0.004) / 0.124); let d = max((r - 1) * 0.105, -y); d = smin(d, max(abs(y + 0.004 + 0.12 * max(0, p[2] - 0.08)) - 0.005, hypot(p[0] / 0.86, p[2]) - 0.15), 0.008); return smin(d, max(abs(p[0]) - 0.008, abs(hypot(y / 0.11, (p[2] + 0.004) / 0.124) - 1.04) * 0.11 - 0.01, -y), 0.006); }, 360);
const cofia = (B) => { sombrero(B, 'panuelo', { t: RAW, c: blanco }); };

// ---------- montaje ----------
const cara = (B, s, pelo) => { cabeza(B, { hair: pelo ? 'ninguno' : s.hair || 'corto', mustache: s.mustache ?? 0, beard: s.beard, seed: s.seed, smile: s.smile ?? 0, old: s.old, earrings: s.woman && !s.nino && !s.sit }); if (pelo) pelos[pelo](B); };
const pana = { coat: 'chaqueta', hem: 0.8, vtop: 0.05, vbot: 1.26, tie: null, vest: null, shoes: { c: cuero }, shirt: [0.78, 0.75, 0.68] };
const traje = { ...pana, hem: 0.77, vbot: 1.2, vtop: 0.058, tie: [RAW, [0.1, 0.1, 0.14], 1], vest: [TELA, [0.9, 0.9, 0.9]], shirt: [0.9, 0.88, 0.82], shoes: { c: negro } };
const mono = { coat: 'blusa', hem: 0.9, legT: TELA, legC: uno, legR: 0.01, belt: [0.16, 0.1, 0.06], shoes: { c: alpargata }, sleeves: { r: [0.064, 0.05, 0.04] } };
const bluson = { coat: 'cerrada', hem: 0.9, belt: [0.17, 0.1, 0.06], legR: 0.006, shoes: { c: cuero }, buttons: { c: [0.25, 0.2, 0.15], r: 0.0075, at: [1.4, 1.31, 1.22, 1.13].map((y) => [0, y]) } };
const mar = { coat: 'blusa', collar: false, hem: 0.88, faja: [RAW, negro, 0], shoes: { c: alpargata }, sleeves: { r: [0.06, 0.047, 0.036] } };
function hG(spec, body, tocado, props) { const B = obra({ armL: abajoL, armR: abajoR, ...spec }); cara(B, spec); hombre(B, { ...body, ...(spec.legs ? { legs: spec.legs } : { legs: { spread: 0.1, step: spec.step ?? 0.03 } }) }); manos(B, { curl: spec.curl || [0.4, 0.4], dir: spec.dir, palm: spec.palm }); tocado?.(B); props?.(B); return B; }
const boina = (c) => (B) => sombrero(B, 'boina', { c }), gorra = (B) => sombrero(B, 'gorra', { t: MANTO });
// Abrigo sobre lo que ya lleva: mangas propias y cuello vuelto
const conAbrigo = (o = {}) => (B) => { abrigo(B, { t: MANTO, hem: 0.44, bulto: 0.026, cremallera: null, ...o }); mangas(B, { t: o.t ?? MANTO, c: o.c || uno, r: [0.072, 0.058, 0.046], name: 'mangabrigo' }); pz(B, 'botonesab', [0.1, 0.09, 0.08], (p) => { let d = 9; for (const y of [1.34, 1.2, 1.06, 0.9]) for (const x of [-0.035, 0.035]) d = min(d, ellipsoid(p, [x, y, 0.147 + (y < 1 ? 0.006 : 0)], [0.012, 0.012, 0.01])); return d; }, [[-0.06, 0.86, 0.1], [0.06, 1.37, 0.18]], { tris: 90, far: 0, bone: 'coat' }); };
// Mujer de calle de los años treinta: falda bajo la rodilla, medias y zapato bajo
const mG = (spec, { bajo = 0.37, pelo = 'melena', manga = 1, encima, tocado, props } = {}) => mujerV({ smile: 0, ...spec }, { pelo, falda: { bajo, vuelo: 0.022, tirantes: 2, escote: 1.4, pliegues: 9, cinto: [0.12, 0.1, 0.09] }, abajo: { zap: negro }, extra: (B) => { if (manga) mangas(B, { t: TELA, r: [0.056, 0.045, 0.035] }); encima?.(B); tocado?.(B); props?.(B); } });
const rebeca = (B) => { abrigo(B, { t: MANTO, hem: 0.88, bulto: 0.016, mujer: 1, cremallera: null, abierto: 0.35, cuello: 0 }); mangas(B, { t: MANTO, r: [0.06, 0.05, 0.038], name: 'mangarebeca' }); };
const panuelo = (B) => sombrero(B, 'panuelo', { t: TELA, band: 0.3 }), mAbrigo = conAbrigo({ mujer: 1, hem: 0.42 });
// Manta por los hombros, cerrada delante; las manos la sujetan por dentro
function manta(B, { hem = 0.4, t = MANTO } = {}) {
  const S = B.sit, F = loft(S ? [[0.93, 0.255, 0.2, 0.01], [1.1, 0.27, 0.2, 0.015], [1.28, 0.28, 0.18, 0.005], [1.4, 0.238, 0.14, -0.005], [1.48, 0.1, 0.096, -0.002], [1.51, 0.085, 0.085, 0]] : [[hem - 0.01, 0.25, 0.195, 0], [0.8, 0.262, 0.195, 0.005], [1.1, 0.268, 0.19, 0.01], [1.28, 0.275, 0.175, 0.005], [1.4, 0.236, 0.14, -0.005], [1.48, 0.1, 0.096, -0.002], [1.51, 0.085, 0.085, 0]]);
  const f = (p) => { const a = atan2(p[0], p[2]); let d = F(p); if (d < 0.06) d -= 0.011 * pleat(a * 2.1 + p[1] * 1.6 * (p[0] > 0 ? 1 : -1) + 0.7 * noise(p[0] * 6, p[1] * 4, B.o.seed)) * smooth(1.5, 1.3, p[1]) - 0.008 * smooth(0.012, 0, abs(p[0] - 0.02 - 0.05 * sin(p[1] * 5))) * smooth(0, 0.05, p[2]); return d; };
  B.put({ name: 'manta', t, c: (p) => (abs(((p[1] * 3.1) % 1 + 1) % 1 - 0.5) < 0.05 ? [0.62, 0.62, 0.62] : uno), sdf: (p) => max(f(p), (S ? 0.94 : hem + 0.03 * sin(atan2(p[0], p[2]) * 3)) - p[1]), nsdf: f, box: [[-0.31, S ? 0.92 : hem - 0.05, -0.25], [0.31, 1.53, 0.27]], cell: 0.0075, tris: 1350, bone: S ? 'torso' : 'skirt' });
  if (S) B.put({ name: 'regazo', upper: false, t, c: uno, sdf: (p) => { let d = smin(roundBox(p, [0, 0.1, 0.2], [0.205, 0.095, 0.29], 0.07), roundBox(p, [0, -0.04, 0.45], [0.21, 0.165, 0.085], 0.06), 0.06); return d - 0.012 * pleat(p[0] * 9 + p[2] * 4); }, box: [[-0.27, -0.25, -0.13], [0.27, 0.25, 0.6]], cell: 0.009, tris: 520, bone: 'hips' });
}
const dentro = { armL: [[0.2, 1.13, 0.06], [0.05, 1.2, 0.15]], armR: [[-0.2, 1.13, 0.06], [-0.05, 1.25, 0.15]], dir: [[-0.6, 0.5, 0.2], [0.6, 0.5, 0.2]] };
// Hatillo con un niño de pecho
const criatura = (B) => { const a = [0.13, 1.2, 0.2], b = [-0.12, 1.12, 0.22]; pz(B, 'mantilla', (p) => (p[0] > 0.14 && p[2] > 0.215 ? [0.78, 0.52, 0.42] : [0.82, 0.79, 0.72].map((v) => v * (0.9 + 0.1 * sin(p[0] * 90 + p[1] * 40)))), (p) => smin(capsule(p, a, b, 0.078, 0.058), sphere(p, [0.165, 1.235, 0.2], 0.07), 0.03) - 0.004 * pleat(p[0] * 18 + p[1] * 9), [[-0.22, 1.02, 0.1], [0.26, 1.34, 0.32]], { tris: 520, cell: 0.006 }); };
const acuna = { armL: [[0.25, 1.14, 0.06], [0.02, 1.09, 0.27]], armR: [[-0.25, 1.13, 0.06], [-0.04, 1.06, 0.27]], dir: [[-1, 0.1, 0.1], [1, 0.05, 0.1]], palm: [[0, 0.5, -1], [0, 0.6, -1]], curl: [0.4, 0.4] };
const brazalete = (B) => { const { S, E } = B.pose(0), m = S.map((v, i) => v + (E[i] - v) * 0.55), n = S.map((v, i) => v + (E[i] - v) * 0.8); pz(B, 'brazalete', (p) => (min(abs(p[1] - (m[1] + n[1]) / 2), abs(p[2] - (m[2] + n[2]) / 2)) < 0.008 && p[0] > m[0] + 0.02 ? [0.62, 0.07, 0.07] : blanco), (p) => max(capsule(p, m, n, 0.066, 0.063), abs(p[1] - (m[1] + n[1]) / 2) - 0.04), [m, n], { m: 0.1, tris: 160, bone: 'armL', arm: 1 }); };
// Lo que llevan en la mano
export const FAROL = [-0.235, 1.03, 0.36]; // centro de la llama del farol de mano
const farol = (B) => { const g = agarre(B, 1), c = add(g, [0, -0.2, 0.03]); FAROL.splice(0, 3, ...c); pz(B, 'farol', (p) => { const y = p[1] - c[1]; return abs(y) < 0.05 ? [1, 0.72, 0.34] : hierro; }, (p) => { const q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], r = hypot(q[0], q[2]); let d = max(r - 0.04 - 0.012 * cos(q[1] * 40), abs(q[1]) - 0.055); d = min(d, max(r - 0.055, abs(q[1] + 0.075) - 0.024), max(r - 0.052 + 0.5 * (q[1] - 0.055), abs(q[1] - 0.075) - 0.022)); for (const s of [-1, 1]) d = min(d, capsule(q, [s * 0.058, -0.07, 0], [s * 0.05, 0.1, 0], 0.004)); return min(d, chain([[-0.05, 0.1, 0], [-0.03, 0.17, 0], [0, 0.195, -0.02], [0.03, 0.17, 0], [0.05, 0.1, 0]], 0.0045)(q)); }, caja(c, 0.09, 0.22, 0.09), { tris: 420, bone: 'foreR', arm: 1 }); };
const pala = (B) => { const g = agarre(B, 1), h = agarre(B, 0), u = h.map((v, i) => v - g[i]), l = hypot(...u), d1 = u.map((v) => v / l), a = g.map((v, i) => v - d1[i] * 0.3), b = h.map((v, i) => v + d1[i] * 0.42); pz(B, 'mango', madera, (p) => capsule(p, a, b, 0.015), [a, b], { m: 0.04, tris: 120, bone: 'chest', arm: 1, cell: 0.005 }); const c = b.map((v, i) => v + d1[i] * 0.13); pz(B, 'hoja', hierro, (p) => { const q = p.map((v, i) => v - c[i]), k = q[0] * d1[0] + q[1] * d1[1] + q[2] * d1[2], r = q.map((v, i) => v - k * d1[i]), n = [0, d1[2], -d1[1]], w = r[1] * n[1] + r[2] * n[2], x = hypot(...r) ** 2 - w * w; return max(abs(w - 0.3 * x) - 0.005, Math.sqrt(max(0, x)) - 0.1 + 0.25 * max(0, k - 0.06), abs(k) - 0.15); }, [c], { m: 0.2, tris: 160, bone: 'chest', arm: 1 }); };
const cubo = (B) => { const g = agarre(B, 1), c = add(g, [0, -0.25, 0]); pz(B, 'cubo', (p) => (p[1] > c[1] + 0.06 && hypot(p[0] - c[0], p[2] - c[2]) < 0.1 ? [0.5, 0.4, 0.27] : [0.34, 0.35, 0.36]), (p) => { const q = p.map((v, i) => v - c[i]), r = hypot(q[0], q[2]), R = 0.108 + 0.16 * q[1]; let d = max(r - R, abs(q[1]) - 0.12); d = max(d, -max(r - R + 0.008, 0.07 - q[1])); return min(d, max(abs(hypot(q[0], q[1] - 0.12) - 0.125) - 0.004, abs(q[2]) - 0.005, 0.12 - q[1])); }, caja(c, 0.16, 0.27, 0.16), { tris: 300, bone: 'foreR', arm: 1, cell: 0.005 }); };
const baston = (B) => { const g = B.sit ? B.world(agarre(B, 1)) : agarre(B, 1), f = [g[0] - 0.02, B.sit ? -0.43 : 0.01, g[2] + 0.08]; pz(B, 'baston', madera, chain([add(g, [0, 0.0, -0.07]), add(g, [0, 0.018, -0.02]), add(g, [0, 0.0, 0.03]), f], [0.013, 0.014, 0.013, 0.01]), [add(g, [0, 0.04, -0.09]), f], { m: 0.03, tris: 150, bone: 'foreR', arm: 1, upper: !B.sit }); };
const peto = (B) => pz(B, 'peto', blanco, (p) => max(busto(p, 0.034, B.W), abs(p[0]) - 0.1, 1.08 - p[1], p[1] - 1.34, -p[2]), [[-0.12, 1.06, 0], [0.12, 1.36, 0.18]], { tris: 150, bone: 'chest' });
const rodillas = { armL: [[0.23, 1.14, 0.12], [0.11, 1.06, 0.34]], armR: [[-0.23, 1.14, 0.12], [-0.1, 1.05, 0.35]], dir: [[-0.45, -0.2, 0.8], [0.45, -0.2, 0.8]], palm: [[-0.4, -0.9, 0], [0.4, -0.9, 0]] };
const juntas = { armL: [[0.23, 1.13, 0.05], [0.035, 1.12, 0.25]], armR: [[-0.23, 1.13, 0.05], [-0.035, 1.12, 0.25]], dir: [[-0.35, 0.5, 0.5], [0.35, 0.5, 0.5]], palm: [[-1, 0, 0.1], [1, 0, 0.1]], curl: [0.55, 0.55] };
const bajos = { armL: [[0.25, 1.1, 0.03], [0.265, 0.86, 0.1]], armR: [[-0.25, 1.1, 0.03], [-0.265, 0.86, 0.1]], dir: [[0, -1, 0.1], [0, -1, 0.1]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.95, 0.95] };
const mayor = (spec, body, props) => { const B = obra({ woman: 1, ...spec }); cara(B, { ...spec, woman: 1 }, spec.pelo); dama(B, { hem: 0.12, width: 0.74, train: 0.2, yoke: 0, sash: null, sleeves: { r: [0.056, 0.045, 0.034], puff: 0, cuff: null }, shoes: { c: negro, pointed: 0 }, ...body }); manos(B, { curl: spec.curl || [0.4, 0.4], dir: spec.dir, palm: spec.palm }); props?.(B); return B; };

const defs = {
  // Plaza
  w_g_mono: () => hG({ seed: 401, mustache: 0 }, mono, boina(negro)),
  w_g_pala: () => hG({ seed: 402, lean: 0.34, armL: [[0.26, 1.16, 0.14], [0.13, 1.0, 0.36]], armR: [[-0.27, 1.17, 0.02], [-0.17, 1.12, 0.2]], dir: [[-0.4, -0.5, 0.7], [0.3, -0.3, 0.8]], palm: [[-0.4, 0.8, 0.3], [0.4, -0.8, 0]], curl: [0.95, 0.95], step: 0.12 }, mono, gorra, pala),
  w_g_traje: () => hG({ seed: 403, mustache: 0.8, armL: [[0.27, 1.12, -0.05], [0.2, 0.945, 0.085]], dir: [[-0.5, -0.8, 0.1], null] }, traje, fieltro),
  w_g_abrigo: () => hG({ seed: 404, mustache: 0.7, hair: 'gris', old: 1 }, { ...traje, hem: 0.86 }, (B) => fieltro(B, [0.2, 0.18, 0.16]), conAbrigo()),
  w_g_pana: () => hG({ seed: 405, mustache: 0.9 }, pana, gorra),
  w_g_farol: () => hG({ seed: 406, armR: [[-0.27, 1.16, 0.07], [-0.235, 1.2, 0.31]], dir: [null, [0, 0.1, 1]], palm: [[-1, 0, 0], [0.3, -1, 0]], curl: [0.4, 0.95] }, pana, boina([0.09, 0.1, 0.17]), farol),
  w_g_cubo: () => hG({ seed: 407, ...bajos, curl: [0.4, 0.95] }, mono, gorra, cubo),
  w_g_viejo: () => hG({ seed: 408, hair: 'gris', old: 1, mustache: 1.1, lean: 0.08, armR: [[-0.26, 1.12, 0.05], [-0.23, 0.98, 0.24]], dir: [null, [0, -0.3, 1]], palm: [[-1, 0, 0], [0, -1, 0]], curl: [0.4, 0.8] }, { ...pana, hem: 0.76 }, boina(negro), baston),
  w_g_miliciano: () => hG({ seed: 409 }, bluson, (B) => gorrillo(B, [0.2, 0.17, 0.11], [0.5, 0.05, 0.05])),
  w_g_camilla: () => hG({ seed: 410, ...bajos }, { ...bluson, belt: null }, (B) => gorrillo(B, [0.17, 0.16, 0.13]), brazalete),
  w_g_bombero: () => hG({ seed: 411, armL: [[0.26, 1.13, 0.06], [0.15, 1.08, 0.3]], armR: [[-0.26, 1.13, 0.03], [-0.2, 1.02, 0.2]], dir: [[-0.3, 0, 1], [0.2, -0.1, 1]], palm: [[-0.3, 1, 0], [0.4, 0.8, 0]], curl: [0.95, 0.95], step: 0.1 }, { ...bluson, hem: 0.76, coatC: uno }, (B) => casco(B, [0.42, 0.3, 0.12])),
  w_g_marinero: () => hG({ seed: 412, s: 0.98 }, { ...mar, faja: null, legT: TELA, legR: 0.012, shoes: { c: negro } }, (B) => sombrero(B, 'lepanto')),
  w_g_enfermera: () => mG({ seed: 413, armL: [[0.23, 1.12, 0.03], [0.13, 1.03, 0.2]], armR: [[-0.23, 1.12, 0.03], [-0.12, 1.06, 0.21]], dir: [[-0.6, 0, 0.7], [0.6, 0, 0.7]] }, { bajo: 0.33, tocado: cofia, props: peto, pelo: 'coleta' }),
  w_g_senora: () => mG({ seed: 414, armR: [[-0.23, 1.14, 0.05], [-0.06, 1.25, 0.17]], dir: [null, [0.7, 0.6, 0]] }, { encima: mAbrigo, tocado: panuelo, pelo: 'coleta' }),
  w_g_senora_rebeca: () => mG({ seed: 415, armL: [[0.23, 1.13, 0.05], [-0.04, 1.14, 0.19]], armR: [[-0.23, 1.13, 0.05], [0.04, 1.18, 0.21]], dir: [[-0.95, 0.15, 0], [0.95, 0.15, 0]], palm: [[0, 0.2, -1], [0, 0.2, -1]] }, { encima: rebeca, pelo: 'melena' }),
  w_g_senora_abrigo: () => mG({ seed: 416 }, { encima: mAbrigo, pelo: 'melena' }),
  w_g_senora_nino: () => mG({ seed: 417, ...acuna }, { encima: rebeca, pelo: 'coleta', props: criatura }),
  w_g_senora_mayor: () => mayor({ seed: 418, old: 1, hair: 'gris', s: 0.95, lean: 0.06, ...juntas }, { hem: 0.14 }, (B) => { toquilla(B); sombrero(B, 'panuelo', { c: negro }); }),
  w_g_nina: () => mujerV({ seed: 419, s: 0.68, hs: 1.3, nino: 1, smile: 0 }, { pelo: 'coleta', falda: { bajo: 0.5, vuelo: 0.03, tirantes: 2, escote: 1.38 }, abajo: { zap: cuero }, extra: conAbrigo({ mujer: 1, hem: 0.54 }) }),
  w_g_nino: () => hombreV({ seed: 420, s: 0.74, hs: 1.26, nino: 1, smile: 0 }, { abajo: { corte: 0.5, ancho: 0.016, t: TELA, c: uno, zap: cuero, calcetin: [0.4, 0.36, 0.3] }, extra: (B) => { abrigo(B, { t: MANTO, hem: 0.84, bulto: 0.018, cremallera: null }); mangas(B, { t: MANTO, r: [0.074, 0.06, 0.044], name: 'mangabrigo' }); sombrero(B, 'gorra', { t: TELA }); } }),
  // Sótano (sentados)
  w_g_viejo_banco: () => hG({ seed: 421, sit: 1, lean: 0.12, hair: 'gris', old: 1, mustache: 1.2, armL: rodillas.armL, armR: [[-0.24, 1.13, 0.1], [-0.12, 1.1, 0.35]], dir: [[-0.45, -0.2, 0.8], [0.2, -0.4, 0.9]], palm: [[-0.4, -0.9, 0], [0, -1, 0]], curl: [0.35, 0.8], legs: { kx: 0.13 } }, pana, boina(negro), baston),
  w_g_hombre_banco: () => hG({ seed: 422, sit: 1, lean: 0.36, mustache: 0.8, ...rodillas, legs: { kx: 0.17 } }, pana, null),
  w_g_senora_banco: () => mayor({ seed: 423, sit: 1, lean: 0.1, pelo: 'coleta', ...juntas }, {}, rebeca),
  w_g_senora_banco2: () => mayor({ seed: 424, sit: 1, lean: 0.12, pelo: 'coleta', ...acuna }, {}, (B) => { toquilla(B); criatura(B); }),
  w_g_senora_mayor_banco: () => mayor({ seed: 425, sit: 1, lean: 0.16, old: 1, hair: 'gris', s: 0.95, ...juntas }, {}, (B) => { toquilla(B); sombrero(B, 'panuelo', { c: negro }); }),
  w_g_nino_banco: () => hG({ seed: 426, sit: 1, lean: 0.14, s: 0.72, hs: 1.28, nino: 1, ...rodillas, legs: { kx: 0.09, foot: [-0.38, 0.45] } }, { ...pana, hem: 0.84, shorts: [MANTO, uno], legT: RAW, legC: medias, legR: -0.014 }, null),
  // Mar, isla y muelle (1939)
  w_g_soldado: () => hG({ seed: 431 }, { ...bluson, hem: 0.88, legR: 0.012, shoes: { c: negro } }, (B) => gorrillo(B, [0.2, 0.19, 0.12], [0.5, 0.05, 0.05]), conAbrigo({ t: TELA, hem: 0.48 })),
  w_g_soldado2: () => hG({ seed: 432, mustache: 0.8, armL: [[0.25, 1.13, 0.05], [0.12, 1.1, 0.27]], armR: [[-0.25, 1.13, 0.05], [-0.12, 1.1, 0.27]], dir: [[-0.3, -0.3, 0.8], [0.3, -0.3, 0.8]], palm: [[0, -1, 0], [0, -1, 0]] }, { ...bluson, legR: 0.012, shoes: { c: negro } }, (B) => gorrillo(B, [0.2, 0.19, 0.12], [0.5, 0.05, 0.05])),
  w_g_soldado_banco: () => hG({ seed: 433, sit: 1, lean: 0.2, ...rodillas, legs: { kx: 0.15 } }, { ...bluson, legR: 0.012, shoes: { c: negro } }, (B) => gorrillo(B, [0.2, 0.19, 0.12])),
  w_g_manta: () => hG({ seed: 434, ...dentro, lean: 0.06 }, { ...bluson, belt: null, legR: 0.004, legC: [0.6, 0.6, 0.6], legT: TELA }, null, (B) => manta(B)),
  w_g_manta_banco: () => hG({ seed: 435, sit: 1, lean: 0.24, ...dentro, legs: { kx: 0.1 } }, { ...bluson, belt: null, legT: TELA, legC: [0.6, 0.6, 0.6] }, null, (B) => manta(B)),
  w_g_pescador: () => hG({ seed: 436, mustache: 1, armL: [[0.29, 1.18, 0.06], [0.22, 1.02, 0.2]], dir: [[-0.2, -0.4, 0.8], null] }, mar, boina([0.09, 0.1, 0.17])),
  w_g_tiende: () => hG({ seed: 437, lean: 0.42, beard: 1, mustache: 1, armL: [[0.24, 1.2, 0.18], [0.16, 1.12, 0.43]], armR: [[-0.24, 1.2, 0.18], [-0.14, 1.12, 0.43]], dir: [[-0.1, -0.2, 1], [0.1, -0.2, 1]], palm: [[-0.7, 0.6, 0], [0.7, 0.6, 0]], curl: [0.6, 0.6], step: 0.14 }, mar, boina(negro)),
  w_g_remero: () => hG({ seed: 438, sit: 1, lean: 0.12, mustache: 0.9, armL: [[0.25, 1.14, 0.12], [0.13, 1.1, 0.37]], armR: [[-0.25, 1.14, 0.12], [-0.13, 1.1, 0.37]], dir: [[-0.2, 0, 1], [0.2, 0, 1]], palm: [[0, -1, 0], [0, -1, 0]], curl: [0.95, 0.95], legs: { kx: 0.13, foot: [-0.27, 0.62] } }, mar, boina(negro)),
  w_g_farero: () => hG({ seed: 439, mustache: 1.1, armR: [[-0.32, 1.33, 0.14], [-0.36, 1.42, 0.38]], dir: [null, [-0.05, 0.1, 1]], palm: [[-1, 0, 0], [0.4, -1, 0]], curl: [0.4, 0.15] }, { ...bluson, hem: 0.76, belt: null }, (B) => sombrero(B, 'gorra', { t: TELA })),
  w_g_senora_cura: () => mG({ seed: 440, armL: [[0.22, 1.17, 0.14], [0.08, 1.1, 0.36]], armR: [[-0.22, 1.17, 0.14], [-0.08, 1.12, 0.36]], dir: [[-0.35, -0.2, 0.9], [0.35, -0.2, 0.9]], palm: [[-0.5, -0.8, 0], [0.5, -0.8, 0]] }, { bajo: 0.33, encima: rebeca, pelo: 'coleta' }),
};
void PI;
export { gorro, fieltro, baston, mar, hG, mG, mayor, mono, pana, traje, bluson, boina, gorra, conAbrigo, rebeca, panuelo, rodillas, juntas, bajos, brazalete, cara, medias, negro, blanco, madera, hierro };
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 8000, [1700, 340, 110])]));
