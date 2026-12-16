// Rutas por carretera desde Cartagena a las baterías de costa (2026-12-16) -> data/rutas.json.
//  - Este: Cartagena, La Unión, Portmán y la batería de Cenizas.
//  - Oeste: Cartagena, las Cuestas del Cedacero, La Azohía y la batería de Castillitos.
// El camino se busca sobre las vías de OSM (prefiriendo carreteras a calles y pistas) pasando por esos puntos. A lo
// largo de él se dibuja un pasillo de teselas de 100 m (relieve MDT05, calles y edificios de OSM y, donde OSM no
// tiene, del Catastro) y la calzada lleva su propio perfil:
//  - altura: el MDT05 en el eje, con los puentes rectos de estribo a estribo y una media móvil de ±25 m;
//  - peralte: según el radio de cada curva, aproximado (7 % hasta 250 m de radio, bajando al 2 % a 2500 m, nada en
//    recta),
//    con transición por media móvil y sin peralte en cruces, puentes ni calles de pueblo;
//  - el terreno se excava o se rellena hasta la calzada, con taludes 1:1 en desmonte y 3:2 en terraplén.
//   node scripts/rutas.mjs
// Necesita en raw/: osm-ruta-este.json (vías y edificios), osm-ruta-oeste-a, -b y -c.json (vías al oeste y al este de
// -1,11°), osm-ruta-azohia.json (edificios del oeste),
// dem-ruta-este.asc, dem-costa-este.asc, dem-ruta-oeste.asc, dem-ruta-oeste-norte.asc, dem-ruta-oeste-medio.asc, dem-ruta-azohia.asc, dem-costa-oeste.asc,
// dem-barrios.asc (MDT05) y catastro-partes.json.
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { FAR_STEP, RAW, ROOT } from './config.mjs';
import { buildingOf, elevationFrom, fillBuildings, loadedState, project, r1, rawJson, readJson, roadsOf, rows, snapBoxes, tilesToBoxes } from './ampliacion-lib.mjs';

const TILE = 100;
const TILE_X0 = -3400, TILE_Z0 = -2400;
const BAND = 160; // m a cada lado del eje de la ruta
const SAMPLE = 2; // m entre muestras del eje
const SMOOTH = 25; // m de media móvil de la altura
const MIN_LAND = 8;
export const ROUTES = [
  {
    name: 'este', osm: ['osm-ruta-este.json', 'osm-barrios-este.json'],
    start: [2700, -1250], // el final del mapa hacia Media Legua
    via: [
      // La carretera de Portmán sale de la Avenida de Portmán, a la entrada oeste del pueblo: la ruta va por
      // ella sin ir a la plaza y volver; se dibuja el pueblo desde ahí hasta el centro.
      { n: 'La Unión', at: [9451, -1901], stop: [7855, -1402], town: 1100, townAt: [8700, -1650] },
      { n: 'Portmán', at: [11665, 975], town: 350 },
      { n: 'Batería de Cenizas', at: [14306, 2289], town: 0 },
    ],
  },
  {
    name: 'oeste', osm: ['osm-ruta-oeste-a.json', 'osm-ruta-oeste-b.json', 'osm-ruta-oeste-c.json', 'osm-ruta-azohia.json'],
    start: [-5450, -550], // Los Díaz, al oeste de Tentegorra
    via: [
      // El nodo de OSM de las Cuestas del Cedacero marca la ladera, no la carretera: basta con pasar cerca.
      { n: 'Cuestas del Cedacero', at: [-14968, 483], town: 0, pass: 900 },
      { n: 'La Azohía', at: [-16175, 5167], town: 350 },
      // Donde acaba la carretera asfaltada (OSM w242613309), a la entrada de la batería; la pista que sigue hasta
      // los cañones no está unida a ella en OSM.
      { n: 'Batería de Castillitos', at: [-12409, 6520], town: 0 },
    ],
  },
];
const OUT = path.join(ROOT, 'data', 'rutas.json');

