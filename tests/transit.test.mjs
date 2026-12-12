import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { busInService, trafficDensity } from '../src/transit.js';
import { createTraffic, lanePoint } from '../src/traffic.js';
import { createCar, createWorld } from '../src/world.js';

const data = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));

test('el ciclo diario reduce los coches de madrugada y limita cada servicio a su franja', () => {
  assert.ok(trafficDensity(4) < trafficDensity(7));
  assert.equal(trafficDensity(8), 1);
  assert.equal(trafficDensity(18), 1);
  assert.equal(trafficDensity(25), trafficDensity(1));
  assert.equal(busInService({ line: 'L1', id: 14488995 }, 6.5), true);
  assert.equal(busInService({ line: 'L1', id: 3262156 }, 6.5), false);
  assert.equal(busInService({ line: 'L8' }, 7), true);
  assert.equal(busInService({ line: 'L9' }, 23), false);
  assert.equal(busInService({ line: 'L12' }, 8.99), false);
  assert.equal(busInService({ line: 'L12' }, 9), true);
});

test('las dos líneas circulares del Icue Bus siguen la calzada del túnel de Gisbert', () => {
  const world = createWorld(data);
  const traffic = createTraffic(world, { max: 0 });
  const gisbert = world.tunnels.find(({ n }) => n === 'Calle Gisbert');
  const [first, second] = ['L8', 'L9'].map((line) => traffic.buses.find((bus) => bus.route.line === line));
  for (const bus of [first, second]) {
    assert.ok(bus.loop && bus.stops.length >= 15);
    const tunnel = bus.samples.findIndex((sample) => sample?.road.t && sample.road.n === 'Calle Gisbert');
    assert.ok(tunnel > 0);
    bus.s = (tunnel + 6) * bus.spacing;
    bus.stop = bus.stops.length;
    const p = lanePoint(bus.edge, 1, bus.s, 0, {});
    const player = createCar({ x: p.x + 70, z: p.z, heading: 0 });
    traffic.setHour(12);
    traffic.update(1 / 60, player);
    assert.ok(bus.active);
    assert.equal(bus.y, world.groundAt(bus.x, bus.z, gisbert));
    assert.ok(bus.y < world.heightAt(bus.x, bus.z));
    traffic.setHour(3);
    traffic.update(1 / 60, player);
    assert.equal(bus.active, false);
  }
});
