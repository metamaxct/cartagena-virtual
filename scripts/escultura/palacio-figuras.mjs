// Gente del Palacio hacia 1908: damas, caballeros, pueblo y uniformes esculpidos como campos de distancia.
// A diferencia de figuras.mjs, cada prenda se malla por separado: así los bordes de color (pechera, solapas, cinta)
// salen limpios y cada pieza sabe a qué hueso va. Metros; mira hacia +Z, su izquierda es +X; de pie el suelo es y = 0 y
// sentado y = 0 es el asiento. Canales: piel, pelo, tela (TUNIC), manto (MANTLE), orla, cinto y RAW (color fijo).
import { capsule, along, ellipsoid, sphere, roundBox, smin, smax, clamp, smooth, mix, noise, mesh, simplify, shade } from './taller.mjs';
import { face, hand, handFrame } from './figuras.mjs';
import { carveBeast } from './foro.mjs';
const { sin, cos, abs, min, max, sqrt, atan2, hypot, exp, floor, ceil, PI } = Math;
const SKIN = 0, HAIR = 1, TELA = 2, MANTO = 3, RAW = 4;

const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const chain = (pts, r) => (p) => { let d = 9; for (let i = 0; i + 1 < pts.length; i++) d = min(d, capsule(p, pts[i], pts[i + 1], Array.isArray(r) ? r[i] : r, Array.isArray(r) ? r[i + 1] : r)); return d; };
const caja = (pts, m) => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p[i] - m); hi[i] = max(hi[i], p[i] + m); } return [...lo, ...hi]; };
// Pliegue: cresta ancha y valle en V.
const pleat = (u) => { const t = abs((((u % 1) + 1) % 1) * 2 - 1); return 1 - 1.7 * t * t * t - 0.25; };

// Cuerpo de secciones elípticas: tabla [y, rx, rz, zc] de abajo arriba, interpolada con suavidad.
function loft(T) {
  const at = (y) => {
    let i = 1; while (i < T.length - 1 && T[i][0] < y) i++;
    const a = T[i - 1], b = T[i], t = clamp((y - a[0]) / (b[0] - a[0])), P = T[i - 2] || a, N = T[i + 1] || b;
    return [1, 2, 3].map((k) => { const m0 = (b[k] - P[k]) / (b[0] - P[0]) * (b[0] - a[0]), m1 = (N[k] - a[k]) / (N[0] - a[0]) * (b[0] - a[0]), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b[k] + (t3 - t2) * m1; });
  };
  const lo = T[0][0], hi = T[T.length - 1][0];
  const f = (p, off = 0) => {
    const [rx, rz, zc] = at(clamp(p[1], lo, hi)), x = p[0] / (rx + off), z = (p[2] - zc) / (rz + off), k = sqrt(x * x + z * z);
    const d = (k - 1) * (min(rx, rz) + off), dy = max(lo - p[1], p[1] - hi);
    return dy > 0 ? hypot(max(d, 0), dy) + min(d, 0) * 0 : max(d, dy);
  };
  f.at = at; f.front = (y) => { const r = at(y); return r[2] + r[1]; };
  return f;
}

// ---------- cabeza (coordenadas locales: origen en el centro) ----------
const HC = [0, 1.6, 0.016], NECK = [0, 1.49, -0.004];
function pelo(q, kind, seed) {
  const [x0, y, z] = q, x = abs(x0), p = [x, y, z];
  if (kind === 'dama') { // recogido alto y hueco a la moda de 1908, con moño
    let d = ellipsoid(p, [0, 0.05, -0.018], [0.11, 0.096, 0.119]);
    d = smin(d, ellipsoid(p, [0.052, 0.018, -0.02], [0.056, 0.075, 0.09]), 0.03);
    d = smax(d, -ellipsoid(p, [0, -0.026, 0.092], [0.068, 0.1, 0.076]), 0.006); // el rostro
    d = smax(d, -0.052 - y - 0.5 * min(0, z), 0.015);
    d = smin(d, sphere(p, [0, 0.035, -0.118], 0.054), 0.025);
    const u = atan2(x, y - 0.0) * 9 + z * 55 + 2.2 * noise(x0 * 25, y * 25, z * 25);
    return d - 0.0024 * pleat(u * 0.7);
  }
  let d = ellipsoid(p, [0, 0.038, -0.014], [0.082, 0.091, 0.103]);
  const line = z > 0.02 ? mix(-0.005, 0.082, smooth(0.02, 0.068, z)) : mix(-0.005, -0.062, smooth(0.02, -0.05, z));
  d -= 0.0014 * pleat(x * 62 + y * 36 + 1.2 * noise(x0 * 22, y * 22, z * 22)) + 0.001;
  if (kind === 'calvo') d = max(d, y - 0.038);
  d = smax(d, line - y, 0.008);
  d = smax(d, -sphere(p, [0.079, -0.006, -0.006], 0.03), 0.004); // las orejas
  return smin(d, capsule(p, [0.07, 0.015, 0.022], [0.066, -0.032, 0.026], 0.0075, 0.004), 0.008); // patillas
}
const bigote = (q, grande) => { const p = [abs(q[0]), q[1], q[2]]; let d = capsule(p, [0.002, -0.0425, 0.1035], [0.021, -0.049, 0.097], 0.0068 * grande, 0.0058 * grande); d = smin(d, capsule(p, [0.021, -0.049, 0.097], [0.037 * grande, -0.056 + 0.014 * (grande - 1), 0.083], 0.0056 * grande, 0.0022), 0.004); return d - 0.0007 * pleat(q[0] * 420); };

// ---------- montaje ----------
// Las prendas se describen de pie; para sentados, todo lo que va sobre la cadera baja al asiento y se inclina.
function obra(spec) {
  const o = { sit: 0, lean: 0, woman: 0, s: 1, hs: 1, seed: 1, ...spec }, sit = o.sit, off = sit ? 0.85 : 0, cl = cos(o.lean), sl = sin(o.lean), hipY = 0.95 - off;
  const world = ([x, y, z]) => { const dy = y - 0.95; return [x, hipY + dy * cl - z * sl, dy * sl + z * cl]; };
  const back = (p) => { const y = p[1] - hipY, z = p[2]; return [p[0], 0.95 + y * cl + z * sl, -y * sl + z * cl]; };
  const pieces = [], W = o.woman ? 0.15 : 0.183;
  const S = [[W, 1.385, -0.012], [-W, 1.385, -0.012]], A = [o.armL, o.armR];
  const pose = (s) => ({ S: S[s], E: A[s][0], W: A[s][1] });
  // pieza: { sdf, box (lista de puntos), m (margen), cell, tris, t (canal), c (color o función), bone, fine, upper, far }
  const put = (x) => {
    const upper = x.upper !== false;
    const sdf = upper && (sit || o.lean) ? (p) => x.sdf(back(p)) : x.sdf;
    const nsdf = x.nsdf && upper && (sit || o.lean) ? { nsdf: (p) => x.nsdf(back(p)) } : {};
    let esq = x.box; if (upper && o.lean > 0.5) { const c = caja(x.box, 0); esq = Array.from({ length: 8 }, (_, i) => [c[i & 1 ? 3 : 0], c[i & 2 ? 4 : 1], c[i & 4 ? 5 : 2]]); } // muy doblados, la caja se toma por sus ocho esquinas
    const pts = esq.map((q) => (upper && (sit || o.lean) ? world(q) : q));
    pieces.push({ tris: 200, cell: 0.007, c: [1, 1, 1], t: TELA, far: 1, ...x, ...nsdf, upper, sdf, box: caja(pts, x.m ?? 0.02) });
  };
  return { o, sit, hipY, W, S, pose, put, pieces, world, back };
}

// ---------- pesos ----------
const BONE = {
  torso: (p, c) => { const out = c.zero(), up = smooth(0.97, 1.17, p[1]), head = smooth(1.46, 1.55, p[1]); out[2] = head; out[1] = (1 - head) * up; out[0] = (1 - head) * (1 - up); return out; },
  head: (p, c) => { const out = c.zero(), k = smooth(1.42, 1.51, p[1]); out[2] = k; out[1] = 1 - k; return out; },
  hat: (p, c) => { const out = c.zero(); out[2] = 1; return out; },
  // levita o chaqueta: los faldones acompañan a medias a cada muslo
  coat: (p, c) => { const out = BONE.torso(p, c); if (p[1] < 0.97 && !c.sit) { const k = 0.62 * smooth(0.97, 0.68, p[1]), l = smooth(-0.07, 0.07, p[0]); out[0] = 1 - k; out[1] = 0; out[7] = k * l; out[9] = k * (1 - l); } if (c.sit && p[1] < 0.95) { out.fill(0); out[0] = 1; } return out; },
  // falda larga: se queda en la cadera, algo en los muslos y lo justo en el tronco para que la multitud no la retuerza
  skirt: (p, c) => { const out = BONE.torso(p, c); if (p[1] < 1.0 && !c.sit) { const k = smooth(1.0, 0.75, p[1]), t = 0.42 * k, m = 0.34 * smooth(0.9, 0.35, p[1]), l = smooth(-0.14, 0.14, p[0]); out[1] = max(out[1] * (1 - k), t); out[7] = m * l; out[9] = m * (1 - l); out[0] = 1 - out[1] - out[7] - out[9]; } return out; },
  hips: (p, c) => { const out = c.zero(); out[0] = 1; return out; },
  legL: (p, c) => c.leg(p, 1), legR: (p, c) => c.leg(p, -1),
  footL: (p, c) => { const out = c.zero(); out[8] = 1; return out; }, footR: (p, c) => { const out = c.zero(); out[10] = 1; return out; },
  armL: (p, c) => c.arm(p, 0), armR: (p, c) => c.arm(p, 1),
  foreL: (p, c) => { const out = c.zero(); out[4] = 1; return out; }, foreR: (p, c) => { const out = c.zero(); out[6] = 1; return out; },
  chest: (p, c) => { const out = c.zero(); out[1] = 1; return out; },
};

// ---------- cabeza, manos y brazos ----------
function cabeza(B, { hair = 'corto', mustache = 0, beard = 0, seed = 1, smile = 0.3, old = 0, earrings = 0 }) {
  const { put, o } = B, local = (p) => [p[0] - HC[0], p[1] - HC[1], p[2] - HC[2]], box = [[0, 1.6, 0.0]];
  const opt = { woman: o.woman, seed, smile, old };
  put({ name: 'cara', head: 1, t: SKIN, sdf: (p) => face(local(p), opt), box: [[-0.09, 1.42, -0.1], [0.09, 1.72, 0.12]], cell: 0.0034, tris: 1750, mirror: 1, bone: 'head', fine: 'head', face: 1 });
  if (hair !== 'ninguno') put({ name: 'pelo', head: 1, t: HAIR, sdf: (p) => pelo(local(p), hair, seed), box: hair === 'dama' ? [[-0.13, 1.52, -0.19], [0.13, 1.76, 0.11]] : [[-0.1, 1.5, -0.14], [0.1, 1.73, 0.11]], cell: hair === 'dama' ? 0.0048 : 0.0042, tris: hair === 'dama' ? 950 : 520, bone: 'head', fine: 'head', aoMin: 0.75 });
  if (mustache) put({ name: 'bigote', head: 1, t: HAIR, sdf: (p) => bigote(local(p), mustache), box: [[-0.05, 1.53, 0.08], [0.05, 1.58, 0.125]], cell: 0.0028, tris: 170, mirror: 1, bone: 'head', fine: 'head', far: 0 });
  if (beard) put({ name: 'barba', head: 1, t: HAIR, sdf: (p) => { const q = local(p), x = abs(q[0]); let d = ellipsoid([x, q[1], q[2]], [0, -0.082, 0.042], [0.058, 0.048, 0.056]); d = smax(d, q[1] + 0.047 - 0.9 * max(0, x - 0.028), 0.008); return d - 0.003 * pleat(q[0] * 150 + q[1] * 40); }, box: [[-0.07, 1.46, 0], [0.07, 1.58, 0.12]], cell: 0.0042, tris: 220, bone: 'head', fine: 'head' });
  if (earrings) put({ name: 'pendientes', head: 1, t: RAW, c: [0.95, 0.9, 0.82], sdf: (p) => { const q = local(p), x = abs(q[0]); return min(sphere([x, q[1], q[2]], [0.079, -0.042, -0.002], 0.006), sphere([x, q[1], q[2]], [0.079, -0.055, -0.002], 0.0075)); }, box: [[-0.09, 1.52, -0.02], [0.09, 1.57, 0.02]], cell: 0.003, tris: 60, bone: 'head', far: 0 });
  void box;
}
// Manos (con guante si se da color). dir y palm orientan la mano desde la muñeca.
function manos(B, { glove, curl = [0.35, 0.35], dir = [], palm = [] } = {}) {
  [0, 1].forEach((i) => {
    const s = i ? -1 : 1, { E, W } = B.pose(i), f = handFrame(W, dir[i] || sub(W, E), palm[i] || [-s, 0, 0]), c = add(W, f.y, 0.07);
    B.put({ name: 'mano' + i, t: glove ? RAW : SKIN, c: glove || [1, 1, 1], sdf: (p) => hand(p, f, s, curl[i]), box: [c], m: 0.12, cell: 0.0034, tris: 520, bone: i ? 'foreR' : 'foreL', arm: 1 });
  });
}
function mangas(B, { t = TELA, c = [1, 1, 1], r = [0.062, 0.047, 0.036], puff = 0, cuff, cuffLace = 0, name = 'manga' } = {}) {
  [0, 1].forEach((i) => {
    const { S, E, W } = B.pose(i), end = lerp(E, W, 0.93), sx = i ? -1 : 1;
    const sdf = (p) => {
      let a = capsule(p, S, E, r[0], r[1]); const k = along(p, S, E);
      a = smin(a, sphere(p, add(S, [-sx * 0.012, -0.012, 0]), r[0] * 0.98), 0.02);
      if (puff) { a = smin(a, ellipsoid(p, lerp(S, E, 0.22), [puff, puff * 1.3, puff]), 0.03); if (a < 0.05) a -= 0.005 * pleat(atan2(p[2] - S[2], p[0] - S[0]) * 2.6 + k * 2) * smooth(0.75, 0.35, k); }
      let b = capsule(p, E, end, r[1] * 0.98, r[2]);
      let d = smin(a, b, 0.018);
      if (!puff && d < 0.02) d -= 0.0028 * exp(-(((k - 0.93) / 0.07) ** 2)) * sin(k * 90) + 0.002 * exp(-((along(p, E, W) / 0.16) ** 2)) * sin(along(p, S, W) * 75); // arrugas en el codo
      return max(d, (along(p, E, W) - 0.93) * hypot(...sub(W, E)));
    };
    B.put({ name: name + i, t, c, sdf, box: [S, E, W], m: max(puff, r[0]) + 0.03, cell: 0.0065, tris: 300, bone: i ? 'armR' : 'armL', arm: 1 });
    if (cuff) { const a = lerp(E, W, 0.84), b = lerp(E, W, 0.985); B.put({ name: 'puno' + i, t: RAW, c: cuff, sdf: (p) => { let d = capsule(p, a, b, r[2] * 0.93, r[2] * (cuffLace ? 1.45 : 0.9)); if (cuffLace) d -= 0.003 * sin(atan2(p[2] - b[2], p[0] - b[0]) * 14) * smooth(0, 0.7, along(p, a, b)); return d; }, box: [a, b], m: 0.06, cell: 0.004, tris: 80, bone: i ? 'foreR' : 'foreL', arm: 1, far: 0 }); }
  });
}
function zapatos(B, { c = [0.09, 0.08, 0.085], a, pointed = 0, leg = 1 } = {}) {
  [0, 1].forEach((i) => {
    const s = i ? -1 : 1, k = a[i];
    B.put({ name: 'zapato' + i, upper: false, t: RAW, c, box: [k], m: 0.2, cell: 0.0048, tris: 130, bone: i ? 'footR' : 'footL', sdf: (p) => {
      const q = [p[0] - k[0] - s * 0.004, p[1] - (k[1] - 0.085), p[2] - k[2]];
      let d = smin(capsule(q, [0, 0.042, -0.02], [s * 0.008, 0.032, 0.085], 0.043, 0.036), capsule(q, [s * 0.008, 0.032, 0.085], [s * 0.016, 0.024, pointed ? 0.158 : 0.135], 0.036, pointed ? 0.015 : 0.027), 0.02);
      d = smin(d, capsule(q, [0, 0.05, -0.012], [0, 0.11, -0.008], 0.043, 0.04), 0.025);
      return smax(d, 0.004 - q[1], 0.006);
    } });
  });
}

