// Gasolineras de la ciudad (amenity=fuel de OSM, consulta de diciembre de 2026). La marquesina es el edificio de OSM
// que contiene el nodo de la gasolinera (building=roof o una huella pequeña sin plantas); se dibuja sobre pilares,
// con la franja del color de la marca, isletas con surtidores, solera de hormigón y un tótem de precios. Las
// tiendas pequeñas de al lado se bajan a una planta. Las dos del Carrefour van en centros-comerciales.js.
// Colores de marca aproximados; los rótulos son solo texto. Alturas, número de surtidores y tótem, a ojo.
import * as THREE from '../vendor/three.module.js';
import { box, cap, centroid, edgesOf, frame, inset, mesher, quad } from './landmarks-kit.js';
import { facing, signboard } from './centros-comerciales.js';
import { pavedForecourt } from './street-paving.js';

const STYLE = {
  Repsol: { fascia: '#f6f6f4', stripes: ['#f39200', '#e30613'], pump: '#f39200', text: '#e05a00' },
  Galp: { fascia: '#f26a21', stripes: ['#ffffff'], pump: '#f26a21', text: '#ffffff' },
  Shell: { fascia: '#fdd20a', stripes: ['#dd1d21'], pump: '#dd1d21', text: '#c8191c' },
  BP: { fascia: '#0b8a3a', stripes: ['#a6ce39'], pump: '#0b8a3a', text: '#ffffff' },
  otra: { fascia: '#f2f2f0', stripes: ['#2a5d9f'], pump: '#2a5d9f', text: '#2a5d9f' },
};

// [nodo de OSM, x, z, rótulo, marquesina (vía de OSM o null), tiendas (vías), opciones]
export const STATIONS = [
  ['n287005352', -4462.6, -1259.6, 'BP', 'w1318056153', ['w255831529', 'w255831540']],
  ['n287005422', -650.6, -653.2, 'Repsol', null, [], { inBuilding: 'w1453414718' }],
  ['n287005424', 76.8, -1827.5, 'Repsol', 'w225003251', ['w225003259', 'w225003260'], { solar: true }],
  ['n287005428', 1787.2, -2583.9, 'Repsol', 'w255831544', ['w365587037']],
  ['n287005431', 1136.6, -1122.8, 'Repsol', 'w255958597', []],
  ['n287005434', 1692.6, -2687.9, 'Repsol', 'w255831514', ['w255831525']],
  ['n287005438', 1495.3, -542.5, 'Galp', 'w255831523', []],
  ['n287005453', -1846.4, -1659.5, 'Shell', 'w255831558', ['w255831541']],
  ['n287005457', -1898.8, -1629.9, 'Raspaoil', 'w255831565', ['w255831499', 'w255831521']],
  ['n703669293', -295.2, -2236.8, 'Repsol', 'w255831512', []],
  ['n747393978', 1162.2, -837.1, 'Repsol', 'w255958596', []],
  ['n797042636', -1392.6, -1740.1, 'Shell', 'w255831509', []],
  ['n839470636', -2458.2, -2183.4, 'Repsol', 'w1318055655', ['w255831500', 'w255831530']],
  ['n839473407', 1459.3, 519.7, 'Red Ahorro', 'w255831553', ['w363761879']],
  ['n2329307699', -1756.3, -1376.1, 'Family Energy', 'w255831556', []],
  ['n2613826676', 102.6, -1911.5, 'Trazoil', 'w255710870', []],
  ['n3003336243', 2657.6, -2628.5, 'Roymaga', null, []],
  ['n5676644942', 3048.2, -3108.7, 'GM Oil', 'w1052760154', []],
];

const SHOP_HEIGHT = 4.2;

// Las tiendas de las gasolineras son de una planta.
export function prepareGasolineras(map) {
  const shops = new Set(STATIONS.flatMap((s) => s[5]));
  for (const b of map.buildings) if (shops.has(b.id)) b.h = SHOP_HEIGHT;
}

// Índices de las marquesinas: no se levantan como edificios.
export function gasolinerasBuildings(world) {
  const ids = new Set(STATIONS.map((s) => s[4]).filter(Boolean));
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (ids.has(b.id)) out.add(i); });
  return out;
}

// Dirección de la calle más cercana a un punto.
function nearestRoad(world, x, z) {
  let best = null;
  for (const r of world.data.roads) {
    if (/footway|path|steps|cycleway|service/.test(r.k ?? '')) continue;
    for (let i = 0; i + 1 < r.p.length; i++) {
      const [a, b] = [r.p[i], r.p[i + 1]];
      const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
      const px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(px - x, pz - z);
      if (!best || d < best.d) best = { d, p: [px, pz], u: [dx / Math.sqrt(l2), dz / Math.sqrt(l2)] };
    }
  }
  return best;
}

