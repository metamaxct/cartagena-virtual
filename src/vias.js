// Las vías de tren fuera de la playa de la estación, por su trazado de OpenStreetMap (data/vias.json):
// la de ancho ibérico hacia Murcia y Escombreras y la de ancho métrico hacia Los Nietos (la antigua FEVE),
// hasta donde acaba el terreno dibujado. Balasto, traviesas y carriles siguen el suelo; en los puentes,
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
    : run.map(([x, z], i) => (world.onRoad(x, z) ? ground[i] - 0.12 : ground[i]));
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
      quad(m, at(0, -bed - 0.7, -0.25), at(len, -bed - 0.7, -0.25), at(len, -bed, 0.18), at(0, -bed, 0.18), col);
      quad(m, at(0, bed, 0.18), at(len, bed, 0.18), at(len, bed + 0.7, -0.25), at(0, bed + 0.7, -0.25), col);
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
