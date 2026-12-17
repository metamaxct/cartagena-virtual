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
import { DRY_DOCK, buildDiqueSeco, dryDockGLSL, inDryDock, prepareDiqueSeco } from '../src/dique-seco.js';
import { buildMurallaMar, inMurallaMar, prepareMurallaMar } from '../src/muralla-mar.js';
import { NAVANTIA_CRANES } from '../src/navantia.js';

const read = (file) => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'));
const map = read('cartagena.json');
prepareCoast(map);
prepareEspalmador(map);
prepareBocana(map);
prepareBahia(map);
prepareDiqueSeco(map);
prepareMurallaMar(map);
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

test('patrulleros con cubierta de vuelo amarrados en La Curra, a flote', () => {
  const port = buildHarbour(world);
  const { patrols } = port.userData.plan;
  assert.equal(patrols.length, 2);
  for (const ship of patrols) {
    assert.ok(ship.x > 620 && ship.x < 840 && ship.z > 1135 && ship.z < 1185, `${ship.x},${ship.z}`);
    assert.ok(world.heightAt(ship.x, ship.z) < SEA_LIMIT);
    assert.ok(world.mooredTopAt(ship.x, ship.z) > 4);
  }
  assert.ok(Math.hypot(patrols[0].x - patrols[1].x, patrols[0].z - patrols[1].z) > 90);
  assert.ok(port.children.some((m) => m.name === 'Patrulleros · La Curra'));
});

test('dique seco de Navantia: foso vacío bajo el mar, sin agua pintada y con grúas en el borde', () => {
  const [cx, cz] = [-860, 412];
  assert.ok(inDryDock(cx, cz));
  assert.ok(world.heightAt(cx, cz) < -7, String(world.heightAt(cx, cz)));
  assert.equal(world.blockedAt(cx, cz), 'mar');
  // El suelo de alrededor sigue a la cota del astillero.
  assert.ok(world.heightAt(-840, 375) > 0.3);
  assert.ok(dryDockGLSL.includes('bool dryDock') && dryDockGLSL.split('inside = !inside').length - 1 === DRY_DOCK.length);
  const group = buildDiqueSeco(world);
  assert.ok(group.children[0].geometry.attributes.position.count / 3 > 400);
  // Barco-puerta y patas de las grúas frenan barcas y coches.
  assert.ok(world.obstacleAt(-764.4, 387.3));
  const cranes = NAVANTIA_CRANES.slice(-2);
  for (const c of cranes) {
    assert.ok(!inDryDock(c.x, c.z));
    assert.ok(world.obstacleAt(c.x, c.z));
  }
});

test('Muralla del Mar: escarpa vertical sobre el paseo, sin cuesta de hierba', () => {
  // Arriba la calle Muralla del Mar, a pocos metros el paseo: el salto es de golpe.
  for (const [x, top, foot] of [[100, 180, 200], [300, 175, 186], [500, 80, 92]]) {
    const drop = world.heightAt(x, top) - world.heightAt(x, foot);
    assert.ok(drop > 6, `${x}: ${drop}`);
  }
  assert.ok(inMurallaMar(world, 300, 183.4));
  assert.ok(!inMurallaMar(world, 300, 200));
  const mesh = buildMurallaMar(world, (x, z) => inEscalinata(x, z)).children[0];
  assert.ok(mesh.userData.pieces > 150);
  // La escalinata conserva su altura dentro de la muralla nueva.
  const plan = escalinataPlan(world);
  assert.ok(plan.height > 6.5 && plan.height < 9.5, String(plan.height));
});

test('pistas del Club Social: focos que solo brillan de noche', () => {
  const group = buildBahiaEdificios(world);
  const lamps = group.children.find((m) => m.name.startsWith('Focos de las pistas'));
  assert.ok(lamps);
  assert.ok(lamps.geometry.attributes.position.count > 0);
  group.userData.setNight(0);
  assert.equal(lamps.visible, false);
  group.userData.setNight(1);
  assert.equal(lamps.visible, true);
  assert.ok(lamps.material.opacity > 0.9);
});
