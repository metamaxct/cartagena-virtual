// Las vías de tren fuera de la playa de la estación, por su trazado de OpenStreetMap (data/vias.json):
// la de ancho ibérico hacia Murcia y Escombreras y la de ancho métrico hacia Los Nietos (la antigua FEVE),
// hasta donde acaba el terreno dibujado. El terreno se explana a una rasante suave (carveRailways) y el balasto la sigue; en los puentes,
// tablero con pretiles; en los túneles no se dibujan; en los pasos a nivel quedan enrasados con la calzada.
// No son calles: no entran en data.roads, así que el tráfico no las usa.
import * as THREE from '../vendor/three.module.js';
import { box, frame, mesher, quad, shade, noise } from './landmarks-kit.js';
import { STATION_AXIS, STATION_ORIGIN } from './station-plan.js';

const STEP = 3;
const BALLAST = '#6f6a63';
const SLEEPER = '#6c5d52';
const RAIL = '#8a847a';
const DECK = '#a8a397';

// La playa de vías de la estación ya la dibuja rail-station.js.
export function inStationYard(x, z) {
  const dx = x - STATION_ORIGIN[0], dz = z - STATION_ORIGIN[1];
  const s = dx * STATION_AXIS[0] + dz * STATION_AXIS[1];
  const t = dx * -STATION_AXIS[1] + dz * STATION_AXIS[0];
  return s > -6 && s < 392 && t > -14 && t < 58;
}

// Hay suelo dibujado: dentro de los recuadros del mapa y con dato de altura en la rejilla lejana.
export function hasGround(world, x, z) {
  const { data } = world;
  const limits = data.limits ?? [[data.bounds.minX, data.bounds.maxX, data.bounds.minZ, data.bounds.maxZ]];
  if (!limits.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d)) return false;
  const far = data.far, fine = far?.fine;
  if (!far || (x >= fine[0] && x <= fine[1] && z >= fine[2] && z <= fine[3])) return true;
  const ix = Math.floor((x - far.x0) / far.step), iz = Math.floor((z - far.z0) / far.step);
  if (ix < 0 || iz < 0 || ix >= far.nx - 1 || iz >= far.nz - 1) return false;
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (!far.h[(iz + b) * far.nx + ix + a]) return false;
  return world.heightAt(x, z) > -1;
}

// Remuestrea la polilínea cada STEP metros.
function resample(p) {
  const out = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1], [bx, bz] = p[i];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / STEP));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  return out;
}

// Tramos seguidos que se dibujan (fuera de la estación y con suelo).
export function railRuns(world, line) {
  const pts = resample(line.p);
  const runs = [];
  let run = [];
  for (const q of pts) {
    if (inStationYard(q[0], q[1]) || !hasGround(world, q[0], q[1])) {
      if (run.length > 1) runs.push(run);
      run = [];
    } else run.push(q);
  }
  if (run.length > 1) runs.push(run);
  return runs;
}

