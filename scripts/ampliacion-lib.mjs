// Piezas comunes a las ampliaciones por teselas (barrios.mjs, rutas.mjs): proyección, relieve del MDT05,
// recorte de calles y edificios de OSM a recuadros y paso de teselas a recuadros.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ORIGIN, RAW, ROOT } from './config.mjs';

export const KX = Math.cos((ORIGIN.lat * Math.PI) / 180) * 111320;
export const KZ = 110574;
export const r1 = (v) => Math.round(v * 10) / 10 || 0;
export const project = (lat, lon) => [(lon - ORIGIN.lon) * KX, -(lat - ORIGIN.lat) * KZ];
export const unproject = (x, z) => [ORIGIN.lat - z / KZ, ORIGIN.lon + x / KX];
export const toPoints = (geometry) => (geometry ?? []).filter(Boolean).map((g) => project(g.lat, g.lon));
export const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
export const rawJson = (name) => readJson(path.join(RAW, name));

export function loadDem(text) {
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
  // Margen de 3 celdas: en el borde el MDT trae a veces una fila vacía.
  const m = 3 * dLat;
  return { at, covers: (lat, lon) => lat >= south + m && lat <= north - m && lon >= west + m && lon <= east - m };
}

// El relieve en (x, z) del primer MDT que lo cubre; null si ninguno.
export async function elevationFrom(files) {
  const dems = [];
  for (const f of files) dems.push(loadDem(await readFile(path.join(RAW, f), 'utf8')));
  return (x, z) => {
    const [lat, lon] = unproject(x, z);
    const d = dems.find((dem) => dem.covers(lat, lon));
    return d ? d.at(lat, lon) : null;
  };
}

// Recuadros ya dibujados (mapa base y ampliaciones anteriores) e ids de sus edificios.
export async function loadedState(extensions) {
  const base = await readJson(path.join(ROOT, 'data', 'cartagena.json'));
  const limits = [...base.limits];
  const ids = new Set(base.buildings.map((b) => b.id));
  for (const f of extensions) {
    const ext = await readJson(path.join(ROOT, 'data', f));
    limits.push(...ext.limits);
    for (const b of ext.buildings) ids.add(b.id);
  }
  return { base, far: base.far, limits, ids, taken: (x, z) => limits.some(([a, b, c, d]) => x > a && x < b && z > c && z < d) };
}

// Teselas («tx,tz») a recuadros: tramos seguidos por filas y, después, filas iguales una encima de otra.
export function tilesToBoxes(tiles, tile, x0, z0) {
  const byRow = new Map();
  for (const key of tiles) { const [tx, tz] = key.split(',').map(Number); if (!byRow.has(tz)) byRow.set(tz, []); byRow.get(tz).push(tx); }
  const runs = [];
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
  return merged.map((r) => ({ minX: x0 + r.a * tile, maxX: x0 + (r.b + 1) * tile, minZ: z0 + r.z0 * tile, maxZ: z0 + (r.z1 + 1) * tile }));
}

