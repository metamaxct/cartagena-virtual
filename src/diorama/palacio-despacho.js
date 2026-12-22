// Despacho del alcalde, en la planta noble de la punta curva (torre del reloj), con los ventanales al puerto.
// Todo el mobiliario y los adornos son interpretación propia sobre la lámina «palacio-2».
import { despacho as D, planta } from './palacio-datos.js';
import { linePath, col } from './palacio-kit.js';
import { painted } from './pintura.js';
const { sin, cos, asin, sqrt, abs, min, max, round, floor, hypot, PI } = Math, H = PI / 2, RAD = PI / 180;

// Dónde se colocan las personas: [x, y del SUELO, z, giro (0 mira a +Z), altura del asiento o 0]
export const puestosDespacho = {
  alcalde: [-25.45, D.y, -6.7, PI, 0.48], // sentado escribiendo, mesa a 0,78
  senor: [-29.9, D.y, -7.3, -1.15, 0],
  guardia: [-29.75, D.y, -8.45, -0.55, 0],
  secretaria: [-27.45, D.y, -10.68, PI - 0.35, 0],
};
// Ventanales: los huecos que abre «costados» en la punta (desarrollada a r = 4,2: ejes en u = -2,75, 0 y 2,75; ancho 1,82;
// de 6,42 a 9,72 de arranque, jambas radiales de 0,47 que llegan hasta esta pared). La carpintería también es suya.
const P4 = planta.punta, AC = (P4.a0 + P4.a1) / 2;
const VENT = { ejes: [2.75, 0, -2.75].map((u) => AC + u / P4.r), w: 1.82, y0: 6.42, arranque: 9.72, r: P4.r };
const Y = D.y, TECHO = D.techo, FRISO = 7.95, CORNISA = 10.64;

// ---------- Lienzos pintados ----------
function lienzos(T, mats, soltar) {
  const K = 1.634;
  const hace = (nombre, w, h, pinta, op = {}) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.wrapS = tex.wrapT = T.RepeatWrapping; if (op.rep) tex.repeat.set(...op.rep);
    const m = painted({ color: new T.Color(1, 1, 1).multiplyScalar(K), strokes: 1.6, tone: 0.12, bump: 0.3, rough: 0.8, env: 0.5, key: 'desp' + nombre, defines: { DESP_MAPA: nombre.length }, ...op });
    m.map = tex; if (op.brilla) { m.emissive = new T.Color(1, 1, 1); m.emissiveMap = tex; m.emissiveIntensity = op.brilla; }
    mats['desp_' + nombre] = m; soltar.push(tex);
  };
  let semilla = 11; const rnd = (a = 0, b = 1) => { semilla = (semilla * 16807) % 2147483647; return a + ((b - a) * semilla) / 2147483647; };
  // Roleo: espiral de acanto con hojas
  const roleo = (g, x, y, r, dir, a0, grueso) => {
    let px = x + r * cos(a0), py = y + r * sin(a0);
    for (let i = 1; i <= 40; i++) { const t = i / 40, a = a0 + dir * t * PI * 2.5, q = r * (1 - 0.78 * t), nx = x + q * cos(a), ny = y + q * sin(a); g.lineWidth = grueso * (1 - 0.6 * t); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); if (i % 5 === 2 && i < 34) { g.save(); g.translate(nx, ny); g.rotate(a - dir * 0.5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(q * 0.34, -dir * q * 0.3, q * 0.62, -dir * q * 0.06); g.quadraticCurveTo(q * 0.3, dir * q * 0.06, 0, 0); g.fill(); g.restore(); } px = nx; py = ny; }
  };
  hace('papel', 512, 640, (g, w, h) => {
    g.fillStyle = '#e4d3a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,248,224,.22)' : 'rgba(170,130,70,.09)'; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(8, 30)); }
    g.strokeStyle = g.fillStyle = '#b08234'; g.lineCap = 'round';
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      g.save(); g.translate(ox + w / 2, oy + h / 2);
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); roleo(g, 104, -82, 112, 1, PI * 0.75, 17); roleo(g, 92, 122, 90, -1, -PI * 0.7, 14); roleo(g, 190, 24, 40, 1, PI, 8); roleo(g, 40, -224, 46, -1, H, 8); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 190); g.bezierCurveTo(30, 110, 4, 40, 40, -15); g.stroke(); g.restore(); }
      for (let k = 0; k < 7; k++) { const a = -H + (k - 3) * 0.42; g.save(); g.translate(0, -150); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(34, -13, 70 - abs(k - 3) * 9, 0); g.quadraticCurveTo(34, 13, 0, 0); g.fill(); g.restore(); }
      g.beginPath(); g.arc(0, -146, 13, 0, 7); g.arc(0, 196, 9, 0, 7); g.fill(); g.restore();
      for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) { g.save(); g.translate(ox + x, oy + y); for (let k = 0; k < 8; k++) { g.rotate(PI / 4); g.beginPath(); g.ellipse(0, -24, 6, 17, 0, 0, 7); g.fill(); } g.restore(); }
    }
  }, { rep: [1 / 0.85, 1 / 1.06], rough: 0.7 });
  hace('liso', 256, 256, (g, w, h) => {
    g.fillStyle = '#e4d3a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,248,224,.22)' : 'rgba(170,130,70,.09)'; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(8, 30)); }
  }, { rep: [2.4, 2.4], rough: 0.7 });
  hace('alfombra', 1024, 840, (g, w, h) => {
    const R = '#7d1620', A = '#17264a', C = '#d8bd86', O = '#b9853a', V = '#35583f';
    const caja = (m, c) => { g.fillStyle = c; g.fillRect(m, m, w - 2 * m, h - 2 * m); };
    const flor = (x, y, r, c1, c2, n = 8) => { g.save(); g.translate(x, y); g.fillStyle = c1; for (let k = 0; k < n; k++) { g.rotate((2 * PI) / n); g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.28, r * 0.45, 0, 0, 7); g.fill(); } g.fillStyle = c2; g.beginPath(); g.arc(0, 0, r * 0.34, 0, 7); g.fill(); g.restore(); };
    caja(0, C); caja(14, R); caja(30, C); caja(38, A); caja(122, C); caja(130, O); caja(140, R);
    // Cenefa principal: palmetas y flores alternas unidas por un tallo
    const banda = (x0, y0, dx, dy, L) => { const n = round(L / 64); g.strokeStyle = O; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= n * 8; i++) { const t = (i / (n * 8)) * L, o = 17 * sin((i * PI) / 8); g.lineTo(x0 + dx * t - dy * o, y0 + dy * t + dx * o); } g.stroke(); for (let i = 0; i <= n; i++) { const t = (i * L) / n; flor(x0 + dx * t, y0 + dy * t, i % 2 ? 30 : 22, i % 2 ? '#a82a2e' : C, i % 2 ? C : R, i % 2 ? 10 : 6); if (i < n) for (const s of [-1, 1]) flor(x0 + dx * (t + L / n / 2) - dy * s * 27, y0 + dy * (t + L / n / 2) + dx * s * 27, 11, V, O, 5); } };
    banda(80, 80, 1, 0, w - 160); banda(80, h - 80, 1, 0, w - 160); banda(80, 80, 0, 1, h - 160); banda(w - 80, 80, 0, 1, h - 160);
    for (let y = 168; y < h - 150; y += 44) for (let x = 168 + ((y / 44) % 2) * 22; x < w - 150; x += 44) { flor(x, y, 10, rnd() > 0.5 ? '#a8423a' : '#2d3b66', C, 6); g.fillStyle = V; g.fillRect(x + 18, y + 20, 7, 3); }
    // Medallón central lobulado y cuartos en las esquinas
    const medallon = (x, y, rx, ry, c, n = 16, p = 0.12) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 200; i++) { const a = (i / 200) * 2 * PI, k = 1 + p * abs(sin((a * n) / 2)); g.lineTo(x + rx * k * cos(a), y + ry * k * sin(a)); } g.fill(); };
    g.save(); g.beginPath(); g.rect(140, 140, w - 280, h - 280); g.clip(); for (const [x, y] of [[140, 140], [w - 140, 140], [140, h - 140], [w - 140, h - 140]]) { medallon(x, y, 150, 130, C, 14); medallon(x, y, 132, 114, A, 14); for (let k = 0; k < 9; k++) flor(x + 92 * cos((k * PI) / 4.5), y + 80 * sin((k * PI) / 4.5), 18, '#a82a2e', C); } g.restore();
    const cx = w / 2, cy = h / 2; medallon(cx, cy, 232, 188, C); medallon(cx, cy, 216, 172, A); medallon(cx, cy, 140, 112, O, 12); medallon(cx, cy, 130, 103, R, 12); medallon(cx, cy, 66, 54, C, 8, 0.2); medallon(cx, cy, 52, 42, A, 8, 0.2);
    for (let k = 0; k < 16; k++) { const a = (k * PI) / 8; flor(cx + 176 * cos(a), cy + 140 * sin(a), k % 2 ? 17 : 24, k % 2 ? O : '#a82a2e', C); flor(cx + 96 * cos(a + 0.2), cy + 76 * sin(a + 0.2), 14, C, V, 6); }
    flor(cx, cy, 36, '#a82a2e', C, 12); for (const s of [-1, 1]) { medallon(cx + s * 290, cy, 36, 62, C, 8); medallon(cx + s * 290, cy, 26, 50, R, 8); flor(cx + s * 290, cy, 20, O, A); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,230,190,.10)' : 'rgba(20,0,0,.16)'; g.fillRect(rnd(0, w), rnd(0, h), 3, 2); }
  }, { rough: 0.96, env: 0.3 });
  hace('estandarte', 512, 832, (g, w, h) => {
    g.fillStyle = '#8c1226'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = 'rgba(190,40,60,.55)'; for (let y = 40; y < h; y += 90) for (let x = 40 + ((y / 90) % 2) * 45; x < w; x += 90) roleo(g, x, y, 26, 1, 0, 7);
    g.strokeStyle = '#e0b24e'; g.lineWidth = 16; g.strokeRect(20, 20, w - 40, h - 40); g.lineWidth = 4; g.strokeRect(46, 46, w - 92, h - 92);
    g.fillStyle = g.strokeStyle = '#d9a640'; g.lineCap = 'round'; for (const s of [-1, 1]) { g.save(); g.translate(w / 2, 0); g.scale(s, 1); roleo(g, 150, 190, 58, 1, PI, 10); roleo(g, 150, 540, 62, -1, PI, 10); roleo(g, 80, 660, 52, 1, -H, 9); g.restore(); }
    const esc = (k) => { g.beginPath(); g.moveTo(w / 2 - 130 + k, 250 + k); g.lineTo(w / 2 + 130 - k, 250 + k); g.lineTo(w / 2 + 130 - k, 420); g.bezierCurveTo(w / 2 + 128 - k, 520 - k, w / 2 + 50, 575 - k, w / 2, 590 - k * 1.3); g.bezierCurveTo(w / 2 - 50, 575 - k, w / 2 - 128 + k, 520 - k, w / 2 - 130 + k, 420); g.closePath(); };
    esc(-12); g.fillStyle = '#e8bd58'; g.fill(); esc(0); g.fillStyle = '#b81c28'; g.fill(); g.save(); g.clip(); g.fillStyle = '#2a5a9a'; g.fillRect(0, 462, w, 200); g.strokeStyle = '#cfe2f0'; g.lineWidth = 7; for (let j = 0; j < 4; j++) { g.beginPath(); for (let x = 110; x < 410; x += 6) g.lineTo(x, 484 + j * 27 + 7 * sin(x / 17 + j)); g.stroke(); }
    // Castillo sobre el mar
    g.fillStyle = '#efc35a'; const almena = (x, y, a, alto) => { g.fillRect(x - a / 2, y, a, alto); for (let i = 0; i < 4; i++) g.fillRect(x - a / 2 + (i * a) / 3.5, y - 16, a / 7, 17); }; g.fillRect(150, 420, 212, 48); almena(178, 370, 52, 60); almena(334, 370, 52, 60); almena(w / 2, 320, 78, 110); g.fillStyle = '#5a1018'; for (const [x, y, a] of [[w / 2, 468, 17], [178, 420, 9], [334, 420, 9], [w / 2, 370, 10]]) { g.beginPath(); g.moveTo(x - a, y); g.lineTo(x - a, y - a); g.arc(x, y - a * 1.6, a, PI, 0); g.lineTo(x + a, y); g.fill(); } g.restore();
    g.fillStyle = '#e8bd58'; g.fillRect(w / 2 - 110, 200, 220, 36); for (let i = 0; i < 5; i++) { const x = w / 2 - 98 + i * 49; g.fillRect(x - 17, 160 + (i % 2) * 10, 34, 46); for (let k = 0; k < 3; k++) g.fillRect(x - 17 + k * 13, 148 + (i % 2) * 10, 8, 14); } g.fillStyle = '#7a1420'; for (let i = 0; i < 6; i++) g.fillRect(w / 2 - 90 + i * 34, 212, 12, 16);
  }, { rough: 0.62, env: 0.6, side: T.DoubleSide, brilla: 0.05 });
  hace('carta', 512, 700, (g, w, h) => {
    g.fillStyle = '#ecdcb0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(150,105,50,.08)'; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(2, 16), 0, 7); g.fill(); }
    g.strokeStyle = '#2c1c14'; g.lineCap = 'round'; const renglon = (x0, x1, y, a) => { let x = x0; while (x < x1) { const l = rnd(20, 62); g.lineWidth = rnd(1.5, 2.8); g.beginPath(); g.moveTo(x, y); for (let u = x; u < min(x + l, x1); u += 6) g.quadraticCurveTo(u + rnd(-2, 6), y - rnd(0, rnd() > 0.85 ? a * 2.2 : a), u + 6, y + rnd(-2, 2)); g.stroke(); x += l + rnd(9, 15); } };
    renglon(300, 450, 70, 13); renglon(70, 240, 130, 15); for (let j = 0; j < 12; j++) renglon(j % 5 ? 60 : 100, j === 11 ? 280 : 455, 186 + j * 36, 11); renglon(280, 440, 645, 20); g.lineWidth = 2; g.beginPath(); g.moveTo(270, 668); g.bezierCurveTo(330, 640, 390, 700, 460, 650); g.stroke();
  }, { rough: 0.85 });
  hace('globo', 1024, 512, (g, w, h) => {
    g.fillStyle = '#8fa9a4'; g.fillRect(0, 0, w, h);
    // Continentes esquemáticos en longitud/latitud
    const tierras = [[[-168, 66], [-140, 70], [-95, 72], [-60, 58], [-52, 47], [-75, 35], [-81, 25], [-97, 28], [-97, 17], [-83, 9], [-105, 20], [-124, 38], [-135, 58]], [[-80, 9], [-60, 10], [-35, -6], [-48, -25], [-65, -42], [-72, -54], [-71, -18], [-81, -4]], [[-10, 36], [-9, 43], [0, 49], [-5, 58], [12, 55], [20, 70], [70, 73], [140, 73], [180, 66], [142, 52], [122, 38], [121, 25], [105, 10], [98, 16], [80, 8], [72, 20], [58, 25], [48, 30], [36, 36], [27, 37], [23, 40], [14, 45], [8, 44], [3, 42]], [[-17, 21], [-5, 35], [10, 37], [32, 31], [43, 11], [51, 12], [40, -15], [32, -29], [18, -35], [12, -17], [8, 4], [-8, 4], [-17, 14]], [[114, -22], [132, -12], [142, -11], [153, -28], [147, -38], [130, -32], [115, -35]], [[-55, 60], [-20, 70], [-25, 82], [-60, 80]]];
    g.fillStyle = '#d7b878'; g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; for (const t of tierras) { g.beginPath(); t.forEach(([lo, la], i) => g[i ? 'lineTo' : 'moveTo'](((lo + 180) / 360) * w, ((90 - la) / 180) * h)); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = 'rgba(70,50,30,.35)'; g.lineWidth = 1.5; for (let i = 0; i < 24; i++) g.strokeRect((i * w) / 24, -2, 0.1, h + 4); for (let j = 1; j < 12; j++) g.strokeRect(-2, (j * h) / 12, w + 4, 0.1);
    for (let i = 0; i < 2500; i++) { g.fillStyle = 'rgba(110,70,30,.10)'; g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 9), rnd(2, 6)); }
  }, { rough: 0.35, env: 1 });
  hace('cuadro', 640, 448, (g, w, h) => {
    const c = g.createLinearGradient(0, 0, 0, h * 0.6); c.addColorStop(0, '#33507e'); c.addColorStop(1, '#f0b878'); g.fillStyle = c; g.fillRect(0, 0, w, h);
    for (const [col2, y0, a] of [['#7a6a86', 210, 60], ['#5c4a52', 250, 40]]) { g.fillStyle = col2; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, y0 - a * sin(x / 140 + y0) - rnd(0, 10)); g.lineTo(w, h); g.fill(); }
    g.fillStyle = '#2e5a78'; g.fillRect(0, 270, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.6 ? 'rgba(245,190,120,.45)' : 'rgba(10,30,60,.3)'; g.fillRect(rnd(0, w), rnd(274, h), rnd(6, 30), 2); }
    for (let i = 0; i < 46; i++) { const x = 12 + i * 13.6 + rnd(-6, 6), y = 268 - rnd(0, 14) - (i % 3) * 5, a = rnd(16, 30), a2 = rnd(10, 19); g.fillStyle = ['#d9a96a', '#c98a5a', '#e4c99a', '#b97a4e'][i % 4]; g.fillRect(x, y, a, a2 + 8); g.fillStyle = '#8a3c2a'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + a / 2, y - rnd(6, 11)); g.lineTo(x + a + 3, y); g.fill(); g.fillStyle = '#3a2420'; for (let k = 4; k < a - 4; k += 8) g.fillRect(x + k, y + 4, 3, 5); }
    g.fillStyle = '#9a7256'; g.fillRect(470, 150, 70, 34); for (let k = 0; k < 4; k++) g.fillRect(470 + k * 19, 138, 11, 14); g.fillRect(490, 122, 28, 30); g.strokeStyle = g.fillStyle = '#231a1c'; for (const [x, y, k] of [[150, 350, 1.2], [390, 330, 0.9], [500, 390, 1.5]]) { g.beginPath(); g.moveTo(x - 50 * k, y); g.quadraticCurveTo(x, y + 26 * k, x + 55 * k, y - 4); g.fill(); g.lineWidth = 3; for (const u of [-18, 14]) { g.beginPath(); g.moveTo(x + u * k, y); g.lineTo(x + u * k, y - 90 * k); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(x + u * k - 20 * k, y - 66 * k); g.lineTo(x + u * k + 20 * k, y - 66 * k); g.stroke(); g.lineWidth = 3; } }
  }, { rough: 0.3, env: 0.8, brilla: 0.12 });
}

