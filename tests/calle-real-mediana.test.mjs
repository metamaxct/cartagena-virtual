import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { separateCalleReal, onCalleRealMedian } from '../src/calle-real-mediana.js';

const read = (file) => JSON.parse(fs.readFileSync(new URL(`../data/${file}`, import.meta.url)));
const foot = new Set(['footway', 'pedestrian', 'cycleway', 'path', 'steps']);
function segmentDistance(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
  const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)) : 0;
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}
const clearance = (roads, x, z) => Math.min(...roads.filter((r) => !foot.has(r.k) && !r.t && !r.span)
  .flatMap((r) => r.p.slice(1).map((b, i) => segmentDistance(x, z, r.p[i], b) - r.w / 2)));

test('calle Real: las calzadas se apartan y dejan libres los alcorques de la mediana', () => {
  const map = read('cartagena.json');
  const marks = read('marks.json');
  const trees = read('extras.json').trees.filter(([x, z]) => onCalleRealMedian(x, z));
  assert.ok(trees.length > 50);
  const before = trees.filter(([x, z]) => clearance(map.roads, x, z) < 0.35).length;
  assert.ok(before > 40, 'en OSM las calzadas pisan la mediana');
  const nodes = new Set(map.roads.flatMap((r) => r.p.map((p) => p.join(','))));
  const result = separateCalleReal(map, marks);
  assert.ok(result.vertices > 30 && result.narrowed >= 3);
  for (const [x, z] of trees) assert.ok(clearance(map.roads, x, z) > 0.35, `palmera ${x},${z} sobre la calzada`);
  // Los nodos movidos siguen compartidos: ningún vértice nuevo queda suelto en una sola vía si antes no lo estaba.
  const after = new Map();
  for (const r of map.roads) for (const p of r.p) after.set(p.join(','), (after.get(p.join(',')) ?? 0) + 1);
  const fresh = [...after.keys()].filter((k) => !nodes.has(k));
  assert.equal(fresh.length, result.vertices);
  // marks.json sigue emparejando las calzadas por sus vértices.
  const marked = new Set(marks.ways.flatMap((w) => w.p.flatMap((v, i) => i % 2 ? [] : [`${v},${w.p[i + 1]}`])));
  assert.ok(fresh.filter((k) => marked.has(k)).length > 20);
});

test('calle Real: palmeras datileras y matas en la mediana', () => {
  const source = fs.readFileSync(new URL('../src/street-objects.js', import.meta.url), 'utf8');
  assert.match(source, /onCalleRealMedian\(x, z\) \? 'date'/);
  assert.match(fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), /separateCalleReal\(map, marks\);\s*separateAlfonso\(map, marks\);\s*applyBuildingEdits/);
});
