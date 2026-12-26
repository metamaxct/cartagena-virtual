// Gente del Arsenal de Cartagena, 1775: forzados y esclavos en las bombas, maestranza, herreros, marineros, tropa y oficiales.
// Son figuras inventadas: ninguna retrata a una persona real. Canales: tela = casaca o chamarreta; manto = calzón; orla = galón y adorno.
// Ropa de los esclavos del rey: camisa, chamarreta, calzón de paño azul o encarnado, bonete y esparteñas (Barrio Gozalo, 1997).
import { capsule, ellipsoid, sphere, roundBox, smin, smax, smooth, clamp } from './taller.mjs';
import { obra, hombre, manos, sombrero, carve, pz, agarre, busto, chain } from './palacio-figuras.mjs';
import { cabeza, abajoL, abajoR, cuero } from './encuentro.mjs';
const { sin, abs, min, max, hypot } = Math, SKIN = 0, HAIR = 1, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1];
const add = (a, b) => a.map((v, i) => v + b[i]);
const negro = [0.06, 0.055, 0.06], blanco = [0.88, 0.86, 0.8], lienzo = [0.8, 0.75, 0.63], madera = [0.46, 0.3, 0.17], hierro = [0.13, 0.13, 0.14], acero = [0.42, 0.43, 0.45], esparto = [0.66, 0.55, 0.36], mandil = [0.34, 0.21, 0.12];
const gorro = (B, name, t, c, sdf, tris = 260) => B.put({ name, head: 1, t, c, sdf, box: [[-0.22, 1.6, -0.24], [0.22, 1.84, 0.26]], cell: 0.0046, tris, bone: 'hat', fine: 'head' });

// ---------- cabezas ----------
const bonete = (t = MANTO, c = uno) => (B) => gorro(B, 'bonete', t, c, (p) => { const y = p[1] - 1.655 - 0.1 * (p[2] < 0 ? p[2] : 0.4 * p[2]), z = p[2] + 0.004; let d = ellipsoid([p[0] + 0.02 * clamp(y / 0.1), y, z + 0.03 * clamp(y / 0.1)], [0, 0.01, 0], [0.09, 0.115, 0.108]); d = smax(d, -y, 0.006); return smin(d, max(abs(hypot(p[0] / 0.09, z / 0.108) - 1) * 0.095 - 0.007, abs(y - 0.012) - 0.014), 0.004); });
// Sombrero de tres picos: ala redonda levantada por tres lados, con el pico delante
const tricornio = (ribete = RAW, cr = negro) => (B) => {
  const L = [[0, -1], [0.866, 0.5], [-0.866, 0.5]], tri = (x, z) => { let m = -9; for (const [a, b] of L) m = smax(m, x * a + z * b, 0.045); return m; }, q = (p) => [p[0], p[1] - 1.668 - 0.05 * p[2], p[2] - 0.004], alto = (x, z) => 0.082 - 0.9 * max(0, hypot(x, z) - 0.108);
  gorro(B, 'copa', RAW, negro, (p) => { const [x, y, z] = q(p), T = tri(x, z); let d = smax((hypot(x / 0.09, z / 0.107) - 1) * 0.095, abs(y - 0.03) - 0.048, 0.02); d = min(d, max(T - 0.112, abs(y) - 0.005)); return min(d, max(abs(T - 0.112 - 0.1 * y) - 0.0045, y - alto(x, z), -0.005 - y, hypot(x, z) - 0.2)); }, 460);
  gorro(B, 'ribete', ribete, ribete === RAW ? cr : uno, (p) => { const [x, y, z] = q(p), T = tri(x, z); return max(hypot(T - 0.112 - 0.1 * y, y - alto(x, z)) - 0.0065, hypot(x, z) - 0.21); }, 200);
};
const chambergo = (B) => gorro(B, 'copa', RAW, [0.2, 0.15, 0.11], (p) => { const x = p[0], y = p[1] - 1.672 - 0.05 * p[2], z = p[2] - 0.002; return smin(smax((hypot(x / 0.094, z / 0.111) - 1) * 0.095, abs(y - 0.04) - 0.052, 0.03), max(hypot(x, z / 1.08) - 0.165, abs(y - 0.025 * sin(3 * x / 0.16) ** 2 + 0.01) - 0.005), 0.012); }, 380);
const panuelo = (c = lienzo) => (B) => sombrero(B, 'panuelo', { t: RAW, c });
const coletilla = (B) => { B.put({ name: 'coleta', head: 1, t: HAIR, sdf: (p) => smin(capsule(p, [0, 1.56, -0.1], [0, 1.49, -0.125], 0.028, 0.02), capsule(p, [0, 1.49, -0.125], [0, 1.36, -0.15], 0.018, 0.011), 0.01), box: [[-0.05, 1.33, -0.2], [0.05, 1.61, -0.06]], cell: 0.005, tris: 110, bone: 'head' }); B.put({ name: 'lazo', head: 1, t: RAW, c: negro, sdf: (p) => min(ellipsoid(p, [0.026, 1.487, -0.132], [0.028, 0.017, 0.01]), ellipsoid(p, [-0.026, 1.487, -0.132], [0.028, 0.017, 0.01])), box: [[-0.07, 1.46, -0.16], [0.07, 1.51, -0.1]], cell: 0.004, tris: 60, bone: 'head' }); };

