// Pintura sobre cartulina: recortes superpuestos con su sombra, aguadas y grano de papel. Todo se dibuja aquí; no hay imágenes de terceros.
const TAU = Math.PI * 2;
export const azar = (n) => { let s = n | 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0, ((s ^ (s >>> 14)) >>> 0) / 4294967296)); };
export const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return c; };
let grano = null;
function granoPapel() { // fibras y motas, en gris neutro para multiplicar
  if (grano) return grano; const c = grano = lienzo(512, 512), x = c.getContext('2d'), r = azar(7), d = x.createImageData(512, 512);
  for (let i = 0; i < d.data.length; i += 4) { const v = 236 + r() * 19 - (r() < 0.02 ? 22 : 0); d.data[i] = v; d.data[i + 1] = v - 1; d.data[i + 2] = v - 4; d.data[i + 3] = 255; } x.putImageData(d, 0, 0);
  x.lineWidth = 0.7; for (let i = 0; i < 900; i++) { const a = r() * TAU, px = r() * 512, py = r() * 512, l = 4 + r() * 14; x.strokeStyle = r() < 0.5 ? 'rgba(120,100,80,.10)' : 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * 0.5 + r() * 4, py + Math.sin(a) * l * 0.5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  return c;
}
/** Pincel en unidades del libro, con y hacia arriba. r = [x0,x1,y0,y1] de la pieza. */
export class Pincel {
  constructor(r, ppu, semilla = 1) { this.r = r; this.ppu = ppu; this.c = lienzo((r[1] - r[0]) * ppu, (r[3] - r[2]) * ppu); this.x = this.c.getContext('2d'); this.az = azar(semilla * 7919 + 13); this.brillo = null; this.x.lineJoin = this.x.lineCap = 'round'; this.tr = []; this.o = [0, 0, 1, 1]; }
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
  /** Recorte de papel: s = cuánta sombra echa sobre lo de debajo */
  rec(pts, color, s = 0.012, { luz = 0, borde = true } = {}) {
    const x = this.x; x.save(); if (s) { x.shadowColor = 'rgba(12,8,14,.55)'; x.shadowBlur = this.ppu * s * 1.5; x.shadowOffsetX = this.ppu * s * 0.45; x.shadowOffsetY = this.ppu * s * 0.8; }
    this.traza(x, pts); x.fillStyle = color; x.fill(); x.restore();
    if (borde && s) { x.save(); this.traza(x, pts); x.clip(); this.traza(x, pts); x.strokeStyle = 'rgba(255,244,222,.34)'; x.lineWidth = Math.max(1, this.ppu * 0.0055); x.stroke(); x.restore(); }
    if (luz) { this.brillo ||= (() => { const c = lienzo(this.c.width, this.c.height), b = c.getContext('2d'); b.fillStyle = '#000'; b.fillRect(0, 0, c.width, c.height); return c; })(); const b = this.brillo.getContext('2d'); b.save(); b.globalAlpha = luz; this.traza(b, pts); b.fillStyle = color; b.fill(); b.restore(); }
    return this;
  }
  caja(x0, y0, w, h, color, s, o) { if (this.brillo && !o?.luz) { const b = this.brillo.getContext('2d'); b.fillStyle = '#000'; this.traza(b, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]]); b.fill(); } return this.rec([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], color, s, o); }
  arco(x0, y0, w, h, color, s, o) { const m = x0 + w / 2, q = Math.min(h, w / 2); return this.rec([['M', x0, y0], ['L', x0, y0 + h - q], ['C', x0, y0 + h - q * 0.45, m - w * 0.28, y0 + h, m, y0 + h], ['C', m + w * 0.28, y0 + h, x0 + w, y0 + h - q * 0.45, x0 + w, y0 + h - q], ['L', x0 + w, y0], ['Z']], color, s, o); }
  disco(x, y, rx, ry, color, s, o) { const p = []; for (let i = 0; i < 28; i++) p.push([x + Math.cos(i / 28 * TAU) * rx, y + Math.sin(i / 28 * TAU) * ry]); return this.rec(p, color, s, o); }
  raya(pts, color, g = 0.006) { const x = this.x; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...this.XY(p[0], p[1]))); x.strokeStyle = color; x.lineWidth = Math.max(0.8, this.L(g)); x.stroke(); return this; }
  /** Quita papel: ventanas y huecos por los que se ve lo de detrás */
  hueco(pts) { const x = this.x; x.save(); x.globalCompositeOperation = 'destination-out'; this.traza(x, pts); x.fill(); x.restore(); return this; }
  letra(t, x, y, alto, color = '#2a2119', { fuente = 'Georgia, serif', peso = '', al = 'center', ancho = 0, giro = 0 } = {}) { const c = this.x; c.save(); c.translate(...this.XY(x, y)); c.rotate(-giro - (this.rot ? Math.atan2(this.rot[1], this.rot[0]) : 0)); c.font = `${peso} ${this.L(alto)}px ${fuente}`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = color; c.fillText(t, 0, 0, ancho ? ancho * this.ppu : undefined); c.restore(); return this; }
  parrafo(t, x, y, ancho, alto, color = '#2f261d', paso = 1.34, o = {}) { const c = this.x; c.font = `${o.peso || ''} ${this.L(alto)}px Georgia, serif`; let l = ''; const L = []; for (const p of t.split(' ')) { const q = l ? l + ' ' + p : p; if (c.measureText(q).width > ancho * this.ppu && l) { L.push(l); l = p; } else l = q; } L.push(l); L.forEach((s, i) => this.letra(s, x, y - i * alto * paso, alto, color, { al: 'left', ...o })); return y - L.length * alto * paso; }
  /** Aguada: manchas suaves solo sobre lo ya pintado */
  aguada(color, n = 14, fuerza = 0.16) { const x = this.x, { width: w, height: h } = this.c; x.save(); x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < n; i++) { const px = this.az() * w, py = this.az() * h, q = (0.12 + this.az() * 0.3) * Math.max(w, h), g = x.createRadialGradient(px, py, q * 0.1, px, py, q); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = fuerza * (0.4 + this.az() * 0.6); x.fillStyle = g; x.fillRect(0, 0, w, h); } x.restore(); return this; }
  degradado(y0, c0, y1, c1) { const x = this.x, g = x.createLinearGradient(0, this.Y(y0), 0, this.Y(y1)); g.addColorStop(0, c0); g.addColorStop(1, c1); x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, this.c.width, this.c.height); x.restore(); return this; }
  /** Acaba la pieza: grano de papel y, si está recortada, un canto claro alrededor */
  acaba(canto = 0.012) {
    const x = this.x, { width: w, height: h } = this.c; x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.9; x.globalCompositeOperation = 'source-atop'; const m = lienzo(w, h), y = m.getContext('2d'); y.drawImage(this.c, 0, 0); y.globalCompositeOperation = 'multiply'; y.fillStyle = y.createPattern(granoPapel(), 'repeat'); y.fillRect(0, 0, w, h); x.drawImage(m, 0, 0); x.restore();
    if (canto) { const s = lienzo(w, h), z = s.getContext('2d'); z.drawImage(this.c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#d9cbb0'; z.fillRect(0, 0, w, h); const g = canto * this.ppu; x.save(); x.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 16; i++) x.drawImage(s, Math.cos(i / 16 * TAU) * g, Math.sin(i / 16 * TAU) * g); x.restore(); }
    return this;
  }
}
/** Hoja de libro: papel viejo, cantos tostados y alguna mancha */
export function hoja(p, claro = '#e9dfc8') {
  const [x0, x1, y0, y1] = p.r, x = p.x, { width: w, height: h } = p.c; p.caja(x0, y0, x1 - x0, y1 - y0, claro, 0); p.aguada('#c9b48a', 16, 0.2); p.aguada('#fff7e2', 8, 0.35);
  for (const [a, b, c, d] of [[0, 0, w * 0.12, 0], [w, 0, w * 0.88, 0], [0, 0, 0, h * 0.1], [0, h, 0, h * 0.9]]) { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, 'rgba(120,84,44,.26)'); g.addColorStop(1, 'rgba(120,84,44,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  return p;
}
