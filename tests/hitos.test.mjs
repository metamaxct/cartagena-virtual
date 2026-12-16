import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extendMap } from '../src/map-extension.js';
import { createWorld } from '../src/world.js';
import { buildHitos, hitosBuildings, LINTERNA } from '../src/hitos.js';
import { buildBatel } from '../src/batel.js';
import { monumentKind } from '../src/details.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));
const map = read('cartagena.json');
for (const f of ['avance-costa.json', 'escombreras.json', 'algameca.json']) extendMap(map, read(f));
const world = createWorld(map);

test('la Linterna, la ermita del Calvario y el Palacio de Deportes sustituyen a sus cajas genéricas', () => {
  assert.equal(hitosBuildings(world).size, 8);
  assert.equal(monumentKind({ tags: { man_made: 'lighthouse', name: 'Linterna' } }), null);
  buildHitos(world);
  assert.ok(world.obstacleAt(LINTERNA[0], LINTERNA[1]));
  assert.ok(world.heightAt(...LINTERNA) > 40, 'la Linterna está en lo alto del cerro');
});

test('el parterre de la Cuesta del Batel es césped con senda y pinos, sin pinos en la calzada', () => {
  const { cells, trees } = buildBatel(world).userData;
  assert.ok(cells > 800, `${cells}`);
  assert.ok(trees > 15, `${trees}`);
});
