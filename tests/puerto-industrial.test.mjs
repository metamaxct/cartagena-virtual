import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { buildContainerTerminal } from '../src/contenedores.js';
import { buildNavantia, CARPA } from '../src/navantia.js';

const world = createWorld(JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url))));

test('la terminal de Santa Lucía tiene grúas pórtico y cientos de contenedores', () => {
  const { containers, cranes } = buildContainerTerminal(world).userData;
  assert.equal(cranes, 3);
  assert.ok(containers > 500, `${containers}`);
});

test('la carpa de Navantia queda en la explanada, sin pisar calles ni edificios', () => {
  buildNavantia(world);
  const { centre, along, length, half } = CARPA;
  const out = [-along[1], along[0]];
  for (let s = -length / 2; s <= length / 2; s += 4) {
    for (let t = -half; t <= half; t += 4) {
      const x = centre[0] + along[0] * s + out[0] * t, z = centre[1] + along[1] * s + out[1] * t;
      assert.ok(!world.buildingAt(x, z), `edificio en ${x},${z}`);
      assert.ok(world.heightAt(x, z) > -0.5, `agua en ${x},${z}`);
    }
  }
});