const state = await loadedState(['avance-costa.json', 'escombreras.json', 'algameca.json', 'costa-ampliada.json', 'barrios.json']);
const far = state.far;
if (far.step !== FAR_STEP) throw new Error('la rejilla lejana ha cambiado de paso');
const elevation = await elevationFrom(['dem-ruta-este.asc', 'dem-costa-este.asc', 'dem-ruta-oeste.asc', 'dem-ruta-oeste-norte.asc', 'dem-ruta-oeste-medio.asc', 'dem-ruta-azohia.asc', 'dem-costa-oeste.asc', 'dem-barrios.asc']
  .filter((f) => existsSync(path.join(RAW, f))));
const catastro = await readJson(path.join(RAW, 'catastro-partes.json'));

// ---------- grafo de vías ----------
const MOTOR = { motorway: 1.5, trunk: 1, primary: 1, secondary: 1, tertiary: 1.15, unclassified: 1.35, residential: 1.6, living_street: 2.5,
  motorway_link: 1.5, trunk_link: 1.2, primary_link: 1.2, secondary_link: 1.2, tertiary_link: 1.3, road: 1.6, service: 3, track: 4 };
function graphOf(ways) {
  const nodes = new Map(); // clave -> { x, z, edges: [] }
  const key = (g) => g.lat.toFixed(7) + ',' + g.lon.toFixed(7);
  for (const w of ways) {
    const tags = w.tags;
    const factor = MOTOR[tags.highway];
    if (!factor || ['private', 'no'].includes(tags.access ?? tags.motor_vehicle) || w.geometry.length < 2) continue;
    const oneway = tags.oneway === 'yes' || tags.junction === 'roundabout';
    const ids = w.geometry.map((g) => {
      const k = key(g);
      if (!nodes.has(k)) { const [x, z] = project(g.lat, g.lon); nodes.set(k, { k, x, z, edges: [] }); }
      return k;
    });
    for (let i = 1; i < ids.length; i++) {
      const a = nodes.get(ids[i - 1]), b = nodes.get(ids[i]);
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      a.edges.push({ to: b.k, cost: len * factor, way: w, i: i - 1, dir: 1 });
      if (!oneway) b.edges.push({ to: a.k, cost: len * factor, way: w, i: i - 1, dir: -1 });
    }
  }
  return nodes;
}
function nearest(nodes, [x, z], accept = () => true) {
  let best = null, bd = Infinity;
  for (const n of nodes.values()) {
    if (!n.edges.length || !accept(n)) continue;
    const d = Math.hypot(n.x - x, n.z - z);
    if (d < bd) { bd = d; best = n; }
  }
  return { node: best, distance: bd };
}
function dijkstra(nodes, from, to) {
  const dist = new Map([[from, 0]]), prev = new Map();
  const heap = [[0, from]];
  const push = (item) => { heap.push(item); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  while (heap.length) {
    const [d, k] = pop();
    if (k === to) break;
    if (d > dist.get(k)) continue;
    for (const e of nodes.get(k).edges) {
      const nd = d + e.cost;
      if (nd < (dist.get(e.to) ?? Infinity)) { dist.set(e.to, nd); prev.set(e.to, { from: k, e }); push([nd, e.to]); }
    }
  }
  if (!prev.has(to)) throw new Error('sin camino');
  const steps = [];
  for (let k = to; k !== from; k = prev.get(k).from) steps.push(prev.get(k));
  return steps.reverse();
}

// ---------- eje, perfil y peralte ----------
// Muestras cada SAMPLE m: { x, z, way, s }.
function samplesOf(nodes, steps) {
  const out = [];
  let s = 0;
  for (const { from, e } of steps) {
    const a = nodes.get(from), b = nodes.get(e.to);
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.max(1, Math.ceil(len / SAMPLE));
    for (let k = out.length ? 1 : 0; k <= n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n, way: e.way, s: s + (len * k) / n });
    s += len;
  }
  return out;
}
const movingAverage = (values, s, half) => {
  const out = new Array(values.length);
  let lo = 0, hi = 0, sum = 0;
  for (let i = 0; i < values.length; i++) {
    while (hi < values.length && s[hi] <= s[i] + half) sum += values[hi++];
    while (s[lo] < s[i] - half) sum -= values[lo++];
    out[i] = sum / (hi - lo);
  }
  return out;
};
const BANKED = new Set(['trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'road', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link']);
// Peralte según el radio, aproximado (7 % en radios pequeños, bajando al abrirse la curva; no es la tabla de la
// Instrucción 3.1-IC punto por punto).
export const bankForRadius = (radius) => radius <= 250 ? 0.07 : radius >= 2500 ? 0 : 0.07 - (0.05 * (radius - 250)) / 2250;
function profileOf(samples, towns) {
  const s = samples.map((p) => p.s);
  // Altura del MDT en el eje; en los puentes, recta entre los extremos.
  const raw = samples.map((p) => elevation(p.x, p.z) ?? 0);
  for (let i = 0; i < samples.length;) {
    if (!samples[i].way.tags.bridge || samples[i].way.tags.bridge === 'no') { i++; continue; }
    let j = i;
    while (j + 1 < samples.length && samples[j + 1].way === samples[i].way) j++;
    const a = Math.max(0, i - 1), b = Math.min(samples.length - 1, j + 1);
    for (let k = a; k <= b; k++) raw[k] = raw[a] + ((raw[b] - raw[a]) * (s[k] - s[a])) / (s[b] - s[a] || 1);
    i = j + 1;
  }
  const y = movingAverage(raw, s, SMOOTH);
  // Rumbo, curvatura (giro por metro, ±10 m) y peralte: positivo si la calzada sube hacia la derecha del avance.
  const heading = samples.map((p, i) => {
    const q = samples[Math.min(samples.length - 1, i + 1)], o = samples[Math.max(0, i - 1)];
    return Math.atan2(q.z - o.z, q.x - o.x);
  });
  const turn = samples.map((_, i) => {
    const a = Math.max(0, i - 5), b = Math.min(samples.length - 1, i + 5);
    let d = heading[b] - heading[a];
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return d / (s[b] - s[a] || 1);
  });
  // En x-z (z al sur) un giro positivo es a la derecha: el exterior, la izquierda, va alto (peralte negativo).
  const target = samples.map((p, i) => {
    const way = p.way;
    if (!BANKED.has(way.tags.highway) || (way.tags.bridge && way.tags.bridge !== 'no')) return 0;
    if (towns.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r)) return 0;
    // Cerca de un cambio de vía (cruce) no se peralta.
    for (let k = Math.max(0, i - 10); k <= Math.min(samples.length - 1, i + 10); k++) if (samples[k].way !== way) return 0;
    const k = turn[i];
    return -Math.sign(k) * bankForRadius(1 / Math.max(Math.abs(k), 1e-6)) * (way.tags.highway === 'track' ? 0.4 : 1);
  });
  const bank = movingAverage(target, s, 20).map((b) => Math.max(-0.07, Math.min(0.07, b)));
  return { y, bank, raw };
}

