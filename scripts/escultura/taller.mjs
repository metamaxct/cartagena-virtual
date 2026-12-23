// Taller de escultura: convierte campos de distancia en mallas, las aligera y las guarda. Sólo se usa al preparar los
// recursos (node scripts/escultura/hacer.mjs); el juego lee el resultado de assets/dioramas.
const { sqrt, abs, min, max, floor, sin, cos, atan2, exp, PI } = Math;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

export function capsule(p, a, b, ra, rb = ra) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1e-9));
  const x = px - bx * t, y = py - by * t, z = pz - bz * t;
  return sqrt(x * x + y * y + z * z) - (ra + (rb - ra) * t);
}
export const along = (p, a, b) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  return ((p[0] - a[0]) * bx + (p[1] - a[1]) * by + (p[2] - a[2]) * bz) / (bx * bx + by * by + bz * bz || 1e-9);
};
export function ellipsoid(p, c, r) {
  const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
  const a = x / r[0], b = y / r[1], d = z / r[2], k0 = sqrt(a * a + b * b + d * d);
  const e = a / r[0], f = b / r[1], g = d / r[2], k1 = sqrt(e * e + f * f + g * g);
  return k1 < 1e-6 ? -min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
}
export const sphere = (p, c, r) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]; return sqrt(x * x + y * y + z * z) - r; };
export function roundBox(p, c, h, r) {
  const x = abs(p[0] - c[0]) - h[0] + r, y = abs(p[1] - c[1]) - h[1] + r, z = abs(p[2] - c[2]) - h[2] + r;
  const X = max(x, 0), Y = max(y, 0), Z = max(z, 0);
  return sqrt(X * X + Y * Y + Z * Z) + min(max(x, y, z), 0) - r;
}
// Punto llevado al sistema local de un hueso: origen o, ejes por columnas en m (ortonormal).
export const toLocal = (p, o, m) => {
  const x = p[0] - o[0], y = p[1] - o[1], z = p[2] - o[2];
  return [x * m[0] + y * m[1] + z * m[2], x * m[3] + y * m[4] + z * m[5], x * m[6] + y * m[7] + z * m[8]];
};

const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, z) {
  const i = floor(x), j = floor(y), k = floor(z), u = x - i, v = y - j, w = z - k;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w);
  const g = (l, m, n) => hash(i + l, j + m, k + n);
  return mix(mix(mix(g(0, 0, 0), g(1, 0, 0), a), mix(g(0, 1, 0), g(1, 1, 0), a), b), mix(mix(g(0, 0, 1), g(1, 0, 1), a), mix(g(0, 1, 1), g(1, 1, 1), a), b), c);
}
// Distancia al centro de celda más próximo: rizos, piedra porosa.
export function cells(x, y, z) {
  const i = floor(x), j = floor(y), k = floor(z);
  let best = 9;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {
    const I = i + a, J = j + b, K = k + c;
    const dx = I + hash(I, J, K) - x, dy = J + hash(J + 91, K, I) - y, dz = K + hash(K + 17, I + 5, J) - z;
    const d = dx * dx + dy * dy + dz * dz;
    if (d < best) best = d;
  }
  return sqrt(best);
}
// Pliegue de tela: cresta redondeada y valle estrecho. u cruza los pliegues, v corre a lo largo.
export function fold(u, v, w = 0) {
  const warp = noise(u * 0.7 + 3, v * 0.6, w) * 1.7;
  const t = abs(((((u + warp) % 1) + 1) % 1) * 2 - 1); // 0 en la cresta, 1 en el valle
  return (1 - t * t * t * 0.95) * (0.55 + 0.6 * noise(u * 0.45, v * 0.8, w + 9)) - 0.45;
}

