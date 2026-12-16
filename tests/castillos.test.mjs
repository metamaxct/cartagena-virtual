import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld, pointInRing, isDrivable } from '../src/world.js';
import { extendMap } from '../src/map-extension.js';
import { buildCastillos, castlesGround, ATALAYA, SAN_JULIAN } from '../src/castillos.js';
import { buildEscombreras } from '../src/escombreras.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const map = read('cartagena');
extendMap(map, read('avance-costa'));
extendMap(map, read('escombreras'));
const world = createWorld(map, { groundOverlay: castlesGround });
const castles = buildCastillos(world);
const points = (() => {
  const p = castles.children[0].geometry.attributes.position.array;
  return Array.from({ length: p.length / 3 }, (_, i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]);
})();

test('la ampliación de Escombreras ensancha el mapa al este y trae depósitos y chimeneas', () => {
  assert.ok(map.bounds.maxX >= 3600);
  assert.ok(map.industry.tanks.length > 20 && map.industry.stacks.length > 2);
  assert.equal(buildEscombreras(world).children.length, 1);
  assert.ok(world.heightAt(2000, 3300) < 0, 'la dársena es agua');
});

test('los dos castillos están dentro del mapa y sobre su monte', () => {
  for (const [F, low] of [[ATALAYA, 240], [SAN_JULIAN, 285]]) {
    const near = points.filter(([x, , z]) => Math.hypot(x - F.centre[0], z - F.centre[1]) < 120);
    assert.ok(near.length > 500);
    assert.ok(Math.max(...near.map((p) => p[1])) > low);
    assert.ok(Math.abs(world.heightAt(...F.centre) - F.terrace) < 0.01);
  }
});

test('ningún muro de los castillos tapa una calzada y la pista de San Julián sube sin escalones', () => {
  for (const [x, y, z] of points) {
    if (!world.onRoad(x, z)) continue;
    const over = y - world.heightAt(x, z);
    assert.ok(over < 0 || over >= 4.5, `a ${over.toFixed(2)} m en ${x.toFixed(1)} ${z.toFixed(1)}`);
  }
  for (const road of map.roads.filter(isDrivable)) {
    for (let i = 1; i < road.p.length; i++) {
      const [a, b] = [road.p[i - 1], road.p[i]];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let last = null;
      for (let s = 0; s <= length; s += 1) {
        const x = a[0] + ((b[0] - a[0]) * s) / length, z = a[1] + ((b[1] - a[1]) * s) / length;
        const close = [ATALAYA, SAN_JULIAN].some((F) => Math.hypot(x - F.centre[0], z - F.centre[1]) < 160);
        const y = world.heightAt(x, z);
        if (close && last !== null) assert.ok(Math.abs(y - last) < 1.2, `${road.n ?? road.k} en ${x.toFixed(0)} ${z.toFixed(0)}`);
        last = close ? y : null;
      }
    }
  }
});
