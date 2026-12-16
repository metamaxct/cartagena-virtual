// Trenes que circulan por las vías de data/vias.json, de ida y vuelta entre la estación y el final del
// terreno dibujado, con una parada en cada extremo:
// - un tren regional eléctrico de tres coches hacia Murcia (ancho ibérico);
// - un mercancías con locomotora y vagones portacontenedores hacia Escombreras (ancho ibérico);
// - un automotor diésel de dos coches de la antigua FEVE hacia Los Nietos (ancho métrico).
// Las rutas encadenan vías de OpenStreetMap por sus extremos; en túneles y puentes la altura va en línea
// recta entre las bocas, así que dentro del túnel el tren queda bajo el monte. Libreas genéricas.
import * as THREE from '../vendor/three.module.js';
import { box, frame, mesher } from './landmarks-kit.js';
import { hasGround } from './vias.js';

const STEP = 3;
export const ROUTES = [
  { id: 'regional', ways: ['w249819687', 'w249822481', 'w44453722', 'w250461563', 'w261838523', 'w261838520', 'w249819692', 'w40007788'], speed: 24, dwell: 45, phase: 0 },
  { id: 'mercancias', ways: ['w249819687', 'w249822481', 'w44453722', 'w39469268', 'w1324390997', 'w259365107', 'w259365105'], speed: 14, dwell: 70, phase: 0.55 },
  { id: 'feve', ways: ['w1368348825', 'w57816814', 'w1002387563', 'w1002387562', 'w259734740', 'w269964555', 'w269964563', 'w249819685', 'w261840284', 'w274444863', 'w249732259'], speed: 16, dwell: 40, phase: 0.3 },
];

// Encadena las vías en orden, dándoles la vuelta cuando hace falta para que cada una empiece donde
// acaba la anterior. Devuelve puntos [x, z, tramoEspecial] (túnel o puente).
export function chainRoute(lines, ways) {
  const byId = new Map(lines.map((l) => [l.id, l]));
  const out = [];
  let end = null;
  for (const [k, id] of ways.entries()) {
    const line = byId.get(id);
    if (!line) continue;
    let p = line.p;
    if (end) {
      const dHead = Math.hypot(p[0][0] - end[0], p[0][1] - end[1]);
      const dTail = Math.hypot(p.at(-1)[0] - end[0], p.at(-1)[1] - end[1]);
      if (dTail < dHead) p = [...p].reverse();
    } else if (ways.length > 1) {
      const next = byId.get(ways[1]);
      const touches = (q) => next && [next.p[0], next.p.at(-1)].some((r) => Math.hypot(r[0] - q[0], r[1] - q[1]) < 3);
      if (touches(p[0])) p = [...p].reverse();
    }
    const special = Boolean(line.tunnel || line.bridge);
    for (const [i, q] of p.entries()) if (!(k && i === 0)) out.push([q[0], q[1], special]);
    end = p.at(-1);
  }
  return out;
}

// Remuestrea cada STEP m con altura; corta donde se acaba el suelo dibujado.
export function routePath(world, points) {
  const path = [];
  for (let i = 0; i < points.length; i++) {
    const [ax, az, sa] = points[i];
    if (!hasGround(world, ax, az)) break;
    const b = points[i + 1];
    if (!b) { path.push({ x: ax, z: az, special: sa }); break; }
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - ax, b[1] - az) / STEP));
    for (let k = 0; k < n; k++) path.push({ x: ax + ((b[0] - ax) * k) / n, z: az + ((b[1] - az) * k) / n, special: sa && b[2] });
  }
  // Alturas: el suelo, salvo en túneles y puentes, donde se interpola entre los extremos del tramo.
  const raw = path.map((q) => world.heightAt(q.x, q.z));
  // Misma rasante suave que dibuja vias.js (media de ±15 m, sin hundirse más de 15 cm).
  for (const [i, q] of path.entries()) {
    let s = 0, c = 0;
    for (let k = Math.max(0, i - 5); k <= Math.min(path.length - 1, i + 5); k++) if (!path[k].special) { s += raw[k]; c++; }
    q.y = Math.max(c ? s / c : raw[i], raw[i] - 0.15) + 0.36;
  }
  for (let i = 0; i < path.length; ) {
    if (!path[i].special) { i++; continue; }
    let j = i;
    while (j < path.length && path[j].special) j++;
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, j)];
    for (let k = i; k < j; k++) path[k].y = a.y + ((b.y - a.y) * (k - i + 1)) / (j - i + 1);
    i = j;
  }
  let d = 0;
  for (const [i, q] of path.entries()) { if (i) d += Math.hypot(q.x - path[i - 1].x, q.z - path[i - 1].z); q.d = d; }
  return path;
}

function sample(path, d) {
  d = Math.max(0, Math.min(path.at(-1).d, d));
  let lo = 0, hi = path.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (path[mid].d <= d) lo = mid; else hi = mid; }
  const a = path[lo], b = path[hi];
  const u = b.d > a.d ? (d - a.d) / (b.d - a.d) : 0;
  return new THREE.Vector3(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u);
}

