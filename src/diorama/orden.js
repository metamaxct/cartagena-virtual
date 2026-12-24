// Piezas de arquitectura clásica comunes a los dioramas: columnas, entablamentos, frontones, tejados, suelos y casas.
import * as T from '../../vendor/three.module.js';
import { linePath } from './obra.js';
import { corniza, atica } from './teatro-obra.js';
const { sin, cos, abs, PI, hypot, max, min, round } = Math, H = PI / 2;
export const col = (r, g, b) => new T.Color(r, g, b);

// O: Obra; piezas: listas de matrices por talla; detalle: 1 alta … 0,4 ligera
export function taller(O, piezas, rnd, detalle = 1) {
  const e = new T.Euler(), q = new T.Quaternion(), p = new T.Vector3(), s3 = new T.Vector3();
  const seg = (n) => max(8, round(n * (0.4 + 0.6 * detalle))), teja = { pitch: detalle > 0.9 ? 0.46 : detalle > 0.5 ? 0.6 : 0.85 };
  // Coloca una talla respetando el sistema de coordenadas en curso.
  const poner = (k, x, y, z, yaw = 0, s = 1, sy = s, sz = s) => (piezas[k] ||= []).push(new T.Matrix4().compose(p.set(x, y, z), q.setFromEuler(e.set(0, yaw, 0)), s3.set(s, sy, sz)).premultiply(O.stack.at(-1)));
  const tono = (a = 0.86, b = 1.08) => { const k = rnd(a, b); return col(k * rnd(0.985, 1.03), k, k * rnd(0.93, 1.02)); };
  const inclina = (x, y, z, ang, fn, eje = 'Z') => { const m = new T.Matrix4()['makeRotation' + eje](ang).setPosition(x, y, z).premultiply(O.stack.at(-1)); O.stack.push(m); O.normals.push(new T.Matrix3().getNormalMatrix(m)); fn(); O.stack.pop(); O.normals.pop(); };
  const tri = (mat, a, b, c, color = 1, ao = 1, uv) => O.quad(mat, a, b, c, c, color, ao, uv && [...uv, uv[2]]);

  function columna(x, z, y, h, d, { mat = 'travertino', base = 'marmol', capitel = true, color = 1, bajo, media, giro = 0 } = {}) {
    const jonico = capitel === 'jonico', op = media === undefined ? {} : { from: media - H, to: media + H }, n = media === undefined ? seg(26) : seg(16), pl = 0.17 * d, cap = jonico ? 0.42 * d : capitel ? 1.12 * d : 0.42 * d, y0 = y + pl + 0.49 * d, hs = h - pl - 0.49 * d - cap, prof = [];
    O.box(base, x, y, z, d * 1.44, pl, d * 1.44, { bevel: 0.02 }); O.lathe(base, x, y + pl, z, atica, n, { scale: d, ...op });
    const r = (t) => d * 0.5 * (1 - 0.15 * t ** 1.7); for (let i = 0; i <= 8; i++) prof.push([i ? r(i / 8) : d * 0.515, (i / 8) * hs]);
    O.lathe(mat, x, y0, z, prof, n, { color, ...op }); if (bajo) O.lathe(bajo, x, y0, z, [[r(0) + 0.012, 0], [r(0.33) + 0.012, hs * 0.33], [r(0.33), hs * 0.334]], n, op);
    if (jonico) poner('z_jonico', x, y + h - cap - 0.004, z, giro, d);
    else if (capitel) poner('capitel', x, y + h - cap - 0.004, z, 0, d);
    else { O.lathe(base, x, y + h - cap, z, [[r(1), 0], [r(1) + 0.03 * d, 0.02 * d], [r(1), 0.05 * d], [r(1), 0.1 * d], [0.62 * d, 0.27 * d]], n, op); O.box(base, x, y + h - 0.15 * d, z, 1.28 * d, 0.15 * d, 1.28 * d, { bevel: 0.015 }); }
  }
  // Entablamento sobre un camino con la normal hacia fuera. ancho: grueso de la viga.
  function entabla(c, y, h, { mat = 'marmol', friso = 'friso', ancho = 0.8, roleo = false, dent = 0.2, sale = 1 } = {}) {
    const a = h * 0.36, f = h * 0.28, r = h - a - f, k = r * sale;
    O.sweep(mat, c, y, [[-ancho, 0, 0.6], [0, 0, 0.85], [0, a * 0.28], [0.02, a * 0.3], [0.02, a * 0.58], [0.04, a * 0.6], [0.04, a * 0.86], [0.09, a * 0.93], [0.09, a], [0, a]]);
    O.sweep(friso, c, y + a, [[0, 0, 0.7], [0, f, 0.6]]);
    O.sweep(mat, c, y + a + f, [[0, 0, 0.55], [0.09 * k, r * 0.08], [0.2 * k, r * 0.16], [0.2 * k, r * 0.42, 0.6], [0.42 * k, r * 0.46, 0.85], [0.95 * k, r * 0.5, 0.9], [0.95 * k, r * 0.7], [1.02 * k, r * 0.74], [1.2 * k, r * 0.94], [1.2 * k, r], [-ancho, r + 0.01]]);
    O.sweep(mat, c.map((v) => ({ ...v, x: v.x - v.nx * ancho * v.m, z: v.z - v.nz * ancho * v.m, nx: -v.nx, nz: -v.nz })).reverse(), y, [[0, 0, 0.6], [0, h, 0.7]], { color: 0.92 });
    for (let i = 0; i + 1 < c.length; i++) {
      const A = c[i], B = c[i + 1], l = hypot(B.x - A.x, B.z - A.z), yaw = Math.atan2(-(B.z - A.z), B.x - A.x), nx = sin(yaw), nz = cos(yaw), en = (paso, fn) => { const m = max(1, round(l / paso)); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m; fn(A.x + (B.x - A.x) * t, A.z + (B.z - A.z) * t, l / m); } };
      if (dent && detalle > 0.5) en(dent, (x, z, w) => O.box(mat, x + nx * 0.23 * k, y + a + f + r * 0.17, z + nz * 0.23 * k, w * 0.6, r * 0.25, 0.1 * k, { yaw, skip: 'btn', color: 1.03 }));
      if (roleo) en(f * 2.9, (x, z, w) => poner('roleo', x + nx * 0.004, y + a + f / 2, z + nz * 0.004, yaw, w, f / 0.34, 1.4));
    }
  }
  // Moldura suelta en línea recta, mirando a +Z del sistema en curso.
  const linea = (mat, w, y, z, prof, op) => O.sweep(mat, linePath([[-w / 2, z], [w / 2, z]]), y, prof, op);
  // Frontón mirando a +Z, con la base en y.
  function fronton(w, y, z, h, { mat = 'marmol', fondo = 'friso', sale = 0.5, grueso = 0.3 } = {}) {
    const ang = Math.atan2(h, w / 2), L = hypot(w / 2, h);
    tri(fondo, [-w / 2, y, z], [w / 2, y, z], [0, y + h, z], 1, [0.7, 0.7, 0.6, 0.6], [[0, 0], [w, 0], [w / 2, h]]);
    for (const s of [-1, 1]) inclina((s * w) / 4, y + h / 2, z, -s * ang, () => { O.box(mat, 0, -0.02, sale * 0.36, L + 0.12, grueso * 0.42, sale * 0.72, { bevel: 0.02, skip: 'n' }); O.box(mat, 0, grueso * 0.4, sale * 0.5, L + 0.34, grueso * 0.6, sale, { bevel: 0.04, skip: 'n' }); if (detalle > 0.5) { const n = round(L / 0.3); for (let i = 0; i < n; i++) O.box(mat, -L / 2 + ((i + 0.5) * L) / n, -0.1, sale * 0.24, 0.17, 0.11, sale * 0.45, { skip: 'n' }); } });
  }
  // Tejado a dos aguas con la cumbrera a lo largo de Z local.
  function dosAguas(w, l, y, h, { vuelo = 0.45, antefijas, R = O } = {}) {
    R.at(0, 0, 0, H, () => { for (const s of [-1, 1]) { R.tiles(-l / 2, l / 2, y, s * (w / 2 + vuelo), y + h, 0, rnd, teja); const a = [-l / 2, y - 0.05, s * (w / 2 + vuelo)], b = [l / 2, y - 0.05, s * (w / 2 + vuelo)], c = [l / 2, y + h - 0.05, 0], d = [-l / 2, y + h - 0.05, 0]; s > 0 ? R.quad('madera', b, a, d, c, 0.7, 0.6) : R.quad('madera', a, b, c, d, 0.7, 0.6); const e = [a, b, c, d].map(([x, v, z]) => [x, v + 0.03, z]); s > 0 ? R.quad('teja', e[0], e[1], e[2], e[3], 0.7, 0.8) : R.quad('teja', e[1], e[0], e[3], e[2], 0.7, 0.8); } R.box('teja', 0, y + h - 0.02, 0, l, 0.2, 0.32, { bevel: 0.08 }); });
    if (antefijas) for (const s of [-1, 1]) { const n = round(l / antefijas); for (let i = 0; i < n; i++) poner(i % 2 ? 'antefija2' : 'antefija', s * (w / 2 + vuelo + 0.02), y + 0.0, -l / 2 + ((i + 0.5) * l) / n, s * H, 0.85); }
  }
  // Tejado de una sola agua: el alero mira a +Z.
  function unAgua(w, z0, y0, z1, y1, { antefijas, orden = 0 } = {}) {
    O.tiles(-w / 2, w / 2, y0, z0, y1, z1, rnd, teja); O.quad('teja', [-w / 2, y0 - 0.02, z0 - 0.02], [w / 2, y0 - 0.02, z0 - 0.02], [w / 2, y1 - 0.02, z1], [-w / 2, y1 - 0.02, z1], 0.7, 0.8); O.quad('madera', [w / 2, y0 - 0.05, z0], [-w / 2, y0 - 0.05, z0], [-w / 2, y1 - 0.05, z1], [w / 2, y1 - 0.05, z1], 0.72, 0.6);
    const nv = round(w / 0.8); for (let i = 0; i < nv; i++) { const x = -w / 2 + ((i + 0.5) * w) / nv, L = hypot(z1 - z0, y1 - y0); inclina(x, (y0 + y1) / 2 - 0.19, (z0 + z1) / 2, Math.atan2(y1 - y0, abs(z1 - z0)), () => O.box('madera', 0, 0, 0, 0.1, 0.13, L, { color: 0.85, skip: 't' }), 'X'); }
    O.box('teja', 0, y1 - 0.03, z1 + 0.02, w, 0.2, 0.34, { bevel: 0.08 });
    if (antefijas) { const n = round(w / antefijas); for (let i = 0; i < n; i++) poner((i + orden) % 2 ? 'antefija2' : 'antefija', -w / 2 + ((i + 0.5) * w) / n, y0 - 0.03, z0 + 0.03, 0, 0.85); }
  }
  function losas(mat, x0, x1, z0, z1, y, dx, dz, { junta = 0.008, a = 0.86, b = 1.08, trabada = true, salta } = {}) {
    const nz = max(1, round((z1 - z0) / dz)), sz = (z1 - z0) / nz;
    for (let j = 0; j < nz; j++) { const m = max(1, round((x1 - x0) / dx)), w = (x1 - x0) / m, off = trabada && j % 2 ? -w / 2 : 0; for (let i = 0; i <= m; i++) { const u = max(x0, x0 + off + i * w), v = min(x1, x0 + off + (i + 1) * w), za = z0 + j * sz, zb = za + sz; if (v - u < 0.03 || salta?.((u + v) / 2, (za + zb) / 2)) continue; O.quad(mat, [u + junta, y, zb - junta], [v - junta, y, zb - junta], [v - junta, y, za + junta], [u + junta, y, za + junta], tono(a, b)); } }
  }
  const damero = (x0, x1, z0, z1, y, paso, m0, m1) => { const nx = round((x1 - x0) / paso), nz = round((z1 - z0) / paso), a = (x1 - x0) / nx, b = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * a, z = z0 + j * b, g = 0.003; O.quad((i + j) % 2 ? m0 : m1, [x + g, y, z + b - g], [x + a - g, y, z + b - g], [x + a - g, y, z + g], [x + g, y, z + g], tono(0.88, 1.1)); } };
  // Pared revestida, mirando a +Z y centrada: rodapié, placas de mármol, faja y paños pintados.
  function revestida(w, y0, y1, { zoc = 2.1, placas = ['africano', 'giallo', 'pavo'], n = max(1, round(w / 1.35)), pilastra = true, ini = 0, remate = true } = {}) {
    linea('travertino', w, y0, 0, [[0.07, 0, 0.6], [0.07, 0.12], [0.04, 0.18], [0.0, 0.24]]); const h = min(zoc, y1 - y0 - 0.3), a = w / n;
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * a; O.quad('pavo', [x - a / 2, y0 + 0.2, 0.004], [x + a / 2, y0 + 0.2, 0.004], [x + a / 2, y0 + h, 0.004], [x - a / 2, y0 + h, 0.004], tono(0.92, 1.05), [0.7, 0.7, 1, 1]); O.box(placas[(i + ini) % placas.length], x, y0 + 0.36, 0.02, a * 0.76, h - 0.52, 0.04, { bevel: 0.012, skip: 'bn', color: tono(0.9, 1.1), foot: 0.8 }); }
    linea('giallo', w, y0 + h, 0, [[0, 0, 0.7], [0.05, 0.03], [0.06, 0.1], [0.03, 0.14], [0, 0.16]]);
    if (y1 - y0 > h + 0.5) { O.quad('rojo', [-w / 2, y0 + h + 0.15, 0.002], [w / 2, y0 + h + 0.15, 0.002], [w / 2, y1, 0.002], [-w / 2, y1, 0.002], 1, [0.95, 0.95, 0.75, 0.75], [[-w / 2, 0], [w / 2, 0], [w / 2, y1 - y0 - h], [-w / 2, y1 - y0 - h]]); if (remate) linea('marmol', w, y1 - 0.42, 0, corniza(0.42, 0.34)); }
    if (pilastra) for (const s of [-1, 1]) { O.box('marmol', s * (w / 2 - 0.2), y0 + 0.02, 0.05, 0.36, y1 - y0 - 0.44, 0.1, { bevel: 0.015, skip: 'bn' }); O.box('marmol', s * (w / 2 - 0.2), y1 - 0.95, 0.07, 0.46, 0.5, 0.16, { bevel: 0.05, skip: 'bn' }); }
  }
  // Techo de casetones visto desde abajo, en la obra R.
  function casetones(R, x0, x1, z0, z1, y, paso = 1.25) {
    const nx = max(1, round((x1 - x0) / paso)), nz = max(1, round((z1 - z0) / paso)), a = (x1 - x0) / nx, b = (z1 - z0) / nz, cara = (m, x, z, w, d, h, c = 1) => R.quad(m, [x - w / 2, h, z - d / 2], [x + w / 2, h, z - d / 2], [x + w / 2, h, z + d / 2], [x - w / 2, h, z + d / 2], c, 0.8);
    cara('azul', (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y + 0.3);
    for (let i = 0; i <= nx; i++) R.box('madera', x0 + i * a, y, (z0 + z1) / 2, 0.26, 0.3, z1 - z0, { skip: 't', color: 0.95 }); for (let j = 0; j <= nz; j++) R.box('madera', (x0 + x1) / 2, y + 0.002, z0 + j * b, x1 - x0, 0.3, 0.26, { skip: 't', color: 0.95 });
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + (i + 0.5) * a, z = z0 + (j + 0.5) * b, w = a - 0.26, d = b - 0.26; for (const [m, g, h] of [['oro', 0.05, 0.05], ['rojoLiso', 0.12, 0.13], ['oro', 0.045, 0.21]]) for (const s of [-1, 1]) { const t = h * 1.1; R.box(m, x, y + h, z + s * (d / 2 - t), w - 2 * t + g, 0.1, g, { skip: 't' }); R.box(m, x + s * (w / 2 - t), y + h, z, g, 0.1, d - 2 * t + g, { skip: 't' }); } R.lathe('oro', x, y + 0.29, z, [[0.0, -0.1], [0.07, -0.07], [0.09, -0.02], [0.17, -0.03], [0.2, 0]].map(([r, v]) => [r, v]), 10); for (let k = 0; k < 8; k++) R.box('oro', x + 0.17 * cos((k * PI) / 4), y + 0.25, z + 0.17 * sin((k * PI) / 4), 0.09, 0.05, 0.05, { yaw: (-k * PI) / 4, skip: 't' }); }
  }
  // Muro exterior mirando a +Z: zócalo pintado, pilastras, imposta y ventanucos enrejados.
  function exterior(w, h, { y = 0, paso = 3.1, ventanas = true, mat = 'sillar' } = {}) {
    const n = max(1, round(w / paso)), a = w / n; O.quad('rojoLiso', [-w / 2, y, 0.012], [w / 2, y, 0.012], [w / 2, y + 1.25, 0.012], [-w / 2, y + 1.25, 0.012], col(0.95, 0.9, 0.9), [0.6, 0.6, 1, 1]); linea(mat, w, y + 1.25, 0, [[0, 0, 0.7], [0.07, 0.03], [0.07, 0.13], [0, 0.17]]); linea('grada', w, y - 0.1, 0, [[0.14, 0, 0.6], [0.14, 0.24], [0, 0.3]]); linea('marmol', w, y + h - 0.32, 0, corniza(0.32, 0.26));
    for (let i = 0; i <= n; i++) { const x = -w / 2 + i * a; O.box(mat, max(-w / 2 + 0.24, min(w / 2 - 0.24, x)), y, 0.05, 0.48, h - 0.34, 0.16, { bevel: 0.03, skip: 'bn', foot: 0.7, color: tono(0.98, 1.1) }); O.box('marmol', max(-w / 2 + 0.24, min(w / 2 - 0.24, x)), y + h - 0.62, 0.07, 0.6, 0.28, 0.22, { bevel: 0.05, skip: 'bn' });
      if (i < n && ventanas) { const u = x + a / 2, v = y + h * 0.6; O.quad('oscuro', [u - 0.32, v, 0.02], [u + 0.32, v, 0.02], [u + 0.32, v + 0.62, 0.02], [u - 0.32, v + 0.62, 0.02], 1.3); O.box('marmol', u, v - 0.12, 0.03, 0.9, 0.12, 0.14, { bevel: 0.02 }); O.box('marmol', u, v + 0.62, 0.03, 0.9, 0.12, 0.1, { bevel: 0.02 }); for (const e of [-1, 1]) O.box('marmol', u + e * 0.38, v, 0.03, 0.1, 0.62, 0.08); for (let q = -1; q < 2; q++) O.box('bronce', u + q * 0.17, v, 0.03, 0.025, 0.62, 0.025); O.box('bronce', u, v + 0.3, 0.03, 0.64, 0.025, 0.025); } }
  }
  const PAREDES = [col(1.05, 0.96, 0.8), col(1, 0.82, 0.62), col(1.08, 1.02, 0.92), col(0.98, 0.76, 0.6)];
  const casa = (x, z, w, d, h, yaw, y = 0) => O.at(x, y, z, yaw, () => {
    const c = PAREDES[Math.floor(rnd(0, 3.99))]; O.box('estuco', 0, -1.5, 0, w, h + 1.5, d, { color: c, foot: 0.72 }); O.box('estuco', 0, -1, 0, w + 0.06, 1.8, d + 0.06, { color: col(0.72, 0.42, 0.32) });
    const cum = w * 0.2; dosAguas(w, d + 0.7, h - 0.05, cum);
    for (const s of [-1, 1]) O.at(0, 0, 0, s > 0 ? 0 : PI, () => tri('estuco', [-w / 2, h, d / 2], [w / 2, h, d / 2], [0, h + cum, d / 2], c));
    for (const [px, pz, a, L] of [[0, d / 2 + 0.035, 0, w], [0, -d / 2 - 0.035, PI, w], [w / 2 + 0.035, 0, H, d], [-w / 2 - 0.035, 0, -H, d]]) O.at(px, 0, pz, a, () => {
      const n = max(1, round(L / 2.6)); for (let i = 0; i < n; i++) for (let k = 0; k < (h > 5 ? 2 : 1); k++) { const u = -L / 2 + ((i + 0.5) * L) / n, v = 1.5 + k * 2.7;
        if (!k && i === n >> 1) { O.box('madera', u, 0, 0, 1.3, 2.4, 0.12, { bevel: 0.02, color: 0.8 }); O.quad('oscuro', [u - 0.5, 0, 0.07], [u + 0.5, 0, 0.07], [u + 0.5, 2.2, 0.07], [u - 0.5, 2.2, 0.07], rnd(0.8, 2)); if (rnd() > 0.55) toldo(u, 2.95, 0.02, 2.2, 1.35, 0.6, rnd() > 0.5 ? col(0.72, 0.26, 0.17) : col(0.9, 0.78, 0.55)); continue; }
        O.box('marmol', u, v - 0.08, 0.02, 0.92, 0.1, 0.18, {}); O.quad('oscuro', [u - 0.34, v, 0.012], [u + 0.34, v, 0.012], [u + 0.34, v + 0.95, 0.012], [u - 0.34, v + 0.95, 0.012], 1.4); for (const g of [-1, 1]) O.box('madera', u + g * 0.52, v, 0.03, 0.34, 0.95, 0.05, { bevel: 0.01, color: rnd(0.75, 1) }); }
    });
  });
  // Toldo de listas que cae hacia +Z, con sus dos palos.
  function toldo(x, y, z, w, sale, cae, c, postes = true) {
    const n = max(4, round(w / 0.4)), claro = col(1, 0.92, 0.75), m = 4;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = x - w / 2 + (i * w) / n, b = a + w / n, p = (u, t) => [u, y - cae * t - 0.16 * sin(PI * t) * (0.7 + 0.3 * cos(((u - x) / w) * 6)), z + sale * t], t0 = j / m, t1 = (j + 1) / m; O.quad('tela', p(a, t1), p(b, t1), p(b, t0), p(a, t0), i % 2 ? c : claro, 1, [[0, sin(PI * t1)], [0, sin(PI * t1)], [0, sin(PI * t0)], [0, sin(PI * t0)]]); }
    for (let i = 0; i < n; i++) { const a = x - w / 2 + (i * w) / n, b = a + w / n; O.quad('tela', [a, y - cae - 0.2 + 0.05 * (i % 2), z + sale + 0.01], [b, y - cae - 0.2 + 0.05 * (i % 2), z + sale + 0.01], [b, y - cae, z + sale], [a, y - cae, z + sale], i % 2 ? c : claro, 0.95, [[0, 0.9], [0, 0.9], [0, 0], [0, 0]]); }
    if (postes) for (const s of [-1, 1]) O.lathe('madera', x + s * (w / 2 - 0.05), 0, z + sale - 0.03, [[0.045, 0], [0.035, y - cae + 0.05], [0, y - cae + 0.08]], 7);
  }
  const pedestal = (x, z, y, w, h, d = w, mat = 'marmol') => O.at(x, y, z, 0, () => { const p = linePath([[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]], true); O.sweep(mat, p, 0, [[0.12, 0, 0.7], [0.12, 0.12], [0.06, 0.18], [0, 0.24], [0, h - 0.2], [0.07, h - 0.13], [0.1, h - 0.1], [0.1, h], [-0.1, h]]); O.quad(mat, [-w / 2, h, d / 2], [w / 2, h, d / 2], [w / 2, h, -d / 2], [-w / 2, h, -d / 2]); });
  const barandal = (L, y, z, h = 0.9) => { const n = round(L / 0.34); for (let i = 0; i < n; i++) detalle > 0.5 ? O.lathe('marmol', -L / 2 + ((i + 0.5) * L) / n, y + 0.12, z, [[0.075, 0], [0.05, 0.06], [0.09, 0.24], [0.045, h * 0.62], [0.07, h - 0.24]], 7) : i % 2 || O.box('marmol', -L / 2 + ((i + 0.5) * L) / n, y + 0.1, z, 0.12, h - 0.2, 0.12); O.box('marmol', 0, y, z, L, 0.13, 0.3, { bevel: 0.02 }); O.box('marmol', 0, y + h - 0.13, z, L, 0.13, 0.32, { bevel: 0.03 }); };
  const anfora = (x, y, z, h = 0.95, inc = 0, yaw = 0, c = tono(0.8, 1.15)) => O.at(x, y, z, yaw, () => inclina(0, 0, 0, inc, () => { O.lathe('barro', 0, 0, 0, [[0.02, 0], [0.05, 0.1], [0.13, 0.32], [0.17, 0.58], [0.155, 0.74], [0.07, 0.82], [0.055, 0.96], [0.08, 0.99], [0.075, 1.02], [0.04, 1.0]], seg(12), { scale: h, color: c }); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const f = (t) => [s * (0.06 + 0.075 * sin(PI * t)) * h, (0.95 - 0.2 * t) * h], [a, b] = f(k / 4), [d, e2] = f((k + 1) / 4); inclina((a + d) / 2, (b + e2) / 2, 0, Math.atan2(e2 - b, d - a), () => O.box('barro', 0, 0, 0, hypot(d - a, e2 - b) + 0.01, 0.022 * h, 0.03 * h, { color: c })); } }, 'X'));
  const cesta = (x, y, z, r, h, que, n = 14) => { O.lathe('mimbre', x, y, z, [[r * 0.72, 0], [r * 0.9, h * 0.5], [r, h], [r * 0.93, h], [r * 0.7, h * 0.45]], seg(14), { color: tono(0.85, 1.1) }); if (que) { const [c, s] = que; for (let i = 0; i < n; i++) { const a = i * 2.4, q2 = r * 0.72 * Math.sqrt(i / n); O.lathe('fruta', x + q2 * cos(a), y + h * 0.82 + (r - q2) * 0.28, z + q2 * sin(a), [[0, -s], [s * 0.75, -s * 0.65], [s, 0], [s * 0.7, s * 0.7], [0, s]], 7, { color: c.clone().multiplyScalar(rnd(0.8, 1.15)) }); } } };
  const brasero = (x, y, z, s = 1) => O.at(x, y, z, 0, () => { O.lathe('bronce', 0, 0.92, 0, [[0.03, -0.1], [0.2, -0.05], [0.3, 0.08], [0.34, 0.2], [0.38, 0.22], [0.36, 0.25], [0.28, 0.16], [0, 0.12]], seg(20)); for (let i = 0; i < 3; i++) O.at(0, 0, 0, (i * 2 * PI) / 3 + 0.5, () => { inclina(0, 0.45, 0.24, 0.12, () => O.box('bronce', 0, -0.45, 0, 0.05, 0.98, 0.05, { bevel: 0.01 }), 'X'); O.box('bronce', 0, 0, 0.32, 0.1, 0.06, 0.14, { bevel: 0.02 }); O.lathe('oro', 0, 0.98, 0.3, [[0, -0.05], [0.05, 0], [0, 0.06]], 8); }); O.lathe('bronce', 0, 0.42, 0, [[0.2, 0], [0.22, 0.02], [0.2, 0.04], [0.18, 0.02], [0.2, 0]], 16); O.lathe('ascua', 0, 1.06, 0, [[0.27, 0], [0.15, 0.05], [0, 0.07]], 12); }, s);
  return { poner, tono, inclina, tri, columna, entabla, linea, fronton, dosAguas, unAgua, losas, damero, revestida, exterior, casetones, casa, toldo, pedestal, barandal, anfora, cesta, brasero, seg, teja };
}
// Peana moldurada y corte del terreno a lo largo de un contorno; altura(x, z) da el borde superior.
export function peana(O, contorno, altura, { fondo = -1.3 } = {}) {
  // La moldura sale hacia fuera solo con el contorno en este sentido; si viene al revés, se da la vuelta
  if (contorno.reduce((k, A, i) => { const B = contorno[(i + 1) % contorno.length]; return k + A[0] * B[1] - B[0] * A[1]; }, 0) > 0) contorno = [...contorno].reverse();
  const capas = [col(0.5, 0.46, 0.44), col(0.66, 0.6, 0.55), col(0.58, 0.54, 0.52), col(0.8, 0.73, 0.64), col(0.66, 0.57, 0.5), col(0.78, 0.71, 0.63), col(0.6, 0.55, 0.42)], n = capas.length;
  contorno.forEach((A, i) => { const B = contorno[(i + 1) % contorno.length], L = hypot(B[0] - A[0], B[1] - A[1]), m = max(1, round(L)); for (let j = 0; j < m; j++) { const at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], a = at(j / m), b = at((j + 1) / m), y = (p, t) => altura(p[0], p[1]) * t + fondo * (1 - t) + (t > 0 && t < 1 ? 0.14 * sin(p[0] * 0.3 + p[1] * 0.4 + t * 9) : 0); for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n; O.quad('tierra', [a[0], y(a, t0), a[1]], [b[0], y(b, t0), b[1]], [b[0], y(b, t1), b[1]], [a[0], y(a, t1), a[1]], capas[k]); } } });
  O.sweep('peana', linePath(contorno, true), -5.6, [[2.6, 0, 0.6], [2.6, 0.5], [2.3, 0.7], [2.0, 0.85], [1.75, 1.3], [1.45, 2.1], [1.3, 2.9], [1.3, 3.2], [1.6, 3.35], [1.85, 3.6], [1.85, 4.0], [1.6, 4.2], [0.9, 4.32], [-0.2, 4.34]]);
}
