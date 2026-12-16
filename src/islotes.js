// Islas e islotes del litoral (Escombreras, las Palomas, la Torrosa, Gate y los escollos sin nombre): con la
// rejilla de 10 m el relieve los dejaba como lomas lisas que bajaban al agua. Se les pone un acantilado de roca
// siguiendo el contorno de OSM (data/costa-ampliada.json, islands), bolos al pie, y matorral bajo encima.
// Los islotes que la rejilla no llega a levantar se construyen enteros como un peñasco.
import * as THREE from '../vendor/three.module.js';
import { mesher, quad, shade, noise } from './landmarks-kit.js';

const ROCK = '#8b7d69';
const DARK = '#6d6252';
const SCRUB = '#5d6b3f';

function area(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }
  return s / 2;
}
function inside(p, x, z) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, zi] = p[i], [xj, zj] = p[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

// Bolo: octaedro irregular, medio hundido.
function boulder(m, x, y, z, r, seed) {
  const j = (k) => 0.75 + 0.5 * noise(seed * 1.7 + k * 3.1, seed * 0.3 - k);
  const top = [x, y + r * j(0) * 0.8, z], bot = [x, y - r * 0.6, z];
  const ring = [0, 1, 2, 3, 4].map((k) => {
    const a = (k / 5) * Math.PI * 2 + seed;
    return [x + Math.cos(a) * r * j(k + 1), y + r * 0.1 * (j(k + 6) - 1), z + Math.sin(a) * r * j(k + 1)];
  });
  for (let k = 0; k < 5; k++) {
    const a = ring[k], b = ring[(k + 1) % 5];
    const c = shade(ROCK, 0.8 + 0.3 * noise(seed + k, seed - k));
    quad(m, top, a, b, top, c);
    quad(m, a, bot, bot, b, shade(c, 0.8));
  }
}

export function buildIslotes(world, islands = []) {
  const group = new THREE.Group();
  group.name = 'Islas e islotes';
  const m = mesher(1);
  let rocks = 0;
  for (const island of islands) {
    const p = area(island.p) < 0 ? [...island.p].reverse() : island.p; // antihorario
    const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length;
    const size = Math.max(...p.map(([x, z]) => Math.hypot(x - cx, z - cz)));
    // Altura del borde superior del acantilado: el terreno algo hacia dentro, nunca por debajo de 2 m.
    const ground = (x, z) => world.heightAt(x, z);
    const peak = Math.max(2.5, ...p.map(([x, z]) => ground(x + (cx - x) * 0.5, z + (cz - z) * 0.5)));
    const small = size < 30 || peak < 3;
    const crest = p.map(([x, z], i) => {
      const k = Math.min(0.35, 4 / Math.max(1, Math.hypot(x - cx, z - cz)));
      const ix = x + (cx - x) * k, iz = z + (cz - z) * k;
      const h = small ? Math.min(size * 0.45, 2.5 + 3 * noise(x * 0.2, z * 0.2)) : Math.max(2, ground(ix, iz));
      return [ix, h, iz, x, z, i];
    });
    for (let i = 0; i < p.length; i++) {
      const a = crest[i], b = crest[(i + 1) % p.length];
      // Pared de roca del borde al agua, con un escalón a media altura.
      const midA = [a[3] + (a[0] - a[3]) * 0.4, a[1] * 0.45, a[4] + (a[2] - a[4]) * 0.4];
      const midB = [b[3] + (b[0] - b[3]) * 0.4, b[1] * 0.45, b[4] + (b[2] - b[4]) * 0.4];
      const c = shade(ROCK, 0.82 + 0.26 * noise(a[3] * 0.1, a[4] * 0.1));
      quad(m, [a[0], a[1], a[2]], [b[0], b[1], b[2]], midB, midA, c);
      quad(m, midA, midB, [b[3] - (cx - b[3]) * 0.04, -2.5, b[4] - (cz - b[4]) * 0.04], [a[3] - (cx - a[3]) * 0.04, -2.5, a[4] - (cz - a[4]) * 0.04], shade(DARK, 0.9 + 0.2 * noise(a[4], a[3])));
      // Bolos al pie.
      const len = Math.hypot(b[3] - a[3], b[4] - a[4]);
      for (let s = 0; s < len; s += 5) {
        const t = s / len, seed = a[3] * 0.37 + a[4] * 0.11 + s;
        if (noise(seed, seed * 0.5) < 0.35) continue;
        const ox = -(b[4] - a[4]) / len, oz = (b[3] - a[3]) / len; // hacia fuera (contorno antihorario)
        const d = 1.5 + 3 * noise(seed * 2, s);
        boulder(m, a[3] + (b[3] - a[3]) * t - ox * d, 0.2, a[4] + (b[4] - a[4]) * t - oz * d, 0.8 + 1.6 * noise(seed, s * 0.7), seed);
        rocks++;
      }
    }
    if (small) {
      // Peñasco: la cima cierra el contorno interior en abanico hacia un punto alto.
      const top = [cx, Math.min(size * 0.6, 3 + 4 * noise(cx * 0.1, cz * 0.1)), cz];
      for (let i = 0; i < p.length; i++) {
        const a = crest[i], b = crest[(i + 1) % p.length];
        quad(m, [a[0], a[1], a[2]], [b[0], b[1], b[2]], top, top, shade(ROCK, 0.9 + 0.2 * noise(a[0], b[2])));
      }
      world.addObstacle(cx, cz, size * 0.7);
    } else {
      // Matorral bajo y algunos peñascos sueltos por encima.
      for (let x = cx - size; x < cx + size; x += 9) for (let z = cz - size; z < cz + size; z += 9) {
        const jx = x + 6 * (noise(x, z) - 0.5), jz = z + 6 * (noise(z, x) - 0.5);
        if (!inside(p, jx, jz)) continue;
        const y = ground(jx, jz);
        if (y < 2) continue;
        if (noise(jx * 0.3, jz * 0.3) > 0.72) { boulder(m, jx, y, jz, 0.8 + noise(jz, jx), jx + jz); rocks++; continue; }
        const r = 0.7 + 0.9 * noise(jx * 0.7, jz * 0.7);
        const col = shade(SCRUB, 0.85 + 0.3 * noise(jx, jz));
        const tip = [jx, y + r * 1.1, jz];
        for (let k = 0; k < 4; k++) {
          const a0 = (k / 4) * Math.PI * 2, a1 = ((k + 1) / 4) * Math.PI * 2;
          quad(m, [jx + Math.cos(a0) * r, y - 0.1, jz + Math.sin(a0) * r], [jx + Math.cos(a1) * r, y - 0.1, jz + Math.sin(a1) * r], tip, tip, col);
        }
      }
    }
  }
  group.userData = { islands: islands.length, rocks };
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'roca de islas e islotes';
  group.add(mesh);
  return group;
}