// ---------- caballero ----------
const TORSO = loft([[0.9, 0.152, 0.108, -0.006], [0.98, 0.146, 0.103, -0.004], [1.08, 0.13, 0.093, 0], [1.19, 0.142, 0.103, 0.004], [1.3, 0.164, 0.117, 0.006], [1.385, 0.17, 0.104, -0.006], [1.44, 0.138, 0.08, -0.01], [1.475, 0.078, 0.066, -0.006], [1.51, 0.056, 0.056, -0.005]]);
const busto = (p, off = 0, W = 0.183) => smin(TORSO(p, off), capsule(p, [-W + 0.02, 1.393, -0.014], [W - 0.02, 1.393, -0.014], 0.044 + off), 0.045);
// o: { coat:'levita'|'chaqueta'|'cerrada'|'blusa'|'marinera'|'librea', trousers, legs, ... }
function hombre(B, { coat = 'levita', hem = 0.53, legs = {}, coatT = TELA, coatC = [1, 1, 1], legT = MANTO, legC = [1, 1, 1], vest = [MANTO, [1, 1, 1]], tie = [TELA, [1, 1, 1], 1], shirt = [0.95, 0.93, 0.88], shorts, collar = true, vtop = 0.062, vbot = 1.215, buttons, sleeves = {}, shoes, legR = 0, faja, belt }) {
  const { put, sit, o } = B, S = o.sit;
  // ---- piernas ----
  const spread = legs.spread ?? 0.093, step = legs.step ?? 0.0;
  const L = [0, 1].map((i) => {
    const s = i ? -1 : 1;
    return S ? { h: [s * 0.09, 0.09, 0.0], k: [s * (legs.kx ?? 0.125), 0.115, 0.43], a: [s * (legs.kx ?? 0.125), legs.foot?.[0] ?? -0.395, (legs.foot?.[1] ?? 0.47) + s * 0.02] }
      : { h: [s * 0.088, 0.93, 0], k: [s * spread, 0.5, 0.006 + s * step * 0.4], a: [s * spread, 0.09, -0.012 + s * step] };
  });
  B.L = L;
  [0, 1].forEach((i) => {
    const { h, k, a } = L[i], s = i ? -1 : 1, low = lerp(k, a, 0.97);
    put({ name: 'pierna' + i, upper: false, t: legT, c: legC, box: [h, k, a], m: 0.12, cell: 0.0065, tris: 250, bone: i ? 'legR' : 'legL', sdf: (p) => {
      let d = smin(capsule(p, h, k, 0.076 + legR, 0.056 + legR), capsule(p, k, low, 0.057 + legR, 0.05 + legR), 0.018);
      if (d < 0.03) {
        const u = p[1] > k[1] ? along(p, h, k) : along(p, k, a), c = p[1] > k[1] && !S ? lerp(h, k, u) : lerp(k, a, clamp(u));
        if (!S) d -= 0.0042 * exp(-(((p[0] - c[0]) / 0.007) ** 2)) * smooth(-0.01, 0.04, p[2] - c[2]); // raya planchada
        if (!S) d -= 0.004 * exp(-(((p[1] - 0.15) / 0.045) ** 2)) * sin(p[1] * 120 + p[0] * 30) + 0.003 * exp(-(((p[1] - 0.47) / 0.04) ** 2)) * sin(p[1] * 130) * smooth(0, -0.04, p[2] - k[2]);
      }
      return max(d, S ? -9 : a[1] - 0.04 - p[1]);
    } });
  });
  zapatos(B, { a: L.map((l) => l.a), ...(shoes || {}) });
  if (shorts) [0, 1].forEach((i) => { const { h, k } = L[i], e = lerp(h, k, 0.93); put({ name: 'calzon' + i, upper: false, t: shorts[0], c: shorts[1], sdf: (p) => max(capsule(p, h, e, 0.088, 0.064), (along(p, h, k) - 0.93) * 0.4), box: [h, k], m: 0.12, cell: 0.0065, tris: 170, bone: i ? 'legR' : 'legL' }); });
  put({ name: 'cadera', upper: false, t: shorts ? shorts[0] : legT, c: shorts ? shorts[1] : legC, box: [[0, B.hipY, 0]], m: 0.2, cell: 0.008, tris: 140, bone: 'hips', far: S, sdf: (p) => {
    if (S) return smin(ellipsoid(p, [0, 0.1, -0.02], [0.152, 0.098, 0.125]), min(capsule(p, L[0].h, lerp(L[0].h, L[0].k, 0.35), 0.082), capsule(p, L[1].h, lerp(L[1].h, L[1].k, 0.35), 0.082)), 0.04);
    return smin(ellipsoid(p, [0, 0.93, -0.008], [0.13, 0.095, 0.092]), min(capsule(p, L[0].h, lerp(L[0].h, L[0].k, 0.3), 0.07), capsule(p, L[1].h, lerp(L[1].h, L[1].k, 0.3), 0.07)), 0.03);
  } });

  // ---- cuerpo ----
  const skirt = loft([[min(hem, 0.9) - 0.001, ...(hem < 0.62 ? [0.19, 0.142] : hem < 0.75 ? [0.182, 0.136] : [0.172, 0.126]), -0.008], [(hem + 1.0) / 2, 0.182, 0.132, -0.008], [0.95, 0.172, 0.124, -0.006], [1.06, 0.133, 0.096, 0]]);
  const closed = coat === 'cerrada' || coat === 'blusa' || coat === 'marinera';
  const vw = (y) => mix(0.004, vtop, clamp((y - vbot) / (1.475 - vbot)));
  const V = (p, grow = 0) => max(abs(p[0]) - vw(p[1]) - grow, vbot - grow - p[1], 0.02 - p[2]);
  const blusa = coat === 'blusa' || coat === 'marinera';
  const off = blusa ? 0.014 : 0.012;
  const body = (p) => {
    let d = busto(p, off, B.W);
    if (d < 0.05) {
      d -= 0.0032 * pleat(p[0] * 13 + 1.4 * noise(p[0] * 7, p[1] * 7, o.seed) + (p[1] - 1.1) * p[0] * 14) * smooth(1.3, 1.12, p[1]) * (blusa ? 2.2 : 1);
      if (!closed) d -= 0.002 * exp(-(((p[0] - 0.0) / 0.004) ** 2)) * smooth(vbot, vbot - 0.02, p[1]) * smooth(0.04, 0.07, p[2]);
      d += 0.004 * exp(-((p[0] / 0.008) ** 2)) * smooth(0, -0.05, p[2]) * (blusa ? 0 : 1); // costura de la espalda
    }
    d = max(d, 0.98 - p[1]);
    if (!S) {
      const q = skirt(p, blusa ? 0.008 : 0);
      let f = max(q, -(q + 0.022), p[1] - 1.03); // faldón hueco
      f = max(f, hem - p[1] + (coat === 'levita' ? 0.012 * smooth(0, 0.1, p[2]) : 0));
      if (!closed) { const open = 0.002 + max(0, 1.04 - p[1]) * (coat === 'levita' ? 0.15 : 0.22); f = max(f, -max(abs(p[0]) - open, -p[2])); }
      if (coat === 'levita') f = max(f, -max(abs(p[0]) - 0.0035, p[2], p[1] - 0.86));
      if (f < 0.03) f -= 0.004 * pleat(atan2(p[0], p[2]) * 2.6 + noise(p[0] * 6, p[1] * 2, 3)) * smooth(1.0, 0.7, p[1]) * smooth(0.02, -0.05, p[2]);
      d = smin(d, f, 0.025);
    }
    return d;
  };
  put({ name: 'levita', t: coatT, c: coatC, sdf: closed ? body : (p) => smax(body(p), -V(p), 0.004), box: [[-0.24, S ? 0.96 : hem, -0.17], [0.24, 1.53, 0.17]], cell: 0.0062, tris: 1450, bone: 'coat', aoMin: 0.5 });
  if (closed && collar && coat !== 'marinera') put({ name: 'tirilla', t: coatT, c: coatC.map((v) => v * 0.92), sdf: (p) => { const r = hypot(p[0], p[2] + 0.005); return max(abs(r - 0.058) - 0.006, abs(p[1] - 1.487) - 0.022, -max(abs(p[0]) - 0.004, -p[2])); }, box: [[-0.07, 1.46, -0.07], [0.07, 1.52, 0.07]], cell: 0.0036, tris: 110, bone: 'head', far: 0 });
  if (!closed) {
    put({ name: 'camisa', t: RAW, c: shirt, sdf: (p) => max(busto(p, 0.001, B.W), V(p, 0.012), p[1] - 1.485), box: [[-0.08, vbot - 0.02, 0.02], [0.08, 1.49, 0.14]], cell: 0.0046, tris: 130, bone: 'chest' });
    if (vest) { const vtop2 = 1.335; put({ name: 'chaleco', t: vest[0], c: vest[1], sdf: (p) => max(busto(p, 0.0055, B.W), V(p, 0.012), abs(p[0]) * 1.5 + p[1] - vtop2 - 0.045, vbot - 0.03 - p[1]), box: [[-0.07, vbot - 0.04, 0.02], [0.07, 1.36, 0.15]], cell: 0.0046, tris: 140, bone: 'chest' }); }
    // solapas con su muesca
    put({ name: 'solapas', t: coatT, c: coatC.map((v) => v * 0.78), sdf: (p) => {
      const y = p[1], x = abs(p[0]), w = vw(y), ancho = 0.006 + 0.036 * smooth(vbot, 1.37, y) - 0.02 * exp(-(((y - 1.412) / 0.011) ** 2)) - 0.014 * smooth(1.43, 1.48, y);
      return max(busto(p, off + 0.0055, B.W), w - x, x - w - ancho, vbot - y, y - 1.47, 0.02 - p[2]);
    }, box: [[-0.11, vbot, 0.02], [0.11, 1.48, 0.15]], cell: 0.0042, tris: 220, bone: 'chest', far: 0 });
    if (tie) { const zf = (y) => TORSO.front(y) + 0.002; put({ name: 'corbata', t: tie[0], c: tie[1], band: tie[2] ? 0.15 : 1, sdf: (p) => min(ellipsoid(p, [0, 1.436, zf(1.436) + 0.006], [0.017, 0.015, 0.011]), capsule([p[0] * 0.6, p[1], p[2]], [0, 1.425, zf(1.425) + 0.001], [0, 1.352, zf(1.352) + 0.002], 0.007, 0.0105)), box: [[-0.035, 1.34, 0.08], [0.035, 1.455, 0.15]], cell: 0.003, tris: 90, bone: 'chest', far: 0 }); }
    put({ name: 'cuello', t: RAW, c: [0.97, 0.95, 0.9], sdf: (p) => { const r = hypot(p[0], p[2] + 0.006); let d = max(abs(r - 0.056) - 0.0045, abs(p[1] - 1.488 - 0.1 * (p[2] + 0.006)) - 0.019); return max(d, -max(abs(p[0]) - 0.006 - (p[1] - 1.47) * 0.45, -p[2])); }, box: [[-0.07, 1.46, -0.07], [0.07, 1.53, 0.07]], cell: 0.0034, tris: 120, bone: 'head', far: 0 });
  }
  if (buttons) put({ name: 'botones', t: RAW, c: buttons.c, sdf: (p) => { let d = 9; for (const [x, y] of buttons.at) d = min(d, sphere(p, [x, y, (y < 1.0 ? skirt.front(y) : TORSO.front(y) + off) * sqrt(max(0.5, 1 - (x / 0.17) ** 2)) + 0.002], buttons.r ?? 0.0085)); return d; }, box: buttons.at.map(([x, y]) => [x, y, 0.11]), m: 0.06, cell: 0.0032, tris: 40 * buttons.at.length, bone: 'coat', far: 0 });
  if (faja) put({ name: 'faja', t: faja[0], c: faja[1], band: faja[2] ? 0.15 : 1, sdf: (p) => max(min(busto(p, off + 0.015, B.W), skirt(p, 0.024)), abs(p[1] - 1.03 - 0.012 * p[0]) - 0.052) - 0.0018 * sin(p[1] * 180 + p[0] * 12), box: [[-0.18, 0.95, -0.13], [0.18, 1.11, 0.13]], cell: 0.005, tris: 200, bone: 'coat' });
  if (belt) put({ name: 'cinturon', t: RAW, c: belt, sdf: (p) => min(max(busto(p, off + 0.011, B.W), abs(p[1] - 1.055) - 0.024), roundBox(p, [0, 1.055, TORSO.front(1.055) + off + 0.013], [0.026, 0.026, 0.008], 0.004)), box: [[-0.17, 1.02, -0.13], [0.17, 1.09, 0.14]], cell: 0.0045, tris: 160, bone: 'coat', far: 0 });
  mangas(B, { t: coatT, c: coatC, cuff: closed ? null : [0.96, 0.94, 0.9], ...sleeves });
}

