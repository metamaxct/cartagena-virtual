// Comercio del casco: escaparates con género, toldos y banderolas en los huecos que ya tienen las fachadas.
// Los sitios salen de data/comercio.json (scripts/comercio), medidos sobre los alzados. Sin rótulos: no se inventan negocios.
import * as THREE from '../vendor/three.module.js';

const azar = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const TOLDOS = [['#7d2b2b', '#efe6d4'], ['#28503f', '#efe6d4'], ['#2c4a68', '#ece7da'], ['#b5803a', '#f1e7d0'], ['#5a4a3e', '#5a4a3e'], ['#8f8a7c', '#8f8a7c']];
const CELDA = 60, W = 256, H = 320;

// ---------- dibujos ----------
const caja = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const elipse = (g, c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
const balda = (g, y, c = '#8a6a47') => { caja(g, c, 14, y, 228, 6); caja(g, 'rgba(0,0,0,.35)', 14, y + 6, 228, 5); };
const COLORES = ['#b4473f', '#2f6a86', '#d6a347', '#4d7c57', '#e7dfcf', '#6b4c78', '#c98a5a', '#3a4453', '#cf8f9b'];
const color = (n) => COLORES[Math.floor(azar(n) * COLORES.length)];
function maniqui(g, x, y, k, tono, falda) {
  elipse(g, '#d9c7ae', x, y, 8 * k, 11 * k); caja(g, '#d9c7ae', x - 3 * k, y + 8 * k, 6 * k, 12 * k); g.fillStyle = tono; g.beginPath(); g.moveTo(x - 22 * k, y + 22 * k); g.quadraticCurveTo(x, y + 14 * k, x + 22 * k, y + 22 * k); g.lineTo(x + 13 * k, y + 68 * k);
  if (falda) { g.lineTo(x + 28 * k, y + 125 * k); g.lineTo(x - 28 * k, y + 125 * k); } else { g.lineTo(x + 17 * k, y + 92 * k); g.lineTo(x - 17 * k, y + 92 * k); } g.lineTo(x - 13 * k, y + 68 * k); g.fill();
  if (!falda) for (const s of [-1, 1]) caja(g, '#39404c', x + (s < 0 ? -15 : 2) * k, y + 90 * k, 13 * k, 70 * k); caja(g, '#4a4038', x - 2, y + 122 * k, 4, 45 * k); caja(g, 'rgba(0,0,0,.18)', x + 6 * k, y + 24 * k, 8 * k, 62 * k);
}
const GENERO = [
  (g, n) => { maniqui(g, 62, 96, 1.1, color(n), true); maniqui(g, 130, 88, 1.15, color(n + 1), false); maniqui(g, 197, 98, 1.05, color(n + 2), azar(n) < 0.5); }, // ropa
  (g, n) => { for (let f = 0; f < 4; f++) { const y = 118 + f * 46; balda(g, y); for (let i = 0; i < 5; i++) { const x = 32 + i * 44, c = color(n + f * 7 + i); g.fillStyle = c; g.beginPath(); g.moveTo(x - 14, y - 1); g.lineTo(x - 14, y - 15); g.quadraticCurveTo(x - 4, y - 14, x + 2, y - 8); g.quadraticCurveTo(x + 15, y - 7, x + 15, y - 1); g.fill(); caja(g, '#2a211c', x - 14, y - 2, 29, 2); } } }, // zapatos
  (g, n) => { for (let f = 0; f < 5; f++) { const y = 106 + f * 41; balda(g, y); for (let x = 18, i = 0; x < 236; i++) { const a = 5 + azar(n + f * 40 + i) * 7, h = 20 + azar(n + f * 40 + i + 9) * 12; caja(g, color(n + f * 31 + i), x, y - h, a, h); caja(g, 'rgba(255,255,255,.25)', x + 1, y - h + 4, a - 2, 2); x += a + 1; } } }, // libros
  (g, n) => { for (let f = 0; f < 4; f++) { const y = 120 + f * 46; balda(g, y, '#a57b48'); for (let i = 0; i < 6; i++) { const x = 32 + i * 38; elipse(g, ['#c98a42', '#b8742f', '#dba75f'][Math.floor(azar(n + f * 9 + i) * 3)], x, y - 9, 16, 9); g.strokeStyle = 'rgba(255,235,190,.6)'; g.lineWidth = 2; for (const s of [-6, 0, 6]) { g.beginPath(); g.moveTo(x + s - 2, y - 13); g.lineTo(x + s + 3, y - 7); g.stroke(); } } } }, // pan
  (g, n) => { for (let i = 0; i < 95; i++) { const f = i % 3, x = 20 + azar(n + i) * 216, y = 130 + f * 55 + azar(n + i + 200) * 28; elipse(g, ['#3f6b3c', '#567f44', '#2f5533'][i % 3], x, y + 12, 9, 12); elipse(g, ['#d9566b', '#f0c750', '#e9e2ef', '#c65a9b', '#e58a43'][Math.floor(azar(n + i + 400) * 5)], x, y, 7, 6); } for (let i = 0; i < 6; i++) { g.fillStyle = '#a5603f'; g.beginPath(); g.moveTo(22 + i * 38, 262); g.lineTo(50 + i * 38, 262); g.lineTo(46 + i * 38, 290); g.lineTo(26 + i * 38, 290); g.fill(); } }, // flores
  (g, n) => { for (let i = 0; i < 5; i++) { const x = 38 + i * 45, h = 40 + azar(n + i) * 70; caja(g, '#efe7da', x - 16, 290 - h, 32, h); caja(g, 'rgba(0,0,0,.14)', x + 6, 290 - h, 10, h); elipse(g, '#2d3440', x, 272 - h, 9, 12); g.strokeStyle = '#e8c56b'; g.lineWidth = 3; g.beginPath(); g.arc(x, 270 - h, 12, 0.3, 2.84); g.stroke(); elipse(g, '#fff4cf', x, 282 - h, 3, 3); } balda(g, 128); for (let i = 0; i < 8; i++) { g.strokeStyle = '#d9b75c'; g.lineWidth = 2.5; g.beginPath(); g.arc(32 + i * 27, 116, 8, 0, 7); g.stroke(); } }, // joyas
  (g, n) => { caja(g, '#5d402b', 14, 214, 228, 80); caja(g, '#b08a5c', 10, 206, 236, 10); balda(g, 150); for (let i = 0; i < 9; i++) { const x = 30 + i * 25; caja(g, color(n + i), x - 6, 128, 12, 22); caja(g, '#e9e2d4', x - 6, 134, 12, 7); } for (let i = 0; i < 4; i++) { elipse(g, '#f4efe4', 45 + i * 55, 198, 11, 8); caja(g, '#d8cfbe', 32 + i * 55, 204, 26, 3); } for (const x of [66, 128, 190]) { caja(g, '#2b2420', x - 1, 44, 2, 34); g.fillStyle = '#d99a4a'; g.beginPath(); g.moveTo(x - 6, 78); g.lineTo(x + 6, 78); g.lineTo(x + 16, 94); g.lineTo(x - 16, 94); g.fill(); elipse(g, '#fff1c4', x, 95, 10, 4); } }, // café
  (g, n) => { for (let f = 0; f < 4; f++) for (let i = 0; i < 4; i++) { const x = 16 + i * 57, y = 128 + f * 42; caja(g, '#a87b4b', x, y + 14, 53, 20); caja(g, '#7c5632', x, y + 23, 53, 2); const c = ['#d8622f', '#c7343a', '#dcb23a', '#6f9a3c', '#8a4a7d'][Math.floor(azar(n + f * 4 + i) * 5)]; for (let k = 0; k < 9; k++) elipse(g, c, x + 7 + (k % 5) * 10, y + 13 - (k > 4 ? 8 : 0) + azar(k + n) * 2, 6, 6); } }, // fruta
];
function escaparate(g, tipo, n) {
  const luz = g.createLinearGradient(0, 0, 0, H); luz.addColorStop(0, '#f3d9a8'); luz.addColorStop(0.3, '#cfa877'); luz.addColorStop(1, '#6b4d38'); g.fillStyle = luz; g.fillRect(0, 0, W, H);
  caja(g, 'rgba(60,35,22,.5)', 0, 288, W, 14); for (const x of [48, 128, 208]) { const r = g.createRadialGradient(x, 40, 2, x, 40, 70); r.addColorStop(0, 'rgba(255,246,214,.95)'); r.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = r; g.fillRect(0, 0, W, 130); }
  GENERO[tipo](g, n * 97 + tipo * 13);
  // reflejo de la calle en el cristal
  g.fillStyle = 'rgba(170,200,220,.13)'; g.beginPath(); g.moveTo(0, 200); g.lineTo(150, 0); g.lineTo(215, 0); g.lineTo(0, 290); g.fill(); g.beginPath(); g.moveTo(130, H); g.lineTo(W, 140); g.lineTo(W, 175); g.lineTo(165, H); g.fill();
  caja(g, '#2b2f31', 0, 0, W, 9); caja(g, '#2b2f31', 0, 50, W, 5); caja(g, '#3a332e', 0, 300, W, 20); caja(g, '#2b2f31', 0, 0, 7, H); caja(g, '#2b2f31', W - 7, 0, 7, H);
}
const PICTOS = [
  (g) => { g.beginPath(); g.moveTo(44, 36); g.lineTo(56, 30); g.quadraticCurveTo(64, 40, 72, 30); g.lineTo(84, 36); g.lineTo(98, 54); g.lineTo(86, 62); g.lineTo(82, 58); g.lineTo(82, 98); g.lineTo(46, 98); g.lineTo(46, 58); g.lineTo(42, 62); g.lineTo(30, 54); g.fill(); },
  (g) => { g.beginPath(); g.moveTo(30, 82); g.lineTo(30, 46); g.quadraticCurveTo(48, 48, 60, 64); g.quadraticCurveTo(98, 66, 98, 82); g.fill(); g.fillRect(30, 85, 68, 5); },
  (g) => { g.beginPath(); g.moveTo(62, 44); g.quadraticCurveTo(44, 32, 28, 40); g.lineTo(28, 88); g.quadraticCurveTo(46, 80, 62, 92); g.fill(); g.beginPath(); g.moveTo(66, 44); g.quadraticCurveTo(84, 32, 100, 40); g.lineTo(100, 88); g.quadraticCurveTo(82, 80, 66, 92); g.fill(); },
  (g) => { for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.12; g.save(); g.translate(64, 64); g.rotate(-0.7); g.beginPath(); g.ellipse(i * 9 - 36, -Math.sin((i / 8) * Math.PI) * 8, 6, 15 - Math.abs(i - 4) * 1.6, a, 0, 7); g.fill(); g.restore(); } },
  (g) => { for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(64 + Math.cos(i * 1.047) * 16, 50 + Math.sin(i * 1.047) * 16, 10, 10, 0, 0, 7); g.fill(); } g.fillRect(61, 60, 6, 40); g.beginPath(); g.ellipse(78, 84, 13, 6, -0.5, 0, 7); g.fill(); },
  (g) => { g.lineWidth = 8; g.beginPath(); g.arc(64, 76, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(50, 36); g.lineTo(78, 36); g.lineTo(86, 45); g.lineTo(64, 60); g.lineTo(42, 45); g.fill(); },
  (g) => { g.fillRect(36, 56, 46, 30); g.lineWidth = 6; g.beginPath(); g.arc(84, 69, 10, -1.4, 1.4); g.stroke(); g.fillRect(28, 90, 64, 5); for (const x of [48, 60, 72]) g.fillRect(x - 2, 36, 4, 13); },
  (g) => { g.beginPath(); g.arc(64, 70, 27, 0, 7); g.fill(); g.beginPath(); g.ellipse(76, 36, 13, 6, -0.5, 0, 7); g.fill(); },
];
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function textura(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// Dos versiones de cada tienda: ocho columnas por dos filas.
function atlasGenero() { const c = lienzo(W * 8, H * 2), g = c.getContext('2d'); for (let k = 0; k < 16; k++) { g.save(); g.translate((k % 8) * W, Math.floor(k / 8) * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); escaparate(g, k % 8, k); g.restore(); } return textura(c); }
function atlasPictos() {
  const c = lienzo(1024, 128), g = c.getContext('2d'); const T = ['#5d2527', '#2b4a40', '#2c4a68', '#7a5524', '#3f5a34', '#3a3340', '#4a3426', '#7a4a1e'];
  PICTOS.forEach((f, i) => { g.save(); g.translate(i * 128, 0); g.fillStyle = T[i]; g.beginPath(); g.rect(0, 0, 128, 128); g.fill(); g.strokeStyle = '#e8cf9a'; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); g.fillStyle = g.strokeStyle = '#f4e6c6'; f(g); g.restore(); }); return textura(c);
}

