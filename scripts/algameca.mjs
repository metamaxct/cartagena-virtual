// Ampliación de la costa oeste hasta la Algameca (2026-12-16): del borde oeste del centro (x = -1252,4) a x = -3400 y
// de z = 1500 (donde acaba el relieve lejano con datos) a z = 2700, más la franja al sur del centro hasta x = 480
// (la costa de Navidad a la Algameca Chica). Misma forma que scripts/escombreras.mjs, del que sale: descarga OSM y
// el MDT05 del IGN a raw/ y escribe data/algameca.json, que src/map-extension.js añade al mapa.
//   node scripts/algameca.mjs
import { access, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { FAR_STEP, ORIGIN, RAW, ROOT } from './config.mjs';

const KX = Math.cos((ORIGIN.lat * Math.PI) / 180) * 111320;
const KZ = 110574;
const r1 = (v) => Math.round(v * 10) / 10 || 0;
const project = (lat, lon) => [(lon - ORIGIN.lon) * KX, -(lat - ORIGIN.lat) * KZ];
const unproject = (x, z) => [ORIGIN.lat - z / KZ, ORIGIN.lon + x / KX];

// Dos recuadros: el valle y la dársena al este del mapa, y al sur de Cala Cortina la explanada del puerto
// (ganada al mar) con la isla de Escombreras, que llega hasta x = 480. No pisan el centro ni avance-costa.
export const BOXES = [
  { minX: -3400, maxX: -1252.4, minZ: 1500, maxZ: 2700 },
  { minX: -1252.4, maxX: 480, minZ: 2100.9, maxZ: 2700 },
];
const BOX = { minX: -3400, maxX: 480, minZ: 1500, maxZ: 2700 }; // el que los abarca
const [north, west] = unproject(BOX.minX, BOX.minZ);
const [south, east] = unproject(BOX.maxX, BOX.maxZ);
const PAD = 0.001;
const SEA = -40;
const MIN_LAND = 8;
const SEA_BELOW = 0.4; // m: el MDT05 da 0 (o nada) en el mar

const UA = 'cartagena-driver-prototype';
const OSM_FILE = path.join(RAW, 'osm-algameca.json');
const DEM_FILE = path.join(RAW, 'dem-algameca.asc');
const OUT = path.join(ROOT, 'data', 'algameca.json');

const query = `[out:json][timeout:180][bbox:${south},${west},${north},${east}];
(
  way["highway"];
  way["building"];
  relation["building"]["type"="multipolygon"];
  way["man_made"~"^(storage_tank|silo|chimney|pier|breakwater|crane|tower|lighthouse)$"];
  node["man_made"~"^(storage_tank|silo|chimney|crane|tower|lighthouse)$"];
  node["historic"];
  way["historic"];
);
out geom;`;
const demUrl = 'https://servicios.idee.es/wcs-inspire/mdt?service=WCS&version=2.0.1&request=GetCoverage&coverageId=Elevacion4258_5' +
  `&subset=lat(${(south - PAD).toFixed(6)},${(north + PAD).toFixed(6)})&subset=long(${(west - PAD).toFixed(6)},${(east + PAD).toFixed(6)})` +
  '&format=application/asc';

async function cached(file, url, init) {
  if (await access(file).then(() => true, () => false)) return readFile(file, 'utf8');
  console.log('descarga', path.basename(file));
  const res = await fetch(url, { ...init, headers: { 'User-Agent': UA }, redirect: 'error', signal: AbortSignal.timeout(240000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} en ${url.slice(0, 80)}`);
  const text = await res.text();
  await writeFile(file + '.part', text);
  await rename(file + '.part', file);
  return text;
}

function loadDem(text) {
  const header = {};
  const values = [];
  for (const line of text.slice(text.indexOf('ncols')).split(/\r?\n/)) {
    const tokens = line.trim().split(/\s+/);
    if (/^[a-z_]+$/i.test(tokens[0])) header[tokens[0].toLowerCase()] = Number(tokens[1]);
    else if (tokens[0].startsWith('--')) break;
    else if (tokens[0]) for (const t of tokens) values.push(Number(t));
  }
  const { ncols, nrows } = header;
  const dLon = header.dx ?? header.cellsize;
  const dLat = header.dy ?? header.cellsize;
  if (values.length !== ncols * nrows) throw new Error(`el relieve trae ${values.length} valores, no ${ncols * nrows}`);
  const cell = (x, y) => {
    const v = values[y * ncols + x];
    return v === header.nodata_value || !(v > -100 && v < 4000) ? 0 : v;
  };
  return (lat, lon) => {
    const cx = Math.max(0, Math.min(ncols - 1, (lon - header.xllcorner) / dLon - 0.5));
    const cy = Math.max(0, Math.min(nrows - 1, (header.yllcorner + nrows * dLat - lat) / dLat - 0.5));
    const x0 = Math.floor(cx), y0 = Math.floor(cy);
    const x1 = Math.min(x0 + 1, ncols - 1), y1 = Math.min(y0 + 1, nrows - 1);
    const tx = cx - x0, ty = cy - y0;
    return (cell(x0, y0) * (1 - tx) + cell(x1, y0) * tx) * (1 - ty) + (cell(x0, y1) * (1 - tx) + cell(x1, y1) * tx) * ty;
  };
}

// ---------- geometría ----------
const dedupe = (pts) => pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
const roundPoints = (pts) => dedupe(pts.map(([x, z]) => [r1(x), r1(z)]));
const ringArea = (r) => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
function cleanRing(pts) {
  const r = roundPoints(pts);
  while (r.length > 1 && r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]) r.pop();
  return r.length >= 3 && ringArea(r) > 0.5 ? r : null;
}
function clipLine(pts, box = BOX) {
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
const inBox = (b, [x, z]) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;
const inside = (p) => BOXES.some((b) => inBox(b, p));
const clipLines = (pts) => BOXES.flatMap((b) => clipLine(pts, b));
const toPoints = (geometry) => (geometry ?? []).filter(Boolean).map((g) => project(g.lat, g.lon));
const isClosed = (pts) => pts.length > 3 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 0.01;
const number = (value) => {
  const n = parseFloat(String(value ?? '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
};
const yes = (value) => value !== undefined && value !== 'no';
const centroid = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);

// Las mismas anchuras que scripts/build.mjs; fuera del centro solo las sendas con nombre.
const WIDTHS = {
  motorway: 11, trunk: 10, primary: 10, secondary: 9, tertiary: 8, unclassified: 6, residential: 6,
  motorway_link: 6, trunk_link: 6, primary_link: 6, secondary_link: 6, tertiary_link: 5,
  living_street: 5, service: 4, pedestrian: 5, track: 3, cycleway: 2, footway: 2, steps: 2, path: 1.5,
};
const NOT_A_ROAD = new Set(['proposed', 'construction', 'platform', 'elevator', 'corridor', 'razed', 'abandoned', 'ladder', 'bus_stop']);
const FOOT = new Set(['footway', 'path', 'steps', 'cycleway', 'track', 'bridleway']);
const keepRoad = (highway, tags) => !FOOT.has(highway) || highway === 'pedestrian' || Boolean(tags.name);
const LOW = new Set(['garage', 'garages', 'shed', 'roof', 'carport', 'hut']);
const TANK = /^(storage_tank|silo)$/;

const osm = JSON.parse(await cached(OSM_FILE, 'https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: query }) }));
const elevation = loadDem(await cached(DEM_FILE, demUrl));

const roads = [];
const buildings = [];
const tanks = [];
const stacks = [];
const seen = new Set();
for (const el of osm.elements) {
  const tags = el.tags ?? {};
  if (el.type === 'node') {
    const p = project(el.lat, el.lon);
    if (!inside(p)) continue;
    if (TANK.test(tags.man_made)) tanks.push({ x: r1(p[0]), z: r1(p[1]), r: r1((number(tags.diameter) ?? 14) / 2), h: r1(number(tags.height) ?? 12) });
    else if (tags.man_made === 'chimney') stacks.push({ x: r1(p[0]), z: r1(p[1]), h: r1(number(tags.height) ?? 80) });
    continue;
  }
  if (el.type === 'relation') {
    if (!yes(tags.building)) continue;
    const outer = el.members?.find((m) => m.role === 'outer' && m.geometry);
    const ring = outer && cleanRing(toPoints(outer.geometry));
    if (!ring || !inside(centroid(ring))) continue;
    const holes = el.members.filter((m) => m.role === 'inner' && m.geometry).map((m) => cleanRing(toPoints(m.geometry))).filter(Boolean);
    for (const m of el.members) if (m.type === 'way') seen.add(m.ref);
    const b = { id: 'r' + el.id, p: ring, h: r1(number(tags.height) ?? (number(tags['building:levels']) ? number(tags['building:levels']) * 3 + 0.5 : 10)) };
    if (holes.length) b.holes = holes;
    if (tags.name) b.n = tags.name;
    buildings.push(b);
  }
}
for (const el of osm.elements) {
  if (el.type !== 'way' || seen.has(el.id)) continue;
  const tags = el.tags ?? {};
  const pts = toPoints(el.geometry);
  if (pts.length < 2) continue;
  const highway = tags.highway;
  if (highway && !NOT_A_ROAD.has(highway) && keepRoad(highway, tags) && !(yes(tags.tunnel) && tags.access === 'no')) {
    const reversed = tags.oneway === '-1';
    const oneway = reversed || ['yes', 'true', '1'].includes(tags.oneway) || (tags.oneway === undefined && (tags.junction === 'roundabout' || highway === 'motorway'));
    const lanes = /^[1-9]\d*$/.test(tags.lanes ?? '') ? Number(tags.lanes) : 0;
    for (const piece of clipLines(reversed ? [...pts].reverse() : pts)) {
      const w = number(tags.width) ?? Math.max(WIDTHS[highway] ?? 4, lanes >= 3 ? lanes * 2.85 + 0.4 : 0);
      const road = { p: piece, w: r1(w), k: highway };
      if (tags.name) road.n = tags.name;
      if (oneway) road.o = 1;
      if (['roundabout', 'circular'].includes(tags.junction)) road.r = 1;
      if (lanes) road.lanes = lanes;
      if (yes(tags.bridge)) road.b = 1;
      if (yes(tags.tunnel)) road.t = tags.tunnel === 'building_passage' ? 2 : 1;
      const access = tags.motor_vehicle ?? tags.vehicle ?? tags.access;
      if (['no', 'private', 'destination', 'delivery', 'customers', 'permit'].includes(access)) road.access = access;
      roads.push(road);
    }
  }
  if (!isClosed(pts)) {
    if (tags.man_made === 'chimney') { const [x, z] = centroid(pts); if (inside([x, z])) stacks.push({ x: r1(x), z: r1(z), h: r1(number(tags.height) ?? 80) }); }
    continue;
  }
  const ring = cleanRing(pts);
  if (!ring) continue;
  const [cx, cz] = centroid(ring);
  if (!inside([cx, cz])) continue;
  // Depósitos y silos: cilindros aparte (src/escombreras.js), no bloques con ventanas.
  if (TANK.test(tags.man_made) || tags.building === 'storage_tank' || tags.building === 'silo') {
    const r = Math.sqrt(ringArea(ring) / Math.PI);
    if (r >= 1.5) tanks.push({ x: r1(cx), z: r1(cz), r: r1(r), h: r1(number(tags.height) ?? Math.min(22, Math.max(6, r * 0.75 + 5))) });
    continue;
  }
  if (tags.man_made === 'chimney') { stacks.push({ x: r1(cx), z: r1(cz), h: r1(number(tags.height) ?? 80), r: r1(Math.sqrt(ringArea(ring) / Math.PI)) }); continue; }
  if (!yes(tags.building)) continue;
  const levels = number(tags['building:levels']);
  const b = { id: 'w' + el.id, p: ring, h: r1(number(tags.height) ?? (levels ? levels * 3 + 0.5 : LOW.has(tags.building) ? 4 : 10)) };
  if (tags.name) b.n = tags.name;
  buildings.push(b);
}

// Las pistas que bajan por la rambla de Benipila a la Algameca Chica y siguen por la orilla oeste del caño. Son
// «track» sin nombre y el mapa general las dejó fuera, de modo que al poblado no se llegaba en coche. Salen de los
// OSM ya descargados del oeste (raw/osm-oeste2b.json) y de este recuadro.
const CHICA_TRACKS = new Set([82403734, 82403711, 82403744, 82403712, 82403699, 82403702]);
{
  const added = new Set();
  for (const file of ['osm-oeste2b.json', 'osm-algameca.json']) {
    const data = JSON.parse(await readFile(path.join(RAW, file), 'utf8'));
    for (const el of data.elements) {
      if (el.type !== 'way' || !CHICA_TRACKS.has(el.id) || added.has(el.id)) continue;
      added.add(el.id);
      roads.push({ p: roundPoints(toPoints(el.geometry)), w: 3.5, k: 'track' });
    }
  }
  if (added.size !== CHICA_TRACKS.size) throw new Error(`faltan pistas de la Algameca Chica: ${[...CHICA_TRACKS].filter((id) => !added.has(id))}`);
}

// ---------- relieve en la rejilla lejana (10 m) ----------
const far = JSON.parse(await readFile(path.join(ROOT, 'data', 'cartagena.json'), 'utf8')).far;
if (far.step !== FAR_STEP) throw new Error('la rejilla lejana ha cambiado de paso');
const relief = [];
const ix0 = Math.ceil((BOX.minX - far.x0) / FAR_STEP) - 1;
const ix1 = Math.min(far.nx - 1, Math.floor((BOX.maxX - far.x0) / FAR_STEP) + 1);
const iz0 = Math.ceil((BOX.minZ - far.z0) / FAR_STEP);
// Las celdas del centro y de avance-costa no se tocan.
const taken = [[-1250.1, 1587.6, -1769.2, 2100.9], [-3400, -1252.4, -700, 1495]];
const iz1 = Math.floor((BOX.maxZ - far.z0) / FAR_STEP) + 1;
let land = 0;
for (let iz = iz0; iz <= iz1; iz++) {
  for (let ix = ix0; ix <= ix1; ix++) {
    const x = far.x0 + ix * FAR_STEP, z = far.z0 + iz * FAR_STEP;
    const y = elevation(...unproject(x, z));
    if (taken.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue;
    if (!BOXES.some((b) => x >= b.minX - FAR_STEP && x <= b.maxX + FAR_STEP && z >= b.minZ - FAR_STEP && z <= b.maxZ + FAR_STEP)) continue;
    // La explanada del puerto está a 2-4 m; el mar, a 0 o sin dato.
    const v = y < SEA_BELOW ? SEA : Math.max(MIN_LAND, Math.round(y * 10));
    if (v !== SEA) land++;
    relief.push([ix, iz, v]);
  }
}

// Celdas sueltas de 0,4-3 m en mitad del agua (ruido del MDT sobre el mar): pasan a ser mar.
const cells = new Map(relief.map((c) => [c[0] + ',' + c[1], c]));
for (let pass = 0; pass < 2; pass++) {
  for (const c of relief) {
    if (c[2] === SEA || c[2] >= 30) continue;
    const dry = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) => (cells.get(c[0] + dx + ',' + (c[1] + dz))?.[2] ?? SEA) !== SEA).length;
    if (dry < 2) { c[2] = SEA; land--; }
  }
}

// La línea de costa de OSM manda junto al agua: el MDT05 deja en el mar el espigón de la estación naval de la
// Algameca Grande y no ve el agua de la Algameca Chica, un caño de 30 a 50 m en la desembocadura de la rambla de
// Benipila. A menos de COAST_NEAR m de la costa, cada celda es tierra o mar según el lado de la costa en que cae
// (en OSM la tierra queda a la izquierda). El caño está en un recuadro ya cargado: allí solo se toca el agua.
const COAST_NEAR = 45;
const coastQuery = `[out:json][timeout:90][bbox:37.574,-1.024,37.597,-0.990];way["natural"="coastline"];out geom;`;
const coast = JSON.parse(await cached(path.join(RAW, 'osm-algameca-costa.json'), 'https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: coastQuery }) }));
const coastSegments = coast.elements.flatMap((el) => { const pts = toPoints(el.geometry); return pts.slice(1).map((b, i) => [pts[i], b]); });
function coastSide(x, z) {
  let best = null;
  for (const [a, b] of coastSegments) {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const len2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / len2));
    const d = Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
    if (!best || d < best.d) best = { d, land: (x - a[0]) * dz - (z - a[1]) * dx > 0 };
  }
  return best && best.d < COAST_NEAR ? best : null;
}
const COAST_LAND = 25; // dm: muelles y espigones, a 2,5 m
let coastFixed = 0;
for (const c of relief) {
  const side = coastSide(far.x0 + c[0] * FAR_STEP, far.z0 + c[1] * FAR_STEP);
  if (!side) continue;
  const v = side.land ? (c[2] === SEA ? COAST_LAND : c[2]) : SEA;
  if (v !== c[2]) { c[2] = v; coastFixed++; }
}
const INLET = { minX: -1480, maxX: -1250.2, minZ: 1100, maxZ: 1495 };
for (let iz = Math.ceil((INLET.minZ - far.z0) / FAR_STEP); far.z0 + iz * FAR_STEP <= INLET.maxZ; iz++) {
  for (let ix = Math.ceil((INLET.minX - far.x0) / FAR_STEP); far.x0 + ix * FAR_STEP <= INLET.maxX; ix++) {
    const side = coastSide(far.x0 + ix * FAR_STEP, far.z0 + iz * FAR_STEP);
    if (side && !side.land) { relief.push([ix, iz, SEA]); coastFixed++; }
  }
}
console.log(`costa de OSM: ${coastFixed} celdas corregidas`);

// Costura con el relieve fino del centro (5 m, hasta x 1589,8): la columna lejana que cae justo en su borde
// toma la altura de la rejilla fina, para que no quede un escalón de varios metros en la ladera de San Julián.
{
  const map = JSON.parse(await readFile(path.join(ROOT, 'data', 'cartagena.json'), 'utf8'));
  const { createWorld } = await import('../src/world.js');
  const world = createWorld(map);
  const [fx0, fx1, fz0, fz1] = far.fine;
  let stitched = 0;
  for (const c of relief) {
    const x = far.x0 + c[0] * FAR_STEP, z = far.z0 + c[1] * FAR_STEP;
    let y = null;
    if (x <= fx0 && x > fx0 - FAR_STEP && z >= fz0 && z <= fz1) y = world.heightAt(fx0 + 0.01, z);
    else if (z >= fz1 && z < fz1 + FAR_STEP && x >= fx0 && x <= fx1) y = world.heightAt(x, fz1 - 0.01);
    if (y === null) continue;
    c[2] = y < SEA_BELOW ? SEA : Math.max(MIN_LAND, Math.round(y * 10));
    stitched++;
  }
  console.log(`costura con el centro: ${stitched} celdas`);
}

// El MDT05 deja sin dato la columna de x = -1260 (borde de su hoja): sale «mar» entre dos laderas de 20-30 m y
// en el juego se ve una zanja con agua. Una celda de mar con tierra alta a los dos lados toma la media de ellos.
{
  const byKey = new Map(relief.map((c) => [c[0] + ',' + c[1], c]));
  const value = (ix, iz) => byKey.get(ix + ',' + iz)?.[2] ?? far.h[iz * far.nx + ix];
  let filled = 0;
  for (const c of relief) {
    if (c[2] !== SEA || coastSide(far.x0 + c[0] * FAR_STEP, far.z0 + c[1] * FAR_STEP)?.land === false) continue;
    // Huecos de una o dos celdas: tierra alta a un lado y al otro, en fila o en columna.
    for (const [dx, dz] of [[1, 0], [0, 1]]) {
      const pairs = [[1, 1], [1, 2], [2, 1]].map(([m, n]) => [value(c[0] - dx * m, c[1] - dz * m), value(c[0] + dx * n, c[1] + dz * n)]);
      const hit = pairs.find(([a, b]) => a >= 20 && b >= 20);
      if (hit) { c[2] = Math.round((hit[0] + hit[1]) / 2); filled++; break; }
    }
  }
  console.log(`huecos del MDT rellenados: ${filled}`);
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

const out = {
  limits: BOXES.map((b) => [b.minX, b.maxX, b.minZ, b.maxZ]),
  roads, buildings, tanks, stacks,
  // El relieve por filas: [iz, primera ix, valores...], para no repetir los índices de cada celda.
  reliefRows: rows(relief),
  landmarks: [],
};
await writeFile(OUT, JSON.stringify(out));
console.log(`algameca: ${roads.length} calles, ${buildings.length} edificios, ${tanks.length} depósitos, ${stacks.length} chimeneas, ` +
  `${relief.length} celdas (${land} de tierra), ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`);
