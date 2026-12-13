import assert from 'node:assert/strict';
import { test } from 'node:test';
import { auditBuildings, auditHeadings, auditVegetation, auditWorld } from '../scripts/audit-geometry.mjs';
import { buildingSpan } from '../src/city.js';

test('la envolvente de los edificios alcanza el terreno en las aristas exteriores y de patios', () => {
  const { world } = auditWorld();
  const { count, oldGaps, oldBurial, gaps, burial } = auditBuildings(world);
  assert.ok(count > 6000, 'la auditoría debe incluir la ampliación costera');
  assert.ok(oldGaps.some(({ id }) => id === 'w277254093'));
  assert.ok(oldBurial.some(({ id }) => id === 'w167167378'));
  assert.deepEqual(gaps, []);
  assert.deepEqual(burial, []);
});

test('los cimientos bajan en un patio sin desplazar la planta baja ni el techo', () => {
  const p = [[0, 0], [8, 0], [8, 8], [0, 8]];
  const holes = [[[2, 2], [6, 2], [6, 6], [2, 6]]];
  const world = { heightAt: (x, z) => z === 2 ? Math.min(7, 2 + Math.abs(x - 4) * 2.5) : 7 };
  assert.deepEqual(buildingSpan(world, { p, holes, h: 8 }), { low: 7, base: 1.5, top: 15 });
  assert.deepEqual(buildingSpan(world, { p, holes, h: 8, cave: true }), { low: 7, base: 6.5, top: 15 });
});

test('el arbolado queda fuera de las calzadas aunque estén junto a un paseo peatonal', () => {
  const { world, edits } = auditWorld();
  const { count, conflicts } = auditVegetation(world, edits);
  assert.ok(count > 12000);
  assert.deepEqual(conflicts, []);
  assert.equal(world.obstacleAt(-125.4, 295.1), false, 'palmera sobre el acceso junto a la Escalinata Real');
  assert.equal(world.obstacleAt(190.9, 236.4), false, 'tronco dentro del Paseo de Alfonso XII');
  assert.equal(world.obstacleAt(-287.9, -0.6), false, 'tronco dentro de Calle Real');
});

test('la escena conserva las orientaciones guardadas para los monumentos', () => {
  const { world, detail, statues, memorials } = auditWorld();
  for (const { id, requested, rendered } of auditHeadings(world, detail, statues, memorials)) {
    assert.ok(Math.abs((rendered - requested + 540) % 360 - 180) < 1e-8, id);
  }
});
