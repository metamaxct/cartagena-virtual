import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld, SEA_LIMIT } from '../src/world.js';
import { prepareCoast, coastGround } from '../src/costa.js';
import { preparePortPlaza, portPlazaGround } from '../src/port-plaza.js';
import { prepareWaterfront, waterfrontGround } from '../src/waterfront.js';
import { createHarbourLife } from '../src/harbour-life.js';

const data = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));
const extras = JSON.parse(readFileSync(new URL('../data/extras.json', import.meta.url), 'utf8'));
preparePortPlaza(data);
prepareWaterfront(data);
prepareCoast(data);
const world = createWorld({ ...data, extras }, {
  groundOverlay: (x, z, y) => coastGround(x, z, waterfrontGround(x, z, portPlazaGround(x, z, y))),
});

test('barcos de paso siguen rutas navegables y animan sin salir del agua', () => {
  const life = createHarbourLife(world);
  assert.ok(life.userData.routes.length > 0, 'hay al menos una ruta navegable en el mapa real');
  assert.equal(life.userData.boatCount, 3);
  assert.equal(new Set(life.userData.routes.map((route) => JSON.stringify(route))).size, life.userData.routes.length,
    'las rutas no son duplicados');
  for (const route of life.userData.routes) {
    assert.ok(route.some(([, z]) => z > 1700), 'la ruta sale por la bocana exterior');
    assert.ok(route.some(([, z]) => z <= 550), 'la ruta alcanza el puerto interior');
    let sharpestTurn = 0;
    for (let i = 0; i < route.length; i++) {
      const a = route[i], b = route[(i + 1) % route.length];
      const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
      for (let j = 0; j <= steps; j++) {
        const t = j / steps, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const ux = (b[0] - a[0]) / length, uz = (b[1] - a[1]) / length;
        for (const ahead of [-4, 0, 4]) for (const side of [-2, 0, 2]) {
          const px = x + ux * ahead - uz * side, pz = z + uz * ahead + ux * side;
          assert.ok(world.groundAt(px, pz, null) < SEA_LIMIT, `tierra bajo el casco en ${px.toFixed(1)},${pz.toFixed(1)}`);
          assert.equal(world.onRoad(px, pz), false);
          assert.equal(Boolean(world.buildingAt(px, pz)), false);
          assert.equal(world.obstacleAt(px, pz), false);
        }
      }
      const before = route[i], corner = route[(i + 1) % route.length], after = route[(i + 2) % route.length];
      const turnA = Math.atan2(corner[0] - before[0], corner[1] - before[1]);
      const turnB = Math.atan2(after[0] - corner[0], after[1] - corner[1]);
      const delta = Math.atan2(Math.sin(turnB - turnA), Math.cos(turnB - turnA));
      sharpestTurn = Math.max(sharpestTurn, Math.abs(delta));
    }
    assert.ok(sharpestTurn < 0.3, `viraje brusco: ${sharpestTurn}`);
  }
  const before = life.group.children.slice(0, life.userData.boatCount).map(({ position }) => [position.x, position.z]);
  life.update(1);
  const after = life.group.children.slice(0, life.userData.boatCount).map(({ position }) => [position.x, position.z]);
  assert.notDeepEqual(after, before);
  for (const [x, z] of after) assert.ok(world.heightAt(x, z) < SEA_LIMIT && !world.onRoad(x, z));
  const hull = life.group.children[0];
  assert.ok(hull.children.length >= 5, 'casco, cabina, cubierta y detalles low-poly');
  assert.ok(hull.children[0].geometry.isBufferGeometry, 'casco afinado con geometría propia');
});

test('hay bandada animada de tamaño fijo y coste acotado', () => {
  const life = createHarbourLife(world);
  assert.equal(life.userData.gullCount, 7);
  assert.equal(life.group.children.length, life.userData.boatCount + life.userData.gullCount);
  const wings = life.group.children.at(-1).children.map(({ rotation }) => rotation.z);
  life.update(0.5);
  assert.notDeepEqual(life.group.children.at(-1).children.map(({ rotation }) => rotation.z), wings);
});
