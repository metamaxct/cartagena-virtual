import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld, SEA_LIMIT } from '../src/world.js';
import { airBlocked, inside, surface } from '../src/drone.js';
import { buildHarbour } from '../src/harbour.js';

const read = (file) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const world = createWorld({ ...read('cartagena'), extras: read('extras') });
const harbour = buildHarbour(world);
const { pontoons, ships, curra } = harbour.userData.plan;
const liner = ships.find((ship) => ship.kind === 'transatlantico');

test('el puerto deportivo tiene veleros, lanchas y yates amarrados a pantalanes en las dos dársenas', () => {
  // Solo las dos dársenas del Puerto Deportivo (la marina del Espalmador y la Curra tienen su prueba en bahia.test.mjs).
  const boats = ships.filter((ship) => ship.kind !== 'transatlantico' && ship.x > -10 && ship.x < 650 && ship.z > 280 && ship.z < 470);
  for (const basin of [boats.filter(({ x }) => x < 200), boats.filter(({ x }) => x > 300)]) {
    assert.deepEqual(new Set(basin.map(({ kind }) => kind)), new Set(['velero', 'yate', 'lancha']));
  }
  for (const boat of boats) {
    assert.ok(world.heightAt(boat.x, boat.z) < SEA_LIMIT && !world.onRoad(boat.x, boat.z));
    assert.equal(boat.lines.length, 2);
    for (const [, [x, y, z]] of boat.lines) {
      assert.equal(y, 1);
      assert.ok(pontoons.some((pier) => {
        const [px, , pz] = pier.at(0, 0);
        const along = (x - px) * pier.along[0] + (z - pz) * pier.along[1];
        const offset = (x - px) * pier.out[0] + (z - pz) * pier.out[1];
        return along >= 0 && along <= pier.length && Math.abs(offset) <= 1.3;
      }));
    }
  }
});

test('el transatlántico flota al sur del muelle de Elcano, con cuatro amarras a tierra', () => {
  assert.equal(ships.filter((ship) => ship.kind === 'transatlantico').length, 1);
  assert.ok(liner.x > 280 && liner.x < 320 && liner.z > 512 && liner.z < 542);
  assert.equal(liner.length, 232);
  for (const along of [-110, -60, 0, 60, 110]) {
    const [x, , z] = liner.pose.at(0, 0, along);
    assert.ok(world.heightAt(x, z) < SEA_LIMIT && !world.onRoad(x, z));
  }
  assert.equal(liner.lines.length, 4);
  for (const [, [x, y, z]] of liner.lines) assert.ok(y > world.heightAt(x, z) && world.heightAt(x, z) > SEA_LIMIT);
  // Marina, logística de La Curra y patrulleros; el buque de Navantia solo flota con el relieve del Espalmador.
  assert.ok(harbour.children.length >= 4 && harbour.children.length <= 5);
  // Con los arrastreros, los varaderos, la marina del Espalmador, los patrulleros y los pantalanes del Real
  // Club y del Yacht Port llenos (unos 400 barcos aligerados), unos 76 000 triángulos.
  assert.ok(harbour.children.reduce((sum, mesh) => sum + mesh.geometry.attributes.position.count / 3, 0) < 82_000);
});

test('el Ysabel y El Camino Español quedan amarrados al cantil interior de La Curra', () => {
  assert.deepEqual(curra.map(({ id, length }) => [id, length]), [['A-06', 149.3], ['A-07', 154.5]]);
  for (const ship of curra) {
    assert.ok(ship.x > 300 && ship.x < 570 && ship.z > 1130 && ship.z < 1160);
    assert.equal(world.blockedAt(ship.x, ship.z), 'mar');
    assert.equal(airBlocked(world, ship.x, ship.z, 7), 'objeto');
    assert.equal(airBlocked(world, ship.x, ship.z, 45), null);
    assert.equal(ship.lines.length, 4);
    for (const [, [x, , z]] of ship.lines) assert.ok(world.heightAt(x, z) > SEA_LIMIT && !world.onRoad(x, z));
  }
  assert.ok(Math.hypot(curra[0].x - curra[1].x, curra[0].z - curra[1].z) > (curra[0].length + curra[1].length) / 2);
});

test('el dron puede sobrevolar las embarcaciones pero el casco y las chimeneas son sólidos', () => {
  for (const ship of [liner, ships.find((boat) => boat.kind === 'yate')]) {
    const { x, z } = ship;
    assert.equal(world.blockedAt(x, z), 'mar');
    assert.ok(surface(world, x, z, 45) > ship.freeboard);
    assert.equal(airBlocked(world, x, z, 1), 'objeto');
    assert.equal(inside(world, x, 1, z), true);
    assert.equal(airBlocked(world, x, z, 45), null);
    assert.equal(inside(world, x, 45, z), false);
  }
  const [x, , z] = liner.pose.at(0, 0, -25);
  assert.equal(airBlocked(world, x, z, 29), 'objeto');
  assert.equal(surface(world, x, z, 36), 32.7);
  assert.equal(airBlocked(world, x, z, 36), null);
});

test('los pantalanes del Real Club y del Yacht Port van llenos, con fingers y tomas de agua y luz', () => {
  const { fingers, pedestals } = harbour.userData.plan;
  const boats = ships.filter((ship) => ship.lean);
  assert.ok(boats.length > 300, `${boats.length} barcos`);
  assert.ok(boats.filter(({ x }) => x < 220).length > 120 && boats.filter(({ x }) => x > 290).length > 150);
  // Casi todos los cascos son claros, como en la vista aérea.
  assert.ok(boats.filter(({ color }) => /^#(f2f1ec|ecebe4|e6e2d6)$/.test(color)).length > boats.length * 0.6);
  // Fingers solo en el Yacht Port y tomas en los dos.
  assert.ok(fingers.length > 100 && fingers.every(({ pier }) => pier.at(pier.length / 2, 0)[0] > 290));
  assert.ok(pedestals.length > 100);
  // Ningún casco pisa a otro.
  for (const [i, a] of boats.entries()) {
    for (const b of boats.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > Math.min(a.beam, b.beam) * 0.9);
  }
});
