// Mediana del Paseo de Alfonso XIII.
// En OSM el paseo son dos calzadas de sentido único con el ancho por defecto (10 m) y los ejes a solo 7–8 m,
// así que el asfalto de una pisa el de la otra y no queda sitio para la mediana que se ve en Street View:
// un bordillo estrecho de hormigón con el borde pintado de verde, farolas altas de doble brazo y semáforos en
// los cruces; sin árboles ni césped (los plátanos van en las aceras). separateAlfonso(map, marks) estrecha cada
// calzada y aparta sus vértices de la otra hasta dejar SEPARATION metros entre ejes; los nodos compartidos con
// otras vías y con marks.json se mueven igual, como en calle-real-mediana.js. alfonsoMedian() devuelve después
// los tramos de mediana (puntos medios entre calzadas), sin los cruces. Anchos aproximados, no medidos.
import * as THREE from '../vendor/three.module.js';
import { box, frame, lathe, mesher } from './landmarks-kit.js';
import { editorRoadKey } from './map-edits.js';

const NAME = 'Paseo de Alfonso XIII';
const X_RANGE = [-505, 330]; // el tramo de una sola vía por sentido en OSM (al este ya va desdoblado).
const WIDTH = 6.6, SEPARATION = 8.4, REACH = 13;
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
      if (!best || d < best.d) best = { d, q, road };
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
      if (!other || other.d < .01 || other.d > REACH) return;
      const separation=SEPARATION+(road.lanes===3?1.25:0)+(other.road.lanes===3?1.25:0);
      if(other.d>=separation)return;
      const away = [(x - other.q[0]) / other.d, (z - other.q[1]) / other.d];
      const d = (separation - other.d) / 2;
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
  // El acceso desde Plaza de España tiene tres carriles señalizados.
  for (const road of roads) road.w = road.lanes===3 ? 9.1 : WIDTH;
  const shiftFlat = (p) => {
    for (let i = 0; i + 1 < p.length; i += 2) {
      const to = moved.get(key(p[i], p[i + 1]));
      if (to) [p[i], p[i + 1]] = to;
    }
  };
  for (const way of marks?.ways ?? []) shiftFlat(way.p);
  for (const crossing of marks?.crossings ?? []) shiftFlat(crossing.p);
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
        const gap=other && other.d-(road.w+other.road.w)/2;
        const ok = other && gap >= 1.5 && gap < 4.3;
        const t=ok && (road.w+gap)/(2*other.d);
        const mid = ok && [x+(other.q[0]-x)*t,z+(other.q[1]-z)*t];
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

// Farola alta de doble brazo (una luminaria hacia cada calzada).
function farola(m, f, s, y) {
  box(m, f, s - 0.1, s + 0.1, y, y + 9, -0.1, 0.1, '#6f757a');
  for (const side of [-1, 1]) {
    box(m, f, s - 0.05, s + 0.05, y + 8.6, y + 8.7, side > 0 ? 0 : -1.8, side > 0 ? 1.8 : 0, '#6f757a');
    box(m, f, s - 0.22, s + 0.22, y + 8.45, y + 8.62, side * 1.9 - 0.4, side * 1.9 + 0.4, '#3e4246');
  }
}

// Semáforo en la cabeza de la isleta: báculo corto con un cabezal hacia cada sentido.
function semaforo(m, f, s, y) {
  box(m, f, s - 0.06, s + 0.06, y, y + 3.2, -0.06, 0.06, '#2b2e31');
  for (const side of [-1, 1]) {
    box(m, f, s - 0.18, s + 0.18, y + 2.1, y + 3.1, side * 0.08, side * 0.32, '#202224');
    ['#c0392b', '#d9a521', '#2f9e55'].forEach((col, k) => box(m, f, s - 0.1, s + 0.1, y + 2.9 - k * 0.3 - 0.1, y + 2.9 - k * 0.3 + 0.1, side * 0.32, side * 0.34, col));
  }
}

export function buildAlfonsoMedian(world) {
  const m = mesher();
  for (const run of medianRuns) {
    let dist = 0;
    for (let i = 0; i + 1 < run.length; i++) {
      const [a, b] = [run[i], run[i + 1]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.1) continue;
      const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      const f = frame(a, u, [-u[1], u[0]]);
      const y = world.heightAt(a[0], a[1]);
      const gap=world.clearance?.distance(a[0],a[1])??Infinity;
      const h=Math.min(MEDIAN_HALF,gap-.04);
      if(h<.27){dist+=len;continue;}
      box(m, f, -0.02, len + 0.02, y - 0.3, y + 0.2, -h, h, '#bdb8ae');
      box(m, f, -0.02, len + 0.02, y + 0.2, y + 0.205, -h, -h + 0.25, '#4f9a5c');
      box(m, f, -0.02, len + 0.02, y + 0.2, y + 0.205, h - 0.25, h, '#4f9a5c');
      world.addObstacle(a[0], a[1], h);
      // Farolas cada unos 30 m, lejos de las cabezas.
      if (i > 2 && i < run.length - 4 && Math.floor((dist + len) / 30) > Math.floor(dist / 30)) {
        farola(m, f, 0, y + 0.2);
        world.addObstacle(a[0], a[1], 0.4);
      }
      dist += len;
    }
    // Cabezas redondeadas y, en las isletas de más de 8 m, semáforos.
    const ends = [[run[0], run[1]], [run[run.length - 1], run[run.length - 2]]];
    const total = (run.length - 1) * 2;
    for (const [p, q] of ends) {
      const y = world.heightAt(p[0], p[1]);
      lathe(m, p[0], p[1], [[MEDIAN_HALF, y - 0.3], [MEDIAN_HALF, y + 0.2], [0, y + 0.2]], 12, '#bdb8ae');
      if (total < 8) continue;
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const u = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
      semaforo(m, frame(p, u, [-u[1], u[0]]), 0.6, y + 0.2);
    }
  }
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Mediana del Paseo de Alfonso XIII';
  return mesh;
}

// OSM solo trae los plátanos de una acera; en Street View hay en las dos. Se planta la otra en espejo, a la misma
// distancia de la mediana que los de OSM y cada 9 m, sin pisar edificios, calzadas ni árboles que ya estén.
export function alfonsoSidewalkTrees(world) {
  const trees = world.data.extras?.trees ?? [];
  const out = [];
  for (const run of medianRuns) {
    const a = run[0], b = run[run.length - 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 8) continue;
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [-u[1], u[0]];
    const sides = [1, -1].map((sg) => trees.map(([x, z]) => {
      const rx = x - a[0], rz = z - a[1];
      return { along: rx * u[0] + rz * u[1], t: (rx * n[0] + rz * n[1]) * sg };
    }).filter(({ along, t }) => along > -2 && along < len + 2 && t > 6 && t < 14));
    const [plus, minus] = sides;
    const [have, sg] = plus.length >= minus.length ? [plus, -1] : [minus, 1];
    if (!have.length || Math.min(plus.length, minus.length) > 0) continue;
    const d = have.reduce((s, p) => s + p.t, 0) / have.length;
    for (let s = 3; s < len - 1; s += 9) {
      const x = a[0] + u[0] * s + n[0] * d * sg, z = a[1] + u[1] * s + n[1] * d * sg;
      if (world.buildingAt(x, z) || world.onRoad?.(x, z)) continue;
      if (trees.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 4)) continue;
      out.push({ x, z, kind: 'platano', scale: 0.95 + 0.1 * ((s * 7) % 3) / 2 });
    }
  }
  return out;
}
