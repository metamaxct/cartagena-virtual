// Fachadas de los edificios que seguían con la textura genérica en la calle Real, Carlos III, Juan Fernández,
// Ramón y Cajal, Jabonerías (alt_name «Calle Sagasta» en OSM), la calle Sagasta de Los Dolores, Ángel Bruna,
// Wssel de Guimbarda, San Juan y Tirso de Molina.
// planCalleFronts(world, skip, previous) busca, al cargar, las aristas de cada huella que dan a esas calles
// (paralelas al eje, mirando hacia él y sin otro edificio en medio) y les pone un alzado de axis-streets.js:
// plantas a partir de la altura del edificio, tonos y huecos de una paleta propia de cada zona (casco, ensanche,
// bloques altos o casas bajas) y, en los frentes largos de menos de ocho plantas, tramos de 9–14 m con
// aspectos distintos para que la manzana no salga de una pieza. No son parcelas medidas: la división y la paleta son aproximadas.
import { prepareAxisElevations } from './axis-streets.js';
import { buildingSpan } from './city.js';
import { edgesOf } from './landmarks-kit.js';

export const CALLES = [
  { key: 'balcones', street: 'Calle Balcones Azules', names: /^Calle Balcones Azules$/, bounds: [-90, 20, -250, -195], reach: 8, zone: 'casco' },
  { key: 'real', street: 'Calle Real', names: /^Calle Real$/, bounds: [-700, -140, -520, 180], reach: 16, zone: 'casco' },
  { key: 'carlos', street: 'Calle Carlos III', names: /^Calle Carlos III$/, bounds: [-520, 900, -700, -590], reach: 10, zone: 'ensanche' },
  { key: 'juan', street: 'Calle Juan Fernández', names: /^Calle Juan Fernández$/, bounds: [-520, -180, -2400, -590], reach: 11, zone: 'ensanche' },
  { key: 'ramon', street: 'Calle Ramón y Cajal', names: /^Calle Ramón y Cajal$/, bounds: [-1100, -400, -2800, -700], reach: 11, zone: 'ensanche' },
  { key: 'jabonerias', street: 'Calle Jabonerías', names: /^Calle Jabonerías$/, bounds: [-580, -270, -580, -320], reach: 9, zone: 'casco' },
  { key: 'angel', street: 'Calle Ángel Bruna', names: /^(Calle|Prolongación) Ángel Bruna$/, bounds: [-70, 20, -2170, -500], reach: 11, zone: 'ensanche' },
  { key: 'wssel', street: 'Calle Manuel Wssel de Guimbarda', names: /^Calle Manuel Wssel de Guimbarda$/, bounds: [-200, -95, -1760, -630], reach: 10, zone: 'ensanche' },
  { key: 'sanjuan', street: 'Calle San Juan', names: /^Calle San Juan$/, bounds: [-210, 20, -610, -540], reach: 9, zone: 'ensanche' },
  { key: 'sanvicente', street: 'Calle San Vicente', names: /^Calle San Vicente$/, bounds: [0, 140, -470, -280], reach: 8, zone: 'casco' },
  { key: 'tirso', street: 'Calle Tirso de Molina', names: /^Calle Tirso de Molina$/, bounds: [740, 910, -780, -450], reach: 10, zone: 'ensanche' },
  { key: 'sagasta', street: 'Calle Sagasta (Los Dolores)', names: /^Calle Sagasta$/, bounds: [-1700, -1500, -4700, -4350], reach: 9, zone: 'pueblo' },
];

