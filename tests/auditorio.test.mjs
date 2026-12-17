import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { extendMap } from '../src/map-extension.js';
import { AUDITORIO, auditorioRows, buildAuditorioTorres, inAuditorioTorres } from '../src/auditorio-torres.js';
import { createTraffic, tunnelOf } from '../src/traffic.js';

const read = (file) => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'));
const map = read('cartagena.json');
for (const file of ['avance-costa.json', 'escombreras.json', 'algameca.json']) extendMap(map, read(file));
const world = createWorld(map);

test('auditorio del Parque Torres: gradas que suben por el cerro, sobre el relieve, y no se atraviesan', () => {
  const { floor, rows } = auditorioRows(world);
  assert.ok(rows.length > 30);
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i].y > rows[i - 1].y);
  assert.ok(rows[0].y > floor);
  const group = buildAuditorioTorres(world);
  assert.ok(group.userData.triangles > 3000 && group.userData.triangles < 15000, `${group.userData.triangles}`);
  const a = ((AUDITORIO.from + AUDITORIO.to) / 2) * Math.PI / 180;
  const x = AUDITORIO.x + Math.sin(a) * 30, z = AUDITORIO.z + Math.cos(a) * 30;
  assert.ok(inAuditorioTorres(x, z));
  assert.ok(world.obstacleAt(x, z, 1) || world.obstacleAt(AUDITORIO.x, AUDITORIO.z, 1));
  assert.ok(!inAuditorioTorres(AUDITORIO.x - 40, AUDITORIO.z + 40));
});

test('el tráfico entra en los túneles y rueda por su suelo, no por el monte', () => {
  const { graph } = createTraffic(world, { spawn: false });
  const inside = graph.edges.filter((e) => tunnelOf(world, e.road));
  assert.ok(inside.length >= 2, `${inside.length}`);
  for (const e of inside) {
    const tunnel = tunnelOf(world, e.road);
    const [x, z] = e.pts[Math.floor(e.pts.length / 2)];
    assert.ok(world.groundAt(x, z, tunnel) < world.heightAt(x, z) + 0.5);
  }
});
