// Gente de «La procesión de las promesas» (Lunes Santo, hoy): tercio de la Piedad, portapasos y quienes van detrás del trono con una vela.
// Colores del tercio según la web de la agrupación: túnica azul eléctrico; capuz, capa y fajín gris perla; zapato negro con hebilla de plata y lazo azul.
// Canales: tela = túnica, manto = capuz, capa y fajín. El dibujo de bordados y varas es propio.
import { capsule, ellipsoid, sphere, clamp, smooth, smin, smax, mix, noise } from './taller.mjs';
import { obra, carve, pz, loft, manos, mangas } from './palacio-figuras.mjs';
import { cofrade, abajoR, persona, bolso, vara, pies, conHachote, abajoL, vaquero, plata, oro, negro, blanco } from './encuentro.mjs';
import { tunicaRaso, ladea } from './resucitado.mjs';
const { sin, cos, abs, min, max, hypot, atan2, PI } = Math, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1], TAU = 2 * PI;
const pleat = (u) => { const t = abs((((u % 1) + 1) % 1) * 2 - 1); return 1 - 1.7 * t * t * t - 0.25; };
const hebillas = (B) => { for (const [i, k] of [[0, [0.088, 0.035]], [1, [-0.088, -0.03]]]) { const z = k[1] + 0.178, y = 0.058; pz(B, 'lazo' + i, [0.1, 0.2, 0.62], (p) => ellipsoid([abs(p[0] - k[0]), p[1], p[2]], [0.024, y + 0.006, z - 0.012], [0.024, 0.014, 0.012]), [[k[0] - 0.06, 0.03, z - 0.04], [k[0] + 0.06, 0.1, z + 0.03]], { tris: 70, far: 0, bone: 'skirt' }); pz(B, 'hebilla' + i, plata, (p) => max(abs(max(abs(p[0] - k[0]) - 0.017, abs(p[1] - y - 0.004) - 0.012)) - 0.004, abs(p[2] - z - 0.004) - 0.006), [[k[0] - 0.03, 0.03, z - 0.02], [k[0] + 0.03, 0.1, z + 0.03]], { tris: 80, far: 0, bone: 'skirt' }); } };
// ---------- hábito del tercio, según las fotografías de la web de la agrupación ----------
// Capuz de raso: del cono baja sin estrecharse en el cuello, se abre sobre los hombros y acaba en punta redondeada encima del fajín, con un vivo azul muy fino
const VIVO = [0.035, 0.075, 0.42];
function capuzP(B, { alto = 0.7, punta = 1.115 } = {}) {
  const S = B.o.seed, cono = Array.from({ length: 6 }, (_, i) => { const k = i / 5, r = mix(0.0955, 0.0065, k ** 0.96); return [1.72 + (alto - 0.02) * k, r, r * mix(1.1, 1, k), mix(0.004, -0.05, k)]; });
  // Cartón y tela, de una pieza: el cono sigue la línea de la cabeza sin escalón
  const T = loft([[1.0, 0.31, 0.2, 0.012], [1.12, 0.322, 0.21, 0.008], [1.22, 0.32, 0.206, 0.0], [1.3, 0.303, 0.192, -0.004], [1.37, 0.262, 0.172, -0.005], [1.44, 0.206, 0.15, -0.002], [1.51, 0.158, 0.134, 0.004], [1.58, 0.126, 0.125, 0.008], [1.65, 0.107, 0.115, 0.007], ...cono]);
  const borde = (p) => { const x = min(1, abs(p[0]) / 0.3); return p[2] > -0.02 ? punta + 0.185 * x ** 1.35 : 1.25 + 0.05 * x; };
  const H = [0, 1].map((i) => B.pose(i)), cae = (p) => { let d = T(p); for (const { S: a, E } of H) d = smin(d, capsule(p, a, E, 0.086, 0.082), 0.06); return d; };
  const ojo = (p) => { const x = abs(p[0]) - 0.0345, y = p[1] - 1.612 + 0.12 * x; return ellipsoid([x, y, p[2]], [0, 0, 0.13], [0.0185, 0.0115, 0.05]); };
  // Pocos pliegues y largos, que nacen en el cuello y se abren hacia el borde: así cae el raso
  const f = (p) => { let d = max(p[1] > 1.55 ? T(p) : cae(p), p[1] - 1.7 - alto); if (d < 0.05) { const a = atan2(p[0], p[2]), k = smooth(1.55, 1.18, p[1]), n = noise(cos(a) * 1.7 + S, p[1] * 1.1, sin(a) * 1.7); d -= 0.0095 * k * pleat(a * 1.3 + 0.55 * n + 0.13) + 0.003 * k * sin(a * 9 + 2.5 * n) + 0.0016 * smooth(1.47, 1.56, p[1]) * smooth(1.66, 1.58, p[1]) * sin(p[1] * 46 + p[0] * 17); } return d; };
  B.put({ name: 'capuz', t: MANTO, c: uno, sdf: (p) => { const d = f(p); return smax(smax(smax(d, -(d + 0.016) - smooth(1.36, 1.44, p[1]), 0.002), borde(p) - p[1], 0.003), -ojo(p), 0.0025); }, nsdf: f, box: [[-0.4, punta - 0.03, -0.28], [0.4, 1.7 + alto, 0.28]], cell: 0.006, tris: 2500, bone: 'head', aoMin: 0.62 });
  B.put({ name: 'ribete', t: RAW, c: VIVO, sdf: (p) => { const d = f(p); return hypot(d - 0.0015, p[1] - borde(p) - 0.002) - 0.0082; }, box: [[-0.4, punta - 0.03, -0.28], [0.4, 1.36, 0.28]], cell: 0.0046, tris: 1300, bone: 'head', far: 1 });
  B.put({ name: 'mirada', t: RAW, c: (p) => (hypot(abs(p[0]) - 0.0325, p[1] - 1.611) < 0.0045 ? [0.05, 0.03, 0.03] : hypot((abs(p[0]) - 0.0325) / 1.5, p[1] - 1.611) < 0.0075 ? [0.8, 0.76, 0.7] : [0.3, 0.19, 0.14]), sdf: (p) => ellipsoid(p, [0, 1.612, 0.014], [0.08, 0.034, 0.09]), box: [[-0.075, 1.58, 0.05], [0.075, 1.645, 0.12]], cell: 0.0032, tris: 260, bone: 'head', far: 0 });
}
// Capa hasta el tobillo, abierta por delante, con forro azul; el emblema va bordado sobre el brazo izquierdo
function capaP(B, { hem = 0.085, abre = [0.95, 1.1], vuelo = 0 } = {}) {
  const S = B.o.seed, F = loft([[hem - 0.03, 0.35, 0.33, -0.08 - vuelo], [0.55, 0.325, 0.282, -0.055 - vuelo * 0.4], [0.9, 0.305, 0.232, -0.036], [1.12, 0.3, 0.2, -0.026], [1.25, 0.293, 0.182, -0.02], [1.35, 0.268, 0.158, -0.014], [1.42, 0.205, 0.122, -0.012], [1.475, 0.088, 0.078, -0.006]]);
  const H = [0, 1].map((i) => B.pose(i)), base = (p) => { let d = F(p); for (const { S: a, E } of H) d = smin(d, capsule(p, a, [E[0] * 1.02, E[1], E[2] - 0.01], 0.09, 0.112), 0.07); for (const { E, W } of H) if (W[1] < E[1] - 0.12) d = smin(d, capsule(p, [E[0] * 1.02, E[1], E[2] - 0.01], [W[0], W[1] - 0.1, W[2]], 0.112, 0.105), 0.08); return d; };
  const g = (p) => { const a = atan2(p[0], p[2] + 0.03), k = clamp((1.32 - p[1]) / 1.2), n = noise(cos(a) * 1.6 + S, p[1] * 0.55, sin(a) * 1.6); return base(p) - (0.002 + 0.03 * k ** 0.85) * pleat((a / TAU) * 9 + 1.1 * n + 0.12 * k * sin(2 * a + S)) * (0.75 + 0.35 * sin(a * 3 + S)) - 0.006 * k * sin(p[1] * 3 + a * 2 + S); };
  const abertura = (p, m = 0) => { const a = atan2(p[0], p[2] + 0.05), r = hypot(p[0], p[2] + 0.05), A = p[0] > 0 ? abre[0] : abre[1]; return max(hem + 0.012 * sin(a * 4 + S) + m - p[1], p[1] - 1.475, (A * smooth(1.475, 1.36, p[1]) + 0.16 + 0.05 * sin(p[1] * 4 + S) * smooth(1.3, 0.8, p[1]) - abs(a)) * r + m); }, box = [[-0.44, hem - 0.03, -0.54 - vuelo], [0.44, 1.49, 0.34]];
  B.put({ name: 'capa', t: MANTO, c: uno, sdf: (p) => { const d = g(p); return max(d, -(d + 0.0145), abertura(p)); }, nsdf: g, box, cell: 0.007, tris: 4600, bone: 'skirt', aoMin: 0.5 });
  B.put({ name: 'forro', t: TELA, c: uno, sdf: (p) => { const d = g(p); return max(d + 0.028, -(d + 0.041), abertura(p, 0.012), p[1] - 1.15); }, nsdf: (p) => -g(p), box, cell: 0.0082, tris: 1000, bone: 'skirt', aoMin: 0.4, far: 0 });
}
// Botones forrados, uno tras otro por delante de la túnica
const botonadura = (B) => { const f = B.pieces.find((q) => q.name === 'falda').nsdf, at = Array.from({ length: 10 }, (_, i) => { const y = 0.925 - i * 0.08; let z = 0.4; while (z > 0 && f([0, y, z]) > 0) z -= 0.002; return [0, y, z + 0.002]; }); B.put({ name: 'botones', t: TELA, c: [1.25, 1.25, 1.25], sdf: (p) => { let d = 9; for (const c of at) d = min(d, ellipsoid(p, c, [0.0095, 0.0095, 0.006])); return d; }, box: at, m: 0.015, cell: 0.0036, tris: 260, bone: 'skirt', far: 0 }); };
// Fajín ancho, algo más alto por delante; el bordado lo pone la maqueta. Dos caídas cortas a su izquierda
const fajinP = (B) => { const at = [[0.13, 0.7], [0.172, 0.76]], z = (x, y) => 0.118 - (x - 0.12) * 0.9 + 0.05 * (1 - y); B.put({ name: 'fajin', t: MANTO, c: uno, sdf: (p) => { const r = (hypot(p[0] / 0.166, (p[2] + 0.004) / 0.131) - 1) * 0.13; let d = max(abs(r) - 0.011, abs(p[1] - 1.03) - 0.07); for (const [x, y] of at) d = min(d, max(abs(p[0] - x) - 0.03, abs(p[2] - z(x, p[1]) - 0.004 * sin((p[0] - x) * 90)) - 0.004, y - p[1], p[1] - 1.0)); return d; }, box: [[-0.2, 0.66, -0.16], [0.24, 1.12, 0.2]], cell: 0.0052, tris: 460, bone: 'skirt' });
  pz(B, 'fleco', oro, (p) => { let d = 9; for (const [x, y] of at) d = min(d, max(abs(p[0] - x) - 0.031, abs(p[2] - z(x, y)) - 0.006 - 0.0025 * sin(p[0] * 700), abs(p[1] - y + 0.026) - 0.03)); return d; }, [[0.08, 0.62, 0.03], [0.22, 0.78, 0.2]], { tris: 170, far: 0, bone: 'skirt', cell: 0.0036, band: 0.3 }); };
