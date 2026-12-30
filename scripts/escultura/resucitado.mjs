// Gente de «La carrera de la Virgen» (Domingo de Resurrección, hoy): portapasos, capirotes y soldados romanos de la cofradía.
// Los romanos siguen la descripción de la cofradía: túnica blanca, peto de cuero con tirantes de metal, capa roja y casco con un dragón alado; los oficiales invierten los colores.
// Canales: tela = túnica, manto = capa o fajín. El dibujo de rodelas, cascos y bordados es propio.
import { capsule, along, ellipsoid, sphere, smin, smax, clamp, smooth, mix, noise } from './taller.mjs';
import { obra, hombre, manos, mangas, carve, chain, loft, pz, agarre, busto, TORSO } from './palacio-figuras.mjs';
import { cabeza, cofrade, pies, hombro, conHachote, hachote, capuz, fajin, capa, pelos, abajoL, abajoR, blanco } from './encuentro.mjs';
const { sin, cos, abs, min, max, hypot, atan2, sqrt, PI } = Math, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1], TAU = 2 * PI;
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], uni = (a) => a.map((v) => v / hypot(...a)), cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const pleat = (u) => { const t = abs((((u % 1) + 1) % 1) * 2 - 1); return 1 - 1.7 * t * t * t - 0.25; };
const crema = [0.8, 0.73, 0.6], laton = [0.9, 0.66, 0.25], plata = [0.78, 0.76, 0.7], cuero = [0.37, 0.175, 0.06], bota = [0.15, 0.075, 0.042], calza = [0.17, 0.115, 0.095], palo = [0.17, 0.085, 0.05], metal = { band: 0.3 };

// ---------- portapasos ---------- la vara pasa a VARA.x del cuello y descansa en el hombro s
export const VARA = { x: 0.153, y: 1.53 };
function porta(s, dos, spec, med = 0) {
  const alza = [[s * 0.285, 1.23, 0.13], [s * 0.252, 1.47, 0.215]], libre = dos ? [[-s * 0.12, 1.2, 0.2], [s * 0.05, 1.395, 0.3]] : s > 0 ? abajoR : abajoL, da = [-s * 0.42, 0.85, 0.12], pa = [-s * 0.75, -0.45, 0], dl = dos ? [s * 0.62, 0.72, 0.1] : null, pl = dos ? [s * 0.3, 0.1, -0.9] : [s, 0, 0];
  return cofrade({ cara: 1, smile: 0, armL: s > 0 ? alza : libre, armR: s > 0 ? libre : alza, dir: s > 0 ? [da, dl] : [dl, da], palm: s > 0 ? [pa, pl] : [pl, pa], curl: s > 0 ? [0.5, 0.45] : [0.45, 0.5], ...spec }, { cin: null, faja: { caidas: 0 }, med, tun: { hem: 0.075, w: 0.95 } });
}