const dedupe = (pts) => pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
export const roundPoints = (pts) => dedupe(pts.map(([x, z]) => [r1(x), r1(z)]));
const ringArea = (r) => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
export function cleanRing(pts) {
  const r = roundPoints(pts);
  while (r.length > 1 && r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]) r.pop();
  return r.length >= 3 && ringArea(r) > 0.5 ? r : null;
}
export function clipLine(pts, box) {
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
export const isClosed = (pts) => pts.length > 3 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 0.01;
export const number = (value) => { const n = parseFloat(String(value ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : null; };
export const yes = (value) => value !== undefined && value !== 'no';
export const centroid = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
export const WIDTHS = {
  motorway: 11, trunk: 10, primary: 10, secondary: 9, tertiary: 8, unclassified: 6, residential: 6, road: 6,
  motorway_link: 6, trunk_link: 6, primary_link: 6, secondary_link: 6, tertiary_link: 5,
  living_street: 5, service: 4, pedestrian: 5, track: 3, cycleway: 2, footway: 2, steps: 2, path: 1.5,
};
const NOT_A_ROAD = new Set(['proposed', 'construction', 'platform', 'elevator', 'corridor', 'razed', 'abandoned', 'ladder', 'bus_stop']);
const FOOT = new Set(['footway', 'path', 'steps', 'cycleway', 'bridleway']);
const LOW = new Set(['garage', 'garages', 'shed', 'roof', 'carport', 'hut']);

// Una vía de OSM como calles del juego, recortada a los recuadros.
export function roadsOf(el, boxes, { keepFoot = (tags) => Boolean(tags.name) } = {}) {
  const tags = el.tags ?? {};
  const highway = tags.highway;
  if (!highway || NOT_A_ROAD.has(highway) || (FOOT.has(highway) && !keepFoot(tags)) || (yes(tags.tunnel) && tags.access === 'no')) return [];
  const pts = toPoints(el.geometry);
  if (pts.length < 2) return [];
  const reversed = tags.oneway === '-1';
  const oneway = reversed || ['yes', 'true', '1'].includes(tags.oneway) || (tags.oneway === undefined && (tags.junction === 'roundabout' || highway === 'motorway'));
  const lanes = /^[1-9]\d*$/.test(tags.lanes ?? '') ? Number(tags.lanes) : 0;
  const line = reversed ? [...pts].reverse() : pts;
  const out = [];
  for (const box of boxes) for (const piece of clipLine(line, box)) {
    const wdt = number(tags.width) ?? Math.max(WIDTHS[highway] ?? 4, lanes >= 3 ? lanes * 2.85 + 0.4 : 0);
    const road = { p: piece, w: r1(wdt), k: highway };
    if (tags.name) road.n = tags.name;
    if (tags.ref) road.ref = tags.ref;
    if (oneway) road.o = 1;
    if (['roundabout', 'circular'].includes(tags.junction)) road.r = 1;
    if (lanes) road.lanes = lanes;
    if (yes(tags.bridge)) road.b = 1;
    if (yes(tags.tunnel)) road.t = 1;
    const access = tags.motor_vehicle ?? tags.vehicle ?? tags.access;
    if (['no', 'private', 'destination', 'delivery', 'customers', 'permit'].includes(access)) road.access = access;
    road.osm = el.id;
    out.push(road);
  }
  return out;
}

// Un edificio de OSM (vía cerrada) o null.
export function buildingOf(el) {
  const tags = el.tags ?? {};
  if (el.type !== 'way' || !yes(tags.building)) return null;
  const pts = toPoints(el.geometry);
  if (!isClosed(pts)) return null;
  const ring = cleanRing(pts);
  if (!ring) return null;
  const levels = number(tags['building:levels']);
  const b = { id: 'w' + el.id, p: ring, h: r1(number(tags.height) ?? (levels ? levels * 3 + 0.5 : LOW.has(tags.building) ? 4 : 10)) };
  if (tags.name) b.n = tags.name;
  return b;
}

// Relieve en filas ([iz, ix0, v0, v1, ...]) a partir de celdas [ix, iz, v].
export function rows(list) {
  const out = [];
  for (const [ix, iz, v] of [...list].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
    const row = out.at(-1);
    if (row && row[0] === iz && row[1] + row.length - 2 === ix) row.push(v);
    else out.push([iz, ix, v]);
  }
  return out;
}

const pointInRing = (x, z, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
};

// Edificios de OSM con el centro dentro (y no cargados ya) y, donde OSM no tiene, las partes del Catastro.
export function fillBuildings(osmBuildings, catastro, inside, oldIds, prefix = 'c') {
  const BUCKET = 50;
  const buckets = new Map();
  const out = [];
  for (const b of osmBuildings) {
    if (oldIds.has(b.id) || !inside(centroid(b.p))) continue;
    out.push(b);
    const xs = b.p.map((p) => p[0]), zs = b.p.map((p) => p[1]);
    for (let i = Math.floor(Math.min(...xs) / BUCKET); i <= Math.floor(Math.max(...xs) / BUCKET); i++)
      for (let j = Math.floor(Math.min(...zs) / BUCKET); j <= Math.floor(Math.max(...zs) / BUCKET); j++) {
        const k = i + ',' + j;
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(b.p);
      }
  }
  const covered = (x, z) => (buckets.get(Math.floor(x / BUCKET) + ',' + Math.floor(z / BUCKET)) ?? []).some((ring) => pointInRing(x, z, ring));
  let fromCatastro = 0;
  catastro.forEach((part, i) => {
    const c = centroid(part.p);
    if (!inside(c) || ringArea(part.p) < 8 || covered(...c) || part.p.some(([x, z]) => covered(x, z))) return;
    out.push({ id: prefix + i, p: part.p, h: r1(part.f * 3 + 0.5) });
    fromCatastro++;
  });
  return { buildings: out, fromCatastro };
}

// Los recuadros nuevos van en teselas alineadas a una rejilla; los del mapa base no siempre caen en ella y quedan
// huecos de menos de una tesela entre unos y otros (calles cortadas). Cada lado de un recuadro nuevo que quede a
// menos de `gap` m de un recuadro ya dibujado, frente a frente, se estira hasta tocarlo.
export function snapBoxes(boxes, oldLimits, gap) {
  for (const b of boxes) for (const [minX, maxX, minZ, maxZ] of oldLimits) {
    const facingZ = Math.min(b.maxZ, maxZ) - Math.max(b.minZ, minZ) > 0;
    const facingX = Math.min(b.maxX, maxX) - Math.max(b.minX, minX) > 0;
    if (facingZ && b.minX - maxX > 0 && b.minX - maxX < gap) b.minX = maxX;
    if (facingZ && minX - b.maxX > 0 && minX - b.maxX < gap) b.maxX = minX;
    if (facingX && b.minZ - maxZ > 0 && b.minZ - maxZ < gap) b.minZ = maxZ;
    if (facingX && minZ - b.maxZ > 0 && minZ - b.maxZ < gap) b.maxZ = minZ;
  }
  return boxes;
}