function piedad({ seed, libre, paso, giro, cae, punta, izq, dirI = null, palmI = [-1, 0, 0], curlI = 0.4, abre, vuelo, lleva, pose }) {
  const B = obra({ ...conHachote, armL: izq, seed, smile: 0, ...pose }); tunicaRaso(B, { libre, paso }); pies(B, negro); mangas(B, { t: TELA, r: [0.066, 0.062, 0.054] }); manos(B, { glove: blanco, curl: [curlI, 0.95], dir: [dirI, conHachote.dir[1]], palm: [palmI, conHachote.palm[1]], ...pose });
  capuzP(B); ladea(B, giro, cae, punta); botonadura(B); fajinP(B); capaP(B, { abre, vuelo }); lleva?.(B); hebillas(B); return B;
}
// Hachote: la mano de dentro lo lleva y la otra descansa en el fajín, siempre igual. Con espejo, el de la fila de enfrente
const izq2 = { izq: [[0.25, 1.12, 0.03], [0.125, 1.075, 0.2]], dirI: [-0.75, -0.05, 0.5], palmI: [0, -0.3, -1], curlI: 0.55 };
const espejo = { armL: conHachote.armR.map(([x, y, z]) => [-x, y, z]), armR: izq2.izq.map(([x, y, z]) => [-x, y, z]), dir: [[-0.05, 0.1, 1], [0.75, -0.05, 0.5]], palm: [[-1, 0, 0.1], [0, -0.3, -1]], curl: [0.95, 0.55] };
// El banderín cuelga de una barra de plata que se lleva con las dos manos a la altura de la cadera
export const BARRA = { y: 0.93, z: 0.325, w: 0.42 };
const horizontal = (B) => { const { y, z, w } = BARRA; pz(B, 'asta', plata, (p) => { const x = abs(p[0]), q = [x, p[1], p[2]]; let d = max(hypot(p[1] - y, p[2] - z) - 0.0095 - 0.0016 * sin(x * 95), x - w); for (const [e, r] of [[w - 0.03, 0.015], [w, 0.021], [w + 0.03, 0.013]]) d = min(d, ellipsoid(q, [e, y, z], [0.011, r, r])); return min(d, capsule(q, [w + 0.03, y, z], [w + 0.075, y, z], 0.013, 0.0015)); }, [[-w - 0.09, y, z], [w + 0.09, y, z]], { tris: 520, m: 0.04, bone: 'hips', band: 0.3 }); };
// Portapasos: la mano de fuera sube por el costado de la vara y dobla los dedos por encima; la otra, si llega, la sostiene por debajo con la palma hacia arriba
function porta(s, dos, spec) {
  const alza = [[s * 0.292, 1.22, 0.12], [s * 0.236, 1.475, 0.215]], libre = dos ? [[-s * 0.13, 1.19, 0.2], [s * 0.072, 1.438, 0.325]] : s > 0 ? abajoR : abajoL, da = [-s * 0.16, 0.98, 0.08], pa = [-s * 0.98, -0.16, 0], dl = dos ? [s * 0.93, 0.3, 0.05] : null, pl = dos ? [-s * 0.3, 0.95, 0] : [s, 0, 0];
  const B = cofrade({ cara: 1, smile: 0, armL: s > 0 ? alza : libre, armR: s > 0 ? libre : alza, dir: s > 0 ? [da, dl] : [dl, da], palm: s > 0 ? [pa, pl] : [pl, pa], curl: s > 0 ? [0.82, 0.55] : [0.55, 0.82], ...spec }, { cin: null, faja: { caidas: 0 }, med: 0, tun: { hem: 0.075, w: 0.95 } });
  // Cuello: la túnica acaba en una tirilla redonda, los hombros caen y se ve el cuello bajo la barba
  const cu = B.pieces.find((q) => q.name === 'cuerpo'), sdf0 = cu.sdf; cu.sdf = (p) => { const q = [abs(p[0]), p[1], p[2]], r = hypot(p[0], p[2] + 0.01), baja = 0.022 * smooth(1.24, 1.4, p[1]); return smax(smin(sdf0([p[0], p[1] + baja, p[2]]), capsule(q, [0.035, 1.418, -0.018], [0.165, 1.375, -0.012], 0.05, 0.058), 0.03), p[1] - 1.458 + 0.26 * p[2], 0.008) - 0.004 * smooth(0.088, 0.072, r) * smooth(1.42, 1.44, p[1]); };
  { const cara = B.pieces.find((q) => q.name === 'cara').sdf; B.put({ name: 'tirilla', t: TELA, c: [0.92, 0.92, 0.92], sdf: (p) => hypot(max(0, abs(cara([p[0], min(p[1], 1.462 - 0.26 * p[2]), p[2]]) - 0.009) - 0.003), max(0, abs(p[1] - 1.455 + 0.26 * p[2]) - 0.009)) - 0.004, box: [[-0.1, 1.41, -0.1], [0.1, 1.5, 0.1]], cell: 0.0034, tris: 420, bone: 'torso' }); }
  // Medalla: el cordón va posado en el pecho, sin hundirse
  const pecho = (p) => min(...B.pieces.filter((q) => /cuerpo|tunica|torso|falda|pecho/.test(q.name)).map((q) => q.sdf(p)));
  pz(B, 'medalla', plata, (p) => { const d = pecho(p), k = clamp((p[1] - 1.225) / 0.2), x = 0.004 + 0.066 * k; return min(hypot(d - 0.0075, (abs(p[0]) - x) * 0.95, max(0, 1.225 - p[1], p[1] - 1.435)) - 0.0036, max(hypot(p[0], (p[1] - 1.196) * 0.8) - 0.022, abs(d - 0.009) - 0.0045)); }, [[-0.085, 1.15, 0.05], [0.085, 1.45, 0.24]], { tris: 260, cell: 0.0038, bone: 'torso', far: 0 }); return B;
}
// Vela de promesa: cirio fino con un vaso de papel que recoge la cera. La llama va aparte
export const VELA = { x: -0.115, z: 0.285, y: 1.475 };
const vela = (B) => { const { x, z, y } = VELA; vara(B, 1, 1.09, y, 0.0115, [0.93, 0.88, 0.74], [x, z]); pz(B, 'vaso', [0.9, 0.87, 0.8], (p) => { const r = hypot(p[0] - x, p[2] - z), k = clamp((p[1] - 1.29) / 0.11); return max(abs(r - 0.017 - 0.027 * k) - 0.0035, 1.29 - p[1], p[1] - 1.4); }, [[x - 0.06, 1.28, z - 0.06], [x + 0.06, 1.41, z + 0.06]], { tris: 220, bone: 'foreR', arm: 1, cell: 0.004 }); };
const conVela = { armR: [[-0.258, 1.125, 0.015], [-0.135, 1.175, 0.215]], dir: [null, [0.12, 0.12, 1]], palm: [[-1, 0, 0], [1, 0, 0.1]], curl: [0.4, 0.95] }, dosManos = { ...conVela, armL: [[0.25, 1.12, 0.02], [0.02, 1.09, 0.225]], dir: [[-0.9, 0.12, 0.3], [0.12, 0.12, 1]], palm: [[-0.1, 0.3, -1], [1, 0, 0.1]], curl: [0.5, 0.95] };
// Ramo en los brazos: solo el papel y los tallos; las flores las pone la maqueta
export const RAMO = [0, 1.2, 0.3];
const ramo = (B) => pz(B, 'papel', [0.86, 0.85, 0.78], (p) => { const k = clamp((p[1] - 0.94) / 0.26), a = atan2(p[0], p[2] - 0.29), r = hypot(p[0], p[2] - 0.29); return max(abs(r - 0.028 - 0.1 * k ** 0.9 - 0.004 * cos(a * 9) * k) - 0.0045, 0.94 - p[1], p[1] - 1.2 - 0.012 * cos(a * 9)); }, [[-0.16, 0.92, 0.12], [0.16, 1.23, 0.46]], { tris: 620, cell: 0.0056, bone: 'chest' });
const conRamo = { armL: [[0.258, 1.115, 0.03], [0.1, 1.035, 0.235]], armR: [[-0.258, 1.115, 0.03], [-0.1, 1.06, 0.235]], dir: [[-0.62, 0.1, 0.75], [0.62, 0.1, 0.75]], palm: [[-0.7, 0.2, -0.5], [0.7, 0.2, -0.5]], curl: [0.5, 0.5] };
const defs = {
  // El hachote, el asta y la cruz los pone la maqueta; aquí solo va el puño que los agarra
  pi_capirote: () => piedad({ seed: 13, libre: -1, paso: 0.03, giro: 0, cae: 0, punta: [0.004, -0.02], ...izq2, abre: [1.0, 1.0], vuelo: 0.01 }),
  pi_capirote2: () => piedad({ seed: 13, libre: -1, paso: 0.03, giro: 0, cae: 0, punta: [-0.004, -0.02], abre: [1.0, 1.0], vuelo: 0.01, pose: espejo }),
  pi_asta: () => piedad({ seed: 9, libre: 1, paso: 0.02, giro: 0, cae: 0, punta: [0.005, -0.02], abre: [1.1, 1.1], vuelo: 0.01, pose: { armL: [[0.24, 1.09, 0.05], [0.022, 1.02, 0.2]], armR: [[-0.25, 1.12, 0.05], [-0.022, 1.2, 0.2]], dir: [[-0.05, 0.1, 1], [0.05, 0.1, 1]], palm: [[-1, 0, 0.1], [1, 0, 0.1]], curl: [0.95, 0.95] } }),
  // A cada lado del estandarte, quien lleva la borla: el cordón le pasa por las dos manos, delante del fajín
  pi_borla: () => piedad({ seed: 11, libre: 1, paso: 0.03, giro: 0, cae: 0, punta: [0, -0.02], abre: [1.1, 1.1], vuelo: 0.01, pose: { armL: [[0.28, 1.13, 0.05], [0.19, 1.06, 0.235]], armR: [[-0.28, 1.13, 0.05], [-0.19, 1.06, 0.235]], dir: [[-0.18, -0.05, 1], [0.18, -0.05, 1]], palm: [[0, 1, 0], [0, 1, 0]], curl: [0.95, 0.95] } }),
  pi_banderin: () => piedad({ seed: 6, libre: 1, paso: 0.03, giro: 0, cae: 0, punta: [0.005, -0.02], izq: [[0.285, 1.11, 0.05], [0.235, 0.945, 0.24]], abre: [1.15, 1.15], vuelo: 0.01, pose: { armR: [[-0.285, 1.11, 0.05], [-0.235, 0.945, 0.24]], dir: [[-0.1, -0.05, 1], [0.1, -0.05, 1]], palm: [[0, 1, 0], [0, 1, 0]], curl: [0.95, 0.95] }, lleva: horizontal }),
  // Quien cierra lleva la cruz delante, cogida por las dos asas
  pi_cruz: () => piedad({ seed: 17, libre: -1, paso: 0.02, giro: 0, cae: 0, punta: [0, -0.02], izq: [[0.275, 1.12, 0.07], [0.15, 0.93, 0.225]], abre: [1.1, 1.1], vuelo: 0.01, pose: { armR: [[-0.275, 1.12, 0.07], [-0.15, 0.93, 0.225]], dir: [[-0.25, -0.1, 1], [0.25, -0.1, 1]], palm: [[-1, 0, -0.2], [1, 0, -0.2]], curl: [0.95, 0.95] } }),
  pi_portaI: () => porta(1, 1, { seed: 121, hair: 'corto', beard: 1, mustache: 0.8 }), pi_portaI2: () => porta(1, 0, { seed: 128, hair: 'gris', old: 1 }), pi_portaI3: () => porta(1, 1, { seed: 134, hair: 'corto' }),
  pi_portaD: () => porta(-1, 1, { seed: 125, hair: 'corto' }), pi_portaD2: () => porta(-1, 0, { seed: 131, hair: 'corto', beard: 0.7, mustache: 0.7 }), pi_portaD3: () => porta(-1, 1, { seed: 139, hair: 'gris', mustache: 1 }),
  pi_vela_senora: () => persona({ woman: 1, armL: abajoL, ...conVela, seed: 151, smile: 0 }, { ropa: { hem: 0.55, bulto: 0.022, cremallera: null }, manga: [0.06, 0.05, 0.04], pant: [RAW, [0.12, 0.11, 0.13]], pelo: 'melena', bufanda: [TELA, uno] }, (B) => { bolso(B); vela(B); }),
  pi_vela_abuela: () => persona({ woman: 1, ...dosManos, seed: 153, hair: 'gris', old: 1, smile: 0, s: 0.93 }, { ropa: { hem: 0.52, bulto: 0.034, cremallera: null }, manga: [0.064, 0.054, 0.044], pant: [RAW, [0.16, 0.14, 0.15]], zap: negro }, vela),
  pi_vela_joven: () => persona({ woman: 1, ...dosManos, seed: 157, smile: 0 }, { ropa: { hem: 0.72, bulto: 0.026 }, manga: [0.062, 0.05, 0.041], pant: [RAW, vaquero], pelo: 'coleta', zap: [0.5, 0.48, 0.45] }, vela),
  pi_vela_hombre: () => persona({ armL: abajoL, ...conVela, seed: 163, beard: 1, mustache: 0.8, smile: 0 }, { ropa: { hem: 0.82, bulto: 0.034, capucha: 0 }, manga: [0.074, 0.06, 0.048], pant: [RAW, [0.16, 0.17, 0.2]] }, vela),
  pi_vela_viejo: () => persona({ ...dosManos, seed: 167, hair: 'gris', old: 1, mustache: 1, smile: 0 }, { ropa: { hem: 0.8, bulto: 0.03, abierto: 1 }, interior: [0.72, 0.7, 0.66], manga: [0.07, 0.057, 0.046], pant: [RAW, [0.2, 0.18, 0.16]] }, vela),
  pi_ramo_ella: () => persona({ woman: 1, ...conRamo, seed: 171, smile: 0.05 }, { ropa: { t: RAW, c: [0.07, 0.065, 0.08], hem: 0.6, bulto: 0.018, cremallera: null }, manga: [0.058, 0.048, 0.039], pant: [RAW, [0.07, 0.065, 0.08]], pelo: 'melena', zap: negro }, ramo),
  pi_ramo_el: () => persona({ ...conRamo, seed: 173, hair: 'gris', smile: 0 }, { ropa: { t: RAW, c: [0.07, 0.075, 0.1], hem: 0.82, bulto: 0.016, abierto: 1 }, interior: [0.85, 0.84, 0.8], manga: [0.068, 0.055, 0.045], pant: [RAW, [0.07, 0.075, 0.1]], zap: negro }, ramo),
};
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), /porta/.test(n) ? 9000 : /capir|asta|borla|banderin|cruz/.test(n) ? 15500 : 8600, /capir|asta|borla|banderin|cruz/.test(n) ? [4200, 800, 160] : [2000, 400, 120])]));