// ---------- ropa ----------
const calzon = { shorts: [MANTO, uno], legT: SKIN, legC: uno, legR: -0.014, shoes: { c: esparto } };
const forzado = { coat: 'blusa', collar: false, hem: 0.86, belt: [0.24, 0.17, 0.1], sleeves: { r: [0.064, 0.052, 0.042] }, ...calzon };
const camisa = { ...forzado, coatT: RAW, coatC: lienzo, hem: 0.88 };
const maestranza = { coat: 'chaqueta', hem: 0.84, vtop: 0.055, vbot: 1.2, tie: null, vest: [RAW, [0.5, 0.4, 0.28]], shirt: lienzo, shorts: [MANTO, uno], legT: RAW, legC: [0.62, 0.57, 0.47], legR: -0.014, shoes: { c: cuero } };
const casaca = { coat: 'levita', hem: 0.6, vtop: 0.06, vbot: 1.02, tie: [RAW, blanco, 1], vest: [RAW, blanco], shirt: blanco, shorts: [MANTO, uno], legT: RAW, legC: blanco, legR: -0.015, shoes: { c: negro } };
const botones = (x = 0.045) => ({ c: [0.85, 0.66, 0.28], r: 0.008, at: [1.32, 1.24, 1.16, 1.08, 1.0].flatMap((y) => [[x, y], [-x, y]]) });
const marinero = { coat: 'chaqueta', hem: 0.88, vtop: 0.055, vbot: 1.22, tie: [RAW, [0.4, 0.09, 0.08], 0], vest: [RAW, lienzo], shirt: lienzo, legT: MANTO, legC: uno, legR: 0.022, shoes: { c: negro } };

