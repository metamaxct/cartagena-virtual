// Los dos tronos del Socorro. Origen en el suelo, bajo el centro; miran a +Z. Tipo, colores y flor según la retransmisión de 2026; medidas y adornos, aproximados.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { linePath } from './obra.js';
import { tubo, curva } from './puerto-barcos.js';
import { planta, tapa, voluta, loma, espinas } from './encuentro-tronos.js';
import { trono as V, tronos } from './socorro-datos.js';
import { CRUZ_SOCORRO as CR, CABEZA_CRISTO, CORONA_CRISTO } from './socorro-imagen-datos.js';
import { enCabeza } from './imagenes-datos.js';
const { sin, cos, PI, max, min, round, hypot, abs } = Math, H = PI / 2, TAU = 2 * PI, K = 1.634, tono = (h) => new T.Color(h).multiplyScalar(K);
export const APOYO = { cristo: [0, 2.78, 0.62], soledad: [0, 2.74, -0.16] }; // dónde se apoya cada imagen
const VETA = '{ vec3 m=vObj*vec3(9.,2.2,2.2); float v=texture2D(uTrama,vec2(m.x+m.z*.7,m.y*3.+m.z)*.16).r, w=max(fwidth(vObj.x)+fwidth(vObj.z),1e-5), k=clamp(.006/w,0.,1.); base*=mix(1.,.62+.76*v,k); gRug=.24+.14*v; gAlt+=.0004*v*k; antes=base; }';
export function materialesSocorro() {
  const P = (hex, op) => painted({ color: tono(hex), strokes: 1.2, tone: 0.45, bump: 0.5, sombra2: true, ...op });
  const vidrio = new T.MeshStandardMaterial({ color: 0xe9e2d2, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2.4 }); vidrio.userData.noShadow = true;
  return {
    caobaS: P(0x4a1c10, { rough: 0.3, env: 1.4, key: 'caS', fragmentColor: VETA }), mielS: P(0xa8672c, { rough: 0.32, env: 1.3, key: 'miS', fragmentColor: VETA }), varaS: P(0x6d4526, { rough: 0.42, env: 1, key: 'vaS', fragmentColor: VETA }),
    forja: P(0x17171a, { strokes: 1, tone: 0.35, bump: 0.9, rough: 0.46, env: 1.2 }), cera: P(0xe9dcc0, { strokes: 0.5, tone: 0.3, bump: 0.3, rough: 0.5 }), vidrioS: vidrio,
    // Cáñamo de tres cordones: u recorre la soga y v da la vuelta
    sogaS: P(0xb99a6a, { strokes: 0.8, tone: 0.5, bump: 1, rough: 0.92, key: 'soS', vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl;', fragmentColor: '{ float q=vPl.y*3.+vPl.x*7., f=fract(q), e=abs(f*2.-1.), g=max(fwidth(q),.01), k=clamp(.5/g,0.,1.); base*=mix(.82,.42+.66*(1.-e*e*e),k); float h=sin((q*9.+vPl.x*150.)*6.2832)*clamp(.08/g,0.,1.); base*=1.+.12*h; gAlt+=.004*(1.-e*e)*k; gRug=.93; antes=base; }' }),
  };
}
// Soga con coordenadas propias: u en metros a lo largo, v vuelta completa
export function soga(O, mat, pts, r, n = 10) {
  const l = O.lot(mat), w = new T.Color(1, 1, 1), f = []; let s = 0, N = null; pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], d = b.map((v, j) => v - a[j]), L = hypot(...d) || 1, D = d.map((v) => v / L); if (i) s += hypot(...p.map((v, j) => v - pts[i - 1][j])); const o = N || (abs(D[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]), k = o.reduce((q, v, j) => q + v * D[j], 0); N = o.map((v, j) => v - D[j] * k); const m = hypot(...N) || 1; N = N.map((v) => v / m); const B = [D[1] * N[2] - D[2] * N[1], D[2] * N[0] - D[0] * N[2], D[0] * N[1] - D[1] * N[0]];
    f.push(Array.from({ length: n + 1 }, (_, j) => { const a2 = (j / n) * TAU, q = [0, 1, 2].map((e) => N[e] * cos(a2) + B[e] * sin(a2)); return O.vert(l, p[0] + q[0] * r, p[1] + q[1] * r, p[2] + q[2] * r, ...q, w, 1, s, j / n); })); });
  for (let i = 0; i + 1 < f.length; i++) for (let j = 0; j < n; j++) l.i.push(f[i][j], f[i][j + 1], f[i + 1][j + 1], f[i][j], f[i + 1][j + 1], f[i + 1][j]);
}
// Vuelta de soga enrollada en una vara horizontal
const rollo = (O, x, y, z, r, vueltas, g, fino) => soga(O, 'sogaS', Array.from({ length: round(vueltas * (fino ? 18 : 9)) + 1 }, (_, i) => { const t = (i / (fino ? 18 : 9)) * TAU; return [x + r * cos(t), y + r * sin(t), z + (g * 1.9 * t) / TAU]; }), g, fino ? 8 : 5);
// Punto de la imagen reclinada en el sistema del trono
export const enCruz = (x, y, z = 0) => { const c = cos(CR.inclina), s = sin(CR.inclina), [a, b, d] = APOYO.cristo; return [a + x, b + y * c + z * s, d - y * s + z * c]; };

