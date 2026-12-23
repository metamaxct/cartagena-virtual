// Manzanas reales alrededor de la plaza de la Merced para el diorama de El Encuentro: contornos de OpenStreetMap y alturas del Catastro
// (las mismas de data/), pasados a los ejes de la maqueta. Lo que cae dentro del tablero se recorta: esa parte ya está modelada.
//   node scripts/build-encuentro-entorno.mjs
import fs from 'node:fs';
import { palacio, contorno } from '../src/diorama/encuentro-datos.js';
const lee = (p) => JSON.parse(fs.readFileSync(new URL('../data/' + p, import.meta.url))), C = lee('cartagena.json'), H = lee('heights.json').heights;
const G = (-17.5 * Math.PI) / 180, D = [-256.1323, 404.7472], aqui = ([x, z]) => [x * Math.cos(G) - z * Math.sin(G) + D[0], x * Math.sin(G) + z * Math.cos(G) + D[1]];
const xs = contorno.map((p) => p[0]), zs = contorno.map((p) => p[1]), [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
const corta = (p, eje, lim, s) => { const o = [], v = (q) => (q[eje] - lim) * s; p.forEach((a, i) => { const b = p[(i + 1) % p.length], u = v(a), w = v(b); if (u >= 0) o.push(a); if (u >= 0 !== w >= 0) { const t = u / (u - w); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return o; };
const area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2, casas = [];
C.buildings.forEach((b, i) => {
  const p = b.p.map(aqui); if (Math.min(...p.map(([x, z]) => Math.hypot(x, z + 10))) > 112 || p.some(([x, z]) => Math.hypot(x - palacio[1][0], z - palacio[1][1]) < 1)) return;
  const h = H[i]?.[0] || b.h, fuera = [corta(p, 0, x1, 1), corta(p, 0, x0, -1), corta(corta(corta(p, 0, x0, 1), 0, x1, -1), 1, z0, -1), corta(corta(corta(p, 0, x0, 1), 0, x1, -1), 1, z1, 1)];
  for (const q of fuera) if (q.length > 2 && area(q) > 6) casas.push([Math.round(h * 10) / 10, q.map((v) => v.map((n) => Math.round(n * 10) / 10))]);
});
fs.writeFileSync(new URL('../src/diorama/encuentro-entorno-datos.js', import.meta.url), `// Generado por scripts/build-encuentro-entorno.mjs a partir de OpenStreetMap (ODbL) y del Catastro. Altura en metros y contorno [x, z].\nexport const manzanas = ${JSON.stringify(casas)};\n`);
console.log(casas.length, 'manzanas');