// ---------- geometría ----------
class Malla {
  constructor(uv) { this.p = []; this.c = []; this.i = []; this.u = uv ? [] : null; this.k = new THREE.Color(); }
  cara(puntos, color = '#ffffff', uv) { const b = this.p.length / 3; this.k.set(color); puntos.forEach((q, i) => { this.p.push(...q); this.c.push(this.k.r, this.k.g, this.k.b); if (this.u) this.u.push(...(uv?.[i] ?? [0, 0])); }); for (let i = 2; i < puntos.length; i++) this.i.push(b, b + i - 1, b + i); }
  /** Caja entre dos esquinas en ejes de fachada: s a lo ancho, y en altura, o hacia la calle */
  caja(en, [s0, y0, o0], [s1, y1, o1], color) { const v = (s, y, o) => en(s, y, o), f = (...q) => this.cara(q, color); f(v(s0, y0, o1), v(s1, y0, o1), v(s1, y1, o1), v(s0, y1, o1)); f(v(s0, y1, o0), v(s0, y1, o1), v(s1, y1, o1), v(s1, y1, o0)); f(v(s0, y0, o0), v(s1, y0, o0), v(s1, y0, o1), v(s0, y0, o1)); f(v(s0, y0, o0), v(s0, y0, o1), v(s0, y1, o1), v(s0, y1, o0)); f(v(s1, y0, o1), v(s1, y0, o0), v(s1, y1, o0), v(s1, y1, o1)); }
  mesh(material, nombre) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); if (this.u) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); g.computeVertexNormals(); const m = new THREE.Mesh(g, material); m.name = nombre; m.receiveShadow = true; return m; }
}
/** Medidas de un toldo sobre un hueco: siempre colgado del dintel y con el faldón por encima de las cabezas. */
export function toldo([, , , , ancho, dintel, , marco], suelo) {
  const y1 = dintel + 0.08, vuelo = 1, baja = Math.min(0.5, Math.max(0.12, y1 - 0.2 - (suelo + 2.2)));
  return { s: ancho / 2 + 0.08, y1, y0: y1 - baja, faldon: 0.2, o0: marco + 0.1, o1: marco + 0.1 + vuelo };
}
const izquierda = (nx, nz) => [nz, -nx]; // de izquierda a derecha, mirando la fachada desde la calle

