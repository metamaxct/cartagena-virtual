// Rotonda de Cuatro Caminos, en la carretera de Tentegorra. El anillo y sus ramales vienen de OSM; aquí se
// le pone lo que tiene la de verdad (Street View, enero de 2026; solo mirado): isla central ajardinada con
// bordillo claro, pinos y olivos con macizos recortados, isletas separadoras en los ramales de doble
// calzada, pasos de cebra y farolas de un brazo en el borde. Posiciones de árboles y farolas, aproximadas.
import * as THREE from '../vendor/three.module.js';
import { beam, box, frame, lathe, mesher, quad } from './landmarks-kit.js';
import { ROAD_LIFT } from './markings.js';
import { segmentDistance } from './world.js';

const RING = 'Rotonda de Cuatro Caminos';

export function roundaboutShape(world) {
  const ring = world.data.roads.filter((r) => r.n === RING);
  if (!ring.length) return null;
  const pts = ring.flatMap((r) => r.p);
  const centre = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
  const radius = pts.reduce((a, p) => a + Math.hypot(p[0] - centre[0], p[1] - centre[1]), 0) / pts.length;
  const half = ring[0].w / 2;
  // El anillo de OSM no es un círculo perfecto: la isla llega hasta el punto más cercano y el borde hasta el más lejano.
  const d = pts.map((p) => Math.hypot(p[0] - centre[0], p[1] - centre[1]));
  return { ring, centre, radius, inner: Math.min(...d) - half, outer: Math.max(...d) + half };
}

// Ramales: calzadas que tocan el anillo (no las del propio anillo), con el punto de contacto y su rumbo hacia fuera.
function arms(world, shape) {
  const out = [];
  for (const road of world.data.roads) {
    if (road.n === RING || !/^(primary|secondary|tertiary|residential|unclassified)/.test(road.k ?? '')) continue;
    for (const [end, next] of [[0, 1], [road.p.length - 1, road.p.length - 2]]) {
      const p = road.p[end];
      if (Math.abs(Math.hypot(p[0] - shape.centre[0], p[1] - shape.centre[1]) - shape.radius) > 2.5) continue;
      const q = road.p[next];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      out.push({ road, at: p, dir: [(q[0] - p[0]) / len, (q[1] - p[1]) / len], fromRing: end === 0 });
    }
  }
  return out;
}

// Punto de una polilínea a una distancia d desde su extremo de contacto con el anillo.
function along(arm, d) {
  const pts = arm.fromRing ? arm.road.p : [...arm.road.p].reverse();
  let left = d;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= len) return { p: [a[0] + ((b[0] - a[0]) * left) / len, a[1] + ((b[1] - a[1]) * left) / len], u: [(b[0] - a[0]) / len, (b[1] - a[1]) / len] };
    left -= len;
  }
  return null;
}

