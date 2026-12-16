// La Algameca Chica: el poblado de casetas en la desembocadura de la rambla de Benipila. OSM lo dibuja como
// manzanas enteras de 10 m de alto; aquí cada manzana se llena de casetas bajas de una planta, encaladas o
// pintadas de colores, con tejado de chapa, y en el caño quedan barcas amarradas. El reparto de las casetas
// dentro de cada manzana es aproximado; las manzanas siguen siendo las de OSM, también para los choques.
import * as THREE from '../vendor/three.module.js';
import { box, frame, mesher, noise } from './landmarks-kit.js';
import { pointInRing } from './world.js';

export const HUT_BLOCKS = ['w903413610', 'w903413611', 'w903413612', 'w903413614', 'w903413616', 'w903413617',
  'w903413618', 'w903413619', 'w903413620', 'w903413622', 'w903413623'];
const WALLS = ['#f2efe6', '#e9e4d6', '#9cc3d5', '#e8c98a', '#e3a89a', '#b9d1a3', '#f0dc8c', '#d7d2c8', '#7fa8c9', '#f2efe6'];
const ROOFS = ['#9a9c9e', '#a4653d', '#8a8f93', '#b7b2a8'];
// Puntos del caño donde se amarran las barcas (entre las dos orillas de la costa de OSM).
const MOORINGS = [[-1425, 1200, 0.35], [-1404, 1236, 0.4], [-1388, 1268, 0.45], [-1376, 1298, 0.6], [-1352, 1334, 0.7], [-1330, 1362, 0.8]];

export function algamecaBuildings(world) {
  const want = new Set(HUT_BLOCKS);
  return world.data.buildings.flatMap((b, i) => (want.has(b.id) ? [i] : []));
}

export function buildAlgameca(world) {
  const group = new THREE.Group();
  group.name = 'Algameca Chica';
  const m = mesher(1);
  const g = (x, z) => world.heightAt(x, z);
  let huts = 0;
  for (const index of algamecaBuildings(world)) {
    const ring = world.data.buildings[index].p;
    // Rejilla de casetas alineada con el lado más largo de la manzana.
    let best = [ring[0], ring[1]];
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > Math.hypot(best[1][0] - best[0][0], best[1][1] - best[0][1])) best = [a, b];
    }
    const len = Math.hypot(best[1][0] - best[0][0], best[1][1] - best[0][1]);
    const u = [(best[1][0] - best[0][0]) / len, (best[1][1] - best[0][1]) / len];
    const v = [-u[1], u[0]];
    const proj = ring.map((p) => [(p[0] - best[0][0]) * u[0] + (p[1] - best[0][1]) * u[1], (p[0] - best[0][0]) * v[0] + (p[1] - best[0][1]) * v[1]]);
    const [s0, s1] = [Math.min(...proj.map((p) => p[0])), Math.max(...proj.map((p) => p[0]))];
    const [t0, t1] = [Math.min(...proj.map((p) => p[1])), Math.max(...proj.map((p) => p[1]))];
    const PITCH = 5.2;
    for (let s = s0 + 0.4; s + 3 <= s1; s += PITCH) {
      for (let t = t0 + 0.4; t + 3 <= t1; t += PITCH) {
        const n = noise(best[0][0] + s * 1.7, best[0][1] + t * 2.3);
        const w = 3.4 + (n % 0.13) * 10, d = 3.2 + ((n * 7) % 0.15) * 10;
        const corners = [[s, t], [s + w, t], [s + w, t + d], [s, t + d]].map(([a, b]) => [best[0][0] + u[0] * a + v[0] * b, best[0][1] + u[1] * a + v[1] * b]);
        if (!corners.every(([x, z]) => pointInRing(x, z, ring)) || corners.some(([x, z]) => world.onRoad(x, z) || g(x, z) < 0.2)) continue;
        const base = Math.min(...corners.map(([x, z]) => g(x, z))) - 0.3;
        const h = 2.6 + ((n * 13) % 1) * 1.4;
        const f = frame(corners[0], u, v);
        const k = Math.floor(((n * 31) % 1) * WALLS.length);
        box(m, f, 0, w, base, base + h + 0.3, 0, d, WALLS[k]);
        // Tejado de chapa con algo de vuelo y una puerta oscura en el frente.
        box(m, f, -0.25, w + 0.25, base + h + 0.3, base + h + 0.45, -0.25, d + 0.25, ROOFS[Math.floor(((n * 17) % 1) * ROOFS.length)]);
        box(m, f, w * 0.3, w * 0.3 + 0.9, base + 0.3, base + 2.3, -0.04, 0, '#4b3a2c');
        if (h > 3.2) box(m, f, w * 0.65, w * 0.65 + 0.8, base + 1.5, base + 2.3, -0.04, 0, '#3c4a55');
        huts++;
      }
    }
  }
  // Barcas amarradas en el caño: casco blanco con franja de color, solo donde hay agua.
  for (const [x, z, a] of MOORINGS) {
    if (g(x, z) > -1) continue;
    const f = frame([x, z], [Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]);
    box(m, f, -2.4, 2.4, -0.3, 0.45, -0.85, 0.85, '#f4f2ec');
    box(m, f, -2.4, 2.4, 0.45, 0.6, -0.9, 0.9, ['#2f6fa8', '#b8442f', '#3f8a5a'][Math.round((x * 7) % 3 + 3) % 3]);
    box(m, f, -0.6, 0.6, 0.6, 1.3, -0.5, 0.5, '#d8d3c6');
  }
  group.userData.huts = huts;
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })), { name: 'casetas' }));
  return group;
}