export function crearCeldas(huecos, suelo) {
  const celdas = new Map();
  for (const [n, h] of huecos.entries()) {
    const [x, z, nx, nz, ancho, dintel, cristal, , tipo, tono, bandera] = h, k = `${Math.floor(x / CELDA)},${Math.floor(z / CELDA)}`;
    if (!celdas.has(k)) celdas.set(k, { vidrio: new Malla(true), tela: new Malla(), letra: new Malla(true), xs: [], zs: [] });
    const C = celdas.get(k), [ux, uz] = izquierda(nx, nz), en = (s, y, o) => [x + ux * s + nx * o, y, z + uz * s + nz * o], pie = suelo(x + nx * 0.5, z + nz * 0.5); C.xs.push(x); C.zs.push(z);
    if (tipo >= 0) {
      const partes = ancho > 3.1 ? 2 : 1, o = cristal + 0.035, m = ancho / 2 - 0.02;
      for (let q = 0; q < partes; q++) { const a = -m + (2 * m * q) / partes, b = -m + (2 * m * (q + 1)) / partes, f = (n + q) % 2, u0 = (tipo + 0.004) / 8, u1 = (tipo + 0.996) / 8, v0 = f ? 0.004 : 0.504, v1 = f ? 0.496 : 0.996; C.vidrio.cara([en(a, pie - 0.02, o), en(b, pie - 0.02, o), en(b, dintel - 0.02, o), en(a, dintel - 0.02, o)], '#ffffff', [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    }
    if (tono >= 0) {
      const t = toldo(h, pie), [c1, c2] = TOLDOS[tono], n2 = Math.max(4, Math.round((2 * t.s) / 0.24)), hierro = '#3a3d3f';
      C.tela.caja(en, [-t.s, t.y1 - 0.06, t.o0 - 0.09], [t.s, t.y1 + 0.07, t.o0 + 0.05], '#d9d4c8');
      for (let i = 0; i < n2; i++) { const a = -t.s + (2 * t.s * i) / n2, b = -t.s + (2 * t.s * (i + 1)) / n2, c = i % 2 ? c2 : c1; C.tela.cara([en(a, t.y0, t.o1), en(b, t.y0, t.o1), en(b, t.y1, t.o0), en(a, t.y1, t.o0)], c); const onda = t.y0 - t.faldon; C.tela.cara([en(a, onda + 0.03, t.o1), en((a + b) / 2, onda, t.o1), en(b, onda + 0.03, t.o1), en(b, t.y0, t.o1), en(a, t.y0, t.o1)], c); }
      C.tela.caja(en, [-t.s, t.y0 - 0.03, t.o1 - 0.05], [t.s, t.y0 - 0.005, t.o1 - 0.02], hierro);
      for (const s of [-t.s + 0.12, t.s - 0.15]) C.tela.cara([en(s, t.y1 - 0.1, t.o0), en(s, t.y1 - 0.13, t.o0), en(s, t.y0 - 0.03, t.o1 - 0.04), en(s, t.y0, t.o1 - 0.04)], hierro);
    }
    if (bandera > 0) {
      const y = dintel - 0.02, r = 0.25, o = 0.5 + r, lados = 18; C.tela.caja(en, [bandera - 0.012, y + r + 0.03, 0], [bandera + 0.012, y + r + 0.055, o + r], '#2b2e30');
      const P = [], U = []; for (let i = 0; i < lados; i++) { const a = (i / lados) * 2 * Math.PI; P.push(en(bandera, y + Math.sin(a) * r, o + Math.cos(a) * r)); U.push([(tipo + 0.5 + Math.cos(a) * 0.48) / 8, 0.5 + Math.sin(a) * 0.48]); } C.letra.cara(P, '#ffffff', U);
      C.tela.caja(en, [bandera - 0.006, y + r - 0.02, o - 0.01], [bandera + 0.006, y + r + 0.04, o + 0.01], '#2b2e30');
    }
  }
  return celdas;
}

export function crearComercio(scene, world, huecos) {
  // No es un Group para que el vuelo no tome los toldos por tejados donde posarse (createRoofScan).
  const grupo = new THREE.Object3D(); grupo.name = 'Comercio del casco'; scene.add(grupo);
  const genero = atlasGenero(), vidrio = new THREE.MeshLambertMaterial({ map: genero, emissiveMap: genero, emissive: '#ffe2b0', emissiveIntensity: 0.2, vertexColors: true }), tela = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), letra = new THREE.MeshLambertMaterial({ map: atlasPictos(), vertexColors: true, side: THREE.DoubleSide });
  const zonas = [];
  for (const C of crearCeldas(huecos, (x, z) => world.groundAt(x, z)).values()) {
    const z = new THREE.Group(); z.userData.centro = [C.xs.reduce((a, b) => a + b) / C.xs.length, C.zs.reduce((a, b) => a + b) / C.zs.length];
    for (const [M, m, n] of [[C.vidrio, vidrio, 'Escaparates'], [C.tela, tela, 'Toldos'], [C.letra, letra, 'Banderolas']]) if (M.p.length) { const q = M.mesh(m, n); if (M === C.tela) q.castShadow = true; z.add(q); }
    grupo.add(z); zonas.push(z);
  }
  let espera = 0;
  return { grupo, update(dt, viewer, hora) {
    if ((espera -= dt) > 0) return; espera = 0.4;
    // De día un poco de luz dentro; al anochecer, encendidos; de madrugada queda la luz de seguridad.
    const n = hora >= 23.5 || hora < 6 ? 0.22 : hora >= 18.5 || hora < 8 ? 0.8 : 0.2; vidrio.emissiveIntensity += (n - vidrio.emissiveIntensity) * 0.5;
    for (const z of zonas) z.visible = Math.hypot(z.userData.centro[0] - viewer.x, z.userData.centro[1] - viewer.z) < 260;
  } };
}
/** Pide los datos y monta el comercio cuando llegan; si faltan, la calle queda como estaba. */
export function cargaComercio(scene, world) {
  let c = null; fetch('./data/comercio.json').then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) c = crearComercio(scene, world, d.huecos); }).catch(() => {});
  return { update: (...a) => c?.update(...a), get grupo() { return c?.grupo; } };
}