// ---------- dama ----------
const BUSTO_F = loft([[1.04, 0.102, 0.084, -0.002], [1.09, 0.088, 0.073, 0], [1.15, 0.099, 0.083, 0.006], [1.23, 0.124, 0.104, 0.017], [1.295, 0.138, 0.113, 0.022], [1.36, 0.14, 0.092, 0.002], [1.42, 0.118, 0.07, -0.01], [1.47, 0.062, 0.056, -0.007], [1.53, 0.047, 0.047, -0.005]]);
const bustoF = (p, off = 0) => smin(BUSTO_F(p, off), capsule(p, [-0.13, 1.385, -0.014], [0.13, 1.385, -0.014], 0.038 + off), 0.04);
function dama(B, { shoes = {}, dress = [TELA, [1, 1, 1]], skirtC, width = 1, train = 1, flounce, lace = [0.95, 0.9, 0.8], yoke = 1, sash = [TELA, [1, 1, 1], 1], glove, sleeves = {}, hem = 0.012, apron, seams }) {
  const { put, sit: S, o } = B;
  const W = width, R = (y, rx, rz, z) => [y, rx, rz, z];
  const SK = loft([R(hem - 0.01, 0.305 * W, 0.318 * W, -0.082 * train), R(0.09, 0.262 * W, 0.262 * W, -0.064 * train), R(0.26, 0.205 * W, 0.19 * W, -0.04 * train), R(0.47, 0.166 * W, 0.142 * W, -0.022), R(0.7, 0.158 * mix(1, W, 0.4), 0.126, -0.02), R(0.9, 0.168, 0.136, -0.032), R(1.0, 0.132, 0.106, -0.022), R(1.085, 0.091, 0.075, 0), R(1.11, 0.088, 0.072, 0)]);
  const ang = (p) => atan2(p[0], p[2] + 0.02);
  const folds = (p) => {
    const a = ang(p), t = clamp((1.02 - p[1]) / 1.0), back = 0.55 + 0.45 * (1 - cos(a)) / 2;
    const k = 1.3 * noise(cos(a) * 2.5 + 5, p[1] * 1.3, sin(a) * 2.5 + o.seed);
    return (0.003 + 0.02 * t * t * back + 0.005 * t) * pleat((a / (2 * PI)) * 15 + k) * (0.6 + 0.8 * noise(cos(a) * 4, p[1], sin(a) * 4 + 7));
  };
  const skirt = (p, off = 0) => { let d = SK(p, off); if (d < 0.08) d -= folds(p); return max(d, hem + 0.006 * sin(ang(p) * 9) - p[1]); };
  if (!S) put({ name: 'falda', t: dress[0], c: skirtC || dress[1], sdf: (p) => skirt(p), nsdf: (p) => SK(p) - folds(p), aoMin: 0.66, box: [[-0.36, 0, -0.45], [0.36, 1.11, 0.3]], cell: 0.0085, tris: 1650, bone: 'skirt' });
  else {
    // sentada: regazo y caída delante de las rodillas
    put({ name: 'falda', upper: false, t: dress[0], c: skirtC || dress[1], sdf: (p) => { let d = smin(roundBox(p, [0, 0.085, 0.2], [0.17, 0.085, 0.3], 0.07), ellipsoid(p, [0, 0.11, -0.02], [0.17, 0.13, 0.14]), 0.05); const y = clamp((0.1 - p[1]) / 0.5); const e = roundBox([p[0] / (1 + 0.45 * y), p[1], p[2] - 0.08 * y], [0, -0.17, 0.43], [0.14, 0.3, 0.085], 0.075); d = smin(d, e, 0.05); return max(d - 0.012 * pleat(p[0] * 13 + 0.6 * noise(p[0] * 8, p[1] * 3, o.seed)) * smooth(0.12, -0.1, p[1]), -0.47 - p[1]); }, box: [[-0.3, -0.48, -0.18], [0.3, 0.25, 0.62]], cell: 0.0085, tris: 1100, bone: 'hips' });
  }
  if (flounce && !S) flounce.forEach(([y0, y1, t, c, ruffle = 34, sticks = 0.016], i) => {
    put({ name: 'volante' + i, t, c, sdf: (p) => {
      const a = ang(p), k = clamp((y1 - p[1]) / (y1 - y0)), q = skirt(p, sticks * k + 0.008) - 0.0035 * k * sin(a * ruffle);
      return max(q, -(skirt(p, -0.02)), p[1] - y1, y0 + 0.008 * abs(sin(a * ruffle * 0.5)) - p[1]);
    }, box: [[-0.38, max(0, y0 - 0.02), -0.48], [0.38, y1 + 0.02, 0.33]], cell: 0.006, tris: 560, bone: 'skirt', far: 0, aoMin: 0.9, nsdf: (p) => { const a = ang(p), k = clamp((y1 - p[1]) / (y1 - y0)); return SK(p, sticks * k + 0.008) - folds(p) - 0.0035 * k * sin(a * ruffle); } });
  });
  if (apron) put({ name: 'delantal', t: RAW, c: apron, sdf: (p) => { let d = skirt(p, 0.018); d = max(d, -(skirt(p, -0.015)), p[1] - 1.1, 0.2 - p[1], abs(p[0]) - mix(0.17, 0.085, smooth(0.6, 1.1, p[1])), -p[2]); return d - 0.0025 * pleat(p[0] * 26); }, box: [[-0.2, 0.18, 0.0], [0.2, 1.11, 0.34]], cell: 0.0055, tris: 640, bone: 'skirt' });
  if (seams) put({ name: 'ribete', t: seams[0], c: seams[1], band: seams[2] ? 0.15 : 1, sdf: (p) => max(skirt(p, 0.0065), -(skirt(p, -0.01)), min(abs(p[1] - 0.085) - 0.016, abs(p[1] - 0.135) - 0.006)), box: [[-0.38, 0.05, -0.48], [0.38, 0.16, 0.33]], cell: 0.0062, tris: 380, bone: 'skirt', far: 0 });
  // cuerpo del vestido
  const corp = (p) => {
    let d = bustoF(p, 0.008);
    if (d < 0.04) d -= 0.0028 * pleat(atan2(p[0], (p[1] - 1.02) * 1.1) * 7 + 0.4 * noise(p[0] * 9, p[1] * 9, o.seed)) * smooth(1.33, 1.2, p[1]);
    return max(d, 1.045 - p[1], p[1] - 1.505);
  };
  const escote = (p) => max(abs(p[0]) - clamp((p[1] - 1.2) * 0.33, 0, 0.07), 1.2 - p[1], 0.02 - p[2], p[1] - 1.45);
  put({ name: 'cuerpo', t: dress[0], c: dress[1], sdf: yoke ? (p) => smax(corp(p), -escote(p), 0.004) : corp, box: [[-0.19, 1.03, -0.12], [0.19, 1.52, 0.16]], cell: 0.006, tris: 800, bone: 'torso' });
  if (yoke) {
    put({ name: 'pechera', t: RAW, c: lace, sdf: (p) => max(bustoF(p, 0.0018) - 0.0016 * sin(p[1] * 260) * sin(p[0] * 40), escote(p) - 0.012), box: [[-0.09, 1.18, 0.0], [0.09, 1.47, 0.16]], cell: 0.0046, tris: 180, bone: 'chest' });
    put({ name: 'cuello', t: RAW, c: lace, sdf: (p) => { const r = hypot(p[0], p[2] + 0.009); return max(abs(r - 0.0505 - 0.008 * smooth(1.49, 1.45, p[1])) - 0.0045, abs(p[1] - 1.484) - 0.027) - 0.0012 * sin(atan2(p[0], p[2]) * 24) * smooth(1.495, 1.51, p[1]); }, box: [[-0.07, 1.45, -0.07], [0.07, 1.52, 0.06]], cell: 0.0036, tris: 120, bone: 'head', far: 0 });
  }
  if (sash) put({ name: 'faja', t: sash[0], c: sash[1], band: sash[2] ? 0.15 : 1, sdf: (p) => {
    let d = max(min(bustoF(p, 0.013), S ? 9 : SK(p, 0.006)), abs(p[1] - 1.082 + 0.018 * smooth(0, 0.08, p[2])) - 0.028);
    if (!S) { const q = [abs(p[0]), p[1], p[2]]; d = min(d, ellipsoid(q, [0.033, 1.085, -0.093], [0.034, 0.021, 0.014]), sphere(q, [0, 1.083, -0.092], 0.018), max(SK(p, 0.011), abs(q[0] - 0.014 - 0.15 * (1.07 - p[1])) - 0.008 - 0.045 * (1.07 - p[1]), p[1] - 1.07, 0.8 - p[1], p[2] + 0.03)); }
    return d;
  }, box: [[-0.14, 0.76, -0.22], [0.14, 1.12, 0.12]], cell: 0.0048, tris: 260, bone: 'skirt' });
  mangas(B, { t: dress[0], c: dress[1], r: [0.047, 0.037, 0.026], puff: 0.058, cuff: lace, cuffLace: 1, ...sleeves });
  if (!S) { const a = [[0.08, 0.1, 0.035], [-0.08, 0.1, -0.035]]; zapatos(B, { a, c: [0.66, 0.5, 0.36], pointed: 1, ...shoes }); B.L = a.map((k) => ({ h: [k[0], 0.93, 0], k: [k[0], 0.5, 0], a: k })); }
  else { const a = [[0.09, -0.4, 0.5], [-0.09, -0.4, 0.47]]; zapatos(B, { a, c: [0.16, 0.1, 0.09], pointed: 1 }); B.L = a.map((k) => ({ h: [k[0], 0.09, 0], k: [k[0], 0.11, 0.42], a: k })); }
}

// Toquilla de punto: sobre los hombros, en pico por la espalda y cruzada por delante hasta el talle.
function toquilla(B) {
  const sobre = (p) => min(bustoF(p, 0.027), max(ellipsoid(p, [0, 1.34, -0.012], [0.245, 0.135, 0.13]), p[1] - 1.455));
  const zona = (p) => { const x = abs(p[0]); if (p[2] < -0.005) return max(1.13 + 1.45 * x - p[1], 1.27 - p[1] - 9 * max(0, 0.14 - x)); const vee = x - 0.01 - clamp((p[1] - 1.17) * 0.3, 0, 0.075); return max(-vee, 1.11 + 1.15 * x - p[1]); };
  B.put({ name: 'toquilla', t: TELA, c: [1, 1, 1], band: 0.15, sdf: (p) => max(sobre(p) - 0.0022 * sin(p[1] * 120 + p[0] * 50), zona(p), p[1] - 1.463, abs(p[0]) - 0.24), box: [[-0.25, 1.1, -0.17], [0.25, 1.48, 0.2]], cell: 0.005, tris: 900, bone: 'torso' });
}

