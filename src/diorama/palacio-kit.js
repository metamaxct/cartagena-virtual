// Piezas de fachada que comparten todos los paños del Palacio: vanos, balaustradas, molduras, pilastras y piezas repetidas.
import * as T from '../../vendor/three.module.js';
import { Obra, dice, linePath } from './obra.js';
import { taller, col } from './orden.js';
import { alt, MEDIO_FIN } from './palacio-datos.js';
const { sin, cos, PI, max, min, round, abs, hypot } = Math, H = PI / 2;
export { col, linePath };

// Perfiles [[salida, altura, sombra?]…] para O.sweep o linea
export const perfil = {
  imposta: (h = 0.45, s = 0.3) => [[0, 0, 0.6], [0.06 * s, h * 0.1], [0.3 * s, h * 0.22, 0.75], [0.3 * s, h * 0.36, 0.6], [0.8 * s, h * 0.5, 0.8], [0.8 * s, h * 0.72], [s, h * 0.86], [s, h], [-0.12, h]],
  cornisa: (h = 1.05, s = 0.75) => [[0, 0, 0.7], [0.03, 0.02], [0.03, h * 0.1], [0, h * 0.12, 0.8], [0, h * 0.42, 0.55], [0.1 * s, h * 0.46], [0.16 * s, h * 0.54, 0.6], [0.16 * s, h * 0.6, 0.5], [0.86 * s, h * 0.64, 0.7], [0.86 * s, h * 0.8], [0.93 * s, h * 0.84], [s, h * 0.95], [s, h], [-0.5, h]],
  marco: [[0, 0, 0.6], [0.05, 0.0], [0.05, 0.05], [0.09, 0.07], [0.09, 0.13], [0.12, 0.15], [0.12, 0.2], [0, 0.2]],
  zocalo: [[0.12, 0, 0.6], [0.12, 0.5], [0.06, 0.58], [0.06, 0.74], [0, 0.8]],
};
// Geometrías repetidas que no necesitan talla. Unidad: 1 m de alto salvo que se diga.
export function prototipos() {
  const mapa = new Map(), hace = (n, ...fns) => mapa.set(n, fns.map((fn) => { const O = new Obra(), g = new T.Group(); fn(O); O.meshes({ x: { userData: {} } }, g); return g.children[0].geometry; }));
  const bal = [[0.2, 0], [0.2, 0.07], [0.13, 0.09], [0.1, 0.13], [0.17, 0.24], [0.2, 0.34], [0.16, 0.46], [0.09, 0.64], [0.08, 0.76], [0.13, 0.8], [0.1, 0.84], [0.17, 0.91], [0.2, 0.93], [0.2, 1]];
  hace('p_balaustre', (O) => O.lathe('x', 0, 0, 0, bal, 10), (O) => O.lathe('x', 0, 0, 0, [bal[0], [0.12, 0.1], bal[5], bal[8], bal[13]], 5));
  // Fuste estriado: diámetro 1 y alto 1, con ligero éntasis
  const fuste = (est, sub, tr) => (O) => { const l = O.lot('x'), w = new T.Color(1, 1, 1), n = est * sub; for (let j = 0; j <= tr; j++) { const t = j / tr, R = 0.5 * (1 - 0.15 * t ** 1.8); for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, f = (i / sub) % 1, h = sub > 2 ? sin(PI * f) : 0, r = R * (1 - 0.1 * h), s = sub > 2 ? cos(PI * f) * 0.9 : 0; O.vert(l, sin(a) * r, t, cos(a) * r, sin(a) + cos(a) * s, 0.02, cos(a) - sin(a) * s, w, 1 - 0.45 * h, a, t); } } for (let j = 0; j < tr; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; l.i.push(a, a + 1, b + 1, a, b + 1, b); } };
  hace('p_fuste', fuste(22, 5, 6), fuste(22, 2, 2), fuste(12, 1, 1));
  hace('p_urna', (O) => O.lathe('x', 0, 0, 0, [[0.2, 0], [0.2, 0.08], [0.09, 0.13], [0.07, 0.2], [0.2, 0.3], [0.27, 0.45], [0.27, 0.55], [0.17, 0.63], [0.2, 0.68], [0.13, 0.76], [0.05, 0.84], [0.07, 0.9], [0, 1]], 18), (O) => O.lathe('x', 0, 0, 0, [[0.2, 0], [0.07, 0.2], [0.27, 0.5], [0.17, 0.63], [0, 1]], 7));
  // Palmeta de alero: abanico redondeado, apoyada en y = 0 y mirando a +Z
  const palma = (m) => (O) => { const w = 1; for (let i = 0; i < m; i++) { const a = PI * (i / m), b = PI * ((i + 1) / m), c = (a + b) / 2, p = (r, t, z) => [0.34 * r * cos(t), 0.3 + 0.62 * r * sin(t), z]; O.quad('x', p(0.18, b, 0.12), p(0.18, a, 0.12), p(1, a, 0.03), p(1.06, c, 0.09), w, [0.7, 0.7, 0.8, 1]); O.quad('x', p(0.18, b, 0.12), p(1.06, c, 0.09), p(1, b, 0.03), p(0.18, b, 0.12), w, [0.7, 1, 0.8, 0.7]); O.quad('x', p(1, b, 0.03), p(1, a, 0.03), p(0.9, a, -0.12), p(0.9, b, -0.12), w, 0.8); } O.box('x', 0, 0, -0.02, 0.62, 0.3, 0.24, { bevel: 0.04 }); };
  hace('p_palmeta', palma(9), palma(3));
  // Ménsula en ese para cornisas y balcones: 1 de alto, 1 de vuelo hacia +Z, 0,45 de ancho, con el tablero arriba (y = 1)
  const men = (m) => (O) => { const pts = []; for (let i = 0; i <= m; i++) { const t = i / m; pts.push([0.16 + 0.8 * t ** 1.7 + 0.1 * sin(t * PI * 2), t]); } for (const x of [-1, 1]) for (let i = 0; i < m; i++) { const [a, y] = pts[i], [b, v] = pts[i + 1], q = [[0.2 * x, y, 0], [0.2 * x, y, a], [0.2 * x, v, b], [0.2 * x, v, 0]]; O.quad('x', ...(x < 0 ? q : q.reverse()), 1, 0.75); } for (let i = 0; i < m; i++) { const [a, y] = pts[i], [b, v] = pts[i + 1]; for (const [u0, u1, d0, d1] of [[-0.2, -0.1, 0, 0.05], [-0.1, 0.1, 0.05, 0.05], [0.1, 0.2, 0.05, 0]]) O.quad('x', [u0, y, a + d0], [u1, y, a + d1], [u1, v, b + d1], [u0, v, b + d0], 1, 0.7 + 0.3 * (i / m)); } if (m > 5) for (const [y, z, r] of [[0.16, 0.2, 0.15], [0.84, 0.78, 0.17]]) for (const x of [-1, 1]) O.at(0.2 * x, y, z, x * H, () => { for (let i = 0; i < 12; i++) { const a = (i * PI) / 6, b = a + PI / 6; O.quad('x', [0, 0, 0.05], [r * cos(a), r * sin(a), 0.03], [r * cos(b), r * sin(b), 0.03], [0, 0, 0.05], 1.05, [1, 0.6, 0.6, 1]); } }); };
  hace('p_mensula', men(12), men(3));
  return mapa;
}
// Material y distancias (m) a las que cada pieza baja de detalle
export const REPETIDAS = {
  p_balaustre: ['marmolB', [11], { radio: 0.6 }], p_fuste: ['marmolB', [16, 60], { radio: 4 }], p_urna: ['marmolB', [16], { radio: 1.2 }], p_palmeta: ['marmolB', [16], { radio: 0.8 }], p_mensula: ['marmolB', [13], { radio: 0.8 }],
};

