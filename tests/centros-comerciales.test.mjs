import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld, pointInRing, segmentDistance } from '../src/world.js';
import { buildMalls, mallBuildings, MALL_IDS } from '../src/centros-comerciales.js';

const map = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));
const world = createWorld(map);
const group = buildMalls(world);
const p = group.children[0].geometry.attributes.position.array;
const rings = map.buildings.filter((b) => Object.values(MALL_IDS).includes(b.id)).flatMap((b) => [b.p, ...(b.holes ?? [])]);

test('las seis huellas de grandes superficies dejan de dibujarse como bloques genéricos', () => {
  assert.equal(mallBuildings(world).size, Object.keys(MALL_IDS).length);
});

test('cada centro tiene su volumen a su altura', () => {
  for (const [id, min] of [[MALL_IDS.carrefour, 10], [MALL_IDS.mandarache, 6], [MALL_IDS.rambla, 9], [MALL_IDS.espacio, 10]]) {
    const b = map.buildings.find((x) => x.id === id);
    const [cx, cz] = b.p.reduce((a, q) => [a[0] + q[0] / b.p.length, a[1] + q[1] / b.p.length], [0, 0]);
    let top = -Infinity;
    for (let i = 0; i < p.length; i += 3) if (Math.hypot(p[i] - cx, p[i + 2] - cz) < 60) top = Math.max(top, p[i + 1]);
    assert.ok(top - world.heightAt(cx, cz) > min, `${id}: ${(top - world.heightAt(cx, cz)).toFixed(1)} m`);
  }
});

test('marquesinas, farolas y torre no tapan ninguna calzada', () => {
  for (let i = 0; i < p.length; i += 3) {
    const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
    if (!world.onRoad(x, z)) continue;
    // Los muros de las propias naves pueden lindar con una acera: solo cuenta lo que queda fuera de ellas.
    if (rings.some((r) => pointInRing(x, z, r) || r.some((a, k) => segmentDistance(x, z, a, r[(k + 1) % r.length]).d < 1.5))) continue;
    const over = y - world.heightAt(x, z);
    assert.ok(over < 0.3 || over >= 4.5, `a ${over.toFixed(2)} m sobre la calzada en ${x.toFixed(1)} ${z.toFixed(1)}`);
  }
});