const BARRAS = [-1.06, -0.59, -0.12, 0.12, 0.59, 1.06];
function varas(O, { w, l }, fino, punta) {
  for (const x of BARRAS) for (const s of [1, -1]) { O.box('varaS', x, 1.485, s * (l / 4 + V.vara / 4 - 0.15), 0.085, 0.095, V.vara / 2 - l / 2 + 0.3, { bevel: 0.014, skip: '' }); O.at(x, 1.53, s * (V.vara / 2 - 0.02), s > 0 ? 0 : PI, () => { O.stack.push(O.stack.at(-1).clone().multiply(new T.Matrix4().makeRotationX(H))); O.normals.push(new T.Matrix3().getNormalMatrix(O.stack.at(-1))); O.lathe(punta, 0, -0.14, 0, [[0.058, 0], [0.062, 0.03], [0.062, 0.12], [0.05, 0.15], [0.02, 0.17], [0, 0.17]], fino ? 14 : 8); O.stack.pop(); O.normals.pop(); }); }
  for (const s of [-1, 1]) { O.box('varaS', s * (w / 2 + 0.14), 1.485, 0, 0.085, 0.095, l - 0.1, { bevel: 0.014, skip: '' }); for (const z of [-1, 1]) O.box('varaS', 0, 1.4, z * (l / 2 - 0.4), w + 0.36, 0.1, 0.12, { bevel: 0.015, skip: '' }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (w / 2 - 0.12), z = sz * (l / 2 - 0.4); O.box('varaS', x, 0.42, z, 0.1, 1.0, 0.1, { bevel: 0.014, skip: '' }); O.lathe('varaS', x, 0.36, z, [[0.03, 0], [0.06, 0.02], [0.06, 0.07]], 8); } // patas de reposo, en el aire mientras se lleva a hombros
}
// Farol grande de forja: cuatro vidrios, pies y corona de roleos, y un cirio grueso
function farolon(O, x, y, z, s, fino, giro) {
  O.at(x, y, z, giro, () => {
    const a = 0.115, b = 0.15, h = 0.52, m = 'forja'; O.box(m, 0, 0, 0, 0.3, 0.03, 0.3, { bevel: 0.008, skip: '' }); O.box(m, 0, 0.03, 0, 0.25, 0.025, 0.25, { bevel: 0.008 }); O.box(m, 0, h + 0.055, 0, 0.36, 0.035, 0.36, { bevel: 0.01, skip: '' });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { tubo(O, m, [[sx * a, 0.055, sz * a], [sx * b, h + 0.06, sz * b]], 0.011, 5); for (const [u, r, L, v] of [[[sx * 0.71, sz * 0.71], 0.9, 0.42, 5.3], [[sx * 0.71, sz * 0.71], -0.6, 0.3, -5.2]]) voluta(O, m, [sx * 0.13, r > 0 ? h + 0.09 : 0.02, sz * 0.13], u, r, L, v, 0.012, fino); tubo(O, m, curva([[sx * 0.15, h + 0.09, sz * 0.15], [sx * 0.13, h + 0.24, sz * 0.13], [sx * 0.05, h + 0.3, sz * 0.05], [sx * 0.035, h + 0.4, sz * 0.035], [0, h + 0.47, 0]], fino ? 5 : 2), 0.011, 5); }
    for (const g of [0, H, PI, -H]) { O.at(0, 0, 0, g, () => { O.quad('vidrioS', [-a, 0.06, a], [a, 0.06, a], [b, h + 0.05, b], [-b, h + 0.05, b]); if (fino) { for (const q of [-1, 1]) voluta(O, m, [0, 0.075, a + 0.008], [q, 0], 0.1, 0.24, 5.6, 0.006, fino); tubo(O, m, [[-(a + b) / 2, h * 0.55, (a + b) / 2 + 0.002], [(a + b) / 2, h * 0.55, (a + b) / 2 + 0.002]], 0.005, 4); for (const q of [-1, 1]) voluta(O, m, [q * 0.03, h + 0.09, 0.17], [q, 0], 1.0, 0.24, 5.4, 0.008, fino); } }); }
    O.lathe(m, 0, h + 0.44, 0, [[0.012, 0], [0.03, 0.02], [0.03, 0.04], [0.01, 0.06], [0.008, 0.11], [0, 0.13]], 8); O.lathe('cera', 0, 0.05, 0, [[0.052, 0], [0.052, 0.27], [0.046, 0.285], [0.018, 0.278]], fino ? 14 : 8); O.lathe('velaE', 0, 0.325, 0, [[0.003, 0], [0.014, 0.022], [0.011, 0.05], [0.001, 0.085]], 7);
  }, s);
}
// Guardabrisas: copa de cristal en reloj de arena sobre pie torneado, con su cirio
function guardabrisa(O, x, y, z, s, fino, pie = 0.2) {
  const n = fino ? 20 : 9; O.at(x, y, z, 0, () => { O.lathe('mielS', 0, 0, 0, [[0.07, 0], [0.075, 0.02], [0.04, 0.045], [0.026, pie * 0.4], [0.045, pie * 0.55], [0.024, pie * 0.72], [0.05, pie * 0.92], [0.066, pie], [0.066, pie + 0.02], [0, pie + 0.022]], fino ? 14 : 8);
    O.lathe('cera', 0, pie + 0.02, 0, [[0.026, 0], [0.026, 0.13], [0.02, 0.14], [0, 0.136]], 10); O.lathe('velaE', 0, pie + 0.165, 0, [[0.002, 0], [0.011, 0.02], [0.008, 0.042], [0.001, 0.07]], 7);
    O.lathe('vidrioS', 0, pie + 0.02, 0, [[0.05, 0], [0.066, 0.05], [0.082, 0.13], [0.08, 0.2], [0.058, 0.29], [0.05, 0.33], [0.06, 0.39], [0.082, 0.44]], n); if (fino) tubo(O, 'cristalT', Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return [0.082 * sin(a), pie + 0.46, 0.082 * cos(a)]; }), 0.0028, 4); }, s);
}
// Cuerpo moldurado: molduras barridas por la planta
const cuerpo = (O, mat, P, y, perfil) => O.sweep(mat, linePath(P, true), y, perfil);