// ---------- sombreros ----------
// Copa y ala en un sistema apoyado en la coronilla: y hacia arriba, inclinado «tilt» (positivo: levanta el ala delantera).
function marco(y = 1.675, z = 0.004, tilt = 0, roll = 0) {
  const c = cos(tilt), s = sin(tilt), cr = cos(roll), sr = sin(roll);
  const to = (p) => { const dx = p[0], dy = p[1] - y, dz = p[2] - z, y1 = dy * c - dz * s, z1 = dy * s + dz * c; return [dx * cr + y1 * sr, -dx * sr + y1 * cr, z1]; };
  const from = ([a, b, d]) => { const x = a * cr - b * sr, y1 = a * sr + b * cr; return [x, y + y1 * c + d * s, z - y1 * s + d * c]; };
  return { to, from };
}
const elip = (q, rx, rz) => (hypot(q[0] / rx, q[2] / rz) - 1) * min(rx, rz);
const corona = (q, y0, y1, rx, rz, flare = 0, r = 0.012) => { const k = 1 + flare * smooth(y0, y1, q[1]), a = elip(q, rx * k, rz * k) + r, b = abs(q[1] - (y0 + y1) / 2) - (y1 - y0) / 2 + r; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r; };
function sombrero(B, kind, o = {}) {
  const { put } = B;
  const pieza = (name, m, f, t, c, extra = {}) => put({ name, head: 1, t, c, sdf: (p) => f(m.to(p)), box: [m.from([-0.25, -0.03, -0.25]), m.from([0.25, 0.22, 0.25]), m.from([-0.25, 0.22, 0.25]), m.from([0.25, -0.03, -0.25]), m.from([-0.25, -0.03, 0.25]), m.from([0.25, 0.22, -0.25])], m: 0.0, cell: 0.0046, tris: 260, bone: 'hat', fine: 'head', ...extra });
  if (kind === 'chistera') {
    const m = marco(1.674, 0.004, 0.02), c = o.c || [0.085, 0.078, 0.095];
    pieza('copa', m, (q) => { let d = corona(q, -0.012, 0.165, 0.084, 0.102, 0.06); const x = q[0] / 0.12; const ala = max(elip(q, 0.116, 0.136), abs(q[1] - 0.022 * x * x * x * x - 0.006 * x * x) - 0.0055); return smin(d, ala, 0.008); }, RAW, c, { tris: 480 });
    pieza('cinta', m, (q) => max(corona(q, 0.0, 0.034, 0.0875, 0.1055, 0.01), -corona(q, -0.02, 0.06, 0.078, 0.096)), o.t ?? TELA, o.band || [1, 1, 1], { band: 0.15, tris: 140, far: 0 });
  } else if (kind === 'bombin') {
    const m = marco(1.674, 0.002, 0.04), c = o.c || [0.11, 0.09, 0.085];
    pieza('copa', m, (q) => { const d = max(ellipsoid(q, [0, 0.012, 0], [0.09, 0.106, 0.108]), -q[1]); const x = q[0] / 0.115, ala = max(elip(q, 0.114, 0.137), abs(q[1] - 0.024 * x * x * x * x) - 0.0055); return smin(smin(d, ala, 0.008), max(abs(elip(q, 0.11 + 0.002, 0.133)) - 0.004, abs(q[1] - 0.006 - 0.024 * x * x * x * x) - 0.005), 0.004); }, RAW, c, { tris: 380 });
    pieza('cinta', m, (q) => max(ellipsoid(q, [0, 0.012, 0], [0.0935, 0.11, 0.112]), -q[1], q[1] - 0.033), o.t ?? TELA, o.band || [1, 1, 1], { band: 0.15, tris: 130, far: 0 });
  } else if (kind === 'canotier') {
    const m = marco(1.682, 0.0, 0.05, -0.05), c = o.c || [0.9, 0.76, 0.46];
    pieza('copa', m, (q) => { let d = min(corona(q, -0.006, 0.072, 0.09, 0.107, -0.02), max(elip(q, 0.146, 0.162), abs(q[1]) - 0.0062)); return d - 0.0012 * sin(hypot(q[0], q[2]) * 520 + q[1] * 520); }, RAW, c, { tris: 380 });
    pieza('cinta', m, (q) => max(corona(q, 0.004, 0.036, 0.0935, 0.1105, -0.01), -corona(q, -0.02, 0.07, 0.083, 0.1)), o.t ?? TELA, o.band || [1, 1, 1], { band: 0.15, tris: 150, far: 0 });
  } else if (kind === 'gorra') {
    const m = marco(1.667, -0.004, -0.02, 0.06), t = o.t ?? MANTO, c = o.c || [0.8, 0.8, 0.8];
    pieza('copa', m, (q) => smin(max(ellipsoid(q, [0, 0.014, 0.004], [0.104, 0.058, 0.118]), -q[1]), corona(q, -0.012, 0.02, 0.08, 0.098), 0.012), t, c, { tris: 260 });
    pieza('visera', m, (q) => max(elip([q[0], 0, q[2] - 0.075], 0.07, 0.072), abs(q[1] + 0.006 + 0.22 * max(0, q[2] - 0.075)) - 0.006, 0.06 - q[2]), RAW, o.visor || [0.13, 0.11, 0.11], { tris: 80, cell: 0.004 });
  } else if (kind === 'boina') {
    const m = marco(1.686, -0.012, 0.06, 0.16);
    pieza('copa', m, (q) => smin(max(ellipsoid(q, [0.012, 0.012, 0], [0.122, 0.038, 0.128]), -0.008 - q[1]), min(corona(q, -0.02, 0.0, 0.082, 0.1), capsule(q, [0.012, 0.045, 0], [0.012, 0.064, 0], 0.006, 0.004)), 0.012), RAW, o.c || [0.1, 0.09, 0.12], { tris: 260 });
  } else if (kind === 'quepis') {
    const m = marco(1.668, 0.0, 0.0);
    pieza('copa', m, (q) => corona([q[0], q[1], q[2] - 0.12 * q[1]], -0.008, o.llano ? 0.078 : 0.115, 0.085, 0.103, o.llano ? 0.05 : -0.1, 0.014), RAW, o.c, { tris: 300 });
    pieza('visera', m, (q) => max(elip([q[0], 0, q[2] - 0.078], 0.066, 0.062), abs(q[1] + 0.004 + 0.35 * max(0, q[2] - 0.078)) - 0.0055, 0.07 - q[2]), RAW, [0.07, 0.065, 0.075], { tris: 90, cell: 0.004 });
    pieza('galon', m, (q) => min(max(corona([q[0], q[1], q[2] - 0.12 * q[1]], 0.014, 0.03, 0.0875, 0.1055, -0.02), -corona(q, -0.02, 0.06, 0.077, 0.095)), ellipsoid(q, [0, o.llano ? 0.052 : 0.066, 0.108], [0.02, o.llano ? 0.015 : 0.027, 0.008]), o.llano ? 9 : capsule(q, [0, 0.11, 0.09], [0, 0.155, 0.09], 0.009, 0.017)), RAW, o.gold, { tris: 200, far: 0 });
  } else if (kind === 'lepanto') {
    const m = marco(1.678, -0.008, 0.16);
    pieza('copa', m, (q) => smin(corona(q, -0.014, 0.038, 0.085, 0.102), corona(q, 0.026, 0.052, 0.104, 0.119, 0, 0.012), 0.012), RAW, [0.1, 0.12, 0.23], { tris: 260 });
    pieza('cinta', m, (q) => min(max(corona(q, -0.012, 0.012, 0.0875, 0.1045), -corona(q, -0.03, 0.04, 0.078, 0.095)), chain([[0.0, 0.0, -0.104], [0.03, -0.05, -0.12], [0.045, -0.13, -0.13]], [0.009, 0.011, 0.012])(q)), RAW, [0.05, 0.05, 0.07], { tris: 130 });
    pieza('letras', m, (q) => max(corona(q, -0.006, 0.006, 0.0885, 0.1055), abs(q[0]) - 0.04, -q[2], sin(q[0] * 700) * 0.01 - 0.004), RAW, [0.95, 0.75, 0.3], { tris: 80, far: 0, cell: 0.0032 });
  } else if (kind === 'sailor') { // gorrito redondo de niño
    const m = marco(1.678, -0.015, 0.3);
    pieza('copa', m, (q) => smin(corona(q, -0.01, 0.028, 0.092, 0.108), max(elip(q, 0.13, 0.142), abs(q[1] - 0.022) - 0.008), 0.014), RAW, [0.94, 0.91, 0.82], { tris: 280 });
    pieza('cinta', m, (q) => max(corona(q, -0.008, 0.014, 0.0955, 0.1115), -corona(q, -0.02, 0.03, 0.085, 0.1)), TELA, [1, 1, 1], { band: 0.15, tris: 120, far: 0 });
  } else if (kind === 'panuelo') {
    const m = marco(1.6, 0.016, 0);
    pieza('panuelo', m, (q) => { const p = [abs(q[0]), q[1], q[2]]; let d = ellipsoid(p, [0, 0.036, -0.016], [0.1, 0.1, 0.116]); d = smin(d, capsule(p, [0.055, -0.04, 0.0], [0.012, -0.112, 0.052], 0.028, 0.012), 0.035); d = smax(d, -ellipsoid(p, [0, -0.022, 0.092], [0.071, 0.102, 0.08]), 0.008); d = smin(d, sphere(p, [0, -0.108, 0.064], 0.02), 0.008); d = min(d, chain([[0.01, -0.11, 0.07], [0.028, -0.175, 0.085]], [0.008, 0.017])(p)); d = smax(d, -0.12 - p[1] - 2 * max(0, q[2]), 0.01); d = min(d, max(ellipsoid(q, [0, -0.07, -0.075], [0.07, 0.11, 0.04]), abs(q[0]) - 0.075 - (q[1] + 0.07) * 0.6)); return d - 0.003 * pleat(atan2(p[0], p[1]) * 6 + q[2] * 30); }, o.t ?? RAW, o.c || [1, 1, 1], { band: o.band ?? 1, tris: 600 });
  } else { // pamela de dama con flores, cinta y plumas
    const size = o.size ?? 1, tilt = o.tilt ?? 0.2, m = marco(1.7, -0.012, tilt, o.roll ?? -0.14);
    const alay = (q) => { const r = hypot(q[0], q[2]), a = atan2(q[0], q[2]); return -0.026 * smooth(0.08, 0.2 * size, r) + 0.02 * smooth(0.09, 0.2 * size, r) * sin(a * 2 + 0.8); };
    pieza('ala', m, (q) => max(elip(q, 0.19 * size, 0.198 * size), abs(q[1] - alay(q)) - 0.0075) - 0.001, o.t ?? MANTO, o.c || [1, 1, 1], { tris: 420 });
    pieza('copa', m, (q) => corona(q, -0.012, 0.078, 0.094, 0.108, 0.04, 0.03), o.t ?? MANTO, o.c || [1, 1, 1], { tris: 240 });
    pieza('cinta', m, (q) => max(corona(q, 0.0, 0.04, 0.104, 0.119, 0.01, 0.006), -corona(q, -0.02, 0.08, 0.09, 0.103)), o.rt ?? TELA, o.ribbon || [1, 1, 1], { band: 0.15, tris: 140, far: 0 });
    const flor = (f, r) => (q) => { const d = [q[0] - f[0], q[1] - f[1], q[2] - f[2]], a = atan2(d[0], d[2]), h = hypot(...d); const e = hypot(d[0], d[1] * 1.45, d[2]); return (e - r * (0.78 + 0.32 * abs(sin(a * 2.5 + d[1] * 60))) + 0.4 * r * exp(-((hypot(d[0], d[2]) / (0.34 * r)) ** 2)) * (d[1] > 0 ? 1 : 0)) * 0.7; };
    const ramo = (list) => (q) => { let d = 9; for (const [f, r] of list) d = min(d, flor(f, r)(q)); return d; };
    const at = (a, r, y) => [sin(a) * r, y, cos(a) * r];
    pieza('flores1', m, ramo([[at(0.75, 0.112, 0.035), 0.036], [at(1.55, 0.122, 0.028), 0.033], [at(0.1, 0.112, 0.032), 0.025], [at(2.35, 0.11, 0.045), 0.03], [at(1.1, 0.07, 0.085), 0.03]]), o.f1t ?? RAW, o.flor1 || [0.72, 0.1, 0.16], { tris: 520, cell: 0.0034, band: o.f1t ? 0.15 : 1 });
    pieza('flores2', m, ramo([[at(1.15, 0.13, 0.038), 0.027], [at(0.42, 0.125, 0.026), 0.023], [at(1.9, 0.105, 0.055), 0.027], [at(0.85, 0.096, 0.072), 0.024], [at(-0.8, 0.112, 0.026), 0.022]]), RAW, o.flor2 || [0.95, 0.82, 0.78], { tris: 420, cell: 0.0034, far: 0 });
    pieza('hojas', m, (q) => { let d = 9; for (const [a, r, y, b] of [[0.45, 0.14, 0.022, 0.25], [1.35, 0.15, 0.018, -0.2], [2.0, 0.14, 0.02, 0.3], [-0.45, 0.13, 0.018, -0.25], [2.75, 0.125, 0.025, 0.2]]) d = min(d, capsule([q[0], (q[1] - y) * 2.6 + y, q[2]], at(a - b * 0.4, r - 0.04, y), at(a + b * 0.3, r, y + 0.005), 0.012, 0.004)); return d * 0.6; }, RAW, o.hoja || [0.25, 0.36, 0.2], { tris: 150, cell: 0.0038, far: 0 });
    if (o.pluma !== 0) pieza('plumas', m, (q) => { let d = 9; for (const [pts, r] of [[[at(2.0, 0.08, 0.06), at(2.55, 0.14, 0.13), at(3.1, 0.2, 0.135), at(3.45, 0.25, 0.09)], [0.008, 0.02, 0.017, 0.003]], [[at(2.0, 0.085, 0.055), at(1.7, 0.13, 0.11), at(1.9, 0.19, 0.13), at(2.3, 0.22, 0.1)], [0.006, 0.015, 0.012, 0.002]]]) d = min(d, chain(pts, r)(q)); return d - 0.005 * pleat((q[0] + q[2]) * 55 + q[1] * 90); }, RAW, o.pluma || [0.93, 0.88, 0.8], { tris: 220, cell: 0.0044 });
  }
}

// ---------- accesorios ----------
// Bastón de puño curvo cogido en la mano i, con la contera en el suelo.
function baston(B, i, tip, c = [0.2, 0.11, 0.07]) {
  const { E, W } = B.pose(i), s = i ? -1 : 1, f = handFrame(W, sub(W, E), [-s, 0, 0]), G = add(add(W, f.y, 0.075), f.z, 0.022);
  const a = add(G, [0, 0, -0.045]), b = add(G, [0, 0.004, 0.038]), bone = i ? 'foreR' : 'foreL';
  B.put({ name: 'baston', t: RAW, c, sdf: (p) => min(chain([a, b, add(b, [0, -0.03, 0.022]), tip], [0.012, 0.012, 0.0105, 0.0085])(p)), box: [a, b, tip], m: 0.03, cell: 0.0046, tris: 130, bone, arm: 1, far: 0 });
  B.put({ name: 'contera', t: RAW, c: [0.8, 0.75, 0.62], sdf: (p) => min(sphere(p, a, 0.017), capsule(p, tip, lerp(tip, add(b, [0, -0.03, 0.022]), 0.05), 0.011)), box: [a, tip], m: 0.03, cell: 0.004, tris: 70, bone, arm: 1, far: 0 });
}
// Sombrilla cerrada, colgando de la mano i.
function sombrillaCerrada(B, i, tip, t = TELA, c = [1.04, 0.99, 0.92]) {
  const { E, W } = B.pose(i), s = i ? -1 : 1, f = handFrame(W, sub(W, E), [-s, 0, 0]), G = add(add(W, f.y, 0.075), f.z, 0.022), bone = i ? 'foreR' : 'foreL';
  const top = add(G, sub(G, tip), 0.09), a = lerp(G, tip, 0.2), m = lerp(G, tip, 0.62), e = lerp(G, tip, 0.93), ax = norm(sub(tip, G));
  B.put({ name: 'varilla', t: RAW, c: [0.45, 0.28, 0.16], sdf: (p) => min(chain([top, G, tip], 0.0085)(p), sphere(p, top, 0.018)), box: [top, tip], m: 0.03, cell: 0.0044, tris: 130, bone, arm: 1, far: 0 });
  B.put({ name: 'sombrilla', t, c, sdf: (p) => { let d = min(capsule(p, a, m, 0.012, 0.04), capsule(p, m, e, 0.04, 0.006)); if (d < 0.02) { const q = sub(p, G), k = q[0] * ax[0] + q[1] * ax[1] + q[2] * ax[2], u = atan2(q[2] - ax[2] * k, q[0] - ax[0] * k); d -= 0.0065 * pleat(u * 1.6 + k * 4); } return d; }, box: [a, m, e], m: 0.07, cell: 0.0046, tris: 300, bone, arm: 1 });
  B.put({ name: 'remate', t: RAW, c: [0.8, 0.66, 0.42], sdf: (p) => min(capsule(p, lerp(G, tip, 0.605), lerp(G, tip, 0.615), 0.04, 0.0395), capsule(p, e, tip, 0.009, 0.004)), box: [lerp(G, tip, 0.56), tip], m: 0.06, cell: 0.0036, tris: 90, bone, arm: 1, far: 0 });
}
// Sombrilla abierta apoyada en el hombro, de encaje.
function sombrillaAbierta(B, i, centro, { c = [0.96, 0.9, 0.78], t = RAW, rim = [0.98, 0.95, 0.88], grip } = {}) {
  const { E, W } = B.pose(i), s = i ? -1 : 1, f = handFrame(W, sub(W, E), [-s, 0, 0]), G = grip || add(add(W, f.y, 0.07), f.z, 0.015), bone = i ? 'foreR' : 'foreL';
  const n = norm(sub(centro, G)), u = norm([n[1], -n[0], 0]), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const loc = (p) => { const q = sub(p, centro); return [q[0] * u[0] + q[1] * u[1] + q[2] * u[2], q[0] * n[0] + q[1] * n[1] + q[2] * n[2], q[0] * v[0] + q[1] * v[1] + q[2] * v[2]]; };
  const R = 0.36, surf = (q, a, r) => -0.14 * (r / R) ** 2.2 - 0.014 * (1 - abs(cos(a * 4))) * (r / R);
  const dome = (p, r0, r1, th) => { const q = loc(p), a = atan2(q[0], q[2]), r = hypot(q[0], q[2]), edge = r1 - 0.016 * (1 - abs(sin(a * 8))); return max((q[1] - surf(q, a, r)) * 0.8 - th, -(q[1] - surf(q, a, r)) * 0.8 - th, r - edge, r0 - r); };
  const box = [add(centro, u, R), add(centro, u, -R), add(centro, v, R), add(centro, v, -R), add(centro, n, -0.2), add(centro, n, 0.05)];
  B.put({ name: 'toldo', t, c, sdf: (p) => dome(p, 0, R * 0.86, 0.005), box, m: 0.02, cell: 0.007, tris: 650, bone, arm: 1 });
  B.put({ name: 'encaje', t: RAW, c: rim, sdf: (p) => { const q = loc(p), a = atan2(q[0], q[2]), r = hypot(q[0], q[2]); return max(dome(p, R * 0.84, R, 0.0075), -(hypot(r - R * 0.935, ((a * 13) % 1) * 0.03) - 0.009)); }, box, m: 0.02, cell: 0.005, tris: 520, bone, arm: 1 });
  B.put({ name: 'varilla', t: RAW, c: [0.45, 0.28, 0.16], sdf: (p) => { let d = min(capsule(p, add(G, n, -0.07), add(centro, n, 0.05), 0.0085), sphere(p, add(centro, n, 0.055), 0.015)); const q = loc(p); for (let k = 0; k < 8; k++) { const a = (k / 8) * 2 * PI, e = [sin(a) * R * 0.86, -0.145 * 0.72 - 0.006, cos(a) * R * 0.86]; d = min(d, capsule(q, [0, -0.012, 0], [sin(a) * R * 0.45, -0.045, cos(a) * R * 0.45], 0.0045), capsule(q, [sin(a) * R * 0.45, -0.045, cos(a) * R * 0.45], e, 0.0045)); } return d; }, box: [...box, add(G, n, -0.1)], m: 0.02, cell: 0.0046, tris: 260, bone, arm: 1, far: 0 });
}
// Caja o tablilla orientada: centro, semiejes y giro en x.
const losa = (c, h, rx = 0, ry = 0, r = 0.003) => (p) => { let x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]; const cy = cos(ry), sy = sin(ry); [x, z] = [x * cy - z * sy, x * sy + z * cy]; const cx = cos(rx), sx = sin(rx); [y, z] = [y * cx + z * sx, -y * sx + z * cx]; return roundBox([x, y, z], [0, 0, 0], h, r); };

// ---------- el elenco ----------
const abajoL = [[0.232, 1.12, -0.028], [0.256, 0.885, 0.028]], abajoR = [[-0.232, 1.12, -0.028], [-0.256, 0.885, 0.028]];
const bastonL = [[0.238, 1.125, -0.035], [0.275, 0.915, 0.075]];
const oro = [0.93, 0.7, 0.28], marfil = [0.91, 0.84, 0.72], cuero = [0.3, 0.17, 0.1];

