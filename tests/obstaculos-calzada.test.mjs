import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { buildMotorwaySigns, MOTORWAY_SIGNS } from '../src/senales-autovia.js';
import { buildCuatroCaminos } from '../src/cuatro-caminos.js';

const map = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));
const world = createWorld(map);
buildMotorwaySigns(world);
buildCuatroCaminos(world);

test('ni los postes de los pórticos ni las farolas de Cuatro Caminos se plantan en un carril', () => {
  const near = (x, z) => MOTORWAY_SIGNS.some(({ gore }) => Math.hypot(x - gore[0], z - gore[1]) < 420) || Math.hypot(x + 2312, z + 1341) < 80;
  for (const road of world.data.roads) {
    if (!/^(motorway|trunk|primary|secondary|tertiary|residential)/.test(road.k ?? '') || road.t) continue;
    for (let i = 1; i < road.p.length; i++) {
      const [a, b] = [road.p[i - 1], road.p[i]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = 0; s <= len; s += 1) {
        const x = a[0] + ((b[0] - a[0]) * s) / len, z = a[1] + ((b[1] - a[1]) * s) / len;
        if (near(x, z)) assert.ok(!world.obstacleAt(x, z), `obstáculo en ${road.n ?? road.k} en ${x.toFixed(1)} ${z.toFixed(1)}`);
      }
    }
  }
});