function drawRun(m, world, run, { gauge, bridge }, near) {
  const half = gauge > 1200 ? 0.834 : 0.53;
  const bed = half + 0.95;
  const ground = run.map(([x, z]) => world.heightAt(x, z));
  // Puente: tablero recto entre los estribos, por encima de lo que cruza.
  const ys = bridge
    ? run.map((_, i) => ground[0] + ((ground.at(-1) - ground[0]) * i) / (run.length - 1))
    : run.map(([x, z], i) => {
      if (world.onRoad(x, z)) return ground[i] - 0.12;
      // Rasante continua: media de ±15 m, sin hundirse más de 15 cm en el suelo.
      let s = 0, c = 0;
      for (let k = Math.max(0, i - 5); k <= Math.min(run.length - 1, i + 5); k++) { s += ground[k]; c++; }
      return Math.max(s / c, ground[i] - 0.15);
    });
  for (let i = 1; i < run.length; i++) {
    const [ax, az] = run[i - 1], [bx, bz] = run[i];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.01) continue;
    const u = [(bx - ax) / len, (bz - az) / len];
    const f = frame([ax, az], u, [-u[1], u[0]]);
    const ya = ys[i - 1], yb = ys[i];
    const at = (s, t, lift) => f.at(s, ya + ((yb - ya) * s) / len + lift, t);
    const level = !bridge && (world.onRoad(ax, az) || world.onRoad(bx, bz));
    if (!level) {
      // Balasto con taludes.
      const col = shade(BALLAST, 0.88 + 0.24 * noise(ax * 0.3, az * 0.3));
      quad(m, at(0, -bed, 0.18), at(len, -bed, 0.18), at(len, bed, 0.18), at(0, bed, 0.18), col);
      quad(m, at(0, -bed - 1.4, -0.9), at(len, -bed - 1.4, -0.9), at(len, -bed, 0.18), at(0, -bed, 0.18), col);
      quad(m, at(0, bed, 0.18), at(len, bed, 0.18), at(len, bed + 1.4, -0.9), at(0, bed + 1.4, -0.9), col);
      if (near) for (let s = 0.3; s < len; s += 0.75) quad(m, at(s - 0.11, -half - 0.4, 0.24), at(s + 0.11, -half - 0.4, 0.24), at(s + 0.11, half + 0.4, 0.24), at(s - 0.11, half + 0.4, 0.24), SLEEPER);
    }
    const top = level ? 0.135 : 0.36, foot = level ? 0.0 : 0.22;
    for (const t of [-half, half]) {
      quad(m, at(0, t - 0.04, top), at(len, t - 0.04, top), at(len, t + 0.04, top), at(0, t + 0.04, top), RAIL);
      quad(m, at(0, t - 0.04, foot), at(len, t - 0.04, foot), at(len, t - 0.04, top), at(0, t - 0.04, top), '#544b44');
      quad(m, at(0, t + 0.04, top), at(len, t + 0.04, top), at(len, t + 0.04, foot), at(0, t + 0.04, foot), '#544b44');
    }
    if (bridge) {
      box(m, f, 0, len, Math.min(ya, yb) - 1.1, Math.min(ya, yb) + 0.18, -bed - 0.4, bed + 0.4, DECK);
      for (const t of [-bed - 0.4, bed + 0.2]) box(m, f, 0, len, Math.min(ya, yb) + 0.18, Math.min(ya, yb) + 1.25, t, t + 0.2, '#b9b4a8');
    }
  }
}

// ---------- explanación de la vía ----------
// La vía no copia cada bache del terreno: lleva una rasante suave (media móvil de ±RASANTE m) y el terreno se
// excava o se rellena a esa cota en una plataforma de PLATFORM m a cada lado, con taludes 3:2 hasta el terreno
// natural (trincheras y terraplenes). No se toca en túneles, puentes ni en la playa de vías de la estación, ni
// donde el terreno es mar. Se hace sobre las rejillas de alturas antes de crear el mundo.
const RASANTE = 70;
const PLATFORM = 3.2;
const SLOPE = 1.5;
const REACH = 30;

function gridSampler(grid) {
  return (x, z) => {
    const gx = Math.max(0, Math.min(grid.nx - 1.001, (x - grid.x0) / grid.step));
    const gz = Math.max(0, Math.min(grid.nz - 1.001, (z - grid.z0) / grid.step));
    const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
    const h = grid.h, w = grid.nx;
    const a = h[iz * w + ix], b = h[iz * w + ix + 1], c = h[(iz + 1) * w + ix], d = h[(iz + 1) * w + ix + 1];
    return (fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz)) / 10;
  };
}

// Perfil suavizado de una línea: puntos cada STEP m con la cota de la rasante.
export function railProfile(heightAt, line) {
  const pts = resample(line.p);
  const ground = pts.map(([x, z]) => heightAt(x, z));
  const n = Math.round(RASANTE / STEP);
  const smooth = ground.map((_, i) => {
    let s = 0, c = 0;
    for (let k = Math.max(0, i - n); k <= Math.min(ground.length - 1, i + n); k++) { s += ground[k]; c++; }
    return s / c;
  });
  return pts.map(([x, z], i) => ({ x, z, y: smooth[i], ground: ground[i] }));
}

