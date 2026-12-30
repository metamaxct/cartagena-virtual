// Orfebrería y paño mayor del tercio de la Piedad: hachotes, estandarte y cruz de cierre. Formas y medidas según las fotografías de la web de la agrupación;
// el trazo de roleos, hojas y esmaltes es propio. Cada pieza tiene el origen en el suelo, en el eje de su asta, y mira a +Z.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { tubo, curva } from './puerto-barcos.js';
import { voluta } from './encuentro-tronos.js';
import { bordadora } from './piedad-telas.js';
const { sin, cos, PI, max, min, abs, hypot } = Math, TAU = 2 * PI, blanco = new T.Color(1, 1, 1);
// Superficie por función: f(a, t) da el punto; la normal sale de sus vecinos
export function malla(O, mat, f, nu, nv, { doble = false, color = blanco, a0 = 0, a1 = TAU } = {}) {
  const l = O.lot(mat), e = 1e-3, F = [], G = [];
  for (let j = 0; j <= nv; j++) { const t = j / nv, r = [], s = []; for (let i = 0; i <= nu; i++) { const a = a0 + ((a1 - a0) * i) / nu, p = f(a, t), A = f(a + e, t), B = f(a - e, t), C = f(a, min(1, t + e)), D = f(a, max(0, t - e)), u = A.map((v, k) => v - B[k]), w = C.map((v, k) => v - D[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (hypot(...n) < 1e-12) n[1] = 1; r.push(O.vert(l, ...p, ...n, color, 1, i / nu, t)); if (doble) s.push(O.vert(l, ...p, -n[0], -n[1], -n[2], color, 0.7, i / nu, t)); } F.push(r); G.push(s); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { l.i.push(F[j][i], F[j][i + 1], F[j + 1][i + 1], F[j][i], F[j + 1][i + 1], F[j + 1][i]); if (doble) l.i.push(G[j][i], G[j + 1][i + 1], G[j][i + 1], G[j][i], G[j + 1][i], G[j + 1][i + 1]); }
}
const perfil = (P) => (t) => { const u = t * (P.length - 1), i = min(P.length - 2, u | 0), k = u - i, h = k * k * (3 - 2 * k); return [P[i][0] + (P[i + 1][0] - P[i][0]) * h, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; };
const perlas = (O, mat, c, r, n, g) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; O.lathe(mat, c[0] + r * sin(a), c[1] - g, c[2] + r * cos(a), [[0.0002, 0], [g, g], [0.0002, 2 * g]], 5); } };
// Asta de plata repujada: tramos con hojas en relieve entre anillos lisos
function asta(O, y0, y1, r, fino, tramos = 3) {
  O.lathe('plataT', 0, y0, 0, [[0.004, 0], [0.012, 0.012], [r * 1.35, 0.03], [r * 1.35, 0.06], [r, 0.075]], fino ? 14 : 7); const L = (y1 - y0 - 0.075) / tramos;
  for (let k = 0; k < tramos; k++) { const a0 = y0 + 0.075 + k * L; if (fino) malla(O, 'plataT', (a, t) => { const y = a0 + 0.02 + t * (L - 0.04), w = abs(sin(a * 2 + y * 34)) * abs(sin(y * 34 - a * 2)), R = r + 0.0022 * w * min(1, 12 * t, 12 * (1 - t)); return [R * sin(a), y, R * cos(a)]; }, 20, Math.round(L * 90)); else O.lathe('plataT', 0, a0 + 0.02, 0, [[r, 0], [r, L - 0.04]], 7);
    O.lathe('plataT', 0, a0 + L - 0.024, 0, [[r, 0], [r * 1.3, 0.006], [r * 1.5, 0.018], [r * 1.3, 0.032], [r, 0.044]], fino ? 14 : 7); }
}
export const LUZ_HACHOTE = 1.565; // altura de la llama
// Hachote: asta, nudo, copa ancha de plata, corola de hojas de acanto, tulipa abierta de cristal azul y vela
export function hachote(O, fino) {
  const m = 'plataT', n = fino ? 26 : 9; asta(O, 0, 1.2, 0.0145, fino, 3);
  O.lathe(m, 0, 1.2, 0, [[0.0145, 0], [0.024, 0.006], [0.03, 0.02], [0.024, 0.034], [0.015, 0.042], [0.014, 0.056], [0.02, 0.062]], n);
  const C = perfil([[0.02, 1.262], [0.05, 1.27], [0.069, 1.288], [0.074, 1.31], [0.062, 1.33], [0.043, 1.342], [0.036, 1.352]]); malla(O, m, (a, t) => { const [r, y] = C(t), g = 0.0045 * abs(cos(a * 8)) ** 0.6 * sin(PI * min(1, t * 1.6)) ** 0.8; return [(r + g) * sin(a), y, (r + g) * cos(a)]; }, fino ? 64 : 12, fino ? 14 : 5);
  if (fino) perlas(O, m, [0, 1.312, 0], 0.079, 26, 0.0042);
  // Corola: ocho hojas que se abren y doblan la punta, con otras ocho por detrás
  const H = perfil([[0.034, 1.348], [0.046, 1.362], [0.052, 1.385], [0.055, 1.41], [0.064, 1.43]]); for (const f of fino ? [0, PI / 8] : [0]) malla(O, m, (a, t) => { const k = abs(cos((a + f) * 4)), filo = 0.72 + 0.28 * k ** 0.8 + 0.04 * k * abs(sin((a + f) * 20)), [r, y] = H(t * filo), g = f ? -0.0035 : 0.003, v = 0.0022 * cos((a + f) * 32) * t; return [(r + g + v + 0.012 * t ** 4 * k) * sin(a), y - 0.007 * t ** 6 * k + (f ? 0.008 * t : 0), (r + g + v + 0.012 * t ** 4 * k) * cos(a)]; }, fino ? 72 : 16, fino ? 8 : 3, { doble: true });
  if (fino) for (const a of [0, PI]) { O.at(0, 0, 0, a, () => { O.lathe('oroT', 0, 1.372, 0.058, [[0.0002, 0], [0.0085, 0.009], [0.0085, 0.017], [0.0002, 0.026]], 10); }); }
  O.lathe('ceraP', 0, 1.36, 0, [[0.026, 0], [0.026, 0.168], [0.023, 0.176], [0.01, 0.17], [0, 0.168]], fino ? 16 : 7);
}
export const llamaHachote = (O, fino) => O.lathe('velaE', 0, LUZ_HACHOTE - 0.035, 0, [[0.002, 0], [0.0105, 0.018], [0.0085, 0.04], [0.0045, 0.062], [0.0008, 0.084]], fino ? 9 : 6);
// La tulipa: se ensancha a media altura y cierra un poco hacia la boca, lisa y abierta
export const tulipaAzul = (O, fino) => { const C = perfil([[0.034, 1.372], [0.05, 1.4], [0.0605, 1.45], [0.063, 1.5], [0.06, 1.56], [0.054, 1.62], [0.053, 1.655]]); malla(O, 'x', (a, t) => { const [r, y] = C(t); return [r * sin(a), y, r * cos(a)]; }, fino ? 28 : 12, fino ? 12 : 5, { a0: -PI, a1: PI }); };
// Cristal azul con el corazón coronado grabado al ácido; se ve la vela por dentro y se enciende con ella
export function cristalAzul(soltar) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = 'rgba(24,64,214,.40)'; g.fillRect(0, 0, 1024, 512);
  const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, 'rgba(120,170,255,.55)'); d.addColorStop(0.05, 'rgba(60,110,240,.10)'); d.addColorStop(0.8, 'rgba(10,30,150,.12)'); d.addColorStop(1, 'rgba(8,20,110,.55)'); g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
  const A = 'rgba(214,228,255,.72)', { hoja } = bordadora(g); g.lineCap = g.lineJoin = 'round';
  for (const x of [0, 512, 1024]) { const P = (u, v) => [x + u * 92, 270 + v * 92]; g.strokeStyle = g.fillStyle = A; g.lineWidth = 5; g.beginPath(); g.moveTo(...P(0, 0.85)); g.bezierCurveTo(...P(-1, 0.1), ...P(-0.75, -0.75), ...P(0, -0.3)); g.bezierCurveTo(...P(0.75, -0.75), ...P(1, 0.1), ...P(0, 0.85)); g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1; g.stroke();
    for (const s of [-1, 1]) for (const [a, b] of [[-0.75, -0.2], [-0.05, 0.12], [0.62, 0.42]]) { g.beginPath(); g.moveTo(...P(s * 1.35, a)); g.lineTo(...P(s * 0.45, b)); g.stroke(); g.beginPath(); g.moveTo(...P(s * 1.13, a - 0.12)); g.lineTo(...P(s * 1.02, a + 0.26)); g.stroke(); }
    g.beginPath(); g.moveTo(...P(-0.55, -0.85)); for (let i = -2; i <= 2; i++) { g.lineTo(...P(i * 0.3, -1.42 + 0.07 * abs(i))); if (i < 2) g.lineTo(...P(i * 0.3 + 0.15, -1.05)); } g.lineTo(...P(0.55, -0.85)); g.closePath(); g.stroke(); }
  for (const x of [256, 768]) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { hoja(x, 400 - i * 58, -PI / 2 + s * 0.75, 62 - i * 5, 11, 'rgba(205,220,255,.5)', 'rgba(235,242,255,.6)'); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.wrapS = T.RepeatWrapping;
  // v = 0 es el pie de la tulipa y el lienzo se dibujó con el pie abajo
  t.repeat.set(1, -1); t.offset.set(0, 1);
  const m = new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, roughness: 0.08, metalness: 0, envMapIntensity: 1.6, emissive: 0x2a5cff, emissiveIntensity: 0.1 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float ndv=abs(dot(normalize(normal),normalize(vViewPosition))); diffuseColor.a=clamp(diffuseColor.a+.55*pow(1.-ndv,2.2),0.,.95); float y=vMapUv.y; outgoingLight+=vec3(.20,.42,1.)*.16*exp(-pow((y-.42)*3.2,2.))+vec3(1.,.72,.38)*.05*exp(-pow((y-.40)*6.,2.)); }
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'piedad-cristal'; soltar.push(t, m); return m;
}
// Vidrio menudo del trono: tulipas blancas y vasos azules, claros por el canto y con la luz de la llama en el cuerpo
export function vidrio(tinte, luz, alfa, alto, key) {
  const m = new T.MeshStandardMaterial({ color: tinte, transparent: true, opacity: alfa, depthWrite: false, side: T.DoubleSide, roughness: 0.1, metalness: 0, envMapIntensity: 1.3 }), v3 = luz.map((v) => v.toFixed(3)).join(','); m.defines = { USE_UV: '' }; m.userData.noShadow = true;
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float ndv=abs(dot(normalize(normal),normalize(vViewPosition))); diffuseColor.a=clamp(diffuseColor.a+.6*pow(1.-ndv,2.),0.,.92); float y=vUv.y/${alto.toFixed(3)}; outgoingLight+=vec3(${v3})*(.25+exp(-pow((y-.45)*2.6,2.))); }
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'piedad-vidrio' + key; return m;
}
// ---------- estandarte: oro calado sobre malla, con dos caras ----------
export const PANO = { ancho: 1.06, alto: 1.62, y: 2.68, asta: 2.745, pie: 0.41 };
export function lienzoEstandarte(ligera, soltar) {
  const W = 1536, H = 2304, K = ligera ? 0.5 : 1, c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.scale(K, K); g.lineCap = g.lineJoin = 'round';
  const { hilo, hoja, roleo, flor, espejo, corazon, fleco, curva: tallo } = bordadora(g), O = '#b98a35', L = '#ecd08c', S = '#77501a', X = W / 2;
  // Contorno: dos puntas a los lados y un arco que sube en el centro
  const lado = curva([[70, 0], [70, 700], [64, 1500], [96, 1880], [210, 2080], [330, 2170]].map(([x, y]) => [x, y, 0]), 12).map(([x, y]) => [x, y]), arco = curva([[330, 2170], [440, 2050], [520, 1900], [640, 1800], [X, 1768]].map(([x, y]) => [x, y, 0]), 12).map(([x, y]) => [x, y]), izq = [...lado, ...arco.slice(1)], todo = [...izq, ...izq.slice(0, -1).reverse().map(([x, y]) => [W - x, y])];
  g.fillStyle = 'rgba(200,150,60,.004)'; g.fillRect(0, 0, W, H); fleco(arco.filter((p) => p[0] > 350).concat(arco.filter((p) => p[0] > 350 && p[0] < X).reverse().map(([x, y]) => [W - x, y])), 170, 62, O);
  const recorta = () => { g.beginPath(); todo.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); }; g.save(); recorta(); g.clip();
  g.fillStyle = 'rgba(84,62,28,.88)'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(214,170,88,.34)'; g.lineWidth = 1.6; for (let i = -H; i < W; i += 13) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.moveTo(i + H, 0); g.lineTo(i, H); g.stroke(); }
  // Hojarasca grande que nace al pie y sube por los lados; hojas y flores rellenan los claros
  const rama = (x, y, a, l, v, w) => { const p = tallo(x, y, a, l, v, 40); for (let i = 1; i < 38; i += 2) { const b = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]), t = i / 40, k = w * (1.25 - 0.55 * t); for (const s of [-1, 1]) { hoja(p[i][0], p[i][1], b + s * (0.75 + 0.15 * sin(i)), k * (s * v > 0 ? 3.6 : 5.6), k * 1.55, O, L); if (s * v < 0) hoja(p[i][0], p[i][1], b + s * 1.25, k * 3.6, k * 1.1, S, O); } } roleo(x, y, a, l, v, w, O, L); }, hj = (x, y, a, l, w) => hoja(x, y, a, l, w, O, L), mas = [[350, 1960, -1.0, 760, -5.2, 13], [250, 1690, -1.75, 700, 5.4, 13], [430, 1560, -0.5, 620, 5.3, 12], [170, 1180, -1.15, 700, 5.5, 13], [560, 1290, -2.6, 560, -5.3, 11], [200, 700, -1.3, 700, 5.4, 13], [600, 470, 2.75, 640, 5.3, 12], [690, 120, 2.9, 660, -5.4, 13], [160, 210, 0.7, 480, 5.4, 11], [560, 1700, -1.2, 460, -5.3, 10]];
  // Fondo tupido de hojas menudas, en oro viejo
  for (let y = 60, f = 0; y < H; y += 40, f++) for (let x = 40 + (f % 2) * 24; x < W; x += 48) { const a = 2.4 * f + x * 0.031; hoja(x, y, a, 46, 11, f % 3 ? S : '#9a6f2b', O); }
  espejo(X, () => { for (const [x, y, r] of [[330, 940, 62], [300, 1420, 58], [470, 330, 54], [560, 820, 46], [250, 1900, 46], [610, 1500, 44]]) for (let i = 0; i < 12; i++) hj(x + cos(i * 2.4) * r * 1.3, y + sin(i * 2.4) * r * 1.6, i * 2.4, 74, 15); mas.forEach((m) => rama(...m)); for (const [x, y, r] of [[330, 940, 30], [300, 1420, 30], [470, 330, 28], [560, 820, 24], [250, 1900, 24], [610, 1500, 24], [140, 460, 20], [130, 960, 20], [128, 1580, 20]]) flor(x, y, r, 8, O, L); });
  // Cruz de terciopelo oscuro con filo doble de oro
  const cruz = (e) => { const a = 78 + e, y0 = 300 - e, y1 = 1620 + e, m = 900, B = 400 + e, p = [[X - a, y0], [X + a, y0], [X + a, m - a], [X + B, m - a], [X + B, m + a], [X + a, m + a], [X + a, y1], [X - a, y1], [X - a, m + a], [X - B, m + a], [X - B, m - a], [X - a, m - a]]; return [...p, p[0]]; };
  g.fillStyle = '#0b0d1c'; g.beginPath(); cruz(0).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.fill(); hilo(cruz(4), () => 16, O, L); hilo(cruz(-22), () => 5, O, L);
  for (let y = 380; y < 1580; y += 82) if (abs(y - 900) > 265) { flor(X, y, 13, 6, O, L); for (const s of [-1, 1]) hj(X + s * 6, y + 40, s > 0 ? 0.5 : PI - 0.5, 34, 8); } for (const s of [-1, 1]) for (const d of [240, 300, 360]) flor(X + s * d, 900, 12, 6, O, L);
  for (const [x, y] of [[X, 268], [X - 430, 900], [X + 430, 900], [X, 1652]]) flor(x, y, 36, 8, O, L);
  // Medallón: corazón con puñales sobre raso de plata, entre dos cercos de perlas
  const mx = X, my = 900, ra = 172, rb = 226, oval = (k) => Array.from({ length: 81 }, (_, i) => [mx + (ra + k) * sin((i / 80) * TAU), my + (rb + k) * cos((i / 80) * TAU)]); g.fillStyle = '#c3c6cc'; g.beginPath(); g.ellipse(mx, my, ra + 26, rb + 26, 0, 0, TAU); g.fill(); hilo(oval(34), () => 13, O, L); hilo(oval(0), () => 7, O, L); for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; g.fillStyle = S; g.beginPath(); g.arc(mx + (ra + 17) * sin(a), my + (rb + 17) * cos(a) + 2, 10, 0, TAU); g.fill(); g.fillStyle = L; g.beginPath(); g.arc(mx + (ra + 17) * sin(a), my + (rb + 17) * cos(a), 7.5, 0, TAU); g.fill(); } corazon(mx, my + 34, 142); g.restore();
  // Galón del borde, con hojas menudas por dentro
  hilo(todo, () => 17, O, L); const den = todo.map(([x, y]) => [x + (X - x) * 0.045, y * 0.985 + 12]); hilo(den, () => 5, O, L); for (let i = 3; i < todo.length - 2; i += 2) { const [x, y] = todo[i]; hoja(x + (X - x) * 0.022, y * 0.992 + 6, i * 0.9, 30, 8, L, '#fff'); } g.fillStyle = O; g.fillRect(60, 0, W - 120, 34); hilo([[60, 40], [W - 60, 40]], () => 7, O, L);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 16; soltar.push(t);
  const m = painted({ color: 0xffffff, strokes: 2, tone: 0.1, bump: 0.3, rough: 0.8, metal: 0, env: 1.3, side: T.DoubleSide, sombra2: true, key: 'estandartePiedad', uniforms: { uMapa: { value: t } }, vertexHead: 'attribute vec2 aUv; varying vec2 vMapa;', vertexBody: 'vMapa=aUv;', fragmentHead: 'varying vec2 vMapa; uniform sampler2D uMapa;',
    fragmentColor: `{ vec4 t=texture2D(uMapa,vMapa); if(t.a<.05) discard; diffuseColor.a=t.a; vec3 c=t.rgb, s=pow(c,vec3(1./2.2)); float M=max(s.r,max(s.g,s.b)), N=min(s.r,min(s.g,s.b)), sat=(M-N)/max(M,.01), oro=smoothstep(.22,.40,sat)*smoothstep(.34,.50,M)*step(s.b,s.g), plata=(1.-smoothstep(.10,.20,sat))*smoothstep(.40,.60,M), hi=max(oro,plata)*smoothstep(.5,.9,t.a), h=texture2D(uTrama,vMapa*vec2(80.,120.)).r;
      base=mix(c*vec3(.85,.78,.9),c*vec3(1.35,1.12,.85),hi)*(.82+.30*h); gMet=.5*hi; gRug=mix(.92,.40+.16*h,hi); gAlt+=.0030*hi*dot(c,vec3(.4)); antes=base; }` });
  m.transparent = true; soltar.push(m); return m; // escribe profundidad: si no, el desenfoque toma la de quien está detrás
}
// Paño que cuelga en pliegues muy leves; las puntas pesan
export function panoEstandarte(fino) {
  const { ancho, alto, y } = PANO, nu = fino ? 28 : 10, nv = fino ? 30 : 10, p = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; p.push((u - 0.5) * ancho, y - v * alto, v * (0.016 * sin(u * 11 + 1.2) + 0.008 * sin(u * 23 + v * 3)) + 0.012 * sin(v * 3)); uv.push(u, v); if (i < nu && j < nv) { const a = j * (nu + 1) + i; idx.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aUv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Borla: cabeza trenzada, cuello atado y flecos sueltos
const borla = (O, x, y, z, fino, s = 1) => { O.lathe('oroT', x, y - 0.052 * s, z, [[0.006 * s, 0], [0.0105 * s, 0.006 * s], [0.0085 * s, 0.013 * s], [0.0135 * s, 0.024 * s], [0.0125 * s, 0.038 * s], [0.004 * s, 0.052 * s]], fino ? 14 : 7); const n = fino ? 22 : 8; for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n), g = [x + 0.008 * s * r * sin(a), z + 0.008 * s * r * cos(a)], h = [x + 0.0165 * s * r * sin(a), z + 0.0165 * s * r * cos(a)]; tubo(O, 'oroT', [[g[0], y - 0.05 * s, g[1]], [(g[0] + h[0]) / 2 + 0.002 * s * sin(a), y - 0.085 * s, (g[1] + h[1]) / 2 + 0.002 * s * cos(a)], [h[0], y - (0.128 + 0.006 * sin(i * 5)) * s, h[1]]], 0.0021 * s, 4); } };
export const CORDON = { x: 1.1, y: 1.045, z: -0.2 }; // manos de quien lleva la borla, vistas desde el asta
export const DELANTE = 0.05; // el paño va por delante del asta
export function astaEstandarte(O, fino) {
  const { ancho, y, asta: Y } = PANO, m = 'plataT', w = ancho / 2 + 0.03, z = DELANTE, tz = (p, g, mat = m, n = fino ? 8 : 5) => tubo(O, mat, p, g, n); asta(O, PANO.pie, Y, 0.0165, fino, 6);
  tz([[-w, Y, z], [w, Y, z]], 0.0135); for (const s of [-1, 1]) { for (const [x, r] of [[w, 0.026], [w + 0.034, 0.015]]) O.lathe(m, s * x, Y - r, z, [[0.0005, 0], [r * 0.75, r * 0.4], [r, r], [r * 0.75, r * 1.6], [0.0005, 2 * r]], fino ? 14 : 7);
    // Cresta de roleos sobre la barra
    for (const [x, a, L, v, g] of [[0.03, 0.75, 0.5, -5.2, 0.0105], [0.23, 0.85, 0.36, -5.2, 0.009], [0.41, 1.0, 0.21, -5.0, 0.007], [0.04, 0.12, 0.3, 4.8, 0.0075], [0.3, 0.12, 0.2, 4.8, 0.0065]]) voluta(O, m, [s * x, Y + 0.012, z], [s, 0], a, L, v, g, fino);
    // Cordón de oro: del extremo de la barra baja a las manos de quien va a ese lado y acaba en borla
    { const h = CORDON; tz(curva([[s * w, Y - 0.02, z], [s * (w + 0.03), Y - 0.5, z + 0.01], [s * (w + 0.09), Y - 1.15, z - 0.1], [s * (h.x - 0.27), h.y - 0.03, h.z + 0.03], [s * (h.x - 0.19), h.y, h.z], [s * h.x, h.y - 0.035, h.z + 0.015], [s * (h.x + 0.19), h.y, h.z], [s * (h.x + 0.225), h.y - 0.06, h.z + 0.01], [s * (h.x + 0.228), h.y - 0.24, h.z + 0.012]], 7), 0.0065, 'oroT', 6); borla(O, s * (h.x + 0.228), h.y - 0.24, h.z + 0.012, fino, 1.25); }
    borla(O, s * ancho * 0.285, y - PANO.alto * 0.935, z + 0.012, fino, 0.8); }
  O.lathe(m, 0, Y - 0.05, 0, [[0.0165, 0], [0.03, 0.012], [0.034, 0.05], [0.03, 0.088], [0.0165, 0.1]], fino ? 16 : 8); tz([[0, Y, 0], [0, Y, z]], 0.012);
  // Presillas azules
  for (let i = 0; i < 9; i++) { const x = -ancho * 0.44 + (ancho * 0.88 * i) / 8; O.at(x, Y, z, 0, () => { for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, b = ((k + 1) / 10) * TAU, r = 0.018, P = (q, e) => [e, r * sin(q) - (sin(q) < 0 ? 0.052 * -sin(q) : 0), r * cos(q) * (sin(q) < -0.5 ? 0.45 : 1)]; O.quad('rasoAzul', P(a, 0.021), P(a, -0.021), P(b, -0.021), P(b, 0.021)); } }); }
  // Remate: sol de oro con corona
  O.stack.push(O.stack.at(-1).clone().multiply(new T.Matrix4().makeTranslation(0, Y, 0)).multiply(new T.Matrix4().makeScale(1.7, 1.7, 1.7)).multiply(new T.Matrix4().makeTranslation(0, -Y, 0)));
  const yo = Y + 0.17; O.lathe(m, 0, Y + 0.05, 0, [[0.0165, 0], [0.026, 0.014], [0.012, 0.03], [0.012, 0.055]], 12); for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, r = i % 2 ? 0.085 : 0.115; tubo(O, 'oroT', [[0.036 * sin(a), yo + 0.036 * cos(a), 0], [r * sin(a), yo + r * cos(a), 0]], (t) => 0.0052 * (1 - 0.85 * t), 5); } O.at(0, yo, 0, 0, () => { malla(O, 'oroT', (a, t) => { const r = 0.045 * sin(PI * t); return [r * sin(a), 0.045 * cos(PI * t) * -1, 0.018 * sin(PI * t) * cos(a) * 1.6]; }, fino ? 20 : 10, fino ? 10 : 5); });
  const yc = yo + 0.115; tubo(O, 'oroT', [[0, yo + 0.03, 0], [0, yc + 0.02, 0]], 0.006, 6); O.lathe('oroT', 0, yc - 0.012, 0, [[0.006, 0], [0.03, 0.012], [0.03, 0.015], [0, 0.016]], 12); O.lathe('oroT', 0, yc, 0, [[0.03, 0], [0.036, 0.004], [0.036, 0.016], [0.031, 0.02]], fino ? 18 : 9); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; tubo(O, 'oroT', curva([[0.033 * sin(a), yc + 0.018, 0.033 * cos(a)], [0.045 * sin(a), yc + 0.045, 0.045 * cos(a)], [0.026 * sin(a), yc + 0.074, 0.026 * cos(a)], [0, yc + 0.072, 0]], 4), 0.0035, 5); } O.lathe('oroT', 0, yc + 0.07, 0, [[0.0005, 0], [0.01, 0.01], [0.0005, 0.02]], 10); tubo(O, 'oroT', [[0, yc + 0.085, 0], [0, yc + 0.125, 0]], 0.0035, 5); tubo(O, 'oroT', [[-0.013, yc + 0.108, 0], [0.013, yc + 0.108, 0]], 0.0035, 5); O.stack.pop();
}
// ---------- cruz de cierre: filigrana de plata con cerco de cuentas de oro. Se lleva baja, delante del cuerpo ----------
export const CRUZ_C = { y0: 0.13, y1: 1.44, cruce: 1.06, brazo: 0.33, medio: 0.062, z: 0.37, asa: [0.142, 0.93, 0.295] };
export function cruzCierre(O, fino) {
  const { y0, y1, cruce: c, brazo: b, medio: m, z, asa } = CRUZ_C, P = [[-m, y0], [m, y0], [m, c - m], [b, c - m], [b, c + m], [m, c + m], [m, y1], [-m, y1], [-m, c + m], [-b, c + m], [-b, c - m], [-m, c - m]], cierra = [...P, P[0]];
  for (const dz of [-0.011, 0.011]) tubo(O, 'plataT', cierra.map(([x, y]) => [x, y, z + dz]), 0.0055, fino ? 6 : 4);
  for (let i = 0; i < 12; i++) { const [p, q] = [cierra[i], cierra[i + 1]], L = hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(L / (fino ? 0.0165 : 0.034)); for (let j = 0; j < n; j++) { const t = j / n; O.lathe('oroT', p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 0.0068, z, [[0.0003, 0], [0.0068, 0.0068], [0.0003, 0.0136]], fino ? 7 : 4); } }
  // Filigrana: parejas de roleos enfrentados a lo largo de los brazos
  const par = (x, y, dir) => { for (const s of [-1, 1]) for (const e of [-1, 1]) { const n = fino ? 26 : 9, q = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * 9.5 * s * e, r = 0.024 * (1 - 0.8 * t), u = s * (0.029 + r * cos(a)), v = e * 0.021 + r * sin(a); return dir ? [x + v, y + u, z] : [x + u, y + v, z]; }); tubo(O, 'plataT', q, 0.0031, 4); } };
  for (let y = y0 + 0.05; y < y1 - 0.03; y += 0.066) if (abs(y - c) > 0.09) { par(0, y, 0); O.lathe('oroT', 0, y - 0.005, z, [[0.0003, 0], [0.007, 0.005], [0.0003, 0.01]], 6); } for (const s of [-1, 1]) for (let x = 0.12; x < b - 0.02; x += 0.066) par(s * x, c, 1);
  // Medallón y ráfaga del crucero
  for (let i = 0; i < 40; i++) { const a = ((i + 0.5) / 40) * TAU, k = abs(sin(2 * a)), r = 0.085 + 0.12 * k * (i % 2 ? 0.72 : 1); if (k > 0.25) tubo(O, 'plataT', [[0.06 * sin(a), c + 0.06 * cos(a), z - 0.004], [r * sin(a), c + r * cos(a), z - 0.004]], (t) => 0.0042 * (1 - 0.8 * t), 4); }
  malla(O, 'oroT', (a, t) => { const r = 0.066 * t; return [r * sin(a), c + r * cos(a), z + 0.02 - 0.012 * t * t + 0.0035 * abs(cos(a * 6)) ** 0.7 * sin(PI * t) + (t > 0.8 ? 0.004 * sin(PI * (t - 0.8) * 5) : 0)]; }, fino ? 48 : 16, fino ? 14 : 5, { a0: TAU, a1: 0 });
  for (const [x, y, g] of [[0, y1, 0], [b, c, -PI / 2], [-b, c, PI / 2], [0, y0, PI]]) for (const [d, r] of [[0, 0.017], [-0.024, 0.0115], [0.024, 0.0115]]) { const u = d * cos(g) - 0.02 * sin(g) * (d ? 0.35 : 1), v = d * sin(g) + 0.02 * cos(g) * (d ? 0.35 : 1); O.lathe('oroT', x + u, y + v - r, z, [[0.0005, 0], [r, r], [0.0005, 2 * r]], fino ? 12 : 6); }
  // Asas de plata por detrás, donde van las manos
  for (const s of [-1, 1]) { tubo(O, 'plataT', curva([[s * (m - 0.01), asa[1] - 0.085, z - 0.01], [s * asa[0], asa[1] - 0.08, asa[2]], [s * asa[0], asa[1], asa[2]], [s * asa[0], asa[1] + 0.08, asa[2]], [s * asa[0] * 0.98, c - m, z - 0.012]], 6), 0.0075, fino ? 8 : 5); }
}
// Ráfaga de la Virgen: aro ancho calado, con roleos y rosetas entre dos cordones, haces de rayos y doce estrellas en las puntas. Centro en el origen, mira a +Z
export function rafagaCalada(O, fino) {
  const m = 'oroT', n = fino ? 72 : 32, aro = (r, g) => tubo(O, m, Array.from({ length: n + 1 }, (_, i) => [r * sin((i / n) * TAU), r * cos((i / n) * TAU), 0]), g, fino ? 8 : 5), en = (a, r, z = 0) => [r * sin(a), r * cos(a), z], R0 = 0.148, R1 = 0.212, N = 24;
  for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU, c = en(a, 0.352), R = 0.027; tubo(O, m, [en(a, R1), en(a, 0.34)], 0.0022, 5); for (let k = 0; k < 8; k++) { const g = (k / 8) * TAU, L = k % 2 ? R * 0.62 : R; tubo(O, m, [[c[0], c[1], 0], [c[0] + L * sin(a + g), c[1] + L * cos(a + g), 0]], (t) => 0.0052 * (1 - 0.9 * t), fino ? 6 : 4); } }
  aro(R0, 0.0062); aro(R0 + 0.011, 0.0032); aro(R1, 0.0062); aro(R1 - 0.010, 0.0028);
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU, d = TAU / N;
    for (const s of [-1, 1]) { const P = []; for (let j = 0; j <= (fino ? 16 : 8); j++) { const t = j / (fino ? 16 : 8), g = t * 4.6, r = 0.026 * (1 - 0.72 * t); P.push(en(a + d / 2 + (s * (0.015 + r * sin(g) * 0.75 - 0.012)) / 0.18, 0.180 + s * 0.010 + r * cos(g) * 0.9, 0.004 * t)); } tubo(O, m, P, 0.0036, fino ? 6 : 4); }
    const c = en(a, 0.180, 0.003); if (fino) for (let k = 0; k < 6; k++) { const g = (k / 6) * TAU; malla(O, m, (u, t) => [c[0] + 0.0105 * cos(g) + 0.0062 * sin(PI * t) * sin(u), c[1] + 0.0105 * sin(g) + 0.0062 * sin(PI * t) * cos(u), c[2] - 0.004 * cos(PI * t)], 8, 5); } malla(O, m, (u, t) => [c[0] + 0.0075 * sin(PI * t) * sin(u), c[1] + 0.0075 * sin(PI * t) * cos(u), c[2] + 0.004 - 0.006 * cos(PI * t)], fino ? 10 : 6, fino ? 6 : 4);
    // El haz: siete rayos, el del centro el más largo
    for (let k = -3; k <= 3; k++) { const L = 0.098 - 0.0135 * abs(k) - (k % 2 ? 0.012 : 0), g = a + (k * d) / 7.4, w = 0.0062, u = [cos(g), -sin(g)]; malla(O, m, (q, t) => { const r = R1 + 0.002 + L * t, h = w * (1 - 0.94 * t), x = h * sin(q), o = en(g, r); return [o[0] + u[0] * x, o[1] + u[1] * x, 0.0032 * (1 - 0.8 * t) * cos(q)]; }, fino ? 6 : 4, 2); } }
}
// Corazón rojo con cerco de llamas de oro y los siete puñales: cuatro entran por un lado y tres por el otro, con las empuñaduras en arco. Origen en el corazón, mira a +Z
export function corazonPunales(O, fino) {
  const n = fino ? 36 : 16, borde = (a) => { const c = cos(a), q = abs(sin(a)); return 0.035 * (c > 0 ? 1 - 0.36 * Math.exp(-(((a > PI ? TAU - a : a) / 0.42) ** 2)) + 0.10 * q : 1 + 0.34 * (-c) ** 5); }, en = (a, r, z) => [r * sin(a), r * cos(a), z];
  malla(O, 'corazonRojo', (a, t) => { const r = borde(a) * sin((t * PI) / 2); return en(a, r, 0.006 + 0.022 * cos((t * PI) / 2)); }, n, fino ? 12 : 6);
  tubo(O, 'oroT', Array.from({ length: n + 1 }, (_, i) => en((i / n) * TAU, borde((i / n) * TAU) + 0.0012, 0.006)), 0.0024, fino ? 7 : 4);
  for (let i = 0; i < 30; i++) { const a = ((i + 0.5) / 30) * TAU, r = borde(a), L = i % 2 ? 0.013 : 0.020; tubo(O, 'oroT', [en(a, r, 0.004), en(a + 0.05, r + L * 0.55, 0.005), en(a, r + L, 0.004)], (t) => 0.0031 * (1 - 0.88 * t), fino ? 6 : 4); }
  for (const [s, l] of [[-1, [0.62, 0.21, -0.2, -0.6]], [1, [0.5, 0.02, -0.46]]]) for (const g of l) { const u = [s * cos(g), sin(g)], v = [-u[1], u[0]], p = (r, x, h = 0) => [u[0] * r + v[0] * x, u[1] * r + v[1] * x, 0.013 + 0.16 * r + h];
    malla(O, 'plataT', (q, t) => p(0.018 + 0.066 * t, 0.0036 * (0.45 + 0.55 * t) * sin(q), 0.0015 * cos(q)), 6, 2); // hoja, clavada en el corazón
    tubo(O, 'oroT', [p(0.087, -0.0165), p(0.0835, -0.009), p(0.086, 0), p(0.0835, 0.009), p(0.087, 0.0165)], 0.0033, fino ? 7 : 5); for (const e of [-1, 1]) malla(O, 'oroT', (q, t) => p(0.088 + 0.0042 * cos(PI * t), e * 0.0175 + 0.0042 * sin(PI * t) * sin(q), 0.0042 * sin(PI * t) * cos(q)), 8, 5);
    tubo(O, 'oroT', [p(0.087, 0), p(0.098, 0), p(0.109, 0)], (t) => 0.0034 + 0.0016 * sin(PI * t), fino ? 8 : 5); malla(O, 'oroT', (q, t) => p(0.113 - 0.0058 * cos(PI * t), 0.0058 * sin(PI * t) * sin(q), 0.0058 * sin(PI * t) * cos(q)), fino ? 10 : 6, fino ? 6 : 4); }
}
