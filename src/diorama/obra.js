// Cantería del diorama: junta por material miles de piezas pequeñas (sillares biselados, molduras barridas, torneados).
import * as T from '../../vendor/three.module.js';
import { separa } from './planos.js';

export function dice(seed) { let s = seed; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + ((b - a) * (s & 0xfffffff)) / 0xfffffff; }; }
const vec = new T.Vector3(), nor = new T.Vector3(), tmp = new T.Color();

export class Obra {
  static sencilla = false; // para móviles: sin biseles y con menos lados en lo torneado
  constructor() { this.lots = new Map(); this.stack = [new T.Matrix4()]; this.normals = [new T.Matrix3()]; }
  lot(name) { if (!this.lots.has(name)) this.lots.set(name, { p: [], n: [], c: [], u: [], i: [] }); return this.lots.get(name); }
  // Ejecuta fn con el sistema desplazado y girado sobre Y.
  at(x, y, z, yaw, fn, scale = 1) {
    const m = new T.Matrix4().makeRotationY(yaw || 0).scale(vec.set(scale, scale, scale)).setPosition(x, y, z).premultiply(this.stack.at(-1));
    this.stack.push(m); this.normals.push(new T.Matrix3().getNormalMatrix(m)); fn(); this.stack.pop(); this.normals.pop();
  }
  vert(l, x, y, z, nx, ny, nz, c, ao, u, v) {
    vec.set(x, y, z).applyMatrix4(this.stack.at(-1)); nor.set(nx, ny, nz).applyMatrix3(this.normals.at(-1)).normalize();
    l.p.push(vec.x, vec.y, vec.z); l.n.push(nor.x, nor.y, nor.z); l.c.push(c.r, c.g, c.b, ao); l.u.push(u, v);
    return l.p.length / 3 - 1;
  }
  // Cuadrilátero a,b,c,d en sentido antihorario visto desde fuera. ao: uno o cuatro valores.
  quad(mat, a, b, c, d, color = 1, ao = 1, uv) {
    const l = this.lot(mat), k = tint(color), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const q = Math.hypot(nx, ny, nz);
    if (q < 1e-10) { const ex = c[0] - b[0], ey = c[1] - b[1], ez = c[2] - b[2]; nx = uy * ez - uz * ey; ny = uz * ex - ux * ez; nz = ux * ey - uy * ex; if (ux * ux + uy * uy + uz * uz < 1e-16) { nx = ey * wz - ez * wy; ny = ez * wx - ex * wz; nz = ex * wy - ey * wx; } }
    const lu = Math.hypot(ux, uy, uz), lw = Math.hypot(wx, wy, wz), t = uv || [[0, 0], [lu, 0], [lu, lw], [0, lw]];
    const o = [a, b, c, d].map((p, i) => this.vert(l, p[0], p[1], p[2], nx, ny, nz, k, Array.isArray(ao) ? ao[i] : ao, t[i][0], t[i][1]));
    l.i.push(o[0], o[1], o[2], o[0], o[2], o[3]);
  }
  // Caja con la base en y. bevel redondea cantos; skip: letras de caras que no se ven (b base, t techo, n atrás, s delante, e, w)
  box(mat, x, y, z, w, h, d, { yaw = 0, color = 1, bevel = 0, skip = 'b', ao = 1, foot = 1, canto = 1.1 } = {}) { if (Obra.sencilla) bevel = 0;
    this.at(x, y, z, yaw, () => {
      const X = w / 2, Z = d / 2, b = Math.min(bevel, w / 3, h / 3, d / 3), q = (...a) => this.quad(mat, ...a), low = [foot * ao, foot * ao, ao, ao];
      const u = X - b, t = Z - b, k = h - b;
      if (!skip.includes('s')) q([-u, 0, Z], [u, 0, Z], [u, k, Z], [-u, k, Z], color, low);
      if (!skip.includes('n')) q([u, 0, -Z], [-u, 0, -Z], [-u, k, -Z], [u, k, -Z], color, low);
      if (!skip.includes('e')) q([X, 0, t], [X, 0, -t], [X, k, -t], [X, k, t], color, low);
      if (!skip.includes('w')) q([-X, 0, -t], [-X, 0, t], [-X, k, t], [-X, k, -t], color, low);
      if (!skip.includes('t')) q([-u, h, t], [u, h, t], [u, h, -t], [-u, h, -t], color, ao);
      if (!skip.includes('b')) q([-u, 0, -t], [u, 0, -t], [u, 0, t], [-u, 0, t], color, ao);
      if (b) {
        const e = tint(color).clone().multiplyScalar(canto);
        if (!skip.includes('s')) q([-u, k, Z], [u, k, Z], [u, h, t], [-u, h, t], e, ao);
        if (!skip.includes('n')) q([u, k, -Z], [-u, k, -Z], [-u, h, -t], [u, h, -t], e, ao);
        if (!skip.includes('e')) q([X, k, t], [X, k, -t], [u, h, -t], [u, h, t], e, ao);
        if (!skip.includes('w')) q([-X, k, -t], [-X, k, t], [-u, h, t], [-u, h, -t], e, ao);
        if (!skip.includes('s')) { q([u, 0, Z], [X, 0, t], [X, k, t], [u, k, Z], e, low); q([-X, 0, t], [-u, 0, Z], [-u, k, Z], [-X, k, t], e, low); }
        if (!skip.includes('n')) { q([X, 0, -t], [u, 0, -Z], [u, k, -Z], [X, k, -t], e, low); q([-u, 0, -Z], [-X, 0, -t], [-X, k, -t], [-u, k, -Z], e, low); }
        for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
          const a = [sx * X, k, sz * t], c = [sx * u, k, sz * Z], g = [sx * u, h, sz * t];
          if (sx * sz > 0) q(c, a, g, g, e, ao); else q(a, c, g, g, e, ao);
        }
      }
    });
  }
  // Perfil [[radio, y]…] torneado alrededor de (x,z). Suaviza salvo en quiebros fuertes.
  lathe(mat, x, y, z, prof, seg = 16, { color = 1, from = 0, to = Math.PI * 2, ao, scale = 1 } = {}) { if (Obra.sencilla) seg = Math.max(5, Math.round(seg * 0.6));
    const l = this.lot(mat), k = tint(color);
    for (let i = 0; i + 1 < prof.length; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], sm = (j) => { // normal media con el vecino si el ángulo es suave
        const s = (n) => { const a = prof[n], b = prof[n + 1]; if (!a || !b) return null; const dr = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dr, dy) || 1; return [dy / q, -dr / q]; };
        const me = s(i), other = s(i + (j ? 1 : -1)); if (!other || me[0] * other[0] + me[1] * other[1] < 0.55) return me;
        const a = me[0] + other[0], b = me[1] + other[1], q = Math.hypot(a, b); return [a / q, b / q];
      };
      const n0 = sm(0), n1 = sm(1), row = [];
      for (let s = 0; s <= seg; s++) {
        const a = from + ((to - from) * s) / seg, sn = Math.sin(a), cs = Math.cos(a), A = ao ? ao(i) : 1, B = ao ? ao(i + 1) : 1;
        row.push(this.vert(l, x + sn * r0 * scale, y + y0 * scale, z + cs * r0 * scale, sn * n0[0], n0[1], cs * n0[0], k, A, a * r0, y0), this.vert(l, x + sn * r1 * scale, y + y1 * scale, z + cs * r1 * scale, sn * n1[0], n1[1], cs * n1[0], k, B, a * r1, y1));
      }
      for (let s = 0; s < seg; s++) { const o = s * 2; l.i.push(row[o], row[o + 2], row[o + 3], row[o], row[o + 3], row[o + 1]); }
    }
  }
  // Barre un perfil [[salida, altura, oscurecido?]…] por un camino [{x,z,nx,nz,s}] con n hacia fuera. El perfil sube de abajo arriba.
  sweep(mat, path, y, prof, { color = 1, smooth = true, tone } = {}) {
    const l = this.lot(mat), base = tint(color).clone();
    for (let i = 0; i + 1 < prof.length; i++) {
      const [o0, h0, a0 = 1] = prof[i], [o1, h1, a1 = 1] = prof[i + 1], dy = h1 - h0, dout = o1 - o0, q = Math.hypot(dy, dout) || 1, N = dy / q, U = -dout / q;
      for (let j = 0; j + 1 < path.length; j++) {
        const P = path[j], Q = path[j + 1]; if (P.cut) continue;
        const flat = !smooth || P.hard, mx = P.nx + Q.nx, mz = P.nz + Q.nz, mq = Math.hypot(mx, mz) || 1, k = tone ? tmp.copy(base).multiplyScalar(tone(j, i)) : base;
        const v = (R, o, h, a) => { const nx = flat ? mx / mq : R.nx, nz = flat ? mz / mq : R.nz, m = R.m || 1; return this.vert(l, R.x + R.nx * o * m, y + h, R.z + R.nz * o * m, nx * N, U, nz * N, k, a, R.s, y + h); };
        const a = v(P, o0, h0, a0), b = v(Q, o0, h0, a0), c = v(Q, o1, h1, a1), d = v(P, o1, h1, a1);
        l.i.push(a, b, c, a, c, d);
      }
    }
  }
  // Muro plano con hueco en arco o adintelado, centrado en x; mira a +Z. El intradós tiene fondo depth.
  arch(mat, w, h, ow, spring, { depth = 0.6, round = true, color = 1, inner = mat, sill = 0, voussoirs } = {}) {
    const X = w / 2, O = ow / 2, n = round ? 10 : 1, pts = [];
    for (let i = 0; i <= n; i++) { const a = Math.PI - (Math.PI * i) / n; pts.push(round ? [O * Math.cos(a), spring + O * Math.sin(a)] : [i ? O : -O, spring]); }
    const uv = (p) => [p[0], p[1]], q = (a, b, c, d) => this.quad(mat, [...a, 0], [...b, 0], [...c, 0], [...d, 0], color, 1, [a, b, c, d].map(uv));
    q([-X, 0], [-O, 0], [-O, spring], [-X, spring]); q([O, 0], [X, 0], [X, spring], [O, spring]);
    q([-X, spring], [-O, spring], [-O, h], [-X, h]); q([O, spring], [X, spring], [X, h], [O, h]);
    if (sill) q([-O, 0], [O, 0], [O, sill], [-O, sill]);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1]; q(a, b, [b[0], h], [a[0], h]); this.quad(inner, [a[0], a[1], -depth], [b[0], b[1], -depth], [b[0], b[1], 0], [a[0], a[1], 0], color, [0.3, 0.3, 0.8, 0.8]); }
    this.quad(inner, [-O, sill, 0], [-O, sill, -depth], [-O, spring, -depth], [-O, spring, 0], color, [0.8, 0.3, 0.3, 0.8]);
    this.quad(inner, [O, sill, -depth], [O, sill, 0], [O, spring, 0], [O, spring, -depth], color, [0.3, 0.8, 0.8, 0.3]);
    if (voussoirs && round) for (let i = 0; i < 11; i++) { const a = Math.PI - (Math.PI * (i + 0.5)) / 11, g = 0.36, r = O + g / 2; this.at(0, 0, 0, 0, () => { const da = Math.PI / 22 - 0.012, P = (rr, aa) => [rr * Math.cos(aa), spring + rr * Math.sin(aa)], z = 0.05; const A = P(O, a + da), B = P(O, a - da), C = P(r + g / 2, a - da), D = P(r + g / 2, a + da), t = voussoirs * (0.92 + ((i * 7) % 5) * 0.035); this.quad(mat, [...A, z], [...B, z], [...C, z], [...D, z], t); this.quad(mat, [...D, z], [...C, z], [...C, 0], [...D, 0], t); this.quad(mat, [...B, z], [...B, 0], [...C, 0], [...C, z], t); this.quad(mat, [...A, 0], [...A, z], [...D, z], [...D, 0], t); }); }
  }
  // Faldón de tejas romanas: tégulas planas e ímbrices curvos por hiladas. Del alero (y0,z0) a la cumbrera (y1,z1).
  tiles(x0, x1, y0, z0, y1, z1, rnd, { pitch = 0.46, mat = 'teja' } = {}) {
    const len = Math.hypot(y1 - y0, z1 - z0), rows = Math.max(1, Math.round(len / 0.55)), cols = Math.max(1, Math.round((x1 - x0) / pitch)), dx = (x1 - x0) / cols, sy = (y1 - y0) / rows, sz = (z1 - z0) / rows;
    const flip = sz > 0 ? -1 : 1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = 0.78 + rnd() * 0.4, col = new T.Color(k * (0.97 + rnd() * 0.1), k * (0.92 + rnd() * 0.12), k * 0.95), x = x0 + (c + 0.5) * dx, a = [y0 + sy * r + 0.05, z0 + sz * r], b = [y0 + sy * (r + 1.1), z0 + sz * (r + 1.1)];
      const seg = [[-0.5, 0], [-0.22, 0], [-0.17, 0.09], [0, 0.135], [0.17, 0.09], [0.22, 0], [0.5, 0]];
      for (let s = 0; s < 6; s++) {
        const [u, h] = seg[s], [v, g] = seg[s + 1], A = [x + u * dx * flip, a[0] + h, a[1]], B = [x + v * dx * flip, a[0] + g, a[1]], C = [x + v * dx * flip, b[0] + g * 0.86, b[1]], D = [x + u * dx * flip, b[0] + h * 0.86, b[1]];
        this.quad(mat, A, B, C, D, col, s === 0 || s === 5 ? 0.72 : 1);
        if (r === 0 && s > 0 && s < 5) this.quad(mat, [A[0], a[0] - 0.02, a[1]], [B[0], a[0] - 0.02, a[1]], B, A, col, 0.55);
      }
    }
  }
  // Obras que se tocan (el edificio y la capa que se levanta): se separan juntas antes de hacer las mallas.
  static junta(...obras) { return separa(obras.flatMap((o) => [...o.lots.values()])); }
  meshes(materials, group) {
    separa([...this.lots.values()]); // nada comparte plano con lo de debajo: así no parpadea
    for (const [name, l] of this.lots) {
      const g = new T.BufferGeometry(), n = l.p.length / 3;
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(l.p), 3));
      g.setAttribute('normal', new T.BufferAttribute(Int8Array.from(l.n, (v) => Math.round(v * 127)), 3, true));
      // El color se guarda en escala sRGB, como lo espera el material pintado; admite realces hasta 1,25.
      g.setAttribute('aDet', new T.BufferAttribute(Uint8Array.from(l.c, (v, i) => Math.round(Math.min(1, Math.max(0, i % 4 === 3 ? v : v * 0.8)) * 255)), 4, true));
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(l.u), 2));
      g.setIndex(new T.BufferAttribute(n < 65536 ? new Uint16Array(l.i) : new Uint32Array(l.i), 1));
      if (!materials[name]) throw Error('Falta el material ' + name);
      const m = new T.Mesh(g, materials[name]); m.name = name; m.castShadow = !materials[name].userData.noShadow; m.receiveShadow = true;
      group.add(m);
    }
    this.lots.clear();
  }
}
const white = new T.Color(1, 1, 1);
function tint(c) { return c === 1 ? white : typeof c === 'number' ? new T.Color(c, c, c) : c; }