export function carveRailways(map, vias) {
  const grids = [map.terrain, map.far].filter(Boolean);
  const fine = map.far?.fine;
  const inFine = (x, z) => fine && x >= fine[0] && x <= fine[1] && z >= fine[2] && z <= fine[3];
  const heightAt = (() => {
    const [f, c] = [gridSampler(map.far ?? map.terrain), gridSampler(map.terrain)];
    return (x, z) => (inFine(x, z) || !map.far ? c(x, z) : f(x, z));
  })();
  const limits = map.limits ?? [];
  const playable = (x, z) => !limits.length || limits.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
  // Tramos con su cota, en cubos de 20 m.
  const BUCKET = 20;
  const buckets = new Map();
  let carved = 0;
  for (const line of vias?.lines ?? []) {
    if (line.tunnel || line.bridge) continue;
    const prof = railProfile(heightAt, line);
    for (let i = 1; i < prof.length; i++) {
      const a = prof[i - 1], b = prof[i];
      if (inStationYard(a.x, a.z) || inStationYard(b.x, b.z) || !playable(a.x, a.z)) continue;
      if (a.ground < 0.5 || b.ground < 0.5) continue;
      const seg = { a, b };
      const keys = new Set();
      for (const p of [a, b]) {
        for (let i2 = -2; i2 <= 2; i2++) for (let j2 = -2; j2 <= 2; j2++) keys.add(Math.floor(p.x / BUCKET + i2) + ',' + Math.floor(p.z / BUCKET + j2));
      }
      for (const key of keys) { if (!buckets.has(key)) buckets.set(key, []); buckets.get(key).push(seg); }
    }
  }
  const nearest = (x, z) => {
    let best = null;
    for (const { a, b } of buckets.get(Math.floor(x / BUCKET) + ',' + Math.floor(z / BUCKET)) ?? []) {
      const dx = b.x - a.x, dz = b.z - a.z;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
      if (!best || d < best.d) best = { d, y: a.y + (b.y - a.y) * t };
    }
    return best;
  };
  for (const grid of grids) {
    const isFar = grid === map.far;
    const changes = [];
    for (const key of buckets.keys()) {
      const [bx, bz] = key.split(',').map(Number);
      const i0 = Math.max(0, Math.floor((bx * BUCKET - grid.x0) / grid.step)), i1 = Math.min(grid.nx - 1, Math.ceil(((bx + 1) * BUCKET - grid.x0) / grid.step));
      const j0 = Math.max(0, Math.floor((bz * BUCKET - grid.z0) / grid.step)), j1 = Math.min(grid.nz - 1, Math.ceil(((bz + 1) * BUCKET - grid.z0) / grid.step));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = grid.x0 + i * grid.step, z = grid.z0 + j * grid.step;
        if (isFar ? inFine(x, z) : !inFine(x, z) && map.far) continue;
        const k = j * grid.nx + i;
        const orig = grid.h[k] / 10;
        if (!grid.h[k] || orig < 0.5) continue;
        const near = nearest(x, z);
        if (!near || near.d > REACH) continue;
        const dev = Math.max(0, near.d - PLATFORM) / SLOPE;
        const y = Math.max(0.6, Math.min(near.y + dev, Math.max(near.y - dev, orig)));
        if (Math.abs(y - orig) > 0.05) changes.push([k, Math.round(y * 10)]);
      }
    }
    for (const [k, v] of changes) { if (grid.h[k] !== v) { grid.h[k] = v; carved++; } }
  }
  return carved;
}

export function buildRailways(world, vias) {
  const group = new THREE.Group();
  group.name = 'Vías de tren';
  const lines = vias?.lines ?? [];
  const m = mesher(2);
  let drawn = 0;
  for (const line of lines) {
    if (line.tunnel) continue;
    for (const run of railRuns(world, line)) {
      const near = run.some(([x, z]) => Math.hypot(x - 300, z + 300) < 2200);
      drawRun(m, world, run, line, near);
      drawn += run.length - 1;
    }
  }
  group.userData.segments = drawn;
  if (drawn) {
    const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    mesh.name = 'Vías de Adif (ancho ibérico y métrico)';
    group.add(mesh);
  }
  return group;
}
