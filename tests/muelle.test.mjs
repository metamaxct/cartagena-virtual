import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { extendMap } from '../src/map-extension.js';
import { buildMuelleAlfonso, galeriaBuildings, inMuelleAlfonso, PLAYGROUND } from '../src/muelle-alfonso.js';
import { buildNavesNavantia, navesBuildings, NAVES } from '../src/naves-navantia.js';

const read = (file) => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'));
const map = read('cartagena.json');
for (const file of ['avance-costa.json', 'escombreras.json', 'algameca.json']) extendMap(map, read(file));
const world = createWorld(map);

test('muelle de Alfonso XII: galería, velas, casetas, juegos y Club de Regatas, sin pisar calzadas', () => {
  assert.equal(galeriaBuildings(world).length, 3);
  const group = buildMuelleAlfonso(world);
  const mesh = group.children[0];
  assert.equal(mesh.userData.count, 3);
  assert.ok(mesh.userData.triangles > 8000 && mesh.userData.triangles < 40000, `${mesh.userData.triangles}`);
  assert.ok(inMuelleAlfonso(PLAYGROUND.x, PLAYGROUND.z));
  assert.ok(!inMuelleAlfonso(PLAYGROUND.x - 30, PLAYGROUND.z));
  assert.ok(world.obstacleAt(PLAYGROUND.x - 1.2, PLAYGROUND.z - 0.7, 1), 'la torre del tobogán no se atraviesa');
  assert.ok(!world.onRoad(PLAYGROUND.x, PLAYGROUND.z), 'los juegos no caen en la calle del muelle');
});

test('naves de Navantia: cubiertas de bóveda o a dos aguas en vez de azoteas color arena', () => {
  const ids = navesBuildings(world);
  assert.equal(ids.length, Object.keys(NAVES).length);
  const group = buildNavesNavantia(world);
  assert.equal(group.children[0].userData.count, ids.length);
  const pos = group.children[0].geometry.attributes.position;
  let top = -Infinity;
  for (let i = 0; i < pos.count; i++) top = Math.max(top, pos.getY(i));
  assert.ok(top > 20 && top < 40, `${top}`);
});

test('la galería del muelle la dibuja un solo módulo (dos copias en el mismo sitio parpadean)', async () => {
  const { BAHIA_EDIFICIOS } = await import('../src/bahia-edificios.js');
  const { GALERIA_IDS } = await import('../src/muelle-alfonso.js');
  for (const id of GALERIA_IDS) assert.ok(!(id in BAHIA_EDIFICIOS), id);
});