// O: Obra de la parte; piezas: sus listas; devuelve el taller clásico ampliado
export function kit(O, piezas, det, semilla = 1907) {
  const rnd = dice(semilla), k = taller(O, piezas, rnd, det), { poner, tono, linea, inclina } = k, fino = det > 0.5;
  // Paño liso entre x0 y x1, y0 e y1, en el plano z; uv continua para que casen los sillares.
  const pano = (mat, x0, x1, y0, y1, z = 0, c = 1, ao = 1) => { if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3) O.quad(mat, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], c, ao, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); };
  // Paño con un hueco (adintelado, o de medio punto si «arco»); fondo es el grueso de la jamba.
  function hueco(mat, x0, x1, y0, y1, { x = (x0 + x1) / 2, w, a, b, arco = false, z = 0, fondo = 0.4, jamba = 'marmolB', n = 14 }) {
    const l = x - w / 2, r = x + w / 2, R = w / 2; pano(mat, x0, l, y0, y1, z); pano(mat, r, x1, y0, y1, z); pano(mat, l, r, y0, a, z);
    const J = (p, q, s, t, ao = [0.85, 0.35, 0.35, 0.85]) => O.quad(jamba, p, q, s, t, 1, ao);
    J([l, a, z], [l, a, z - fondo], [l, b, z - fondo], [l, b, z]); J([r, a, z - fondo], [r, a, z], [r, b, z], [r, b, z - fondo], [0.35, 0.85, 0.85, 0.35]); J([l, a, z], [r, a, z], [r, a, z - fondo], [l, a, z - fondo], [0.95, 0.95, 0.5, 0.5]);
    if (!arco) { pano(mat, l, r, b, y1, z); J([l, b, z - fondo], [r, b, z - fondo], [r, b, z], [l, b, z], [0.3, 0.3, 0.7, 0.7]); return; }
    for (let i = 0; i < n; i++) { const A = PI - (PI * i) / n, B = PI - (PI * (i + 1)) / n, p = [x + R * cos(A), b + R * sin(A)], q = [x + R * cos(B), b + R * sin(B)]; O.quad(mat, [...p, z], [...q, z], [q[0], y1, z], [p[0], y1, z], 1, 1, [p, q, [q[0], y1], [p[0], y1]]); J([...p, z - fondo], [...q, z - fondo], [...q, z], [...p, z], [0.3, 0.3, 0.7, 0.7]); }
  }
  // Moldura alrededor de un hueco (jambas, dintel o arco); e: ancho, s: salida
  function marco(x, w, a, b, { arco = false, e = 0.2, s = 0.1, z = 0, mat = 'marmolB', n = 14, pie = true } = {}) {
    const R = w / 2; for (const l of [-1, 1]) O.box(mat, x + l * (R + e / 2), a, z + s / 2, e, b - a, s, { bevel: 0.02, skip: 'bn' }); for (const l of [-1, 1]) O.box(mat, x + l * (R + e * 0.86), a, z + s * 0.8, e * 0.26, b - a, s * 0.7, { bevel: 0.01, skip: 'bn' });
    if (!arco) { O.box(mat, x, b, z + s / 2, w + 2 * e, e, s, { bevel: 0.02, skip: 'n' }); O.box(mat, x, b + e * 0.74, z + s * 0.8, w + 2 * e, e * 0.26, s * 0.7, { bevel: 0.01, skip: 'n' }); }
    else for (let i = 0; i < n; i++) { const A = PI - (PI * i) / n, B = PI - (PI * (i + 1)) / n, P = (r, t, d) => [x + r * cos(t), b + r * sin(t), z + d]; for (const [r0, d0, r1, d1, ao] of [[R, 0, R, s, 0.6], [R, s, R + e * 0.72, s, 1], [R + e * 0.72, s, R + e * 0.72, s * 1.5, 0.8], [R + e * 0.72, s * 1.5, R + e, s * 1.5, 1.05], [R + e, s * 1.5, R + e, 0, 0.85]]) O.quad(mat, P(r0, A, d0), P(r0, B, d0), P(r1, B, d1), P(r1, A, d1), min(1.05, ao), ao); }
    if (pie) O.box(mat, x, a - 0.12, z + s * 0.9, w + 2 * e + 0.12, 0.13, s * 1.8, { bevel: 0.03, skip: 'n' });
  }
  // Carpintería y cristal encendido detrás del hueco. luz: 0 apagada, 1 encendida.
  function vidrio(x, w, a, b, { arco = false, z = -0.4, hojas = 2, tramos = 4, travesano = 0.72, mat = 'pintado', luz = 1, n = 12 } = {}) {
    const R = w / 2, m = luz ? 'cristal' : 'cristalOscuro', c = luz ? col(luz, luz * 0.97, luz * 0.93) : 1, top = (u) => (arco ? b + Math.sqrt(max(0, R * R - u * u)) : b);
    if (arco) { for (let i = 0; i < n; i++) { const u = -R + (w * i) / n, v = u + w / n; O.quad(m, [x + u, a, z], [x + v, a, z], [x + v, top(v), z], [x + u, top(u), z], c, 1); } } else O.quad(m, [x - R, a, z], [x + R, a, z], [x + R, b, z], [x - R, b, z], c, 1);
    const alto = b - a, g = 0.07; for (const l of [-1, 1]) O.box(mat, x + l * (R - g / 2), a, z + 0.04, g, alto, 0.08, { skip: 'n' }); O.box(mat, x, a, z + 0.04, w, g * 1.4, 0.08, { skip: 'n' }); if (!arco) O.box(mat, x, b - g, z + 0.04, w, g, 0.08, { skip: 'n' });
    for (let i = 1; i < hojas; i++) O.box(mat, x - R + (w * i) / hojas, a, z + 0.045, g, (arco ? top(-R + (w * i) / hojas) : b) - a, 0.09, { skip: 'n' }); if (travesano) O.box(mat, x, a + alto * travesano, z + 0.045, w, g, 0.09, { skip: 'n' });
    if (fino) for (let i = 1; i < tramos; i++) O.box(mat, x, a + (alto * i) / tramos, z + 0.03, w, 0.028, 0.04, { skip: 'n' });
    if (arco && fino) for (const t of [0.25, 0.5, 0.75]) inclina(x, b, z + 0.04, PI * t - H, () => O.box(mat, 0, 0, 0, 0.035, R, 0.05, { skip: 'n' }));
  }
  // Visillos claros recogidos a los lados
  const visillo = (x, w, a, b, z = -0.37) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = (w / 2) * (1 - i * 0.11), v = (w / 2) * (1 - (i + 1) * 0.11); const q = [[x + s * u, a, z], [x + s * v, a, z], [x + s * v * 0.8, b, z], [x + s * u, b, z]]; O.quad('cristal', ...(s < 0 ? q : [q[1], q[0], q[3], q[2]]), i % 2 ? col(1.2, 1.1, 0.95) : col(0.85, 0.78, 0.66), 1); } };
  // Reja de forja en un hueco de medio punto: barrotes, anillas y volutas
  function reja(x, w, a, b, z = -0.12) {
    const R = w / 2, n = max(4, round(w / 0.2)), top = (u) => b + Math.sqrt(max(0, R * R - u * u)); for (let i = 1; i < n; i++) { const u = -R + (w * i) / n; O.box('hierro', x + u, a, z, 0.03, top(u) - a, 0.03, { skip: 'bt' }); if (fino) O.box('laton', x + u, a + (b - a) * 0.5, z, 0.06, 0.06, 0.06, { bevel: 0.015 }); }
    for (const y of [a + 0.1, a + (b - a) * 0.34, a + (b - a) * 0.66, b]) O.box('hierro', x, y, z, w, 0.04, 0.04, {});
    if (fino) { const m = 16; for (const r of [R * 0.62, R * 0.96]) for (let i = 0; i < m; i++) { const A = (PI * i) / m, B = (PI * (i + 1)) / m; O.quad('hierro', [x + r * cos(B), b + r * sin(B), z + 0.02], [x + (r - 0.04) * cos(B), b + (r - 0.04) * sin(B), z + 0.02], [x + (r - 0.04) * cos(A), b + (r - 0.04) * sin(A), z + 0.02], [x + r * cos(A), b + r * sin(A), z + 0.02]); } for (let i = 0; i < n; i++) aro(x - R + (w * (i + 0.5)) / n, a + (b - a) * 0.17, z + 0.02, w / n / 2 - 0.012); }
  }
  const aro = (x, y, z, r, g = 0.02, mat = 'hierro', m = 10) => { for (let i = 0; i < m; i++) { const A = (2 * PI * i) / m, B = A + (2 * PI) / m, p = (t, R) => [x + R * cos(t), y + R * sin(t), z]; O.quad(mat, p(A, r - g), p(A, r), p(B, r), p(B, r - g)); O.quad(mat, p(A, r), p(A, r - g), p(B, r - g), p(B, r)); } };
  // Balaustrada recta centrada en x, con la cara en z. Los balaustres van repetidos.
  function balaustrada(x, y, z, w, h = 0.95, { paso = 0.21, mat = 'marmolB', dados = true, g = 0.2, base = 0.13, mano = 0.13 } = {}) {
    O.box(mat, x, y, z, w, base, g, { bevel: 0.02 }); O.box(mat, x, y + h - mano, z, w, mano, g * 1.2, { bevel: 0.035, skip: '' }); const u = dados ? g * 1.05 : 0; if (dados) for (const s of [-1, 1]) O.box(mat, x + s * (w / 2 - u / 2), y, z, u, h, g * 1.1, { bevel: 0.02 });
    const l = w - 2 * u, n = max(1, round(l / paso)), hh = h - base - mano; for (let i = 0; i < n; i++) poner('p_balaustre', x - l / 2 + ((i + 0.5) * l) / n, y + base, z, 0, min(0.42, hh * 0.62), hh, min(0.42, hh * 0.62));
  }
  // Pilastra con basa y molduras de capitel sencillas; capitel: talla «capitel» aplastada
  function pilastra(x, y0, y1, w, s = 0.14, { mat = 'marmolB', capitel = true, z = 0, caja = true, talla = 'p_capitelp' } = {}) {
    O.box(mat, x, y0, z + s / 2, w, y1 - y0, s, { bevel: 0.02, skip: 'btn' }); O.box(mat, x, y0, z + s * 0.75, w + 0.16, 0.16, s * 1.5, { bevel: 0.03, skip: 'bn' }); O.box(mat, x, y0 + 0.16, z + s * 0.68, w + 0.08, 0.1, s * 1.36, { bevel: 0.03, skip: 'bn' });
    if (caja && fino && w > 0.4) for (const l of [-1, 1]) O.box(mat, x + l * (w / 2 - 0.05), y0 + 0.4, z + s + 0.012, 0.06, y1 - y0 - 0.9, 0.03, { skip: 'bn', color: 1.05 });
    const c = w * 0.8; O.box(mat, x, y1 - 0.1, z + s * 0.85, w + 0.22, 0.1, s * 1.7, { bevel: 0.02, skip: 'n' }); if (capitel) { O.box(mat, x, y1 - c, z + s * 0.5, w, c - 0.1, s, { skip: 'btn' }); poner(talla, x, y1 - c, z + s, 0, w); } else O.box(mat, x, y1 - 0.3, z + s * 0.7, w + 0.1, 0.12, s * 1.4, { bevel: 0.03, skip: 'n' });
  }
  // Columna estriada de mármol. d: diámetro; y: arranque; h: alto total con basa y capitel («capitel» corintio o moldurado).
  function columna(x, z, y, h, d, { capitel = true, liso = false, mat = 'marmolB' } = {}) {
    const n = k.seg(24), pl = 0.2 * d, ba = 0.3 * d, cap = capitel ? 1.12 * d : 0.4 * d, hs = h - pl - ba - cap;
    O.box(mat, x, y, z, d * 1.42, pl, d * 1.42, { bevel: 0.02 }); O.lathe(mat, x, y + pl, z, [[0.7, 0], [0.73, 0.05], [0.68, 0.11], [0.58, 0.13], [0.56, 0.18], [0.62, 0.21], [0.62, 0.25], [0.53, 0.28], [0.51, 0.3]], n, { scale: d });
    if (liso) O.lathe(mat, x, y + pl + ba, z, [0, 0.33, 0.66, 1].map((t) => [d * 0.5 * (1 - 0.15 * t ** 1.8), t * hs]), n); else poner('p_fuste', x, y + pl + ba, z, 0, d, hs, d);
    if (capitel) poner('capitel', x, y + h - cap, z, 0, d); else { O.lathe(mat, x, y + h - cap, z, [[0.42, -0.08], [0.47, -0.06], [0.42, -0.02], [0.42, 0.06], [0.5, 0.1], [0.6, 0.2], [0.6, 0.24]], n, { scale: d }); O.box(mat, x, y + h - 0.16 * d, z, 1.26 * d, 0.16 * d, 1.26 * d, { bevel: 0.02 }); }
  }
  // Punta de diamante
  const diamante = (x, y, z, r = 0.17) => { O.box('marmolB', x, y - r - 0.04, z + 0.02, 2 * r + 0.08, 2 * r + 0.08, 0.05, { bevel: 0.01, skip: 'n' }); const q = z + 0.045, c = [[x - r, y - r, q], [x + r, y - r, q], [x + r, y + r, q], [x - r, y + r, q]], p = [x, y, q + r * 0.7]; for (let i = 0; i < 4; i++) O.quad('marmolB', c[i], c[(i + 1) % 4], p, p, [0.8, 0.95, 1.12, 1][i]); };
  const V = alt;
  // --- Tramo corriente de ala, entero: de la plaza a la cornisa. x: eje; a: ancho del tramo; luz: [baja, noble, ático]
  function tramo(x, a, { luz = [1, 1, 1], pilar = true } = {}) {
    const x0 = x - a / 2, x1 = x + a / 2, B = V.ventanaBaja, N = V.ventanaNoble, A = V.ventanaAtico, [i0, i1] = V.imposta, [j0, j1] = V.imposta2;
    // Planta baja: granito hasta el arranque de los arcos y mármol encima
    const ya = 3.8; hueco('granito', x0, x1, V.zocalo, ya, { x, w: B.w, a: B.y0, b: ya, fondo: 0.45 }); O.at(0, 0, 0, 0, () => hueco('marmolS', x0, x1, ya, i0, { x, w: B.w, a: ya, b: B.arranque, arco: true, fondo: 0.45 }));
    for (const s of [-1, 1]) O.box('marmolB', x + s * (a / 2 - (a / 2 - B.w / 2 - 0.26) / 2), ya - 0.14, 0.06, a / 2 - B.w / 2 - 0.26, 0.2, 0.12, { bevel: 0.03, skip: 'n' }); // imposta del arranque
    marco(x, B.w, B.y0, B.arranque, { arco: true, e: 0.24, s: 0.1 }); vidrio(x, B.w, B.y0, B.arranque, { arco: true, z: -0.45, tramos: 5, travesano: 0, luz: luz[0], mat: 'nogal' }); reja(x, B.w, B.y0, B.arranque);
    poner('p_clave', x, B.arranque + B.w / 2 - 0.12, 0.1, 0, 1); for (const s of [-1, 1]) diamante(x + s * (a / 2 - 0.42), 5.1, 0);
    if (pilar) for (const s of [-1, 1]) O.box('granitoL', x + s * (a / 2 - 0.16), V.zocalo, 0.03, 0.32, ya - V.zocalo - 0.14, 0.08, { bevel: 0.02, skip: 'btn' });
    O.box('oscuroP', x, 0.32, 0.125, 0.5, 0.24, 0.02, { skip: 'nb' }); // respiradero del zócalo
    // Planta noble
    hueco('marmolS', x0, x1, i1, j0, { x, w: N.w, a: N.y0, b: N.y1, fondo: 0.36 }); marco(x, N.w, N.y0, N.y1, { e: 0.2, s: 0.1, pie: false }); vidrio(x, N.w, N.y0, N.y1, { z: -0.36, luz: luz[1] }); if (luz[1]) visillo(x, N.w - 0.16, N.y0 + 0.1, N.y1 - 0.1, -0.35 + 0.0);
    balaustrada(x, i1 + 0.02, 0.16, N.w + 0.5, N.y0 - i1 - 0.02, { g: 0.2, paso: 0.2 });
    for (const s of [-1, 1]) { O.box('marmolB', x + s * (N.w / 2 + 0.42), i1, 0.04, 0.2, N.y1 - i1 + 0.12, 0.08, { bevel: 0.015, skip: 'bn' }); poner('p_mensula', x + s * (N.w / 2 + 0.36), N.y1 + 0.02, 0.02, 0, 0.42, 0.5, 0.36); }
    const cw = N.w + 1.25; O.at(x, N.y1 + 0.5, 0, 0, () => { linea('marmolB', cw, 0, 0, [[0, 0, 0.5], [0.1, 0.03], [0.14, 0.1, 0.7], [0.32, 0.14, 0.8], [0.34, 0.24], [0.4, 0.3], [0.4, 0.34], [0, 0.4]]); for (const s of [-1, 1]) O.quad('marmolB', ...(s < 0 ? [[-cw / 2, 0, 0], [-cw / 2, 0.14, 0.34], [-cw / 2, 0.34, 0.4], [-cw / 2, 0.4, 0]] : [[cw / 2, 0.14, 0.34], [cw / 2, 0, 0], [cw / 2, 0.4, 0], [cw / 2, 0.34, 0.4]]), 0.95, 0.9); });
    poner('p_cartela', x, N.y1 + 0.86, 0.04, 0, 1);
    // Ático: dos ventanitas gemelas
    const d = (A.w + A.sep) / 2; hueco('marmolS', x0, x, j1, V.cornisa[0], { x: x - d, w: A.w, a: A.y0, b: A.y1, fondo: 0.3 }); hueco('marmolS', x, x1, j1, V.cornisa[0], { x: x + d, w: A.w, a: A.y0, b: A.y1, fondo: 0.3 });
    for (const s of [-1, 1]) { marco(x + s * d, A.w, A.y0, A.y1, { e: 0.13, s: 0.07 }); vidrio(x + s * d, A.w, A.y0, A.y1, { z: -0.3, hojas: 1, tramos: 3, travesano: 0, luz: luz[2] }); }
  }
  // Escama corrida de ménsulas bajo una cornisa, entre x0 y x1
  const canecillos = (x0, x1, y, z, { paso = 0.82, h = 0.34, s = 0.5 } = {}) => { const n = max(1, round((x1 - x0) / paso)); for (let i = 0; i < n; i++) poner('p_mensula', x0 + ((i + 0.5) * (x1 - x0)) / n, y, z, 0, h * 0.95, h, s); };
  return { ...k, O, rnd, det, fino, piezas, pano, hueco, marco, vidrio, visillo, reja, aro, balaustrada, pilastra, columna, diamante, tramo, canecillos, MEDIO_FIN };
}