function caballero(spec, hat, extra = {}) {
  const B = obra(spec);
  cabeza(B, { hair: spec.hair || 'corto', mustache: spec.mustache ?? 1, beard: spec.beard, seed: spec.seed, smile: spec.smile ?? 0.2, old: spec.old });
  hombre(B, spec.sit ? { ...spec.body, legs: spec.legs } : spec.body || {});
  manos(B, { curl: spec.curl || [0.45, 0.4], glove: spec.glove, dir: spec.dir, palm: spec.palm });
  if (hat) sombrero(B, ...hat);
  extra.props?.(B);
  return B;
}
function senora(spec, hat, extra = {}) {
  const B = obra({ woman: 1, ...spec });
  cabeza(B, { hair: spec.hair || 'dama', seed: spec.seed, smile: spec.smile ?? 0.55, earrings: spec.earrings ?? 1 });
  dama(B, spec.body || {});
  manos(B, { curl: spec.curl || [0.5, 0.5], glove: spec.glove, dir: spec.dir, palm: spec.palm });
  if (hat) sombrero(B, ...hat);
  extra.props?.(B);
  return B;
}

const defs = {
  // ---- multitud y personajes ----
  v_senor: () => caballero({ armL: bastonL, armR: abajoR, seed: 11, curl: [0.85, 0.35], mustache: 1.05, body: { coat: 'levita', buttons: { c: [0.16, 0.13, 0.12], at: [[0.028, 1.17], [0.03, 1.1], [-0.035, 1.17], [-0.037, 1.1]] } } }, ['chistera'], { props: (B) => baston(B, 0, [0.35, 0.008, 0.24]) }),
  v_dama: () => senora({ armL: [[0.232, 1.12, -0.03], [0.262, 0.93, 0.085]], armR: [[-0.222, 1.13, -0.035], [-0.15, 0.985, 0.11]], seed: 21, glove: marfil, curl: [0.9, 0.75], palm: [[-1, 0, 0], [0.6, 0, -0.8]], dir: [null, [0.4, -0.6, 0.3]], body: { flounce: [[0.014, 0.17, TELA, [1.07, 1.07, 1.07]], [0.2, 0.33, TELA, [0.93, 0.93, 0.93], 30, 0.013]], sash: [TELA, [1, 1, 1], 1] } },
    ['pamela', { flor1: [0.7, 0.09, 0.17], size: 1 }], { props: (B) => sombrillaCerrada(B, 0, [0.405, 0.035, 0.36]) }),
};

// ---------- resto del elenco ----------
const negro = [0.09, 0.085, 0.1], marino = [0.13, 0.17, 0.34], blanco = [0.95, 0.93, 0.87], papel = [0.93, 0.9, 0.8], madera = [0.4, 0.23, 0.12], hierro = [0.16, 0.15, 0.17], esparto = [0.72, 0.58, 0.36];
const pz = (B, name, c, sdf, box, extra = {}) => B.put({ name, t: RAW, c, sdf, box, cell: 0.0042, tris: 160, bone: 'chest', ...extra });
const rayado = (c, f = 170) => (p) => c.map((v) => v * (1 - 0.3 * smooth(0.6, 0.95, sin(p[1] * f))));
// Punto de agarre de la mano i con la orientación por defecto.
const agarre = (B, i) => { const { E, W } = B.pose(i), f = handFrame(W, sub(W, E), [i ? 1 : -1, 0, 0]); return add(add(W, f.y, 0.075), f.z, 0.022); };
// Cuello marinero: paño cuadrado a la espalda y pico delante, con filetes.
function cuelloMarinero(B, t, c, raya) {
  const pano = (p, off) => max(busto(p, off, B.W), min(max(p[2] + 0.02, 1.28 - p[1], abs(p[0]) - 0.14), max(abs(abs(p[0]) - clamp((p[1] - 1.27) * 0.42, 0, 0.075) - 0.012) - 0.02, 1.27 - p[1], -p[2])), p[1] - 1.475);
  B.put({ name: 'cuellomar', t, c, sdf: (p) => pano(p, 0.021), box: [[-0.17, 1.25, -0.17], [0.17, 1.48, 0.16]], cell: 0.0048, tris: 260, bone: 'chest' });
  B.put({ name: 'galonmar', t: RAW, c: raya, sdf: (p) => max(pano(p, 0.0245), min(max(abs(p[1] - 1.303) - 0.005, p[2]), max(abs(abs(p[0]) - 0.118) - 0.005, p[2]))), box: [[-0.16, 1.27, -0.17], [0.16, 1.48, -0.02]], cell: 0.0036, tris: 120, bone: 'chest', far: 0 });
  pz(B, 'panolon', negro, (p) => min(sphere(p, [0, 1.275, TORSO.front(1.275) + 0.03], 0.018), chain([[0, 1.27, TORSO.front(1.27) + 0.03], [0.022, 1.18, TORSO.front(1.18) + 0.028]], [0.012, 0.016])(p), chain([[0, 1.27, TORSO.front(1.27) + 0.03], [-0.02, 1.2, TORSO.front(1.2) + 0.028]], [0.012, 0.014])(p)), [[-0.05, 1.16, 0.1], [0.05, 1.3, 0.19]], { tris: 90, far: 0 });
}

