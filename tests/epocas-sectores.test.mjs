import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sectors, buildModel } from '../src/epocas-modelos.js';
import { bathSite, fortressSite } from '../src/epocas-sectores.js';
import { fronts } from '../src/epocas-mayor.js';

const data = JSON.parse(readFileSync(new URL('../data/epocas-base.json', import.meta.url)));
const sites = sectors(data);
test('Calle Mayor conserva siete contornos próximos y separa la Casa Cervantes', () => {
  const blocks = fronts(data, sites['1899']);
  assert.equal(new Set(blocks.map((b) => b.id)).size, 7);
  for (const { id, ring, edges } of blocks) {
    assert.notEqual(id, 'w226855245');
    assert.ok(edges.length > 0);
    assert.ok(ring.every(([x, z]) => Math.abs(x) <= 55.001 && z >= -25.001 && z <= 31.001));
  }
});
test('Geometrías finitas en ambas versiones de la muralla, calle y nuevos sectores', () => {
  for (const site of [
    ...Object.values(sites),
    { ...sites.punica, closed: true },
    { ...sites['1899'], isolated: true },
    bathSite,
    fortressSite,
  ]) {
    const m = buildModel(site, data, (x, z) => Math.sin(x * 0.04) * 10 + z * 0.01);
    assert.ok(m.children.length > 0);
    for (const item of m.children) {
      assert.ok(item.geometry.attributes.position.array.every(Number.isFinite), site.title);
      assert.ok(item.instanceMatrix.array.every(Number.isFinite), site.title);
      item.geometry.dispose();
      item.material.dispose();
      item.dispose();
    }
  }
});
