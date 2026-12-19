import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld, SEA_LIMIT } from '../src/world.js';
import { prepareCoast, coastGround } from '../src/costa.js';
import { preparePortPlaza, portPlazaGround } from '../src/port-plaza.js';
import { prepareWaterfront, waterfrontGround } from '../src/waterfront.js';
import { buildHarbour } from '../src/harbour.js';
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
  const plan=buildHarbour(world).userData.plan;
  const liner=plan.ships.find(s=>s.kind==='transatlantico');
  assert.ok(liner);
  const life = createHarbourLife(world,undefined,plan);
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
        for (const ahead of [-35, -17.5, 0, 17.5, 35]) for (const side of [-6, 0, 6]) {
          const px = x + ux * ahead - uz * side, pz = z + uz * ahead + ux * side;
          const dx=px-liner.x, dz=pz-liner.z;
          const along=Math.abs(dx*liner.forward[0]+dz*liner.forward[1])-liner.length/2;
          const sideGap=Math.abs(dx*liner.right[0]+dz*liner.right[1])-liner.beam/2;
          assert.ok(Math.hypot(Math.max(0,along),Math.max(0,sideGap))>=60, 'resguardo del transatlántico');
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
  const blocked = {...liner,x:300,z:625};
  assert.equal(createHarbourLife(world,undefined,{ships:[blocked]}).userData.routes.length,0,
    'el validador rechaza un atraque que invada la derrota');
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