// ---------- lo que llevan ----------
const delantal = (B) => pz(B, 'mandil', mandil, (p) => max(p[1] > 0.95 ? busto(p, 0.026, B.W) : hypot(p[0] / 0.21, (p[2] - 0.01) / 0.17) * 0.17 - 0.17, p[1] > 0.95 ? -9 : 0.156 - hypot(p[0] / 0.21, (p[2] - 0.01) / 0.17) * 0.17, abs(p[0]) - 0.17, 0.52 - p[1], p[1] - 1.3, -p[2] + 0.03), [[-0.24, 0.5, 0], [0.24, 1.32, 0.24]], { tris: 260, bone: 'chest', cell: 0.007 });
const grillete = (B) => { pz(B, 'grillete', hierro, (p) => max(abs(hypot(p[0] - 0.105, (p[2] + 0.012) * 0.95) - 0.058) - 0.011, abs(p[1] - 0.115) - 0.018), [[0.02, 0.08, -0.1], [0.19, 0.15, 0.08]], { tris: 90, bone: 'legL', upper: false }); pz(B, 'cadena', hierro, (p) => { let d = 9; for (let i = 0; i < 15; i++) { const t = i / 14, y = 0.13 + 0.75 * t, x = 0.165 + 0.055 * sin(3 * t) + 0.01, z = 0.02 + 0.03 * sin(2 * t); d = min(d, ellipsoid(p, [x, y, z], [i % 2 ? 0.017 : 0.007, 0.033, i % 2 ? 0.007 : 0.017])); } return d; }, [[0.13, 0.08, -0.05], [0.28, 0.93, 0.12]], { tris: 260, bone: 'legL', upper: false, cell: 0.006 }); };
const vara = (B, i, a, b, r, c, name = 'vara') => { const g = agarre(B, i), p0 = add(g, a), p1 = add(g, b); pz(B, name, c, (p) => capsule(p, p0, p1, r), [p0, p1], { m: 0.04, tris: 110, bone: i ? 'foreR' : 'foreL', arm: 1, cell: 0.005 }); return g; };
const mazo = (B) => { const g = vara(B, 1, [0, -0.02, -0.02], [0.02, 0.16, 0.2], 0.012, madera, 'mango'), c = add(g, [0.022, 0.18, 0.225]); pz(B, 'mazo', [0.36, 0.22, 0.12], (p) => { const q = p.map((v, i) => v - c[i]); return max(hypot(q[1], q[2]) - 0.034, abs(q[0]) - 0.11); }, [add(c, [-0.13, -0.05, -0.05]), add(c, [0.13, 0.05, 0.05])], { tris: 90, bone: 'foreR', arm: 1 }); };
const hierroCala = (B) => vara(B, 0, [0, -0.02, -0.03], [-0.01, 0.0, 0.13], 0.011, acero, 'cincel');
const martillo = (B) => { const g = vara(B, 1, [0, 0, -0.1], [0, 0.05, 0.36], 0.014, madera, 'mango'), c = add(g, [0, 0.055, 0.37]); pz(B, 'cabezaM', hierro, (p) => roundBox(p, c, [0.036, 0.085, 0.036], 0.008), [add(c, [-0.05, -0.1, -0.05]), add(c, [0.05, 0.1, 0.05])], { tris: 60, bone: 'foreR', arm: 1 }); };
const tenaza = (B) => { const g = agarre(B, 1), h = agarre(B, 0), m = g.map((v, i) => (v + h[i]) / 2), f = add(m, [0, -0.12, 0.42]); pz(B, 'tenaza', hierro, (p) => min(capsule(p, g, f, 0.009), capsule(p, h, f, 0.009)), [g, h, f], { m: 0.04, tris: 120, bone: 'chest', arm: 1, cell: 0.005 }); };
const azuela = (B) => { const g = agarre(B, 1), h = agarre(B, 0), u = h.map((v, i) => v - g[i]), l = hypot(...u), k = u.map((v) => v / l), a = g.map((v, i) => v - k[i] * 0.16), b = h.map((v, i) => v + k[i] * 0.34); pz(B, 'mango', madera, (p) => capsule(p, a, b, 0.013), [a, b], { m: 0.04, tris: 110, bone: 'chest', arm: 1, cell: 0.005 }); pz(B, 'hoja', acero, (p) => { const q = p.map((v, i) => v - b[i]); return min(roundBox(q, [0, 0, 0], [0.024, 0.026, 0.026], 0.006), max(abs(q[1] + 0.35 * q[2] + 0.02 + 1.4 * q[2] * q[2]) - 0.006, abs(q[0]) - 0.03 - 0.12 * max(0, -q[2]), q[2] - 0.0, -0.17 - q[2])); }, [add(b, [-0.08, -0.1, -0.2]), add(b, [0.08, 0.1, 0.05])], { tris: 100, bone: 'chest', arm: 1, cell: 0.005 }); };
const plano = (B) => { const g = agarre(B, 1), h = agarre(B, 0), m = g.map((v, i) => (v + h[i]) / 2); pz(B, 'plano', (p) => (abs(sin((p[0] - m[0]) * 60)) < 0.12 || abs(sin((p[1] - m[1]) * 70)) < 0.12 ? [0.45, 0.36, 0.3] : [0.9, 0.84, 0.68]), (p) => max(abs((p[2] - m[2]) - 0.35 * (p[1] - m[1]) - 1.2 * (p[0] - m[0]) ** 2 + 0.02) - 0.004, abs(p[0] - m[0]) - abs(g[0] - h[0]) / 2 - 0.03, abs(p[1] - m[1] - 0.1) - 0.17), [add(m, [-0.3, -0.12, -0.12]), add(m, [0.3, 0.3, 0.18])], { tris: 150, bone: 'chest', arm: 1, cell: 0.006 }); };
const fusil = (B) => { const g = agarre(B, 1), a = [g[0] - 0.005, 0.02, g[2] - 0.02], b = [g[0] + 0.02, 1.5, g[2] - 0.04]; pz(B, 'fusil', madera, (p) => min(capsule(p, a, add(a, [0, 0.36, 0]), 0.034, 0.02), capsule(p, add(a, [0, 0.34, 0]), [b[0], 1.32, b[2]], 0.018, 0.014)), [a, b], { m: 0.05, tris: 130, bone: 'torso', arm: 1, cell: 0.006 }); pz(B, 'canon', acero, (p) => min(capsule(p, [b[0], 0.6, b[2] + 0.018], b, 0.009), capsule(p, b, add(b, [0.012, 0.34, 0]), 0.007, 0.002)), [[b[0], 0.6, b[2]], add(b, [0, 0.36, 0])], { m: 0.04, tris: 90, bone: 'torso', arm: 1, cell: 0.0055 }); };
const correas = (B) => pz(B, 'correas', blanco, (p) => max(busto(p, 0.03, B.W), min(abs(p[0] - (p[1] - 1.18) * 0.62), abs(p[0] + (p[1] - 1.18) * 0.62)) - 0.022, 0.99 - p[1], p[1] - 1.41), [[-0.24, 0.96, -0.2], [0.24, 1.43, 0.2]], { tris: 260, bone: 'chest' });
const tablon = (B) => { const y = 1.47, x = -0.17; pz(B, 'tablon', (p) => (abs(sin(p[1] * 90 + 3 * sin(p[2] * 2))) < 0.2 ? [0.5, 0.35, 0.2] : [0.66, 0.48, 0.29]), (p) => roundBox(p, [x, y + 0.03, 0.1], [0.075, 0.055, 1.35], 0.008), [[x - 0.09, y - 0.05, -1.3], [x + 0.09, y + 0.1, 1.5]], { tris: 90, bone: 'chest', cell: 0.012 }); };
const escudilla = (B) => { const g = agarre(B, 0), c = add(g, [-0.03, 0.04, 0.02]); pz(B, 'escudilla', (p) => (p[1] > c[1] + 0.012 ? [0.45, 0.28, 0.14] : [0.6, 0.36, 0.2]), (p) => { const q = p.map((v, i) => v - c[i]); return max(sphere(q, [0, 0.04, 0], 0.075), q[1] - 0.025); }, [add(c, [-0.09, -0.05, -0.09]), add(c, [0.09, 0.04, 0.09])], { tris: 110, bone: 'foreL', arm: 1 }); };
const cesta = (B) => { const c = [0.02, 1.0, 0.36]; pz(B, 'espuerta', esparto, (p) => { const q = p.map((v, i) => v - c[i]), r = hypot(q[0], q[2]), R = 0.19 + 0.3 * q[1]; return min(max(abs(r - R) - 0.01, abs(q[1]) - 0.1), max(r - R, abs(q[1] + 0.09) - 0.01), max(r - R + 0.01, abs(q[1] - 0.05 - 0.03 * sin(q[0] * 40) * sin(q[2] * 37)) - 0.02)) - 0.003 * sin(q[1] * 260); }, [[-0.24, 0.87, 0.1], [0.28, 1.13, 0.62]], { tris: 300, bone: 'chest', cell: 0.008 }); };