// ---------- mallado (redes de superficie en bloques dispersos) ----------
const B = 12;
export function mesh(sdf, box, cell) {
  const [x0, y0, z0, x1, y1, z1] = box;
  const n = [Math.ceil((x1 - x0) / cell / B), Math.ceil((y1 - y0) / cell / B), Math.ceil((z1 - z0) / cell / B)];
  const blocks = new Map(), ids = new Map(), p = [0, 0, 0];
  const keyOf = (a, b, c) => (a + 1) + (n[0] + 3) * ((b + 1) + (n[1] + 3) * (c + 1));
  function block(a, b, c) {
    const key = keyOf(a, b, c);
    let v = blocks.get(key);
    if (v === undefined) {
      v = new Float32Array(B * B * B);
      let i = 0;
      for (let z = 0; z < B; z++) for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
        p[0] = x0 + (a * B + x) * cell; p[1] = y0 + (b * B + y) * cell; p[2] = z0 + (c * B + z) * cell;
        v[i++] = sdf(p);
      }
      blocks.set(key, v);
    }
    return v;
  }
  const value = (i, j, k) => {
    const a = floor(i / B), b = floor(j / B), c = floor(k / B);
    return block(a, b, c)[i - a * B + B * (j - b * B + B * (k - c * B))];
  };
  const active = [], reach = cell * B * 0.87 * 1.7 + cell * 2;
  for (let c = 0; c < n[2]; c++) for (let b = 0; b < n[1]; b++) for (let a = 0; a < n[0]; a++) {
    p[0] = x0 + (a + 0.5) * B * cell; p[1] = y0 + (b + 0.5) * B * cell; p[2] = z0 + (c + 0.5) * B * cell;
    if (abs(sdf(p)) < reach) active.push([a, b, c]);
  }
  const pos = [], index = [], v = new Float64Array(8);
  const cellKey = (i, j, k) => (i + 2) + (n[0] * B + 8) * ((j + 2) + (n[1] * B + 8) * (k + 2));
  for (const [a, b, c] of active) for (let z = 0; z < B; z++) for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
    const i = a * B + x, j = b * B + y, k = c * B + z;
    let mask = 0;
    for (let q = 0; q < 8; q++) { v[q] = value(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2)); if (v[q] < 0) mask |= 1 << q; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, count = 0;
    for (const [q, r] of EDGES) if ((v[q] < 0) !== (v[r] < 0)) {
      const t = v[q] / (v[q] - v[r]);
      sx += mix(q & 1, r & 1, t); sy += mix((q >> 1) & 1, (r >> 1) & 1, t); sz += mix(q >> 2, r >> 2, t); count++;
    }
    ids.set(cellKey(i, j, k), pos.length / 3);
    pos.push(x0 + (i + sx / count) * cell, y0 + (j + sy / count) * cell, z0 + (k + sz / count) * cell);
  }
  for (const [a, b, c] of active) for (let z = 0; z < B; z++) for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
    const i = a * B + x, j = b * B + y, k = c * B + z, s = value(i, j, k) < 0;
    for (let ax = 0; ax < 3; ax++) {
      const e = value(i + (ax === 0), j + (ax === 1), k + (ax === 2)) < 0;
      if (s === e) continue;
      const u = ax === 0 ? [0, 1, 0] : ax === 1 ? [0, 0, 1] : [1, 0, 0], w = ax === 0 ? [0, 0, 1] : ax === 1 ? [1, 0, 0] : [0, 1, 0];
      const g = (l, m) => ids.get(cellKey(i - u[0] * l - w[0] * m, j - u[1] * l - w[1] * m, k - u[2] * l - w[2] * m));
      const q0 = g(0, 0), q1 = g(1, 0), q2 = g(1, 1), q3 = g(0, 1);
      if (q0 === undefined || q1 === undefined || q2 === undefined || q3 === undefined) continue;
      if (s) index.push(q0, q1, q2, q0, q2, q3); else index.push(q0, q2, q1, q0, q3, q2);
    }
  }
  return { pos: Float64Array.from(pos), index: Uint32Array.from(index) };
}
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

