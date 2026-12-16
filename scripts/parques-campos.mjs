// Parques y campos de fútbol de OSM en todo lo dibujado (2026-12-16) -> data/parques-campos.json.
//  - areas: parques y jardines (leisure=park|garden) que aún no estaban en el mapa ni en sus ampliaciones.
//  - campos: pistas con sport=soccer (también las polideportivas que lo incluyen), con su superficie de OSM.
// src/campos.js allana el terreno bajo cada campo y dibuja el césped, las líneas, las porterías y la valla.
//   node scripts/parques-campos.mjs     (después de barrios.mjs y rutas.mjs)
// Necesita raw/osm-parques-campos.json (nwr[leisure~park|garden|pitch|stadium] de toda la comarca).
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './config.mjs';
import { centroid, r1, rawJson, readJson, toPoints } from './ampliacion-lib.mjs';

const EXTENSIONS = ['avance-costa.json', 'escombreras.json', 'algameca.json', 'costa-ampliada.json', 'barrios.json', 'rutas.json'];
const OUT = path.join(ROOT, 'data', 'parques-campos.json');

const base = await readJson(path.join(ROOT, 'data', 'cartagena.json'));
const sports = await readJson(path.join(ROOT, 'data', 'sports.json'));
const limits = [...base.limits];
const parks = base.areas.filter((a) => a.k === 'park').map((a) => a.p);
for (const f of EXTENSIONS) {
  const file = path.join(ROOT, 'data', f);
  if (!existsSync(file)) continue;
  const ext = await readJson(file);
  limits.push(...ext.limits);
  for (const a of ext.areas ?? []) if (a.k === 'park') parks.push(a.p);
}
const drawn = ([x, z]) => limits.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
const pointInRing = (x, z, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
};
const area = (r) => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const ringOf = (geometry) => {
  const pts = toPoints(geometry).map(([x, z]) => [r1(x), r1(z)]);
  if (pts.length > 3 && pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1]) pts.pop();
  return pts.length >= 3 ? pts : null;
};

const osm = await rawJson('osm-parques-campos.json');
const oldPitches = sports.pitches.map((p) => p.p);
const SITE_PITCHES = new Set(['w180837178']); // el césped del Cartagonova (src/sites.js)

const areas = [];
const campos = [];
for (const el of osm.elements) {
  const tags = el.tags ?? {};
  // Contornos: vías cerradas y, en las relaciones, cada anillo exterior.
  const rings = el.type === 'way' ? [ringOf(el.geometry)]
    : el.type === 'relation' ? (el.members ?? []).filter((m) => m.role === 'outer' && m.geometry).map((m) => ringOf(m.geometry)) : [];
  for (const ring of rings) {
    if (!ring) continue;
    const c = centroid(ring);
    if (!drawn(c)) continue;
    if (tags.leisure === 'park' || tags.leisure === 'garden') {
      if (area(ring) < 60 || parks.some((p) => pointInRing(c[0], c[1], p))) continue;
      parks.push(ring);
      areas.push({ k: 'park', p: ring, ...(tags.name ? { n: tags.name } : {}) });
    } else if (tags.leisure === 'pitch' && /(^|;)soccer($|;)/.test(tags.sport ?? '')) {
      if (SITE_PITCHES.has(el.type[0] + el.id) || area(ring) < 150 || oldPitches.some((p) => pointInRing(c[0], c[1], p))) continue;
      const campo = { id: el.type[0] + el.id, p: ring };
      if (tags.name) campo.n = tags.name;
      if (tags.surface) campo.surface = tags.surface;
      if (tags.sport !== 'soccer') campo.multi = 1;
      campos.push(campo);
    }
  }
}
await writeFile(OUT, JSON.stringify({ areas, campos }));
console.log(`parques y campos: ${areas.length} parques nuevos, ${campos.length} campos de fútbol`);
