import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { coastGround, prepareCoast } from '../src/costa.js';
import { prepareBocana } from '../src/bocana.js';
import { prepareBahia, BAHIA } from '../src/bahia.js';
import { harbourMask } from '../src/sea.js';
import { buildHarbour } from '../src/harbour.js';

const read = (file) => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'));
const map = read('cartagena.json');
prepareCoast(map);
prepareBocana(map);
prepareBahia(map);
const world = createWorld(map, { groundOverlay: coastGround });
const { x0, z0, step, nx, h, lining } = map.terrain;
const vertex = (x, z) => Math.round((z - z0) / step) * nx + Math.round((x - x0) / step);

test('el agua de toda la bahía es de dársena: sin rompiente ni orilla de playa', () => {
  for (const [x, z] of [[-200, 1350], [-450, 150], [-900, 300], [-300, 900], [180, 1190], [-280, 300]]) {
    assert.ok(harbourMask(x, z) > 0.9, `${x}, ${z}`);
  }
  // Fuera de la bocana sigue el mar abierto.
  assert.ok(harbourMask(500, 1500) < 0.1);
});

test('losas nuevas con agua honda delante y la playa del Espalmador intacta', () => {
  // Espigón de los Pescadores: se pisa a la cota de la losa; su dársena es agua.
  assert.equal(world.heightAt(180, 1176), 2.0);
  assert.ok(world.heightAt(200, 1190) < -1);
  // Marina del Espalmador: sin bajos bajo los pantalanes y con el muelle transitable.
  assert.ok(h[vertex(-190, 1317)] / 10 < -1);
  assert.equal(world.heightAt(-151.9, 1370), 1.3);
  // Entre el Arsenal y el Museo Naval, cantil vertical y agua delante.
  assert.equal(world.heightAt(-280, 281), 1.3);
  assert.ok(world.heightAt(-280, 290) < -1);
  // La playa de verdad conserva su arena: ni roca ni hormigón.
  const [[bx0, bz0], , [bx1, bz1]] = BAHIA.beaches[0];
  let sand = 0;
  for (let x = bx0 + 2; x <= bx1 - 2; x += 5) for (let z = bz0 + 3; z <= bz1 - 2; z += 5) {
    const i = vertex(x, z);
    if (h[i] >= 3) { sand++; assert.equal(lining[i], 0, `${x}, ${z}`); }
  }
  assert.ok(sand > 10);
  // Explanadas de hormigón y orilla de roca.
  assert.equal(lining[vertex(-250, 1040)], 3);
  assert.equal(lining[vertex(-330, 1150)], 4);
});

test('arrastreros en el puerto pesquero, barcos varados y la marina llena', () => {
  const { fishing, yard, ships, pontoons } = buildHarbour(world).userData.plan;
  assert.ok(fishing.filter((b) => b.kind === 'arrastrero').length >= 8);
  assert.ok(yard.length >= 6);
  for (const b of yard) assert.ok(world.blockedAt(b.x, b.z));
  assert.ok(ships.filter((b) => b.x < -140 && b.z > 1230).length >= 20);
  assert.ok(pontoons.filter(({ at }) => at(0, 0)[0] < -140 && at(0, 0)[2] > 1230).length >= 5);
  assert.ok(ships.filter((b) => b.x > 145 && b.x < 225 && b.z > 1155 && b.z < 1206).length >= 2);
});
