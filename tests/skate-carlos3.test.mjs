import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { buildSkateCarlos3, inSkateCarlos3, prepareSkateCarlos3 } from '../src/skate-carlos3.js';
import { buildZermeno, inZermeno, zermenoPalms } from '../src/zermeno.js';
import { buildNewPlazas } from '../src/plazas-nuevas.js';
import { EDUCACION_POLICIA } from '../src/educacion-policia.js';

const data = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url)));

test('skatepark de Carlos III: geometría finita en su planta de OSM', () => {
  const world = createWorld(data);
  const group = buildSkateCarlos3(world);
  const pos = group.children[0].geometry.getAttribute('position');
  assert.ok(pos.count > 2000);
  for (let i = 0; i < pos.count; i++) assert.ok(Number.isFinite(pos.getX(i) + pos.getY(i) + pos.getZ(i)));
  assert.ok(inSkateCarlos3(556, -650));
  assert.ok(!inSkateCarlos3(556, -600));
});

test('Pedro Martín Zermeño: palmeras dentro del bulevar y fuera de la pista; parques de OSM añadidos', () => {
  const palms = zermenoPalms();
  assert.ok(palms.length > 35);
  for (const p of palms) {
    assert.ok(!inSkateCarlos3(p.x, p.z, 1), `${p.x},${p.z}`);
    assert.ok(inZermeno(p.x, p.z), `${p.x},${p.z}`);
  }
  const world = createWorld(data);
  for (const p of palms) assert.ok(!world.buildingAt(p.x, p.z), `palmera sobre un edificio ${p.x},${p.z}`);
  assert.ok(buildZermeno(world).children[1].geometry.getAttribute('position').count > 1000);
  assert.ok(buildNewPlazas(world).children.length === 2);
  const map = { areas: [] };
  prepareSkateCarlos3(map);
  assert.equal(map.areas.length, 2);
});

test('singulares de Ángel Bruna y Wssel de Guimbarda registrados', () => {
  for (const id of ['w48979246', 'w224746947', 'w1456297845', 'w221400851']) assert.ok(EDUCACION_POLICIA[id], id);
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /buildSkateCarlos3\(world\)/);
  assert.match(main, /buildZermeno\(world\)/);
  assert.match(main, /prepareSkateCarlos3\(map\)/);
});