// ---------- rutas ----------
const routes = [];
const allWays = new Map();
for (const def of ROUTES) {
  if (!existsSync(path.join(RAW, def.osm[0]))) { console.log(`${def.name}: falta ${def.osm[0]}`); continue; }
  const elements = [];
  for (const f of def.osm) if (existsSync(path.join(RAW, f))) elements.push(...(await rawJson(f)).elements);
  const ways = [];
  const seen = new Set();
  for (const el of elements) if (el.type === 'way' && el.geometry && !seen.has(el.id)) { seen.add(el.id); ways.push(el); allWays.set(el.id, el); }
  const nodes = graphOf(ways.filter((w) => w.tags?.highway));
  // Los puntos con pass no se buscan: la ruta solo tiene que pasar a menos de esa distancia.
  const stops = [def.start, ...def.via.filter((v) => !v.pass).map((v) => v.stop ?? v.at)];
  const snapped = stops.map((p) => nearest(nodes, p));
  snapped.forEach((sn, i) => { if (sn.distance > 400) throw new Error(`${def.name}: el punto ${i} queda a ${sn.distance.toFixed(0)} m de la vía más cercana`); });
  const steps = [];
  for (let i = 1; i < snapped.length; i++) steps.push(...dijkstra(nodes, snapped[i - 1].node.k, snapped[i].node.k));
  const samples = samplesOf(nodes, steps);
  for (const v of def.via.filter((v) => v.pass)) {
    const d = Math.min(...samples.map((p) => Math.hypot(p.x - v.at[0], p.z - v.at[1])));
    if (d > v.pass) throw new Error(`${def.name}: la ruta pasa a ${d.toFixed(0)} m de ${v.n}`);
    console.log(`  pasa a ${d.toFixed(0)} m del centro de ${v.n}`);
  }
  const towns = def.via.filter((v) => v.town).map((v) => [...(v.townAt ?? v.at), v.town]);
  const { y, bank } = profileOf(samples, towns);
  samples.forEach((p, i) => { p.y = y[i]; p.bank = bank[i]; });
  const refs = [...new Set(steps.map(({ e }) => e.way.tags.ref).filter(Boolean))];
  const names = [...new Set(steps.map(({ e }) => e.way.tags.name).filter(Boolean))];
  routes.push({ def, samples, snapped, refs, names, towns });
  let climb = 0, maxGrade = 0, maxBank = 0;
  for (let i = 1; i < samples.length; i++) {
    climb += Math.max(0, samples[i].y - samples[i - 1].y);
    if (i >= 10) maxGrade = Math.max(maxGrade, Math.abs(samples[i].y - samples[i - 10].y) / (samples[i].s - samples[i - 10].s));
    maxBank = Math.max(maxBank, Math.abs(samples[i].bank));
  }
  console.log(`${def.name}: ${(samples.at(-1).s / 1000).toFixed(1)} km, sube ${climb.toFixed(0)} m, pendiente máx. ${(maxGrade * 100).toFixed(1)} %, peralte máx. ${(maxBank * 100).toFixed(1)} %`);
  console.log(`  carreteras: ${refs.join(', ')}`);
  console.log(`  calles: ${names.slice(0, 30).join(' · ')}`);
  console.log(`  ajuste de los puntos: ${snapped.map((s) => s.distance.toFixed(0) + ' m').join(', ')}`);
}

