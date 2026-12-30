// Saca de los datos del juego la ciudad que rodea la maqueta de la Velada, girada y centrada en el monumento de Cavite.
// Uso: node scripts/velada-ciudad.mjs  → src/diorama/velada-ciudad.js
import { readFileSync, writeFileSync } from 'node:fs';
const lee = (f) => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url)));
const D = lee('cartagena.json'), H = lee('heights.json').heights, t = D.terrain, OX = -71.2, OZ = 198.6, C = 0.9706, S = 0.2407, r1 = (v) => Math.round(v * 10) / 10;
const aqui = ([x, z]) => { const a = x - OX, b = z - OZ; return [a * C + b * S, -a * S + b * C]; }, alli = (X, Z) => [X * C - Z * S + OX, X * S + Z * C + OZ];
const alt = (X, Z) => { const [x, z] = alli(X, Z), u = (x - t.x0) / t.step, v = (z - t.z0) / t.step, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, h = (a, b) => t.h[b * t.nx + a]; return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g - 20; };
const REJA = { x0: -336, z0: -300, paso: 12, nx: 57, nz: 24 }, h = []; for (let j = 0; j < REJA.nz; j++) for (let i = 0; i < REJA.nx; i++) h.push(Math.round(alt(REJA.x0 + i * REJA.paso, REJA.z0 + j * REJA.paso)));
// Fuera quedan los edificios nuevos del puerto y lo que ya dibuja el tablero. Las piezas que asoman por el borde se recortan.
const corta = (p, dentro, cruce) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], A = dentro(a), Bn = dentro(b); return A && Bn ? [b] : A ? [cruce(a, b)] : Bn ? [cruce(a, b), b] : []; });
const enZ = (k) => (a, b) => [a[0] + ((b[0] - a[0]) * (k - a[1])) / (b[1] - a[1]), k], enX = (k) => (a, b) => [k, a[1] + ((b[1] - a[1]) * (k - a[0])) / (b[0] - a[0])];
const casas = []; D.buildings.forEach((b, i) => {
  let p = b.p.map(aqui); const x = p.reduce((s, v) => s + v[0], 0) / p.length, z = p.reduce((s, v) => s + v[1], 0) / p.length, n = b.n || '';
  if (Math.abs(x) > 326 || z < -296 || z > 0 || (z > -30 && x > -200) || /Cuarentaytr|Autoridad Portuaria/.test(n)) return;
  if (Math.abs(x) < 74) p = corta(p, (q) => q[1] < -80.4, enZ(-80.4)); else p = x < 0 ? corta(p, (q) => q[0] < -74.4, enX(-74.4)) : corta(p, (q) => q[0] > 74.4, enX(74.4));
  p = p.map((q) => q.map(r1)); if (p.length < 3) return; const area = p.reduce((s, a, k) => { const c = p[(k + 1) % p.length]; return s + a[0] * c[1] - c[0] * a[1]; }, 0) / 2; if (Math.abs(area) < 12) return; if (area < 0) p.reverse();
  casas.push([r1(H[i]?.[0] ?? b.h), /Castillo|Macho|Catedral|Puerta/.test(n) ? 1 : 0, ...p.flat()]);
});
writeFileSync(new URL('../src/diorama/velada-ciudad.js', import.meta.url), `// Generado por scripts/velada-ciudad.mjs. Plantas de OpenStreetMap (ODbL), alturas del Catastro y terreno del juego: es la ciudad de hoy, no la de 1972.
// Cada casa: [altura, piedra sin ventanas, x, z, x, z…]. El terreno, en decímetros sobre la plaza.
export const REJA = ${JSON.stringify(REJA)};
export const SUELO = ${JSON.stringify(h)};
export const CASAS = ${JSON.stringify(casas)};
`); console.log(casas.length, 'casas');