// ---------- capirotes ----------
// Túnica con pliegues hondos que caen de la cintura y la rodilla libre marcada: el peso va en una pierna
function tunica(B, { hem = 0.075, libre = 1, paso = 0.05 } = {}) {
  const F = loft([[hem - 0.07, 0.252, 0.222, -0.006], [0.35, 0.218, 0.186, -0.008], [0.7, 0.182, 0.148, -0.01], [0.95, 0.166, 0.129, -0.008], [1.06, 0.147, 0.111, -0.003], [1.12, 0.146, 0.106, 0]]), S = B.o.seed;
  const pl = (p) => { const a = atan2(p[0], p[2] + 0.01), k = clamp((1.05 - p[1]) / 0.95), n = noise(cos(a) * 1.9 + S, p[1] * 0.9, sin(a) * 1.9); return (0.004 + 0.03 * k ** 1.2) * pleat((a / TAU) * 10 + 1.7 * n + 0.35 * k * sin(a + S)) * (0.45 + 0.95 * noise(cos(a) * 3 + S, p[1] * 0.8, sin(a) * 3 + 5)) + 0.006 * k * noise(p[0] * 12, p[1] * 5, p[2] * 12 + S); };
  const r = libre * 0.085, f = (p) => smin(F(p), capsule(p, [r, 0.66, 0.05], [r * 1.1, 0.26, 0.09 + paso], 0.082, 0.07), 0.09) - pl(p);
  B.falda = F; B.put({ name: 'falda', t: TELA, c: uno, sdf: (p) => max(f(p), hem + 0.012 * sin(atan2(p[0], p[2]) * 5 + S) + 0.02 * max(0, p[2]) * 4 * smooth(0, 0.1, p[0] * libre) - p[1], p[1] - 1.09), nsdf: f, aoMin: 0.5, box: [[-0.34, 0, -0.32], [0.34, 1.1, 0.34]], cell: 0.0075, tris: 1900, bone: 'skirt' });
  B.put({ name: 'cuerpo', t: TELA, c: uno, sdf: (p) => { let d = busto(p, 0.022, B.W); if (d < 0.05) d -= 0.0055 * pleat(p[0] * 13 + 1.5 * noise(p[0] * 7, p[1] * 6, S) + (p[1] - 1.1) * p[0] * 15) * smooth(1.38, 1.1, p[1]); return max(d, 1.05 - p[1], p[1] - 1.5); }, box: [[-0.24, 1.03, -0.16], [0.24, 1.52, 0.18]], cell: 0.0062, tris: 800, bone: 'torso' });
}
// Capa de raso: cae a plomo desde los hombros en cañones hondos, cada lado distinto
function capaRaso(B, { hem = 0.17, abre = [0.95, 1.1], vuelo = 0 } = {}) {
  const S = B.o.seed, F = loft([[hem - 0.03, 0.355, 0.325, -0.075 - vuelo], [0.6, 0.34, 0.288, -0.055 - vuelo * 0.4], [0.88, 0.338, 0.25, -0.04], [1.12, 0.342, 0.215, -0.028], [1.25, 0.334, 0.196, -0.022], [1.37, 0.298, 0.162, -0.014], [1.43, 0.218, 0.12, -0.012], [1.475, 0.088, 0.078, -0.006]]);
  const g = (p) => { const a = atan2(p[0], p[2] + 0.03), k = clamp((1.4 - p[1]) / 1.15), n = noise(cos(a) * 1.7 + S, p[1] * 0.7, sin(a) * 1.7); return F(p) - (0.003 + 0.046 * k ** 0.85) * pleat((a / TAU) * 11 + 1.5 * n + 0.25 * k * sin(2 * a + S)) * (0.5 + 0.8 * noise(cos(a) * 3, p[1] + S, sin(a) * 3)) - 0.012 * k * sin(p[1] * 7 + a * 2 + S); };
  B.put({ name: 'capa', t: MANTO, c: uno, sdf: (p) => { const d = g(p), a = atan2(p[0], p[2] + 0.05), r = hypot(p[0], p[2] + 0.05), A = p[0] > 0 ? abre[0] : abre[1]; return max(d, -(d + 0.012), hem + 0.016 * sin(a * 4 + S) - p[1], p[1] - 1.475, (A * smooth(1.475, 1.36, p[1]) + 0.16 + 0.06 * sin(p[1] * 6 + S) * smooth(1.3, 0.8, p[1]) - abs(a)) * r); }, nsdf: g, box: [[-0.44, hem - 0.03, -0.52 - vuelo], [0.44, 1.49, 0.34]], cell: 0.0078, tris: 2300, bone: 'skirt', aoMin: 0.5 });
}
// Ladea la cabeza (giro, inclinación) y dobla un poco la punta del capuz, que es de tela sobre cartón
function ladea(B, giro, cae, punta) {
  const N = [0, 1.46, -0.005], cg = cos(giro), sg = sin(giro), cc = cos(cae), sc = sin(cae), inv = (p) => { let [x, y, z] = sub(p, N); const w = smooth(-0.24, 0.03, y); const g = giro * w, c = cae * w; [x, y] = [x * cos(c) + y * sin(c), -x * sin(c) + y * cos(c)]; [x, z] = [x * cos(g) - z * sin(g), x * sin(g) + z * cos(g)]; const k = clamp((y - 0.24) / 0.74); return [N[0] + x - punta[0] * k * k, N[1] + y, N[2] + z - punta[1] * k * k]; }; void cg; void sg; void cc; void sc;
  for (const q of B.pieces) if (/capuz|mirada/.test(q.name)) { const f = q.sdf, n = q.nsdf, c = q.c; q.sdf = (p) => f(inv(p)); if (n) q.nsdf = (p) => n(inv(p)); if (typeof c === 'function') q.c = (p) => c(inv(p)); q.box = q.box.map((v, i) => v + (i < 3 ? -1 : 1) * (q.name === 'capuz' ? 0.09 : 0.03)); }
}
function capirote({ seed, libre, paso, giro, cae, punta, izq, dirI = null, palmI = [-1, 0, 0], curlI = 0.4, abre, vuelo, cap = TELA, lleva = hachote, zap = [0.86, 0.86, 0.85], pose }) {
  const B = obra({ ...conHachote, armL: izq, seed, smile: 0, ...pose }); tunica(B, { libre, paso }); pies(B, zap); mangas(B, { t: TELA, r: [0.07, 0.068, 0.06] }); manos(B, { glove: blanco, curl: [curlI, 0.95], dir: [dirI, conHachote.dir[1]], palm: [palmI, conHachote.palm[1]], ...pose });
  capuz(B, { t: cap, ribete: null, alto: 0.74, pico: 0.07 }); ladea(B, giro, cae, punta); fajin(B, { caidas: 1 }); capaRaso(B, { abre, vuelo }); lleva(B);
  for (const q of B.pieces) if (/^(vara|follaje|corona)$/.test(q.name)) q.bone = 'hips'; // el hachote apoya en el suelo: no se mece con el cuerpo
  return B;
}