Object.assign(defs, {
  v_bombin: () => caballero({ armL: abajoL, armR: [[-0.245, 1.12, -0.02], [-0.215, 0.91, 0.08]], seed: 12, mustache: 0.9, body: { coat: 'chaqueta', hem: 0.78, legT: MANTO, vtop: 0.055, vbot: 1.25, buttons: { c: [0.2, 0.17, 0.15], at: [[0.02, 1.225], [0.024, 1.13], [0.028, 1.035]] } } }, ['bombin']),
  v_canotier: () => caballero({ armL: abajoL, armR: [[-0.262, 1.14, -0.05], [-0.175, 0.985, 0.04]], seed: 13, mustache: 0.75, smile: 0.6, body: { coat: 'chaqueta', hem: 0.8, vtop: 0.058, vbot: 1.23, tie: null, buttons: { c: [0.35, 0.24, 0.15], at: [[0.022, 1.205], [0.026, 1.11]] } } }, ['canotier'], { props: (B) => B.put({ name: 'pajarita', t: TELA, c: [1, 1, 1], band: 0.15, sdf: (p) => { const q = [abs(p[0]), p[1] - 1.432, p[2] - TORSO.front(1.432) - 0.012]; return min(capsule(q, [0.006, 0, 0], [0.033, 0, -0.004], 0.006, 0.0135), sphere(q, [0, 0, 0.002], 0.009)); }, box: [[-0.05, 1.41, 0.08], [0.05, 1.455, 0.15]], cell: 0.003, tris: 90, bone: 'chest', far: 0 }) }),
  v_obrero: () => caballero({ armL: abajoL, armR: abajoR, seed: 14, mustache: 0.85, beard: 0, curl: [0.5, 0.5], body: { coat: 'blusa', hem: 0.72, legR: 0.004, faja: [TELA, [1, 1, 1], 1], shoes: { c: esparto }, sleeves: { r: [0.066, 0.05, 0.037] } } }, ['gorra']),
  v_marino: () => caballero({ armL: abajoL, armR: abajoR, seed: 15, mustache: 0, smile: 0.5, curl: [0.4, 0.4], body: { coat: 'marinera', coatT: RAW, coatC: marino, hem: 0.82, legT: RAW, legC: marino.map((v) => v * 0.9), legR: 0.006, belt: [0.08, 0.07, 0.07], sleeves: { cuff: blanco.map((v) => v * 0.9) } } }, ['lepanto'], { props: (B) => cuelloMarinero(B, RAW, [0.22, 0.36, 0.62], blanco) }),
  v_nino: () => caballero({ armL: abajoL, armR: abajoR, seed: 16, mustache: 0, smile: 0.9, s: 0.73, hs: 1.31, curl: [0.4, 0.4], body: { coat: 'marinera', hem: 0.8, legT: RAW, legC: [0.14, 0.12, 0.14], legR: -0.006, shorts: [MANTO, [1, 1, 1]] } }, ['sailor'], { props: (B) => cuelloMarinero(B, TELA, [0.62, 0.66, 0.78], blanco) }),
  v_dama2: () => senora({ armL: [[0.235, 1.13, -0.035], [0.13, 1.02, 0.13]], armR: [[-0.235, 1.13, -0.035], [-0.11, 1.0, 0.14]], seed: 22, glove: [0.82, 0.72, 0.6], curl: [0.5, 0.5], dir: [[-0.9, -0.3, 0.2], [0.9, -0.3, 0.3]], palm: [[0, 0, -1], [0, 0, -1]], body: { width: 0.94, train: 1.25, yoke: 1, flounce: [[0.014, 0.24, MANTO, [1, 1, 1], 26, 0.014]], sash: [MANTO, [1, 1, 1], 0], seams: [TELA, [1, 1, 1], 1], lace: [0.93, 0.89, 0.82] } },
    ['pamela', { size: 0.82, tilt: 0.3, roll: 0.16, t: MANTO, flor1: [0.93, 0.86, 0.72], flor2: [0.45, 0.3, 0.55], pluma: 0 }], { props: (B) => pz(B, 'bolso', [0.32, 0.2, 0.3], (p) => min(ellipsoid(p, [0.02, 0.9, 0.19], [0.055, 0.06, 0.028]), chain([[-0.01, 1.01, 0.19], [0.02, 0.95, 0.19], [0.05, 1.01, 0.19]], 0.0045)(p)), [[-0.06, 0.83, 0.15], [0.1, 1.02, 0.23]], { tris: 110, far: 0 }) }),
  v_mujer: () => {
    const B = senora({ armL: [[0.235, 1.12, -0.02], [0.16, 0.98, 0.14]], armR: abajoR, seed: 23, hair: 'corto', earrings: 1, curl: [0.55, 0.4], smile: 0.4, body: { dress: [TELA, [1, 1, 1]], skirtC: null, width: 0.9, train: 0.15, hem: 0.085, yoke: 0, sash: null, apron: [0.86, 0.82, 0.72], sleeves: { r: [0.052, 0.041, 0.029], puff: 0.046, cuff: null } } },
      ['panuelo', { t: TELA, band: 0.15 }], { props: (B) => {
        toquilla(B);
        const c = [0.215, 0.86, 0.15];
        pz(B, 'cesta', [0.66, 0.47, 0.24], (p) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], rr = hypot(x, z / 0.8), b = max(rr - 0.11 - 0.2 * y, abs(y) - 0.065); return min(b - 0.002 * sin(atan2(x, z) * 30) * sin(y * 260), max(abs(hypot(x, y - 0.06) - 0.105) - 0.008, abs(z) - 0.012, 0.06 - y)); }, [add(c, [-0.14, -0.09, -0.12]), add(c, [0.14, 0.19, 0.12])], { tris: 280, bone: 'foreL', arm: 1 });
        pz(B, 'hogaza', [0.78, 0.53, 0.25], (p) => min(ellipsoid(p, add(c, [-0.03, 0.072, 0.02]), [0.06, 0.038, 0.05]), ellipsoid(p, add(c, [0.045, 0.075, -0.02]), [0.05, 0.035, 0.045])), [add(c, [-0.11, 0.02, -0.09]), add(c, [0.11, 0.13, 0.09])], { tris: 90, bone: 'foreL', arm: 1, far: 0 });
      } });
    B.pieces.splice(B.pieces.findIndex((q) => q.name === 'falda'), 1, ...[B.pieces.find((q) => q.name === 'falda')].map((q) => ({ ...q, t: MANTO })));
    return B;
  },

  // ---- personajes ----
  v_alcalde_s: () => caballero({ sit: 1, lean: 0.1, armL: [[0.275, 1.14, 0.06], [0.14, 1.15, 0.29]], armR: [[-0.275, 1.14, 0.06], [-0.13, 1.17, 0.27]], palm: [[0, -1, 0], [0.7, -0.6, 0]], dir: [[-0.45, -0.05, 0.9], [0.45, -0.1, 0.9]], curl: [0.15, 0.75], seed: 31, hair: 'gris', mustache: 1.45, old: 1, smile: 0.1, legs: { kx: 0.13 }, body: { coat: 'levita', buttons: { c: [0.16, 0.13, 0.12], at: [[0.028, 1.17], [-0.035, 1.17]] } } }, null, { props: (B) => {
    const h = [-0.085, 1.165, 0.345], a = add(h, [0.022, -0.071, 0.031]), b = add(h, [-0.075, 0.17, -0.07]);
    pz(B, 'pluma', blanco, (p) => min(capsule(p, a, b, 0.0035, 0.0025), capsule([p[0], p[1], p[2]], lerp(a, b, 0.42), lerp(a, b, 0.93), 0.006, 0.014)), [a, b], { bone: 'foreR', arm: 1, tris: 130, cell: 0.0032 });
    pz(B, 'cadena', oro, chain([[0.0, 1.225, TORSO.front(1.225) + 0.012], [-0.045, 1.175, TORSO.front(1.175) + 0.017], [-0.085, 1.2, TORSO.front(1.2) + 0.006]], 0.0045), [[-0.1, 1.16, 0.08], [0.02, 1.24, 0.16]], { tris: 70, cell: 0.0028 });
  } }),
  v_guardia: () => caballero({ armL: [[0.245, 1.12, -0.035], [0.25, 0.9, 0.05]], armR: abajoR, seed: 32, mustache: 1.3, glove: blanco, curl: [0.7, 0.45], smile: 0, body: { coat: 'cerrada', coatT: RAW, coatC: [0.11, 0.13, 0.25], hem: 0.66, legT: RAW, legC: [0.12, 0.14, 0.27], belt: [0.1, 0.08, 0.07], buttons: { c: oro, r: 0.01, at: [1.4, 1.33, 1.26, 1.19, 1.12, 0.985].flatMap((y) => [[0.038 + (y - 1.12) * 0.08, y], [-0.038 - (y - 1.12) * 0.08, y]]) }, sleeves: { cuff: [0.55, 0.1, 0.12] } } }, ['quepis', { c: [0.11, 0.13, 0.25], gold: oro }], { props: (B) => {
    pz(B, 'hebilla', oro, (p) => roundBox(p, [0, 1.055, TORSO.front(1.055) + 0.028], [0.03, 0.022, 0.006], 0.004), [[-0.04, 1.02, 0.09], [0.04, 1.09, 0.16]], { tris: 40, far: 0 });
    pz(B, 'hombreras', oro, (p) => { const q = [abs(p[0]), p[1], p[2]]; return capsule(q, [0.1, 1.452, -0.012], [0.19, 1.432, -0.012], 0.012, 0.022); }, [[-0.22, 1.4, -0.05], [0.22, 1.49, 0.03]], { tris: 110, far: 0 });
    const g = agarre(B, 0), t = [0.34, 0.09, -0.2];
    pz(B, 'sable', hierro, chain([add(g, [0, 0, -0.02]), t], [0.014, 0.009]), [g, t], { bone: 'foreL', arm: 1, tris: 130 });
    pz(B, 'guarnicion', oro, (p) => min(sphere(p, add(g, [0, 0.05, 0.02]), 0.019), max(abs(hypot(p[1] - g[1], p[2] - g[2]) - 0.038) - 0.006, abs(p[0] - g[0] - 0.012) - 0.006), capsule(p, t, lerp(t, g, 0.07), 0.013)), [add(g, [0, 0.09, 0.05]), t], { bone: 'foreL', arm: 1, tris: 140, far: 0 });
  } }),
  v_ujier: () => caballero({ armL: [[0.245, 1.13, -0.03], [0.065, 0.965, 0.14]], armR: [[-0.245, 1.13, -0.03], [-0.055, 0.945, 0.16]], dir: [[-0.9, -0.35, 0.15], [0.9, -0.35, 0.1]], palm: [[0, 0, -1], [0, 0, -1]], glove: blanco, curl: [0.3, 0.3], seed: 33, hair: 'gris', mustache: 0, old: 1, smile: 0.2, body: { coat: 'cerrada', hem: 0.58, legT: RAW, legC: blanco, legR: -0.008, shorts: [MANTO, [1, 1, 1]], shoes: { c: negro }, sleeves: { cuff: oro }, buttons: { c: oro, r: 0.011, at: [[0, 1.39], [0, 1.31], [0, 1.23], [0, 1.15]] } } }, null, { props: (B) => {
    const borde = (p) => max(busto(p, 0.0175, B.W), min(abs(abs(p[0]) - 0.035) - 0.009, abs(p[1] - 1.445) - 0.008), 0.02 - p[2], 1.06 - p[1], p[1] - 1.47);
    B.put({ name: 'galon', t: TELA, c: [1, 1, 1], band: 0.15, sdf: (p) => min(borde(p), max(abs(hypot(p[0] / 0.19, (p[2] + 0.008) / 0.142) - 1) * 0.142 - 0.006, abs(p[1] - 0.6) - 0.02)), box: [[-0.2, 0.56, -0.16], [0.2, 1.48, 0.17]], cell: 0.0046, tris: 420, bone: 'coat' });
  } }),
  v_secretaria: () => senora({ armL: [[0.215, 1.13, 0.02], [0.105, 1.135, 0.23]], armR: [[-0.215, 1.13, 0.02], [-0.105, 1.135, 0.23]], dir: [[-0.35, 0.35, 0.85], [0.35, 0.35, 0.85]], palm: [[-0.75, 0.6, -0.2], [0.75, 0.6, -0.2]], seed: 34, curl: [0.3, 0.3], smile: 0.3, body: { width: 0.78, train: 0.35, hem: 0.03, yoke: 1, sash: [MANTO, [1, 1, 1], 0], lace: blanco, sleeves: { r: [0.047, 0.037, 0.027], puff: 0.056, cuffLace: 0 } } }, null, { props: (B) => {
    const c = [0, 1.215, 0.305];
    pz(B, 'papel', (p) => papel.map((v) => v * (1 - 0.35 * smooth(0.55, 0.95, sin(p[1] * 330)) * smooth(0.078, 0.06, abs(p[0])))), losa(c, [0.092, 0.112, 0.0035], 0.5), [add(c, [-0.11, -0.13, -0.07]), add(c, [0.11, 0.13, 0.07])], { tris: 120, cell: 0.0034 });
    const q = B.pieces.find((x) => x.name === 'falda'); q.t = MANTO;
  } }),
  v_cochero_s: () => caballero({ sit: 1, lean: 0.05, armL: [[0.25, 1.11, 0.03], [0.11, 1.12, 0.27]], armR: [[-0.26, 1.13, 0.05], [-0.17, 1.17, 0.28]], dir: [[-0.2, 0, 1], [0.2, 0, 1]], palm: [[-1, 0, 0], [1, 0, 0]], glove: [0.55, 0.38, 0.2], curl: [0.9, 0.95], seed: 35, mustache: 1.2, smile: 0.1, legs: { kx: 0.14, foot: [-0.32, 0.56] }, body: { coat: 'levita', buttons: { c: oro, at: [[0.03, 1.17], [0.03, 1.1], [-0.035, 1.17], [-0.035, 1.1]] } } }, ['chistera'], { props: (B) => {
    B.put({ name: 'esclavina', t: TELA, c: [0.85, 0.85, 0.85], sdf: (p) => { const d = max(min(busto(p, 0.034, B.W), ellipsoid(p, [0, 1.34, -0.01], [0.265, 0.135, 0.16])), 1.285 - 0.02 * sin(atan2(p[0], p[2]) * 9) - p[1], p[1] - 1.49); return max(d, -max(abs(p[0]) - 0.012 - (1.45 - p[1]) * 0.2, -p[2])); }, box: [[-0.3, 1.25, -0.2], [0.3, 1.5, 0.2]], cell: 0.0062, tris: 500, bone: 'torso' });
    [0, 1].forEach((i) => { const g = agarre(B, i), s = i ? -1 : 1; pz(B, 'rienda' + i, cuero, chain([add(g, [0, 0.04, 0]), g, add(g, [s * 0.02, -0.06, 0.2]), add(g, [s * 0.05, -0.1, 0.55])], 0.0065), [add(g, [0, 0.05, 0]), add(g, [s * 0.05, -0.11, 0.56])], { bone: i ? 'foreR' : 'foreL', arm: 1, tris: 90 }); });
    const g = agarre(B, 1), top = add(g, [-0.1, 0.78, 0.34]);
    pz(B, 'latigo', madera, chain([add(g, [0.02, -0.12, -0.05]), g, top], [0.012, 0.011, 0.004]), [add(g, [0.03, -0.13, -0.06]), top], { bone: 'foreR', arm: 1, tris: 130 });
    pz(B, 'tralla', cuero, chain([top, add(top, [-0.06, -0.08, 0.22]), add(top, [-0.08, -0.3, 0.3]), add(top, [-0.07, -0.55, 0.3])], [0.004, 0.0038, 0.0035, 0.003]), [top, add(top, [-0.09, -0.56, 0.31])], { bone: 'foreR', arm: 1, tris: 80, cell: 0.0030 });
  } }),
  v_dama_sombrilla: () => senora({ armL: [[0.23, 1.12, -0.03], [0.2, 0.93, 0.11]], armR: [[-0.24, 1.14, 0.0], [-0.17, 1.19, 0.19]], dir: [[-0.3, -0.8, 0.4], [1, 0, 0.1]], palm: [[-0.6, 0, -0.8], [0, 0, -1]], seed: 36, glove: marfil, curl: [0.7, 0.95], body: { train: 1.35, flounce: [[0.012, 0.11, RAW, [0.95, 0.9, 0.82], 38, 0.018], [0.13, 0.31, TELA, [0.86, 0.86, 0.86], 28, 0.014]], sash: [TELA, [0.62, 0.62, 0.62], 0], lace: [0.95, 0.91, 0.83] } },
    ['pamela', { size: 0.86, tilt: 0.34, roll: -0.1, flor1: [0.93, 0.85, 0.75], flor2: [0.7, 0.1, 0.16], pluma: [0.16, 0.1, 0.12] }], { props: (B) => sombrillaAbierta(B, 1, [-0.27, 1.99, -0.12], { grip: [-0.1, 1.19, 0.2] }) }),
  v_senor_brazo: () => caballero({ armL: bastonL, armR: [[-0.245, 1.125, -0.01], [-0.145, 1.095, 0.205]], dir: [null, [0.65, 0, 0.75]], palm: [[-1, 0, 0], [0, 1, 0]], seed: 37, curl: [0.85, 0.45], mustache: 1.15, body: { coat: 'levita', buttons: { c: [0.16, 0.13, 0.12], at: [[0.028, 1.17], [0.03, 1.1], [-0.035, 1.17], [-0.037, 1.1]] } } }, ['chistera'], { props: (B) => baston(B, 0, [0.35, 0.008, 0.24]) }),
  v_dama_brazo: () => senora({ armL: [[0.218, 1.15, -0.035], [0.272, 1.232, 0.055]], armR: [[-0.232, 1.12, -0.03], [-0.255, 0.93, 0.08]], dir: [[0.7, -0.08, 0.7], null], palm: [[0, -1, 0], [1, 0, 0]], seed: 38, glove: marfil, curl: [0.4, 0.9], body: { train: 1.2, width: 0.95, flounce: [[0.012, 0.13, TELA, [1.06, 1.06, 1.06], 38], [0.15, 0.27, TELA, [0.95, 0.95, 0.95], 32, 0.015], [0.29, 0.4, TELA, [1.05, 1.05, 1.05], 28, 0.012]] } },
    ['pamela', { flor1: [0.72, 0.1, 0.18], flor2: [0.94, 0.72, 0.72], size: 0.92 }], { props: (B) => sombrillaCerrada(B, 1, [-0.39, 0.035, 0.35]) }),
  v_farolero: () => caballero({ armL: [[0.2, 1.11, 0.12], [-0.07, 1.04, 0.25]], armR: [[-0.285, 1.13, 0.06], [-0.205, 1.29, 0.24]], dir: [[-1, 0, 0.1], [1, 0, 0.1]], palm: [[0, 0, 1], [0, 0, 1]], curl: [0.95, 0.95], seed: 39, mustache: 1, body: { coat: 'blusa', hem: 0.74, faja: [TELA, [0.6, 0.6, 0.6], 0], shoes: { c: cuero } } }, ['gorra'], { props: (B) => {
    const a = [-0.13, 0.42, 0.285], b = [-0.16, 2.72, 0.32];
    pz(B, 'pertiga', madera, chain([a, b], 0.015), [a, b], { tris: 160, cell: 0.005, bone: 'foreR', arm: 1 });
    pz(B, 'mechero', oro, (p) => min(capsule(p, b, add(b, [0, 0.09, 0]), 0.022, 0.03), chain([add(b, [0, 0.03, 0]), add(b, [0.075, 0.08, 0]), add(b, [0.07, 0.14, 0])], 0.007)(p), sphere(p, a, 0.022)), [a, add(b, [0.09, 0.16, 0])], { tris: 190, bone: 'foreR', arm: 1 });
    pz(B, 'llama', [1, 0.86, 0.38], (p) => capsule(p, add(b, [0, 0.11, 0]), add(b, [0.006, 0.18, 0]), 0.022, 0.003), [add(b, [-0.03, 0.08, -0.03]), add(b, [0.03, 0.2, 0.03])], { tris: 70, bone: 'foreR', arm: 1 });
  } }),
  v_florista: () => {
    const B = senora({ armL: [[0.262, 1.13, -0.01], [0.175, 1.11, 0.23]], armR: [[-0.245, 1.12, 0.03], [-0.13, 1.15, 0.25]], dir: [[-0.6, 0.1, 0.8], [0.3, 0.4, 0.85]], palm: [[0, 1, 0], [1, 0, 0]], seed: 41, hair: 'corto', curl: [0.6, 0.8], smile: 0.9, body: { width: 0.9, train: 0.15, hem: 0.085, yoke: 0, sash: null, apron: [0.9, 0.87, 0.78], sleeves: { r: [0.052, 0.041, 0.029], puff: 0.05, cuff: blanco, cuffLace: 0 } } }, ['panuelo', { t: TELA, band: 0.15 }], { props: (B) => {
      toquilla(B);
      const c = [0.265, 0.99, 0.13];
      pz(B, 'cesta', [0.62, 0.43, 0.2], (p) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], rr = hypot(x, z / 1.15), b = max(rr - 0.12 - 0.25 * y, abs(y) - 0.055); return min(b - 0.0022 * sin(atan2(x, z) * 30) * sin(y * 280), max(abs(hypot(z, y - 0.05) - 0.125) - 0.008, abs(x) - 0.012, 0.05 - y)); }, [add(c, [-0.16, -0.08, -0.16]), add(c, [0.16, 0.2, 0.16])], { tris: 420, bone: 'foreL', arm: 1 });
      const colores = [[0.82, 0.1, 0.16], [0.95, 0.8, 0.25], [0.95, 0.94, 0.9], [0.85, 0.4, 0.58]];
      colores.forEach((col, k) => pz(B, 'ramo' + k, col, (p) => { let d = 9; for (let j = k; j < 28; j += 4) { const a = j * 2.4, r = 0.022 * sqrt(j), f = add(c, [r * cos(a), 0.085 - r * 0.28 + 0.01 * (j % 3), r * sin(a) * 1.1]); d = min(d, sphere(p, f, 0.027) + 0.006 * sin(atan2(p[0] - f[0], p[2] - f[2]) * 5)); } return d; }, [add(c, [-0.16, 0.0, -0.17]), add(c, [0.16, 0.13, 0.17])], { tris: 230, bone: 'foreL', arm: 1, cell: 0.0046 }));
      pz(B, 'verde', [0.22, 0.38, 0.18], (p) => { const x = p[0] - c[0], z = p[2] - c[2]; return max(ellipsoid(p, add(c, [0, 0.045, 0]), [0.135, 0.045, 0.15]) - 0.01 * sin(x * 140) * sin(z * 140), c[1] + 0.04 - p[1]); }, [add(c, [-0.17, 0.02, -0.18]), add(c, [0.17, 0.12, 0.18])], { tris: 190, bone: 'foreL', arm: 1 });
      const g = [-0.105, 1.19, 0.32], f = add(g, [0.01, 0.13, 0.02]);
      pz(B, 'tallo', [0.22, 0.38, 0.18], chain([add(g, [-0.01, -0.07, -0.01]), g, f], 0.005), [add(g, [-0.02, -0.08, -0.02]), f], { tris: 50, bone: 'foreR', arm: 1, cell: 0.0028 });
      pz(B, 'clavel', [0.85, 0.08, 0.14], (p) => sphere(p, f, 0.03) - 0.007 * sin(atan2(p[0] - f[0], p[2] - f[2]) * 6) * sin(p[1] * 300), [add(f, [-0.04, -0.04, -0.04]), add(f, [0.04, 0.04, 0.04])], { tris: 120, bone: 'foreR', arm: 1, cell: 0.0032 });
    } });
    B.pieces.find((q) => q.name === 'falda').t = MANTO;
    return B;
  },
  v_vendedor_periodicos: () => caballero({ armL: [[0.245, 1.14, -0.02], [0.14, 1.055, 0.19]], armR: [[-0.33, 1.45, 0.07], [-0.3, 1.71, 0.16]], dir: [[-0.7, 0, 0.7], [0.1, 1, 0.1]], palm: [[0, 1, 0], [1, 0, 0.3]], curl: [0.5, 0.85], seed: 42, mustache: 0, smile: 1, s: 0.84, hs: 1.12, body: { coat: 'chaqueta', hem: 0.82, vtop: 0.05, vbot: 1.27, tie: null, legT: RAW, legC: [0.2, 0.17, 0.15], legR: -0.008, shorts: [MANTO, [1, 1, 1]], shoes: { c: cuero } } }, ['gorra', { t: MANTO }], { props: (B) => {
    const tinta = (p) => papel.map((v) => v * (1 - 0.42 * smooth(0.5, 0.95, sin(p[1] * 290 + p[2] * 290)) - 0.0));
    const g = agarre(B, 1), c = add(g, [0.0, 0.15, 0.01]);
    pz(B, 'diario', tinta, (p) => losa(c, [0.1, 0.14, 0.004], 0.05, 0.1)(add(p, [0, 0, 0.022 * sin((p[0] - c[0]) * 22)])), [add(c, [-0.13, -0.17, -0.06]), add(c, [0.13, 0.17, 0.06])], { tris: 190, bone: 'foreR', arm: 1, cell: 0.0036 });
    pz(B, 'fajo', tinta, (p) => { const y = p[1]; return losa([0.215, 1.105, 0.085], [0.038, 0.085, 0.14], 0.15)(p) - 0.0018 * sin(p[0] * 520) * smooth(1.15, 1.2, y); }, [[0.14, 0.99, -0.09], [0.29, 1.22, 0.26]], { tris: 220, cell: 0.0044 });
  } }),
  v_acordeon: () => caballero({ armL: [[0.3, 1.13, 0.05], [0.235, 1.14, 0.255]], armR: [[-0.3, 1.13, 0.05], [-0.235, 1.2, 0.25]], dir: [[-0.45, -0.1, 0.9], [0.45, -0.1, 0.9]], palm: [[-1, 0, -0.3], [1, 0, -0.3]], curl: [0.45, 0.5], seed: 43, mustache: 1.2, beard: 1, smile: 0.7, body: { coat: 'chaqueta', hem: 0.78, vtop: 0.055, vbot: 1.24, shoes: { c: cuero } } }, ['boina'], { props: (B) => {
    const y = 1.155, z = 0.255;
    pz(B, 'cajas', [0.45, 0.07, 0.09], (p) => roundBox([abs(p[0]) - 0.158, p[1] - y, p[2] - z], [0, 0, 0], [0.033, 0.14, 0.078], 0.012), [[-0.2, 1.0, 0.17], [0.2, 1.31, 0.34]], { tris: 260 });
    pz(B, 'fuelle', (p) => (sin((abs(p[0]) - 0.0) * 260) > 0 ? [0.16, 0.13, 0.15] : [0.78, 0.66, 0.44]), (p) => { const k = 0.013 * abs(((((p[0] * 26) % 1) + 1) % 1) * 2 - 1); return max(abs(p[0]) - 0.128, abs(p[1] - y) - 0.126 + k, abs(p[2] - z) - 0.066 + k) * 0.7; }, [[-0.14, 1.01, 0.17], [0.14, 1.3, 0.34]], { tris: 700, cell: 0.0042 });
    pz(B, 'teclas', (p) => (sin(p[1] * 310) > -0.35 ? blanco : negro), (p) => roundBox(p, [-0.168, y, z + 0.082], [0.018, 0.12, 0.012], 0.004), [[-0.2, 1.02, 0.32], [-0.14, 1.29, 0.36]], { tris: 110, cell: 0.0036 });
    pz(B, 'herrajes', oro, (p) => { let d = 9; for (let i = 0; i < 5; i++) for (const x of [0.145, 0.175]) d = min(d, sphere(p, [x, y - 0.08 + i * 0.04, z + 0.08], 0.008)); const q = [abs(p[0]) - 0.158, abs(p[1] - y) - 0.14, p[2] - z]; return min(d, roundBox(q, [0, 0, 0], [0.038, 0.006, 0.082], 0.003)); }, [[-0.2, 1.0, 0.17], [0.2, 1.31, 0.35]], { tris: 260, cell: 0.0036, far: 0 });
  } }),
});

