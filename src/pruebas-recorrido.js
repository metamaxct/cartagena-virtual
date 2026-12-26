// Recorridos, puertas y rivales de las pruebas, sin nada de dibujo: aquí se decide si se ha pasado por una puerta.
import {seaCourse} from './salvamento.js';
import * as THREE from '../vendor/three.module.js';
import { SEA_LIMIT } from './world.js';
import { airBlocked, surface } from './drone.js';
import { findRoute, pointAt } from './navigation.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// Une las rutas entre puntos de paso en una sola, con el formato de navigation.js.
export function joinRoute(graph, via, length = Infinity) {
  const points = [], roads = [], directions = [], speeds = [];
  let heading;
  for (let i = 1; i < via.length; i++) {
    const from = graph.nearest(...via[i - 1], { tunnel: false }), to = graph.nearest(...via[i], { tunnel: false });
    const leg = findRoute(graph, from, to, { heading });
    if (!leg) return null;
    points.push(...(points.length ? leg.points.slice(1) : leg.points));
    roads.push(...leg.roads);
    directions.push(...leg.directions);
    speeds.push(...leg.speeds);
    const [a, b] = leg.points.slice(-2);
    heading = Math.atan2(b[0] - a[0], b[1] - a[1]);
  }
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const distance = Math.min(length, cum.at(-1));
  return { points, roads, directions, speeds, cum, distance };
}

// Punto de la ruta con las esquinas redondeadas y apartado `side` metros a la derecha del eje.
export function smoothPoint(route, s, side = 0) {
  const a = pointAt(route, s - 4), b = pointAt(route, s + 4), m = pointAt(route, s);
  const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
  const tx = len > 0.5 ? dx / len : m.tx, tz = len > 0.5 ? dz / len : m.tz;
  const x = (a.x + b.x + 2 * m.x) / 4, z = (a.z + b.z + 2 * m.z) / 4;
  return { x: x - tz * side, z: z + tx * side, heading: Math.atan2(tx, tz), seg: m.seg };
}

// Velocidad que admite cada tramo según lo cerrada que sea la curva, frenando a tiempo.
export function speedProfile(route, { top, lateral = 7, brake = 6, floor = 5 }) {
  const step = 4, n = Math.ceil(route.distance / step) + 1;
  const limit = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const turn = Math.abs(angle(smoothPoint(route, i * step + 7).heading - smoothPoint(route, i * step - 7).heading));
    limit[i] = clamp(Math.sqrt((lateral * 14) / Math.max(turn, 1e-3)), floor, top);
  }
  for (let i = n - 2; i >= 0; i--) limit[i] = Math.min(limit[i], Math.sqrt(limit[i + 1] ** 2 + 2 * brake * step));
  return (s) => limit[clamp(Math.round(s / step), 0, n - 1)];
}

// Metros recorridos y separación a la derecha del eje, buscando sólo cerca de donde ya iba (la ruta puede cruzarse).
export function progress(route, x, z, s) {
  const { points, cum } = route;
  let best = { s, side: 0, d: Infinity };
  for (let i = 0; i < points.length - 1 && cum[i] < s + 70; i++) {
    if (cum[i + 1] < s - 25) continue;
    const [a, b] = [points[i], points[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
    const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (len * len), 0, 1);
    const px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best.d) best = { d, s: cum[i] + t * len, side: ((x - px) * -dz + (z - pz) * dx) / len };
  }
  return best;
}

// Volante para seguir la ruta: apunta a un punto por delante.
export function steerAlong(route, car, s, side = 0, ahead = 6 + Math.abs(car.speed) * 0.55) {
  const to = smoothPoint(route, s + ahead, side);
  return clamp(angle(Math.atan2(to.x - car.x, to.z - car.z) - car.heading) * 2.6, -1, 1);
}

const laneSide = (route, seg) => {
  const road = route.roads[seg];
  return !road ? 0 : clamp((road.oneway ? 0 : road.w / 4), 0, 2.4);
};