// Media plataforma de la calzada (m): la mitad del ancho de OSM o del típico de su clase.
const halfOf = (way) => {
  const t = way.tags;
  const lanes = /^[1-9]\d*$/.test(t.lanes ?? '') ? Number(t.lanes) : 0;
  const w = parseFloat(t.width) || Math.max({ trunk: 10, primary: 10, secondary: 9, tertiary: 8, track: 3.5 }[t.highway] ?? 6, lanes >= 3 ? lanes * 2.85 + 0.4 : 0);
  return Math.round(w * 5) / 10;
};

// ---------- pasillo ----------
const tiles = new Set();
const addTile = (x, z) => {
  const tx = Math.floor((x - TILE_X0) / TILE), tz = Math.floor((z - TILE_Z0) / TILE);
  const cx = TILE_X0 + (tx + 0.5) * TILE, cz = TILE_Z0 + (tz + 0.5) * TILE;
  if (!state.taken(cx, cz) && elevation(cx, cz) !== null) tiles.add(tx + ',' + tz);
};
for (const r of routes) {
  for (const p of r.samples) for (let i = -BAND; i <= BAND; i += TILE / 2) for (let j = -BAND; j <= BAND; j += TILE / 2) if (Math.hypot(i, j) <= BAND) addTile(p.x + i, p.z + j);
  for (const [x, z, rad] of r.towns) for (let i = -rad; i <= rad; i += TILE / 2) for (let j = -rad; j <= rad; j += TILE / 2) if (Math.hypot(i, j) <= rad) addTile(x + i, z + j);
}
const BOXES = snapBoxes(tilesToBoxes(tiles, TILE, TILE_X0, TILE_Z0), state.limits, TILE);
const inside = ([x, z]) => BOXES.some((b) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ);