// ---------- caballo de tiro ligero ----------
// Mira a +Z, cascos en y = 0. Mismos huesos que burro y perro: brazos = manos, muslos = pies.
function caballo() {
  const hy = 1.2, n0 = [0, 1.3, 0.55], n1 = [0, 1.83, 0.86], m1 = [0, 1.47, 1.14];
  const legs = [[1, 0.52, 0], [-1, 0.52, 0], [1, -0.55, 1], [-1, -0.55, 1]].map(([s, z, back]) => ({ a: [s * 0.165, 1.12, z], k: [s * 0.155, 0.55, z + (back ? -0.13 : 0.02)], f: [s * 0.155, 0.11, z + (back ? -0.07 : 0.01)], back, s }));
  const tronco = (p, o = 0) => {
    let d = capsule(p, [0, hy, -0.5], [0, hy - 0.02, 0.42], 0.26 + o, 0.255 + o);
    d = smin(d, ellipsoid(p, [0, hy - 0.06, 0], [0.265 + o, 0.3 + o, 0.5 + o]), 0.1);
    d = smin(d, ellipsoid(p, [0, hy + 0.04, -0.52], [0.27 + o, 0.3 + o, 0.34 + o]), 0.1);
    return smin(d, ellipsoid(p, [0, hy - 0.03, 0.5], [0.23 + o, 0.3 + o, 0.26 + o]), 0.1);
  };
  const cuello = (p) => smin(capsule(p, n0, lerp(n0, n1, 0.55), 0.2, 0.125), capsule([p[0] * 1.25, p[1], p[2]], lerp(n0, n1, 0.45), n1, 0.13, 0.095), 0.08);
  const craneo = (p) => {
    const q = [abs(p[0]), p[1], p[2]];
    let d = smin(ellipsoid(p, [0, 1.79, 0.9], [0.095, 0.11, 0.12]), capsule(p, [0, 1.76, 0.93], m1, 0.082, 0.056), 0.06);
    d = smin(d, sphere(p, [0, 1.465, 1.155], 0.062), 0.03);
    d = smax(d, -sphere(q, [0.04, 1.47, 1.225], 0.017), 0.012);
    d = min(d, sphere(q, [0.078, 1.765, 0.96], 0.02));
    return min(d, max(capsule(q, [0.052, 1.875, 0.86], [0.082, 2.005, 0.845], 0.034, 0.006), -capsule(q, [0.056, 1.9, 0.885], [0.082, 1.99, 0.862], 0.018, 0.004)));
  };
  const patas = (p) => { let d = 9; for (const g of legs) { if (p[0] * g.s < -0.02) continue; let e = capsule(p, g.a, g.k, g.back ? 0.15 : 0.11, 0.052); e = smin(e, sphere(p, g.k, 0.056), 0.02); e = smin(e, capsule(p, g.k, g.f, 0.042, 0.035), 0.02); e = smin(e, sphere(p, g.f, 0.045), 0.015); e = smin(e, capsule(p, g.f, [g.f[0], 0.06, g.f[2] + 0.035], 0.036, 0.05), 0.012); d = min(d, max(e, 0.055 - p[1])); } return d; };
  const piel = (p) => smin(smin(tronco(p), patas(p), 0.09), smin(cuello(p), craneo(p), 0.04), 0.09);
  const cascos = (p) => { let d = 9; for (const g of legs) d = min(d, max(capsule(p, [g.f[0], 0.075, g.f[2] + 0.025], [g.f[0], 0.0, g.f[2] + 0.055], 0.047, 0.067), -p[1], p[1] - 0.075)); return d; };
  const crin = (p) => {
    const u = clamp(((p[1] - n0[1]) * 0.53 + (p[2] - n0[2]) * 0.31) / (0.53 * 0.53 + 0.31 * 0.31), 0.05, 1.05), c = lerp(n0, n1, u), up = (p[1] - c[1]) * 0.5 - (p[2] - c[2]) * 0.866, r = mix(0.19, 0.105, clamp(u));
    let d = max(abs(p[0] - 0.03 - 0.02 * sin(u * 30)) - 0.026, abs(up - r - 0.01) - 0.05, abs((p[1] - c[1]) * 0.866 + (p[2] - c[2]) * 0.5) - 0.045);
    d -= 0.012 * pleat(u * 11 + up * 9);
    return smin(d, chain([[0, 1.91, 0.88], [0.015, 1.87, 0.98], [0.02, 1.8, 1.02]], [0.03, 0.022, 0.006])(p), 0.02);
  };
  const cola = (p) => { let d = chain([[0, 1.36, -0.8], [0, 1.31, -0.93], [0, 1.12, -1.0]], [0.04, 0.062, 0.06])(p); for (const [x, z, y, r] of [[0, -1.05, 0.46, 0.042], [0.055, -0.97, 0.56, 0.032], [-0.055, -0.99, 0.62, 0.032], [0.02, -0.92, 0.68, 0.028]]) d = smin(d, chain([[x * 0.3, 1.26, -0.95], [x, 0.98, z - 0.02], [x * 1.3, y + 0.16, z], [x * 1.1, y, z + 0.04]], [0.04, r * 1.25, r, 0.005])(p), 0.025); return d; };
  const banda = (p, sdfBase, plano, ancho, alto = 0.013) => max(sdfBase(p) - alto, -(sdfBase(p) + 0.02), abs(plano(p)) - ancho);
  const craneoB = (p) => smin(cuello(p), craneo(p), 0.04);
  const collar = (p) => { const c = [0, 1.33, 0.6], ax = [0, 0.82, 0.57], d = sub(p, c), k = d[1] * ax[1] + d[2] * ax[2], u = d[1] * ax[2] - d[2] * ax[1]; return hypot(hypot(d[0] / 0.84, u / 1.15) - 0.225, k) - 0.047; };
  const arneses = [
    ['collera', [0.16, 0.09, 0.06], collar, 420],
    ['herrajes', oro, (p) => { const q = [abs(p[0]), p[1], p[2]]; return min(capsule(q, [0.075, 1.58, 0.46], [0.1, 1.72, 0.44], 0.014, 0.009), sphere(q, [0.1, 1.73, 0.44], 0.022), sphere(q, [0.2, 1.22, 0.69], 0.03), sphere(q, [0.104, 1.73, 0.925], 0.02), sphere(q, [0.05, 1.86, 0.985], 0.015)); }, 220],
    ['correas', [0.14, 0.085, 0.06], (p) => min(banda(p, tronco, (q) => q[2] - 0.12, 0.05), banda(p, tronco, (q) => q[2] + 0.02 - 0.1 * (q[1] - 1.2), 0.018, 0.016), max(banda(p, tronco, (q) => q[1] - 1.17, 0.026, 0.015), -0.95 - p[2], p[2] - 0.6), max(banda(p, tronco, (q) => q[2] + 0.55, 0.022, 0.012), 1.2 - p[1]), max(banda(p, tronco, (q) => q[0], 0.022, 0.012), 1.3 - p[1], p[2] - 0.15)), 900],
    ['cabezada', [0.1, 0.06, 0.05], (p) => min(banda(p, craneoB, (q) => (q[1] - 1.58) * 0.78 - (q[2] - 1.06) * 0.62, 0.015, 0.008), banda(p, craneoB, (q) => (q[1] - 1.81) * 0.55 + (q[2] - 0.91) * 0.83, 0.012, 0.008), max(banda(p, craneoB, (q) => (q[1] - 1.66) * 0.55 + (q[2] - 0.985) * 0.83 + 0.55 * (abs(q[0]) - 0.07), 0.012, 0.009), 1.5 - p[1]), roundBox([abs(p[0]) - 0.098, p[1] - 1.765, p[2] - 0.965], [0, 0, 0], [0.008, 0.042, 0.036], 0.006)), 520],
    ['riendas', [0.22, 0.13, 0.07], (p) => { const q = [abs(p[0]), p[1], p[2]]; return chain([[0.072, 1.52, 1.14], [0.13, 1.52, 0.82], [0.17, 1.6, 0.46], [0.13, 1.51, 0.1], [0.14, 1.45, -0.55], [0.15, 1.46, -0.72]], 0.0095)(q); }, 320],
  ];
  const parts = [['piel', null, piel, 3400, 0.011], ['cascos', hierro, cascos, 260, 0.0075], ['crin', [0.1, 0.065, 0.05], crin, 620, 0.0085], ['cola', [0.13, 0.085, 0.06], cola, 760, 0.008], ...arneses.map(([n, c, f, t]) => [n, c, f, t, 0.0068])];
  const box = [-0.36, -0.01, -1.14, 0.36, 2.04, 1.26];
  const capa = (p) => {
    const s = 0.9 + 0.18 * noise(p[0] * 7, p[1] * 5, p[2] * 7), bay = [0.46, 0.22, 0.1], osc = smooth(0.62, 0.38, p[1]), hocico = smooth(0.17, 0.08, hypot(p[0], p[1] - 1.47, p[2] - 1.16)), ojo = smooth(0.032, 0.022, hypot(abs(p[0]) - 0.085, p[1] - 1.765, p[2] - 0.962)), lucero = smooth(0.035, 0.02, abs(p[0])) * smooth(1.52, 1.62, p[1]) * smooth(1.86, 1.76, p[1]) * smooth(0.95, 1.0, p[2]);
    return bay.map((v, i) => mix(mix(mix(mix(v * s, [0.13, 0.08, 0.06][i], osc), [0.2, 0.13, 0.11][i], hocico), [0.92, 0.88, 0.8][i], lucero), 0.04, ojo));
  };
  const pesos = (p) => {
    const b = new Float32Array(11), nk = smooth(-0.15, 0.5, ((p[1] - n0[1]) * 0.53 + (p[2] - n0[2]) * 0.31) / (0.53 * 0.53 + 0.31 * 0.31)) * (p[2] > 0.4 ? 1 : 0); let left = 1 - nk; b[2] = nk;
    legs.forEach((g, i) => { const near = smooth(0.34, 0.14, abs(p[2] - mix(g.a[2], g.k[2], clamp((g.a[1] - p[1]) / (g.a[1] - g.k[1]))))) * (p[0] * g.s > 0 ? 1 : 0), k = near * smooth(1.12, 0.78, p[1]) * left, f = smooth(0.61, 0.49, p[1]), A = [3, 5, 7, 9][i]; b[A] += k * (1 - f); b[A + 1] += k * f; left -= k; });
    b[0] = max(0, left); return b;
  };
  const campo = (p) => { let d = 9; for (const q of parts) d = min(d, q[2](p)); return d; };
  const malla = parts.map(([name, c, f, tris, cell]) => ({ name, c, f, tris, g: simplify(mesh(f, box, cell), tris) }));
  const lods = [1, 0.3, 0.07].map((k, li) => {
    const list = malla.filter((q) => li < 2 || !['cabezada', 'herrajes', 'riendas'].includes(q.name)).map((q) => ({ ...q, g: k === 1 ? q.g : simplify(q.g, max(12, Math.round(q.tris * k))) })).filter((q) => q.g.index.length);
    return unir(list.map((q) => { const s = shade(q.f, q.g, { reach: 0.02, e: 0.002 }), a = shade(campo, q.g, { reach: 0.16, e: 0.003 }); return { ...q.g, normal: s.normal, ao: a.ao.map((v) => max(0.4, v)), ...atributos(q.g, q.c || capa, pesos) }; }));
  });
  const joints = { cadera: [0, hy, 0], torso: [0, hy, 0.01], cabeza: n0, cara: n1, escala: 1, brazoI: legs[0].a, antebrazoI: legs[0].k, brazoD: legs[1].a, antebrazoD: legs[1].k, musloI: legs[2].a, piernaI: legs[2].k, musloD: legs[3].a, piernaD: legs[3].k, manoI: legs[0].f, manoD: legs[1].f, palmaI: [-1, 0, 0], palmaD: [1, 0, 0] };
  return { lods, joints };
}
function atributos(g, color, pesos) {
  const n = g.pos.length / 3, col = new Float32Array(n * 3), bone = new Uint8Array(n * 4), weight = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const p = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]]; col.set(typeof color === 'function' ? color(p) : color, i * 3);
    if (pesos) { const w = pesos(p), top = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), s = top.reduce((a, b) => a + w[b], 0) || 1; top.forEach((b, j) => { bone[i * 4 + j] = b; weight[i * 4 + j] = w[b] / s; }); }
  }
  return pesos ? { color: col, tint: new Float32Array(n * 4), band: new Float32Array(n * 4).fill(1), bone, weight } : { color: col };
}
function unir(list) {
  const out = {}; let base = 0; const idx = [];
  for (const g of list) { for (const x of g.index) idx.push(x + base); base += g.pos.length / 3; }
  for (const k of Object.keys(list[0]).filter((k) => !['index', 'name', 'c', 'f', 'tris', 'g'].includes(k))) { const A = k === 'pos' ? Float64Array : k === 'bone' ? Uint8Array : Float32Array, a = new A(list.reduce((s, g) => s + g[k].length, 0)); let at = 0; for (const g of list) { a.set(g[k], at); at += g[k].length; } out[k] = a; }
  out.index = Uint32Array.from(idx); return out;
}

