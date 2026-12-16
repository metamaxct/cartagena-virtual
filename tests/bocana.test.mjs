import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { coastGround } from '../src/costa.js';
import { buildBocana, prepareBocana, nav, NAVIDAD, NAVIDAD_HEAD, CURRA_WALL, CURRA_HEAD } from '../src/bocana.js';

const read = () => JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url)));
const map = read();
prepareBocana(map);
const world = createWorld(map, { groundOverlay: coastGround });

test('dique de Navidad: paseo llano del lado de la dársena, escollera hacia el mar y la cabeza con el faro', () => {
  for (let u = 4; u < 84; u += 8) {
    assert.equal(world.heightAt(...nav(u, 5)), NAVIDAD.y, `paseo en ${u}`);
    assert.ok(world.heightAt(...nav(u, -6)) < 0, `dársena en ${u}`);
    assert.ok(world.heightAt(...nav(u, NAVIDAD.wall + 12)) < 0, `escollera en ${u}`);
  }
  assert.equal(world.heightAt(...NAVIDAD_HEAD.c), NAVIDAD_HEAD.y);
  // Más allá de la cabeza, mar.
  assert.ok(world.heightAt(NAVIDAD_HEAD.c[0] + 40, NAVIDAD_HEAD.c[1] + 30) < 0);
  // El paseo peatonal de OSM cae sobre la losa.
  const walk = map.roads.find((r) => r.k === 'pedestrian' && r.p.some(([x, z]) => Math.hypot(x - 48, z - 1704) < 2));
  assert.ok(walk, 'paseo de OSM');
  for (const [x, z] of walk.p.filter(([x, z]) => z > 1645)) assert.equal(world.heightAt(x, z), NAVIDAD.y, `${x}, ${z}`);
});

test('dique de la Curra: calle a un lado del espaldón y escollera hasta el agua al otro', () => {
  const [a, b] = [CURRA_WALL[0], CURRA_WALL[1]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], sea = [-u[1], u[0]];
  for (let s = 40; s < len - 20; s += 50) {
    const p = [a[0] + u[0] * s, a[1] + u[1] * s];
    assert.ok(world.heightAt(p[0] - sea[0] * 8, p[1] - sea[1] * 8) > 1.5, `calle en ${s}`);
    assert.ok(world.heightAt(p[0] + sea[0] * 12, p[1] + sea[1] * 12) < 0, `escollera en ${s}`);
  }
  assert.equal(world.heightAt(...CURRA_HEAD.c), CURRA_HEAD.y);
});

test('muelle de la terminal de contenedores a La Curra: losa a la cota del muelle y agua tras el cantil', () => {
  for (const [x, z] of [[930, 990], [880, 1080], [990, 830]]) assert.equal(world.heightAt(x, z), 2.3, `${x}, ${z}`);
  for (const [x, z] of [[880, 975], [830, 1110]]) assert.ok(world.heightAt(x, z) < 0, `${x}, ${z}`);
  const group = buildBocana(world);
  assert.ok(group.children[0].geometry.attributes.position.count > 20000);
});