function fig(spec, body, tocado, ...props) { const B = obra({ armL: abajoL, armR: abajoR, ...spec }); cabeza(B, { hair: spec.hair || 'corto', mustache: spec.mustache ?? 0, beard: spec.beard, seed: spec.seed, smile: 0, old: spec.old }); hombre(B, { ...body, legs: spec.legs || { spread: 0.105, step: spec.step ?? 0.03 } }); manos(B, { curl: spec.curl || [0.4, 0.4], dir: spec.dir, palm: spec.palm }); tocado?.(B); for (const p of props) p(B); return B; }
// Brazos adelante, a la altura del cigüeñal: el giro lo pone después el esqueleto
const gira = { armL: [[0.25, 1.14, 0.12], [0.16, 1.07, 0.38]], armR: [[-0.25, 1.14, 0.12], [-0.16, 1.07, 0.38]], dir: [[-0.1, -0.1, 1], [0.1, -0.1, 1]], palm: [[0, -1, 0], [0, -1, 0]], curl: [0.95, 0.95] };
const dos = { armL: [[0.22, 1.15, 0.16], [0.04, 1.08, 0.4]], armR: [[-0.25, 1.13, 0.06], [-0.1, 1.03, 0.25]], dir: [[-0.4, -0.2, 0.9], [0.4, -0.2, 0.9]], palm: [[-0.5, 0.8, 0], [0.5, -0.8, 0]], curl: [0.95, 0.95] };
const abajo2 = { armL: [[0.24, 1.12, 0.14], [0.09, 0.96, 0.32]], armR: [[-0.24, 1.12, 0.14], [-0.09, 0.96, 0.32]], dir: [[-0.2, -0.5, 0.8], [0.2, -0.5, 0.8]], palm: [[0, -0.8, -0.5], [0, -0.8, -0.5]], curl: [0.95, 0.95] };
const arriba2 = { armL: [[0.27, 1.32, 0.17], [0.09, 1.5, 0.34]], armR: [[-0.27, 1.32, 0.17], [-0.09, 1.5, 0.34]], dir: [[-0.1, 0.9, 0.3], [0.1, 0.9, 0.3]], palm: [[0, 0, 1], [0, 0, 1]], curl: [0.95, 0.95] };