// ---------- soldados romanos ----------
const TINTE = { t: RAW, tris: 160 };
// Casco de latón: deja la cara libre, con frontal repujado, cubrenuca, barbuquejo y un dragón alado encima
function casco(B) {
  const o = { ...metal, bone: 'hat', head: 1, cell: 0.0042 }, local = (p) => [abs(p[0]), p[1] - 1.638, p[2] - 0.0];
  pz(B, 'casco', laton, (p) => { const q = local(p), bajo = 0.022 - 0.1 * smooth(0.05, -0.05, q[2]); let d = ellipsoid(q, [0, 0.012, -0.002], [0.1, 0.106, 0.122]); d -= 0.0025 * smooth(0.012, 0.004, abs(q[0])); d = smax(d, bajo - q[1], 0.004);
    d = min(d, max(abs(hypot(q[0] / 0.107, (q[2] + 0.004) / 0.131) - 1) * 0.11 - 0.0055, abs(q[1] - bajo - 0.006) - 0.0085)); // cordón del borde
    d = min(d, max(hypot(q[0], q[2] + 0.02) - 0.152 + 0.2 * max(0, q[2] + 0.06), abs(q[1] + 0.078 + 0.35 * (q[2] + 0.1)) - 0.0045, q[2] + 0.055)); // cubrenuca
    return d; }, [[-0.17, 1.52, -0.19], [0.17, 1.76, 0.15]], { ...o, tris: 900 });
  pz(B, 'frontal', laton, (p) => { const q = local(p), a = atan2(q[0], q[2]), r = (hypot(q[0] / 0.106, q[2] / 0.13) - 1) * 0.115, alto = 0.026 + 0.05 * cos(min(1.35, a) * 1.16) ** 1.4; return max(abs(r - 0.006 + 0.12 * max(0, q[1] - 0.04)) - 0.0045 - 0.0022 * abs(sin(a * 9)) * smooth(0.03, 0.045, q[1]), 0.02 - q[1], q[1] - 0.02 - alto + 0.006 * abs(cos(a * 9)), a - 1.4); }, [[-0.13, 1.64, 0.0], [0.13, 1.74, 0.16]], { ...o, tris: 420, cell: 0.0036 });
  pz(B, 'barbuquejo', laton, (p) => chain([[0.094, 1.632, 0.018], [0.086, 1.56, 0.03], [0.058, 1.505, 0.052], [0, 1.482, 0.082]], [0.011, 0.0085, 0.0065, 0.0065])([abs(p[0]), p[1], p[2]]), [[-0.12, 1.45, 0], [0.12, 1.66, 0.11]], { ...o, tris: 240, far: 0, cell: 0.0036 });
  pz(B, 'dragon', laton, (p) => { const q = [abs(p[0]), p[1], p[2]]; let d = chain([[0, 1.752, 0.078], [0, 1.79, 0.052], [0, 1.783, 0.0], [0, 1.768, -0.06], [0, 1.722, -0.118], [0, 1.655, -0.152], [0, 1.61, -0.182]], [0.013, 0.0165, 0.021, 0.019, 0.015, 0.01, 0.004])(q); // lomo y cola
    d = smin(d, chain([[0, 1.79, 0.052], [0, 1.835, 0.082], [0, 1.848, 0.112], [0, 1.838, 0.148]], [0.0155, 0.0145, 0.0165, 0.0065])(q), 0.008); d = min(d, capsule(q, [0.006, 1.857, 0.104], [0.013, 1.882, 0.076], 0.0052, 0.002)); // cuello, cabeza y cuernos
    d -= 0.0022 * abs(sin(p[2] * 170)) * smooth(1.77, 1.79, p[1]);
    { const u = [q[0] - 0.012, q[1] - 1.782, q[2] + 0.01], h = u[1] * 0.86 + u[0] * 0.5, l = -u[2], e = u[0] * 0.86 - u[1] * 0.5, borde = 0.112 - 0.45 * abs(l - 0.05) - 0.012 * abs(sin(l * 75)); d = min(d, max(abs(e) - 0.0035 - 0.002 * abs(sin(l * 75)), h - borde, -h, l - 0.15, -l - 0.028)); } // alas
    return d; }, [[-0.12, 1.59, -0.2], [0.12, 1.91, 0.16]], { ...o, tris: 1100, cell: 0.0036 });
}
// Rodela de latón gallonada con un ave de alas abiertas en el centro
function rodela(B, c, n) {
  const N = uni(n), X = uni(cruz([0, 1, 0], N)), Y = cruz(N, X), R = 0.262, L = (p) => { const v = sub(p, c); return [dot(v, X), dot(v, Y), dot(v, N)]; }, box = [c], o = { ...metal, m: R + 0.05, bone: 'foreL', arm: 1 };
  pz(B, 'rodela', laton, (p) => { const [x, y, z] = L(p), r = hypot(x, y), a = atan2(x, y), h = 0.052 * (1 - (r / R) ** 2), g = smooth(0.092, 0.105, r) * smooth(0.222, 0.208, r); return min(max(abs(z - h - g * 0.0075 * (abs(cos(a * 18)) - 0.4)) - 0.0055, r - R), hypot(r - R + 0.004, z) - 0.0095, hypot(r - 0.224, z - 0.052 * (1 - (0.224 / R) ** 2) - 0.004) - 0.0052, hypot(r - 0.093, z - 0.052) - 0.0058); }, box, { ...o, tris: 1900, cell: 0.0046 });
  pz(B, 'ave', plata, (p) => { const [x, y, z] = L(p), m = abs(x), w = z - 0.054; let d = ellipsoid([x, y, w], [0, -0.006, 0], [0.014, 0.032, 0.013]); d = smin(d, capsule([x, y, w], [0, 0.02, 0.003], [0.008, 0.044, 0.006], 0.009, 0.0065), 0.006); const t = clamp(m / 0.082), eje = 0.014 + 0.036 * sin(t * 2.2); d = min(d, max(abs(w - 0.004) - 0.0055 - 0.002 * abs(sin(m * 210)), m - 0.082, y - eje, eje - 0.05 + 0.02 * t - 0.007 * abs(sin(m * 105)) - y), max(abs(w - 0.002) - 0.005, abs(x) - 0.006 - 0.32 * max(0, -0.03 - y), y + 0.028, -0.066 - y)); return min(d, abs(hypot(x, y) - 0.079) < 0.012 ? hypot(hypot(x, y) - 0.079, w) - 0.0045 : 9); }, box, { ...o, tris: 760, cell: 0.0034 });
}
// Haz de varas atado con correas y con conteras de latón
function haz(B, a, b, r = 0.026) {
  const D = uni(sub(b, a)), X = uni(cruz(D, [0, 0.3, 1])), Y = cruz(D, X), l = hypot(...sub(b, a)), L = (p) => { const v = sub(p, a); return [dot(v, X), dot(v, Y), dot(v, D)]; }, o = { m: 0.05, bone: 'foreR', arm: 1 };
  pz(B, 'haz', palo, (p) => { const [x, y, t] = L(p), k = atan2(x, y); return max(hypot(x, y) - r - 0.004 * abs(cos(k * 4)), -t, t - l); }, [a, b], { ...o, tris: 420, cell: 0.0046 });
  pz(B, 'conteras', laton, (p) => { const [x, y, t] = L(p), q = hypot(x, y); return min(max(q - r - 0.0075, min(abs(t - 0.02), abs(t - l + 0.02)) - 0.022), max(q - r - 0.0062, min(abs(t - l * 0.3), abs(t - l * 0.72)) - 0.0075)); }, [a, b], { ...o, ...metal, tris: 240, cell: 0.0046 });
}
function romano(spec, { oficial } = {}) {
  const mujer = spec.woman, B = obra({ armL: [[0.27, 1.14, -0.02], [0.262, 1.015, 0.185]], armR: oficial ? [[-0.262, 1.12, 0.0], [-0.21, 1.03, 0.2]] : [[-0.262, 1.13, 0.03], [-0.165, 1.2, 0.225]], smile: 0, ...spec }); cabeza(B, { hair: 'corto', seed: spec.seed, smile: 0.05, mustache: spec.mustache ?? 0, beard: spec.beard, old: spec.old, earrings: 0 }); if (mujer) pelos.coleta(B);
  hombre(B, { coat: 'blusa', hem: 0.62, legT: RAW, legC: calza, legR: -0.004, legs: { spread: 0.085, step: 0.03 }, shoes: { c: bota } }); B.pieces.splice(0, B.pieces.length, ...B.pieces.filter((q) => /^(cara|pelo|bigote|barba|coleta|pierna|zapato|cadera)/.test(q.name))); for (const q of B.pieces) if (/^pierna/.test(q.name)) q.tris = 170;
  if (mujer) B.pieces.splice(B.pieces.findIndex((q) => q.name === 'pelo'), 1);
  manos(B, { curl: [0.95, 0.95], dir: [[-0.05, 0, 1], oficial ? [0, 0.1, 1] : [0.45, 0.35, 0.75]], palm: [[-1, 0, 0], [1, 0.1, 0]] });
  // Túnica corta en dos volantes muy plisados, con el forro asomando
  const S = spec.seed, vuelo = (n, t, y0, y1, rx, rz, am) => { const F = loft([[y0 - 0.02, rx, rz, -0.004], [0.86, 0.186, 0.15, -0.006], [0.99, 0.158, 0.119, -0.004], [1.1, 0.146, 0.11, 0]]), g = (p) => { const a = atan2(p[0], p[2] + 0.006), k = clamp((1.02 - p[1]) / 0.42); return F(p) - am * k * pleat((a / TAU) * 17 + 0.9 * noise(cos(a) * 3 + S, p[1] * 2, sin(a) * 3)); }; B.put({ name: n, t, c: uno, sdf: (p) => max(g(p), y0 + 0.006 * sin(atan2(p[0], p[2]) * 17) - p[1], p[1] - y1), nsdf: g, box: [[-0.27, y0 - 0.03, -0.24], [0.27, y1 + 0.02, 0.24]], cell: 0.0062, tris: 760, bone: 'coat', aoMin: 0.5 }); };
  vuelo('forro', MANTO, 0.54, 0.6, 0.196, 0.162, 0.012); vuelo('volante1', TELA, 0.575, 1.0, 0.214, 0.18, 0.019); vuelo('volante2', TELA, 0.725, 1.07, 0.212, 0.176, 0.017);
  B.put({ name: 'cuerpo', t: TELA, c: uno, sdf: (p) => max(busto(p, 0.014, B.W) - 0.003 * pleat(p[0] * 16), 1.03 - p[1], p[1] - 1.495), box: [[-0.24, 1.02, -0.16], [0.24, 1.51, 0.17]], cell: 0.0062, tris: 420, bone: 'torso' });
  [0, 1].forEach((i) => { const { S: H, E, W } = B.pose(i), fin = 0.98, b = i ? 'armR' : 'armL', f = i ? 'foreR' : 'foreL', dir = sub(W, E), Lg = hypot(...dir), d = uni(dir);
    B.put({ name: 'manga' + i, t: TELA, c: uno, sdf: (p) => { const k = along(p, H, E), q = capsule(p, H, E, 0.068, 0.082); return max(q - 0.007 * pleat(atan2(p[2] - H[2], p[0] - H[0]) * 2.2 + p[2] * 22) * smooth(0.1, 0.8, k), (k - fin) * hypot(...sub(E, H))); }, box: [H, E], m: 0.11, cell: 0.0062, tris: 360, bone: b, arm: 1 });
    B.put({ name: 'antebrazo' + i, t: RAW, c: crema, sdf: (p) => capsule(p, lerp(H, E, 0.8), E, 0.045, 0.042) < 0 ? -0.001 : min(capsule(p, lerp(H, E, 0.8), E, 0.045, 0.042), capsule(p, E, W, 0.042, 0.029)), box: [lerp(H, E, 0.8), E, W], m: 0.06, cell: 0.0052, tris: 200, bone: f, arm: 1 });
    pz(B, 'brazal' + i, laton, (p) => { const v = sub(p, E), t = dot(v, d), r = hypot(...v.map((x, j) => x - d[j] * t)), u = t / Lg, R = mix(0.049, 0.036, u); return max(abs(r - R) - 0.0045 - 0.003 * smooth(0.012, 0.004, min(abs(u - 0.5), abs(u - 0.9)) * Lg), 0.46 - u > 0 ? (0.46 - u) * Lg : (u - 0.94) * Lg); }, [E, W], { ...metal, m: 0.07, tris: 150, bone: f, arm: 1, cell: 0.0044 }); });
  // Peto de cuero, tirantes de metal repujado y cinturón ancho con botón
  pz(B, 'peto', cuero, (p) => { let d = busto(p, 0.027, B.W); if (d < 0.03 && p[2] > 0) d -= 0.009 * smooth(0.08, 0.02, hypot(abs(p[0]) - 0.066, p[1] - 1.31)) + 0.0035 * smooth(0.02, 0.0, abs(p[0])) * -1; return max(d, 1.07 - p[1], p[1] - 1.445 + (p[2] > 0 ? 0.05 : 0.02) * smooth(0.1, 0.0, abs(p[0])), abs(p[0]) - 0.158); }, [[-0.18, 1.05, -0.17], [0.18, 1.47, 0.2]], { tris: 620, cell: 0.0056 });
  pz(B, 'tirantes', laton, (p) => { const x = abs(p[0]), y = p[1], cx = 0.112 - 0.05 * smooth(1.34, 1.14, y) * (p[2] > -0.02 ? 1 : 0.6), w = 0.036 - 0.01 * smooth(1.3, 1.14, y), u = (x - cx) / w, r = busto(p, 0.035, B.W); return max(abs(r) - 0.0058 - 0.0035 * abs(cos(y * 46 + p[2] * 20)) * smooth(0.75, 0.3, abs(u)) - 0.002 * smooth(0.75, 0.9, abs(u)), abs(x - cx) - w, 1.13 - y); }, [[-0.19, 1.11, -0.18], [0.19, 1.5, 0.21]], { ...metal, tris: 900, cell: 0.0046 });
  pz(B, 'cinto', [0.8, 0.66, 0.36], (p) => { const r = (hypot(p[0] / 0.166, (p[2] + 0.003) / 0.13) - 1) * 0.135, y = p[1] - 1.052; return max(abs(r) - 0.0052 - 0.004 * smooth(0.044, 0.05, abs(y)), abs(y) - 0.058 + 0.012 * smooth(0.02, 0.15, abs(p[0])) * (p[2] > 0 ? 1 : 0)); }, [[-0.2, 0.98, -0.17], [0.2, 1.13, 0.17]], { ...metal, tris: 420, cell: 0.005, bone: 'torso' });
  pz(B, 'boton', laton, (p) => { const q = [p[0], p[1] - 1.054, p[2] - 0.133], a = atan2(q[0], q[1]), r = hypot(q[0], q[1]); return min(ellipsoid(q, [0, 0, 0.003], [0.017, 0.017, 0.012]), max(r - 0.031 - 0.004 * abs(cos(a * 6)), abs(q[2]) - 0.006)); }, [[-0.05, 1.0, 0.1], [0.05, 1.1, 0.16]], { ...metal, tris: 160, far: 0, cell: 0.0036, bone: 'torso' });
  // Botas altas de cuero con correas y tachuelas
  [0, 1].forEach((i) => { const { k, a } = B.L[i], t = lerp(k, a, 0.38), o = { upper: false, bone: i ? 'legR' : 'legL', m: 0.08 }; pz(B, 'bota' + i, bota, (p) => max(capsule(p, k, a, 0.064, 0.055) - 0.004 * smooth(0.35, 0.8, abs(sin(p[1] * 62))), p[1] - t[1] - 0.012 * cos(atan2(p[0] - t[0], p[2] - t[2])), 0.075 - p[1]), [t, a], { ...o, tris: 260, cell: 0.0058 }); pz(B, 'tachuelas' + i, laton, (p) => { let d = 9; for (let j = 0; j < 4; j++) { const y = 0.13 + j * 0.05, u = clamp((k[1] - y) / (k[1] - a[1])), c = lerp(k, a, u); d = min(d, sphere(p, [c[0], y, c[2] + mix(0.064, 0.055, u) + 0.004], 0.0085)); } return d; }, [t, a], { ...o, ...metal, tris: 90, far: 0, cell: 0.004 }); });
  capa(B, { hem: 0.34, abre: 1.95, w: 0.86 }); { const q = B.pieces.at(-1), f = q.sdf; q.sdf = (p) => max(f(p), (p[2] + 0.055 - 0.05 * smooth(1.3, 0.9, p[1])) * 0.9); } casco(B); const g = agarre(B, 1);
  if (oficial) { const e = [g[0] + 0.02, 1.62, g[2] - 0.02]; pz(B, 'hoja', [0.82, 0.83, 0.85], (p) => { const y = clamp((p[1] - 1.1) / 0.52), q = [p[0] - mix(g[0], e[0], y), p[2] - mix(g[2], e[2], y)]; return max(abs(q[1]) * 0.9 + abs(q[0]) * 0.22 - 0.0062, abs(q[0]) - 0.026 * min(1, (1.64 - p[1]) / 0.1), 1.1 - p[1], p[1] - 1.64); }, [[g[0], 1.08, g[2]], [e[0], 1.66, e[2]]], { ...metal, m: 0.05, tris: 160, bone: 'foreR', arm: 1 }); pz(B, 'puno', laton, (p) => min(capsule(p, add(g, [0, -0.07, 0]), add(g, [0, 0.05, 0]), 0.012), sphere(p, add(g, [0, -0.085, 0]), 0.02), capsule(p, add(g, [-0.045, 0.058, 0]), add(g, [0.045, 0.058, 0]), 0.011)), [add(g, [0, -0.1, 0]), add(g, [0, 0.07, 0])], { ...metal, m: 0.07, tris: 160, bone: 'foreR', arm: 1 }); }
  else haz(B, add(g, [0.068, -0.27, 0.115]), add(g, [-0.115, 0.46, -0.3]));
  rodela(B, [0.352, 1.0, 0.185], [0.72, 0.06, 0.7]); return B;
}
void TINTE; void sqrt; void TORSO; void hombro;

