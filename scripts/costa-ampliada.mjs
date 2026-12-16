// Ampliación de la costa (2026-12-16): hacia el oeste hasta pasado Cabo Tiñoso (baterías de Castillitos, Jorel y
// el Atalayón) y hacia el este hasta la batería de Cenizas, con las islas del trayecto. Se toma una franja de
// tierra de hasta 1 km desde la línea de costa de OSM y 350 m de mar, en teselas de 200 m alineadas con los bordes
// de los recuadros que ya había. Relieve del MDT05 del IGN; calles y edificios de OSM.
//   node scripts/costa-ampliada.mjs
// Necesita en raw/ (se descargan aparte, Overpass va a menudo saturado):
//   osm-costa-ampliada-costa.json  costa, islas, patrimonio y militar
//   osm-costa-ampliada-oeste.json  calles y edificios del oeste
//   osm-costa-ampliada-este.json   calles y edificios del este
//   dem-costa-oeste.asc, dem-costa-este.asc  MDT05 (WCS del IGN, ASCII)
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { FAR_STEP, ORIGIN, RAW, ROOT } from './config.mjs';

const KX = Math.cos((ORIGIN.lat * Math.PI) / 180) * 111320;
const KZ = 110574;
const r1 = (v) => Math.round(v * 10) / 10 || 0;
const project = (lat, lon) => [(lon - ORIGIN.lon) * KX, -(lat - ORIGIN.lat) * KZ];
const unproject = (x, z) => [ORIGIN.lat - z / KZ, ORIGIN.lon + x / KX];

const SEA = -40;
const MIN_LAND = 8;
const SEA_BELOW = 0.4;
const INLAND = 1000;
const OFFSHORE = 350;
const TILE = 200;
// Las dos zonas: al oeste del recuadro de avance-costa y la Algameca, al este del de Escombreras.
const REGIONS = [
  { name: 'oeste', minX: -13600, maxX: -3400, minZ: 0, maxZ: 7600, osm: 'osm-costa-ampliada-oeste.json' },
  { name: 'este', minX: 3600, maxX: 14800, minZ: 0, maxZ: 5400, osm: 'osm-costa-ampliada-este.json' },
];
const TILE_X0 = -3400; // -3400 y 3600 caen en el borde de una tesela
const TILE_Z0 = 1500;

const OUT = path.join(ROOT, 'data', 'costa-ampliada.json');

// ---------- relieve ----------
function loadDem(text) {
  const header = {};
  const lines = text.slice(text.indexOf('ncols')).split(/\r?\n/);
  let k = 0;
  for (; k < lines.length; k++) {
    const tokens = lines[k].trim().split(/\s+/);
    if (/^[a-z_]+$/i.test(tokens[0])) header[tokens[0].toLowerCase()] = Number(tokens[1]);
    else break;
  }
  const { ncols, nrows } = header;
  const values = new Float32Array(ncols * nrows);
  let n = 0;
  for (; k < lines.length && n < values.length; k++) {
    const line = lines[k];
    if (line.startsWith('--')) break;
    for (const t of line.trim().split(/\s+/)) if (t) values[n++] = Number(t);
  }
  if (n !== ncols * nrows) throw new Error(`el relieve trae ${n} valores, no ${ncols * nrows}`);
  const dLon = header.dx ?? header.cellsize, dLat = header.dy ?? header.cellsize;
  const west = header.xllcorner, south = header.yllcorner;
  const east = west + ncols * dLon, north = south + nrows * dLat;
  const cell = (x, y) => { const v = values[y * ncols + x]; return v === header.nodata_value || !(v > -100 && v < 4000) ? 0 : v; };
  const at = (lat, lon) => {
    const cx = Math.max(0, Math.min(ncols - 1, (lon - west) / dLon - 0.5));
    const cy = Math.max(0, Math.min(nrows - 1, (north - lat) / dLat - 0.5));
    const x0 = Math.floor(cx), y0 = Math.floor(cy);
    const x1 = Math.min(x0 + 1, ncols - 1), y1 = Math.min(y0 + 1, nrows - 1);
    const tx = cx - x0, ty = cy - y0;
    return (cell(x0, y0) * (1 - tx) + cell(x1, y0) * tx) * (1 - ty) + (cell(x0, y1) * (1 - tx) + cell(x1, y1) * tx) * ty;
  };
  return { at, covers: (lat, lon) => lat >= south && lat <= north && lon >= west && lon <= east };
}
const dems = await Promise.all(['dem-costa-oeste.asc', 'dem-costa-este.asc'].map(async (f) => loadDem(await readFile(path.join(RAW, f), 'utf8'))));
const elevation = (x, z) => { const [lat, lon] = unproject(x, z); const d = dems.find((dem) => dem.covers(lat, lon)); return d ? d.at(lat, lon) : 0; };

