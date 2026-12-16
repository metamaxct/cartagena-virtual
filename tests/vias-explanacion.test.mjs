import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { carveRailways, railProfile, inStationYard } from '../src/vias.js';
import { prepareTorreciegaOverpass } from '../src/torreciega.js';
const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));

test('la explanación suaviza el perfil de las vías (curvatura del percentil 99 menor)', () => {
  const vias = read('vias.json');
  const p99 = (world) => {
    const c = [];
    for (const l of vias.lines) {
      if (l.tunnel || l.bridge) continue;
      const p = railProfile(world.heightAt, l);
      for (let i = 2; i < p.length; i++) if (!inStationYard(p[i].x, p[i].z) && p[i].ground > 1) c.push(Math.abs(p[i].ground - 2 * p[i - 1].ground + p[i - 2].ground));
    }
    c.sort((a, b) => a - b);
    return c[Math.floor(c.length * 0.99)];
  };
  const before = p99(createWorld(read('cartagena.json')));
  const map = read('cartagena.json');
  assert.ok(carveRailways(map, vias) > 100);
  assert.ok(p99(createWorld(map)) < before * 0.8);
});

test('el paso elevado de Torreciega deja al menos 6 m de gálibo sobre las dos vías', () => {
  const map = read('cartagena.json');
  prepareTorreciegaOverpass(map);
  const world = createWorld(map);
  for (const [x, z, rail] of [[1220, -1454, 10.9], [1245, -1508, 12.9]]) {
    const deck = world.decks.at(x, z, 40);
    assert.ok(deck && deck.y - 0.8 - rail > 6, `gálibo en ${x},${z}`);
    assert.ok(world.heightAt(x + 3, z - 1) < rail + 1.5, 'bajo el tablero no hay terraplén');
  }
});
