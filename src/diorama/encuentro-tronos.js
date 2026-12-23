// Los tres tronos: canastilla de caoba y metal, faldón, varas, flor, luz y la imagen. Origen en el suelo, bajo el centro; miran a +Z.
// Siguen el tipo y los colores que se ven en la retransmisión de 2026; medidas y dibujo de los adornos son aproximados.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { linePath } from './obra.js';
import { tubo, curva } from './puerto-barcos.js';
import { BORDADO, pano } from './encuentro-figuras.js';
import { trono as V } from './encuentro-datos.js';
const { sin, cos, PI, max, min, round, hypot, atan2, abs } = Math, TAU = 2 * PI, K = 1.634, tono = (h) => new T.Color(h).multiplyScalar(K);
export const PEANA = 3.36; // altura a la que pisa la imagen
const TIRA = 0.28, uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl;' + BORDADO };

export function materialesTrono(uT) {
  const tela = (hex, tinta, op = {}) => painted({ color: tono(hex), strokes: 2, tone: 0.5, bump: 1.2, rough: 0.8, sombra2: true, side: T.DoubleSide, ...uvs, fragmentColor: tinta, ...op });
  const faldon = (hex, key) => tela(hex, `{ vec2 p=vPl; float k=0., hl=.72+.5*abs(sin((p.x+p.y)*620.))*clamp(.004/max(fwidth(p.y),.0001),0.,1.); k=max(k,cenefa(vec2(p.x/.2,(p.y-.06)/.2))); k=max(k,filete(p.y-.035,.012)); k=max(k,filete(p.y-.29,.006)); vec2 g=vec2(p.x/.62,(p.y-.34)/.6); vec2 f=(fract(g)-.5)*2.; if(mod(floor(g.x),2.)>.5) f.x=-f.x; if(p.y>.36&&p.y<.94) k=max(k,roleo(f*1.15)); k=max(k,step(p.y,.03)*step(.4,fract(p.x/.018))); dora(base,k,hl); }`, { key });
  const calado = (metal, fondo, brillo, key) => { const m = painted({ color: tono(0xffffff), strokes: 1.6, tone: 0.4, rough: 0.28, metal: 0.55, env: 2, ...uvs, key, fragmentColor: `{ vec2 p=vec2(vPl.x/.22,(vPl.y-.02)/.24); float k=max(cenefa(p),max(filete(vPl.y-.012,.012),filete(vPl.y-.268,.012))); base=mix(vec3(${fondo}),vec3(${metal})*(.75+.4*pin.r),k); hueco=1.-k; }` }), antes = m.onBeforeCompile, fk = m.customProgramCacheKey(); m.customProgramCacheKey = () => fk + key; m.emissive = new T.Color(brillo); m.onBeforeCompile = (s) => { antes(s); s.fragmentShader = s.fragmentShader.replace('void main() {', 'float hueco=0.; void main() {').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=hueco;'); }; return m; };
  const ondea = { vertexBody: `vPl=uv; { float cae=clamp((.75-uv.y)*.7,0.,1.); transformed.z+=.03*cae*sin(uv.x*5.+uTe*1.1)+.02*cae*sin(uv.x*9.-uTe*.8+uv.y*3.); }`, vertexHead: 'varying vec2 vPl; uniform float uTe;', uniforms: { uTe: uT } };
  const centro = (r) => `{ float r=length((p-vec2(0.,.12))*vec2(1.,.8)); k*=step(${r},r); k=max(k,filete(r-${r},.012)); vec2 q=p-vec2(0.,.12); float cr=max(step(abs(q.x),.022)*step(abs(q.y+.02),.2),step(abs(q.y-.05),.022)*step(abs(q.x),.12)); k=max(k,cr); float an=atan(q.y,q.x); k=max(k,step(.72,abs(sin(an*12.)))*step(.17,r)*step(r,${r}-.03)*.9); vec2 g=p/.23; vec2 f=(fract(g)-.5)*2.; if(mod(floor(g.x)+floor(g.y),2.)>.5) f.x=-f.x; if(r>${r}+.02&&min(e.x,e.y)>.15) k=max(k,roleo(f*1.12)); }`;
  return {
    faldonN: faldon(0x3d1552, 'faN'), faldonD: faldon(0x1c3184, 'faD'), faldonJ: faldon(0x6e1220, 'faJ'), caladoN: calado('.80,.82,.86', '.10,.03,.16', 0x5a22b8, 'caN'), caladoD: calado('.95,.64,.22', '.08,.07,.10', 0xff9a3a, 'caD'), caladoJ: calado('.95,.64,.22', '.12,.02,.03', 0xb0281c, 'caJ'),
    panoN: tela(0x4a1a66, pano(centro('.25'), '.52', '.75'), { key: 'paN', ...ondea }), panoD: tela(0x20419c, pano(centro('.25'), '.52', '.75'), { key: 'paD', ...ondea }), florV: painted({ color: tono(0x3c6a2a), strokes: 1, tone: 0.8, rough: 0.6, side: T.DoubleSide }),
  };
}
// Planta con esquinas entrantes y frentes abombados; se recorre con el exterior a la derecha
function planta(a, b, { rc = 0.16, bow = 0.06, n = 6 } = {}) {
  const o = [], lado = (A, B, nx, nz) => { for (let i = 0; i <= n; i++) { const t = i / n, c = bow * sin(PI * t); o.push([A[0] + (B[0] - A[0]) * t + nx * c, A[1] + (B[1] - A[1]) * t + nz * c]); } }, rincon = (x, z, a0) => { for (let i = 1; i < 3; i++) { const t = a0 + (i / 3) * (PI / 2); o.push([x + rc * cos(t), z + rc * sin(t)]); } };
  lado([-a + rc, b], [a - rc, b], 0, 1); rincon(a, b, PI); lado([a, b - rc], [a, -b + rc], 1, 0); rincon(a, -b, PI / 2); lado([a - rc, -b], [-a + rc, -b], 0, -1); rincon(-a, -b, 0); lado([-a, -b + rc], [-a, b - rc], -1, 0); rincon(-a, b, -PI / 2);
  // El arco entrante va de un frente al siguiente alrededor de la esquina
  return o;
}
const tapa = (O, mat, p, y, c = 1) => p.forEach((q, i) => { const r = p[(i + 1) % p.length]; O.quad(mat, [0, y, 0], [q[0], y, q[1]], [r[0], y, r[1]], [r[0], y, r[1]], c, 0.85); });
const circulo = (r, n = 24) => Array.from({ length: n + 1 }, (_, i) => [r * sin((i / n) * TAU), r * cos((i / n) * TAU)]);
export const aroEn = (O, mat, [x, y, z], r, g, n = 24, seg = 6) => tubo(O, mat, circulo(r, n).map(([a, b]) => [x + a, y + b, z]), g, seg);
const rayos = (O, mat, [x, y, z], r0, r1, n, g, { de = 0, a = TAU, alterna = 0.72 } = {}) => { for (let i = 0; i < n; i++) { const t = de + (i / (a === TAU ? n : n - 1)) * a, R = i % 2 ? r1 * alterna : r1; tubo(O, mat, [[x + r0 * sin(t), y + r0 * cos(t), z], [x + R * sin(t), y + R * cos(t), z]], (k) => g * (1 - 0.8 * k), 4); } };

// Cuerpo común: varas, faldón, dos gradas con molduras y tira calada
function andas(A, { a = V.w / 2, b = V.l / 2, faldon, calado, madera = 'caobas', metal = 'platas', acento = metal, fino }) {
  const { O } = A, P1 = planta(a, b), P2 = planta(a * 0.7, b * 0.72, { rc: 0.14 }), P3 = planta(0.56, 0.62, { rc: 0.1, bow: 0.04 }), s1 = linePath(P1, true), s2 = linePath(P2, true), s3 = linePath(P3, true);
  for (const x of [-1.06, -0.59, -0.12, 0.12, 0.59, 1.06]) for (const s of [1, -1]) { tubo(O, metal, [[x, 1.53, s * (b - 0.3)], [x, 1.53, s * (V.vara / 2 - 0.05)]], 0.045, fino ? 9 : 6); O.at(x, 1.53, s * (V.vara / 2 - 0.05), 0, () => O.lathe(acento, 0, -0.055, 0, [[0.02, 0], [0.055, 0.03], [0.055, 0.08], [0.02, 0.11]], 8)); }
  for (const x of [-1, 1]) tubo(O, metal, [[x * (a + 0.12), 1.53, -b + 0.1], [x * (a + 0.12), 1.53, b - 0.1]], 0.045, fino ? 9 : 6);
  // Faldón de terciopelo, con vuelo
  const f = linePath(planta(a - 0.1, b - 0.12, { bow: 0.02, n: 12 }), true).map((p, i) => ({ ...p, x: p.x + p.nx * 0.018 * (i % 2 ? 1 : -1), z: p.z + p.nz * 0.018 * (i % 2 ? 1 : -1) })); O.at(0, 0.5, 0, 0, () => O.sweep(faldon, f, 0, [[0.05, 0, 0.7], [0.03, 0.5, 0.9], [0, 1.08, 0.7]]));
  O.sweep(madera, s1, 1.56, [[-0.12, 0, 0.5], [0.1, 0, 0.6], [0.13, 0.03], [0.13, 0.07], [0.09, 0.09, 0.8], [0.09, 0.12], [0.04, 0.16]]); O.at(0, 1.72, 0, 0, () => O.sweep(calado, s1, 0, [[0.035, 0], [0.035, TIRA]]));
  O.sweep(metal, s1, 2.0, [[0.035, 0, 0.7], [0.075, 0.012], [0.08, 0.035], [0.05, 0.055]]);
  O.sweep(madera, s1, 2.05, [[0.05, 0, 0.7], [0.07, 0.03], [0.02, 0.07, 0.75], [-0.03, 0.12, 0.8], [-0.05, 0.2], [-0.04, 0.28], [0.0, 0.33, 0.8], [0.06, 0.37], [0.075, 0.4], [0.05, 0.43], [-0.02, 0.45]]);
  if (fino) for (const y of [0.13, 0.17, 0.21, 0.25]) O.sweep(madera, s1, 2.05 + y, [[-0.05, 0, 0.6], [-0.028, 0.008], [-0.028, 0.02], [-0.05, 0.028, 0.6]]);
  tapa(O, madera, P1.map(([x, z]) => [x * 0.995, z * 0.995]), 2.5, 0.9);
  O.sweep(madera, s2, 2.5, [[0.05, 0, 0.6], [0.05, 0.05], [0.0, 0.09, 0.8], [-0.03, 0.2], [0.0, 0.3, 0.8], [0.05, 0.34], [0.06, 0.38], [0.02, 0.41]]); O.sweep(metal, s2, 2.61, [[0.0, 0, 0.7], [0.03, 0.01], [0.03, 0.03], [0.0, 0.04, 0.7]]); tapa(O, madera, P2, 2.91, 0.9);
  O.sweep(madera, s3, 2.91, [[0.08, 0, 0.6], [0.08, 0.05], [0.0, 0.12, 0.7], [-0.05, 0.24], [0.0, 0.36, 0.8], [0.06, 0.39], [0.06, 0.44], [0.02, 0.45]]); O.sweep(acento, s3, 3.05, [[-0.03, 0, 0.7], [0.015, 0.02], [0.015, 0.05], [-0.03, 0.07]]); tapa(O, madera, P3, PEANA, 1);
  // Costillas de metal en las esquinas entrantes y cartelas en los cuatro frentes
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (a - 0.03), z = sz * (b - 0.03); salomonica(O, acento, x, 1.74, z, 0.72, 0.05, fino); }
  const q = A.pon2, fr = [[0, b + 0.09, 0], [0, -b - 0.09, PI], [a + 0.09, 0, PI / 2], [-a - 0.09, 0, -PI / 2]]; for (const [x, z, g] of fr) q(metal, 'p_cartela', x, 2.06, z, g, 0.72, 0.62); for (const [x, z, g] of fr.slice(2)) for (const d of [-1.45, 1.45]) { q(metal, 'p_venera', x, 2.2, z + d, g, 0.36, 0.36); q(metal, 'p_guirnalda', x - 0.03 * Math.sign(x), 2.44, z + d * 0.5, g, 0.62, 0.55); }
  for (const s of [-1, 1]) for (const [x, d] of [[0.62, 1], [-0.62, 1]]) q(metal, 'p_venera', x, 2.2, s * (b + 0.04) * d, s > 0 ? 0 : PI, 0.3, 0.3); for (const [x, z, g] of [[0, b * 0.72 + 0.07, 0], [0, -b * 0.72 - 0.07, PI], [a * 0.7 + 0.07, 0, PI / 2], [-a * 0.7 - 0.07, 0, -PI / 2]]) q(acento, 'p_cartela', x, 2.55, z, g, 0.42, 0.42); for (const [x, z, g] of [[0, 0.65, 0], [0, -0.65, PI], [0.59, 0, PI / 2], [-0.59, 0, -PI / 2]]) q(acento, 'p_venera', x, 3.1, z, g, 0.3, 0.3);
}
// Columnilla torsa: dos cordones que se abrazan
function salomonica(O, mat, x, y, z, h, r, fino) { const n = fino ? 22 : 10; for (const f of [0, PI]) tubo(O, mat, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * TAU * 2.2 + f; return [x + r * 0.55 * cos(a), y + 0.05 + (h - 0.1) * t, z + r * 0.55 * sin(a)]; }), r * 0.62, fino ? 6 : 4); for (const [y0, s] of [[y, 1], [y + h - 0.06, 1]]) O.lathe(mat, x, y0, z, [[r * 1.1, 0], [r * 1.5, 0.02 * s], [r * 1.5, 0.045], [r * 1.05, 0.06]], 8); }
// Farol de plata y cristal, y tulipa de cristal con borde rizado
function farol(O, x, y, z, s = 1, fino) { const n = 6; O.lathe('platas', x, y, z, [[0.012 * s, -0.05 * s], [0.03 * s, -0.02 * s], [0.045 * s, 0], [0.052 * s, 0.015 * s]], n); O.lathe('tulipaE', x, y + 0.015 * s, z, [[0.048 * s, 0], [0.078 * s, 0.16 * s]], n); O.lathe('platas', x, y + 0.175 * s, z, [[0.088 * s, 0], [0.09 * s, 0.018 * s], [0.055 * s, 0.05 * s], [0.03 * s, 0.075 * s], [0.03 * s, 0.09 * s], [0.004 * s, 0.13 * s]], n); if (fino) for (let i = 0; i < n; i++) { const a = (i / n) * TAU; tubo(O, 'platas', [[x + 0.05 * s * sin(a), y + 0.01, z + 0.05 * s * cos(a)], [x + 0.082 * s * sin(a), y + 0.178 * s, z + 0.082 * s * cos(a)]], 0.006 * s, 3); } }
function tulipa(O, x, y, z, s = 1, metal = 'oros', fino) { const n = fino ? 10 : 6; O.lathe(metal, x, y - 0.03 * s, z, [[0.01 * s, 0], [0.035 * s, 0.012 * s], [0.03 * s, 0.035 * s]], n); O.lathe('tulipaE', x, y, z, [[0.022 * s, 0], [0.056 * s, 0.05 * s], [0.058 * s, 0.1 * s], [0.045 * s, 0.14 * s], [0.052 * s, 0.17 * s], [0.082 * s, 0.2 * s]], n); }
const brazo = (O, mat, p, r, fino) => tubo(O, mat, curva(p, fino ? 5 : 3), (k) => r * (1.1 - 0.4 * k), fino ? 6 : 4);