// ---------- relieve (la explanación de la calzada la hace src/rutas.js al cargar) ----------
const cellMap = new Map();
for (const key of tiles) {
  const [tx, tz] = key.split(',').map(Number);
  const x0 = TILE_X0 + tx * TILE, z0 = TILE_Z0 + tz * TILE;
  const ia = Math.ceil((x0 - FAR_STEP - far.x0) / FAR_STEP), ib = Math.floor((x0 + TILE + FAR_STEP - far.x0) / FAR_STEP);
  const ja = Math.ceil((z0 - FAR_STEP - far.z0) / FAR_STEP), jb = Math.floor((z0 + TILE + FAR_STEP - far.z0) / FAR_STEP);
  for (let iz = ja; iz <= jb; iz++) for (let ix = ia; ix <= ib; ix++) {
    const x = far.x0 + ix * FAR_STEP, z = far.z0 + iz * FAR_STEP;
    if (state.taken(x, z) || cellMap.has(ix + ',' + iz)) continue;
    const y = elevation(x, z);
    if (y === null) continue;
    cellMap.set(ix + ',' + iz, [ix, iz, Math.max(MIN_LAND, Math.round(y * 10))]);
  }
}
const cells = [...cellMap.values()];

// ---------- calles (src/rutas.js les pone la rasante y el peralte de la ruta) ----------
const roads = [];
for (const el of allWays.values()) {
  if (!el.tags?.highway) continue;
  for (const road of roadsOf(el, BOXES, { keepFoot: () => false })) { delete road.osm; roads.push(road); }
}

// ---------- edificios ----------
const osmBuildings = [...allWays.values()].map(buildingOf).filter(Boolean);
const { buildings, fromCatastro } = fillBuildings(osmBuildings, catastro, inside, state.ids, 'r');

// Destinos para el navegador.
const landmarks = ROUTES.flatMap((d) => d.via.map((v) => ({ n: v.n, x: v.at[0], z: v.at[1], label: false })));
const out = {
  x0: far.x0, pad: 0,
  limits: BOXES.map((b) => [b.minX, b.maxX, b.minZ, b.maxZ]),
  roads, buildings, areas: [], tanks: [], stacks: [],
  reliefRows: rows(cells),
  landmarks,
  // Recuadros del mapa base: sus calles ya traen perfil y src/rutas.js no explana ahí.
  keep: state.base.limits,
  rutas: routes.map((r) => ({
    n: r.def.name, refs: r.refs, via: r.def.via.map((v) => v.n),
    // El eje cada 4 m: [x, z, rasante, peralte (+ sube a la derecha del avance), media plataforma, puente].
    p: r.samples.filter((_, i) => i % 2 === 0 || i === r.samples.length - 1).map((p) => {
      const q = [r1(p.x), r1(p.z), Math.round(p.y * 100) / 100, Math.round(p.bank * 1000) / 1000, halfOf(p.way)];
      if (p.way.tags.bridge && p.way.tags.bridge !== 'no') q.push(1);
      return q;
    }),
  })),
};
await writeFile(OUT, JSON.stringify(out));
console.log(`rutas: ${BOXES.length} recuadros, ${tiles.size} teselas, ${roads.length} calles, ${buildings.length} edificios ` +
  `(${fromCatastro} del Catastro), ${cells.length} celdas, ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`);
