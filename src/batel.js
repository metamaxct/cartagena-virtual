// Parterre de la Cuesta del Batel: el césped entre la muralla de Carlos III y la calzada, con la senda
// ciclista que lo cruza (la vía ciclista de OpenStreetMap) y la hilera de pinos junto a la calzada.
// Contorno sacado de la muralla (w49261214) y del borde de la calzada; vista en Google Maps, solo mirada.
import * as THREE from '../vendor/three.module.js';
import { lathe, mesher, quad, shade, noise } from './landmarks-kit.js';
import { pointInRing } from './world.js';

export const PARTERRE = [
  [618, -206], [626, -120], [634, -24], [656, -20], [668, 20],
  [713, 20], [717, 8], [719, -4], [720, -10], [714, -100], [709, -162], [706, -189], [701, -209],
];
const CELL = 2.5;
const GRASS = '#6f9a4a';
const PATH = '#cfc4ad';

// Trozo de la vía ciclista que va por el parterre.
function pathInside(world) {
  const bike = world.data.roads.filter((r) => r.k === 'cycleway' && r.p.some(([x, z]) => pointInRing(x, z, PARTERRE)));
  return bike.map((r) => r.p);
}

export function buildBatel(world) {
  const group = new THREE.Group();
  group.name = 'Parterre de la Cuesta del Batel';
  const m = mesher(1);
  const xs = PARTERRE.map((p) => p[0]), zs = PARTERRE.map((p) => p[1]);
  const lift = 0.07;
  const y = (x, z) => world.heightAt(x, z) + lift;
  let cells = 0;
  for (let x = Math.min(...xs); x < Math.max(...xs); x += CELL) {
    for (let z = Math.min(...zs); z < Math.max(...zs); z += CELL) {
      const cx = x + CELL / 2, cz = z + CELL / 2;
      if (!pointInRing(cx, cz, PARTERRE) || world.onRoad(cx, cz) || world.buildingAt(cx, cz)) continue;
      const col = shade(GRASS, 0.9 + 0.18 * noise(cx * 0.2, cz * 0.2));
      quad(m, [x, y(x, z), z], [x, y(x, z + CELL), z + CELL], [x + CELL, y(x + CELL, z + CELL), z + CELL], [x + CELL, y(x + CELL, z), z], col);
      cells++;
    }
  }
  // Senda: banda clara de 2,6 m sobre el césped, siguiendo la vía ciclista.
  for (const line of pathInside(world)) {
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1], [bx, bz] = line[i];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.1) continue;
      const n = Math.ceil(len / 3);
      const ox = (-(bz - az) / len) * 1.3, oz = ((bx - ax) / len) * 1.3;
      for (let k = 0; k < n; k++) {
        const p = [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n];
        const q = [ax + ((bx - ax) * (k + 1)) / n, az + ((bz - az) * (k + 1)) / n];
        const h = (x, z) => y(x, z) + 0.04;
        quad(m, [p[0] - ox, h(p[0] - ox, p[1] - oz), p[1] - oz], [p[0] + ox, h(p[0] + ox, p[1] + oz), p[1] + oz],
          [q[0] + ox, h(q[0] + ox, q[1] + oz), q[1] + oz], [q[0] - ox, h(q[0] - ox, q[1] - oz), q[1] - oz], PATH);
      }
    }
  }
  // Pinos piñoneros junto a la calzada, cada 9 m a lo largo del borde este.
  const edge = PARTERRE.slice(5);
  let trees = 0;
  for (let i = 1; i < edge.length; i++) {
    const [ax, az] = edge[i - 1], [bx, bz] = edge[i];
    const len = Math.hypot(bx - ax, bz - az);
    for (let s = 4; s < len; s += 9) {
      const x = ax + ((bx - ax) * s) / len - 4, z = az + ((bz - az) * s) / len;
      if (!pointInRing(x, z, PARTERRE) || world.onRoad(x, z)) continue;
      const g = world.heightAt(x, z);
      const tall = 7 + noise(x, z) * 3;
      lathe(m, x, z, [[0.28, g], [0.2, g + tall]], 6, '#6b4f3a');
      lathe(m, x, z, [[0.3, g + tall - 1.2], [3.4, g + tall - 0.3], [3.6, g + tall + 0.6], [2.2, g + tall + 1.6], [0, g + tall + 2]], 9, '#3e6a35');
      world.addObstacle(x, z, 0.5);
      trees++;
    }
  }
  group.userData = { cells, trees };
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'césped, senda y pinos';
  group.add(mesh);
  return group;
}