// ---------- costa ----------
const toPoints = (geometry) => (geometry ?? []).filter(Boolean).map((g) => project(g.lat, g.lon));
const coastOsm = JSON.parse(await readFile(path.join(RAW, 'osm-costa-ampliada-costa.json'), 'utf8'));
const coastSegments = coastOsm.elements.filter((e) => e.tags?.natural === 'coastline')
  .flatMap((el) => { const pts = toPoints(el.geometry); return pts.slice(1).map((b, i) => [pts[i], b]); });
// Rejilla de cubos de 100 m para buscar el tramo de costa más cercano.
const BUCKET = 100;
const buckets = new Map();
for (const seg of coastSegments) {
  const [a, b] = seg;
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 50) + 1;
  const keys = new Set();
  for (let k = 0; k <= n; k++) keys.add(Math.floor((a[0] + ((b[0] - a[0]) * k) / n) / BUCKET) + ',' + Math.floor((a[1] + ((b[1] - a[1]) * k) / n) / BUCKET));
  for (const key of keys) { if (!buckets.has(key)) buckets.set(key, []); buckets.get(key).push(seg); }
}
// Lado de la costa (en OSM la tierra queda a la izquierda) si está a menos de 40 m.
function coastSide(x, z) {
  let best = null;
  const bx = Math.floor(x / BUCKET), bz = Math.floor(z / BUCKET);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    for (const [a, b] of buckets.get(bx + i + ',' + (bz + j)) ?? []) {
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
      if (!best || d < best.d) best = { d, land: (x - a[0]) * dz - (z - a[1]) * dx > 0 };
    }
  }
  return best && best.d < 40 ? best : null;
}

// ---------- recuadros ya cargados ----------
const base = JSON.parse(await readFile(path.join(ROOT, 'data', 'cartagena.json'), 'utf8'));
const far = base.far;
if (far.step !== FAR_STEP) throw new Error('la rejilla lejana ha cambiado de paso');
const oldLimits = [...base.limits];
const oldIds = new Set(base.buildings.map((b) => b.id));
for (const f of ['avance-costa.json', 'escombreras.json', 'algameca.json']) {
  const ext = JSON.parse(await readFile(path.join(ROOT, 'data', f), 'utf8'));
  oldLimits.push(...ext.limits);
  for (const b of ext.buildings) oldIds.add(b.id);
}
const taken = (x, z) => oldLimits.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);

