// Pintura sobre cartulina: recortes superpuestos con su sombra, tinta y trama de grabado, materiales teñidos y fibra de papel.
import { lamina, material } from './laminas.js';
import { papel } from './idioma.js';
const TAU = Math.PI * 2;
export const azar = (n) => { let s = n | 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0, ((s ^ (s >>> 14)) >>> 0) / 4294967296)); };
export const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return c; };
/** Los colores de madera llevan veta aunque nadie lo pida */
const madera = (c) => { if (c[0] !== '#' || c.length !== 7) return false; const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return r > g + 12 && g > b + 8 && r - b > 28 && r - b < 78 && r > 48 && r < 150 && g / r > 0.55; };
/** Pincel en unidades del libro, con y hacia arriba. r = [x0,x1,y0,y1] de la pieza. */
export class Pincel {
  constructor(r, ppu, semilla = 1) { this.r = r; this.ppu = ppu; this.c = lienzo((r[1] - r[0]) * ppu, (r[3] - r[2]) * ppu); this.x = this.c.getContext('2d'); this.az = azar(semilla * 7919 + 13); this.brillo = null; this.x.lineJoin = this.x.lineCap = 'round'; this.tr = []; this.asas = []; this.o = [0, 0, 1, 1]; }
  // sub-marco: dibuja fn como si (x,y) fuera el origen y la unidad midiera k; sx −1 lo refleja
  en(x, y, k, fn, sx = 1) { const a = this.o; this.o = [a[0] + x * a[2], a[1] + y * a[3], a[2] * k * sx, a[3] * k]; fn(this); this.o = a; }
  X(x) { return (this.o[0] + x * this.o[2] - this.r[0]) * this.ppu; } Y(y) { return (this.r[3] - this.o[1] - y * this.o[3]) * this.ppu; } L(l) { return Math.abs(l * this.o[3]) * this.ppu; }
  XY(x, y) { const a = this.X(x), b = this.Y(y), r = this.rot; return r ? [r[2] + (a - r[2]) * r[0] + (b - r[3]) * r[1], r[3] - (a - r[2]) * r[1] + (b - r[3]) * r[0]] : [a, b]; }
  /** Dibuja fn con el origen en (x,y) y girado `ang` hacia la izquierda */
  gira(x, y, ang, fn) { return this.en(x, y, 1, () => { const a = this.rot; this.rot = [Math.cos(ang), Math.sin(ang), this.X(0), this.Y(0)]; fn(this); this.rot = a; }); }
  traza(x, pts) { // [['M',x,y],['L',..],['Q',cx,cy,x,y],['C',..],['Z']] o lista de puntos [[x,y],…]
    x.beginPath(); if (typeof pts[0][0] === 'number') { pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...this.XY(p[0], p[1]))); x.closePath(); return; }
    for (const [t, ...n] of pts) { const q = []; for (let i = 0; i < n.length; i += 2) q.push(...this.XY(n[i], n[i + 1])); if (t === 'M') x.moveTo(...q); else if (t === 'L') x.lineTo(...q); else if (t === 'Q') x.quadraticCurveTo(...q); else if (t === 'C') x.bezierCurveTo(...q); else x.closePath(); }
  }
  /** Tiñe el contorno `pts` con un material: `ancho` es lo que mide su muestra en unidades del libro */
  tine(pts, nombre, { ancho = 0.8, fuerza = 1, giro = 0, modo = 'hard-light' } = {}) {
    const i = material(nombre), x = this.x; if (!i) return this; const m = x.createPattern(i, 'repeat'), k = ancho * Math.abs(this.o[3]) * this.ppu / i.width, [ox, oy] = this.XY(0, 0); m.setTransform(new DOMMatrix().translate(ox, oy).rotate(giro).scale(k));
    x.save(); if (pts) { this.traza(x, pts); x.clip(); } x.globalCompositeOperation = pts ? modo : 'source-atop'; x.globalAlpha = fuerza; x.fillStyle = m; x.fillRect(0, 0, this.c.width, this.c.height); x.restore(); return this;
  }
  /** Contorno de tinta y trama de rayas en la parte en sombra (abajo y a la derecha), como un grabado */
  graba(pts, s) {
    const x = this.x, e = this.ppu / 460, P = []; for (const q of typeof pts[0][0] === 'number' ? [pts.flat()] : pts.map(([, ...n]) => n)) for (let i = 0; i < q.length; i += 2) P.push(this.XY(q[i], q[i + 1])); const X = P.map((q) => q[0]), Y = P.map((q) => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), w = x1 - x0, h = y1 - y0; if (w < 5 * e || h < 5 * e) return;
    x.save(); this.traza(x, pts); x.clip(); if (w > 26 * e && h > 26 * e) { x.beginPath(); const p = 5.2 * e, l = Math.min(h * 0.42, 70 * e), d = Math.min(w * 0.3, 60 * e); for (let i = x0 - l; i < x1; i += p) { const q = l * (0.45 + this.az() * 0.55); x.moveTo(i, y1); x.lineTo(i + q * 0.8, y1 - q); } for (let j = y0 + 4 * e; j < y1; j += p) { const q = d * (0.35 + this.az() * 0.65); x.moveTo(x1, j); x.lineTo(x1 - q, j + q * 0.75); } x.strokeStyle = 'rgba(18,10,10,.34)'; x.lineWidth = 1.15 * e; x.stroke(); }
    this.traza(x, pts); x.strokeStyle = 'rgba(16,9,9,.8)'; x.lineWidth = Math.max(1.4, Math.min(5, s * 420)) * e; x.stroke(); x.restore();
  }
  /** Recorte de papel: s = cuánta sombra echa sobre lo de debajo; `mat` = material con que se tiñe (false: liso) */
  rec(pts, color, s = 0.012, { luz = 0, borde = true, mat, ancho, giro } = {}) {
    const x = this.x; x.save(); if (s) { x.shadowColor = 'rgba(12,8,14,.6)'; x.shadowBlur = this.ppu * s * 1.5; x.shadowOffsetX = this.ppu * s * 0.45; x.shadowOffsetY = this.ppu * s * 0.8; }
    this.traza(x, pts); x.fillStyle = color; x.fill(); x.restore(); const veta = mat === undefined && madera(color); if (mat) this.tine(pts, mat, { ancho, giro }); else if (veta) { let a = 9, b = -9, c = 9, d = -9; for (const q of typeof pts[0][0] === 'number' ? pts : pts.filter((r) => r.length > 2).map((r) => r.slice(-2))) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]); } this.tine(pts, 'tablones', { ancho: 0.9, giro: d - c > b - a ? 90 : 0, fuerza: 0.85 }); }
    if (borde && s >= 0.004) this.graba(pts, s);
    if (luz) { this.abreBrillo(); const b = this.brillo.getContext('2d'); b.save(); b.globalAlpha = luz; this.traza(b, pts); b.fillStyle = color; b.fill(); b.restore(); }
    return this;
  }
  abreBrillo() { if (this.brillo) return; const c = this.brillo = lienzo(this.c.width, this.c.height), b = c.getContext('2d'); b.fillStyle = '#000'; b.fillRect(0, 0, c.width, c.height); }
  /** Copia de una ilustración con otra tinta: `sombra` la lleva a silueta, `tinta` la oscurece (<1) o aclara (>1), `fuerza` da contraste y `tono` la tiñe. Con mezclas y no con `ctx.filter`, que Safari no tiene */
  entinta(i, a, w, h, { sombra = 0, tinta = 1, fuerza = 0, tono, negro = '#0d0a10' }) {
    const q = lienzo(w, h), z = q.getContext('2d'), d = [0, 0, q.width, q.height], pasa = (modo, alfa, f) => { if (!(alfa > 0)) return; z.globalCompositeOperation = modo; z.globalAlpha = Math.min(1, alfa); f(); }, llena = (c) => () => { z.fillStyle = c; z.fillRect(...d); }, copia = () => z.drawImage(i, ...a, ...d);
    copia(); pasa('soft-light', fuerza, copia); if (tinta > 1) pasa('lighter', tinta - 1, copia); if (tono) pasa('multiply', 1, llena(tono)); pasa('source-atop', tinta < 1 ? 1 - tinta : 0, llena('#000')); pasa('source-atop', sombra, llena(negro)); pasa('destination-in', 1, copia); return q;
  }
  /** Pega una ilustración: (x,y) es el centro de su base y `alto` lo que mide. `corta` = [u0,u1,v0,v1] para usar solo un trozo; `sombra` la oscurece hasta dejarla en silueta */
  lamina(nombre, x, y, alto, { s = 0.012, espejo = false, ancho, corta: [u0, u1, v0, v1] = [0, 1, 0, 1], sombra = 0, tinta = 1, fuerza = 0, tono, luz = 0 } = {}) {
    const i = lamina(nombre), c = this.x; if (!i) return this; const sw = i.width * (u1 - u0), sh = i.height * (v1 - v0), h = this.L(alto), w = ancho ? this.L(ancho) : h * sw / sh, [px, py] = this.XY(x, y); let q = i, a = [i.width * u0, i.height * v0, sw, sh];
    if (sombra || tinta !== 1 || fuerza || tono) { q = this.entinta(i, a, sw, sh, { sombra, tinta, fuerza, tono }); a = [0, 0, q.width, q.height]; }
    c.save(); c.translate(px, py); if (this.rot) c.rotate(-Math.atan2(this.rot[1], this.rot[0])); if (espejo !== this.o[2] * this.o[3] < 0) c.scale(-1, 1); if (s) { c.shadowColor = 'rgba(12,8,14,.6)'; c.shadowBlur = this.ppu * s * 1.5; c.shadowOffsetX = this.ppu * s * 0.45; c.shadowOffsetY = this.ppu * s * 0.8; } c.imageSmoothingQuality = 'high'; c.drawImage(q, ...a, -w / 2, -h, w, h); c.restore(); if (luz) this.abreBrillo(); if (this.brillo) { const b = this.brillo.getContext('2d'); b.save(); b.translate(px, py); if (espejo !== this.o[2] * this.o[3] < 0) b.scale(-1, 1); b.drawImage(this.entinta(q, a, a[2], a[3], { sombra: 1 - luz, negro: '#000' }), -w / 2, -h, w, h); b.restore(); } return this;
  }
  caja(x0, y0, w, h, color, s, o) { if (this.brillo && !o?.luz) { const b = this.brillo.getContext('2d'); b.fillStyle = '#000'; this.traza(b, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]]); b.fill(); } return this.rec([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], color, s, o); }
  arco(x0, y0, w, h, color, s, o) { const m = x0 + w / 2, q = Math.min(h, w / 2); return this.rec([['M', x0, y0], ['L', x0, y0 + h - q], ['C', x0, y0 + h - q * 0.45, m - w * 0.28, y0 + h, m, y0 + h], ['C', m + w * 0.28, y0 + h, x0 + w, y0 + h - q * 0.45, x0 + w, y0 + h - q], ['L', x0 + w, y0], ['Z']], color, s, o); }
  disco(x, y, rx, ry, color, s, o) { const p = []; for (let i = 0; i < 28; i++) p.push([x + Math.cos(i / 28 * TAU) * rx, y + Math.sin(i / 28 * TAU) * ry]); return this.rec(p, color, s, o); }
  raya(pts, color, g = 0.006) { const x = this.x; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...this.XY(p[0], p[1]))); x.strokeStyle = color; x.lineWidth = Math.max(0.8, this.L(g)); x.stroke(); return this; }
  /** Quita papel: ventanas y huecos por los que se ve lo de detrás */
  hueco(pts) { const x = this.x; x.save(); x.globalCompositeOperation = 'destination-out'; this.traza(x, pts); x.fill(); x.restore(); return this; }
  letra(t, x, y, alto, color = '#2a2119', { fuente = 'Georgia, serif', peso = '', al = 'center', ancho = 0, giro = 0 } = {}) { const c = this.x; c.save(); c.translate(...this.XY(x, y)); c.rotate(-giro - (this.rot ? Math.atan2(this.rot[1], this.rot[0]) : 0)); c.font = `${peso} ${this.L(alto)}px ${fuente}`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = color; const q = papel(t); if (q !== t && !ancho) ancho = c.measureText(t).width * 1.12 / this.ppu; /* lo traducido cabe donde cabía el original */ c.fillText(q, 0, 0, ancho ? ancho * this.ppu : undefined); c.restore(); return this; }
  parrafo(t, x, y, ancho, alto, color = '#2f261d', paso = 1.34, o = {}) { const c = this.x; c.font = `${o.peso || ''} ${this.L(alto)}px Georgia, serif`; let l = ''; const L = []; for (const p of papel(t).split(' ')) { const q = l ? l + ' ' + p : p; if (c.measureText(q).width > ancho * this.ppu && l) { L.push(l); l = p; } else l = q; } L.push(l); L.forEach((s, i) => this.letra(s, x, y - i * alto * paso, alto, color, { al: 'left', ...o })); return y - L.length * alto * paso; }
  /** Aguada: manchas suaves solo sobre lo ya pintado */
  aguada(color, n = 14, fuerza = 0.16) { const x = this.x, { width: w, height: h } = this.c; x.save(); x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < n; i++) { const px = this.az() * w, py = this.az() * h, q = (0.12 + this.az() * 0.3) * Math.max(w, h), g = x.createRadialGradient(px, py, q * 0.1, px, py, q); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = fuerza * (0.4 + this.az() * 0.6); x.fillStyle = g; x.fillRect(0, 0, w, h); } x.restore(); return this; }
  degradado(y0, c0, y1, c1) { const x = this.x, g = x.createLinearGradient(0, this.Y(y0), 0, this.Y(y1)); g.addColorStop(0, c0); g.addColorStop(1, c1); x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, this.c.width, this.c.height); x.restore(); return this; }
  /** Acaba la pieza: fibra de cartulina, roces y, si está recortada, el canto claro del corte */
  acaba(canto = 0.012) {
    const x = this.x, { width: w, height: h } = this.c, m = lienzo(w, h), y = m.getContext('2d'), f = material('cartulina'); y.drawImage(this.c, 0, 0);
    if (f) { const g = y.createPattern(f, 'repeat'), k = 0.8 * this.ppu / f.width; g.setTransform(new DOMMatrix().translate(this.az() * w, this.az() * h).scale(k)); y.globalCompositeOperation = 'hard-light'; y.globalAlpha = 0.5; y.fillStyle = g; y.fillRect(0, 0, w, h); y.globalAlpha = 1; }
    y.globalCompositeOperation = 'source-over'; y.lineCap = 'round'; for (let i = 0, n = Math.min(26, w * h / 26000); i < n; i++) { const a = this.az() * TAU, l = (0.02 + this.az() ** 3 * 0.2) * this.ppu, q = this.az() * w, r = this.az() * h; y.strokeStyle = this.az() < 0.7 ? 'rgba(246,232,204,.2)' : 'rgba(40,24,14,.22)'; y.lineWidth = (0.5 + this.az()) * this.ppu / 460; y.beginPath(); y.moveTo(q, r); y.quadraticCurveTo(q + Math.cos(a) * l * 0.5 + 3, r + Math.sin(a) * l * 0.5, q + Math.cos(a) * l, r + Math.sin(a) * l); y.stroke(); }
    x.save(); x.globalCompositeOperation = 'source-atop'; x.drawImage(m, 0, 0); x.restore();
    if (canto) { const s = lienzo(w, h), z = s.getContext('2d'); z.drawImage(this.c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#d9c9a8'; z.fillRect(0, 0, w, h); const g = canto * this.ppu; x.save(); x.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 16; i++) x.drawImage(s, Math.cos(i / 16 * TAU) * g, Math.sin(i / 16 * TAU) * g); x.restore(); }
    return this;
  }
}
/** Hoja de libro: papel viejo, cantos tostados y alguna mancha */
export function hoja(p, claro = '#e9dfc8') {
  const [x0, x1, y0, y1] = p.r, x = p.x, { width: w, height: h } = p.c; p.caja(x0, y0, x1 - x0, y1 - y0, claro, 0); p.aguada('#c9a86e', 16, 0.3); p.aguada('#fff7e2', 6, 0.25); p.aguada('#7a5227', 5, 0.16);
  for (let i = 0; i < 46; i++) { const q = p.az(); x.fillStyle = `rgba(112,70,30,${0.05 + p.az() * 0.16})`; x.beginPath(); x.arc(p.az() * w, p.az() * h, (0.002 + q * q * q * 0.016) * p.ppu, 0, 7); x.fill(); }
  for (const [a, b, c, d] of [[0, 0, w * 0.12, 0], [w, 0, w * 0.88, 0], [0, 0, 0, h * 0.1], [0, h, 0, h * 0.9]]) { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, 'rgba(96,58,24,.42)'); g.addColorStop(1, 'rgba(120,84,44,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  return p;
}
