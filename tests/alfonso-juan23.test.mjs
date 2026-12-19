import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alfonsoMedian, buildAlfonsoMedian, onAlfonsoMedian, separateAlfonso } from '../src/alfonso-mediana.js';
import { buildJuan23, juan23Trees, prepareJuan23 } from '../src/juan23.js';
import { createWorld } from '../src/world.js';

const read = (file) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));

test('Alfonso XIII: calzadas separadas por una mediana estrecha sin árboles', () => {
  const map = read('cartagena');
  const marks = read('marks');
  const stats = separateAlfonso(map, marks);
  assert.ok(stats.vertices > 30, JSON.stringify(stats));
  const metres = alfonsoMedian().reduce((s, run) => s + (run.length - 1) * 2, 0);
  assert.ok(metres > 400, `mediana: ${metres} m`);
  // Los árboles de OSM están en las aceras: ninguno cae en la mediana.
  for (const [x, z] of read('extras').trees) assert.ok(!onAlfonsoMedian(x, z), `${x},${z}`);
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.doesNotMatch(main, /alfonsoMedianTrees/);
  // Junto a x = -100 los ejes de las dos calzadas quedan a unos 8 m.
  const z = map.roads.filter((r) => r.n === 'Paseo de Alfonso XIII' && r.p.some(([x]) => x > -112 && x < -86))
    .flatMap((r) => r.p.filter(([x]) => x > -112 && x < -86).map((p) => p[1]));
  assert.ok(Math.max(...z) - Math.min(...z) > 8, JSON.stringify(z));
  const world = createWorld(map);
  const mesh = buildAlfonsoMedian(world);
  assert.ok(mesh.geometry.getAttribute('position').count > 5000);
  const style = readFileSync(new URL('../src/street-objects.js', import.meta.url), 'utf8');
  assert.match(style, /axis === 'xiii'\) return 'platano'/);
});

test('Juan XXIII: parque pavimentado con círculo vallado y juegos', () => {
  const map = read('cartagena');
  const before = map.areas.length;
  prepareJuan23(map);
  assert.equal(map.areas.length, before - 1);
  const world = createWorld(map);
  const group = buildJuan23(world);
  for (const mesh of group.children) assert.ok(mesh.geometry.getAttribute('position').count > 1000);
  assert.ok(juan23Trees().length >= 10);
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  for (const call of ['buildJuan23(world)', 'prepareJuan23(map)', 'buildAlfonsoMedian(world)']) assert.ok(main.includes(call), call);
});
