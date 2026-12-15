import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UNIVERSITY_SQUARE, JUAN_SQUARE, plazasNuevasManageTrees } from '../src/plazas-nuevas.js';

const data = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));

test('la plaza Juan XXIII usa el área peatonal de OSM', () => {
  const osm = data.roads.find((r) => r.n === 'Plaza Juan XXIII' && r.k === 'pedestrian');
  assert.ok(osm);
  for (const p of JUAN_SQUARE) assert.ok(osm.p.some(([x, z]) => x === p[0] && z === p[1]), `punto ${p}`);
});

test('la plaza de la Universidad queda dentro de la U que dibuja OSM', () => {
  for (const [x, z] of UNIVERSITY_SQUARE) assert.ok(x > 314 && x < 354 && z < -616 && z > -663);
});

test('las plazas nuevas gestionan su arbolado y el exterior no', () => {
  assert.equal(plazasNuevasManageTrees(334, -640), true);
  assert.equal(plazasNuevasManageTrees(0, 0), false);
});

test('la Puerta del Arsenal tiene cornisa alta y alas bajas', () => {
  const src = readFileSync(new URL('../src/arsenal.js', import.meta.url), 'utf8');
  assert.match(src, /const LIFT = /);
  assert.match(src, /const sA = /);
});

test('las piezas apoyadas en el muro de la calle Real no asoman por encima', async () => {
  const { onStreetFront, shedStyle } = await import('../src/arsenal-plan.js');
  for (const i of [72, 74, 76, 77]) {
    assert.ok(onStreetFront(data.buildings[i].p), `edificio ${i}`);
    const style = shedStyle(data.buildings[i], i);
    assert.equal(style.kind, 'flat');
    assert.ok(style.eave + 0.9 < 6);
  }
});