// [pared, molduras, plantas, planta baja, zócalo, extras]
const PALETTES = {
  // Casco: enlucidos ocres, almagra, crema y gris azulado; balcones de forja y de piedra.
  casco: [
    ['#c99a6a', '#ecdcc0', 'bwb/bwb', 'xdx', '#a8896a'],
    ['#d4b48a', '#f0e4cc', 'mbm/bwb', 'dxd', '#b19a7c'],
    ['#c07f65', '#e8d3bc', 'bbb', 'xdx', '#9c7a66'],
    ['#dcc9a6', '#f2e9d6', 'wbw/wbw', 'jdj', '#b8a98e'],
    ['#b9a18a', '#e6dccb', 'gbg/bwb', 'xxd', '#9a8b78'],
    ['#a9b2ae', '#e6e4dc', 'bwb', 'xdx', '#8f948f'],
    ['#d8a77d', '#f1dfc4', 'sbs/sbs', 'dxd', '#b38c6c'],
  ],
  // Ensanche de cuatro a siete plantas: miradores, balcones corridos y bajos comerciales.
  ensanche: [
    ['#cbb291', '#e8dcc6', 'bwb/bwb', 'xdx', '#a89580'],
    ['#b98a6c', '#e2cdb2', 'wBw/wbw', 'xSd', '#a08672'],
    ['#d6c7ab', '#efe6d4', 'cbc', 'xdx', '#b3a58f'],
    ['#a7836b', '#dbc8b1', 'LwL/bwb', 'xxd', '#8f7766'],
    ['#c4ad8e', '#e4d8c2', 'qwq/bwb', 'jdx', '#9f8e78'],
  ],
  // Bloques de ocho plantas o más (años sesenta en adelante): terrazas, galerías y ladrillo visto.
  bloque: [
    ['#bfa788', '#decfb6', 'wgg/Lgw', 'xdx', '#a69883'],
    ['#a98168', '#deccb1', 'wBw/wgg', 'xSd', '#a3917c'],
    ['#ad987e', '#d8c8ae', 'wLg/ggw', 'xdx', '#998976'],
    ['#bb8d71', '#dad0bd', 'cwB/wgg', 'Sxx', '#a39585'],
    ['#b2a99c', '#e2d9c8', 'wqB/ggw', 'xdx', '#958c80'],
    ['#9a6a55', '#d9cbb5', 'BwB/wBw', 'xdx', '#8a6a5a', { masonry: 'brick' }],
    ['#e0dbd0', '#f4f1ea', 'LwL/LwL', 'xpx', '#b9b2a5'],
  ],
  // Casas de una a tres plantas.
  pueblo: [
    ['#cfbc9d', '#e5d6b9', 'cc', 'djj', '#a99b84'],
    ['#bd9e80', '#dbc6aa', 'bw', 'jdS', '#a18c76'],
    ['#c3b5a4', '#e8ded0', 'wg', 'djS', '#a39a8b'],
    ['#b2866e', '#d8bd9f', 'cq', 'dSj', '#997b67'],
    ['#d5c6a8', '#e9dbc0', 'wc', 'jdj', '#aa9981'],
    ['#ece6d8', '#f6f2e9', 'ww', 'djd', '#bdb4a2'],
  ],
};

const hash = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  // Mezcla final para que «id:1» e «id:2» no caigan en el mismo color.
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
const inBounds = ([x0, x1, z0, z1], x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const FOOT = new Set(['footway', 'cycleway', 'path', 'steps']);

function segmentDistance(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
  const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)) : 0;
  return { d: Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), p: [a[0] + dx * t, a[1] + dz * t], dx, dz };
}

