import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { extendMap } from '../src/map-extension.js';
import { algamecaBuildings, buildAlgameca, HUT_BLOCKS } from '../src/algameca.js';
import { ROAD_LIFT } from '../src/markings.js';

const read = (file) => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'));
const map = read('cartagena.json');
for (const file of ['avance-costa.json', 'escombreras.json', 'algameca.json']) extendMap(map, read(file));
const world = createWorld(map);

test('la costa llega a la Algameca: bahía con agua, espigón y monte a sus lados', () => {
  assert.ok(world.heightAt(-1950, 1700) < -1, 'agua dentro de la Algameca Grande');
  assert.ok(world.heightAt(-1920, 1810) > 0.5, 'tierra en el espigón de la estación naval');
  assert.ok(world.heightAt(-1395, 1250) < -1, 'agua en el caño de la Algameca Chica');
  assert.ok(world.heightAt(-2800, 1900) > 30, 'monte al oeste de la Algameca');
  for (const p of [[-1480, 1141], [-1454, 1257], [-1364, 1364], [-1314, 1439]]) assert.ok(world.nearestRoad(...p)?.d < 2, `pista a la Algameca Chica en ${p}`);
  assert.ok(map.limits.some(([a, b, c, d]) => a <= -3000 && b >= -1260 && c <= 1600 && d >= 2600));
});

test('las manzanas de la Algameca Chica son casetas bajas y nada pisa la calzada', () => {
  assert.equal(algamecaBuildings(world).length, HUT_BLOCKS.length);
  const group = buildAlgameca(world);
  assert.ok(group.userData.huts > 40, `${group.userData.huts} casetas`);
  assert.ok(group.userData.jetties >= 4, `${group.userData.jetties} embarcaderos`);
  const p = group.children[0].geometry.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
    if (!world.onRoad(x, z)) continue;
    const over = y - world.heightAt(x, z) - ROAD_LIFT;
    assert.ok(over < 0.1 || over >= 4.5, `a ${over.toFixed(2)} m en ${x.toFixed(1)} ${z.toFixed(1)}`);
  }
});