export function construir(ctx) {
  const { T, O, k, techo, mats, grupo, tallas, nivel, fino, soltar, REPETIDAS } = ctx, { poner } = k;
  const K = 1.634, c = (h) => new T.Color(h).multiplyScalar(K), hx = (h, f = 1) => col((((h >> 16) & 255) / 255) * f, (((h >> 8) & 255) / 255) * f, ((h & 255) / 255) * f);
  let semilla = 4421; const rnd = (a = 0, b = 1) => { semilla = (semilla * 16807) % 2147483647; return a + ((b - a) * semilla) / 2147483647; };
  lienzos(T, mats, soltar);
  const mat = (n, op) => { mats['desp_' + n] = painted({ key: 'desp' + n, ...op }); };
  mat('parquet', { color: c(0xffffff), strokes: 1.5, tone: 0.5, bump: 0.5, rough: 0.24, env: 1.2 });
  mat('mesa', { color: c(0x4e120b), strokes: 0.8, tone: 0.3, bump: 0.1, rough: 0.07, env: 2.4, fragmentColor: '{ float v=sin(vObj.z*70.+3.*sin(vObj.x*2.1)+1.8*sin(vObj.z*19.+vObj.x*4.3)); base*=1.+.34*v*v*v; base*=mix(1.,.5,smoothstep(.55,1.,sin(vObj.z*23.+1.7*sin(vObj.x*2.7+vObj.z*5.)))); }' });
  mat('nogal', { color: c(0x542a15), strokes: 1.7, tone: 0.55, bump: 0.8, rough: 0.46, env: 0.25, sombra2: true });
  mat('plata', { color: c(0xe4e2de), strokes: 7, tone: 0.2, bump: 0.25, rough: 0.18, metal: 0.7, env: 3, fragmentColor: '{ vec3 r=reflect(-normalize(vViewPosition),normalize(vNormal)); float b=sin(r.y*8.+r.x*4.)+.6*sin(r.x*11.-r.y*3.+1.); base*=clamp(.85+.52*b,.3,1.5); }' }); mats.desp_plata.emissive = new T.Color(0x19150f);
  mat('velo', { color: c(0x74101f), strokes: 3, tone: 0.45, bump: 0.6, rough: 0.82, env: 0.7, side: T.DoubleSide });
  mat('flor', { color: c(0xffffff), strokes: 4, tone: 0.35, rough: 0.6, side: T.DoubleSide });
  mat('hoja', { color: c(0xffffff), strokes: 4, tone: 0.5, rough: 0.55, side: T.DoubleSide });
  // Sin la luz puntual (calidad ligera) la sala quedaría a oscuras: los materiales propios se alumbran un poco a sí mismos
  if (nivel === 'ligera') for (const [n, m] of Object.entries(mats)) if (n.startsWith('desp_') && !m.emissiveMap) { if (/parquet|flor|hoja|plata/.test(n)) m.emissive.setHex(n === 'desp_parquet' ? 0x2a1208 : 0x1c1210); else { m.emissive.copy(m.color).multiplyScalar(m.map ? 0.09 : 0.22); if (m.map) m.emissiveMap = m.map; } }
  const PL = 'desp_plata', NG = 'desp_nogal', MS = 'desp_mesa';
  // Tallas ajenas repetidas en nogal con nombre propio, para no cambiar el material a las demás partes
  for (const [n, r] of [['escudo', 0.4], ['corona', 0.15], ['hojas', 0.2]]) if (tallas.has('p_' + n)) { tallas.set('d_' + n, tallas.get('p_' + n)); REPETIDAS['d_' + n] = [NG, [5, 16], { radio: r }]; }

  // ---------- Utilidades de forma ----------
  const V = (x, y, z) => new T.Vector3(x, y, z), BL = new T.Color(1, 1, 1);
  // Tubo que sigue unos puntos; r: radio o función de t (0..1)
  function tubo(m, pts, r, lados = 6, { color = BL, suave = 0, ao = 1, cerrado = false } = {}) {
    let p = pts.map((q) => V(...q)); if (suave) p = new T.CatmullRomCurve3(p, cerrado).getPoints(suave);
    const l = O.lot(m), n = p.length, filas = []; let N = null;
    for (let i = 0; i < n; i++) {
      const t = p[min(n - 1, i + 1)].clone().sub(p[max(0, i - 1)]).normalize();
      if (!N) N = V(abs(t.y) > 0.9 ? 1 : 0, abs(t.y) > 0.9 ? 0 : 1, 0); N.addScaledVector(t, -N.dot(t)).normalize(); const B = t.clone().cross(N), R = typeof r === 'function' ? r(i / (n - 1)) : r, f = [];
      for (let j = 0; j <= lados; j++) { const a = (j / lados) * 2 * PI, d = N.clone().multiplyScalar(cos(a)).addScaledVector(B, sin(a)); f.push(O.vert(l, p[i].x + d.x * R, p[i].y + d.y * R, p[i].z + d.z * R, d.x, d.y, d.z, color, ao, j / lados, i / (n - 1))); }
      filas.push(f);
    }
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j < lados; j++) { const a = filas[i][j], b = filas[i][j + 1], cc = filas[i + 1][j + 1], d = filas[i + 1][j]; l.i.push(a, b, cc, a, cc, d); }
  }
  // Superficie paramétrica f(u,v) → [x,y,z]; la cara mira a du × dv
  function malla(m, f, nu, nv, { color = BL, ao = 1, uv } = {}) {
    const l = O.lot(m), id = [], e = 1e-3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, p = f(u, v), du = V(...f(u + e, v)).sub(V(...f(u - e, v))), dv = V(...f(u, v + e)).sub(V(...f(u, v - e))), n = du.cross(dv).normalize(), t = uv ? uv(u, v) : [u, v], col3 = typeof color === 'function' ? color(u, v) : color;
      id.push(O.vert(l, p[0], p[1], p[2], n.x, n.y, n.z, col3, typeof ao === 'function' ? ao(u, v) : ao, t[0], t[1]));
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; l.i.push(id[a], id[a + 1], id[b + 1], id[a], id[b + 1], id[b]); }
  }
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const triangula = (p) => T.ShapeUtils.triangulateShape(p.map((q) => new T.Vector2(q[0], q[1])), []).map((t) => (area(t.map((i) => p[i])) < 0 ? [t[0], t[2], t[1]] : t));
  // Cara horizontal de un polígono [x,z]; arriba o abajo
  function plano(m, pts, y, { color = BL, arriba = true, ao = 1, obra = O } = {}) {
    for (const t of triangula(pts.map(([x, z]) => [x, -z]))) { let [a, b, cc] = t.map((i) => [pts[i][0], y, pts[i][1]]); if (!arriba) [b, cc] = [cc, b]; obra.quad(m, a, b, cc, cc, color, ao, [[a[0], a[2]], [b[0], b[2]], [cc[0], cc[2]], [cc[0], cc[2]]]); }
  }
  // Prisma vertical sobre un polígono [x,z] con bisel en la tapa
  function prisma(m, pts, y0, y1, { color = BL, bisel = 0, tapa = true } = {}) {
    const p = area(pts.map(([x, z]) => [x, -z])) < 0 ? [...pts].reverse() : pts, n = p.length, cx = p.reduce((s, q) => s + q[0], 0) / n, cz = p.reduce((s, q) => s + q[1], 0) / n;
    const q = p.map(([x, z]) => { const d = hypot(x - cx, z - cz) || 1; return [x - ((x - cx) / d) * bisel, z - ((z - cz) / d) * bisel]; });
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; O.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1 - bisel, b[1]], [a[0], y1 - bisel, a[1]], color, [0.75, 0.75, 1, 1]); if (bisel) { const d = q[i], e = q[(i + 1) % n]; O.quad(m, [a[0], y1 - bisel, a[1]], [b[0], y1 - bisel, b[1]], [e[0], y1, e[1]], [d[0], y1, d[1]], color); } }
    if (tapa) plano(m, q, y1, { color });
  }
  // Silueta [x,y] extruida de z0 a z1, con la cara hacia +Z (y la trasera)
  function silueta(m, pts, z0, z1, { color = BL, atras = true, ao = 1 } = {}) {
    const p = area(pts) < 0 ? [...pts].reverse() : pts;
    for (const t of triangula(p)) { const [a, b, cc] = t.map((i) => p[i]); O.quad(m, [...a, z1], [...b, z1], [...cc, z1], [...cc, z1], color, ao); if (atras) O.quad(m, [...a, z0], [...cc, z0], [...b, z0], [...b, z0], color, ao * 0.8); }
    p.forEach((a, i) => { const b = p[(i + 1) % p.length]; O.quad(m, [...a, z0], [...b, z0], [...b, z1], [...a, z1], color, ao * 0.9); });
  }
  const bola = (m, x, y, z, r, seg = 10, color = BL, sy = 1) => { const n = r < 0.025 ? 3 : r < 0.05 ? 4 : 6; O.lathe(m, x, y, z, Array.from({ length: n + 1 }, (_, i) => [r * sin((i * PI) / n), -r * sy * cos((i * PI) / n)]), r < 0.025 ? min(seg, 6) : seg, { color }); };
  // Clavo de tapicero: pirámide de cuatro caras hacia +Z
  const clavo = (m, x, y, z, r) => { const p = [[x - r, y, z], [x, y - r, z], [x + r, y, z], [x, y + r, z]], c2 = [x, y, z + r * 0.7]; for (let i = 0; i < 4; i++) O.quad(m, p[i], p[(i + 1) % 4], c2, c2, 1.1); };
  const inclina = (x, y, z, ang, eje, fn) => k.inclina(x, y, z, ang, fn, eje);
  const caja = (m, x, y, z, w, h, d, op) => O.box(m, x, y, z, w, h, d, op);

  // ---------- Planta: recinto y coordenadas sobre la pared ----------
  const { x: cx, z: cz, r: R } = D.punta, a0 = -135.9 * RAD, ZN = -4.16, arco = (a, r = R) => [cx + r * sin(a), cz + r * cos(a)];
  const S = arco(a0), Q0 = [S[0] + (-cos(a0)) * ((D.z0 - S[1]) / sin(a0)), D.z0];
  const pts = [], esArco = [], nA = fino ? 30 : 16;
  const mete = (p, a) => { pts.push(p); esArco.push(a); };
  mete(Q0); mete([D.x1, D.z0]); mete([D.x1, ZN]); mete([cx, ZN]);
  // El arco se parte también por las jambas de los ventanales
  const semi = VENT.w / 2 / VENT.r, angulos = [...Array.from({ length: nA }, (_, i) => (a0 * (i + 1)) / nA), ...VENT.ejes.flatMap((e) => [e - semi, e + semi])].sort((a, b) => b - a);
  for (const a of angulos) mete(arco(a), a);
  const camino = linePath(pts, true);
  camino.forEach((p, i) => { const a = esArco[i % pts.length]; if (a !== undefined) { p.nx = -sin(a); p.nz = -cos(a); p.m = 1; p.hard = false; } });
  const largo = camino[camino.length - 1].s, sArco = camino[3].s, sDe = (ang) => sArco - ang * R;
  // Punto de la pared: s recorrido, y altura, d separación hacia dentro
  function W(s, y, d = 0) {
    s = ((s % largo) + largo) % largo; let i = 0; while (i < camino.length - 2 && camino[i + 1].s < s) i++;
    const A = camino[i], B = camino[i + 1], u = (s - A.s) / (B.s - A.s || 1), curvo = esArco[(i + 1) % pts.length] !== undefined;
    let nx, nz; if (curvo) { nx = A.nx + (B.nx - A.nx) * u; nz = A.nz + (B.nz - A.nz) * u; } else { const l = hypot(B.x - A.x, B.z - A.z); nx = -(B.z - A.z) / l; nz = (B.x - A.x) / l; }
    return [A.x + (B.x - A.x) * u + nx * d, y, A.z + (B.z - A.z) * u + nz * d];
  }
  const cortes = (s0, s1) => [s0, ...camino.map((p) => p.s).filter((s) => s > s0 + 0.01 && s < s1 - 0.01), s1];
  function franja(m, s0, s1, y0, y1, d = 0, color = BL, ao = 1) { const l = cortes(s0, s1); for (let i = 0; i + 1 < l.length; i++) { const a = l[i], b = l[i + 1]; O.quad(m, W(a, y0, d), W(b, y0, d), W(b, y1, d), W(a, y1, d), color, ao, [[a, y0], [b, y0], [b, y1], [a, y1]]); } }
  const ventanas = VENT.ejes.map((e) => ({ e, s: sDe(e), h: semi * R })).sort((a, b) => a.s - b.s);
  const puerta = { s: camino[1].s + (-7.9 - D.z0), h: 0.86 };
  const huecos = [puerta, ...ventanas].sort((a, b) => a.s - b.s);
  // Tramos de pared sin huecos
  const llenos = []; { let s = 0; for (const q of huecos) { llenos.push([s, q.s - q.h]); s = q.s + q.h; } llenos.push([s, largo]); }
  // Para partir los llenos también en las esquinas
  const paños = llenos.flatMap(([a, b]) => { const e = [a, ...[1, 2, 3].map((i) => camino[i].s).filter((s) => s > a && s < b), b]; return e.slice(1).map((v, i) => [e[i], v]); }).filter(([a, b]) => b - a > 0.05);

  // ---------- Paredes, friso de nogal, papel y cornisa ----------
  for (const [a, b] of llenos) { franja(NG, a, b, Y, FRISO, 0, hx(0xc8b8a8), [0.75, 0.75, 1, 1]); franja('desp_liso', a, b, FRISO, CORNISA + 0.02, 0, BL, [1, 1, 0.82, 0.82]); }
  // Sobre la puerta
  franja('desp_liso', puerta.s - puerta.h, puerta.s + puerta.h, 9.7, CORNISA + 0.02); franja(NG, puerta.s - puerta.h, puerta.s + puerta.h, Y, 9.7, -0.001);
  // Un cuarterón: moldura en bisel y plafón resaltado
  function cuarteron(s0, s1, y0, y1) {
    const aro = (m0, d0, m1, d1, color) => { const P = (s, y, d) => W(s, y, d), A = [s0 + m0, y0 + m0], B = [s1 - m0, y1 - m0], C = [s0 + m1, y0 + m1], E = [s1 - m1, y1 - m1];
      O.quad(NG, P(A[0], A[1], d0), P(B[0], A[1], d0), P(E[0], C[1], d1), P(C[0], C[1], d1), color, 0.9); O.quad(NG, P(C[0], E[1], d1), P(E[0], E[1], d1), P(B[0], B[1], d0), P(A[0], B[1], d0), color, 1); O.quad(NG, P(A[0], A[1], d0), P(C[0], C[1], d1), P(C[0], E[1], d1), P(A[0], B[1], d0), color, 0.95); O.quad(NG, P(E[0], C[1], d1), P(B[0], A[1], d0), P(B[0], B[1], d0), P(E[0], E[1], d1), color, 0.95); };
    aro(0, 0, 0.022, 0.032, hx(0xf0dcc8)); aro(0.022, 0.032, 0.045, 0.006, hx(0xb09c8c)); if (fino) { aro(0.085, 0.006, 0.115, 0.022, hx(0xe8d4c0)); franja(NG, s0 + 0.115, s1 - 0.115, y0 + 0.115, y1 - 0.115, 0.022, hx(0xfff0e0)); }
  }
  // Moldura con filete dorado que enmarca un paño de papel
  const filete = (s0, s1, y0, y1, d = 0.012) => { for (const [a, b, u, v] of [[s0, s1, y0, y0 + 0.022], [s0, s1, y1 - 0.022, y1], [s0, s0 + 0.022, y0 + 0.022, y1 - 0.022], [s1 - 0.022, s1, y0 + 0.022, y1 - 0.022]]) franja('oro', a, b, u, v, d); };
  for (const [a, b] of paños) {
    const L = b - a; if (L < 0.3) continue; const n = max(1, round(L / 0.85)), w = L / n;
    for (let i = 0; i < n; i++) { const s = a + i * w; cuarteron(s + 0.07, s + w - 0.07, Y + 0.27, Y + 0.66); cuarteron(s + 0.07, s + w - 0.07, Y + 0.75, FRISO - 0.16); }
    const m = max(1, round(L / 2.4)); if (L > 0.9) for (let i = 0; i < m; i++) {
      const s0 = a + (i * L) / m + 0.16, s1 = a + ((i + 1) * L) / m - 0.16, y0 = FRISO + 0.2, y1 = CORNISA - 0.18; filete(s0, s1, y0, y1);
      // El dibujo, ajustado a un número entero de columnas y dos filas
      const n2 = max(1, round((s1 - s0) / 0.9)), u = (s) => ((s - s0) / (s1 - s0)) * n2 * 0.85, v = (y) => ((y - y0) / (y1 - y0)) * 2 * 1.06, l = cortes(s0 + 0.022, s1 - 0.022);
      for (let j = 0; j + 1 < l.length; j++) { const p = l[j], q = l[j + 1]; O.quad('desp_papel', W(p, y0 + 0.022, 0.004), W(q, y0 + 0.022, 0.004), W(q, y1 - 0.022, 0.004), W(p, y1 - 0.022, 0.004), BL, 1, [[u(p), v(y0 + 0.022)], [u(q), v(y0 + 0.022)], [u(q), v(y1 - 0.022)], [u(p), v(y1 - 0.022)]]); }
    }
  }
  // Rodapié, repisa del friso (se cortan en huecos) y cornisa (corrida)
  const barrido = camino.flatMap((p, i) => { const q = camino[i + 1]; if (!q || esArco[(i + 1) % pts.length] !== undefined) return [p]; const l = hypot(q.x - p.x, q.z - p.z), ux = (q.x - p.x) / l, uz = (q.z - p.z) / l, cerca = (d) => ({ x: p.x + ux * d, z: p.z + uz * d, nx: -uz, nz: ux, m: 1, s: p.s + d }); return l > 0.05 ? [p, cerca(0.01), cerca(l - 0.01)] : [p]; });
  const cortado = barrido.map((p, i) => { const q = barrido[i + 1]; if (!q) return p; const m = (p.s + q.s) / 2; return { ...p, cut: huecos.some((h) => abs(m - h.s) < h.h) }; });
  O.sweep(NG, cortado, Y, [[0.05, 0, 0.6], [0.05, 0.13], [0.035, 0.16, 0.8], [0.02, 0.2], [0, 0.22]]);
  O.sweep(NG, cortado, FRISO - 0.1, [[0, 0, 0.6], [0.025, 0.02], [0.025, 0.05], [0.06, 0.07, 0.8], [0.075, 0.1], [0.075, 0.13], [0, 0.135]]);
  O.sweep('oro', cortado, FRISO - 0.07, [[0.026, 0], [0.034, 0.012], [0.026, 0.024]]);
  O.sweep('estucoI', barrido, CORNISA, [[0, 0, 0.7], [0.025, 0.008], [0.03, 0.05], [0.017, 0.065, 0.7], [0.025, 0.115], [0.075, 0.145, 0.8], [0.085, 0.195], [0.16, 0.24, 0.85], [0.19, 0.26], [0.19, 0.3], [0.23, 0.33], [0.23, 0.36], [0, 0.36]]);
  O.sweep('oro', barrido, CORNISA, [[0.031, 0.028], [0.04, 0.043], [0.031, 0.055]]); O.sweep('oro', barrido, CORNISA, [[0.191, 0.265], [0.202, 0.28], [0.191, 0.295]]);
  if (fino) for (let s = 0.08; s < largo; s += 0.17) { const p = W(s, CORNISA + 0.16, 0.085), q = W(s + 0.02, CORNISA + 0.16, 0.085); caja('estucoI', p[0], p[1], p[2], 0.08, 0.05, 0.06, { yaw: Math.atan2(-(q[2] - p[2]), q[0] - p[0]), skip: 'tn' }); }
  // Corte de maqueta: coronación de los muros y trasdós de los tabiques rectos
  const corte = hx(0x8a7866);
  { const l = cortes(sArco, largo); for (let i = 0; i + 1 < l.length; i++) { const a = l[i], b = l[i + 1]; O.quad('estucoI', W(a, TECHO - 0.002, 0.24), W(b, TECHO - 0.002, 0.24), W(b, TECHO - 0.002, -0.44), W(a, TECHO - 0.002, -0.44), corte); } }
  for (let i = 0; i < 3; i++) {
    // Extremos a inglete, para que las esquinas cierren
    const E = (j, d, y) => { const p = camino[j]; return [p.x + p.nx * p.m * d, y, p.z + p.nz * p.m * d]; };
    O.quad('estucoI', E(i, 0.24, TECHO - 0.002), E(i + 1, 0.24, TECHO - 0.002), E(i + 1, -0.07, TECHO - 0.002), E(i, -0.07, TECHO - 0.002), corte);
    const L = camino[i + 1].s - camino[i].s, n = max(1, round(L / 1.9)), w = L / n;
    // s0, s1: distancias desde la esquina i; d: separación hacia fuera
    const cara = (s0, s1, y0, y1, d, cl) => { const A = E(i, -d, 0), B = E(i + 1, -d, 0), P = (q, y) => [A[0] + ((B[0] - A[0]) * q) / L, y, A[2] + ((B[2] - A[2]) * q) / L]; O.quad('estucoI', P(s1, y0), P(s0, y0), P(s0, y1), P(s1, y1), cl); };
    cara(0, L, Y, TECHO, 0.07, hx(0xd8ccb8)); cara(0, L, Y, Y + 0.3, 0.074, hx(0x8a7866)); cara(0, L, TECHO - 0.22, TECHO, 0.074, hx(0xf0e6d4));
    for (let j = 0; j < n; j++) { const s0 = j * w + 0.18, s1 = (j + 1) * w - 0.18; for (const [y0, y1] of [[Y + 0.5, Y + 1.5], [Y + 1.72, TECHO - 0.42]]) { cara(s0, s1, y0, y1, 0.073, hx(0xf4ead8)); cara(s0 + 0.07, s1 - 0.07, y0 + 0.07, y1 - 0.07, 0.076, hx(0xc8bba6)); } }
  }

  // ---------- Ventanales ----------
  for (const v of ventanas) {
    const { s: sc } = v, r = VENT.w / 2, b = VENT.arranque, n = fino ? 18 : 10;
    const su = (u) => sc + (u * R) / VENT.r, alto = (u) => b + sqrt(max(0, r * r - u * u));
    franja(NG, sc - v.h, sc + v.h, Y, VENT.y0, 0);
    const borde = [W(su(-r), VENT.y0, 0.012)];
    for (let i = 0; i < n; i++) {
      const u0 = -r * cos((PI * i) / n), u1 = -r * cos((PI * (i + 1)) / n), p = W(su(u0), alto(u0)), q = W(su(u1), alto(u1));
      O.quad('desp_liso', p, q, W(su(u1), CORNISA + 0.02), W(su(u0), CORNISA + 0.02), 1, 1, [[su(u0), alto(u0)], [su(u1), alto(u1)], [su(u1), CORNISA], [su(u0), CORNISA]]);
      borde.push(W(su(u0), alto(u0), 0.012));
    }
    borde.push(W(su(r), b, 0.012), W(su(r), VENT.y0, 0.012)); tubo(NG, borde, 0.032, 6, { color: hx(0xf0e0d0) });
    // Cortinajes recogidos con borlas
    for (const l of [-1, 1]) {
      const alzado = 10.42, atado = 7.55;
      const perfilC = (y) => { // [borde interior, borde exterior] en función de la altura
        if (y > atado) { const q = (y - atado) / (alzado - atado); return [1.0 - 0.7 * q ** 1.7, 1.2]; }
        const q = (atado - y) / (atado - Y); return [1.0 - 0.17 * sin(q * H), 1.2 + 0.04 * sin(q * H)];
      };
      malla('desp_velo', (u, vv) => { const y = Y + 0.015 + (alzado - Y - 0.015) * vv, [i0, i1] = perfilC(y), x = l * (i0 + (i1 - i0) * u), pli = sin(u * PI * 9) * 0.5 + sin(u * PI * 4 + 1) * 0.2, amp = 0.05 + 0.03 * min(1, abs(y - atado) / 0.8); return W(sc + x, y, 0.15 + pli * amp + (abs(y - atado) < 0.35 ? 0.03 * cos(((y - atado) / 0.35) * H) : 0)); }, fino ? 24 : 12, fino ? 16 : 8, { color: (u) => hx(0xffffff, 0.8 + 0.25 * sin(u * PI * 9)), ao: (u, vv) => 0.75 + 0.25 * abs(sin(u * PI * 4.5 + 0.5)) });
      // Cordón dorado y borla
      tubo('oro', [W(sc + l * 0.98, atado + 0.05, 0.1), W(sc + l * 1.08, atado - 0.02, 0.27), W(sc + l * 1.2, atado + 0.03, 0.24), W(sc + l * 1.215, atado + 0.14, 0.05)], 0.018, 6, { suave: 14 });
      const q = W(sc + l * 1.07, atado - 0.04, 0.29); tubo('oro', [[q[0], q[1], q[2]], [q[0], q[1] - 0.2, q[2]]], 0.007, 4); bola('oro', q[0], q[1] - 0.22, q[2], 0.032, 8); O.lathe('oro', q[0], q[1] - 0.36, q[2], [[0.045, 0], [0.038, 0.05], [0.022, 0.11], [0.012, 0.125]], fino ? 10 : 6);
      const gancho = W(sc + l * 1.215, atado + 0.14, 0.03); bola('laton', ...gancho, 0.035, 8);
    }
    // Barra, bandó con ondas y fleco
    tubo('laton', [W(sc - 1.2, 10.55, 0.2), W(sc - 0.4, 10.55, 0.22), W(sc + 0.4, 10.55, 0.22), W(sc + 1.2, 10.55, 0.2)], 0.028, 8);
    for (const l of [-1, 1]) bola('laton', ...W(sc + l * 1.2, 10.55, 0.2), 0.04, 8);
    const onda = (u) => 10.2 + 0.11 * abs(u * 6 - 3 - round(u * 3 - 1.5) * 2) ** 2 + (abs(u - 0.5) > 0.34 ? -0.12 : 0);
    malla('desp_velo', (u, vv) => { const y0 = onda(u), y = y0 + (10.61 - y0) * vv; return W(sc - 1.2 + 2.4 * u, y, 0.27 + 0.028 * sin(u * PI * 26) * (1 - vv * 0.6) + 0.04 * sin(vv * PI)); }, fino ? 48 : 20, 4, { color: (u) => hx(0xffffff, 0.92 + 0.2 * sin(u * PI * 26)) });
    tubo('oro', Array.from({ length: 41 }, (_, i) => W(sc - 1.2 + (2.4 * i) / 40, onda(i / 40) + 0.015, 0.31)), 0.016, 5);
    if (fino) for (let i = 0; i < 74; i++) { const u = (i + 0.5) / 74, p = W(sc - 1.2 + 2.4 * u, onda(u) + 0.01, 0.31); tubo('oro', [p, [p[0], p[1] - 0.075, p[2]]], (q) => 0.006 + 0.004 * q, 3); }
  }

  // ---------- Suelo: parqué en espiga ----------
  const recinto = camino.slice(0, -1).map((p) => [p.x, p.z]);
  const recorta = (poli) => { // recorte contra el recinto (convexo)
    let o = poli; const n = recinto.length, giro = Math.sign(area(recinto));
    for (let i = 0; i < n && o.length > 2; i++) { const [ax, az] = recinto[i], [bx, bz] = recinto[(i + 1) % n], lado = (p) => giro * ((bx - ax) * (p[1] - az) - (bz - az) * (p[0] - ax)); if (o.every((p) => lado(p) >= -1e-6)) continue; const s = []; o.forEach((p, j) => { const q = o[(j + 1) % o.length], u = lado(p), v = lado(q); if (u >= 0) s.push(p); if (u * v < 0) s.push([p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]); }); o = s; }
    return o;
  };
  const ALF = { x0: -28.2, x1: -23.0, z0: -9.95, z1: -5.55 };
  plano('desp_parquet', recinto, Y - 0.004, { color: hx(0x2a140a) });
  { const L = 0.56, A = 0.112, tonos = [0x9a5a2c, 0x8a4a24, 0xa8682f, 0x7c4420, 0xb0723a];
    // Espiga: parejas de tablas en una retícula girada 45°
    const g = Math.SQRT1_2, mundo = ([u, v]) => [-26 + (u - v) * g, -8 + (u + v) * g], n = round(L / A);
    for (let i = -40; i <= 40; i++) for (let j = -14; j <= 14; j++) {
      const u = i * A + j * L, v = i * A - j * L;
      for (const rect of [[u, v, L, A], [u + L, v - L + A, A, L]]) {
        const [x0, y0, w, h] = rect, q = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]].map(mundo);
        if (q.every(([x, z]) => x > ALF.x0 && x < ALF.x1 && z > ALF.z0 && z < ALF.z1)) continue;
        const m = 0.0025, q2 = recorta([[x0 + m, y0 + m], [x0 + w - m, y0 + m], [x0 + w - m, y0 + h - m], [x0 + m, y0 + h - m]].map(mundo)); if (q2.length < 3) continue;
        const cl = hx(tonos[floor(rnd(0, 4.99))], rnd(0.9, 1.08));
        for (let t2 = 1; t2 + 1 < q2.length; t2++) { let a = q2[0], b = q2[t2], d = q2[t2 + 1]; if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0) [b, d] = [d, b]; O.quad('desp_parquet', [a[0], Y, a[1]], [b[0], Y, b[1]], [d[0], Y, d[1]], [d[0], Y, d[1]], cl); }
      }
    }
  }
  // Alfombra con flecos
  { const { x0, x1, z0, z1 } = ALF, y = Y + 0.012;
    O.quad('desp_alfombra', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], 1, 1, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]]) O.quad('pan', [a[0], Y, a[1]], [b[0], Y, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], hx(0x5a1018));
    if (fino) for (const [x, s] of [[x0, -1], [x1, 1]]) for (let z = z0 + 0.03; z < z1; z += 0.034) { const d = rnd(0.09, 0.12), o = rnd(-0.012, 0.012), q = [[x, Y + 0.008, z], [x + s * d, Y + 0.004, z + o], [x + s * d, Y + 0.004, z + o + 0.012], [x, Y + 0.008, z + 0.012]]; O.quad('pan', ...(s > 0 ? [q[0], q[3], q[2], q[1]] : q), hx(0xd8c49a)); }
  }

  // ---------- Techo: estuco con plafón, casetones y araña ----------
  const LZ = { x: -25.6, z: -7.85 };
  { const Ot = techo.O; plano('estucoI', recinto, TECHO, { arriba: false, obra: Ot });
    const moldura = (w, d, a, h, m) => { for (const s of [-1, 1]) { Ot.box(m, LZ.x, TECHO - h, LZ.z + s * (d / 2), w + a, h, a, { bevel: h * 0.4, skip: 't' }); Ot.box(m, LZ.x + s * (w / 2), TECHO - h, LZ.z, a, h, d - a, { bevel: h * 0.4, skip: 't' }); } };
    moldura(5.6, 5.2, 0.14, 0.07, 'estucoI'); moldura(5.2, 4.8, 0.04, 0.035, 'oro'); moldura(3.4, 3.0, 0.09, 0.05, 'estucoI');
    const disco = (r, h, m, seg = 40) => Ot.lathe(m, LZ.x, TECHO, LZ.z, [[r - 0.11, -0.001], [r - 0.08, -h], [r - 0.02, -h * 1.15], [r, -h * 0.5], [r + 0.02, -0.001]], seg);
    for (const [r, h, m] of [[1.15, 0.07, 'estucoI'], [0.98, 0.03, 'oro'], [0.62, 0.06, 'estucoI'], [0.3, 0.07, 'oro']]) disco(r, h, m);
    for (let i = 0; i < 20; i++) Ot.at(LZ.x, TECHO - 0.03, LZ.z, (i * PI) / 10, () => { Ot.box('estucoI', 0, 0, 0.8, 0.09, 0.025, 0.3, { bevel: 0.012, skip: 't' }); Ot.box('oro', 0, -0.012, 0.46, 0.05, 0.02, 0.22, { bevel: 0.008, skip: 't' }); });
  }
  // La araña cuelga en la obra de los techos para irse con ellos
  { const Ot = techo.O, o2 = O.lot.bind(O), lots = O.lots; O.lots = Ot.lots; const y = 10.05;
    tubo('laton', [[LZ.x, TECHO, LZ.z], [LZ.x, y + 0.35, LZ.z]], 0.014, 6);
    O.lathe('laton', LZ.x, y, LZ.z, [[0, -0.2], [0.03, -0.17], [0.02, -0.13], [0.09, -0.07], [0.11, 0], [0.05, 0.06], [0.035, 0.18], [0.06, 0.26], [0.02, 0.32], [0.02, 0.4], [0.07, 0.45], [0, 0.48]], 14);
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4, P = (r, h) => [LZ.x + r * cos(a), y + h, LZ.z + r * sin(a)]; tubo('laton', [P(0.08, -0.02), P(0.22, -0.16), P(0.4, -0.12), P(0.46, 0.04)], 0.011, 5, { suave: 10 }); O.lathe('laton', ...P(0.46, 0.04), [[0.015, 0], [0.055, 0.02], [0.03, 0.03]], 8); bola('globo', ...P(0.46, 0.13), 0.062, 10);
      if (fino) for (let j = 0; j <= 5; j++) { const t2 = j / 5, b = a + (PI / 4) * t2, r = 0.44, p = [LZ.x + r * cos(b), y - 0.02 - 0.09 * sin(PI * t2), LZ.z + r * sin(b)]; bola(PL, ...p, 0.014, 5); if (j === 0 || j === 3) O.lathe(PL, p[0], p[1] - 0.1, p[2], [[0, 0], [0.02, 0.035], [0, 0.085]], 5); } }
    for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; bola(PL, LZ.x + 0.13 * cos(a), y - 0.19, LZ.z + 0.13 * sin(a), 0.018, 6, BL, 1.8); }
    bola(PL, LZ.x, y - 0.28, LZ.z, 0.05, 10);
    O.lots = lots; }
  if (nivel !== 'ligera') { const luz = new T.PointLight(0xffc483, 17, 11, 1.5); luz.position.set(-25.3, 9.55, -7.5); grupo.add(luz); }

  // ---------- Muebles ----------
  // Pata torneada de h de alto
  const pata = (x, z, h, g, m = NG, seg = 12) => { O.lathe(m, x, Y, z, [[g * 0.5, 0], [g * 0.85, 0.035], [g * 0.55, 0.07], [g * 0.75, 0.1], [g * 0.5, 0.13], [g * 0.62, h * 0.55], [g, h * 0.72], [g * 0.6, h * 0.8], [g * 0.9, h * 0.84], [g * 0.9, h]], fino ? seg : 7); };

  // Gran mesa de caoba
  const M = { x: -25.45, z: -7.72, w: 2.6, d: 1.3, h: 0.78 }, TM = Y + M.h;
  { const { x, z, w, d } = M, rc = 0.09, ov = [];
    for (const [sx, sz, a] of [[1, 1, 0], [1, -1, H], [-1, -1, PI], [-1, 1, -H]]) for (let i = 0; i <= 5; i++) { const q = a + (i * H) / 5; ov.push([x + sx * (w / 2 - rc) + rc * sin(q), z + sz * (d / 2 - rc) + rc * cos(q)]); }
    plano(MS, ov, TM, {});
    const borde = linePath(ov, true); borde.forEach((p) => (p.hard = false));
    const bp = [...ov].reverse(), canto = linePath(area(ov.map(([a, b]) => [a, -b])) > 0 ? ov : bp, true); canto.forEach((p) => (p.hard = false));
    O.sweep(MS, canto, TM - 0.07, [[-0.04, 0, 0.6], [0.0, 0.005], [0.015, 0.02], [0.006, 0.035, 0.8], [0.022, 0.05], [0.018, 0.064], [0, 0.07]]);
    if (fino) O.sweep('laton', canto, TM - 0.035, [[0.007, 0], [0.014, 0.004], [0.007, 0.008]]);
    caja(MS, x, TM - 0.21, z, w - 0.2, 0.14, d - 0.2, { bevel: 0.01, skip: 'tb' }); plano(MS, [[x - w / 2 + 0.1, z - d / 2 + 0.1], [x - w / 2 + 0.1, z + d / 2 - 0.1], [x + w / 2 - 0.1, z + d / 2 - 0.1], [x + w / 2 - 0.1, z - d / 2 + 0.1]], TM - 0.21, { arriba: false });
    // Cajones con tiradores y filete
    for (const [px, pz, a, L, n] of [[x, z + d / 2 - 0.1, 0, w - 0.4, 3], [x, z - d / 2 + 0.1, PI, w - 0.4, 3], [x + w / 2 - 0.1, z, H, d - 0.4, 1], [x - w / 2 + 0.1, z, -H, d - 0.4, 1]]) O.at(px, 0, pz, a, () => { for (let i = 0; i < n; i++) { const u = -L / 2 + ((i + 0.5) * L) / n, a2 = L / n - 0.08; caja(MS, u, TM - 0.195, 0.006, a2, 0.11, 0.012, { bevel: 0.005, skip: 'n' }); for (const [v, h2] of [[TM - 0.18, 0.004], [TM - 0.104, 0.004]]) caja('laton', u, v, 0.013, a2 - 0.05, h2, 0.002, { skip: 'n' }); bola('laton', u - 0.04, TM - 0.14, 0.024, 0.012, 6); bola('laton', u + 0.04, TM - 0.14, 0.024, 0.012, 6); tubo('laton', [[u - 0.04, TM - 0.14, 0.027], [u - 0.02, TM - 0.165, 0.035], [u + 0.02, TM - 0.165, 0.035], [u + 0.04, TM - 0.14, 0.027]], 0.004, 4, { suave: 8 }); } });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const px = x + sx * (w / 2 - 0.14), pz = z + sz * (d / 2 - 0.14); caja(MS, px, TM - 0.23, pz, 0.14, 0.17, 0.14, { bevel: 0.012 }); pata(px, pz, M.h - 0.23, 0.075, MS, 16); bola('laton', px + sx * 0.074, TM - 0.14, pz, 0.018, 6); bola('laton', px, TM - 0.14, pz + sz * 0.074, 0.018, 6); }
    for (const sx of [-1, 1]) tubo(MS, [[x + sx * (w / 2 - 0.14), Y + 0.16, z - d / 2 + 0.14], [x + sx * (w / 2 - 0.14), Y + 0.16, z + d / 2 - 0.14]], 0.028, 8); tubo(MS, [[x - w / 2 + 0.14, Y + 0.16, z], [x + w / 2 - 0.14, Y + 0.16, z]], 0.028, 8);
  }

  // Sillas y sillones de talla. alto: del respaldo; el asiento queda a 0,48
  function silla(x, z, giro, { alto = 1.18, ancho = 0.54, brazos = false, cresta = 1 } = {}) {
    O.at(x, 0, z, giro, () => {
      const w = ancho / 2, ya = Y + 0.4, yt = Y + alto, zr = -0.24;
      for (const s of [-1, 1]) { pata(s * (w - 0.035), 0.22, 0.4, 0.04, NG, 10); caja(NG, s * (w - 0.035), ya - 0.02, 0.22, 0.075, 0.09, 0.075, { bevel: 0.01 }); }
      // Marco del asiento, faldón y cojín bombeado
      caja(NG, 0, ya, 0, ancho, 0.055, 0.52, { bevel: 0.012, skip: '' });
      silueta(NG, [[-w + 0.07, ya], [-w * 0.5, ya - 0.035], [-0.06, ya - 0.012], [0, ya - 0.06], [0.06, ya - 0.012], [w * 0.5, ya - 0.035], [w - 0.07, ya]], 0.23, 0.25, { atras: false }); bola('oro', 0, ya - 0.02, 0.255, 0.018, 6);
      const cj = (u, v) => (1 - abs(2 * u - 1) ** 4) * (1 - abs(2 * v - 1) ** 4);
      malla('desp_velo', (u, v) => [-w + 0.035 + (ancho - 0.07) * u, ya + 0.052 + 0.045 * sqrt(max(0, cj(u, v))), 0.23 - 0.44 * v], 10, 8, { color: hx(0xffffff, 0.74) });
      // Montantes traseros con remate
      for (const s of [-1, 1]) {
        tubo(NG, [[s * (w - 0.035), Y, zr - 0.07], [s * (w - 0.035), Y + 0.25, zr - 0.01], [s * (w - 0.035), ya, zr], [s * (w - 0.035), Y + 0.75, zr - 0.015], [s * (w - 0.035), yt, zr - 0.07]], 0.032, 8, { suave: 18 });
        O.lathe(NG, s * (w - 0.035), yt - 0.01, zr - 0.07, [[0.03, 0], [0.05, 0.025], [0.025, 0.045], [0.045, 0.085], [0.03, 0.12], [0.012, 0.135], [0.018, 0.155], [0, 0.175]], 10);
        if (fino) for (let i = 0; i < 6; i++) bola('oro', s * (w - 0.035), Y + 0.62 + (i * (alto - 0.72)) / 6, zr + 0.025 - i * 0.01, 0.009, 5);
      }
      // Respaldo: marco, tapizado capitoné en arco y tachuelas
      inclina(0, ya + 0.12, zr, -0.07, 'X', () => {
        const h = alto - 0.62, a = w - 0.07, cima = (u) => h + 0.07 * sin(u * PI);
        const forma = (m2) => [[-a - m2, -m2], [a + m2, -m2], ...Array.from({ length: 13 }, (_, i) => [a + m2 - ((2 * a + 2 * m2) * i) / 12, cima(i / 12) + m2])];
        silueta(NG, forma(0.028), -0.025, 0.012); silueta(NG, forma(-0.05), -0.036, -0.025, { atras: true, color: hx(0xc8b4a4) });
        malla('desp_velo', (u, v) => [-a + 0.015 + (2 * a - 0.03) * u, 0.015 + (cima(u) - 0.03) * v, 0.016 + 0.045 * sqrt(max(0, cj(u, v)))], 10, 12, { color: hx(0xffffff, 0.74) });
        const aroP = forma(0.004); tubo('oro', [...aroP, aroP[0]].map(([u, v]) => [u, v, 0.02]), 0.006, 4);
        if (fino) aroP.forEach(([u, v], i) => { const q = aroP[(i + 1) % aroP.length], l = hypot(q[0] - u, q[1] - v), n = round(l / 0.06); for (let j = 0; j < n; j++) clavo('laton', u + ((q[0] - u) * j) / n, v + ((q[1] - v) * j) / n, 0.027, 0.01); });
        if (cresta) {
          const y0 = h + 0.085, e = cresta, P = (u, v) => [u * a * 1.05, y0 + v * e];
          silueta(NG, [P(-1, -0.02), P(-0.72, 0.06), P(-0.5, 0.045), P(-0.36, 0.13), P(-0.18, 0.12), P(-0.1, 0.2), P(0, 0.23), P(0.1, 0.2), P(0.18, 0.12), P(0.36, 0.13), P(0.5, 0.045), P(0.72, 0.06), P(1, -0.02), P(0.5, -0.02), P(0, 0.01), P(-0.5, -0.02)], -0.03, 0.01);
          for (const s of [-1, 1]) for (const [cu, cv, rr] of [[0.72, 0.035, 0.05], [0.33, 0.085, 0.045]]) { const esp = Array.from({ length: 22 }, (_, i) => { const t2 = i / 21, an = -H + t2 * PI * 3.2, q = rr * e * (1 - 0.7 * t2); return [s * (cu * a * 1.05 + q * cos(an)), y0 + cv * e + q * sin(an), 0.018]; }); tubo(NG, esp, (t2) => 0.017 * (1 - 0.5 * t2), 5, { color: hx(0xfff0dc) }); }
          if (e > 1) poner('d_escudo', 0, y0 + 0.02, -0.02, 0, 0.17); else { poner('d_hojas', 0, y0 + 0.2 * e, -0.01, 0, 0.2 * e, 0.16 * e, 0.16); poner('d_corona', 0, y0 + 0.17 * e, -0.005, 0, 0.17 * e); }
        }
        caja(NG, 0, -0.085, -0.005, 2 * a + 0.04, 0.045, 0.035, { bevel: 0.008, skip: '' });
      });
      if (brazos) for (const s of [-1, 1]) {
        tubo(NG, [[s * (w - 0.035), Y + 0.72, zr], [s * (w + 0.01), Y + 0.685, -0.06], [s * (w + 0.015), Y + 0.665, 0.14], [s * (w + 0.01), Y + 0.675, 0.24], [s * (w + 0.005), Y + 0.63, 0.275], [s * w, Y + 0.6, 0.245], [s * w, Y + 0.625, 0.23]], (t2) => 0.033 - 0.01 * t2 ** 3, 8, { suave: 22 });
        O.lathe(NG, s * (w - 0.03), ya + 0.055, 0.18, [[0.035, 0], [0.02, 0.03], [0.034, 0.08], [0.018, 0.15], [0.03, 0.2], [0.02, 0.22]], 10);
        caja('desp_velo', s * (w + 0.012), Y + 0.693, 0.03, 0.055, 0.022, 0.2, { bevel: 0.01, color: hx(0xffffff, 0.74) });
      }
    });
  }
  { const [x, , z, g] = puestosDespacho.alcalde; silla(x, z, g, { alto: 1.55, ancho: 0.68, cresta: 1.25 }); } // sillón presidencial
  silla(-25.75, -9.05, 0.62, { alto: 1.2, ancho: 0.62, brazos: true, cresta: 0.75 });
  silla(-27.5, -7.05, H - 0.15, { alto: 1.12, cresta: 0.75 }); silla(-27.55, -8.35, H + 0.1, { alto: 1.12, cresta: 0.75 });
  silla(-21.6, -5.0, PI + 0.3, { alto: 1.12, cresta: 0.75 });

  // ---------- Sobre la mesa ----------
  escribania(-25.02, TM, -7.78, H);
  function escribania(x, y, z, giro) {
    O.at(x, y, z, giro, () => {
      // Basa como una muralla de sillares: cuerpo central y baluartes octogonales
      const oct = (px, pz, r) => Array.from({ length: 8 }, (_, i) => [px + r * cos((i + 0.5) * (PI / 4)), pz + r * sin((i + 0.5) * (PI / 4))]);
      const planta = [[[[-0.27, -0.09], [-0.17, -0.135], [0.17, -0.135], [0.27, -0.09], [0.27, 0.05], [0.12, 0.14], [-0.12, 0.14], [-0.27, 0.05]], 0.078],
        [oct(-0.315, 0.02, 0.095), 0.082], [oct(0.315, 0.02, 0.095), 0.082], [oct(-0.185, -0.125, 0.074), 0.086], [oct(0.185, -0.125, 0.074), 0.086], [oct(0, 0.13, 0.066), 0.0815]];
      for (const [p, h] of planta) {
        const m = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length], esc = (f) => p.map(([u, v]) => [m[0] + (u - m[0]) * f, m[1] + (v - m[1]) * f]);
        prisma(PL, esc(1.035), 0.001 + h * 0.02, 0.016 + (h - 0.08) * 0.2, { bisel: 0.005 }); prisma(PL, p, 0.012, h - 0.014, { color: hx(0xc8c8cc), tapa: false }); prisma(PL, esc(1.04), h - 0.016, h, { bisel: 0.006 }); plano(PL, esc(1.042), h - 0.016, { arriba: false });
        // Sillares resaltados en cada lienzo
        const o = area(p.map(([u, v]) => [u, -v])) < 0 ? [...p].reverse() : p;
        o.forEach((a, i) => { const b = o[(i + 1) % o.length], L = hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), nf = 3, hf = (h - 0.03) / nf;
          for (let f = 0; f < nf; f++) { const n = max(1, round(L / 0.036)), a2 = L / n; for (let j = -(f % 2); j < n; j++) { const s0 = max(0, (j + (f % 2) * 0.5) * a2 + 0.0018), s1 = min(L, (j + 1 + (f % 2) * 0.5) * a2 - 0.0018); if (s1 - s0 < 0.008) continue; const u = (s0 + s1) / 2 / L; caja(PL, a[0] + (b[0] - a[0]) * u, 0.0145 + f * hf, a[1] + (b[1] - a[1]) * u, s1 - s0, hf - 0.003, 0.0055, { yaw, bevel: fino ? 0.0022 : 0, skip: 'bn', color: hx(0xffffff, rnd(0.93, 1.08)) }); } } });
      }
      // Torreón estriado: tintero con tapa
      const torreon = (px, py, pz, r, h) => {
        O.lathe(PL, px, py, pz, [[r * 1.45, 0], [r * 1.45, h * 0.04], [r * 1.25, h * 0.07], [r * 1.3, h * 0.11], [r * 1.02, h * 0.14], [r * 1.08, h * 0.17], [r * 0.95, h * 0.18]], fino ? 24 : 12);
        const n = fino ? 16 : 8, sub = 4; malla(PL, (u, v) => { const a = -u * 2 * PI, est = abs(sin(u * n * PI)), rr = r * (1.02 - 0.18 * est) * (1 - 0.06 * v); return [px + rr * cos(a), py + h * (0.18 + 0.52 * v), pz + rr * sin(a)]; }, n * sub, 1, { ao: (u) => 1 - 0.5 * abs(sin(u * n * PI)) });
        O.lathe(PL, px, py, pz, [[r * 0.9, h * 0.7], [r * 1.12, h * 0.72], [r * 1.16, h * 0.77], [r * 1.02, h * 0.785], [r * 1.22, h * 0.81], [r * 1.22, h * 0.84], [r * 0.85, h * 0.855], [r * 0.8, h * 0.9], [r * 0.56, h * 0.945], [r * 0.2, h * 0.96], [r * 0.14, h * 0.985], [r * 0.26, h * 1.01], [r * 0.18, h * 1.04], [0, h * 1.06]], fino ? 24 : 12);
        if (fino) for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; bola(PL, px + r * 1.17 * cos(a), py + h * 0.75, pz + r * 1.17 * sin(a), r * 0.085, 5); }
      };
      for (const s of [-1, 1]) { torreon(s * 0.315, 0.082, 0.02, 0.043, 0.215); torreon(s * 0.185, 0.086, -0.125, 0.035, 0.195); }
      const postes = [[-0.14, 0.085], [0, 0.13], [0.14, 0.085], [0.115, -0.085], [-0.115, -0.085]];
      for (const [px, pz] of postes) torreon(px, 0.0815, pz, 0.0215, 0.118);
      // Cadenas de eslabones entre los torreoncillos y los torreones
      const cadena = (a, b, comba) => { const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = max(4, round(L / (fino ? 0.0125 : 0.025))), P = (t2) => [a[0] + (b[0] - a[0]) * t2, a[1] + (b[1] - a[1]) * t2 - comba * 4 * t2 * (1 - t2), a[2] + (b[2] - a[2]) * t2];
        for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), m = p.map((v, j) => (v + q[j]) / 2), d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), l1 = V(-d.z, 0, d.x).normalize(), l2 = d.clone().cross(l1), lat = i % 2 ? l1 : l2; tubo(PL, Array.from({ length: 7 }, (_, j) => { const an = (j * PI) / 3; return [m[0] + d.x * 0.0085 * cos(an) + lat.x * 0.0048 * sin(an), m[1] + d.y * 0.0085 * cos(an) + lat.y * 0.0048 * sin(an), m[2] + d.z * 0.0085 * cos(an) + lat.z * 0.0048 * sin(an)]; }), 0.0017, 3); } };
      const alto = 0.0815 + 0.118 * 0.83, orden = [[-0.315, 0.082 + 0.215 * 0.8, 0.02], [-0.14, alto, 0.085], [0, alto, 0.13], [0.14, alto, 0.085], [0.315, 0.082 + 0.215 * 0.8, 0.02]];
      for (let i = 0; i < 4; i++) cadena(orden[i], orden[i + 1], 0.035);
      for (const s of [-1, 1]) cadena([s * 0.115, alto, -0.085], [s * 0.14, alto, 0.085], 0.045);
      // Pedestal con coronas de laurel
      const zp = -0.015; O.at(0, 0, zp, 0, () => {
        for (const [w2, y0, h] of [[0.2, 0.078, 0.022], [0.17, 0.1, 0.014], [0.148, 0.114, 0.012]]) caja(PL, 0, y0, 0, w2, h, w2 * 0.85, { bevel: 0.005 });
        caja(PL, 0, 0.126, 0, 0.122, 0.15, 0.104, { bevel: 0.004 });
        for (const [w2, y0, h] of [[0.138, 0.276, 0.012], [0.16, 0.288, 0.014], [0.14, 0.302, 0.012], [0.09, 0.314, 0.018], [0.075, 0.332, 0.008]]) caja(PL, 0, y0, 0, w2, h, w2 * 0.86, { bevel: 0.004 });
        for (const [a, d] of [[0, 0.052], [H, 0.061], [-H, 0.061], [PI, 0.052]]) O.at(0, 0, 0, a, () => {
          for (const [u0, u1, v0, v1] of [[-0.048, 0.048, 0.136, 0.14], [-0.048, 0.048, 0.262, 0.266], [-0.048, -0.044, 0.14, 0.262], [0.044, 0.048, 0.14, 0.262]]) caja(PL, (u0 + u1) / 2, v0, d + 0.002, u1 - u0, v1 - v0, 0.004);
          const rr = 0.033, yc = 0.202; for (const s of [-1, 1]) { tubo('oro', Array.from({ length: 9 }, (_, i) => { const an = -H + s * (i / 8) * 2.75; return [rr * cos(an), yc + rr * sin(an), d + 0.004]; }), 0.0022, 4);
            for (let i = 0; i < (fino ? 9 : 5); i++) { const an = -H + s * ((i + 0.6) / (fino ? 9 : 5)) * 2.7, p = [rr * cos(an), yc + rr * sin(an)], tg = [-sin(an) * s, cos(an) * s]; for (const lado of [-1, 1]) { const nr = [cos(an) * lado, sin(an) * lado], punta = [p[0] + tg[0] * 0.015 + nr[0] * 0.009, p[1] + tg[1] * 0.015 + nr[1] * 0.009]; const q = [[p[0], p[1], d + 0.004], [p[0] + tg[0] * 0.004 + nr[0] * 0.007, p[1] + tg[1] * 0.004 + nr[1] * 0.007, d + 0.008], [punta[0], punta[1], d + 0.006], [p[0] + tg[0] * 0.011 - nr[0] * 0.001, p[1] + tg[1] * 0.011 - nr[1] * 0.001, d + 0.008]]; O.quad('oro', ...(s * lado > 0 ? q : [q[0], q[3], q[2], q[1]]), 1.1); } } }
          for (const s of [-1, 1]) tubo('oro', [[0, yc - rr, d + 0.007], [s * 0.012, yc - rr - 0.016, d + 0.006], [s * 0.022, yc - rr - 0.012, d + 0.005]], 0.0025, 4);
        });
      });
      if (tallas.has('p_minerva')) { tallas.set('d_minerva', tallas.get('p_minerva')); REPETIDAS.d_minerva = [PL, [6], { radio: 0.4 }]; poner('d_minerva', 0, 0.34, zp, 0, 0.27); }
      else minerva(0, 0.34, zp, 0.29);
    });
  }
  // Figura provisional de Minerva (1 de alto, escalada a h)
  function minerva(x, y, z, h) {
    O.at(x, y, z, 0, () => {
      const s = h, P = (u, v, w) => [u * s, v * s, w * s];
      O.lathe(PL, 0, 0, 0, [[0.14, 0], [0.14, 0.03], [0.11, 0.05]].map(([a, b]) => [a * s, b * s]), 14);
      malla(PL, (u, v) => { const a = -u * 2 * PI, rr = (0.15 - 0.075 * v + 0.012 * sin(PI * v)) * (1 + 0.13 * sin(a * 11) * (1 - v)) * s; return [rr * cos(a), (0.04 + 0.52 * v) * s, rr * sin(a) * 0.75]; }, 44, 8, { ao: (u, v) => 0.7 + 0.3 * abs(sin(u * PI * 11 + v)) });
      O.lathe(PL, 0, 0.54 * s, 0, [[0.078, 0], [0.07, 0.06], [0.095, 0.14], [0.085, 0.2], [0.035, 0.235], [0.028, 0.27]].map(([a, b]) => [a * s, b * s]), 14);
      bola(PL, 0, 0.845 * s, 0, 0.052 * s, 12, BL, 1.15); bola(PL, 0, 0.897 * s, -0.018 * s, 0.054 * s, 12, hx(0xc4c4cc), 0.72); for (const u of [-0.018, 0.018]) bola('hierro', u * s, 0.852 * s, 0.049 * s, 0.006 * s, 5); tubo(PL, [P(0, 0.868, 0.052), P(0, 0.832, 0.062)], 0.008 * s, 4);
      tubo(PL, [P(0, 0.91, 0.05), P(0, 0.975, 0.02), P(0, 0.965, -0.05), P(0, 0.9, -0.085)], 0.016 * s, 6, { suave: 8 });
      tubo(PL, [P(-0.075, 0.73, 0), P(-0.17, 0.7, 0.02), P(-0.2, 0.82, 0.04)], 0.024 * s, 6, { suave: 8 }); tubo(PL, [P(-0.2, 0.1, 0.05), P(-0.2, 1.04, 0.04)], 0.009 * s, 5); O.lathe(PL, -0.2 * s, 1.03 * s, 0.04 * s, [[0, 0], [0.025 * s, 0.03 * s], [0, 0.1 * s]], 6);
      tubo(PL, [P(0.075, 0.73, 0), P(0.14, 0.6, 0.03), P(0.13, 0.5, 0.08)], 0.024 * s, 6, { suave: 8 }); O.at(0.15 * s, 0.36 * s, 0.07 * s, 0.5, () => { inclina(0, 0, 0, H, 'X', () => O.lathe(PL, 0, 0, 0, [[0.12 * s, 0], [0.115 * s, 0.015 * s], [0.08 * s, 0.032 * s], [0, 0.04 * s]], 18)); bola('oro', 0, 0, 0.045 * s, 0.025 * s, 8); });
      tubo(PL, [P(-0.07, 0.75, -0.04), P(-0.05, 0.5, -0.12), P(-0.11, 0.08, -0.13)], (t2) => (0.03 + 0.05 * t2) * s, 8, { suave: 10 });
    });
  }
  // Carta, pluma, sobre lacrado, secante
  const hoja = (m, x, y, z, giro, w, d, cl = BL) => O.at(x, y, z, giro, () => O.quad(m, [-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], cl, 1, [[0, 0], [1, 0], [1, 1], [0, 1]]));
  { const [px, , ] = puestosDespacho.alcalde;
    caja('cuero', px - 0.02, TM, -7.3, 0.54, 0.006, 0.38, { yaw: 0.06, bevel: 0.002, color: hx(0x9a5038) });
    malla('desp_carta', (u, v) => { const x = (u - 0.5) * 0.27, z = (0.5 - v) * 0.36, c2 = cos(0.1), s = sin(0.1); return [px + 0.02 + x * c2 + z * s, TM + 0.009 + 0.012 * max(0, u - 0.8) * max(0, 0.3 - v) * 14, -7.31 - x * s + z * c2]; }, 8, 8);
    hoja('desp_carta', px + 0.34, TM + 0.004, -7.34, -0.25, 0.2, 0.27, hx(0xe8e0d0));
    // Pluma estilográfica sobre su bandeja
    O.at(px - 0.4, TM, -7.24, 0.5, () => { caja('laton', 0, 0, 0, 0.07, 0.012, 0.24, { bevel: 0.005 }); tubo('desp_mesa', [[0, 0.022, -0.09], [0, 0.022, 0.06]], 0.0085, 8); tubo('oro', [[0, 0.022, 0.06], [0, 0.022, 0.07]], 0.0095, 8); tubo('oro', [[0, 0.022, 0.07], [0, 0.019, 0.105]], (t2) => 0.007 * (1 - t2) + 0.0006, 6); });
  }
  function sobre(x, y, z, giro) {
    O.at(x, y, z, giro, () => {
      const w = 0.13, d = 0.085, pp = hx(0xeadbb4);
      caja('papel', 0, 0, 0, 2 * w, 0.006, 2 * d, { bevel: 0.001, color: pp });
      const t2 = (a, b, cc, cl, yy) => O.quad('papel', [a[0], yy, a[1]], [b[0], yy, b[1]], [cc[0], yy, cc[1]], [cc[0], yy, cc[1]], cl);
      t2([-w, -d], [-w, d], [0, 0.005], hx(0xe0cfa4), 0.0068); t2([w, d], [w, -d], [0, 0.005], hx(0xdcc89c), 0.0069); t2([-w, d], [w, d], [0, 0.0], hx(0xf0e2bc), 0.0072); t2([w, -d], [-w, -d], [0, 0.022], hx(0xf6eac8), 0.0078);
      for (const [a, b] of [[[-w, -d], [0, 0.022]], [[w, -d], [0, 0.022]]]) tubo('papel', [[a[0], 0.0075, a[1]], [b[0], 0.008, b[1]]], 0.001, 3, { color: hx(0xb89c6c) });
      // Lacre rojo con el sello
      malla('desp_flor', (u, v) => { const a = -u * 2 * PI, r = 0.027 * (1 - v * 0.0) * (1 + 0.1 * sin(a * 5) + 0.06 * sin(a * 9 + 2)) * (1 - v); return [r * cos(a), 0.008 + 0.007 * sin(min(1, v * 2.5) * H), 0.02 + r * sin(a)]; }, 24, 5, { color: hx(0x9c101c) });
      tubo('desp_flor', Array.from({ length: 17 }, (_, i) => [0.016 * cos((i * PI) / 8), 0.0158, 0.02 + 0.016 * sin((i * PI) / 8)]), 0.0024, 4, { color: hx(0xb4182a) });
      for (const [u, v, a, b] of [[0, 0.004, 0.008, 0.012], [-0.006, -0.005, 0.004, 0.006], [0.006, -0.005, 0.004, 0.006]]) caja('desp_flor', u, 0.014, 0.02 + v, a, 0.004, b, { color: hx(0xc02434), bevel: 0.001 });
    });
  }
  sobre(-24.52, TM, -7.33, H + 0.35);
  // Libros encuadernados
  function libro(x, y, z, giro, w, h, d, color) {
    O.at(x, y, z, giro, () => {
      for (const v of [0, h - 0.009]) caja('cuero', 0, v, 0, w, 0.009, d, { bevel: 0.003, color, skip: '' });
      caja('papel', 0.008, 0.008, 0, w - 0.026, h - 0.016, d - 0.018, { color: hx(0xdcc58c), skip: 'tb' });
      caja('cuero', -w / 2 + 0.01, 0.002, 0, 0.02, h - 0.004, d * 0.995, { bevel: 0.008, color, skip: '' });
      for (const q of [-0.32, -0.18, 0.18, 0.32]) caja('oro', -w / 2 + 0.009, 0.001, q * d, 0.022, h - 0.002, 0.007, { skip: '' });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) caja('oro', sx * (w / 2 - 0.02), h - 0.001, sz * (d / 2 - 0.02), 0.026, 0.003, 0.026, {});
      for (const sz of [-1, 1]) { caja('oro', 0.008, h - 0.001, sz * (d / 2 - 0.022), w - 0.09, 0.002, 0.004, {}); caja('oro', sz * (w / 2 - 0.022), h - 0.001, 0, 0.004, 0.002, d - 0.09, {}); }
      O.lathe('oro', 0, h - 0.001, 0, [[0.03, 0], [0.028, 0.003], [0.02, 0.0015], [0, 0.003]], 10);
    });
  }
  libro(-24.62, TM, -8.17, H + 0.2, 0.3, 0.068, 0.4, hx(0x7c1a1c)); libro(-24.64, TM + 0.069, -8.16, H + 0.08, 0.26, 0.055, 0.35, hx(0x6a2a18)); libro(-26.2, TM, -7.2, 0.4, 0.22, 0.045, 0.3, hx(0x24432e));
  // Timbre de latón sobre bandeja ovalada
  O.at(-24.34, TM, -7.77, H, () => {
    const oval = (a, b) => Array.from({ length: 24 }, (_, i) => [a * cos((i * PI) / 12), b * sin((i * PI) / 12)]);
    prisma('laton', oval(0.14, 0.085), 0.008, 0.02, { bisel: 0.005 }); tubo('oro', [...oval(0.137, 0.082), [0.137, 0]].map(([u, v]) => [u, 0.022, v]), 0.005, 5); for (const [u, v] of [[0.1, 0.055], [-0.1, 0.055], [0.1, -0.055], [-0.1, -0.055]]) bola('oro', u, 0.008, v, 0.011, 6);
    O.lathe('laton', 0, 0.02, 0, [[0.06, 0], [0.065, 0.012], [0.058, 0.016], [0.055, 0.03], [0.045, 0.052], [0.028, 0.065], [0.012, 0.069], [0.01, 0.078], [0.018, 0.088], [0.008, 0.098], [0, 0.104]], 22); tubo('oro', Array.from({ length: 17 }, (_, i) => [0.059 * cos((i * PI) / 8), 0.036, 0.059 * sin((i * PI) / 8)]), 0.0035, 4);
  });
  // Lámpara de mesa de latón con globo
  { const x = -26.5, z = -8.12;
    O.lathe('laton', x, TM, z, [[0.11, 0], [0.11, 0.015], [0.08, 0.025], [0.085, 0.04], [0.035, 0.065], [0.018, 0.1], [0.03, 0.14], [0.015, 0.18], [0.014, 0.33], [0.03, 0.35], [0.018, 0.37], [0.06, 0.4], [0.075, 0.43], [0.06, 0.435]], 18);
    O.lathe('globo', x, TM + 0.52, z, Array.from({ length: 15 }, (_, i) => [0.105 * sin((i * PI) / 14), -0.105 * cos((i * PI) / 14)]), 24); O.lathe('laton', x, TM + 0.61, z, [[0.05, 0], [0.045, 0.012], [0.015, 0.025], [0.012, 0.06], [0, 0.07]], 10); }
  // Carpeta y tintero suelto
  caja('cuero', -26.25, TM, -7.85, 0.3, 0.02, 0.4, { yaw: -0.3, bevel: 0.004, color: hx(0x5a1a20) }); hoja('desp_carta', -26.24, TM + 0.022, -7.85, -0.42, 0.22, 0.3);

  // ---------- Aparador de nogal (pared del fondo) ----------
  function aparador(x, w) {
    const z = D.z0, f = z + 0.56, h = 0.98;
    caja(NG, x, Y, z + 0.29, w + 0.04, 0.1, 0.57, { bevel: 0.015 }); caja(NG, x, Y + 0.1, z + 0.28, w - 0.06, h - 0.2, 0.52, { bevel: 0.008, skip: 'bn' }); caja(NG, x, Y + h - 0.1, z + 0.29, w, 0.06, 0.56, { bevel: 0.012 });
    caja('marmolI', x, Y + h - 0.04, z + 0.3, w + 0.1, 0.04, 0.62, { bevel: 0.012, color: hx(0xd8c8b8) });
    const n = round(w / 0.6), a = (w - 0.12) / n;
    for (let i = 0; i < n; i++) O.at(x - w / 2 + 0.06 + (i + 0.5) * a, 0, f - 0.02, 0, () => {
      caja(NG, 0, Y + h - 0.3, 0.006, a - 0.07, 0.15, 0.016, { bevel: 0.006, skip: 'n', color: hx(0xfff0e0) }); bola('laton', 0, Y + h - 0.225, 0.028, 0.017, 8);
      const pa = a - 0.07; caja(NG, 0, Y + 0.14, 0.006, pa, 0.48, 0.016, { bevel: 0.007, skip: 'n' }); caja(NG, 0, Y + 0.21, 0.018, pa - 0.14, 0.34, 0.012, { bevel: 0.008, skip: 'n', color: hx(0xfff4e8) });
      tubo(NG, [[-pa / 2 + 0.07, Y + 0.55, 0.02], [0, Y + 0.585, 0.024], [pa / 2 - 0.07, Y + 0.55, 0.02]], 0.012, 5, { suave: 8 }); bola('laton', pa / 2 - 0.05, Y + 0.38, 0.028, 0.013, 6);
    });
    for (let i = 0; i <= n; i++) O.lathe(NG, x - w / 2 + 0.06 + i * a, Y + 0.12, f - 0.01, [[0.03, 0], [0.018, 0.04], [0.026, 0.07], [0.02, 0.6], [0.03, 0.66], [0.018, 0.72], [0.03, 0.75]], 10);
    // Copete y pilastras sobre el aparador
    for (const s of [-1, 1]) { const px = x + s * (w / 2 + 0.12); caja(NG, px, Y, z + 0.07, 0.2, CORNISA - Y, 0.11, { bevel: 0.02, skip: 'bn' }); for (const y of [FRISO, CORNISA - 0.22]) caja(NG, px, y, z + 0.09, 0.27, 0.14, 0.16, { bevel: 0.03, skip: 'n' }); for (const q of [-0.05, 0, 0.05]) caja(NG, px + q, FRISO + 0.2, z + 0.13, 0.024, CORNISA - FRISO - 0.5, 0.016, { bevel: 0.006, skip: 'bn' }); }
  }
  aparador(-26.75, 2.3);
  const enc = Y + 0.98;
  // Jarrón dorado con flores
  function florero(x, y, z) {
    O.lathe('oro', x, y, z, [[0.07, 0], [0.072, 0.015], [0.035, 0.035], [0.028, 0.06], [0.07, 0.09], [0.11, 0.17], [0.115, 0.23], [0.085, 0.29], [0.055, 0.32], [0.06, 0.35], [0.09, 0.38], [0.08, 0.385]], 20);
    for (const s of [-1, 1]) tubo('oro', [[x + s * 0.06, y + 0.32, z], [x + s * 0.15, y + 0.3, z], [x + s * 0.15, y + 0.2, z], [x + s * 0.105, y + 0.17, z]], 0.012, 6, { suave: 10 });
    bola('plata', x, y + 0.2, z + 0.112, 0.03, 8);
    const n = fino ? 30 : 14;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, q = sqrt((i + 0.5) / n), px = x + 0.27 * q * cos(a), pz = z + 0.17 * q * sin(a) + 0.02, py = y + 0.7 - 0.2 * q * q + rnd(-0.04, 0.06), cl = hx([0xb01428, 0x8c0c20, 0xf0e8dc, 0xc42838, 0xf4eee4][i % 5]);
      tubo('desp_hoja', [[x, y + 0.33, z], [(x + px) / 2, (y + 0.4 + py) / 2, (z + pz) / 2], [px, py, pz]], 0.004, 3, { color: hx(0x3a5a28) });
      O.at(px, py, pz, rnd(-0.5, 0.5), () => inclina(0, 0, 0, 0.5 + q * 0.5 * sin(a), 'X', () => { for (const [r, h, m2] of [[0.05, 0.012, 8], [0.033, 0.026, 6], [0.018, 0.032, 5]]) for (let j = 0; j < m2; j++) { const b = (j * 2 * PI) / m2 + h * 50, P = (rr, an, yy) => [rr * cos(an), yy, rr * sin(an)]; O.quad('desp_flor', [0, 0, 0], P(r, b - 2.5 / m2, h), P(r * 1.15, b, h * 1.4), P(r, b + 2.5 / m2, h), cl, [0.6, 1, 1, 1]); } bola('desp_flor', 0, 0.02, 0, 0.011, 6, hx(i % 5 > 1 && i % 2 === 0 ? 0xe8b030 : 0x70081a)); }));
    }
    for (let i = 0; i < (fino ? 26 : 12); i++) { const a = i * 2.4 + 1, r = rnd(0.09, 0.3), h = rnd(0.42, 0.66), p = [x + r * cos(a), y + h, z + r * 0.6 * sin(a)], o = [x + 0.03 * cos(a), y + 0.36, z + 0.02 * sin(a)], m = o.map((v, j) => (v + p[j]) / 2), l = [-sin(a) * 0.045, 0, cos(a) * 0.035]; O.quad('desp_hoja', o, [m[0] - l[0], m[1], m[2] - l[2]], p, [m[0] + l[0], m[1] + 0.02, m[2] + l[2]], hx(0x3c6430, rnd(0.8, 1.15)), [0.5, 0.9, 1, 0.9]); }
  }
  florero(-26.0, enc, D.z0 + 0.3);
  // Libros apilados y en atril
  libro(-26.65, enc, D.z0 + 0.3, H + 0.15, 0.24, 0.05, 0.32, hx(0x1e3a2c)); libro(-26.64, enc + 0.051, D.z0 + 0.31, H - 0.08, 0.22, 0.045, 0.3, hx(0x7c1a1c)); libro(-26.66, enc + 0.097, D.z0 + 0.29, H + 0.02, 0.19, 0.04, 0.26, hx(0x8a5a20));
  // Reloj de sobremesa
  O.at(-27.25, enc, D.z0 + 0.28, 0, () => {
    caja('marmolN', 0, 0, 0, 0.36, 0.05, 0.16, { bevel: 0.012 }); for (const s of [-1, 1]) { bola('oro', s * 0.14, 0.01, 0.06, 0.02, 8); O.lathe('oro', s * 0.12, 0.05, 0.02, [[0.022, 0], [0.012, 0.02], [0.016, 0.21], [0.026, 0.23], [0.01, 0.26], [0.018, 0.28], [0, 0.31]], 10); }
    caja('marmolN', 0, 0.05, -0.01, 0.18, 0.2, 0.11, { bevel: 0.01 }); inclina(0, 0.15, 0.047, H, 'X', () => { O.lathe('oro', 0, 0, 0, [[0.075, 0], [0.072, 0.014], [0.06, 0.016], [0.058, 0.008]], 24); O.lathe('esfera', 0, 0, 0, [[0.058, 0.009], [0, 0.01]], 24, { color: 0.55 }); });
    for (let i = 0; i < 12; i++) caja('hierro', 0.047 * sin((i * PI) / 6), 0.147 + 0.047 * cos((i * PI) / 6), 0.059, 0.005, 0.008, 0.002, {});
    for (const [a, l] of [[-0.95, 0.03], [1.05, 0.044]]) inclina(0, 0.15, 0.061, a, 'Z', () => caja('hierro', 0, -0.005, 0, 0.005, l, 0.002, {}));
    caja('marmolN', 0, 0.25, -0.01, 0.23, 0.03, 0.13, { bevel: 0.008 }); O.lathe('oro', 0, 0.28, -0.01, [[0.06, 0], [0.03, 0.02], [0.045, 0.05], [0.05, 0.075], [0.02, 0.095], [0.008, 0.12], [0, 0.135]], 14);
  });

  // ---------- Librería (pared norte) ----------
  { const x0 = -25.35, x1 = -22.55, w = x1 - x0, xm = (x0 + x1) / 2, fondo = 0.4;
    O.at(xm, 0, ZN, PI, () => { // local: +z hacia la sala
      const z = fondo / 2;
      caja(NG, 0, Y, z + 0.02, w + 0.12, 0.14, fondo + 0.06, { bevel: 0.02 }); caja(NG, 0, Y + 0.14, z + 0.02, w, 0.66, fondo + 0.04, { bevel: 0.01, skip: 'bn' });
      for (let i = 0; i < 4; i++) { const u = -w / 2 + ((i + 0.5) * w) / 4; caja(NG, u, Y + 0.2, fondo + 0.045, w / 4 - 0.12, 0.52, 0.016, { bevel: 0.007, skip: 'n' }); caja(NG, u, Y + 0.28, fondo + 0.056, w / 4 - 0.28, 0.36, 0.012, { bevel: 0.009, skip: 'n', color: hx(0xfff4e8) }); bola('laton', u + (i % 2 ? -1 : 1) * (w / 8 - 0.09), Y + 0.46, fondo + 0.07, 0.016, 6); }
      caja(NG, 0, Y + 0.8, z + 0.04, w + 0.08, 0.06, fondo + 0.1, { bevel: 0.016 });
      O.quad(NG, [-w / 2, Y + 0.86, 0.03], [w / 2, Y + 0.86, 0.03], [w / 2, Y + 3.05, 0.03], [-w / 2, Y + 3.05, 0.03], 0.55, [0.8, 0.8, 0.6, 0.6]);
      for (const u of [-w / 2 + 0.05, -w / 6, w / 6, w / 2 - 0.05]) { caja(NG, u, Y + 0.86, z, 0.09, 2.2, fondo, { bevel: 0.01, skip: 'bn' }); O.lathe(NG, u, Y + 0.9, fondo + 0.012, [[0.032, 0], [0.02, 0.05], [0.028, 0.09], [0.022, 1.95], [0.032, 2.02], [0.018, 2.08], [0.036, 2.12]], 8); }
      for (let f = 0; f <= 5; f++) { const y = Y + 0.86 + f * 0.43; if (f) caja(NG, 0, y - 0.03, z, w - 0.04, 0.032, fondo - 0.04, { bevel: 0.005, skip: 'n' }); if (f === 5) break;
        for (let i = 0; i < 3; i++) { let u = -w / 2 + 0.11 + (i * w) / 3; const fin = -w / 2 + (w * (i + 1)) / 3 - 0.07;
          while (u < fin - 0.02) { const a = rnd(0.028, 0.062), h = rnd(0.25, 0.36), cl = hx([0x6e1a1c, 0x21422e, 0x1e2c4c, 0x7a4a22, 0x4a1c14, 0x8a6a34, 0x2c1c18][floor(rnd(0, 6.99))], rnd(1.25, 1.6)); if (u + a > fin) break;
            if (rnd() < 0.04) { u += 0.07; continue; }
            const zf = rnd(0.3, 0.35); caja('cuero', u + a / 2, y + 0.002, zf - 0.09, a - 0.004, h, 0.18, { color: cl, skip: 'bn' });
            for (const q of [0.14, 0.72, 0.84]) { const y0 = y + h * q, u0 = u + 0.007, u1 = u + a - 0.007, zz = zf + 0.001; O.quad('oro', [u0, y0, zz], [u1, y0, zz], [u1, y0 + 0.008, zz], [u0, y0 + 0.008, zz], 0.85); } u += a; } } }
      // Cornisa y copete
      caja(NG, 0, Y + 3.01, z + 0.02, w + 0.04, 0.12, fondo + 0.04, { bevel: 0.015, skip: 'n' }); O.sweep(NG, linePath([[-w / 2 - 0.04, fondo + 0.04], [w / 2 + 0.04, fondo + 0.04]]), Y + 3.13, [[0, 0, 0.6], [0.02, 0.03], [0.07, 0.07], [0.09, 0.1], [0.09, 0.13], [-0.45, 0.14]]);
      silueta(NG, [[-0.7, Y + 3.27], [-0.35, Y + 3.34], [-0.15, Y + 3.5], [0, Y + 3.54], [0.15, Y + 3.5], [0.35, Y + 3.34], [0.7, Y + 3.27]], fondo - 0.02, fondo + 0.05, { atras: false }); bola('oro', 0, Y + 3.37, fondo + 0.06, 0.06, 10);
      for (const s of [-1, 1]) O.lathe(NG, s * (w / 2 - 0.05), Y + 3.27, fondo - 0.05, [[0.06, 0], [0.03, 0.04], [0.07, 0.11], [0.04, 0.18], [0.012, 0.2], [0, 0.25]], 10);
    });
  }
  // Teléfono de pared de época
  O.at(-26.3, 0, ZN, PI, () => {
    const y = Y + 1.2;
    caja(NG, 0, y, 0.018, 0.27, 0.62, 0.035, { bevel: 0.012 }); caja(NG, 0, y + 0.2, 0.09, 0.22, 0.28, 0.11, { bevel: 0.014, skip: 'n' }); caja(NG, 0, y + 0.48, 0.1, 0.25, 0.04, 0.14, { bevel: 0.012 }); silueta(NG, [[-0.11, y + 0.62], [-0.05, y + 0.68], [0, y + 0.7], [0.05, y + 0.68], [0.11, y + 0.62]], 0.001, 0.035, { atras: false });
    for (const s of [-1, 1]) inclina(s * 0.05, y + 0.57, 0.045, H, 'X', () => O.lathe('laton', 0, 0, 0, [[0.044, 0], [0.04, 0.018], [0.02, 0.034], [0, 0.037]], 14)); tubo('laton', [[0, y + 0.53, 0.06], [0, y + 0.57, 0.08]], 0.005, 5);
    inclina(0, y + 0.33, 0.145, H - 0.15, 'X', () => O.lathe('hierro', 0, 0, 0, [[0.028, 0], [0.018, 0.02], [0.022, 0.06], [0.048, 0.095], [0.035, 0.085]], 14));
    tubo('laton', [[0.11, y + 0.3, 0.08], [0.17, y + 0.3, 0.08], [0.19, y + 0.26, 0.11]], 0.008, 6); bola(NG, 0.19, y + 0.26, 0.11, 0.022, 8); // manivela
    tubo('laton', [[-0.11, y + 0.4, 0.08], [-0.16, y + 0.4, 0.08], [-0.17, y + 0.43, 0.09]], 0.008, 6);
    O.lathe('hierro', -0.175, y + 0.24, 0.09, [[0.034, 0], [0.03, 0.02], [0.016, 0.045], [0.014, 0.14], [0.022, 0.17], [0, 0.185]], 12);
    tubo('hierro', [[-0.175, y + 0.24, 0.09], [-0.2, y - 0.05, 0.11], [-0.09, y - 0.16, 0.09], [-0.03, y + 0.02, 0.05]], 0.006, 5, { suave: 22 });
  });

  // ---------- Globo terráqueo ----------
  { const x = -28.55, z = -5.3, y = Y + 0.98, r = 0.25;
    for (let i = 0; i < 3; i++) { const a = (i * 2 * PI) / 3; tubo(NG, [[x + 0.26 * cos(a), Y, z + 0.26 * sin(a)], [x + 0.2 * cos(a), Y + 0.08, z + 0.2 * sin(a)], [x + 0.07 * cos(a), Y + 0.2, z + 0.07 * sin(a)], [x + 0.03 * cos(a), Y + 0.36, z + 0.03 * sin(a)]], 0.028, 7, { suave: 10 }); }
    O.lathe(NG, x, Y + 0.28, z, [[0.06, 0], [0.04, 0.06], [0.06, 0.14], [0.03, 0.22], [0.045, 0.4], [0.02, 0.43]], 14);
    const inc = 0.41; malla('desp_globo', (u, v) => { const lon = u * 2 * PI + 1.2, lat = (v - 0.5) * PI * 0.999, p = V(r * cos(lat) * sin(lon), r * sin(lat), r * cos(lat) * cos(lon)); p.applyAxisAngle(V(0, 0, 1), inc); return [x + p.x, y + p.y, z + p.z]; }, fino ? 36 : 18, fino ? 20 : 10);
    tubo('laton', Array.from({ length: 25 }, (_, i) => { const a = -H + (i / 24) * PI * 1.12 - 0.19; return [x - (r + 0.035) * cos(a) * cos(inc) - (r + 0.035) * sin(a) * sin(inc), y - (r + 0.035) * cos(a) * sin(inc) + (r + 0.035) * sin(a) * cos(inc), z]; }), 0.012, 6);
    tubo('laton', [[x + (r + 0.05) * sin(inc), y - (r + 0.05) * cos(inc), z], [x, Y + 0.7, z]], 0.014, 6); bola('oro', x - (r + 0.055) * sin(inc), y + (r + 0.055) * cos(inc), z, 0.022, 8);
  }

  // ---------- Estandarte con el escudo ----------
  { const e = (VENT.ejes[1] + VENT.ejes[2]) / 2, p = arco(e, 3.22);
    O.at(p[0], 0, p[1], e + PI, () => {
      O.lathe(NG, 0, Y, 0, [[0.16, 0], [0.16, 0.04], [0.09, 0.07], [0.05, 0.14], [0.03, 0.2]], 16);
      tubo('laton', [[0, Y + 0.18, 0], [0, Y + 3.62, 0]], 0.022, 10); tubo('laton', [[-0.43, Y + 3.4, 0.03], [0.43, Y + 3.4, 0.03]], 0.016, 8); for (const s of [-1, 1]) bola('oro', s * 0.45, Y + 3.4, 0.03, 0.035, 8);
      bola('oro', 0, Y + 3.66, 0, 0.05, 10); silueta('oro', [[0, Y + 3.95], [0.06, Y + 3.8], [0.02, Y + 3.7], [-0.02, Y + 3.7], [-0.06, Y + 3.8]], -0.008, 0.008);
      const paño = (u, v) => [-0.39 + 0.78 * u + 0.015 * sin(v * 7) * (1 - v), Y + 1.78 + 1.6 * v - (v < 0.001 ? 0 : 0), 0.05 + 0.04 * sin(u * PI * 5 + 0.6) * (1 - v * 0.75)];
      malla('desp_estandarte', paño, 26, 20, { ao: (u, v) => 0.82 + 0.18 * sin(u * PI * 5 + 1.6) });
      for (let i = 0; i < (fino ? 46 : 20); i++) { const u = (i + 0.5) / (fino ? 46 : 20), q = paño(u, 0); tubo('oro', [[q[0], q[1] + 0.005, q[2]], [q[0], q[1] - 0.09, q[2]]], (s) => 0.006 + 0.005 * s, 4); }
      for (const s of [-1, 1]) { tubo('oro', [[s * 0.42, Y + 3.4, 0.05], [s * 0.45, Y + 3.0, 0.09], [s * 0.42, Y + 2.72, 0.09]], 0.008, 5, { suave: 8 }); O.lathe('oro', s * 0.42, Y + 2.58, 0.09, [[0.04, 0], [0.03, 0.06], [0.012, 0.11], [0.022, 0.13], [0, 0.15]], 10); }
    });
  }

  // ---------- Puerta de cuarterones (pared este) ----------
  { const p = W(puerta.s, 0);
    O.at(p[0], 0, p[2], -H, () => {
      const cl = hx(0xf0e0d0);
      for (const s of [-1, 1]) { caja(NG, s * 0.93, Y, 0.05, 0.16, 3.15, 0.1, { bevel: 0.02, color: cl, skip: 'bn' }); caja(NG, s * 0.93, Y, 0.07, 0.2, 0.26, 0.14, { bevel: 0.02, skip: 'bn' }); }
      caja(NG, 0, Y + 3.15, 0.055, 2.06, 0.18, 0.11, { bevel: 0.02, color: cl, skip: 'n' }); caja(NG, 0, Y + 3.33, 0.05, 1.96, 0.2, 0.1, { bevel: 0.01, skip: 'n' }); caja(NG, 0, Y + 3.53, 0.09, 2.2, 0.08, 0.18, { bevel: 0.025, color: cl, skip: 'n' }); bola('oro', 0, Y + 3.43, 0.11, 0.055, 10);
      for (const s of [-1, 1]) { const u = s * 0.425; caja(NG, u, Y, 0.012, 0.835, 3.14, 0.024, { bevel: 0.006, skip: 'bn' }); for (const [y, h] of [[0.2, 0.72], [1.08, 0.42], [1.66, 1.32]]) { caja(NG, u, Y + y, 0.03, 0.62, h, 0.03, { bevel: 0.014, skip: 'n', color: cl }); caja(NG, u, Y + y + 0.08, 0.05, 0.44, h - 0.16, 0.022, { bevel: 0.016, skip: 'n' }); } bola('laton', s * 0.08, Y + 1.04, 0.09, 0.035, 10); caja('laton', s * 0.08, Y + 0.93, 0.028, 0.06, 0.2, 0.012, { bevel: 0.004 }); }
    });
  }
  // ---------- Cuadro del puerto con marco dorado ----------
  O.at(-22.6, 0, D.z0, 0, () => {
    const w = 0.8, y0 = Y + 2.0, y1 = Y + 3.1;
    O.quad('desp_cuadro', [-w, y0, 0.03], [w, y0, 0.03], [w, y1, 0.03], [-w, y1, 0.03], 1, 1, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    for (const [m, g, z] of [[0.05, 0.1, 0.07], [0.0, 0.05, 0.09]]) { caja('oro', 0, y0 - g - m + 0.01, z / 2, 2 * w + 2 * (g + m), g, z, { bevel: 0.022 }); caja('oro', 0, y1 + m - 0.01, z / 2, 2 * w + 2 * (g + m), g, z, { bevel: 0.022 }); for (const s of [-1, 1]) caja('oro', s * (w + m + g / 2 - 0.01), y0 - m, z / 2, g, y1 - y0 + 2 * m, z, { bevel: 0.022, skip: '' }); }
    for (const [u, y] of [[-w - 0.07, y0 - 0.07], [w + 0.07, y0 - 0.07], [-w - 0.07, y1 + 0.07], [w + 0.07, y1 + 0.07], [0, y1 + 0.13]]) bola('oro', u, y, 0.09, 0.06, 8);
  });
  // ---------- Apliques de latón ----------
  function aplique(s, y = Y + 2.35) {
    const p = W(s, 0), q = W(s, 0, 1);
    O.at(p[0], 0, p[2], Math.atan2(q[0] - p[0], q[2] - p[2]), () => {
      silueta('laton', Array.from({ length: 16 }, (_, i) => [0.075 * cos((i * PI) / 8), y + 0.13 * sin((i * PI) / 8)]), 0.004, 0.025, { atras: false }); bola('oro', 0, y, 0.035, 0.035, 8);
      for (const l of [-1, 1]) { tubo('laton', [[0, y - 0.01, 0.03], [l * 0.08, y - 0.11, 0.1], [l * 0.18, y - 0.07, 0.15], [l * 0.19, y + 0.05, 0.16]], 0.01, 6, { suave: 14 }); O.lathe('laton', l * 0.19, y + 0.05, 0.16, [[0.012, 0], [0.045, 0.02], [0.028, 0.035]], 10); bola('globo', l * 0.19, y + 0.135, 0.16, 0.058, 12); }
    });
  }
  aplique(camino[0].s + (-28.55 - Q0[0])); aplique(camino[0].s + (-24.5 - Q0[0])); aplique(camino[0].s + (-20.7 - Q0[0])); aplique(puerta.s - 2.1); aplique(puerta.s + 2.1); aplique(camino[2].s + (-20.9 - D.x1) * -1); aplique(camino[2].s + (D.x1 - -27.2));
  return {};
}