// Coches a lo largo de +z, con el suelo del bastidor en y = 0 (sobre el carril).
const AXIS = frame([0, 0], [0, 1], [1, 0]);
function car(len, half, { body, band, roof, windows, cab = 0, cabRear = 0, height = 3.6 }) {
  const m = mesher(1);
  const f = AXIS;
  box(m, f, -len / 2, len / 2, 0.9, height, -half, half, body);
  box(m, f, -len / 2 + 0.2, len / 2 - 0.2, height, height + 0.25, -half + 0.2, half - 0.2, roof);
  box(m, f, -len / 2, len / 2, 1.3, 1.65, -half - 0.02, half + 0.02, band);
  for (let s = -len / 2 + 2.2; s < len / 2 - 2; s += 2.4) box(m, f, s, s + 1.7, 2.0, 2.95, -half - 0.03, half + 0.03, windows);
  for (const [end, dir] of [[cab, 1], [cabRear, -1]]) {
    if (!end) continue;
    const s = (dir * len) / 2;
    box(m, f, s - (dir > 0 ? 0.05 : 0), s + (dir > 0 ? 0 : 0.05), 2.1, 3.0, -half + 0.3, half - 0.3, windows);
  }
  for (const s of [-len / 2 + 2.6, len / 2 - 2.6]) box(m, f, s - 1.3, s + 1.3, 0.1, 0.9, -half + 0.35, half - 0.35, '#2b2b2b');
  return m.geometry();
}
function flatWagon(len, half, load) {
  const m = mesher(1);
  box(m, AXIS, -len / 2, len / 2, 0.9, 1.3, -half, half, '#4a4440');
  for (const s of [-len / 2 + 2, len / 2 - 2]) box(m, AXIS, s - 1, s + 1, 0.1, 0.9, -half + 0.35, half - 0.35, '#2b2b2b');
  if (load) box(m, AXIS, -len / 2 + 0.4, len / 2 - 0.4, 1.3, 3.9, -1.22, 1.22, load);
  return m.geometry();
}

function consist(id) {
  if (id === 'regional') {
    const look = { body: '#eceeee', band: '#b8202a', roof: '#9a9fa3', windows: '#26323b' };
    return [car(25, 1.45, { ...look, cab: 1 }), car(25, 1.45, look), car(25, 1.45, { ...look, cabRear: 1 })].map((g) => ({ g, len: 25 }));
  }
  if (id === 'feve') {
    const look = { body: '#ece6d4', band: '#1f4f8f', roof: '#8d9296', windows: '#26323b', height: 3.4 };
    return [car(19, 1.3, { ...look, cab: 1 }), car(19, 1.3, { ...look, cabRear: 1 })].map((g) => ({ g, len: 19 }));
  }
  const loco = { g: car(19, 1.45, { body: '#7c8a94', band: '#e0b31d', roof: '#5b646b', windows: '#26323b', cab: 1, cabRear: 1, height: 3.9 }), len: 19 };
  const loads = ['#b03a2e', '#2f5f8f', null, '#3f7a3c', '#c9c4ba', '#b03a2e', '#e08a1e'];
  return [loco, ...loads.map((c) => ({ g: flatWagon(18, 1.4, c), len: 18 }))];
}

// Estado del tren en el instante t (s): distancia del frente y sentido. Va y vuelve con parada en cada punta.
export function trainPosition(length, route, t) {
  const run = length / route.speed;
  const cycle = 2 * (run + route.dwell);
  let u = (((t / cycle + route.phase) % 1) + 1) % 1 * cycle;
  if (u < route.dwell) return { d: 0, dir: 1 };
  u -= route.dwell;
  if (u < run) return { d: u * route.speed, dir: 1 };
  u -= run;
  if (u < route.dwell) return { d: length, dir: -1 };
  u -= route.dwell;
  return { d: length - u * route.speed, dir: -1 };
}

export function buildTrains(world, vias) {
  const group = new THREE.Group();
  group.name = 'Trenes';
  const lines = vias?.lines ?? [];
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  const trains = [];
  for (const route of ROUTES) {
    const path = routePath(world, chainRoute(lines, route.ways));
    if (path.length < 20) continue;
    const cars = consist(route.id).map(({ g, len }) => {
      const mesh = new THREE.Mesh(g, material);
      mesh.name = `tren ${route.id}`;
      mesh.matrixAutoUpdate = true;
      group.add(mesh);
      return { mesh, len };
    });
    const total = cars.reduce((s, c) => s + c.len + 0.8, 0);
    trains.push({ route, path, cars, total });
  }
  let clock = 0;
  const place = () => {
    for (const { route, path, cars, total } of trains) {
      // El frente recorre de total a la longitud de la ruta para que el último coche no se salga.
      const span = Math.max(1, path.at(-1).d - total);
      const { d, dir } = trainPosition(span, route, clock);
      let front = dir > 0 ? d + total : d;
      for (const c of cars) {
        const a = dir > 0 ? front : front + c.len;
        const b = dir > 0 ? front - c.len : front;
        const pa = sample(path, a), pb = sample(path, b);
        c.mesh.position.copy(pa).add(pb).multiplyScalar(0.5);
        c.mesh.lookAt(dir > 0 ? pa : pb);
        front += dir > 0 ? -(c.len + 0.8) : c.len + 0.8;
      }
    }
  };
  place();
  group.userData = {
    trains: trains.map((t) => ({ id: t.route.id, length: Math.round(t.path.at(-1).d), cars: t.cars.length })),
    update(dt) { clock += dt; place(); },
  };
  return group;
}