// Marquesina sintética de 16 × 9 m paralela a la calle, cuando OSM no trae su huella.
function syntheticRing(world, x, z) {
  const road = nearestRoad(world, x, z);
  const u = road?.u ?? [1, 0], v = [-u[1], u[0]];
  return [[-8, -4.5], [8, -4.5], [8, 4.5], [-8, 4.5]].map(([s, t]) => [x + u[0] * s + v[0] * t, z + u[1] * s + v[1] * t]);
}

const clearOfRoads = (world, x, z, r) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([dx, dz]) => !world.onRoad(x + dx, z + dz));

// Sitio libre más cercano al deseado para una isleta de 5,2 m: bajo la marquesina, fuera de las vías de servicio
// que la cruzan y sin montarse en otra isleta.
export function islandSpot(world, ring, f, s0, t0, placed) {
  let best = null;
  for (let ds = -8; ds <= 8; ds += 0.5) {
    for (let dt = -8; dt <= 8; dt += 0.5) {
      const s = s0 + ds, t = t0 + dt, d = Math.hypot(ds, dt);
      if (best && d >= best.d) continue;
      if (placed.some(([a, b]) => Math.abs(a - s) < 6.2 && Math.abs(b - t) < 3.5)) continue;
      if (![-2.6, -1.3, 0, 1.3, 2.6].every((k) => [-0.7, 0.7].every((e) => {
        const [x, , z] = f.at(s + k, 0, t + e);
        return insideRing(ring, x, z) && !world.onRoad(x, z);
      }))) continue;
      best = { d, spot: [s, t] };
    }
  }
  return best?.spot ?? null;
}

// Reparto de isletas [s, t] en el sistema f: una fila, o dos si la marquesina es ancha.
export function islands(world, ring, f, o) {
  const reach = (d) => Math.max(...ring.map(([x, z]) => Math.abs((x - o[0]) * d[0] + (z - o[1]) * d[1])));
  const extent = reach(f.along), depth = reach(f.out);
  const rows = depth > 9 ? [-depth / 2.2, depth / 2.2] : [0];
  const posts = Math.max(2, Math.round((extent * 2) / 9));
  const placed = [];
  for (const t of rows) {
    for (let i = 0; i < posts; i++) {
      const spot = islandSpot(world, ring, f, -extent + 3 + ((2 * extent - 6) * i) / (posts - 1), t, placed);
      if (spot) placed.push(spot);
    }
  }
  return placed;
}

function canopy(world, m, group, ring, name, opts = {}) {
  const style = STYLE[name] ?? STYLE.otra;
  // La altura libre se cuenta desde el punto más alto del suelo: hay huellas con un metro de desnivel.
  const soffit = Math.max(...ring.map(([x, z]) => world.heightAt(x, z))) + 5, top = soffit + 1;
  // Solera de hormigón algo mayor que la marquesina, pegada al terreno.
  const pad = inset(ring, -1.5);
  const o = centroid(ring);
  pavedForecourt(m, world, pad, o, 0, (i, j) => ((i + j) & 1 ? '#c3c0b8' : '#bdbab2'), () => false, 0.1);
  cap(m, ring, soffit, '#e9ebee');
  cap(m, ring, top, '#dcdedf');
  for (const e of edgesOf(ring)) {
    if (e.len < 0.3) continue;
    box(m, e.f, 0, e.len, soffit, top, -0.02, 0.05, style.fascia);
    style.stripes.forEach((col, k) => box(m, e.f, 0, e.len, soffit + 0.15 + k * 0.28, soffit + 0.38 + k * 0.28, 0.05, 0.08, col));
  }
  if (opts.solar) {
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
    for (let z = Math.min(...zs) + 1.5; z < Math.max(...zs) - 2.5; z += 2.6) {
      for (let x = Math.min(...xs) + 1.5; x < Math.max(...xs) - 4.5; x += 4.4) {
        const pts = [[x, z], [x + 4, z], [x + 4, z + 2], [x, z + 2]];
        if (!pts.every(([px, pz]) => insideRing(ring, px, pz))) continue;
        quad(m, [x, top + 0.1, z], [x + 4, top + 0.1, z], [x + 4, top + 0.5, z + 2], [x, top + 0.5, z + 2], '#283550');
      }
    }
  }
  // Pilares e isletas a lo largo del eje largo; atravesados si una vía de servicio no deja sitio.
  const long = edgesOf(ring).reduce((a, b) => (b.len > a.len ? b : a));
  let f = frame(o, long.along, long.out);
  let placed = islands(world, ring, f, o);
  if (!placed.length) placed = islands(world, ring, f = frame(o, long.out, long.along), o);
  if (!placed.length) {
    for (const [x, z] of inset(ring, 0.6)) if (clearOfRoads(world, x, z, 0.3)) {
      box(m, frame([x, z], long.along, long.out), -0.2, 0.2, world.heightAt(x, z) - 0.3, soffit, -0.2, 0.2, '#d7dade');
      world.addObstacle(x, z, 0.5);
    }
  }
  for (const [s, t] of placed) {
    const ys = [-2.6, 0, 2.6].map((d) => { const q = f.at(s + d, 0, t); return world.heightAt(q[0], q[2]); });
    const base = Math.max(...ys) + 0.1, low = Math.min(...ys) - 0.3;
    box(m, f, s - 0.28, s + 0.28, low, soffit, t - 0.28, t + 0.28, '#d7dade');
    box(m, f, s - 2.6, s + 2.6, low, base + 0.15, t - 0.7, t + 0.7, '#b9bcbf');
    for (const k of [-1.6, 1.6]) {
      box(m, f, s + k - 0.4, s + k + 0.4, base + 0.15, base + 2, t - 0.3, t + 0.3, '#f2f3f4');
      box(m, f, s + k - 0.42, s + k + 0.42, base + 1.3, base + 1.7, t - 0.32, t + 0.32, style.pump);
      box(m, f, s + k - 0.3, s + k + 0.3, base + 1.75, base + 1.95, t - 0.33, t + 0.33, '#2b3036');
    }
    for (const d of [-1.9,-.95,0,.95,1.9]) { const q = f.at(s + d, 0, t); world.addObstacle(q[0], q[2], 0.7); }
  }
  // Rótulo en el frente que da a la calle y tótem de precios en la esquina.
  const road = nearestRoad(world, o[0], o[1]);
  const target = road?.p ?? [o[0] + 10, o[1]];
  const front = edgesOf(ring).filter((e) => e.len > 4)
    .sort((a, b) => Math.hypot(a.mid[0] - target[0], a.mid[1] - target[1]) - Math.hypot(b.mid[0] - target[0], b.mid[1] - target[1]))[0];
  if (front) {
    signboard(group, { text: name, at: front.f.at(front.len / 2, soffit + 0.55, 0.12), angle: facing(front.out), width: Math.min(7, front.len * 0.55), height: 0.75, fg: style.text });
    // Junto a la marquesina y fuera de las calzadas.
    const at = [[-1.5, 3], [front.len + 1.5, 3], [-1.5, 1.5], [front.len + 1.5, 1.5], [-2, -2], [front.len + 2, -2]]
      .map(([s, t]) => front.f.at(s, 0, t)).find(([x, , z]) => clearOfRoads(world, x, z, 1) && !world.buildingAt(x, z));
    if (at) totem(world, m, group, at, front, name, style);
  }
}