// ---------- aligerado por cuádricas ----------
// tag(i): número que no conviene mezclar entre vértices vecinos (color, tela); keep: cuánto cuesta cruzar esa frontera.
export function simplify({ pos, index }, target, tags = null, keep = 30) {
  const n = pos.length / 3, P = Float64Array.from(pos), Q = new Float64Array(n * 10), F = Uint32Array.from(index), m = F.length / 3;
  const around = Array.from({ length: n }, () => []), alive = new Uint8Array(m).fill(1), gone = new Uint8Array(n), stamp = new Uint32Array(n);
  for (let f = 0; f < m; f++) {
    const [a, b, c] = [F[f * 3], F[f * 3 + 1], F[f * 3 + 2]];
    around[a].push(f); around[b].push(f); around[c].push(f);
    const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
    const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    const l = sqrt(x * x + y * y + z * z); if (l < 1e-14) continue;
    x /= l; y /= l; z /= l;
    const d = -(x * P[a * 3] + y * P[a * 3 + 1] + z * P[a * 3 + 2]), q = [x * x, x * y, x * z, x * d, y * y, y * z, y * d, z * z, z * d, d * d];
    for (const v of [a, b, c]) for (let i = 0; i < 10; i++) Q[v * 10 + i] += q[i] * l;
  }
  const heap = [], cost = [];
  const less = (i, j) => heap[i].c < heap[j].c;
  const swap = (i, j) => { const t = heap[i]; heap[i] = heap[j]; heap[j] = t; };
  const push = (e) => { heap.push(e); let i = heap.length - 1; while (i) { const q = (i - 1) >> 1; if (!less(i, q)) break; swap(i, q); i = q; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let s = i; const l = 2 * i + 1, r = l + 1; if (l < heap.length && less(l, s)) s = l; if (r < heap.length && less(r, s)) s = r; if (s === i) break; swap(i, s); i = s; } } return top; };
  const q = new Float64Array(10);
  const err = (x, y, z) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
  function offer(a, b) {
    for (let i = 0; i < 10; i++) q[i] = Q[a * 10 + i] + Q[b * 10 + i];
    const A = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], C = [P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], M = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2];
    let best = M, c = err(...M);
    const det = q[0] * (q[4] * q[7] - q[5] * q[5]) - q[1] * (q[1] * q[7] - q[5] * q[2]) + q[2] * (q[1] * q[5] - q[4] * q[2]);
    const L2 = (A[0] - C[0]) ** 2 + (A[1] - C[1]) ** 2 + (A[2] - C[2]) ** 2;
    if (abs(det) > 1e-12) {
      const x = -(q[3] * (q[4] * q[7] - q[5] * q[5]) - q[1] * (q[6] * q[7] - q[5] * q[8]) + q[2] * (q[6] * q[5] - q[4] * q[8])) / det;
      const y = -(q[0] * (q[6] * q[7] - q[5] * q[8]) - q[3] * (q[1] * q[7] - q[5] * q[2]) + q[2] * (q[1] * q[8] - q[6] * q[2])) / det;
      const z = -(q[0] * (q[4] * q[8] - q[6] * q[5]) - q[1] * (q[1] * q[8] - q[6] * q[2]) + q[3] * (q[1] * q[5] - q[4] * q[2])) / det;
      if ((x - M[0]) ** 2 + (y - M[1]) ** 2 + (z - M[2]) ** 2 < L2) { const e = err(x, y, z); if (e < c) { c = e; best = [x, y, z]; } }
    }
    for (const V of [A, C]) { const e = err(...V); if (e < c) { c = e; best = V; } }
    c = max(c, 0) + L2 * L2 * 1e-4; // reparte los triángulos en lo liso
    if (tags && tags[a] !== tags[b]) c = c * keep + L2 * L2 * 0.02;
    push({ c, a, b, p: best, s: stamp[a] + stamp[b] });
  }
  const edges = new Set();
  for (let f = 0; f < m; f++) for (let e = 0; e < 3; e++) { const a = F[f * 3 + e], b = F[f * 3 + ((e + 1) % 3)]; const k = a < b ? a * n + b : b * n + a; if (!edges.has(k)) { edges.add(k); offer(a, b); } }
  let left = m;
  while (left > target && heap.length) {
    const e = pop(), { a, b } = e;
    if (gone[a] || gone[b] || e.s !== stamp[a] + stamp[b]) continue;
    // Que ninguna cara se dé la vuelta.
    let bad = false;
    for (const v of [a, b]) {
      for (const f of around[v]) {
        if (!alive[f]) continue;
        const t = [F[f * 3], F[f * 3 + 1], F[f * 3 + 2]];
        if (t.includes(a) && t.includes(b)) continue;
        const i = t.indexOf(v), g = (w) => [P[w * 3], P[w * 3 + 1], P[w * 3 + 2]], o = g(t[(i + 1) % 3]), r = g(t[(i + 2) % 3]);
        const N = (V) => { const ux = o[0] - V[0], uy = o[1] - V[1], uz = o[2] - V[2], vx = r[0] - V[0], vy = r[1] - V[1], vz = r[2] - V[2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
        const A = N(g(v)), C = N(e.p), d = A[0] * C[0] + A[1] * C[1] + A[2] * C[2];
        if (d < 0.15 * sqrt((A[0] ** 2 + A[1] ** 2 + A[2] ** 2) * (C[0] ** 2 + C[1] ** 2 + C[2] ** 2))) { bad = true; break; }
      }
      if (bad) break;
    }
    if (bad) continue;
    P[a * 3] = e.p[0]; P[a * 3 + 1] = e.p[1]; P[a * 3 + 2] = e.p[2];
    for (let i = 0; i < 10; i++) Q[a * 10 + i] += Q[b * 10 + i];
    gone[b] = 1; stamp[a]++;
    const next = new Set();
    for (const f of around[b]) {
      if (!alive[f]) continue;
      const t = [F[f * 3], F[f * 3 + 1], F[f * 3 + 2]];
      if (t.includes(a)) { alive[f] = 0; left--; continue; }
      F[f * 3 + t.indexOf(b)] = a;
      around[a].push(f);
    }
    around[a] = around[a].filter((f) => alive[f]);
    for (const f of around[a]) for (let i = 0; i < 3; i++) if (F[f * 3 + i] !== a) next.add(F[f * 3 + i]);
    for (const v of next) { stamp[v]++; }
    for (const v of next) { offer(a, v); }
    // Las aristas de los vecinos entre sí siguen valiendo con su sello nuevo.
    for (const v of next) for (const f of around[v]) if (alive[f]) for (let i = 0; i < 3; i++) { const w = F[f * 3 + i]; if (w !== v && w !== a && (!next.has(w) || w > v)) offer(v, w); }
  }
  const map = new Int32Array(n).fill(-1), out = [], tri = [];
  for (let f = 0; f < m; f++) if (alive[f]) {
    const t = [F[f * 3], F[f * 3 + 1], F[f * 3 + 2]];
    if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue;
    for (const v of t) { if (map[v] < 0) { map[v] = out.length / 3; out.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } tri.push(map[v]); }
  }
  return { pos: Float64Array.from(out), index: Uint32Array.from(tri) };
}

// Normales y sombra de contacto leídas del propio campo.
export function shade(sdf, { pos }, { reach = 0.05, e = 0.0015, dark = 1 } = {}) {
  const n = pos.length / 3, normal = new Float32Array(pos.length), ao = new Float32Array(n), p = [0, 0, 0];
  const at = (x, y, z) => { p[0] = x; p[1] = y; p[2] = z; return sdf(p); };
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    let a = at(x + e, y, z) - at(x - e, y, z), b = at(x, y + e, z) - at(x, y - e, z), c = at(x, y, z + e) - at(x, y, z - e);
    const l = sqrt(a * a + b * b + c * c) || 1; a /= l; b /= l; c /= l;
    normal[i * 3] = a; normal[i * 3 + 1] = b; normal[i * 3 + 2] = c;
    let sum = 0, w = 1, total = 0;
    for (let k = 1; k <= 5; k++) { const h = (reach * k) / 5, d = at(x + a * h, y + b * h, z + c * h); sum += w * clamp((h - d) / h, 0, 1); total += w; w *= 0.72; }
    ao[i] = clamp(1 - (sum / total) * 1.25 * dark, 0.12, 1);
  }
  return { normal, ao };
}