// ---------- franja: distancia a la costa en celdas de 10 m (chaflán) ----------
const tiles = new Set();
for (const region of REGIONS) {
  const ix0 = Math.floor((region.minX - far.x0) / FAR_STEP), ix1 = Math.ceil((region.maxX - far.x0) / FAR_STEP);
  const iz0 = Math.floor((region.minZ - far.z0) / FAR_STEP), iz1 = Math.ceil((region.maxZ - far.z0) / FAR_STEP);
  const w = ix1 - ix0 + 1, hgt = iz1 - iz0 + 1;
  const dist = new Float32Array(w * hgt).fill(1e9);
  for (const [a, b] of coastSegments) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4) + 1;
    for (let k = 0; k <= n; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n;
      const i = Math.round((x - far.x0) / FAR_STEP) - ix0, j = Math.round((z - far.z0) / FAR_STEP) - iz0;
      if (i >= 0 && j >= 0 && i < w && j < hgt) dist[j * w + i] = 0;
    }
  }
  const D = FAR_STEP, DD = FAR_STEP * Math.SQRT2;
  for (let j = 0; j < hgt; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i;
    let v = dist[k];
    if (i > 0) v = Math.min(v, dist[k - 1] + D);
    if (j > 0) { v = Math.min(v, dist[k - w] + D); if (i > 0) v = Math.min(v, dist[k - w - 1] + DD); if (i < w - 1) v = Math.min(v, dist[k - w + 1] + DD); }
    dist[k] = v;
  }
  for (let j = hgt - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) {
    const k = j * w + i;
    let v = dist[k];
    if (i < w - 1) v = Math.min(v, dist[k + 1] + D);
    if (j < hgt - 1) { v = Math.min(v, dist[k + w] + D); if (i < w - 1) v = Math.min(v, dist[k + w + 1] + DD); if (i > 0) v = Math.min(v, dist[k + w - 1] + DD); }
    dist[k] = v;
  }
  for (let j = 0; j < hgt; j++) for (let i = 0; i < w; i++) {
    const d = dist[j * w + i];
    if (d > INLAND) continue;
    const x = far.x0 + (ix0 + i) * FAR_STEP, z = far.z0 + (iz0 + j) * FAR_STEP;
    if (x < region.minX || x > region.maxX || z < region.minZ || z > region.maxZ) continue;
    const land = elevation(x, z) >= SEA_BELOW;
    if (!land && d > OFFSHORE) continue;
    const tx = Math.floor((x - TILE_X0) / TILE), tz = Math.floor((z - TILE_Z0) / TILE);
    const cx = TILE_X0 + (tx + 0.5) * TILE, cz = TILE_Z0 + (tz + 0.5) * TILE;
    if (taken(cx, cz)) continue;
    tiles.add(tx + ',' + tz);
  }
}

// Teselas en recuadros: tramos seguidos por filas y, después, filas iguales una encima de otra.
const byRow = new Map();
for (const key of tiles) { const [tx, tz] = key.split(',').map(Number); if (!byRow.has(tz)) byRow.set(tz, []); byRow.get(tz).push(tx); }
let runs = [];
for (const [tz, xs] of byRow) {
  xs.sort((a, b) => a - b);
  let start = xs[0], prev = xs[0];
  for (const tx of [...xs.slice(1), Infinity]) {
    if (tx === prev + 1) { prev = tx; continue; }
    runs.push({ a: start, b: prev, z0: tz, z1: tz });
    start = prev = tx;
  }
}
runs.sort((p, q) => p.a - q.a || p.b - q.b || p.z0 - q.z0);
const merged = [];
for (const r of runs) {
  const last = merged.at(-1);
  if (last && last.a === r.a && last.b === r.b && last.z1 + 1 === r.z0) last.z1 = r.z0;
  else merged.push({ ...r });
}
const BOXES = merged.map((r) => ({ minX: TILE_X0 + r.a * TILE, maxX: TILE_X0 + (r.b + 1) * TILE, minZ: TILE_Z0 + r.z0 * TILE, maxZ: TILE_Z0 + (r.z1 + 1) * TILE }));
const inBox = (b, [x, z]) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;
const inside = (p) => BOXES.some((b) => inBox(b, p));

