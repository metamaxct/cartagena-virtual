import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld, createCar, stepCar, tunnelFrame } from '../src/world.js';
import { extendMap } from '../src/map-extension.js';
import { ESCOMBRERAS_TUNNELS, prepareEscombrerasTunnels } from '../src/tunel-escombreras.js';

const load = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const map = load('cartagena');
extendMap(map, load('avance-costa'));
extendMap(map, load('escombreras'));
prepareEscombrerasTunnels(map);
const world = createWorld(map);

test('los dos túneles hacia Escombreras existen, con su boca real y su cota', () => {
  for (const spec of ESCOMBRERAS_TUNNELS) {
    const tunnel = world.tunnels.find((t) => t.n === spec.n);
    assert.ok(tunnel, spec.n);
    assert.ok(Math.hypot(tunnel.a[0] - spec.from[0], tunnel.a[1] - spec.from[1]) < 0.1);
    // La calzada de fuera queda a la cota del túnel en las dos bocas, o el coche no entraría.
    for (const [s, out] of [[0, -4], [tunnel.length, 4]]) {
      const x = tunnel.a[0] + tunnel.u[0] * (s + out), z = tunnel.a[1] + tunnel.u[1] * (s + out);
      const floor = tunnel.y[s ? 1 : 0];
      assert.ok(Math.abs(world.heightAt(x, z) - floor) < 3, `${spec.n}: ${world.heightAt(x, z).toFixed(1)} frente a ${floor}`);
    }
  }
});

test('se cruza el túnel largo de Cala Cortina a Escombreras en coche, en los dos sentidos', () => {
  const tunnel = world.tunnels.find((t) => t.n === ESCOMBRERAS_TUNNELS[0].n);
  for (const way of [1, -1]) {
    const s0 = way === 1 ? -15 : tunnel.length + 15;
    const car = createCar({ x: tunnel.a[0] + tunnel.u[0] * s0, z: tunnel.a[1] + tunnel.u[1] * s0, heading: Math.atan2(tunnel.u[0] * way, tunnel.u[1] * way) });
    let s = s0, inside = 0, hits = 0;
    for (let i = 0; i < 3000 && (way === 1 ? s < tunnel.length + 10 : s > -10); i++) {
      stepCar(world, car, { throttle: 0.8, steer: 0 }, 1 / 30);
      s = tunnelFrame(tunnel, car.x, car.z).s;
      if (car.tunnel === tunnel) inside++;
      if (car.hit) hits++;
    }
    assert.ok(way === 1 ? s >= tunnel.length + 10 : s <= -10, `no lo ha cruzado (s = ${s.toFixed(1)})`);
    assert.ok(inside > 100, 'no ha ido por dentro');
    assert.equal(hits, 0);
  }
});
