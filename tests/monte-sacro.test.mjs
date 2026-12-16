import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { prepareTerrainFixes } from '../src/ajustes-terreno.js';
import { MILL, buildMonteSacro, monteSacroBuildings, monteSacroGround, prepareMonteSacro } from '../src/monte-sacro.js';

const map = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));
prepareTerrainFixes(map, {});
prepareMonteSacro(map);
const world = createWorld(map, { groundOverlay: (x, z, y) => monteSacroGround(x, z, y, map.monteSacroTerrace) });
const group = buildMonteSacro(world);
const p = group.children[0].geometry.attributes.position.array;
const points = Array.from({ length: p.length / 3 }, (_, i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]);

test('el molino y Cantarranas sustituyen a sus bloques genéricos y tienen nombre en el mapa', () => {
  assert.equal(monteSacroBuildings(world).size, 2);
  assert.ok(map.landmarks.some((l) => /Cantarranas/.test(l.n)) && map.landmarks.some((l) => /Molino del Monte Sacro/.test(l.n)));
});

test('el molino, con chapitel y aspas, se alza sobre su plataforma', () => {
  const level = map.monteSacroTerrace;
  assert.ok(Math.abs(world.heightAt(...MILL.centre) - level) < 0.01);
  const near = points.filter(([x, , z]) => Math.hypot(x - MILL.centre[0], z - MILL.centre[1]) < 12);
  const top = Math.max(...near.map((q) => q[1]));
  assert.ok(top - level > 9 && top - level < 17, `alto ${top - level}`);
  assert.ok(world.blockedAt(...MILL.centre));
});

test('Cantarranas corona la cima y ninguna pieza tapa una calzada', () => {
  const near = points.filter(([x, , z]) => Math.hypot(x - 287, z + 523) < 30);
  const crest = near.reduce((a, q) => Math.max(a, q[1]), -Infinity);
  assert.ok(crest > world.heightAt(284.5, -524.3) + 3.5, `cresta ${crest}`);
  for (const [x, y, z] of points) {
    if (!world.onRoad(x, z)) continue;
    const over = y - world.heightAt(x, z);
    assert.ok(over < 0 || over >= 4.5, `a ${over.toFixed(2)} m en ${x.toFixed(1)} ${z.toFixed(1)}`);
  }
});