export const construye = {
  // Caoba oscura, cuatro faroles de forja, monte de claveles rojos y orla morada; de los brazos de la cruz bajan las sogas
  cristo(A) {
    const { O, fino } = A, D = tronos.cristo, a = D.w / 2, b = D.l / 2, m = 'caobaS', P1 = planta(a, b, { rc: 0.2, bow: 0.07 }), P2 = planta(a * 0.86, b * 0.88, { rc: 0.16, bow: 0.05 }); varas(O, D, fino, m);
    cuerpo(O, m, P1, 1.58, [[-0.14, 0, 0.5], [0.09, 0, 0.6], [0.13, 0.03], [0.13, 0.06], [0.08, 0.09, 0.8], [0.05, 0.13], [0.02, 0.18, 0.8], [0.0, 0.3], [0.0, 0.42], [0.03, 0.47, 0.8], [0.09, 0.51], [0.12, 0.55], [0.12, 0.59], [0.06, 0.62], [-0.02, 0.63]]); tapa(O, m, P1, 2.205); cuerpo(O, m, P2, 2.2, [[0.05, 0, 0.6], [0.05, 0.03], [0.0, 0.07, 0.8], [-0.01, 0.13], [0.03, 0.17], [0.05, 0.2], [0.02, 0.22]]); tapa(O, 'tapete', P2, 2.415);
    // Recuadros tallados en los cuatro frentes y roleos que abrazan las esquinas
    const cara = (w, fn) => { for (const [g, z, L] of [[0, b, a], [PI, b, a], [H, a, b], [-H, a, b]]) O.at(0, 0, 0, g, () => fn(L * w, z)); };
    cara(0.86, (L, z) => { const n = L > 1.2 ? 3 : 2, p = (2 * L) / n; for (let i = 0; i < n; i++) { const x = -L + (i + 0.5) * p, zz = z + 0.055; for (const [y, h] of [[1.78, 0.022], [2.0, 0.022]]) O.box(m, x, y, zz, p * 0.8, h, 0.05, { bevel: 0.008, skip: 'n', color: 1.15 }); for (const s of [-1, 1]) O.box(m, x + s * p * 0.4, 1.78, zz, 0.022, 0.242, 0.05, { bevel: 0.008, skip: 'n', color: 1.15 }); if (fino) for (const s of [-1, 1]) { voluta(O, m, [x, 1.9, zz], [s, 0], 0.5, 0.46, -5.4, 0.017, fino); voluta(O, m, [x, 1.9, zz], [s, 0], -0.5, 0.46, 5.4, 0.017, fino); } O.lathe(m, x, 1.865, zz + 0.012, [[0, 0], [0.036, 0.02], [0.036, 0.05], [0, 0.07]], 8); } });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const u = [sx * 0.71, sz * 0.71], x = sx * (a - 0.1), z = sz * (b - 0.1); voluta(O, m, [x, 2.16, z], u, -0.9, 0.95, 5.0, 0.052, fino); voluta(O, m, [x, 1.66, z], u, 0.9, 0.72, -5.0, 0.044, fino); farolon(O, sx * (a - 0.16), 2.4, sz * (b - 0.2), 0.98, fino, 0); O.lathe(m, sx * (a - 0.16), 2.2, sz * (b - 0.2), [[0.17, 0], [0.18, 0.04], [0.12, 0.08], [0.12, 0.14], [0.17, 0.2]], fino ? 16 : 8); }
    // Flor: monte de clavel rojo y orla de flor morada con verde
    loma(A, ['rojo', 'rojo', 'rojo', 'burdeos'], 0, 2.4, 0.12, a * 0.66, b * 0.7, 0.42, A.ligera ? 0.13 : 0.088); for (const s of [-1, 1]) { loma(A, ['morada', 'lirioM', 'hoja', 'morada'], 0, 2.38, s * (b - 0.36), a * 0.62, 0.2, 0.2, 0.1); loma(A, ['morada', 'hoja', 'lirioM'], s * (a - 0.25), 2.38, 0, 0.17, b * 0.62, 0.18, 0.1); loma(A, ['hoja', 'rojo', 'hoja'], s * (a - 0.4), 2.4, 0.95, 0.12, 0.24, 0.16, 0.1); }
    espinas(O, 'espino', (p) => enCruz(...enCabeza(p, CABEZA_CRISTO)), CORONA_CRISTO, 1, fino, A.rnd);
    // Cuña que sostiene el madero
    O.at(0, 0, 0, 0, () => { const p = enCruz(0, 0.95, -0.12), q = enCruz(0, 0.25, -0.12); tubo(O, m, [[-0.13, 2.4, p[2]], p], 0.045, 7); tubo(O, m, [[0.13, 2.4, p[2]], p], 0.045, 7); tubo(O, m, [[0, 2.4, q[2] - 0.05], q], 0.05, 7); });
  },
  // Madera color miel con cartelas, guardabrisas, claveles rojos al pie de la peña y bancos de flor blanca y morada
  soledad(A) {
    const { O, fino } = A, D = tronos.soledad, a = D.w / 2, b = D.l / 2, m = 'mielS', P1 = planta(a, b, { rc: 0.16, bow: 0.09 }), P2 = planta(a * 0.72, b * 0.72, { rc: 0.13, bow: 0.07 }), P3 = planta(a * 0.62, b * 0.56, { rc: 0.1, bow: 0.03 }); varas(O, D, fino, m);
    cuerpo(O, m, P1, 1.58, [[-0.12, 0, 0.5], [0.08, 0, 0.6], [0.12, 0.03], [0.12, 0.07], [0.07, 0.1, 0.8], [0.09, 0.15], [0.1, 0.22], [0.05, 0.3, 0.8], [0.07, 0.34], [0.1, 0.37], [0.1, 0.41], [0.0, 0.43]]); tapa(O, m, P1, 2.005); cuerpo(O, m, P2, 2.0, [[0.07, 0, 0.6], [0.07, 0.04], [0.01, 0.09, 0.8], [-0.04, 0.2], [-0.03, 0.36], [0.03, 0.46, 0.8], [0.07, 0.5], [0.07, 0.55], [0.02, 0.57]]); tapa(O, 'tapete', P2, 2.565); cuerpo(O, m, P3, 2.55, [[0.03, 0, 0.6], [0.0, 0.1], [0.04, 0.17], [0.0, 0.19]]); tapa(O, m, P3, 2.735);
    const q = (k, x, y, z, g, w, h = w) => A.pon2(m, k, x, y, z, g, w, h); for (const [x, z, g] of [[0, b + 0.13, 0], [0, -b - 0.13, PI], [a + 0.14, 0, H], [-a - 0.14, 0, -H]]) q('p_cartela', x, 1.7, z, g, 0.62, 0.58); for (const s of [-1, 1]) for (const z of [-1.05, 1.05]) q('p_hojas', s * (a + 0.08), 1.66, z, s * H, 0.5, 0.5); for (const s of [-1, 1]) for (const x of [-0.62, 0.62]) q('p_hojas', x, 1.66, s * (b + 0.08), s > 0 ? 0 : PI, 0.42, 0.46);
    for (const [x, z, g] of [[0, b * 0.72 + 0.06, 0], [0, -b * 0.72 - 0.06, PI], [a * 0.72 + 0.06, 0, H], [-a * 0.72 - 0.06, 0, -H]]) q('p_venera', x, 2.12, z, g, 0.42, 0.42); for (const s of [-1, 1]) for (const z of [-0.62, 0.62]) q('p_guirnalda', s * (a * 0.72 + 0.03), 2.5, z, s * H, 0.6, 0.5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const u = [sx * 0.71, sz * 0.71]; voluta(O, m, [sx * a * 0.66, 2.5, sz * b * 0.66], u, -0.2, 0.86, -5.2, 0.046, fino); voluta(O, m, [sx * a * 0.7, 2.06, sz * b * 0.69], u, 0.6, 0.7, 5.0, 0.04, fino); voluta(O, m, [sx * (a - 0.06), 1.94, sz * (b - 0.06)], u, -0.7, 0.56, 5.2, 0.036, fino);
      guardabrisa(O, sx * a * 0.66, 2.62, sz * b * 0.67, 1.15, fino, 0.24); guardabrisa(O, sx * (a - 0.1), 2.0, sz * (b - 0.14), 1.05, fino, 0.3); guardabrisa(O, sx * (a - 0.06), 2.0, sz * 0.52, 0.92, fino, 0.22); guardabrisa(O, sx * 0.42, 2.0, sz * (b - 0.06), 0.92, fino, 0.22); }
    // Flor: clavel oscuro alrededor de la peña; alhelí blanco, paniculata y statice en la grada
    for (const s of [-1, 1]) { loma(A, ['rojo', 'burdeos', 'rojo'], 0, 2.56, s * b * 0.62, a * 0.5, 0.15, 0.12, 0.074); loma(A, ['rojo', 'burdeos'], s * a * 0.64, 2.56, 0, 0.1, b * 0.52, 0.1, 0.074);
      loma(A, ['blanco', 'lirioB', 'blanco', 'morada'], s * (a - 0.17), 2.0, 0, 0.17, b * 0.74, 0.3, 0.074); loma(A, ['lirioB', 'blanco', 'morada', 'blanco'], 0, 2.0, s * (b - 0.22), a * 0.72, 0.22, 0.3, 0.074); for (const t of [-1, 1]) loma(A, ['lirioB', 'morada', 'blanco', 'nube'], s * (a - 0.36), 2.02, t * (b - 0.4), 0.22, 0.26, 0.46, 0.074); }
  },
};
// Las sogas cuelgan de los brazos de la cruz, combadas, hasta el canto del trono; doblan por fuera de la moldura y se atan a una argolla, entre dos portapasos.
// La comba se mece (tramo libre, alrededor de la recta que une sus extremos); lo que apoya en el canto va fijo.
const BORDE = { x: 1.355, y: 2.27, z: 0.93 };
export const VAIVEN = 0.165; // giro máximo de la comba a cada lado
export const extremos = (s) => [enCruz(s * CR.soga, CR.y, 0.07), [s * BORDE.x, BORDE.y, BORDE.z]];
export const libre = (s, n) => { const [p, q] = extremos(s); return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, h = 4 * t * (1 - t); return [p[0] + (q[0] - p[0]) * t + s * 0.17 * h, p[1] + (q[1] - p[1]) * t - 0.36 * h, p[2] + (q[2] - p[2]) * t + 0.04 * h]; }); };
export const caida = (s) => [[BORDE.x, BORDE.y, BORDE.z], [1.392, 2.235, BORDE.z + 0.03], [1.4, 2.15, BORDE.z + 0.035], [1.385, 2.02, BORDE.z + 0.02], [1.372, 1.93, BORDE.z]].map(([x, y, z]) => [s * x, y, z]);
export function sogaColgada(O, s, fino) { soga(O, 'sogaS', libre(s, fino ? 40 : 16), 0.036, fino ? 12 : 6); }
export function amarres(O, fino) {
  for (const s of [-1, 1]) {
    const z = BORDE.z, k = fino ? 6 : 2; soga(O, 'sogaS', curva(caida(s), k), 0.036, fino ? 12 : 6); O.lathe('sogaS', s * BORDE.x, BORDE.y - 0.036, z, [[0, 0], [0.036, 0.012], [0.036, 0.06], [0, 0.072]], fino ? 12 : 6);
    O.box('forja', s * 1.235, 1.84, z, 0.05, 0.13, 0.13, { bevel: 0.012, skip: '' }); tubo(O, 'forja', Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU; return [s * (1.325 + 0.062 * cos(a)), 1.9 + 0.062 * sin(a), z]; }), 0.012, 6); // argolla
    for (let i = 0; i < 4; i++) soga(O, 'sogaS', Array.from({ length: (fino ? 14 : 7) + 1 }, (_, j) => { const a = (j / (fino ? 14 : 7)) * TAU; return [s * (1.378 + 0.045 * cos(a)), 1.985 + i * 0.05, z + 0.012 + 0.045 * sin(a)]; }), 0.024, fino ? 8 : 5); // vueltas del nudo
    soga(O, 'sogaS', curva([[1.385, 1.93, z], [1.415, 1.82, z + 0.01], [1.4, 1.66, z - 0.01], [1.41, 1.5, z]].map(([x, y, w]) => [s * x, y, w]), k), (0.033), fino ? 10 : 6); O.lathe('sogaS', s * 1.41, 1.4, z, [[0.012, 0], [0.05, 0.02], [0.038, 0.1], [0, 0.11]], 8); // cabo suelto, rematado
  }
}
