// Roca excavada a partir de un campo de distancias (negativo en la piedra): superficie por redes, un vértice por celda.
// Los suelos salen planos porque el campo lo es. La usan las minas y el refugio.
import * as T from '../../vendor/three.module.js';
const { max, hypot } = Math;
export function redes(lim, [ox, oy, oz], [nx, ny, nz], paso) {
  const F = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[I(i, j, k)] = lim(ox + i * paso, oy + j * paso, oz + k * paso);
  const id = new Int32Array(F.length).fill(-1), P = [], tri = [], ar = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float64Array(8);
  for (let k = 0; k + 1 < nz; k++) for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    let s = 0; for (let q = 0; q < 8; q++) { v[q] = F[I(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (v[q] < 0) s++; } if (!s || s === 8) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of ar) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    id[I(i, j, k)] = P.length / 3; P.push(ox + (i + x / n) * paso, oy + (j + y / n) * paso, oz + (k + z / n) * paso);
  }
  const cara = (a, b, c, d, g) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; g ? tri.push(a, b, c, a, c, d) : tri.push(a, c, b, a, d, c); };
  for (let k = 1; k + 1 < nz; k++) for (let j = 1; j + 1 < ny; j++) for (let i = 1; i + 1 < nx; i++) {
    const o = F[I(i, j, k)] < 0; if (o !== F[I(i + 1, j, k)] < 0) cara(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], o); if (o !== F[I(i, j + 1, k)] < 0) cara(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], o); if (o !== F[I(i, j, k + 1)] < 0) cara(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], o);
  }
  return { P, tri };
}
// Malla con su normal y la sombra de rincón (cuánto aire hay delante de la pared). pinta(x, y, z, nx, ny, nz, ao) devuelve [u, v, gris, ao]
export function mallaRoca({ P, tri }, lim, mat, pinta, e = 0.09) {
  const n = P.length / 3, N = new Int8Array(n * 3), D = new Uint8Array(n * 4), U = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], q = (a, b, c) => lim(x + a, y + b, z + c); let nx = q(e, 0, 0) - q(-e, 0, 0), ny = q(0, e, 0) - q(0, -e, 0), nz = q(0, 0, e) - q(0, 0, -e); const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let ao = 1; for (const [d, w] of [[0.35, 0.3], [0.9, 0.3], [2, 0.25]]) ao -= w * max(0, 1 - max(0, lim(x + nx * d, y + ny * d, z + nz * d)) / d); ao = max(0.3, ao);
    const [u, v, g, a] = pinta(x, y, z, nx, ny, nz, ao); N[i * 3] = nx * 127; N[i * 3 + 1] = ny * 127; N[i * 3 + 2] = nz * 127; D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = g * 255; D[i * 4 + 3] = a * 255; U[i * 2] = u; U[i * 2 + 1] = v;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('aDet', new T.BufferAttribute(D, 4, true)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(n < 65536 ? new T.BufferAttribute(new Uint16Array(tri), 1) : new T.BufferAttribute(new Uint32Array(tri), 1));
  const r = new T.Mesh(g, mat); r.castShadow = r.receiveShadow = true; return r;
}