// Caminos para barrer molduras
export function arcPath(r, from, to, n, inward = false) {
  const out = [], s = inward ? -1 : 1;
  for (let i = 0; i <= n; i++) { const a = from + ((to - from) * i) / n; out.push({ x: r * Math.sin(a), z: r * Math.cos(a), nx: Math.sin(a) * s, nz: Math.cos(a) * s, s: a * r }); }
  return inward ? out.reverse() : out;
}
// Polilínea [x,z]… con normal a la derecha del avance hacia +X mirando a +Z; ingletea esquinas.
export function linePath(pts, closed = false) {
  const n = pts.length, seg = [], out = []; let s = 0;
  for (let i = 0; i < n - (closed ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; seg.push({ nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l, l }); }
  for (let i = 0; i < n + (closed ? 1 : 0); i++) {
    const p = pts[i % n], A = closed ? seg[(i - 1 + n) % n] : seg[Math.max(0, i - 1)], B = closed ? seg[i % n] : seg[Math.min(n - 2, i)];
    let nx = A.nx + B.nx, nz = A.nz + B.nz; const q = Math.hypot(nx, nz) || 1; nx /= q; nz /= q;
    out.push({ x: p[0], z: p[1], nx, nz, m: Math.min(2.5, 1 / Math.max(0.4, nx * A.nx + nz * A.nz)), s, hard: true }); s += (seg[i % seg.length] || { l: 0 }).l;
  }
  return out;
}