export function streetSegments(roads) {
  const out = [];
  for (const road of roads) {
    if (!road.n || FOOT.has(road.k) || road.t) continue;
    const calle = CALLES.find(({ names }) => names.test(road.n));
    if (!calle) continue;
    for (let i = 1; i < road.p.length; i++) {
      const a = road.p[i - 1], b = road.p[i];
      if (inBounds(calle.bounds, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) out.push({ calle, a, b, half: (road.w ?? 6) / 2 });
    }
  }
  return out;
}

// Aristas [índice, calle] de una huella que dan a alguna de las calles.
export function frontEdges(world, building, segments) {
  const found = [];
  for (const edge of edgesOf(building.p)) {
    if (edge.len < 2.5) continue;
    const [mx, mz] = edge.mid;
    let best = null;
    for (const s of segments) {
      const hit = segmentDistance(mx, mz, s.a, s.b);
      if (hit.d > s.half + s.calle.reach) continue;
      const cos = Math.abs(hit.dx * edge.along[0] + hit.dz * edge.along[1]) / Math.hypot(hit.dx, hit.dz);
      if (cos < 0.85) continue;
      const tx = hit.p[0] - mx, tz = hit.p[1] - mz;
      if (tx * edge.out[0] + tz * edge.out[1] < 0.5) continue;
      if (!best || hit.d < best.d) best = { ...hit, calle: s.calle, half: s.half };
    }
    if (!best) continue;
    // Nada construido entre la fachada y la calzada (patios y traseras no cuentan).
    const span = best.d - best.half;
    let blocked = false;
    for (let s = 1.2; s < span - 1; s += 1.5) {
      const x = mx + edge.out[0] * s, z = mz + edge.out[1] * s;
      const other = world.buildingAt(x, z);
      if (other && other !== building) { blocked = true; break; }
    }
    if (!blocked) found.push([edge.i, best.calle]);
  }
  return found;
}

function appearance(calle, floors, height, seed, narrow) {
  const zone = calle.zone === 'pueblo' || floors <= 2 ? 'pueblo' : floors >= 8 ? 'bloque' : calle.zone;
  const palette = PALETTES[zone];
  const [wall, trim, pattern, shops, base, extra = {}] = palette[Math.floor(seed * palette.length)];
  const low = floors <= 3;
  // En el ensanche no todos los bajos son tiendas: la mitad de los portales llevan rejas y garaje.
  const ground = floors === 1 && narrow ? 'd' : calle.zone === 'ensanche' && seed > 0.62 ? 'jdS' : shops;
  return [floors, wall, trim, floors === 1 ? '' : pattern, ground, {
    ...extra, base, height,
    bayPitch: low ? 2.45 : 3.3,
    shopPitch: low ? 2.85 : 5.2,
    bands: low ? [3, 38] : undefined,
  }];
}

export function planCalleFronts(world, skipBuildings, previous = []) {
  const segments = streetSegments(world.data.roads);
  const owned = new Set(previous.flatMap(({ shells }) => [...shells.keys()]));
  const covered = new Set([...(world.modelledEdges ?? []), ...previous.flatMap(({ edgeKeys }) => [...edgeKeys])]);
  const fronts = {}, appearances = {};
  const box = segments.reduce((b, { a, b: c, half, calle }) => {
    const r = half + calle.reach + 30;
    return [Math.min(b[0], a[0] - r, c[0] - r), Math.max(b[1], a[0] + r, c[0] + r),
      Math.min(b[2], a[1] - r, c[1] - r), Math.max(b[3], a[1] + r, c[1] + r)];
  }, [Infinity, -Infinity, Infinity, -Infinity]);
  for (const [index, building] of world.data.buildings.entries()) {
    if (building.gone || skipBuildings.has(index) || !building.p?.length) continue;
    if (!building.p.some(([x, z]) => inBounds(box, x, z))) continue;
    const near = segments.filter(({ a, b, half, calle }) => building.p.some(([x, z]) =>
      segmentDistance(x, z, a, b).d < half + calle.reach + 40));
    if (!near.length) continue;
    const edges = frontEdges(world, building, near).filter(([i]) => {
      const key = `${index}:${i}`;
      return !covered.has(key) && !world.photoEdges?.has(key);
    });
    if (!edges.length) continue;
    const perimeter = edgesOf(building.p);
    const { low, top } = buildingSpan(world, building);
    const height = Math.max(3.2, top - low);
    const floors = Math.max(1, Math.min(16, Math.round((height - 1) / 3.05)));
    const total = edges.reduce((sum, [i]) => sum + perimeter[i].len, 0);
    const pitch = 9 + 5 * hash(building.id);
    // Los bloques altos suelen ser una sola promoción: un único aspecto. Las hileras más bajas se parten.
    const whole = total < 18 || floors >= 8;
    let k = 0;
    for (const [i, calle] of edges) {
      const len = perimeter[i].len;
      const parts = whole ? 1 : Math.max(1, Math.round(len / pitch));
      const front = (fronts[building.id] ??= { street: calle.street, keepShell: owned.has(index), edges: [], shellAxis: perimeter[i].along });
      const runs = [];
      for (let p = 0; p < parts; p++) {
        const ref = `${building.id}:${whole ? 0 : k++}`;
        appearances[ref] ??= appearance(calle, floors, height, hash(ref), len < 4.1);
        runs.push([len * p / parts, p === parts - 1 ? null : len * (p + 1) / parts, ref]);
      }
      front.edges.push([i, ...runs]);
    }
  }
  const result = prepareAxisElevations(world, skipBuildings, { fronts, appearances, replacedBuildings: [], skipBuildings });
  result.fronts = fronts;
  return result;
}