export { porta, capirote, romano, tunica as tunicaRaso, capaRaso, ladea };
const defs = {
  r_portaI: () => porta(1, 1, { seed: 121, hair: 'corto', beard: 1, mustache: 0.8 }), r_portaI2: () => porta(1, 0, { seed: 128, hair: 'gris', old: 1 }), r_portaI3: () => porta(1, 1, { seed: 134, hair: 'corto' }),
  r_portaD: () => porta(-1, 1, { seed: 125, hair: 'corto' }), r_portaD2: () => porta(-1, 0, { seed: 131, hair: 'corto', beard: 0.7, mustache: 0.7 }), r_portaD3: () => porta(-1, 1, { seed: 139, hair: 'gris', mustache: 1 }),
  r_capirote: () => capirote({ seed: 5, libre: 1, paso: 0.05, giro: 0.1, cae: 0.02, punta: [0.012, -0.05], izq: abajoL, abre: [0.95, 1.12], vuelo: 0.0 }),
  r_capirote2: () => capirote({ seed: 13, libre: -1, paso: 0.03, giro: -0.16, cae: -0.03, punta: [-0.018, -0.035], izq: [[0.25, 1.12, 0.03], [0.125, 1.075, 0.2]], dirI: [-0.75, -0.05, 0.5], palmI: [0, -0.3, -1], curlI: 0.55, abre: [1.2, 1.05], vuelo: 0.03 }),
  r_capirote3: () => capirote({ seed: 22, libre: 1, paso: 0.02, giro: 0.24, cae: 0.035, punta: [0.02, -0.06], izq: [[0.262, 1.13, -0.01], [0.24, 0.96, 0.15]], dirI: [-0.25, -0.6, 0.6], palmI: [-1, 0, 0], curlI: 0.8, abre: [0.8, 1.15], vuelo: 0.015 }),
  r_romano: () => romano({ seed: 41 }), r_romano2: () => romano({ seed: 63, hair: 'gris', old: 1, mustache: 0.9, beard: 0.8 }), r_romana: () => romano({ seed: 57, woman: 1 }),
  r_oficial: () => romano({ seed: 71, mustache: 0.7 }, { oficial: 1 }),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), /porta/.test(n) ? 9600 : /capir/.test(n) ? 10500 : 14500, [2300, 460, 140])]));