function totem(world, m, group, at, edge, name, style) {
  const [x, , z] = at;
  const y = world.heightAt(x, z);
  const f = frame([x, z], edge.along, edge.out);
  box(m, f, -0.7, 0.7, y - 0.2, y + 6, -0.22, 0.22, style.fascia === '#f6f6f4' ? '#ffffff' : style.fascia);
  box(m, f, -0.6, 0.6, y + 0.8, y + 4.2, 0.22, 0.25, '#1d2227');
  for (let k = 0; k < 4; k++) box(m, f, -0.5, 0.5, y + 1 + k * 0.8, y + 1.5 + k * 0.8, 0.25, 0.27, '#f4c430');
  world.addObstacle(x, z, 0.6);
  signboard(group, { text: name, at: f.at(0, y + 5.2, 0.3), angle: facing(edge.out), width: 1.3, height: 0.6, fg: style.text });
}

// Gasolinera en los bajos de un edificio: franja de marca y rótulo sobre el hueco.
function groundFloor(world, m, group, ring, name) {
  const style = STYLE[name] ?? STYLE.otra;
  const base = Math.min(...ring.map(([x, z]) => world.heightAt(x, z)));
  for (const e of edgesOf(ring)) {
    if (e.len < 3) continue;
    box(m, e.f, 0, e.len, base + 3.6, base + 4.4, 0, 0.12, style.fascia);
    style.stripes.forEach((col, k) => box(m, e.f, 0, e.len, base + 3.75 + k * 0.25, base + 3.95 + k * 0.25, 0.12, 0.14, col));
    signboard(group, { text: name, at: e.f.at(e.len / 2, base + 4, 0.16), angle: facing(e.out), width: Math.min(5, e.len * 0.5), height: 0.6, fg: style.text });
  }
}

const insideRing = (ring, x, z) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
};

export function buildGasolineras(world) {
  const group = new THREE.Group();
  group.name = 'Gasolineras';
  const m = mesher(2);
  const byId = new Map(world.data.buildings.map((b) => [b.id, b]));
  const inMap = (x, z) => !world.data.limits || world.data.limits.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
  for (const [, x, z, name, canopyId, , opts = {}] of STATIONS) {
    if (!inMap(x, z)) continue;
    if (opts.inBuilding) {
      const b = byId.get(opts.inBuilding);
      if (b) groundFloor(world, m, group, b.p, name);
      continue;
    }
    const ring = canopyId ? byId.get(canopyId)?.p : syntheticRing(world, x, z);
    if (ring) canopy(world, m, group, ring, name, opts);
  }
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, userData: { smooth: true } })), { name: 'gasolineras' }));
  return group;
}
