// Mediana del Paseo de Alfonso XIII.
// En OSM el paseo son dos calzadas de sentido único con el ancho por defecto (10 m) y los ejes a solo 7–8 m,
// así que el asfalto de una pisa el de la otra y no queda sitio para la mediana que se ve en Street View
// (bordillo, arbustos y plátanos de sombra entre las dos calzadas). separateAlfonso(map, marks) estrecha cada
// calzada y aparta sus vértices de la otra hasta dejar SEPARATION metros entre ejes; los nodos compartidos con
// otras vías y con marks.json se mueven igual, como en calle-real-mediana.js. alfonsoMedian() devuelve después
// los tramos de mediana (puntos medios entre calzadas), sin los cruces. Anchos aproximados, no medidos.
import * as THREE from '../vendor/three.module.js';
import { box, frame, lathe, mesher } from './landmarks-kit.js';
import { editorRoadKey } from './map-edits.js';

const NAME = 'Paseo de Alfonso XIII';
const X_RANGE = [-505, 330]; // el tramo de una sola vía por sentido en OSM (al este ya va desdoblado).
const WIDTH = 6.6, SEPARATION = 10, REACH = 13;
const key = (x, z) => `${x},${z}`;

const isCarriageway = (r) => r.n === NAME && r.k === 'primary' && r.o && !r.t && r.w >= 9.5
  && r.p.every(([x]) => x > X_RANGE[0] - 5 && x < X_RANGE[1] + 5);

function nearestOn(roads, x, z, dir) {
  let best = null;
  for (const road of roads) {
    for (let i = 0; i + 1 < road.p.length; i++) {
      const [a, b] = [road.p[i], road.p[i + 1]];
      const dx = b[0] - a[0], dz = b[1] - a[1], len2 = dx * dx + dz * dz;
      if (len2 < 1e-6) continue;
      const len = Math.sqrt(len2);
      if (dir && (dx * dir[0] + dz * dir[1]) / len > -0.5) continue; // solo la calzada contraria
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / len2));
      const q = [a[0] + dx * t, a[1] + dz * t];
      const d = Math.hypot(x - q[0], z - q[1]);
      if (!best || d < best.d) best = { d, q };
    }
  }
  return best;
}

function directionAt(road, i) {
  const a = road.p[Math.max(0, i - 1)], b = road.p[Math.min(road.p.length - 1, i + 1)];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
}

let medianRuns = [];

export function separateAlfonso(map, marks = null) {
  const roads = map.roads.filter(isCarriageway);
  const moved = new Map();
  for (const road of roads) {
    road.p.forEach(([x, z], i) => {
      const other = nearestOn(roads.filter((r) => r !== road), x, z, directionAt(road, i));
      if (!other || other.d > REACH || other.d >= SEPARATION) return;
      const away = [(x - other.q[0]) / other.d, (z - other.q[1]) / other.d];
      const d = (SEPARATION - other.d) / 2;
      moved.set(key(x, z), [Math.round((x + away[0] * d) * 10) / 10, Math.round((z + away[1] * d) * 10) / 10]);
    });
  }
  let count = 0;
  for (const road of map.roads) {
    if (!road.p.some(([x, z]) => moved.has(key(x, z)))) continue;
    editorRoadKey(road);
    road.p = road.p.map(([x, z]) => moved.get(key(x, z)) ?? [x, z]);
    count++;
  }
  for (const road of roads) road.w = WIDTH;
  const shiftFlat = (p) => {
    for (let i = 0; i + 1 < p.length; i += 2) {
      const to = moved.get(key(p[i], p[i + 1]));
      if (to) [p[i], p[i + 1]] = to;
    }
  };
  for (const way of marks?.ways ?? []) shiftFlat(way.p);
  for (const node of marks?.nodes ?? []) shiftFlat(node);
  medianRuns = planMedian(map, roads);
  return { vertices: moved.size, roads: count };
}

// Puntos medios cada 2 m a lo largo de las calzadas que van hacia el este; se corta en los cruces.
function planMedian(map, roads) {
  const cross = map.roads.filter((r) => r.n !== NAME && !['footway', 'path', 'cycleway', 'steps', 'pedestrian'].includes(r.k) && !r.t);
  const nearCross = (x, z) => cross.some((r) => r.p.some((p, i) => {
    const q = r.p[i + 1];
    if (!q) return false;
    const dx = q[0] - p[0], dz = q[1] - p[1], len2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / len2));
    return Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t) < r.w / 2 + 3;
  }));
  const runs = [];
  for (const road of roads) {
    for (let i = 0; i + 1 < road.p.length; i++) {
      const [a, b] = [road.p[i], road.p[i + 1]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      if (u[0] < 0) continue; // cada mediana una sola vez
      let run = [];
      for (let s = 0; s <= len; s += 2) {
        const x = a[0] + u[0] * s, z = a[1] + u[1] * s;
        const other = nearestOn(roads.filter((r) => r !== road), x, z, u);
        const ok = other && other.d > SEPARATION - 1.5 && other.d < SEPARATION + 2.5;
        const mid = ok && [(x + other.q[0]) / 2, (z + other.q[1]) / 2];
        if (ok && !nearCross(...mid)) run.push(mid);
        else { if (run.length > 2) runs.push(run); run = []; }
      }
      if (run.length > 2) runs.push(run);
    }
  }
  return runs;
}

export const alfonsoMedian = () => medianRuns;
const MEDIAN_HALF = (SEPARATION - WIDTH) / 2 - 0.15;

export function onAlfonsoMedian(x, z) {
  return medianRuns.some((run) => run.some(([a, b]) => Math.hypot(x - a, z - b) < MEDIAN_HALF + 0.6));
}

// Plátanos de la mediana, cada 9 m aproximadamente.
export function alfonsoMedianTrees() {
  const out = [];
  for (const run of medianRuns) {
    for (let i = 2; i < run.length - 2; i += 4 + (i % 3 === 0 ? 1 : 0)) out.push({ x: run[i][0], z: run[i][1], kind: 'platano', scale: 1 });
  }
  return out;
}

export function buildAlfonsoMedian(world) {
  const m = mesher();
  for (const run of medianRuns) {
    for (let i = 0; i + 1 < run.length; i++) {
      const [a, b] = [run[i], run[i + 1]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.1) continue;
      const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      const f = frame(a, u, [-u[1], u[0]]);
      const y = world.heightAt(a[0], a[1]);
      const h = MEDIAN_HALF;
      box(m, f, -0.02, len + 0.02, y - 0.3, y + 0.32, -h, -h + 0.22, '#cfc8b8');
      box(m, f, -0.02, len + 0.02, y - 0.3, y + 0.32, h - 0.22, h, '#cfc8b8');
      box(m, f, -0.02, len + 0.02, y - 0.3, y + 0.28, -h + 0.22, h - 0.22, '#6d6247');
      // Seto bajo a trozos, que deja ver los troncos.
      if (i % 2 === 0) box(m, f, 0.1, len - 0.1, y + 0.28, y + 0.85, -h + 0.45, h - 0.45, i % 4 ? '#4e7038' : '#567a3e');
      world.addObstacle(a[0], a[1], h);
    }
    // Remates redondeados en los extremos (cabezas de isleta).
    for (const p of [run[0], run[run.length - 1]]) {
      const y = world.heightAt(p[0], p[1]);
      lathe(m, p[0], p[1], [[MEDIAN_HALF, y - 0.3], [MEDIAN_HALF, y + 0.32], [0, y + 0.32]], 12, '#cfc8b8');
    }
  }
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Mediana del Paseo de Alfonso XIII';
  return mesh;
}