const defs = {
  // Bombas
  w_a_bomba: () => fig({ seed: 501, lean: 0.2, step: 0.12, mustache: 0.8, beard: 1, ...gira }, forzado, bonete()),
  w_a_bomba2: () => fig({ seed: 502, lean: 0.24, step: 0.14, ...gira }, camisa, bonete(RAW, [0.42, 0.1, 0.08])),
  w_a_bomba3: () => fig({ seed: 503, lean: 0.16, step: 0.1, mustache: 0.7, ...gira }, camisa, panuelo()),
  w_a_forzado: () => fig({ seed: 504, mustache: 0.6, beard: 0.8 }, forzado, bonete(), grillete),
  w_a_forzado_carga: () => fig({ seed: 505, lean: 0.05, armR: [[-0.31, 1.24, 0.12], [-0.2, 1.42, 0.27]], dir: [null, [0.2, 0.9, 0.1]], palm: [[-1, 0, 0], [0.6, 0, -0.8]], curl: [0.4, 0.6] }, forzado, bonete(RAW, [0.14, 0.2, 0.36]), tablon),
  w_a_forzado_cesta: () => fig({ seed: 506, mustache: 0.9, armL: [[0.27, 1.12, 0.1], [0.2, 1.0, 0.32]], armR: [[-0.27, 1.12, 0.1], [-0.18, 1.0, 0.32]], dir: [[-0.2, -0.3, 0.9], [0.2, -0.3, 0.9]], palm: [[-1, 0, 0], [1, 0, 0]] }, camisa, bonete(), cesta),
  w_a_forzado_banco: () => fig({ seed: 507, sit: 1, lean: 0.24, beard: 0.9, mustache: 0.8, armL: [[0.22, 1.13, 0.12], [0.06, 1.13, 0.29]], armR: [[-0.23, 1.14, 0.12], [-0.1, 1.05, 0.35]], dir: [[-0.6, 0, 0.6], [0.45, -0.2, 0.8]], palm: [[-0.2, 1, 0], [0.4, -0.9, 0]], legs: { kx: 0.15 } }, forzado, bonete(RAW, [0.42, 0.1, 0.08]), escudilla),
  w_a_empuja: () => fig({ seed: 508, lean: 0.42, step: 0.26, mustache: 0.8, armL: [[0.24, 1.2, 0.2], [0.17, 1.2, 0.46]], armR: [[-0.24, 1.2, 0.2], [-0.17, 1.2, 0.46]], dir: [[0, 0.2, 1], [0, 0.2, 1]], palm: [[0, -1, 0], [0, -1, 0]], curl: [0.9, 0.9] }, forzado, bonete()),
  // Maestranza
  w_a_carpintero: () => fig({ seed: 511, lean: 0.36, step: 0.16, mustache: 0.4, ...dos }, { ...camisa, vest: null }, chambergo, azuela),
  w_a_calafate: () => fig({ seed: 512, lean: 0.06, armL: [[0.25, 1.2, 0.12], [0.08, 1.2, 0.34]], armR: [[-0.29, 1.2, 0.05], [-0.2, 1.27, 0.26]], dir: [[-0.4, 0, 0.9], [0.1, 0.4, 0.9]], palm: [[-0.8, 0, 0], [0.9, -0.2, 0]], curl: [0.95, 0.95] }, camisa, panuelo([0.3, 0.24, 0.2]), mazo, hierroCala),
  w_a_sierra_alto: () => fig({ seed: 513, lean: 0.3, step: 0.16, mustache: 0.8, ...abajo2 }, camisa, chambergo),
  w_a_sierra_bajo: () => fig({ seed: 514, lean: -0.04, step: 0.14, ...arriba2 }, camisa, panuelo()),
  w_a_maestro: () => fig({ seed: 515, hair: 'gris', old: 1, armL: [[0.25, 1.12, 0.08], [0.16, 1.14, 0.32]], armR: [[-0.25, 1.12, 0.08], [-0.16, 1.14, 0.32]], dir: [[-0.2, 0.3, 0.8], [0.2, 0.3, 0.8]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.7, 0.7] }, maestranza, tricornio(), coletilla, plano),
  w_a_oficialillo: () => fig({ seed: 516, mustache: 0 }, maestranza, chambergo),
  w_a_mirando: () => fig({ seed: 517, mustache: 0.8, armR: [[-0.3, 1.13, -0.05], [-0.215, 0.95, 0.08]], dir: [null, [0.5, -0.8, 0.1]] }, { ...maestranza, hem: 0.86 }, panuelo([0.16, 0.2, 0.3])),
  // Fragua
  w_a_herrero: () => fig({ seed: 521, lean: 0.14, step: 0.16, mustache: 1, beard: 0.8, armL: [[0.26, 1.13, 0.04], [0.2, 1.0, 0.2]], armR: [[-0.3, 1.22, 0.06], [-0.2, 1.24, 0.32]], dir: [[-0.2, -0.4, 0.8], [0.05, 0.1, 1]], palm: [[-1, 0, 0], [0.9, 0, 0]], curl: [0.5, 0.95] }, camisa, panuelo([0.2, 0.17, 0.15]), delantal, martillo),
  w_a_tenaza: () => fig({ seed: 522, lean: 0.16, armL: [[0.24, 1.12, 0.1], [0.07, 1.04, 0.33]], armR: [[-0.24, 1.12, 0.1], [-0.07, 1.04, 0.33]], dir: [[-0.2, -0.2, 0.9], [0.2, -0.2, 0.9]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.95, 0.95] }, camisa, bonete(RAW, [0.25, 0.2, 0.17]), delantal, tenaza),
  w_a_fuelle: () => fig({ seed: 523, armR: [[-0.29, 1.42, 0.12], [-0.22, 1.62, 0.26]], dir: [null, [0, 1, 0.2]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.4, 0.95], s: 0.9 }, camisa, null, delantal),
  // Mar, tropa y mando
  w_a_marinero: () => fig({ seed: 531, mustache: 0.4 }, marinero, bonete(RAW, [0.4, 0.09, 0.08]), coletilla),
  w_a_marinero_cabo: () => fig({ seed: 532, lean: -0.1, step: 0.18, ...dos, armL: [[0.22, 1.2, 0.18], [0.03, 1.26, 0.42]] }, marinero, bonete(RAW, [0.14, 0.18, 0.32])),
  w_a_remero_banco: () => fig({ seed: 533, sit: 1, lean: 0.12, armL: [[0.25, 1.14, 0.12], [0.13, 1.1, 0.37]], armR: [[-0.25, 1.14, 0.12], [-0.13, 1.1, 0.37]], dir: [[-0.2, 0, 1], [0.2, 0, 1]], palm: [[0, -1, 0], [0, -1, 0]], curl: [0.95, 0.95], legs: { kx: 0.13, foot: [-0.27, 0.62] } }, marinero, bonete(RAW, [0.4, 0.09, 0.08])),
  w_a_soldado: () => fig({ seed: 541, mustache: 1, armR: [[-0.27, 1.13, 0.02], [-0.25, 1.02, 0.2]], dir: [null, [0.1, 0.4, 0.7]], palm: [[-1, 0, 0], [1, 0, 0]], curl: [0.4, 0.9] }, { ...casaca, hem: 0.62, buttons: botones() }, tricornio(RAW, [0.85, 0.7, 0.32]), coletilla, correas, fusil),
  w_a_oficial: () => fig({ seed: 542, armL: [[0.27, 1.12, -0.07], [0.12, 0.98, -0.16]], dir: [[-0.9, 0, -0.2], null] }, { ...casaca, buttons: botones(), sleeves: { cuff: [0.62, 0.1, 0.08] } }, tricornio(RAW, [0.9, 0.7, 0.3]), coletilla),
  w_a_ingeniero: () => fig({ seed: 543, hair: 'gris', armR: [[-0.3, 1.3, 0.13], [-0.27, 1.36, 0.38]], dir: [null, [0, 0.1, 1]], palm: [[-1, 0, 0], [0.4, -1, 0]], curl: [0.4, 0.15] }, { ...casaca, buttons: botones() }, tricornio(RAW, [0.86, 0.84, 0.8]), coletilla),
  w_a_sobrestante: () => fig({ seed: 544, mustache: 0, armR: [[-0.26, 1.12, 0.05], [-0.23, 0.98, 0.24]], dir: [null, [0, -0.3, 1]], palm: [[-1, 0, 0], [0, -1, 0]], curl: [0.4, 0.85] }, { ...casaca, vest: [RAW, [0.55, 0.47, 0.32]], legC: [0.5, 0.48, 0.44] }, tricornio(), coletilla, (B) => vara(B, 1, [0, 0.12, -0.02], [-0.02, -0.93, 0.1], 0.012, madera)),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 8000, [1700, 340, 110])]));
export { fig, camisa, forzado, chambergo, panuelo, mazo, hierroCala, vara };
