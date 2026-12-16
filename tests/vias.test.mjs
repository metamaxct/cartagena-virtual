import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extendMap } from '../src/map-extension.js';
import { createWorld } from '../src/world.js';
import { buildRailways, railRuns } from '../src/vias.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));
const map = read('cartagena.json');
for (const f of ['avance-costa.json', 'escombreras.json', 'algameca.json']) extendMap(map, read(f));
const world = createWorld(map);
const vias = read('vias.json');

test('las líneas de Adif llegan desde la estación hasta el borde del terreno', () => {
  const group = buildRailways(world, vias);
  assert.ok(group.userData.segments > 1500);
  const byName = (re) => vias.lines.filter((l) => re.test(l.n ?? '')).flatMap((l) => railRuns(world, l)).flat();
  const murcia = byName(/Chinchilla/), feve = byName(/Los Nietos/);
  assert.ok(Math.min(...murcia.map((p) => p[1])) < -2350, 'la de Murcia sube hacia el norte');
  assert.ok(Math.max(...feve.map((p) => p[0])) > 2850, 'la de Los Nietos sale hacia el este');
});

test('las vías no son calzada para el tráfico', () => {
  assert.ok(!map.roads.some((r) => /rail/.test(r.k)));
});