// Recorrido listo: puertas en orden { x, z, y, dir, half }, salida y, si va por calles, la ruta.
export function buildCourse(world, graph, trial) {
  if(trial.kind==='mar')return seaCourse(trial);
  const gates = [];
  let start, route = null;
  if (trial.kind === 'boyas') {
    const curve = new THREE.CatmullRomCurve3(trial.line.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
    const length = curve.getLength(), at = new THREE.Vector3(), t = new THREE.Vector3();
    for (let s = trial.cada, k = 0; s <= length; s += trial.cada, k++) {
      curve.getPointAt(s / length, at);
      curve.getTangentAt(s / length, t);
      const side = trial.vaiven * (k % 2 ? 1 : -1);
      gates.push({ x: at.x - t.z * side, z: at.z + t.x * side, dir: Math.atan2(t.x, t.z), half: trial.ancho });
    }
    curve.getPointAt(0, at);
    start = { x: at.x, z: at.z, heading: Math.atan2(gates[0].x - at.x, gates[0].z - at.z) };
  } else if (trial.kind === 'aros') {
    const floor = ([x, z]) => Math.max(surface(world, x, z, 400), SEA_LIMIT);
    trial.rings.forEach((ring, i) => {
      const a = trial.rings[Math.max(0, i - 1)], b = trial.rings[Math.min(trial.rings.length - 1, i + 1)];
      gates.push({ x: ring[0], z: ring[1], y: floor(ring) + ring[2], dir: Math.atan2(b[0] - a[0], b[1] - a[1]), half: trial.radio });
    });
    const [first] = gates, back = 45;
    start = { x: first.x - Math.sin(first.dir) * back, z: first.z - Math.cos(first.dir) * back, heading: first.dir };
    start.y = Math.max(first.y, floor([start.x, start.z]) + 4);
  } else {
    route = joinRoute(graph, trial.via, trial.largo);
    if (!route) return null;
    const gap = trial.cada ?? 130;
    const count = Math.max(1, Math.round((route.distance - 40) / gap));
    for (let i = 1; i <= count; i++) {
      const s = i === count ? route.distance - 6 : 34 + ((route.distance - 40) * i) / count;
      const p = smoothPoint(route, s), road = route.roads[p.seg];
      gates.push({ x: p.x, z: p.z, y: world.heightAt(p.x, p.z), dir: p.heading, half: (road?.w ?? 8) / 2 + 1, s });
    }
    const p = smoothPoint(route, 8, laneSide(route, 0));
    start = { x: p.x, z: p.z, heading: p.heading, s: 8 };
  }
  return { trial, gates, start, route };
}

// Qué pasa con la puerta al ir de `from` a `to` ({x, z, y?}): 'dentro', 'fuera' (la ha rebasado por un lado) o null.
export function crossGate(kind, gate, from, to) {
  if (kind === 'balizas') return Math.hypot(to.x - gate.x, to.z - gate.z) < 9 ? 'dentro' : null;
  const s = Math.sin(gate.dir), c = Math.cos(gate.dir);
  const before = (from.x - gate.x) * s + (from.z - gate.z) * c, after = (to.x - gate.x) * s + (to.z - gate.z) * c;
  if (!(before < 0 && after >= 0)) return null;
  const t = before / (before - after);
  const side = (from.x + (to.x - from.x) * t - gate.x) * c - (from.z + (to.z - from.z) * t - gate.z) * s;
  if (kind === 'aros') {
    const off = Math.hypot(side, from.y + (to.y - from.y) * t - gate.y);
    return off <= gate.half ? 'dentro' : off < 60 ? 'fuera' : null;
  }
  // En la calle hay que pasar por todas; se deja margen para la acera y la otra calzada.
  if (kind === 'carretera' || kind === 'pedales') return Math.abs(side) <= gate.half + 7 ? 'dentro' : null;
  return Math.abs(side) <= gate.half ? 'dentro' : Math.abs(side) < 90 ? 'fuera' : null;
}

// Control rebasado sin cruzarlo (por la otra calzada, por fuera de la rotonda): cuenta como fallado, no deja la prueba colgada.
export const skippedGate = (route, gate, s) => s >= Math.min(gate.s + 25, route.distance - 0.5);

// Rivales que siguen la ruta. Ni atropellan ni atraviesan: si tienen al jugador delante, se abren o frenan.
export function createRivals(world, course, count, { top, accel, half, pace }) {
  const { route } = course;
  const profile = speedProfile(route, { top, lateral: half[0] > 0.6 ? 7.5 : 5 });
  const list = Array.from({ length: count }, (_, i) => ({
    id: i, s: 8 + (i + 1) * (half[1] * 2 + 1.6), v: 0, side: 0, lane: 0, skill: pace[i], finished: 0,
    active: true, transit: true, hw: half[0], hl: half[1], x: 0, z: 0, y: 0, fx: 0, fz: 1, heading: 0, pitch: 0, moved: 0,
  }));
  function pose(r) {
    const p = smoothPoint(route, r.s, r.side);
    Object.assign(r, { x: p.x, z: p.z, fx: Math.sin(p.heading), fz: Math.cos(p.heading), heading: p.heading, seg: p.seg });
    r.y = world.heightAt(r.x, r.z);
    const ahead = world.heightAt(r.x + r.fx * half[1], r.z + r.fz * half[1]), back = world.heightAt(r.x - r.fx * half[1], r.z - r.fz * half[1]);
    r.pitch = Math.atan2(ahead - back, half[1] * 2);
  }
  const lane = (r, seg) => {
    const road = route.roads[seg], room = Math.max(0, (road?.w ?? 6) / 2 - half[0] - 0.5);
    // Alternan los lados del carril para no ir en fila.
    return clamp(laneSide(route, seg) + (r.id % 2 ? 1 : -1) * Math.min(1.7, room), -room, room);
  };
  for (const r of list) { r.side = r.lane = lane(r, 0); pose(r); }
  return {
    list,
    // me: { x, z, s, side } del jugador; go: falso durante la cuenta atrás.
    update(dt, me, go) {
      for (const r of list) {
        if (!go || r.finished) continue;
        // Goma: quien va muy por delante afloja y quien se descuelga aprieta, sin regalar la carrera.
        const gap = r.s - me.s;
        const elastic = 1 - clamp(gap / 1400, -0.09, 0.09);
        let want = profile(r.s + r.v * 0.25) * r.skill * elastic;
        let side = lane(r, r.seg);
        for (const o of [me, ...list]) {
          if (o === r || o.s === undefined || o.finished) continue;
          const lead = o.s - r.s, reach = half[1] * 2 + 1.2;
          if (lead < 0 || lead > reach + 6 + r.v * 0.7 || Math.abs(o.side - r.side) > half[0] * 2 + 0.5) continue;
          const room = Math.max(0, (route.roads[r.seg]?.w ?? 6) / 2 - half[0] - 0.4);
          const way = o.side > 0 ? -1 : 1;
          side = clamp(o.side + way * (half[0] * 2 + 0.7), -room, room);
          if (lead < reach + r.v * 0.25) want = Math.min(want, Math.max(0, (o.v ?? 0) - (lead < reach ? 1.5 : 0)));
        }
        r.v += clamp(want - r.v, -9 * dt, accel * dt);
        r.side += clamp(side - r.side, -1.9 * dt, 1.9 * dt) * Math.min(1, r.v / 4);
        const step = Math.max(0, r.v) * dt;
        r.s = Math.min(route.distance, r.s + step);
        r.moved = step;
        pose(r);
        // Al llegar se retira: parado en la meta la taponaría.
        if (r.s >= route.distance) { r.finished = 1; r.active = false; }
      }
    },
  };
}

// Pedaleo a dos botones: la cadencia manda y las fuerzas se gastan al esprintar.
export function createPedals() {
  const state = { cadence: 0, stamina: 1, spent: false, last: 0, idle: 9, strokes: 0 };
  return {
    state,
    // side: -1 o 1. Repetir el mismo pedal no empuja.
    press(side) {
      if (side === state.last) return false;
      state.cadence += (Math.min(6.5, 1 / Math.max(0.12, state.idle)) - state.cadence) * (state.strokes < 2 ? 0.7 : 0.35);
      state.last = side;
      state.idle = 0;
      state.strokes++;
      return true;
    },
    // Devuelve la velocidad a la que tira, en m/s.
    update(dt) {
      state.idle += dt;
      if (state.idle > 0.3 && state.idle > 1.35 / Math.max(0.5, state.cadence)) state.cadence *= Math.exp(-2.8 * dt);
      const over = state.cadence - 3.4;
      state.stamina = clamp(state.stamina - (over > 0 ? 0.062 * over : 0.034 * over) * dt, 0, 1);
      if (state.stamina === 0) state.spent = true;
      else if (state.stamina > 0.3) state.spent = false;
      return Math.min(12, state.cadence * 2.45) * (state.spent ? 0.55 : 1);
    },
  };
}

// Comprobación de los aros para las pruebas automáticas.
export const ringClear = (world, gate) => [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].every(([a, b]) => {
  const x = gate.x + Math.cos(gate.dir) * a * gate.half, z = gate.z - Math.sin(gate.dir) * a * gate.half;
  return !airBlocked(world, x, z, gate.y + b * gate.half);
});
