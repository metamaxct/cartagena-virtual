import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld, pointInRing } from '../src/world.js';
import { fixesGround, prepareTerrainFixes, RAMBLA } from '../src/ajustes-terreno.js';
import { buildRambla, ramblaWalls } from '../src/rambla.js';
import { buildEducacionPolicia, EDUCACION_POLICIA, educacionBuildings } from '../src/educacion-policia.js';

const load = () => JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));

test('la rambla de Benipila va entre muros verticales y las celdas cortadas no se pintan dos veces', () => {
  const map = load();
  prepareTerrainFixes(map, {});
  const world = createWorld(map, { groundOverlay: (x, z, y) => fixesGround(x, z, y) });
  const rs = map.terrain.rambla;
  assert.ok(rs && rs.holes.size > 300, 'celdas cortadas por la línea de los muros');
  const walls = ramblaWalls(world);
  let length = 0;
  for (const w of walls) length += Math.hypot(w.Q[0] - w.P[0], w.Q[1] - w.P[1]);
  assert.ok(length > 3000, `muros a lo largo del cauce: ${length.toFixed(0)} m`);
  const depth = walls.map((w) => w.top[0] - w.bed[0]);
  assert.ok(depth.reduce((a, b) => a + b) / depth.length > 3, 'el cauce es hondo');
  // Junto a la calle Doctor Luis Calandre: a 1 m por fuera del muro, calle; a 1 m por dentro, fondo.
  const calandre = walls.find((w) => Math.hypot(w.P[0] + 900, w.P[1] + 1100) < 40 && !w.bridge);
  assert.ok(calandre);
  const [x, z] = calandre.P;
  const out = world.heightAt(x - calandre.inward[0], z - calandre.inward[1]);
  const inn = world.heightAt(x + calandre.inward[0], z + calandre.inward[1]);
  assert.ok(out - inn > 2.5, `${out} ${inn}`);
  // El pretil y la barandilla llevan obstáculos para que el coche no caiga.
  const before = world.obstacleAt?.(x - calandre.inward[0] * 0.2, z - calandre.inward[1] * 0.2);
  buildRambla(world);
  assert.ok(world.obstacleAt(x - calandre.inward[0] * 0.2, z - calandre.inward[1] * 0.2) || before);
  assert.equal(RAMBLA.wall, 2.5);
  assert.ok(pointInRing(x + calandre.inward[0], z + calandre.inward[1], rs.inner));
  assert.match(readFileSync(new URL('../src/city.js', import.meta.url), 'utf8'), /terrain\.rambla\?\.holes\.has/);
});

test('la comisaría, los institutos y la UPCT tienen modelo propio y no se dibujan dos veces', () => {
  const map = load();
  const world = createWorld(map);
  const ids = new Set(map.buildings.map((b) => b.id));
  for (const id of Object.keys(EDUCACION_POLICIA)) assert.ok(ids.has(id), id);
  assert.equal(educacionBuildings(world).length, Object.keys(EDUCACION_POLICIA).length);
  assert.equal(EDUCACION_POLICIA.w342057980.kind, 'comisaria');
  const modelled = JSON.parse(readFileSync(new URL('../data/modelled-buildings.json', import.meta.url), 'utf8'));
  for (const id of Object.keys(EDUCACION_POLICIA)) assert.ok(!modelled.includes(id), `${id} ya estaba modelado`);
  const group = buildEducacionPolicia(world);
  assert.equal(group.userData.count, Object.keys(EDUCACION_POLICIA).length);
  const mesh = group.children.find((c) => c.isMesh && c.geometry.attributes.position.count > 1000);
  const box = mesh.geometry.boundingBox ?? (mesh.geometry.computeBoundingBox(), mesh.geometry.boundingBox);
  assert.ok(box.max.y - box.min.y < 60);
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /\.\.\.educacionBuildings\(world\)/);
  assert.match(main, /buildEducacionPolicia\(world\)/);
  assert.match(main, /buildRambla\(world\)/);
});
