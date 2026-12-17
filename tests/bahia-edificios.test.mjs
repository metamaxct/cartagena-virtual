import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { coastGround, prepareCoast } from '../src/costa.js';
import { prepareEspalmador } from '../src/espalmador.js';
import { prepareBocana } from '../src/bocana.js';
import { prepareBahia } from '../src/bahia.js';
import { buildHarbour } from '../src/harbour.js';
import { BAHIA_EDIFICIOS, bahiaBuildings, buildBahiaEdificios } from '../src/bahia-edificios.js';
import { buildEscalinata, escalinataPlan, inEscalinata } from '../src/escalinata.js';
import { SEA_LIMIT } from '../src/world.js';

const read = (file) => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'));
const map = read('cartagena.json');
prepareCoast(map);
prepareEspalmador(map);
prepareBocana(map);
prepareBahia(map);
const world = createWorld(map, { groundOverlay: coastGround });

test('edificios de la bahía: cada id de la tabla existe y se dibuja con su forma', () => {
  const ids = new Set(world.data.buildings.map((b) => b.id));
  for (const id of Object.keys(BAHIA_EDIFICIOS)) assert.ok(ids.has(id), id);
  const indices = bahiaBuildings(world);
  assert.equal(indices.length, Object.keys(BAHIA_EDIFICIOS).length);
  const mesh = buildBahiaEdificios(world).children[0];
  assert.equal(mesh.userData.count, indices.length);
  assert.ok(mesh.geometry.attributes.position.count / 3 > 2000);
  // Alturas a la vista: la torre de La Curra no llega a los 34,6 m de OSM y los aseos no tienen 10 m.
  assert.ok(BAHIA_EDIFICIOS.w221826437.h < 25);
  assert.ok(BAHIA_EDIFICIOS.w1257904644.h < 5);
  // Las naves de Navantia son altas, no cajas de 3,6 m.
  for (const id of ['w167168634', 'w167168603', 'w167168647', 'w167168627']) assert.ok(BAHIA_EDIFICIOS[id].h >= 10, id);
});

test('escalinata de Víctor Beltrí: baja de la Muralla del Mar al paseo detrás del busto de Carlos III', () => {
  const plan = escalinataPlan(world);
  assert.ok(plan.height > 6.5 && plan.height < 9, String(plan.height));
  assert.ok(plan.rise > 0.15 && plan.rise < 0.2);
  assert.ok(plan.half > 8 && plan.half < 12);
  // Detrás del busto sí; el busto y el paseo, fuera.
  assert.ok(inEscalinata(211, 184, plan));
  assert.ok(!inEscalinata(212.1, 191.9, plan));
  assert.ok(!inEscalinata(212, 215, plan));
  const mesh = buildEscalinata(world).children[0];
  // El coche no la atraviesa, pero el busto sigue a la vista desde el paseo.
  assert.ok(world.obstacleAt(211, 184));
  assert.ok(mesh.geometry.attributes.position.count / 3 > 1000);
});

test('buque logístico gris en el muelle sur de Navantia, a flote y sin contenedores', () => {
  const port = buildHarbour(world);
  const { navantia } = port.userData.plan;
  assert.equal(navantia.length, 1);
  const ship = navantia[0];
  assert.ok(ship.bare);
  assert.ok(ship.x > -160 && ship.x < -135 && ship.z > 870 && ship.z < 1000);
  assert.ok(world.heightAt(ship.x, ship.z) < SEA_LIMIT);
  assert.ok(world.mooredTopAt(ship.x, ship.z) > 5);
  assert.ok(port.children.some((m) => m.name === 'Buque logístico · muelle sur de Navantia'));
});