// ---------- gaviota ----------
// Centrada en el cuerpo, volando hacia +Z con las alas abiertas (1,3 m). Sin esqueleto.
function gaviota() {
  const ala = (p) => {
    const x = abs(p[0]), t = clamp(x / 0.66), y = 0.14 * sin(t * 2.3) - 0.03 * t, lead = 0.075 - 0.02 * t - 0.2 * max(0, t - 0.45) ** 1.5, chord = 0.19 * (1 - 0.86 * t ** 2.2) + 0.012, z = p[2] - (lead - chord / 2);
    return max((abs(p[1] - y) - 0.011 * (1 - 0.5 * t)) * 0.7, (abs(z) - chord / 2) * 0.8, x - 0.66);
  };
  const cuerpo = (p) => { let d = ellipsoid(p, [0, 0, -0.02], [0.062, 0.062, 0.17]); d = smin(d, sphere(p, [0, 0.032, 0.15], 0.043), 0.045); d = smin(d, capsule(p, [0, -0.005, -0.15], [0, 0.0, -0.21], 0.035, 0.025), 0.03); return min(d, max(abs(p[1]) - 0.008, abs(p[0]) - 0.03 - 0.3 * max(0, -p[2] - 0.2), -p[2] - 0.29, p[2] + 0.17)); };
  const pico = (p) => chain([[0, 0.028, 0.185], [0, 0.022, 0.225], [0, 0.01, 0.24]], [0.014, 0.008, 0.004])(p);
  const color = (p) => { const x = abs(p[0]); if (p[2] > 0.188 && p[1] < 0.045 && x < 0.02) return [0.95, 0.7, 0.15]; if (hypot(x - 0.033, p[1] - 0.043, p[2] - 0.165) < 0.013) return [0.05, 0.04, 0.04]; if (x > 0.53) return [0.14, 0.14, 0.17]; if (x > 0.075 && p[1] > 0.14 * sin(clamp(x / 0.66) * 2.3) - 0.03 * clamp(x / 0.66)) return [0.62, 0.66, 0.73]; return [0.96, 0.95, 0.91]; };
  const partes = [[ala, 420, 0.0075, [-0.67, -0.05, -0.32, 0.67, 0.18, 0.1]], [cuerpo, 220, 0.0085, [-0.08, -0.07, -0.31, 0.08, 0.09, 0.21]], [pico, 40, 0.004, [-0.02, -0.01, 0.17, 0.02, 0.05, 0.25]]];
  let ms = partes.map(([f, t, cell, box]) => ({ f, t, g: simplify(mesh(f, box, cell), t) }));
  const lods = [1, 0.28].map((k) => unir(ms.map((q) => { const g = k === 1 ? q.g : simplify(q.g, max(10, Math.round(q.t * k))), s = shade(q.f, g, { reach: 0.03, e: 0.0015 }); return { ...g, normal: s.normal, ao: s.ao.map((v) => max(0.75, v)), ...atributos(g, color) }; })));
  return { joints: null, lods };
}

// Media pieza (x ≥ 0) reflejada: la triangulación no tuerce nariz ni boca.
function simetrica(q, n) {
  const box = [...q.box]; box[0] = -0.012;
  const h = simplify(mesh((p) => max(q.sdf(p), -p[0]), box, q.cell), Math.round(n * 0.56)), pos = [], index = [], ids = new Map();
  // todo borde del corte se pega al eje, aunque el aligerado lo haya movido
  const tapa = (t) => [0, 1, 2].every((j) => h.pos[h.index[t + j] * 3] < 0.0012), edges = new Map();
  for (let t = 0; t < h.index.length; t += 3) if (!tapa(t)) for (let j = 0; j < 3; j++) { const a = h.index[t + j], b = h.index[t + ((j + 1) % 3)], k = a < b ? a + ':' + b : b + ':' + a; edges.set(k, edges.has(k) ? null : [a, b]); }
  for (const e of edges.values()) if (e) for (const i of e) h.pos[i * 3] = 0;
  const vert = (i, sx) => { let x = h.pos[i * 3]; if (x < 0.0012) x = 0; const key = x === 0 ? 'c' + i : sx + ':' + i; if (!ids.has(key)) { ids.set(key, pos.length / 3); pos.push(x * sx, h.pos[i * 3 + 1], h.pos[i * 3 + 2]); } return ids.get(key); };
  for (let t = 0; t < h.index.length; t += 3) {
    const [a, b, c] = [h.index[t], h.index[t + 1], h.index[t + 2]];
    if ([a, b, c].every((i) => h.pos[i * 3] === 0 || h.pos[i * 3] < 0.0012)) continue; // la tapa del corte
    index.push(vert(a, 1), vert(b, 1), vert(c, 1), vert(a, -1), vert(c, -1), vert(b, -1));
  }
  return { pos: Float64Array.from(pos), index: Uint32Array.from(index) };
}

// ---------- talla ----------
const BUDGET = { crowd: 5600, actor: 8400 };
// Lo que va debajo (calzón, caderas, piernas) queda 13 mm por dentro de la prenda de encima; si no, asoma a parches por la tela.
function porDentro(B) {
  if (B.sit) return; const fuera = B.pieces.find((q) => /^(levita|camiseta)$/.test(q.name)); if (!fuera) return;
  const f = fuera.sdf, b = fuera.box; let bajo = 9;
  for (let y = b[1]; y < b[4] && bajo > 8; y += 0.004) for (let a = 0; a < 16; a++) for (const r of [0.1, 0.14, 0.17]) if (f([r * sin(a * 0.3927), y, r * 0.75 * cos(a * 0.3927)]) < 0) bajo = min(bajo, y);
  if (bajo > 8) return; const y1 = bajo + 0.035, doblada = B.pieces.some((q) => /^(pierna|pernil)/.test(q.name) && [0.24, 0.32].some((z) => [-0.14, -0.1, 0.1, 0.14].some((x) => [0, 0.06, 0.12, 0.18].some((y) => q.sdf([x, bajo - 0.06 + y, z]) < 0)))); // con el muslo adelantado (sentados) no se toca
  for (const q of B.pieces) if (/^(pierna|calzon|pernil|cadera|greg)/.test(q.name) && !doblada) { const g = q.sdf; q.sdf = (p) => p[1] < bajo - 0.05 ? g(p) : max(g(p), f([p[0], max(p[1], y1), p[2]]) + 0.013 - 0.05 * smooth(bajo, bajo - 0.05, p[1])); }
}
export function carve(B, total, lodsN = [1500, 260]) {
  porDentro(B);
  const { o, pieces } = B, s = o.s, hs = o.hs, n0 = B.world(NECK);
  // La cabeza puede crecer respecto al cuerpo (niños) alrededor de la base del cuello.
  for (const q of pieces) if (q.head && hs !== 1) { const f = q.sdf; q.sdf = (p) => f([n0[0] + (p[0] - n0[0]) / hs, n0[1] + (p[1] - n0[1]) / hs, n0[2] + (p[2] - n0[2]) / hs]) * hs; const b = q.box; q.box = b.map((v, i) => n0[i % 3] + (v - n0[i % 3]) * hs); }
  const sum = pieces.reduce((a, q) => a + q.tris, 0), k = total / sum;
  const overlay = /^(volante|ribete|delantal|solapas|botones|cinta|galon|corbata)/; // los sobrepuestos no dan sombra a lo de debajo
  const near = (p) => { let best = 9; for (const q of pieces) { if (overlay.test(q.name)) continue; const b = q.box; const dx = max(b[0] - p[0], p[0] - b[3], 0), dy = max(b[1] - p[1], p[1] - b[4], 0), dz = max(b[2] - p[2], p[2] - b[5], 0); if (dx * dx + dy * dy + dz * dz > 0.0025) continue; const d = q.sdf(p); if (d < best) best = d; } return best; };
  // Sentados, la tela no guarda la sombra de los brazos, que luego se levantan.
  const field = near, noArm = (p) => { let best = 9; for (const q of pieces) if (!q.arm && !overlay.test(q.name)) { const b = q.box; if (hypot(max(b[0] - p[0], p[0] - b[3], 0), max(b[1] - p[1], p[1] - b[4], 0), max(b[2] - p[2], p[2] - b[5], 0)) > 0.05) continue; best = min(best, q.sdf(p)); } return best; };
  for (const q of pieces) {
    const n = max(24, Math.round(q.tris * k));
    if (q.mirror) { q.g = simetrica(q, n); continue; }
    const m = mesh(q.sdf, q.box, q.cell);
    if (!m.index.length) { console.warn('pieza vacía', q.name); continue; }
    q.g = simplify(m, n);
  }
  const WB = { zero: () => new Float32Array(11), sit: B.sit,
    leg: (p, side) => { const out = new Float32Array(11), L = B.L[side > 0 ? 0 : 1], a = side > 0 ? 7 : 9;
      if (B.sit) { const f = smooth(-0.04, 0.07, along(p, L.k, L.a)) * (p[2] > L.k[2] - 0.09 && p[1] < L.k[1] + 0.02 ? 1 : 0); out[a] = 1 - f; out[a + 1] = f; const r = smooth(0.14, 0.02, p[2]); for (let i = 0; i < 11; i++) out[i] *= 1 - r; out[0] += r; return out; }
      const up = smooth(0.96, 0.82, p[1]), f = smooth(0.545, 0.455, p[1]); out[0] = 1 - up; out[a] = up * (1 - f); out[a + 1] = up * f; return out; },
    arm: (p, i) => { const out = new Float32Array(11), { S, E, W } = B.pose(i), q = B.back(p), a = i ? 5 : 3, f = smooth(-0.1, 0.12, along(q, E, W)) * (hypot(...sub(q, E)) < 0.11 || along(q, E, W) > 0 ? 1 : 0), sh = smooth(-0.12, 0.3, along(q, S, E)); out[1] = 1 - sh; out[a] = sh * (1 - f); out[a + 1] = sh * f; return out; } };
  const paintOf = (q, p, ny) => {
    const tint = [0, 0, 0, 0]; let c = typeof q.c === 'function' ? q.c(p) : q.c;
    if (q.t < 4) tint[q.t] = q.t === SKIN ? 0.86 : 1;
    const lit = clamp(0.93 + 0.1 * noise(p[0] * 30, p[1] * 30, p[2] * 30) + 0.05 * ny, 0, 1);
    return { c: [c[0] * lit, c[1] * lit, c[2] * lit].map((v) => clamp(v)), tint, band: q.band ?? 1, sash: q.sash ?? 1 };
  };
  const finish = (list, reach) => {
    let nv = 0, ni = 0; for (const [, g] of list) { nv += g.pos.length / 3; ni += g.index.length; }
    const pos = new Float64Array(nv * 3), index = new Uint32Array(ni), normal = new Float32Array(nv * 3), ao = new Float32Array(nv), color = new Float32Array(nv * 3), tint = new Float32Array(nv * 4), bone = new Uint8Array(nv * 4), band = new Float32Array(nv * 4), weight = new Float32Array(nv * 4);
    let v = 0, j = 0;
    for (const [q, g] of list) {
      const m = g.pos.length / 3, own = shade(q.nsdf || q.sdf, g, { reach: 0.02, e: q.nsdf ? 0.004 : 0.0012 }), all = shade(B.sit && !q.arm ? noArm : field, g, { reach, e: 0.0015 });
      pos.set(g.pos, v * 3); for (const x of g.index) index[j++] = x + v;
      for (let i = 0; i < m; i++) {
        const p = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]], n = own.normal.subarray(i * 3, i * 3 + 3), k2 = paintOf(q, p, n[1]), at = v + i;
        normal.set(n, at * 3); ao[at] = max(q.aoMin ?? (q.face ? 0.8 : q.t === SKIN ? 0.65 : 0.3), all.ao[i]); color.set(k2.c, at * 3); tint.set(k2.tint, at * 4); band.set([k2.band, k2.sash, q.face ? 1 : 0, q.arm ? 1 : 0], at * 4);
        const w = WB_W(q, p), top = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), s2 = top.reduce((a, b) => a + w[b], 0) || 1;
        top.forEach((b, h) => { bone[at * 4 + h] = b; weight[at * 4 + h] = w[b] / s2; });
      }
      v += m;
    }
    for (let i = 0; i < pos.length; i++) pos[i] *= s;
    return { pos, index, normal, ao, color, tint, bone, weight, band };
  };
  const WB_W = (q, p) => BONE[q.bone || 'torso'](q.upper && q.bone !== 'armL' && q.bone !== 'armR' ? B.back(p) : p, WB);
  const full = pieces.filter((q) => q.g);
  const out = [finish(full.map((q) => [q, q.g]), 0.06)];
  // Niveles lejanos: cada prenda aligerada; lo menudo desaparece.
  lodsN.forEach((target, li) => {
    const list = full.filter((q) => li === 0 || q.far), t = list.reduce((a, q) => a + q.tris, 0);
    out.push(finish(list.map((q) => [q, simplify(q.g, max(li ? 6 : 14, Math.round((q.tris / t) * target)), null)]).filter(([, g]) => g.index.length), 0.09));
  });
  const v4 = (a) => a.map((x) => +(x * s).toFixed(4)), J = (p) => v4(B.world(p));
  const L = B.L, W0 = B.pose(0), W1 = B.pose(1), headAt = B.world(HC), neck = B.world(NECK);
  const cara = headAt.map((x, i) => neck[i] + (x - neck[i]) * hs);
  return { lods: out, joints: { cadera: v4([0, B.hipY, 0]), torso: J([0, 1.09, 0]), cabeza: J([0, 1.47, 0]), cara: v4(cara), escala: +(s * hs).toFixed(3), brazoI: J(W0.S), antebrazoI: J(W0.E), brazoD: J(W1.S), antebrazoD: J(W1.E), musloI: v4(L[0].h), piernaI: v4(L[0].k), musloD: v4(L[1].h), piernaD: v4(L[1].k), manoI: J(W0.W), manoD: J(W1.W), palmaI: o.palm?.[0] || [-1, 0, 0], palmaD: o.palm?.[1] || [1, 0, 0] } };
}
const crowd = ['v_senor', 'v_bombin', 'v_canotier', 'v_obrero', 'v_dama', 'v_dama2', 'v_mujer', 'v_nino', 'v_marino'];
export const trabajos = { ...Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), crowd.includes(n) ? BUDGET.crowd : BUDGET.actor)])), v_caballo: caballo, v_perro: () => carveBeast('perro'), gaviota };
export { atributos, unir, defs, obra, cabeza, hombre, dama, manos, sombrero, caballero, senora, baston, sombrillaCerrada, sombrillaAbierta, mangas, zapatos, losa, chain, loft, toquilla, pz, agarre, busto, TORSO };
