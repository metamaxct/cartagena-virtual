// Ampliación de los barrios del norte (2026-12-16): Barrio Peral, San Félix, Los Barreros, Los Dolores, La Vereda,
// Hispanoamérica, California, Los Gabatos, San Cristóbal, Molino Derribado, Polígono de Santa Ana, Santa Ana y
// Ventorrillos, además de Vista Alegre y El Porche al este. Se dibujan las teselas de 100 m con edificios y 200 m
// alrededor. Calles, parques y edificios de OSM; donde OSM no tiene edificios, las partes del Catastro (plantas
// sobre rasante). Relieve del MDT05 del IGN.
//   python -I scripts/catastro-partes.py raw/catastro raw/catastro-partes.json
//   node scripts/barrios.mjs
// Necesita en raw/: osm-barrios.json, osm-barrios-este.json (calles, edificios y ocio de OSM),
// dem-barrios.asc, dem-ruta-este.asc (MDT05) y catastro-partes.json.
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { FAR_STEP, RAW, ROOT } from './config.mjs';
import { buildingOf, centroid, fillBuildings, elevationFrom, loadedState, rawJson, readJson, roadsOf, rows, snapBoxes, tilesToBoxes, toPoints, r1 } from './ampliacion-lib.mjs';

const TILE = 100;
const TILE_X0 = -3400, TILE_Z0 = -2400; // bordes de los recuadros que ya había
const NEAR = 2; // teselas alrededor de las que tienen edificios
const MIN_PARTS = 2;
const MIN_LAND = 8;
const REGIONS = [
  { minX: -3800, maxX: 1700, minZ: -8000, maxZ: -2400 },
  { minX: 2800, maxX: 4500, minZ: -1900, maxZ: -300 },
];
const OUT = path.join(ROOT, 'data', 'barrios.json');

const state = await loadedState(['avance-costa.json', 'escombreras.json', 'algameca.json', 'costa-ampliada.json']);
const far = state.far;
if (far.step !== FAR_STEP) throw new Error('la rejilla lejana ha cambiado de paso');
const elevation = await elevationFrom(['dem-barrios.asc', 'dem-ruta-este.asc']);
const inRegion = (x, z) => REGIONS.some((r) => x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ);

const sources = ['osm-barrios.json', 'osm-barrios-este.json'].filter((f) => existsSync(path.join(RAW, f)));
const elements = [];
const seen = new Set();
for (const f of sources) for (const el of (await rawJson(f)).elements) {
  const key = el.type + el.id;
  if (!seen.has(key)) { seen.add(key); elements.push(el); }
}
const catastro = await readJson(path.join(RAW, 'catastro-partes.json'));

// ---------- teselas ----------
const tileOf = (x, z) => [Math.floor((x - TILE_X0) / TILE), Math.floor((z - TILE_Z0) / TILE)];
const counts = new Map();
const count = (x, z) => { if (!inRegion(x, z)) return; const k = tileOf(x, z).join(','); counts.set(k, (counts.get(k) ?? 0) + 1); };
const osmBuildings = elements.map(buildingOf).filter(Boolean);
for (const b of osmBuildings) count(...centroid(b.p));
for (const part of catastro) count(...centroid(part.p));
const tiles = new Set();
for (const [key, n] of counts) {
  if (n < MIN_PARTS) continue;
  const [tx, tz] = key.split(',').map(Number);
  for (let i = -NEAR; i <= NEAR; i++) for (let j = -NEAR; j <= NEAR; j++) {
    const cx = TILE_X0 + (tx + i + 0.5) * TILE, cz = TILE_Z0 + (tz + j + 0.5) * TILE;
    if (inRegion(cx, cz) && !state.taken(cx, cz) && elevation(cx, cz) !== null) tiles.add(tx + i + ',' + (tz + j));
  }
}
// Huecos de una o dos teselas rodeados de barrio: también.
for (let pass = 0; pass < 2; pass++) {
  const add = [];
  for (const key of tiles) {
    const [tx, tz] = key.split(',').map(Number);
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = tx + i + ',' + (tz + j);
      if (tiles.has(k)) continue;
      const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => tiles.has(tx + i + a + ',' + (tz + j + b))).length;
      const cx = TILE_X0 + (tx + i + 0.5) * TILE, cz = TILE_Z0 + (tz + j + 0.5) * TILE;
      if (around >= 3 && inRegion(cx, cz) && !state.taken(cx, cz) && elevation(cx, cz) !== null) add.push(k);
    }
  }
  for (const k of add) tiles.add(k);
}
const BOXES = snapBoxes(tilesToBoxes(tiles, TILE, TILE_X0, TILE_Z0), state.limits, TILE);
const inside = ([x, z]) => BOXES.some((b) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ);

// ---------- relieve (rejilla lejana, 10 m) ----------
const cellMap = new Map();
for (const key of tiles) {
  const [tx, tz] = key.split(',').map(Number);
  const x0 = TILE_X0 + tx * TILE, z0 = TILE_Z0 + tz * TILE;
  const ia = Math.ceil((x0 - FAR_STEP - far.x0) / FAR_STEP), ib = Math.floor((x0 + TILE + FAR_STEP - far.x0) / FAR_STEP);
  const ja = Math.ceil((z0 - FAR_STEP - far.z0) / FAR_STEP), jb = Math.floor((z0 + TILE + FAR_STEP - far.z0) / FAR_STEP);
  for (let iz = ja; iz <= jb; iz++) for (let ix = ia; ix <= ib; ix++) {
    const x = far.x0 + ix * FAR_STEP, z = far.z0 + iz * FAR_STEP;
    if (state.taken(x, z)) continue;
    const y = elevation(x, z);
    if (y === null) continue;
    cellMap.set(ix + ',' + iz, [ix, iz, Math.max(MIN_LAND, Math.round(y * 10))]);
  }
}
const cells = [...cellMap.values()];

// ---------- calles, parques y edificios ----------
const roads = [];
const areas = [];
const buildings = [];
for (const el of elements) {
  if (el.type !== 'way') continue;
  const tags = el.tags ?? {};
  if (tags.highway) { for (const r of roadsOf(el, BOXES)) { delete r.osm; roads.push(r); } continue; }
  if ((tags.leisure === 'park' || tags.leisure === 'garden') && el.geometry?.length > 3) {
    const ring = toPoints(el.geometry).slice(0, -1).map(([x, z]) => [r1(x), r1(z)]);
    if (ring.length >= 3 && inside(centroid(ring))) areas.push({ k: 'park', p: ring, ...(tags.name ? { n: tags.name } : {}) });
  }
}
const { buildings: built, fromCatastro } = fillBuildings(osmBuildings, catastro, inside, state.ids);
buildings.push(...built);

const out = {
  x0: far.x0, z0: far.z0, pad: 0,
  limits: BOXES.map((b) => [b.minX, b.maxX, b.minZ, b.maxZ]),
  roads, buildings, areas, tanks: [], stacks: [],
  reliefRows: rows(cells),
  landmarks: [],
};
await writeFile(OUT, JSON.stringify(out));
console.log(`barrios: ${BOXES.length} recuadros, ${tiles.size} teselas, ${roads.length} calles, ${buildings.length} edificios ` +
  `(${fromCatastro} del Catastro), ${areas.length} parques, ${cells.length} celdas, ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`);