// ---------- relieve de las teselas ----------
const relief = [];
let land = 0;
for (const key of tiles) {
  const [tx, tz] = key.split(',').map(Number);
  const x0 = TILE_X0 + tx * TILE, z0 = TILE_Z0 + tz * TILE;
  const ia = Math.ceil((x0 - FAR_STEP - far.x0) / FAR_STEP), ib = Math.floor((x0 + TILE + FAR_STEP - far.x0) / FAR_STEP);
  const ja = Math.ceil((z0 - FAR_STEP - far.z0) / FAR_STEP), jb = Math.floor((z0 + TILE + FAR_STEP - far.z0) / FAR_STEP);
  for (let iz = ja; iz <= jb; iz++) for (let ix = ia; ix <= ib; ix++) {
    const x = far.x0 + ix * FAR_STEP, z = far.z0 + iz * FAR_STEP;
    if (taken(x, z)) continue;
    const y = elevation(x, z);
    let v = y < SEA_BELOW ? SEA : Math.max(MIN_LAND, Math.round(y * 10));
    const side = coastSide(x, z);
    if (side) v = side.land ? (v === SEA ? 25 : v) : SEA;
    relief.push([ix, iz, v]);
  }
}
// Sin duplicados (las teselas vecinas comparten el borde).
const cellMap = new Map();
for (const c of relief) cellMap.set(c[0] + ',' + c[1], c);
const cells = [...cellMap.values()];
for (const c of cells) if (c[2] !== SEA) land++;

