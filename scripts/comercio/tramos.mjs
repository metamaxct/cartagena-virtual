// 1) node scripts/comercio/tramos.mjs CARPETA/tramos.json  2) python scripts/comercio/alzados.py CARPETA  3) python scripts/comercio/huecos.py CARPETA
// Tramos de fachada a menos de 14 m de una calle comercial, mirando a ella.
import { readFileSync, writeFileSync } from 'node:fs';
import { AXIS_FRONTS } from '../../src/axis-streets-plan.js';
import { AXIS_APPEARANCES } from '../../src/axis-appearances.js';
const m = JSON.parse(readFileSync('data/cartagena.json', 'utf8')), out = [];
const CALLES = ['Calle Mayor', 'Calle del Carmen', 'Calle Puerta de Murcia', 'Calle Honda', 'Calle San Fernando', 'Calle Jabonerías', 'Calle Santa Florentina', 'Calle Campos', 'Calle Medieras', 'Calle Cañón', 'Calle Jara', 'Calle San Miguel', 'Calle del Aire', 'Calle San Francisco'];
const rs = m.roads.filter((r) => CALLES.includes(r.n) && !r.t);
const cerca = (x, z) => { let b = null; for (const r of rs) for (let i = 1; i < r.p.length; i++) { const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; if (!L) continue; const t = ((x - ax) * dx + (z - az) * dz) / L; if (t < 0 || t > 1) continue; const px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z); if (!b || d < b.d) b = { d, px, pz, n: r.n, k: r.k, ux: dx / Math.sqrt(L), uz: dz / Math.sqrt(L) }; } return b; };
const dentro = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
for (const b of m.buildings) for (let i = 0; i < b.p.length; i++) {
  const a = b.p[i], c = b.p[(i + 1) % b.p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 3 || Math.abs(a[0]) > 800 || Math.abs(a[1]) > 700) continue;
  const mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, q = cerca(mx, mz); if (!q || q.d > 11 || q.d < 1.5) continue;
  const ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L; if (Math.abs(ux * q.ux + uz * q.uz) < 0.9) continue;
  let nx = uz, nz = -ux; if (dentro(mx + nx * .3, mz + nz * .3, b.p)) { nx = -nx; nz = -nz; } if (nx * (q.px - mx) + nz * (q.pz - mz) < 0) continue;
  if (m.buildings.some((o) => o !== b && dentro(mx + nx * .5, mz + nz * .5, o.p))) continue;
  // de izquierda a derecha visto desde la calle
  const izq = (a[0] - c[0]) * -nz + (a[1] - c[1]) * nx; const [p, r] = izq > 0 ? [a, c] : [c, a];
  out.push({ id: b.id, calle: q.n, k: q.k, nombre: b.n, a: p, b: r, L: +L.toFixed(2), n: [+nx.toFixed(4), +nz.toFixed(4)], hueco: +q.d.toFixed(1) });
}
// Frentes con rótulo real: no reciben género, sería otra tienda bajo su nombre.
const rotulos = [];
for (const [id, plan] of Object.entries(AXIS_FRONTS)) { const b = m.buildings.find((q) => q.id === id); if (b) for (const [i, ...partes] of plan.edges) for (const [de, a, ref] of partes) if (AXIS_APPEARANCES[ref]?.[5]?.sign) { const p = b.p[i], q = b.p[(i + 1) % b.p.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), en = (s) => [p[0] + ((q[0] - p[0]) * s) / L, p[1] + ((q[1] - p[1]) * s) / L]; rotulos.push([en(de), en(a ?? L)]); } }
console.log('con rótulo', JSON.stringify(rotulos)); for (const o of out) o.rotulos = rotulos.filter(([p]) => Math.hypot(p[0] - o.a[0], p[1] - o.a[1]) < 200);
writeFileSync(process.argv[2], JSON.stringify(out)); const c = {}; for (const o of out) c[o.calle] = (c[o.calle] ?? 0) + 1; console.log(out.length, c, out.reduce((s, o) => s + o.L, 0));
