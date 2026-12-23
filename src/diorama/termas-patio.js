// El peristilo de las Termas, el pórtico norte de dos pisos, las tiendas de la entrada, las calles y la peana.
import * as T from '../../vendor/three.module.js';
import { Obra, linePath } from './obra.js';
import { corniza } from './teatro-obra.js';
import { salasDeBano } from './termas-obra.js';
import { col, peana } from './orden.js';
import { medidas as M, contorno, dentro, suelo, patioY } from './termas-datos.js';
const { sin, cos, abs, PI, max, min, round } = Math, H = PI / 2;
export { materiales } from './termas-obra.js';

export function construir(mats, group, op) {
  const A = salasDeBano(mats, group, op), { O, R, N, k, r, n, piezas, arriba, fuera, haces, rotulo, rnd, bloque, plano, pano, vidriera, almagra, hoja, banco, cosa, EST } = A, { poner, tono, columna, entabla, linea, losas, casa, toldo, pedestal, anfora, cesta } = k;
  const { bloque: B, peristilo: P, columnas: C, piso2: P2, puertas: Q } = M, pa = P.patio, xe = P.x1, xo = P.x0, zs = P.z1, top = C.h, viga = 0.46, alero = top + viga + 0.06, ALT = 5.25;

  // ---------- patio y andenes ----------
  { const m = 24, a = pa.x0, b = pa.x1; for (let i = 0; i < m; i++) { const z0 = pa.z0 + ((pa.z1 - pa.z0) * i) / m, z1 = pa.z0 + ((pa.z1 - pa.z0) * (i + 1)) / m; O.quad('espiga', [a, patioY(z1), z1], [b, patioY(z1), z1], [b, patioY(z0), z0], [a, patioY(z0), z0], tono(0.95, 1.05), 1, [[a, -z1], [b, -z1], [b, -z0], [a, -z0]]); } }
  const ys = P.sur, zr = [6.4, 7.9]; // los andenes bajan en rampa hasta el pórtico sur
  for (const [x0, x1] of [[xo, pa.x0], [pa.x1, xe]]) { plano(O, 'mortero', x0, x1, P.z0, zr[0], 0); O.quad('mortero', [x0, ys, zr[1]], [x1, ys, zr[1]], [x1, 0, zr[0]], [x0, 0, zr[0]]); plano(O, 'mortero', x0, x1, zr[1], zs, ys); } plano(O, 'mortero', pa.x0, pa.x1, pa.z1, zs, ys); losas('losa', pa.x0, pa.x1, P.z0, pa.z0, 0.004, 1.1, 0.72);
  // Bordillo y canal de piedra
  for (const [x, yaw] of [[pa.x0, H], [pa.x1, -H]]) { for (let i = 0; i < 16; i++) { const z0 = pa.z0 + (i * (pa.z1 - pa.z0)) / 16, l = (pa.z1 - pa.z0) / 16, y = z0 + l / 2 > zr[0] ? max(ys, -0.373 * (z0 + l / 2 - zr[0])) : 0; O.box('losa', x + (yaw > 0 ? -0.13 : 0.13), min(patioY(z0), y) - 0.2, z0 + l / 2, 0.3, max(0.24, y - min(patioY(z0), y) + 0.24), l - 0.015, { bevel: 0.025, color: tono(0.95, 1.12) }); O.box('gris', x + (yaw > 0 ? 0.2 : -0.2), patioY(z0) - 0.02, z0 + l / 2, 0.34, 0.035, l - 0.02, { color: tono(0.95, 1.15), bevel: 0.01 }); } }
  for (let i = 0; i < 9; i++) { const l = (pa.x1 - pa.x0) / 9, x = pa.x0 + (i + 0.5) * l; O.box('losa', x, -0.2, pa.z0 - 0.13, l - 0.015, 0.24, 0.3, { bevel: 0.025, color: tono(0.95, 1.12) }); O.box('losa', x, ys - 0.1, pa.z1 + 0.13, l - 0.015, 0.14, 0.3, { bevel: 0.025, color: tono(0.95, 1.12) }); }

  // ---------- columnas ----------
  const jon = (x, z, y, h, giro) => columna(x, z, y, h, C.d, { mat: 'estuco', base: 'estuco', capitel: 'jonico', giro, color: col(1.1, 1.06, 0.98), bajo: 'rojoCol' });
  for (const z of C.lado) { const y = z > zr[0] ? -0.373 * (z - zr[0]) : 0; jon(C.xo, z, y, top - y, H); jon(C.xe, z, y, top - y, H); }
  C.sur.forEach((x) => jon(x, C.zs, ys, C.hs, 0));
  const yn = 0.004; C.norte.forEach((x, i) => { if (i === 1 || i === 2) columna(x, C.zn, yn, C.hn, 0.6, { mat: 'travertino', color: 0.98 }); else jon(x, C.zn, yn, C.hn, 0); }); C.dentro.forEach((x) => jon(x, C.zi, yn, C.hn, 0));

  // ---------- pórticos este, sur y oeste ----------
  const ze = C.zn + 0.55, zi = C.zs, xi = C.xo, xd = C.xe; // cara interior de las vigas
  const anillo = linePath([[xd, ze], [xd, zi], [xi, zi], [xi, ze]].map(([x, z], i) => [x + (i === 0 || i === 1 ? -0.24 : 0.24), z + (i === 1 || i === 2 ? -0.24 : 0)])); // normal hacia el patio
  { const c = anillo.map((p) => ({ ...p })), dentroDelPatio = c[0].nx < 0, cc = dentroDelPatio ? c : linePath([[xi + 0.24, ze], [xi + 0.24, zi - 0.24], [xd - 0.24, zi - 0.24], [xd - 0.24, ze]]); O.sweep('madera', cc, top, [[-0.48, 0, 0.7], [0, 0, 0.9], [0, 0.2], [0.03, 0.2], [0.03, viga], [-0.48, viga]], { color: 0.95 }); O.sweep('madera', cc.map((v) => ({ ...v, x: v.x - v.nx * 0.48 * v.m, z: v.z - v.nz * 0.48 * v.m, nx: -v.nx, nz: -v.nz })).reverse(), top, [[0, 0, 0.6], [0, viga, 0.7]], { color: 0.85 }); }
  // Friso del pórtico sur: cubos en relieve y una greca entre ellos
  O.at((xi + xd) / 2, top + 0.06, zi - 0.245, PI, () => { const w = xd - xi - 0.6, m = 18, a = w / m; O.quad('estuco', [-w / 2, 0, 0.034], [w / 2, 0, 0.034], [w / 2, 0.36, 0.034], [-w / 2, 0.36, 0.034], 1.12); for (let i = 0; i < m; i++) { const x = -w / 2 + (i + 0.5) * a, s = 0.13; if (i % 2) { const P0 = (u, v) => [x + u, 0.18 + v, 0.042]; O.quad('rojoLiso', P0(-s, -0.07), P0(0, -0.14), P0(0, 0), P0(-s, 0.07), 1.1); O.quad('ocre', P0(0, -0.14), P0(s, -0.07), P0(s, 0.07), P0(0, 0), 1); O.quad('estuco', P0(-s, 0.07), P0(0, 0), P0(s, 0.07), P0(0, 0.14), 1.2); } else for (const [u, v, l, h] of [[-0.12, 0, 0.025, 0.24], [0, 0.11, 0.24, 0.025], [0.11, 0.03, 0.025, 0.17], [0.03, -0.05, 0.17, 0.025], [-0.04, -0.0, 0.025, 0.1]]) O.box('rojoLiso', x + u, 0.18 + v - h / 2, 0.04, l, h, 0.014, { skip: 'bn' }); } });
  const faldon = (x, z, yaw, w, fondo, y1 = ALT) => O.at(x, 0, z, yaw, () => k.unAgua(w, fondo, alero, 0, y1));
  const zc = (ze + zs) / 2, L = zs - ze; faldon(xo + 0.02, zc + 0.3, H, L + 0.6, xi - xo + 0.62); faldon(xe - 0.02, zc + 0.3, -H, L + 0.6, xe - xd + 0.62);
  // Tiendas y pórtico sur bajo un mismo tejado, con la cumbrera en el muro que los separa
  const zq = zs + 0.25; O.at((xi + xd) / 2, 0, zq, PI, () => k.unAgua(xd - xi - 1.0, zq - zi + 0.6, alero, 0, ALT + 0.35)); O.at((B.x1 + M.tepidarium2.x1) / 2 + 0.2, 0, zq, 0, () => k.unAgua(B.x1 - xo + 0.75, B.z1 - zq + 0.45, 4.15, 0, ALT + 0.35));
  for (const [x, w] of [[(xo + xi) / 2 + 0.1, xi - xo + 1.0], [(xe + xd) / 2 - 0.1, xe - xd + 1.0]]) O.at(x, 0, zq, PI, () => k.unAgua(w, 1.0, alero + 0.72, 0, ALT + 0.35));

  // ---------- muros del peristilo ----------
  const med = (a, b) => (a + b) / 2;
  bloque(O, 'muroEst', xe, B.x1, B.z0, B.z1, -1, ALT + 0.02, EST); plano(O, 'corte', xe, B.x1, B.z0, B.z1, ALT + 0.03);
  for (let i = 0; i < 14; i++) O.box('teja', med(xe, B.x1), ALT + 0.02, C.zn + 1.2 + i * 1.62, 0.86, 0.13, 1.64, { bevel: 0.05, color: tono(0.85, 1.1) });
  O.at(xe - 0.003, 0, med(P.z0, zs), -H, () => almagra(O, zs - P.z0, ys, 5.1)); O.at(xo + 0.003, 0, med(-7.9, zs), H, () => almagra(O, zs + 7.9, ys, 5.1));
  bloque(R, 'muroEst', M.tepidarium2.x1, xo - 0.004, -8.4, 13, 2.6, 5.15, EST);
  // Pasillo de la sala fría, vestido como el patio
  { const xa = M.piscina.x0, xb = M.horno.x1, xm = med(xa, xb), z1 = M.pasillo.z1, zt = M.piscina.z1; O.at(xm, 0, P.z0 + 0.003, 0, () => almagra(O, xb - xa, 0, 2.6)); O.at(med(xa, M.piscina.x1), 0, z1 - 0.003, PI, () => almagra(O, M.piscina.x1 - xa, 0, 2.6)); O.at(M.piscina.x1 + 0.003, 0, med(z1, zt), H, () => almagra(O, zt - z1, 0, 2.6)); O.at(med(M.piscina.x1, xb), 0, zt - 0.003, PI, () => almagra(O, xb - M.piscina.x1, 0, 2.6)); }
  // Costado oeste de la tienda, que asoma sobre los hornos
  O.at(M.tepidarium2.x1 - 0.002, 0, med(zs, B.z1), -H, () => pano(O, 'muroEst', B.z1 - zs, 2.6, (x) => 4.2 + (ALT + 0.3 - 4.2) * (0.5 - x / (B.z1 - zs)), null, { c: EST.color }));
  // Muro norte del pórtico, con hornacinas pintadas
  O.at(med(M.horno.x1, xe), 0, P.z0 + 0.003, 0, () => almagra(O, xe - M.horno.x1, 0, 2.6, { marcos: false })); O.at(med(M.horno.x1, xe), 0, P.z0 + 0.003, 0, () => almagra(N, xe - M.horno.x1, 2.6, 4.9, { alto: 0.01 }));
  // Muros de las tiendas: zaguán, puertas a la calle y mostradores
  const [za, zb] = Q.zaguan, g = 0.45; for (const [a, b, p] of [[xo, za, Q.tiendas[0]], [zb, xe, Q.tiendas[1]]]) {
    bloque(O, 'muroEst', a, b, zs, zs + 0.5, -1, 5.2, EST); bloque(O, 'muroEst', a === xo ? b - g : a, a === xo ? b : a + g, zs, B.z1, -1, 4.1, EST);
    bloque(O, 'muroEst', a, p[0], B.z1 - 0.6, B.z1, -1, 4.2, EST); bloque(O, 'muroEst', p[1], b, B.z1 - 0.6, B.z1, -1, 4.2, EST); bloque(O, 'muroEst', p[0], p[1], B.z1 - 0.6, B.z1, 1.75, 4.2, { ...EST, skip: '' }); plano(O, 'mortero', a, b, zs, B.z1, ys, 0.8);
    O.box('madera', med(...p), 1.72, B.z1 - 0.2, p[1] - p[0] + 0.5, 0.2, 0.5, { bevel: 0.02, skip: '' }); O.at(med(a, b), 0, zs - 0.004, PI, () => almagra(O, b - a, ys, 4.9)); O.at(a === xo ? b + 0.004 : a - 0.004, 0, med(zs, B.z1), a === xo ? H : -H, () => almagra(O, B.z1 - zs, ys, 4.2, { marcos: false }));
    // Dentro: estante con vasijas al fondo
    O.at(med(...p), ys, zs + 1.4, 0, () => { for (const y of [0.9, 1.5, 2.05]) { O.box('madera', 0, y, 0, 2.2, 0.05, 0.36, { skip: '' }); for (let i = 0; i < 7; i++) O.lathe(i % 3 ? 'barro' : 'verde', -0.9 + i * 0.3, y + 0.05, 0, [[0.05, 0], [0.09, 0.1], [0.06, 0.22], [0.04, 0.26], [0.055, 0.3], [0, 0.3]], 8, { color: tono(0.8, 1.2) }); } O.quad('ocre', [-2.2, 0, -0.3], [2.2, 0, -0.3], [2.2, 3.4, -0.3], [-2.2, 3.4, -0.3], 0.9); });
    O.at(med(...p) + 1.25, ys - 0.05, B.z1 + 0.42, 0, () => { O.box('ladrillo', 0, 0, 0, 1.5, 0.86, 0.6, {}); O.box('blanco', 0, 0.86, 0, 1.62, 0.08, 0.72, { bevel: 0.025 }); for (let i = 0; i < 3; i++) O.lathe('oscuro', -0.45 + i * 0.45, 0.945, 0, [[0.15, 0], [0, 0.001]], 14); }); toldo(med(...p) + 0.35, 2.75, B.z1 + 0.02, 3.4, 1.5, 0.45, a === xo ? col(0.72, 0.26, 0.17) : col(0.2, 0.36, 0.5), false);
  }
  for (const [x, y, z, h] of [[-6.6, ys - 0.1, B.z1 + 0.35, 1.05], [-6.2, ys - 0.1, B.z1 + 0.5, 0.9], [-6.95, ys - 0.1, B.z1 + 0.6, 0.95], [7.55, ys - 0.1, B.z1 + 0.35, 1.0], [7.95, ys - 0.1, B.z1 + 0.55, 0.9]]) anfora(x, y, z, h, rnd(-0.12, 0.05), rnd(0, 6));
  cesta(5.9, ys + 0.42, B.z1 + 0.42, 0.24, 0.16, [col(0.85, 0.55, 0.25), 0.055], 12); cesta(-3.1, ys + 0.42, B.z1 + 0.42, 0.22, 0.16, [col(0.72, 0.2, 0.14), 0.045], 14);
  // Portada: antas, dintel, frontón pequeño y hojas abiertas
  { const xm = med(za, zb), w = zb - za; plano(O, 'losa', za, zb, zs, B.z1, ys + 0.004, 1.1); bloque(O, 'muroEst', za, zb, B.z1 - 0.6, B.z1, 2.75, 4.05, { ...EST, skip: '' }); bloque(O, 'muroEst', za, zb, zs, zs + 0.5, 2.6, 5.2, { ...EST, skip: '' });
    O.at(xm, 0, B.z1, 0, () => { for (const s of [-1, 1]) { O.box('marmol', s * (w / 2 + 0.24), -0.8, 0.12, 0.55, 3.55, 0.36, { bevel: 0.03, foot: 0.75 }); O.box('marmol', s * (w / 2 + 0.24), 2.6, 0.14, 0.72, 0.24, 0.48, { bevel: 0.05 }); } O.box('marmol', 0, 2.84, 0.14, w + 1.3, 0.62, 0.42, { bevel: 0.02, skip: '' }); linea('marmol', w + 1.4, 3.46, 0.32, corniza(0.26, 0.26)); k.fronton(w + 1.7, 3.72, 0.24, 0.95, { sale: 0.4, grueso: 0.2, fondo: 'rojoLiso' }); O.at(0, 0, -1.2, 0, () => k.dosAguas(w + 1.7, 2.9, 3.78, 0.95, { vuelo: 0.02 })); poner('z_clipeo', 0, 4.08, 0.27, 0, 1.25); hoja(-w / 2 + 0.02, -0.5, H + 0.25, w / 2 - 0.08, 3.1, ys); O.at(0, 0, 0, 0, () => hoja(w / 2 - 0.02, -0.5, H - 0.25, w / 2 - 0.08, 3.1, ys)); });
    rotulo([['BALINEVM', 0.62, 0.53]], w + 1.1, 0.5, xm, 3.15, B.z1 + 0.352, 0, '#5a1c12'); O.box('grada', xm, -0.75, B.z1 + 0.2, w + 0.9, 0.17, 0.5, { bevel: 0.02 }); }
  // Fachada a la calle: zócalo rojo y estuco
  for (const [a, b, h] of [[B.x0, Q.calle[0], 3.2], [Q.calle[1], xo + 0.15, 3.2], [xo, Q.tiendas[0][0], 4.1], [Q.tiendas[0][1], za - 0.55, 4.1], [zb + 0.55, Q.tiendas[1][0], 4.1], [Q.tiendas[1][1], B.x1, 4.1]]) if (b - a > 0.3) O.at(med(a, b), 0, B.z1 + 0.003, 0, () => almagra(O, b - a, -0.75, min(h, a < xo ? 0.05 : 4.0), { marcos: a >= xo && b - a > 1.4 }));
  for (const [a, b] of [[B.x0, Q.calle[0]], [Q.calle[1], xo]]) O.at(med(a, b), 0, B.z1 + 0.004, 0, () => { const l = (b - a) / 2; R.quad('rojoLiso', [-l, 0.05, 0], [l, 0.05, 0], [l, 0.7, 0], [-l, 0.7, 0], 1.05); r.linea('marmol', b - a, 0.7, 0, [[0, 0, 0.7], [0.03, 0.01], [0.03, 0.06], [0, 0.07]]); R.quad('muroEst', [-l, 0.7, 0], [l, 0.7, 0], [l, 3.3, 0], [-l, 3.3, 0], EST.color); const m = round((b - a) / 3); for (let i = 0; i < m; i++) { const x = -(b - a) / 2 + ((i + 0.5) * (b - a)) / m; R.quad('oscuro', [x - 0.35, 1.9, 0.01], [x + 0.35, 1.9, 0.01], [x + 0.35, 2.45, 0.01], [x - 0.35, 2.45, 0.01], 1.4); for (let q = -1; q < 2; q++) R.box('bronce', x + q * 0.18, 1.9, 0.03, 0.03, 0.55, 0.03); R.box('marmol', x, 1.78, 0.03, 0.95, 0.12, 0.14, { bevel: 0.02 }); } });
  O.at(B.x0 - 0.003, 0, med(B.z0, B.z1), -H, () => { const w = B.z1 - B.z0; O.quad('rojoLiso', [-w / 2, -1, 0], [w / 2, -1, 0], [w / 2, 1.3, 0], [-w / 2, 1.3, 0], 1, [0.6, 0.6, 1, 1]); linea('marmol', w, 1.3, 0, [[0, 0, 0.7], [0.05, 0.02], [0.05, 0.1], [0, 0.13]]); }); O.at(B.x0 - 0.01, 0, med(...Q.oeste), -H, () => { const w = Q.oeste[1] - Q.oeste[0]; for (const s of [-1, 1]) O.box('marmol', s * (w / 2 + 0.12), 0, 0.04, 0.24, 2.25, 0.14, { bevel: 0.02 }); O.box('marmol', 0, 2.25, 0.05, w + 0.7, 0.22, 0.2, { bevel: 0.03 }); O.quad('madera', [-w / 2, 0, 0.012], [w / 2, 0, 0.012], [w / 2, 2.2, 0.012], [-w / 2, 2.2, 0.012], 0.8); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) O.box('madera', s * w / 4, 0.1 + j * 0.7, 0.02, w / 2 - 0.16, 0.6, 0.05, { bevel: 0.02 }); });
  // Contrafuertes y desagües de la fachada oeste
  for (const z of [M.frigidarium.z0 - 0.45, med(M.frigidarium.z1, M.tepidarium.z0), med(M.tepidarium.z1, M.caldarium.z0), M.horno.z0 + 0.25]) { O.box('muroEst', B.x0 - 0.3, -0.9, z, 0.62, 5.0, 0.95, { bevel: 0.04, color: EST.color, foot: 0.7 }); O.box('teja', B.x0 - 0.32, 4.1, z, 0.74, 0.12, 1.1, { bevel: 0.05 }); }

  // ---------- pórtico norte de dos pisos (el piso alto se levanta con los tejados) ----------
  { const x0 = M.horno.x1 + 0.02, x1 = B.x1, xm = med(x0, x1), w = x1 - x0, y1 = P2.y, zf = C.zn + 0.36, z0 = B.z0, zc2 = med(z0, zf), d = zf - z0;
    for (const z of [C.zn, C.zi]) { const cc = linePath([[x0, z + 0.33], [x1, z + 0.33]]); entabla(cc, C.hn + 0.004, y1 - C.hn - 0.004, { ancho: 0.66, friso: 'rojoLiso', dent: z === C.zn ? 0.17 : 0, roleo: false }); }
    // Techo de madera del pórtico
    for (let i = 0; i <= 28; i++) N.box('madera', x0 + 0.2 + ((w - 0.4) * i) / 28, y1 - 0.28, zc2, 0.14, 0.2, d - 0.5, { skip: 't', color: tono(0.85, 1.05) }); N.quad('madera', [x0, y1 - 0.08, z0], [x1, y1 - 0.08, z0], [x1, y1 - 0.08, zf], [x0, y1 - 0.08, zf], 0.8); plano(O, 'corte', x0, xo, z0, P.z0, 5.21);
    const zm = z0 + 0.96; bloque(N, 'muroEst', x0, x1, z0, zm, 2.6, P2.alero, { ...EST, skip: 'b' }); bloque(N, 'muroEst', x0, x1, z0 + 0.5, zf - 0.02, y1, y1 + 0.02, EST);
    O.at(xm, 0, zf, 0, () => { // fachada alta: cinco ventanas en arco entre pilastras
      const m = 5, a = w / m; for (let i = 0; i < m; i++) { const c = -w / 2 + (i + 0.5) * a; O.at(c, 0, 0, 0, () => { const v = { x: 0, r: 0.62, y: y1 + 0.75, arranque: y1 + 1.55 }; pano(N, 'muroEst', a, y1, () => P2.alero, v, { g: 0.4, c: EST.color }); vidriera(N, v, -0.22); N.box('marmol', 0, y1 + 0.63, 0.05, 1.6, 0.13, 0.24, { bevel: 0.03, skip: '' }); for (const s of [-1, 1]) N.quad('rojoLiso', [s * 1.14 - 0.04, y1 + 0.35, 0.008], [s * 1.14 + 0.04, y1 + 0.35, 0.008], [s * 1.14 + 0.04, P2.alero - 0.55, 0.008], [s * 1.14 - 0.04, P2.alero - 0.55, 0.008]); }); }
      for (let i = 0; i <= m; i++) { const x = max(-w / 2 + 0.2, min(w / 2 - 0.2, -w / 2 + i * a)); N.box('estuco', x, y1, 0.05, 0.42, P2.alero - y1 - 0.4, 0.14, { bevel: 0.02, skip: 'bn', color: 1.12 }); N.box('rojoLiso', x, y1, 0.062, 0.44, 0.75, 0.14, { bevel: 0.02, skip: 'bn' }); N.box('marmol', x, P2.alero - 0.66, 0.08, 0.56, 0.24, 0.22, { bevel: 0.05, skip: 'bn' }); }
      n.linea('marmol', w, y1 - 0.02, 0, [[0, 0, 0.7], [0.06, 0.02], [0.06, 0.12], [0, 0.16]]); n.linea('marmol', w, P2.alero - 0.42, 0, corniza(0.42, 0.42)); });
    O.at(xm, 0, z0, PI, () => { const m = 6; n.linea('marmol', w, P2.alero - 0.4, 0, corniza(0.4, 0.36)); for (let i = 0; i < m; i++) { const x = -w / 2 + ((i + 0.5) * w) / m; N.quad('oscuro', [x - 0.4, 6.6, 0.012], [x + 0.4, 6.6, 0.012], [x + 0.4, 7.4, 0.012], [x - 0.4, 7.4, 0.012], 1.4); N.box('marmol', x, 6.46, 0.03, 1.1, 0.13, 0.16, { bevel: 0.02 }); N.box('marmol', x, 7.4, 0.03, 1.1, 0.13, 0.12, { bevel: 0.02 }); for (let q = -1; q < 2; q++) N.box('bronce', x + q * 0.2, 6.6, 0.04, 0.03, 0.8, 0.03); } });
    for (const [x, yaw] of [[x0, -H], [x1, H]]) { bloque(N, 'muroEst', x === x0 ? x0 : x1 - 0.5, x === x0 ? x0 + 0.5 : x1, z0, zf, x === x0 ? 5.3 : ALT, P2.alero, { ...EST, skip: 'b' }); O.at(x, 0, zc2, yaw, () => { n.tri('muroEst', [-d / 2, P2.alero, 0], [d / 2, P2.alero, 0], [0, P2.cumbre - 0.05, 0], EST.color); n.fronton(d, P2.alero, 0.02, P2.cumbre - P2.alero, { sale: 0.42, grueso: 0.26, fondo: 'muroEst' }); n.poner('z_clipeo', 0, P2.alero + 0.75, 0.04, 0, 2.2); }); }
    O.at(xm, 0, zc2, H, () => n.dosAguas(d, w + 0.6, P2.alero + 0.03, P2.cumbre - P2.alero, { vuelo: 0.42 }));
    // Discos de mármol colgados entre las columnas del patio
    const zz = C.zn; for (let i = 0; i < 3; i++) { const x = med(C.norte[i], C.norte[i + 1]); poner('z_clipeo', x, C.hn - 0.62, zz, 0, 1.35); O.box('bronce', x, C.hn - 0.34, zz, 0.012, 0.36, 0.012, { skip: '' }); } }
  for (const [x, s] of [[C.xo, 1], [C.xe, -1]]) for (let i = 0; i + 1 < C.lado.length; i++) { const z = med(C.lado[i], C.lado[i + 1]); poner('z_clipeo', x, top - 0.6, z, s * H, 1.15); O.box('bronce', x, top - 0.36, z, 0.012, 0.38, 0.012, { skip: '' }); }

  // ---------- la diosa y el ajuar del patio ----------
  { const z = -11.55; O.box('losa', 0, 0, z, 1.7, 0.16, 1.5, { bevel: 0.03 }); pedestal(0, z, 0.16, 0.95, 1.05, 0.85); poner('g_diosa', 0, 1.2, z, 0, 1.12); O.at(0, 0, z + 0.43, 0, () => rotulo([['LOCO DATO', 0.3, 0.36], ['D · D', 0.3, 0.76]], 0.84, 0.6, 0, 0.72, z + 0.432, 0, '#6b2a1c')); for (const s of [-1, 1]) { O.lathe('barro', s * 1.35, 0, z + 0.45, [[0.2, 0], [0.24, 0.05], [0.3, 0.32], [0.34, 0.4], [0.31, 0.42], [0, 0.38]], 16, { color: 1.05 }); poner('mata', s * 1.35, 0.32, z + 0.45, rnd(0, 6), 0.42, 0.62, 0.42); } }
  for (const [x, z, a, l] of [[xe - 0.42, -6.4, -H, 3], [xe - 0.42, -0.6, -H, 3], [xe - 0.42, 4.6, -H, 2.6], [xo + 0.42, -4.4, H, 2.8], [xo + 0.42, 2.4, H, 2.8]]) banco(x, z, a, l, 0);
  for (const [q, x, y, z, a] of [['jarra', xo + 0.45, 0.45, 3.5, 2], ['ropa', xo + 0.42, 0.45, 1.3, H], ['ropa', xe - 0.42, 0.45, -5.3, H], ['jarra', xe - 0.5, 0.45, 0.6, 1], ['zuecos', xe - 1.0, 0, -0.9, -1.4], ['ropa', xo + 0.42, 0.45, -5.5, H + 0.1], ['jarra', xe - 0.42, 0.45, 3.6, 4]]) cosa(q, x, y, z, a);
  for (const [x, z, h] of [[xo + 0.45, -6.7, 1.25], [xo + 0.5, 4.5, 1.3], [xo + 0.95, 4.75, 1.05], [xe - 0.45, -8.6, 1.3], [xe - 0.95, -8.8, 1.1], [xe - 0.4, 1.5, 1.2]]) anfora(x, 0, z, h, -0.08, x < 0 ? -H : H);
  // Fuente de mármol del patio y mesa con aceites
  { const x = 3.1, z = -5.6, y = patioY(z); O.lathe('blanco', x, y, z, [[0.75, 0], [0.75, 0.12], [0.6, 0.14]], 24, {}); O.lathe('blanco', x, y + 0.1, z, [[0.26, 0], [0.16, 0.12], [0.13, 0.45], [0.18, 0.6], [0.5, 0.7], [0.7, 0.85], [0.72, 0.9], [0.64, 0.88], [0.3, 0.78], [0, 0.76]], 28); O.lathe('fria', x, y + 0.95, z, [[0.63, 0], [0, 0.001]], 26); O.lathe('bronce', x, y + 0.86, z, [[0.05, 0], [0.03, 0.2], [0.06, 0.28], [0, 0.3]], 10); O.lathe('chorro', x, y + 1.12, z, [[0.034, 0], [0.02, 0.14], [0.012, 0.3]], 8); }
  { const x = 3.2, z = 6.1, y = patioY(z); O.box('madera', x, y + 0.72, z, 1.2, 0.06, 0.6, { bevel: 0.01, skip: '' }); for (const s of [-1, 1]) for (const t of [-1, 1]) O.box('madera', x + s * 0.5, y, z + t * 0.22, 0.07, 0.72, 0.07); cosa('jarra', x - 0.35, y + 0.78, z, 0.5); cosa('ropa', x + 0.25, y + 0.78, z, 0.1); O.box('tela', x - 0.02, y + 0.785, z + 0.12, 0.24, 0.02, 0.3, { color: col(0.95, 0.88, 0.74) }); for (let i = 0; i < 3; i++) O.lathe('cobre', x - 0.08 + i * 0.11, y + 0.8, z + 0.08, [[0.03, 0], [0.045, 0.05], [0.015, 0.1], [0.025, 0.13], [0, 0.13]], 9); }

  // ---------- calles, vecinos y terreno ----------
  const zN = B.z0, zS = B.z1;
  for (let x = -35; x < 13; x++) for (let z = -26; z < 22; z++) { const a = max(-34.4, x), b = min(12.9, x + 1), c = max(-25.6, z), d = min(21.6, z + 1); if (b <= a || d <= c) continue; const xm = med(a, b), zm = med(c, d); if (xm > B.x0 && xm < B.x1 && zm > zN && zm < zS) { /* bajo el edificio */ } const cor = (u, v) => v >= zN - 0.6 && v < zS && u < B.x0 + 1 ? suelo(u, v) : suelo(u, v);
    const partes = zm > zN - 1 && zm < zN + 1 ? [[c, min(d, zN)], [max(c, zN), d]] : zm > zS - 1 && zm < zS + 1 ? [[c, min(d, zS)], [max(c, zS), d]] : [[c, d]]; for (const [z0, z1] of partes) { if (z1 - z0 < 0.01) continue; const m = med(z0, z1); if (xm > B.x0 && xm < B.x1 && m > zN && m < zS) continue; const calle = (m < zN && m > -19.9) || m > zS, y = (u, v) => cor(u, m < zN ? min(v, zN - 0.001) : max(v, m > zN ? zN + 0.001 : v)); O.quad(calle ? 'calle' : 'tierra', [a, y(a, z1), z1], [b, y(b, z1), z1], [b, y(b, z0), z0], [a, y(a, z0), z0], calle ? 1 : col(0.98, 0.95, 0.82)); } }
  // Aceras del decumano y muro de contención de la calle alta hacia el solar del oeste
  for (const [z, x0, x1] of [[zS + 0.62, B.x0 - 1.5, 12.9]]) for (let i = 0; i < 38; i++) { const w = (x1 - x0) / 38, x = x0 + (i + 0.5) * w; if (abs(x - med(...Q.calle)) < 0.9) continue; O.box('losa', x, -0.8, z, w - 0.015, 0.2, 1.2, { bevel: 0.03, color: tono(0.92, 1.12) }); }
  for (let i = 0; i < 40; i++) { const w = (12.9 + 34.4) / 40; O.box('losa', -34.4 + (i + 0.5) * w, -0.9, 21.0, w - 0.015, 0.36, 1.15, { bevel: 0.03, color: tono(0.92, 1.12) }); }
  bloque(O, 'sillar', -34.4, B.x0, zN - 0.5, zN, -0.4, 1.95); bloque(O, 'marmol', -34.4, B.x0, zN - 0.58, zN + 0.06, 1.95, 2.07, { bevel: 0.03 }); bloque(O, 'sillar', -34.4, 12.9, -20.4, -19.9, 0.6, 2.75); bloque(O, 'marmol', -34.4, 12.9, -20.46, -19.84, 2.75, 2.87, { bevel: 0.03 });
  for (const [x, z, w, d, h, a] of [[-29.6, -23.1, 5.6, 4.4, 3.9, H], [-20.5, -23.0, 6.0, 4.4, 5.2, 0], [-8.6, -23.1, 6.4, 4.4, 4.0, H], [3.6, -23.0, 5.4, 4.4, 5.1, 0]]) casa(x, z, a ? d : w, a ? w : d, h, a, suelo(x, z) - 0.3);
  for (const [x, z, s] of [[-25.1, -22.2, 1], [-15.9, -22.8, 0.92], [-14.3, -23.6, 1.1], [-3.4, -22.8, 1], [8.2, -22.4, 0.95], [10.6, -23.2, 1.12], [-33.2, -22.4, 0.8]]) { poner('cipres', x, suelo(x, z) - 0.1, z, rnd(0, 6), 0.72 * s, 0.86 * s, 0.72 * s); poner('mata', x + 0.9, suelo(x, z), z + 0.6, rnd(0, 6), 0.7); }
  for (const [x, z, s] of [[-32.3, -11.6, 0.8], [-32.0, 3.2, 0.9], [-32.4, 11.4, 0.72]]) poner('olivo', x, suelo(x, z) - 0.05, z, rnd(0, 6), s); for (let i = 0; i < 16; i++) poner('mata', rnd(-34, -30.5), suelo(-32, -15 + i * 1.8), -15 + i * 1.8, rnd(0, 6), rnd(0.3, 0.7)); for (let i = 0; i < 9; i++) poner('mata', rnd(-34, 12), suelo(0, -21.2), -21 + rnd(-0.2, 0.2), rnd(0, 6), rnd(0.35, 0.6));
  // Edificio vecino, cortado a la altura del pecho
  { const x0 = B.x1, x1 = 12.9; plano(O, 'signino', x0, x1, -14.8, zS, 0.02 - 0.0); O.quad('sillar', [x0, -1.2, zS], [x1, -1.2, zS], [x1, 0.02, zS], [x0, 0.02, zS]); for (const z of [zN + 0.3, -8.4, -1.2, 6.2, zS - 0.3]) { const h = 1.15 + 0.35 * sin(z * 3); bloque(O, 'muroEst', x0, x1, z - 0.28, z + 0.28, z < -15 ? 0.4 : 0, h, { color: EST.color }); plano(O, 'corte', x0, x1, z - 0.28, z + 0.28, h + 0.004); } plano(O, 'signino', x0, x1, zN, -14.8, 0.02);
    for (const z of [-4.8, 2.5]) { O.box('losa', 11.4, 0.02, z, 0.8, 0.12, 0.8, { bevel: 0.02 }); O.lathe('estuco', 11.4, 0.14, z, [[0.32, 0], [0.33, 0.08], [0.27, 0.12], [0.26, 0.95], [0.0, 0.98]], 18, { color: 1.05 }); } }
  peana(O, contorno, suelo); O.quad('peana', [-36.4, -5.6, -27.6], [14.9, -5.6, -27.6], [14.9, -5.6, 23.6], [-36.4, -5.6, 23.6], 0.5);
  const placa = [['TERMAS DEL PUERTO', 0.4, 0.36], ['CARTHAGO NOVA', 0.24, 0.72]]; rotulo(placa, 13, 1.9, -10.75, -3.35, 21.6 + 1.88, 0, '#38230c', { fondo: 1 }); rotulo(placa, 13, 1.9, -10.75, -3.35, -25.6 - 1.88, PI, '#38230c', { fondo: 1 });

  Obra.junta(O, R, N); O.meshes(mats, group); const cubiertas = { banos: new T.Group(), norte: new T.Group() }; R.meshes(mats, cubiertas.banos); N.meshes(mats, cubiertas.norte); void dentro; void haces; void cos;
  return { piezas, arriba, cubiertas, fuera, haces };
}