// ---------- calles y edificios ----------
const dedupe = (pts) => pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
const roundPoints = (pts) => dedupe(pts.map(([x, z]) => [r1(x), r1(z)]));
const ringArea = (r) => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
function cleanRing(pts) {
  const r = roundPoints(pts);
  while (r.length > 1 && r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]) r.pop();
  return r.length >= 3 && ringArea(r) > 0.5 ? r : null;
}
function clipLine(pts, box) {
  const pieces = [];
  let current = null;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i];
    const dx = pts[i + 1][0] - ax, dz = pts[i + 1][1] - az;
    let t0 = 0, t1 = 1, visible = true;
    for (const [p, q] of [[-dx, ax - box.minX], [dx, box.maxX - ax], [-dz, az - box.minZ], [dz, box.maxZ - az]]) {
      if (p === 0) visible &&= q >= 0;
      else if (p < 0) t0 = Math.max(t0, q / p);
      else t1 = Math.min(t1, q / p);
    }
    if (!visible || t0 > t1) { current = null; continue; }
    if (!current || t0 > 0) pieces.push((current = [[ax + t0 * dx, az + t0 * dz]]));
    current.push([ax + t1 * dx, az + t1 * dz]);
    if (t1 < 1) current = null;
  }
  return pieces.map(roundPoints).filter((p) => p.length >= 2);
}
const isClosed = (pts) => pts.length > 3 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 0.01;
const number = (value) => { const n = parseFloat(String(value ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : null; };
const yes = (value) => value !== undefined && value !== 'no';
const centroid = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const WIDTHS = {
  motorway: 11, trunk: 10, primary: 10, secondary: 9, tertiary: 8, unclassified: 6, residential: 6,
  motorway_link: 6, trunk_link: 6, primary_link: 6, secondary_link: 6, tertiary_link: 5,
  living_street: 5, service: 4, pedestrian: 5, track: 3, cycleway: 2, footway: 2, steps: 2, path: 1.5,
};
const NOT_A_ROAD = new Set(['proposed', 'construction', 'platform', 'elevator', 'corridor', 'razed', 'abandoned', 'ladder', 'bus_stop']);
// Fuera de la ciudad, también las pistas sin nombre: son el camino a las baterías y a las calas.
const FOOT = new Set(['footway', 'path', 'steps', 'cycleway', 'bridleway']);
const keepRoad = (highway, tags) => !FOOT.has(highway) || Boolean(tags.name);
const LOW = new Set(['garage', 'garages', 'shed', 'roof', 'carport', 'hut']);

const roads = [];
const buildings = [];
const seenWays = new Set();
for (const region of REGIONS) {
  const osm = JSON.parse(await readFile(path.join(RAW, region.osm), 'utf8'));
  for (const el of osm.elements) {
    if (el.type !== 'way' || seenWays.has(el.id)) continue;
    seenWays.add(el.id);
    const tags = el.tags ?? {};
    const pts = toPoints(el.geometry);
    if (pts.length < 2) continue;
    const highway = tags.highway;
    if (highway && !NOT_A_ROAD.has(highway) && keepRoad(highway, tags) && !(yes(tags.tunnel) && tags.access === 'no')) {
      const reversed = tags.oneway === '-1';
      const oneway = reversed || ['yes', 'true', '1'].includes(tags.oneway) || (tags.oneway === undefined && (tags.junction === 'roundabout' || highway === 'motorway'));
      const lanes = /^[1-9]\d*$/.test(tags.lanes ?? '') ? Number(tags.lanes) : 0;
      const line = reversed ? [...pts].reverse() : pts;
      for (const box of BOXES) for (const piece of clipLine(line, box)) {
        const wdt = number(tags.width) ?? Math.max(WIDTHS[highway] ?? 4, lanes >= 3 ? lanes * 2.85 + 0.4 : 0);
        const road = { p: piece, w: r1(wdt), k: highway };
        if (tags.name) road.n = tags.name;
        if (oneway) road.o = 1;
        if (['roundabout', 'circular'].includes(tags.junction)) road.r = 1;
        if (lanes) road.lanes = lanes;
        if (yes(tags.bridge)) road.b = 1;
        if (yes(tags.tunnel)) road.t = 1;
        const access = tags.motor_vehicle ?? tags.vehicle ?? tags.access;
        if (['no', 'private', 'destination', 'delivery', 'customers', 'permit'].includes(access)) road.access = access;
        roads.push(road);
      }
      continue;
    }
    if (!yes(tags.building) || !isClosed(pts) || oldIds.has('w' + el.id)) continue;
    const ring = cleanRing(pts);
    if (!ring || !inside(centroid(ring))) continue;
    const levels = number(tags['building:levels']);
    const b = { id: 'w' + el.id, p: ring, h: r1(number(tags.height) ?? (levels ? levels * 3 + 0.5 : LOW.has(tags.building) ? 4 : 10)) };
    if (tags.name) b.n = tags.name;
    buildings.push(b);
  }
}

function rows(list) {
  const out = [];
  for (const [ix, iz, v] of [...list].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
    const row = out.at(-1);
    if (row && row[0] === iz && row[1] + row.length - 2 === ix) row.push(v);
    else out.push([iz, ix, v]);
  }
  return out;
}

// Islas e islotes: contornos cerrados de costa o place=islet/island (src/islotes.js les pone acantilado y rocas).
const islands = coastOsm.elements.filter((e) => e.geometry?.length > 3 && (e.tags?.place === 'islet' || e.tags?.place === 'island' ||
  (e.tags?.natural === 'coastline' && e.geometry[0].lat === e.geometry.at(-1).lat && e.geometry[0].lon === e.geometry.at(-1).lon)))
  .map((e) => ({ id: e.type[0] + e.id, n: e.tags.name, p: toPoints(e.geometry).slice(0, -1).map(([x, z]) => [Math.round(x * 10) / 10, Math.round(z * 10) / 10]) }));

const out = {
  // Índices de celda respecto al origen de la rejilla lejana de cartagena.json (pueden ser negativos);
  // src/map-extension.js ensancha la rejilla. Fuera de la franja no hay dato (0), no mar.
  x0: far.x0, pad: 0,
  limits: BOXES.map((b) => [b.minX, b.maxX, b.minZ, b.maxZ]),
  roads, buildings, tanks: [], stacks: [],
  reliefRows: rows(cells),
  landmarks: [],
  islands,
};
await writeFile(OUT, JSON.stringify(out));
console.log(`costa ampliada: ${BOXES.length} recuadros, ${tiles.size} teselas, ${roads.length} calles, ${buildings.length} edificios, ` +
  `${cells.length} celdas (${land} de tierra), ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`);