export const construye = {
  // Caoba, plata y rosa roja: cuatro cartelas en media luna con sus faroles
  nazareno(A) {
    const { O, fino, rnd, ramo } = A, a = V.w / 2, b = V.l / 2; andas(A, { faldon: 'faldonN', calado: 'caladoN', fino });
    // Emblema delantero: ráfaga de plata con el monograma y la corona
    { const c = [0, 2.42, b + 0.2]; rayos(O, 'platas', c, 0.16, 0.46, 32, 0.016); O.at(...c, 0, () => { O.at(0, 0, 0.0, 0, () => { aroEn(O, 'oros', [0, 0, 0.02], 0.17, 0.018); for (const [x0, y0, x1, y1] of [[-0.095, -0.07, -0.095, 0.075], [-0.04, -0.07, -0.04, 0.075], [0.015, -0.07, 0.015, 0.12], [-0.04, 0, 0.015, 0], [-0.13, -0.045, -0.095, -0.07], [0.05, 0.05, 0.1, 0.075], [0.05, 0.05, 0.055, 0.01], [0.055, 0.01, 0.1, -0.01], [0.1, -0.01, 0.1, -0.05], [0.1, -0.05, 0.05, -0.07], [-0.02, 0.08, 0.05, 0.08]]) tubo(O, 'oros', [[x0, y0, 0.03], [x1, y1, 0.03]], 0.011, 5); }); }); A.pon2('oros', 'p_corona', 0, 2.72, b + 0.02, 0, 0.4, 0.42); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const cx = sx * (a - 0.42), cz = sz * (b - 0.62);
      for (let i = 0; i < 13; i++) { const t = (i / 12 - 0.5) * PI * 1.05, R = 0.5, x = cx + sx * (R * cos(t) - 0.2) * 0.72, z = cz + sz * R * sin(t) * 1.05, h = 0.5 * cos(t) ** 0.8; for (let j = 0; j <= round(h / 0.17); j++) ramo('r', x - sx * j * 0.035, 2.6 + j * 0.165, z, 0.62 + rnd(-0.05, 0.07)); }
      for (let i = 0; i < 9; i++) { const t = (i / 8 - 0.5) * PI * 0.92, alto = 3.36 + 0.62 * cos(t) + (i % 2) * 0.17, x = cx + sx * (0.42 * cos(t) + 0.1), z = cz + sz * 0.72 * sin(t); brazo(O, 'platas', [[cx, 2.75, cz + sz * 0.2 * sin(t)], [cx + (x - cx) * 0.35, 3.0, cz + (z - cz) * 0.5], [x + sx * 0.03, alto - 0.36, z], [x, alto - 0.05, z]], 0.013, fino); farol(O, x, alto, z, 1.12, fino); } }
    // Flor baja a los costados y al pie de la peana
    for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) ramo(i % 3 === 1 ? 'c' : 'r', s * (a - 0.24), 2.56, (i - 4) * 0.29, 0.5 + 0.12 * cos((i - 4) * 0.4)); for (let i = 0; i < 6; i++) ramo('r', (i - 2.5) * 0.24, 2.57, s * (b - 0.3), 0.52); for (let i = 0; i < 5; i++) ramo(i % 2 ? 'r' : 'c', (i - 2) * 0.25, 2.98, s * 0.95, 0.46); for (let i = 0; i < 6; i++) ramo('r', s * 0.75, 2.98, (i - 2.5) * 0.28, 0.46); }
    // La cruz: madera oscura, remates de plata dorada
    const cruz = A.cruz; { const { p, f, d, x } = cruz, M = (o, u, v) => [p[0] + f[0] * u + d[0] * v, p[1] + f[1] * u + d[1] * v, p[2] + f[2] * u + d[2] * v]; for (const [q0, q1] of [[M(0, -2.2, 0), M(0, 0.74, 0)], [M(0, x, -0.62), M(0, x, 0.62)]]) { tubo(O, 'caobas', [q0, q1], 0.05, 8, 0.45); for (const q of [q0, q1]) { const e = q === q0 ? q1 : q0, L = hypot(...q.map((v, i) => v - e[i])), u = q.map((v, i) => (v - e[i]) / L), P = (k) => q.map((v, i) => v + u[i] * k); tubo(O, 'oros', [P(-0.16), P(-0.14), P(-0.04), P(0), P(0.04), P(0.09), P(0.13)], (k) => [0.053, 0.066, 0.055, 0.074, 0.058, 0.04, 0.01][round(k * 6)], 10); } }
      rayos(O, 'platas', M(0, x, 0), 0.05, 0.3, 16, 0.012); }
  },
  // Peana dorada, árboles de flor coral y tulipas blancas
  dolorosa(A) {
    const { O, fino, rnd, ramo } = A, a = V.w / 2, b = V.l / 2; andas(A, { faldon: 'faldonD', calado: 'caladoD', metal: 'oros', acento: 'platas', fino }); { const c = [0, 2.42, b + 0.2]; rayos(O, 'oros', c, 0.13, 0.4, 28, 0.015); A.pon2('platas', 'p_corona', 0, 2.62, b + 0.02, 0, 0.38, 0.4); O.at(...c, 0, () => { tubo(O, 'platas', [[-0.09, -0.08, 0.03], [-0.06, 0.09, 0.03], [0, -0.03, 0.03], [0.06, 0.09, 0.03], [0.09, -0.08, 0.03]], 0.013, 5); aroEn(O, 'platas', [0, 0, 0.02], 0.14, 0.014); }); }
    for (const sx of [-1, 1]) for (const [i, z] of [-1.75, -0.62, 0.62, 1.75].entries()) { const x = sx * (a - 0.3), H = i % 3 ? 0.78 : 1.02; brazo(O, 'oros', [[x, 2.5, z], [x + sx * 0.02, 3.0, z], [x, 2.5 + H, z]], 0.024, fino); for (let j = 0; j < 7; j++) { const t = (j / 7) * TAU; ramo(j % 3 === 2 ? 'b' : 'c', x + 0.15 * cos(t), 2.62 + 0.03 * (j % 2), z + 0.24 * sin(t), 0.58); } for (let l = 0; l < 3; l++) { const y = 2.86 + l * (H - 0.28) / 2, r = 0.17 - l * 0.035; for (let j = 0; j < 4 - l; j++) { const t = (j / (4 - l)) * TAU + l; ramo('c', x + r * cos(t), y, z + r * sin(t), 0.72 - l * 0.08 + rnd(-0.04, 0.04)); } }
      for (let j = 0; j < 6; j++) { const t = (j / 6) * TAU + 0.3, y = 2.5 + H * (0.62 + 0.3 * (j % 2)) + 0.28, X = x + 0.34 * cos(t), Z = z + 0.34 * sin(t); brazo(O, 'oros', [[x, y - 0.42, z], [x + 0.2 * cos(t), y - 0.42, z + 0.2 * sin(t)], [X, y - 0.2, Z], [X, y - 0.02, Z]], 0.01, fino); tulipa(O, X, y, Z, 1.1, 'oros', fino); } }
    for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) ramo(i % 2 ? 'c' : 'b', (i - 3) * 0.24, 2.58, s * (b - 0.28), 0.55); if (s > 0) for (let i = 0; i < 5; i++) ramo('c', (i - 2) * 0.24, 2.99, 1.12, 0.5); }
    const h = PEANA + 1.61 * A.s; aroEn(O, 'oros', [0, h, -0.2], 0.34, 0.017, 36); aroEn(O, 'oros', [0, h, -0.2], 0.27, 0.008, 36); rayos(O, 'oros', [0, h, -0.2], 0.34, 0.62, 48, 0.012, { alterna: 0.78 }); for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU; rayos(O, 'platas', [0.66 * sin(t), h + 0.66 * cos(t), -0.2], 0, 0.04, 6, 0.008, { alterna: 1 }); }
  },
  // Caoba y oro, flor roja y blanca, muchas tulipas; palma en la mano
  sanJuan(A) {
    const { O, fino, rnd, ramo } = A, a = V.w / 2, b = V.l / 2; andas(A, { faldon: 'faldonJ', calado: 'caladoJ', metal: 'oros', acento: 'platas', fino }); A.pon2('oros', 'p_escudo', 0, 2.0, b + 0.1, 0, 0.34, 0.34);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (a - 0.34), z = sz * (b - 0.5); brazo(O, 'oros', [[x, 2.5, z], [x, 2.9, z], [x, 3.5, z]], 0.034, fino); O.lathe('oros', x, 2.86, z, [[0.03, 0], [0.09, 0.05], [0.1, 0.1], [0.03, 0.16]], 10);
      for (let l = 0; l < 3; l++) for (let j = 0; j < 5; j++) { const t = (j / 5) * TAU + l * 0.62, r = 0.42 - l * 0.1, y = 3.28 + l * 0.3, X = x + r * cos(t), Z = z + r * sin(t); brazo(O, 'oros', [[x, y - 0.25, z], [x + r * 0.6 * cos(t), y - 0.34, z + r * 0.6 * sin(t)], [X, y - 0.16, Z], [X, y - 0.02, Z]], 0.012, fino); tulipa(O, X, y, Z, 1.15, 'oros', fino); }
      for (let j = 0; j < 9; j++) { const t = (j / 9) * TAU; ramo('b', x + 0.27 * cos(t), 2.62 + 0.05 * (j % 2), z + 0.33 * sin(t), 0.62 + rnd(-0.04, 0.06)); } for (let j = 0; j < 4; j++) { const t = (j / 4) * TAU; ramo('b', x + 0.13 * cos(t), 2.82, z + 0.15 * sin(t), 0.6); } }
    for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) ramo(i % 2 ? 'r' : 'b', s * (a - 0.24), 2.58, (i - 4) * 0.3, 0.56); for (let i = 0; i < 6; i++) ramo('b', (i - 2.5) * 0.24, 2.58, s * (b - 0.28), 0.54); for (let i = 0; i < 6; i++) ramo('r', s * 0.75, 2.98, (i - 2.5) * 0.28, 0.44); for (let i = 0; i < 5; i++) ramo('b', (i - 2) * 0.25, 2.98, s * 0.98, 0.46); }
    const h = PEANA + 1.62 * A.s; aroEn(O, 'platas', [0, h, -0.17], 0.2, 0.011, 28); rayos(O, 'platas', [0, h, -0.17], 0.2, 0.36, 36, 0.009);
    // Palma dorada
    const m = A.palma, tallo = curva([[m[0], m[1] - 0.35, m[2]], m, [m[0] + 0.05, m[1] + 0.9, m[2] - 0.02], [m[0] + 0.12, m[1] + 1.7, m[2] - 0.12], [m[0] + 0.34, m[1] + 2.25, m[2] - 0.4]], 8); tubo(O, 'oros', tallo, (k) => 0.02 * (1.1 - 0.85 * k), 6); const n = fino ? 46 : 20; for (let i = 0; i < n; i++) { const u = 0.36 + (0.64 * i) / n, k = u * (tallo.length - 1), q = Math.floor(k), c = [0, 1, 2].map((e) => tallo[q][e] + ((tallo[q + 1] || tallo[q])[e] - tallo[q][e]) * (k - q)), L = 0.62 * sin(PI * (0.22 + 0.74 * (u - 0.36) / 0.64)); for (const s of [-1, 1]) { const g = [s * L * 0.7, L * 0.62 - 0.12 * L, -0.06 * L], w = 0.012, P = (t, e, d) => [c[0] + g[0] * t, c[1] + g[1] * t - 0.18 * L * t * t + e, c[2] + g[2] * t + d]; for (const z of [1, -1]) O.quad('oros', ...(z * s > 0 ? [P(0, -w, 0), P(0.55, -w * 1.3, 0.004 * z), P(0.55, w * 1.3, 0.004 * z), P(0, w, 0)] : [P(0, w, 0), P(0.55, w * 1.3, 0.004 * z), P(0.55, -w * 1.3, 0.004 * z), P(0, -w, 0)]), 1.05); for (const z of [1, -1]) O.quad('oros', ...(z * s > 0 ? [P(0.55, -w * 1.3, 0.004 * z), P(1, 0, 0), P(1, 0, 0), P(0.55, w * 1.3, 0.004 * z)] : [P(0.55, w * 1.3, 0.004 * z), P(1, 0, 0), P(1, 0, 0), P(0.55, -w * 1.3, 0.004 * z)]), 1.05); } }
  },
};
// La cruz sobre el hombro izquierdo, en el sistema de la peana: p apoyo, f hacia la cabeza de la cruz, d a lo largo del travesaño
export function cruzDe(s) { const f = [0, 0.42, 0.9075], r = 1.22, abajo = [0, -0.9075, 0.42], d = [-cos(r), sin(r) * abajo[1], sin(r) * abajo[2]]; return { p: [0.19 * s, PEANA + 1.545 * s, 0.03], f, d, x: 0.34 }; }
// Potencias de Jesús: tres haces de rayos
export const potencias = (O, y, z) => { for (const g of [0, 1.35, -1.35]) for (let i = -2; i <= 2; i++) { const t = g + i * 0.13, L = 0.3 - 0.035 * abs(i); tubo(O, 'oros', [[0.1 * sin(t), y + 0.1 * cos(t), z], [L * sin(t), y + L * cos(t), z - 0.02]], (k) => 0.009 * (1 - 0.75 * k), 4); } };
void max; void min; void atan2;