export function buildCuatroCaminos(world) {
  const group = new THREE.Group();
  group.name = 'Rotonda de Cuatro Caminos';
  const shape = roundaboutShape(world);
  if (!shape) return group;
  const m = mesher(2);
  const [cx, cz] = shape.centre;
  const g = (x, z) => world.heightAt(x, z);
  const island = shape.inner - 0.8;
  // Isla central: bordillo, tierra ajardinada algo abombada.
  const N = 48;
  const P = (r, k, lift) => { const a = (k / N) * Math.PI * 2; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; return [x, g(x, z) + lift, z]; };
  for (let k = 0; k < N; k++) {
    quad(m, P(island, k, ROAD_LIFT - 0.1), P(island, k + 1, ROAD_LIFT - 0.1), P(island, k + 1, ROAD_LIFT + 0.22), P(island, k, ROAD_LIFT + 0.22), '#c9c7c0');
    quad(m, P(island, k, ROAD_LIFT + 0.22), P(island, k + 1, ROAD_LIFT + 0.22), P(island - 0.35, k + 1, ROAD_LIFT + 0.22), P(island - 0.35, k, ROAD_LIFT + 0.22), '#d6d4cd');
    for (const [r0, r1, l0, l1, c] of [[island - 0.35, island * 0.7, 0.15, 0.55, '#7d8a4a'], [island * 0.7, island * 0.35, 0.55, 0.9, '#6f7f42'], [island * 0.35, 0.01, 0.9, 1.05, '#6a7a3e']]) {
      quad(m, P(r0, k, ROAD_LIFT + l0), P(r0, k + 1, ROAD_LIFT + l0), P(r1, k + 1, ROAD_LIFT + l1), P(r1, k, ROAD_LIFT + l1), c);
    }
  }
  world.addObstacle(cx, cz, island);
  // Árboles: un corro de pinos piñoneros y olivos, con macizos recortados entre ellos.
  const trees = [];
  for (let k = 0; k < 9; k++) {
    const a = k * 0.698 + 0.3, r = island * (k % 2 ? 0.62 : 0.4);
    trees.push({ x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, pine: k % 3 !== 1 });
  }
  trees.push({ x: cx, z: cz, pine: true });
  for (const t of trees) {
    const y = g(t.x, t.z) + ROAD_LIFT + 0.8;
    if (t.pine) {
      beam(m, [t.x, y - 0.5, t.z], [t.x + 0.4, y + 6.5, t.z - 0.3], 0.22, '#6b5443');
      lathe(m, t.x + 0.4, t.z - 0.3, [[0.01, y + 5.6], [3.6, y + 6.2], [3.9, y + 7], [2.6, y + 7.9], [0.01, y + 8.3]], 10, '#3f5d33');
    } else {
      beam(m, [t.x, y - 0.5, t.z], [t.x, y + 1.6, t.z], 0.26, '#7a6a58');
      lathe(m, t.x, t.z, [[0.01, y + 1.2], [2, y + 1.6], [2.4, y + 2.6], [1.6, y + 3.6], [0.01, y + 3.9]], 9, '#8c9a6a');
    }
  }
  for (let k = 0; k < 14; k++) {
    const a = k * 0.449, r = island * 0.82;
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    lathe(m, x, z, [[0.01, g(x, z) + ROAD_LIFT + 0.3], [1.3, g(x, z) + ROAD_LIFT + 0.45], [1.2, g(x, z) + ROAD_LIFT + 1.2], [0.01, g(x, z) + ROAD_LIFT + 1.35]], 8, '#4f6b38');
  }
  // Isletas separadoras: entre las dos calzadas de un ramal de doble sentido, donde hay hueco.
  const ramals = arms(world, shape);
  const onAnyRoad = (x, z) => world.onRoad(x, z);
  const CELL = 0.6;
  for (let i = 0; i < ramals.length; i++) {
    for (let j = i + 1; j < ramals.length; j++) {
      const [a, b] = [ramals[i], ramals[j]];
      if (a.fromRing === b.fromRing) continue; // una sale del anillo y la otra entra
      if (a.dir[0] * b.dir[0] + a.dir[1] * b.dir[1] < 0.55) continue;
      if (Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 40) continue;
      for (let d = 0; d < 26; d += CELL) {
        const [pa, pb] = [along(a, d), along(b, d)];
        if (!pa || !pb) break;
        const gap = Math.hypot(pb.p[0] - pa.p[0], pb.p[1] - pa.p[1]);
        const u = [(pb.p[0] - pa.p[0]) / (gap || 1), (pb.p[1] - pa.p[1]) / (gap || 1)];
        for (let s = 0; s < gap; s += CELL) {
          const x = pa.p[0] + u[0] * (s + CELL / 2), z = pa.p[1] + u[1] * (s + CELL / 2);
          if (Math.hypot(x - cx, z - cz) < shape.outer + 0.8) continue;
          const pad = [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]];
          if (pad.some(([dx, dz]) => onAnyRoad(x + dx, z + dz))) continue;
          const y = g(x, z) + ROAD_LIFT + 0.18;
          const h = CELL / 2 + 0.02;
          quad(m, [x - h, y, z - h], [x + h, y, z - h], [x + h, y, z + h], [x - h, y, z + h], '#cfcdc6');
          for (const [dx, dz] of [[h, 0], [-h, 0], [0, h], [0, -h]]) {
            const p0 = dx ? [x + dx, z - h] : [x - h, z + dz], p1 = dx ? [x + dx, z + h] : [x + h, z + dz];
            quad(m, [p0[0], y - 0.4, p0[1]], [p1[0], y - 0.4, p1[1]], [p1[0], y, p1[1]], [p0[0], y, p0[1]], '#bdbab2');
          }
        }
      }
    }
  }
  // Pasos de cebra en cada ramal, unos metros antes del anillo.
  for (const arm of ramals) {
    const hit = along(arm, 9);
    if (!hit) continue;
    const w = arm.road.w;
    const v = [-hit.u[1], hit.u[0]];
    const f = frame(hit.p, v, hit.u);
    for (let s = -w / 2 + 0.3; s + 0.5 <= w / 2 - 0.2; s += 1) {
      const pts = [[s, -1.8], [s + 0.5, -1.8], [s + 0.5, 1.8], [s, 1.8]].map(([a, t]) => { const q = f.at(a, 0, t); return [q[0], g(q[0], q[2]) + ROAD_LIFT + 0.045, q[2]]; });
      quad(m, ...pts, '#f1f0ea');
    }
  }
  // Farolas de un brazo en el borde exterior, salvo donde entra un ramal.
  const lampRing = shape.outer + 2.4;
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + 0.15;
    const x = cx + Math.cos(a) * lampRing, z = cz + Math.sin(a) * lampRing;
    if (world.onRoad(x, z) || ramals.some((arm) => segmentDistance(x, z, arm.at, [arm.at[0] + arm.dir[0] * 20, arm.at[1] + arm.dir[1] * 20]).d < arm.road.w / 2 + 2)) continue;
    const y = g(x, z);
    const tip = [x - Math.cos(a) * 1.8, y + 9.2, z - Math.sin(a) * 1.8];
    beam(m, [x, y - 0.3, z], [x, y + 9.3, z], 0.1, '#8e9194');
    beam(m, [x, y + 9.1, z], tip, 0.05, '#8e9194');
    box(m, frame([tip[0], tip[2]], [Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]), -0.45, 0.2, tip[1] - 0.2, tip[1] + 0.05, -0.2, 0.2, '#e9e6da');
    world.addObstacle(x, z, 0.3);
  }
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), { name: 'cuatro caminos' }));
  return group;
}