// ---------- guardado ----------
export class Pack {
  constructor() { this.parts = []; this.items = []; this.size = 0; }
  add(array) {
    const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength), pad = (4 - (bytes.length % 4)) % 4, at = this.size;
    this.parts.push(Buffer.from(bytes), Buffer.alloc(pad)); this.size += bytes.length + pad;
    return at;
  }
  // geometría: pos, index, normal, ao y, si hay, color (rgb 0..1), tint (4 pesos), skin (índices y pesos)
  mesh(name, lod, g, meta = {}) {
    const n = g.pos.length / 3, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < g.pos.length; i++) { const k = i % 3; lo[k] = min(lo[k], g.pos[i]); hi[k] = max(hi[k], g.pos[i]); }
    const size = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), q = new Uint16Array(n * 4), nn = new Int8Array(n * 4);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { q[i * 4 + k] = Math.round(((g.pos[i * 3 + k] - lo[k]) / size) * 65535); nn[i * 4 + k] = Math.round(g.normal[i * 3 + k] * 127); }
    const byte = (a, per) => Uint8Array.from({ length: n * per }, (_, i) => Math.round(clamp(a[i]) * 255));
    const col = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) col[i * 4 + k] = Math.round(clamp(g.color ? g.color[i * 3 + k] : 1) * 255); col[i * 4 + 3] = Math.round(g.ao[i] * 255); }
    const item = { name, lod, n, m: g.index.length, lo, size, pos: this.add(q), nor: this.add(nn), col: this.add(col), idx: this.add(n < 65536 ? Uint16Array.from(g.index) : g.index), ...meta };
    if (g.tint) item.tint = this.add(byte(g.tint, 4));
    if (g.uv) item.uv = this.add(Uint16Array.from(g.uv, (v) => Math.round(clamp(v) * 65535)));
    if (g.band) item.band = this.add(byte(g.band, 4));
    if (g.bone) { item.bone = this.add(Uint8Array.from(g.bone)); item.weight = this.add(byte(g.weight, 4)); }
    this.items.push(item);
  }
  buffer() {
    const head = Buffer.from(JSON.stringify(this.items)), pad = Buffer.alloc((4 - (head.length % 4)) % 4, 32), size = Buffer.alloc(4);
    size.writeUInt32LE(head.length + pad.length);
    return Buffer.concat([size, head, pad, ...this.parts]);
  }
}
