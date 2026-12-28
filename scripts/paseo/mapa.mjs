// Prepara data/paseo.json: el trozo de mapa del paseo del misterio y el camino andando entre paradas. Uso: node scripts/paseo/mapa.mjs
// Todo sale de data/cartagena.json (OpenStreetMap, ODbL): no se baja nada.
import { readFileSync, writeFileSync } from 'node:fs';
import { airArchive } from '../../src/air-archive.js';
import { paradas } from '../../src/paseo-datos.js';
const R = new URL('../../', import.meta.url), m = JSON.parse(readFileSync(new URL('data/cartagena.json', R), 'utf8')), P = paradas(airArchive);
const NO = new Set(['motorway', 'motorway_link', 'trunk', 'trunk_link', 'cycleway', 'track']), vedada = (r) => NO.has(r.k) || ['no', 'private'].includes(r.footAccess) || (['no', 'private'].includes(r.access) && !r.footAccess);
const G = new Map(), k = (p) => `${p[0]},${p[1]}`, une = (a, b, d) => (G.get(a) ?? G.set(a, []).get(a)).push([b, d]);
for (const r of m.roads) if (!vedada(r)) for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], d = Math.hypot(a[0] - b[0], a[1] - b[1]) * (['primary', 'secondary'].includes(r.k) ? 1.25 : 1); une(k(a), k(b), d); une(k(b), k(a), d); }
// la red más grande: las demás son trozos sueltos
let red = []; const vistos = new Set(); for (const s of G.keys()) { if (vistos.has(s)) continue; const c = [s]; vistos.add(s); for (const q of c) for (const [n] of G.get(q)) if (!vistos.has(n)) { vistos.add(n); c.push(n); } if (c.length > red.length) red = c; }
const punto = (s) => s.split(',').map(Number), cerca = ({ x, z }) => red.reduce((a, q) => { const [u, v] = punto(q), d = Math.hypot(u - x, v - z); return d < a[1] ? [q, d] : a; }, ['', 1e9]);
function caminos(s) { // Dijkstra con montículo
  const D = new Map([[s, 0]]), de = new Map(), H = [[0, s]];
  while (H.length) { const [d, u] = H[0], z = H.pop(); if (H.length) { H[0] = z; for (let i = 0; ;) { let j = 2 * i + 1; if (j >= H.length) break; if (j + 1 < H.length && H[j + 1][0] < H[j][0]) j++; if (H[j][0] >= H[i][0]) break; [H[i], H[j]] = [H[j], H[i]]; i = j; } }
    if (d > D.get(u)) continue; for (const [v, w] of G.get(u)) { const n = d + w; if (n < (D.get(v) ?? 1e9)) { D.set(v, n); de.set(v, u); H.push([n, v]); for (let i = H.length - 1; i && H[(i - 1) >> 1][0] > H[i][0];) { const j = (i - 1) >> 1; [H[i], H[j]] = [H[j], H[i]]; i = j; } } } }
  return { D, de };
}
const nodos = P.map((p) => cerca(p)), C = nodos.map(([s]) => caminos(s)), dist = (i, j) => C[i].D.get(nodos[j][0]) ?? 1e9;
nodos.forEach(([, d], i) => { if (d > 30) throw Error(`${P[i].id} queda a ${d} m de la calle`); });
// ¿es el orden más corto saliendo de la primera?
let mejor = [1e9]; (function prueba(o, d) { if (d >= mejor[0]) return; if (o.length === P.length) { mejor = [d, o]; return; } for (let j = 1; j < P.length; j++) if (!o.includes(j)) prueba([...o, j], d + dist(o.at(-1), j)); })([0], 0);
const orden = mejor[1].map((i) => P[i].id); if (orden.join() !== P.map((p) => p.id).join()) console.log('ORDEN más corto:', orden, Math.round(mejor[0]));
const largo = (l) => l.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - l[i][0], b[1] - l[i][1]), 0), tramos = [];
for (let i = 1; i < P.length; i++) { const l = [nodos[i][0]]; while (l[0] !== nodos[i - 1][0]) l.unshift(C[i - 1].de.get(l[0])); tramos.push(l.map(punto)); }
const X = P.map((p) => p.x), Z = P.map((p) => p.z), caja = [Math.min(...X) - 420, Math.min(...Z) - 420, Math.max(...X) + 420, Math.max(...Z) + 760].map(Math.round);
const dentro = (l) => l.some(([x, z]) => x > caja[0] && x < caja[2] && z > caja[1] && z < caja[3]), traza = (l, cierra) => { let s = '', a = null; for (const p of l) { const q = p.map(Math.round); if (a && q[0] === a[0] && q[1] === a[1]) continue; s += a ? `l${q[0] - a[0]} ${q[1] - a[1]}` : `M${q[0]} ${q[1]}`; a = q; } return s + (cierra ? 'z' : ''); }, junta = (L, c) => L.filter((o) => dentro(o.p)).map((o) => traza(o.p, c)).join('');
// el mar: los trozos de costa, unidos por los extremos, y cerrado por el sur
const trozos = m.lines.filter((l) => l.k === 'coastline').map((l) => l.p), junto = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 3; let costa = [];
while (trozos.length) { const c = [...trozos.shift()]; for (let i; (i = trozos.findIndex((q) => junto(q[0], c.at(-1)) || junto(q.at(-1), c[0]))) >= 0;) { const [q] = trozos.splice(i, 1); if (junto(q[0], c.at(-1))) c.push(...q.slice(1)); else c.unshift(...q.slice(0, -1)); } if (c.length > costa.length) costa = c; }
const mar = traza([...costa, [costa.at(-1)[0], 2300], [costa[0][0], 2300]], true);
const anchas = new Set(['primary', 'secondary', 'tertiary']), S = { caja, metros: tramos.map((l) => Math.round(largo(l))), ruta: tramos.map((l) => traza(l)), mar, agua: junta(m.areas.filter((a) => a.k === 'water'), true), verde: junta(m.areas.filter((a) => a.k === 'park'), true), casas: junta(m.buildings, true), anchas: junta(m.roads.filter((r) => anchas.has(r.k))), calles: junta(m.roads.filter((r) => !anchas.has(r.k) && !['steps', 'footway', 'path', 'cycleway', 'track', 'motorway', 'trunk'].includes(r.k))), sendas: junta(m.roads.filter((r) => ['steps', 'footway', 'path'].includes(r.k))) };
writeFileSync(new URL('data/paseo.json', R), JSON.stringify(S) + '\n'); console.log(S.metros, S.metros.reduce((a, b) => a + b), Object.fromEntries(Object.entries(S).map(([q, v]) => [q, JSON.stringify(v).length])));
