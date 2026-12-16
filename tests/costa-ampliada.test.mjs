import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extendMap } from '../src/map-extension.js';
import { createWorld } from '../src/world.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));
const build = (withCoast) => {
  const map = read('cartagena.json');
  for (const f of ['avance-costa.json', 'escombreras.json', 'algameca.json']) extendMap(map, read(f));
  if (withCoast) extendMap(map, read('costa-ampliada.json'));
  return createWorld(map);
};
const before = build(false);
const world = build(true);

test('ensanchar la rejilla no mueve el relieve que ya había', () => {
  for (const [x, z] of [[0, 0], [-3000, 2000], [2500, 3000], [-5000, 0], [3500, -2000], [300, -300]]) {
    assert.ok(Math.abs(world.heightAt(x, z) - before.heightAt(x, z)) < 1e-6, `${x},${z}`);
  }
});

test('la costa llega a Cabo Tiñoso (Castillitos) y a la batería de Cenizas, en lo alto', () => {
  const inside = (x, z) => world.data.limits.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
  for (const [name, x, z] of [['Castillitos', -11961, 6627], ['Cenizas', 14323, 2288], ['Atalayón', -12802, 6481]]) {
    assert.ok(inside(x, z), `${name} dentro del mapa`);
    assert.ok(world.heightAt(x, z) > 100, `${name} en el monte: ${world.heightAt(x, z)}`);
  }
});

test('las carreteras de la ampliación siguen la costa y hay mar delante', () => {
  const coast = read('costa-ampliada.json');
  assert.ok(coast.roads.some((r) => r.p.some(([x]) => x < -9000)));
  assert.ok(coast.roads.some((r) => r.p.some(([x]) => x > 10000)));
  assert.ok(world.heightAt(-11900, 7400) < 0, 'mar al sur de Tiñoso');
});

test('Castillitos y Cenizas tienen sus dos cañones de 381 mm y sus casas no son cajas genéricas', async () => {
  const { buildBaterias381, baterias381Buildings } = await import('../src/baterias-381.js');
  assert.equal(buildBaterias381(world).userData.guns, 4);
  assert.ok(baterias381Buildings(world).size >= 14);
});

test('las seis baterías de la costa ampliada: Jorel con 3 cañones de 152,4 mm y 16 barbetas en total', async () => {
  const { buildBateriasCosta, bateriasCostaBuildings } = await import('../src/baterias-costa.js');
  const { guns, pits, buildings } = buildBateriasCosta(world).userData;
  assert.equal(guns, 3);
  assert.equal(pits, 16);
  assert.ok(buildings >= 20);
  assert.ok(bateriasCostaBuildings(world).size >= 25);
});

test('las islas e islotes llevan acantilado y bolos', async () => {
  const { buildIslotes } = await import('../src/islotes.js');
  const islands = JSON.parse(readFileSync(new URL('../data/costa-ampliada.json', import.meta.url))).islands;
  assert.ok(islands.some((i) => i.n === 'Isla de las Palomas'));
  const { rocks } = buildIslotes(world, islands).userData;
  assert.ok(rocks > 50);
});
