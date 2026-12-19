import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planCalleFronts } from '../src/alzados-calles.js';
import { buildElevations } from '../src/elevations.js';
import { EDUCACION_POLICIA } from '../src/educacion-policia.js';
import { applyHeights, createWorld } from '../src/world.js';

const read = (file) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));

test('alzados de calles: Real, Carlos III, Juan Fernández y Jabonerías dejan de ser cajas genéricas', () => {
  const map = read('cartagena');
  applyHeights(map.buildings, read('heights').heights);
  const world = createWorld(map);
  const singular = new Set(map.buildings.flatMap((b, i) => (EDUCACION_POLICIA[b.id] ? [i] : [])));
  const plan = planCalleFronts(world, singular, []);
  const metres = {};
  for (const { street, front } of plan.facades) metres[street] = (metres[street] ?? 0) + front.length;
  for (const [street, min] of [['Calle Ángel Bruna', 400], ['Calle Manuel Wssel de Guimbarda', 300], ['Calle San Juan', 100], ['Calle Tirso de Molina', 60], ['Calle San Vicente', 150]]) {
    assert.ok(metres[street] > min, `${street}: ${Math.round(metres[street] ?? 0)} m`);
  }
  for (const street of ['Calle Real', 'Calle Carlos III', 'Calle Juan Fernández', 'Calle Jabonerías']) {
    assert.ok(metres[street] > 300, `${street}: ${Math.round(metres[street] ?? 0)} m`);
  }
  // Las de otros pueblos con el mismo nombre (La Unión) quedan fuera.
  assert.ok(plan.facades.every(({ building }) => building.p.every(([x]) => x < 2000)));
  // Los singulares no reciben un segundo alzado, y los frentes largos se parten en tramos con aspectos distintos.
  for (const id of Object.keys(plan.fronts)) assert.ok(!EDUCACION_POLICIA[id], `${id} es singular`);
  assert.ok(Object.values(plan.fronts).some(({ edges }) => edges.some((edge) => edge.length > 3)));
  const models = buildElevations(world, plan.facades, { tileSize: 96 });
  assert.ok(models.children.every(({ geometry }) => geometry.attributes.position.array.every(Number.isFinite)));
});

test('alzados de calles: el generador va detrás de las Rondas y respeta los alzados fotográficos', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /axes\.push\(rondas\);\s*\/\/[^\n]*\n\s*const photoBuildings[^\n]*\n\s*world\.calleFronts = planCalleFronts\(world, new Set\(\[\.\.\.ownShells, \.\.\.photoBuildings\]\), axes\);\s*axes\.push\(world\.calleFronts\);/);
  for (const id of ['w224024709', 'w224543053', 'w248271386', 'w1455335818']) assert.ok(EDUCACION_POLICIA[id]);
});
