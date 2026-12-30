// Paños bordados de la procesión de la Piedad: cuatro banderines, el fajín y el encaje de la cruz. Se dibujan aquí, en un lienzo, y siguen
// la descripción de la agrupación (terciopelo azul bordado en plata, lemas en latín, corazón con siete llamas y puñales). El trazo de los roleos es propio.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
const { sin, cos, PI, max, min, abs } = Math, TAU = 2 * PI, L = 2048;
// casilla: x, y, ancho y alto en el lienzo
export const CASILLAS = { sine: [0, 0, 1024, 640], labe: [1024, 0, 1024, 640], concepta: [0, 640, 1024, 640], originalis: [1024, 640, 1024, 640], cinta: [0, 1280, 1024, 290], emblema: [0, 1580, 460, 460], sudario: [1024, 1280, 1024, 768] };
const PLATA = '#d9dbe0', LUZ = '#f6f6f4', SOMBRA = '#7e828c', ORO = '#d9a443', OROL = '#f4cf7c', AZUL = '#10246a';
// Puntadas y motivos que comparten todos los paños
export function bordadora(g) {
  // Hilo: una pasada oscura, otra de color y un filo de luz
  const hilo = (p, w, col = PLATA, luz = LUZ) => { for (const [k, q, d] of [[1.5, 'rgba(6,8,22,.8)', 2], [1, col, 0], [0.34, luz, -1.2]]) { g.strokeStyle = q; for (let i = 0; i + 1 < p.length; i++) { g.lineWidth = max(1, w(i / (p.length - 1)) * k); g.beginPath(); g.moveTo(p[i][0] + d * 0.5, p[i][1] + d); g.lineTo(p[i + 1][0] + d * 0.5, p[i + 1][1] + d); g.stroke(); } } };
  const curva = (x, y, a, l, vuelta, n = 34) => { const p = [[x, y]]; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; a += (vuelta * (0.2 + 2.4 * t * t)) / n; x += (cos(a) * l) / n; y += (sin(a) * l) / n; p.push([x, y]); } return p; };
  const hoja = (x, y, a, l, w, col, luz) => { const P = (u, v) => [x + cos(a) * u * l - sin(a) * v * w, y + sin(a) * u * l + cos(a) * v * w]; g.beginPath(); g.moveTo(...P(0, 0)); g.quadraticCurveTo(...P(0.4, 1), ...P(1, 0)); g.quadraticCurveTo(...P(0.4, -1), ...P(0, 0)); g.fillStyle = col; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(6,8,22,.7)'; g.stroke(); g.beginPath(); g.moveTo(...P(0.08, 0)); g.lineTo(...P(0.8, 0)); g.strokeStyle = luz; g.stroke(); };
  const roleo = (x, y, a, l, v, w0, col = PLATA, luz = LUZ) => { const w = w0 * 1.55, p = curva(x, y, a, l, v); hilo(p, (t) => w * (1.15 - 0.7 * t), col, luz); for (const i of [3, 8, 13, 18, 23, 28]) { const [q, r] = [p[i], p[i + 1]], b = Math.atan2(r[1] - q[1], r[0] - q[0]) - Math.sign(v) * 0.9; hoja(q[0], q[1], b, w * 5.2, w * 1.6, col, luz); } flor(p.at(-1)[0], p.at(-1)[1], w * 2.3, 6, col, luz); };
  const flor = (x, y, r, n, col = PLATA, luz = LUZ) => { for (let i = 0; i < n; i++) hoja(x, y, (i / n) * TAU, r * 1.5, r * 0.55, col, luz); g.beginPath(); g.arc(x, y, r * 0.4, 0, TAU); g.fillStyle = luz; g.fill(); };
  const espejo = (cx, fn) => { fn(); g.save(); g.translate(2 * cx, 0); g.scale(-1, 1); fn(); g.restore(); };
  const fleco = (p, n, l, col = PLATA) => { for (let i = 0; i < n; i++) { const t = (i / n) * (p.length - 1), k = min(p.length - 2, t | 0), u = t - k, x = p[k][0] + (p[k + 1][0] - p[k][0]) * u, y = p[k][1] + (p[k + 1][1] - p[k][1]) * u; g.strokeStyle = i % 3 ? col : SOMBRA; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + sin(i * 2.1) * 1.5, y + l); g.stroke(); } };
  // Corazón en llamas con siete rayos, seis puñales y corona real
  const corazon = (x, y, s, rayos = 1) => {
    const P = (u, v) => [x + u * s, y + v * s]; if (rayos === 1) for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU, r = i % 2 ? 0.8 : 0.98; hilo([P(0.44 * sin(a), -0.44 * cos(a)), P(r * sin(a), -r * cos(a))], (q) => s * 0.03 * (1 - 0.8 * q), ORO, OROL); }
    for (const [q, w] of [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, 2], [1, 2]]) { const y0 = -0.28 + w * 0.26, a = [q * 0.95, y0 - 0.32 + w * 0.12], b = [q * 0.16, y0 + 0.06]; hilo([P(...a), P(...b)], () => s * 0.034, PLATA, LUZ); hilo([P(a[0] * 0.86 - 0.05, a[1] + 0.02), P(a[0] * 0.86 + 0.05, a[1] + 0.13)], () => s * 0.03, ORO, OROL); }
    g.beginPath(); g.moveTo(...P(0, 0.56)); g.bezierCurveTo(...P(-0.72, 0.06), ...P(-0.5, -0.5), ...P(0, -0.2)); g.bezierCurveTo(...P(0.5, -0.5), ...P(0.72, 0.06), ...P(0, 0.56)); g.fillStyle = '#a3161c'; g.fill(); g.strokeStyle = OROL; g.lineWidth = s * 0.03; g.stroke();
    for (let i = -3; i <= 3; i++) hoja(...P(i * 0.075, -0.2 + 0.02 * abs(i)), -PI / 2 + i * 0.16, s * (0.34 - 0.03 * abs(i)), s * 0.045, i % 2 ? ORO : '#e2682a', OROL);
    const cy = -0.72; g.fillStyle = ORO; g.beginPath(); g.moveTo(...P(-0.3, cy + 0.14)); for (let i = -2; i <= 2; i++) { g.lineTo(...P(i * 0.17, cy - 0.17 + 0.03 * abs(i))); g.lineTo(...P(i * 0.17 + 0.085, cy + 0.0)); } g.lineTo(...P(0.3, cy + 0.14)); g.closePath(); g.fill(); g.strokeStyle = OROL; g.lineWidth = s * 0.016; g.stroke(); flor(...P(0, cy - 0.24), s * 0.045, 4, ORO, OROL);
  };
  return { curva, hilo, hoja, roleo, flor, espejo, fleco, corazon };
}
// Letra gótica a pluma ancha: cada letra, sus trazos en una cuadrícula con la caja baja de cinco de alto
const LETRAS = { i: [1.5, [[0, -4.6], [0.7, -4], [0.7, -1], [1.4, -0.4]], [[0.5, -6.3], [0.9, -5.9]]], n: [3.6, [[0, -4.6], [0.7, -4], [0.7, -1], [1.2, -0.4]], [[0.7, -3.9], [2.1, -4.7], [2.8, -4], [2.8, -1], [3.5, -0.4]]], e: [2.7, [[2.4, -1], [1.4, -0.3], [0.5, -1], [0.5, -4], [1.4, -4.7], [2.3, -3.9], [2.1, -3], [0.6, -2.3]]], a: [3.1, [[0.4, -4.1], [1.2, -4.7], [2.3, -4], [2.3, -1], [3, -0.4]], [[2.3, -2.9], [0.5, -2.1], [0.5, -1], [1.2, -0.3], [2.3, -1.1]]], b: [3.1, [[0.2, -7.4], [0.7, -6.8], [0.7, -1], [1.5, -0.3], [2.7, -1], [2.7, -3.8], [1.9, -4.6], [0.7, -3.7]]], o: [3.1, [[0.5, -4], [0.5, -1], [1.4, -0.3], [2.6, -1], [2.6, -4], [1.7, -4.7], [0.5, -4]]], c: [2.6, [[2.4, -4], [1.4, -4.7], [0.5, -4], [0.5, -1], [1.4, -0.3], [2.4, -1]]], p: [3.1, [[0, -4.6], [0.6, -4], [0.6, 1.9]], [[0.6, -3.7], [1.8, -4.7], [2.7, -4], [2.7, -1], [1.8, -0.3], [0.6, -1]]], t: [2.3, [[0.8, -6], [0.8, -1], [1.5, -0.3], [2.2, -0.9]], [[0, -4.5], [2, -4.5]]], r: [2.3, [[0, -4.6], [0.6, -4], [0.6, -1], [1.2, -0.4]], [[0.6, -3.8], [1.6, -4.7], [2.2, -4.1]]], g: [3.1, [[2.6, -4.6], [2.6, 0.8], [1.5, 1.8], [0.3, 1.1]], [[2.6, -4], [1.6, -4.7], [0.5, -4], [0.5, -1.2], [1.4, -0.5], [2.6, -1.2]]], l: [1.5, [[0.2, -7.4], [0.7, -6.8], [0.7, -1], [1.4, -0.4]]], s: [2.7, [[2.3, -4.1], [1.4, -4.7], [0.5, -3.9], [0.6, -3.1], [2.2, -2.1], [2.3, -1], [1.4, -0.3], [0.3, -1]]],
  S: [4, [[3.5, -6], [2.2, -7.2], [0.6, -6], [0.7, -4.7], [3.3, -3], [3.4, -1.2], [2, -0.1], [0.2, -1.2]], [[1.9, -6.2], [1.9, -4.6]]], L: [4, [[0.4, -7.3], [1, -6.6], [1, -1], [2, -0.3], [3.8, -1]], [[2.1, -6.6], [2.1, -2]]], C: [4, [[3.6, -6.2], [2.2, -7.2], [0.6, -5.8], [0.5, -1.6], [2, -0.2], [3.7, -1.4]], [[1.9, -5.9], [1.9, -1.5]]], O: [4.2, [[0.5, -5.6], [0.5, -1.6], [2, -0.2], [3.7, -1.6], [3.7, -5.6], [2.2, -7.1], [0.5, -5.6]], [[1.8, -5.8], [1.8, -1.6]]] };
