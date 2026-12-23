// Dos caras en el mismo plano parpadean: la tarjeta gráfica duda entre una y otra en cada cuadro.
// Aquí se buscan los cuadriláteros que coinciden y se solapan, y el que se colocó después sale milímetro y medio.
export const SALIDA = 0.0016;
const { abs, min, max, floor } = Math;

// Área común de dos cuadriláteros convexos en el plano (recorte de Sutherland-Hodgman)
export function comun(a, b) {
  let p = a, s = 0; for (let i = 0; i < 4; i++) { const q = b[i], r = b[(i + 1) % 4]; s += q[0] * r[1] - r[0] * q[1]; }
  const g = s < 0 ? -1 : 1;
  for (let i = 0; i < 4 && p.length; i++) {
    const [x, y] = b[i], [u, v] = b[(i + 1) % 4], dx = u - x, dy = v - y, o = []; if (dx * dx + dy * dy < 1e-10) continue;
    const l = (q) => g * (dx * (q[1] - y) - dy * (q[0] - x));
    for (let j = 0; j < p.length; j++) { const c = p[j], d = p[(j + 1) % p.length], m = l(c), n = l(d); if (m >= 0) o.push(c); if (m >= 0 !== n >= 0) { const t = m / (m - n); o.push([c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t]); } }
    p = o;
  }
  let t = 0; for (let i = 0; i < p.length; i++) { const c = p[i], d = p[(i + 1) % p.length]; t += c[0] * d[1] - d[0] * c[1]; }
  return abs(t) / 2;
}
// lotes: [{ p, n, c, i }…] con los cuadriláteros como a,b,c · a,c,d. Devuelve cuántos ha movido.
export function separa(lotes, { salida = SALIDA, minimo = 0.004, solape = 0.0015 } = {}) {
  const grupos = new Map(); let orden = 0;
  lotes.forEach((l, k) => {
    const { p, i: idx } = l;
    for (let t = 0; t + 5 < idx.length; ) {
      const a = idx[t], b = idx[t + 1], c = idx[t + 2], d = idx[t + 5]; if (idx[t + 3] !== a || idx[t + 4] !== c) { t += 3; continue; } t += 6; orden++;
      const A = a * 3, B = b * 3, C = c * 3, D = d * 3, ux = p[C] - p[A], uy = p[C + 1] - p[A + 1], uz = p[C + 2] - p[A + 2], vx = p[D] - p[B], vy = p[D + 1] - p[B + 1], vz = p[D + 2] - p[B + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const q = Math.sqrt(nx * nx + ny * ny + nz * nz); if (q < minimo * 2) continue; nx /= q; ny /= q; nz /= q;
      const e = nx * p[A] + ny * p[A + 1] + nz * p[A + 2]; if (abs(nx * p[B] + ny * p[B + 1] + nz * p[B + 2] - e) > 4e-4) continue; // alabeado: no es plano
      const f = (floor((nx + 1.00137) * 700) * 1500 + floor((ny + 1.00137) * 700)) * 1500 + floor((nz + 1.00137) * 700); let g = grupos.get(f); if (!g) grupos.set(f, (g = [])); g.push({ k, a, b, c, d, e, nx, ny, nz, orden, alza: 0 });
    }
  });
  let movidos = 0;
  for (const g of grupos.values()) {
    if (g.length < 2) continue; g.sort((a, b) => a.e - b.e);
    for (let i = 0; i < g.length; ) {
      let j = i + 1; while (j < g.length && g[j].e - g[j - 1].e < 5e-4) j++;
      if (j - i > 1) movidos += plano(g.slice(i, j)); i = j;
    }
  }
  function plano(l) {
    const { nx, ny, nz } = l[0], X = abs(nx), Y = abs(ny), Z = abs(nz), [r, s, k] = X > Y && X > Z ? [1, 2, X] : Y > Z ? [0, 2, Y] : [0, 1, Z]; // se proyecta por el eje dominante
    for (const o of l) { const p = lotes[o.k].p; o.q = [o.a, o.b, o.c, o.d].map((v) => [p[v * 3 + r], p[v * 3 + s]]); o.x0 = min(...o.q.map((v) => v[0])); o.x1 = max(...o.q.map((v) => v[0])); o.y0 = min(...o.q.map((v) => v[1])); o.y1 = max(...o.q.map((v) => v[1])); }
    l.sort((a, b) => a.x0 - b.x0); let vivos = [], m = 0;
    for (const o of l) { vivos = vivos.filter((v) => v.x1 > o.x0 + 1e-3); for (const v of vivos) if (v.y1 > o.y0 + 1e-3 && v.y0 < o.y1 - 1e-3 && comun(o.q, v.q) > solape * k) { const [bajo, sobre] = v.orden < o.orden ? [v, o] : [o, v]; (sobre.debajo ||= []).push(bajo); } vivos.push(o); }
    for (const o of l.sort((a, b) => a.orden - b.orden)) { if (!o.debajo) continue; o.alza = 1 + max(...o.debajo.map((v) => v.alza)); const p = lotes[o.k].p, h = o.alza * salida; m++; for (const v of new Set([o.a, o.b, o.c, o.d])) { p[v * 3] += nx * h; p[v * 3 + 1] += ny * h; p[v * 3 + 2] += nz * h; } }
    return m;
  }
  return movidos;
}