function gotica(g, texto, x, y, ancho, tope) {
  const total = [...texto].reduce((s, l) => s + LETRAS[l][0] + 0.55, -0.55), k = min(tope, ancho / total), n = [0.52, -0.42], pasa = (dx, dy, col, e) => { g.fillStyle = col; let u = x - (total * k) / 2; for (const l of texto) { for (const t of LETRAS[l].slice(1)) for (let i = 0; i + 1 < t.length; i++) { const P = (q, s) => [u + (q[0] + s * n[0] * e) * k + dx, y + (q[1] + s * n[1] * e) * k + dy]; g.beginPath(); for (const p of [P(t[i], -1), P(t[i], 1), P(t[i + 1], 1), P(t[i + 1], -1)]) g.lineTo(...p); g.closePath(); g.fill(); g.lineWidth = 0.16 * k; g.strokeStyle = col; g.stroke(); } u += (LETRAS[l][0] + 0.55) * k; } };
  pasa(4, 6, 'rgba(6,8,22,.85)', 1.12); pasa(0, 0, PLATA, 1); pasa(-1, -1.5, LUZ, 0.45);
}
export function telas() {
  const c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  const en = (k, fn) => { const [x, y, w, h] = CASILLAS[k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fn(w, h); g.restore(); };
  const { hilo, hoja, roleo, flor, espejo, fleco, corazon } = bordadora(g);
  const terciopelo = (W, H, col, forma) => { g.fillStyle = col; g.beginPath(); forma ? forma() : g.rect(0, 0, W, H); g.closePath(); g.fill(); };
  const sembrado = (W, H, paso, r, fuera) => { for (let j = 0; j * paso < H; j++) for (let i = 0; i * paso < W; i++) { const x = (i + 0.5 + (j % 2) * 0.5) * paso, y = (j + 0.5) * paso; if (!fuera(x, y)) flor(x, y, r, 4, SOMBRA, PLATA); } };
  g.clearRect(0, 0, L, L);
  // Banderines: terciopelo azul, borde de abajo en curva con fleco, roleos de plata y el lema en letra gótica
  for (const [k, t] of [['sine', 'Sine'], ['labe', 'Labe'], ['concepta', 'Concepta'], ['originalis', 'Originalis']]) en(k, (W, H) => {
    const borde = (m, f = 0) => Array.from({ length: 41 }, (_, i) => { const u = i / 40, q = abs(u * 2 - 1); return [m + 34 + (W - 2 * m - 68) * u, H - 52 - f - 190 * q ** 2.6]; }), b0 = borde(0), lados = (b, m, y) => [[m, y], ...b, [W - m, y], [m, y]];
    terciopelo(W, H, AZUL, () => { g.moveTo(10, 0); b0.forEach((p) => g.lineTo(...p)); g.lineTo(W - 10, 0); }); fleco(b0, 210, 44); hilo(lados(borde(20, 22), 34, 22), () => 9); hilo(lados(borde(44, 48), 62, 48), () => 3);
    espejo(W / 2, () => { roleo(W / 2 + 34, 100, 0.12, 390, -5.4, 7.5); roleo(W - 104, 150, 1.75, 300, 5.3, 7); roleo(W / 2 + 26, H - 150, -0.3, 400, 5.3, 7.5); roleo(W / 2 + 200, H - 178, 0.1, 250, -5.2, 6); for (const [x, y, a] of [[W / 2 + 16, H - 118, 0.5], [W / 2 + 22, 86, -0.5], [W - 92, H * 0.47, 2.2], [W - 92, H * 0.47, -2.2]]) hoja(x, y, a, 74, 15, PLATA, LUZ); }); flor(W / 2, 96, 24, 8); flor(W / 2, H - 142, 24, 8);
    gotica(g, t, W / 2, H * 0.555, W * 0.7, 24);
  });
  // Fajín del tercio, la mitad de delante: raso gris perla con óvalo y roleos de oro
  en('cinta', (W, H) => { const O2 = '#c98f2c'; terciopelo(W, H, '#b9bcc3'); for (const y of [14, H - 14]) hilo([[0, y], [W, y]], () => 7, O2, OROL); for (const y of [32, H - 32]) hilo([[0, y], [W, y]], () => 3, O2, OROL); const x = W / 2, y = H / 2; for (const s of [-1, 1]) { roleo(x + s * 120, y - 14, s > 0 ? -0.8 : PI + 0.8, 230, s * 5.2, 6.5, O2, OROL); roleo(x + s * 120, y + 14, s > 0 ? 0.8 : PI - 0.8, 230, s * -5.2, 6.5, O2, OROL); roleo(x + s * 250, y, s > 0 ? -0.35 : PI + 0.35, 220, s * 5, 5, O2, OROL); flor(x + s * 212, y, 20, 8, O2, OROL); flor(x + s * 440, y, 18, 8, O2, OROL); } g.fillStyle = '#12256e'; g.beginPath(); g.ellipse(x, y, 92, H * 0.38, 0, 0, TAU); g.fill(); hilo(Array.from({ length: 61 }, (_, i) => [x + 96 * sin((i / 60) * TAU), y + H * 0.39 * cos((i / 60) * TAU)]), () => 9, O2, OROL); corazon(x, y + 16, H * 0.27); });
  // Emblema de la capa: el corazón con sus puñales y la corona, sin fondo
  en('emblema', (W, H) => { corazon(W / 2, H * 0.6, H * 0.4, 0.5); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) hoja(W / 2 + s * (18 + i * 34), H * 0.955 - i * i * 3, s > 0 ? -0.5 : PI + 0.5, 52, 11, ORO, OROL); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t;
}
// Tela que cuelga de una barra: ancho en metros, ondas suaves hacia el pie. dobla(u, v) la puede llevar a otra forma
export function pano(casilla, ancho, fino, dobla) {
  const [cx, cy, cw, ch] = CASILLAS[casilla], alto = (ancho * ch) / cw, n = fino ? 24 : 9, p = [], uv = [], cae = [], idx = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n; p.push(...(dobla ? dobla(u, v, alto) : [(u - 0.5) * ancho, -v * alto, 0.013 * v * sin(u * 19 + 1)])); uv.push((cx + 1 + u * (cw - 2)) / L, (cy + 1 + v * (ch - 2)) / L); cae.push(u * ancho * 2, v); if (i < n && j < n) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aUv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aCae', new T.Float32BufferAttribute(cae, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Encaje blanco de la cruz: tul que transparenta, ramos tupidos y borde de ondas. Dibujo propio
export function encaje(ligera, soltar) {
  const W = 1024, H = 2048, K = ligera ? 0.5 : 1, c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.scale(K, K); g.lineCap = g.lineJoin = 'round'; let q = 5; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, B = (a) => `rgba(250,249,245,${a})`;
  const M = 34, onda = []; for (let y = 0; y < H - 60; y += 8) onda.push([W - M - 14 * abs(sin(y * 0.052)), y]); for (let x = W - M; x > M; x -= 8) onda.push([x, H - M - 22 * abs(sin(x * 0.0462))]); for (let y = H - 60; y > 0; y -= 8) onda.push([M + 14 * abs(sin(y * 0.052)), y]);
  g.fillStyle = B(0.004); g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.moveTo(M, 0); g.lineTo(W - M, 0); onda.forEach((p) => g.lineTo(...p)); g.closePath(); g.clip(); g.fillStyle = B(0.2); g.fillRect(0, 0, W, H);
  g.strokeStyle = B(0.34); g.lineWidth = 1.6; for (let i = -H; i < W; i += 14) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.moveTo(i + H, 0); g.lineTo(i, H); g.stroke(); }
  const petalo = (x, y, a, l, w, o) => { g.fillStyle = B(o); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a + 0.5) * l * 0.6 * w, y + sin(a + 0.5) * l * 0.6 * w, x + cos(a) * l, y + sin(a) * l); g.quadraticCurveTo(x + cos(a - 0.5) * l * 0.6 * w, y + sin(a - 0.5) * l * 0.6 * w, x, y); g.fill(); }, rosa = (x, y, r, n, o) => { const f = rnd() * TAU; for (let i = 0; i < n; i++) petalo(x, y, f + (i / n) * TAU, r, 1.5, o); g.fillStyle = B(0.95); g.beginPath(); g.arc(x, y, r * 0.2, 0, TAU); g.fill(); };
  const ramo = (x, y, s) => { g.strokeStyle = B(0.85); g.lineWidth = 5 * s; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + d * 60 * s, y - 20 * s, x + d * 110 * s, y + 40 * s, x + d * 80 * s, y + 95 * s); g.stroke(); for (let i = 0; i < 7; i++) { const t = (i + 1) / 7; petalo(x + d * (22 + 88 * sin(t * 2.1)) * s, y + (t * t * 100 - 14) * s, d * (0.6 - t) + (d < 0 ? PI : 0) + (i % 2 ? 0.8 : -0.8), 36 * s, 1.1, 0.8); } } rosa(x, y, 44 * s, 7, 0.86); };
  for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) { const x = ((i + 0.5 + (j % 2) * 0.5) * W) / 4.2, y = 90 + j * 205; if (j % 2 ? i < 3 : 1) ramo(x + rnd() * 16, y, 0.72); }
  for (let i = 0; i < 260; i++) rosa(rnd() * W, rnd() * H, 9 + 6 * rnd(), 5, 0.6);
  // Cenefa tupida todo alrededor, más ancha al pie
  for (let k = 0; k < 3; k++) for (let y = 30; y < H; y += 62) for (const s of [0, 1]) rosa(s ? W - 62 - k * 44 : 62 + k * 44, y + k * 24, 34 - 4 * k, 6, 0.8 - 0.14 * k); for (let k = 0; k < 5; k++) for (let x = 60; x < W - 50; x += 62) rosa(x + (k % 2) * 30, H - 74 - k * 50, 38 - 3 * k, 7, 0.88 - 0.09 * k);
  g.restore(); g.strokeStyle = B(0.95); g.lineWidth = 9; g.beginPath(); onda.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 16;
  const m = painted({ color: 0xffffff, strokes: 1, tone: 0.08, bump: 0.2, rough: 0.92, env: 0.9, side: T.DoubleSide, sombra2: true, key: 'encajePiedad', uniforms: { uMapa: { value: t } }, vertexHead: 'attribute vec2 aUv; varying vec2 vMapa;', vertexBody: 'vMapa=aUv;', fragmentHead: 'varying vec2 vMapa; uniform sampler2D uMapa;', fragmentColor: '{ vec4 t=texture2D(uMapa,vMapa); if(t.a<.03) discard; diffuseColor.a=min(1.,t.a*1.04); base=vec3(.36,.37,.385)*(.7+.4*t.a); gRug=.95; gAlt+=.002*t.a; antes=base; }' });
  m.transparent = true; soltar.push(t, m); return m;
}
// Tela con su propio lienzo, de 0 a 1
export function tejido(fino, dobla) {
  const nu = fino ? 40 : 14, nv = fino ? 26 : 9, p = [], uv = [], idx = []; for (let j = 0; j <= nu; j++) for (let i = 0; i <= nv; i++) { p.push(...dobla(j / nu, i / nv)); uv.push(i / nv, j / nu); if (i < nv && j < nu) { const a = j * (nv + 1) + i; idx.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aUv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
