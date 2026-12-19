import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { walkups } from '../src/beacons.js';
import { FORT_STOPS, EXTRA_GUIDE_STOPS, GUIDE_APPROACHES, NARRATIONS } from '../src/guide-text.js';
import { createRoadNet, tourStops } from '../src/tours.js';
import { createWorld } from '../src/world.js';
import { fitView } from '../src/navmap.js';
import { groupTouristPins, searchTouristEntries, touristEntries } from '../src/tourist-map.js';

const world = createWorld(JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8')));
const { sights } = tourStops(createRoadNet(world), world);
const places = [
  ...[...sights, ...FORT_STOPS, ...EXTRA_GUIDE_STOPS]
    .filter(point => NARRATIONS[point.id])
    .map(point => ({ ...point, ...GUIDE_APPROACHES[point.id] })),
  ...walkups,
];
const entries = touristEntries(places);

test('el mapa conserva las balizas reales con categoría, relato y datos de acceso', () => {
  assert.equal(entries.length, places.length);
  assert.equal(entries.length, Object.keys(NARRATIONS).length + walkups.length);
  for (const entry of entries) {
    assert.equal(entry.point, places.find(point => point.id === entry.point.id));
    assert.notEqual(entry.category.id, 'otros', entry.point.id);
    assert.ok(entry.history.join(' ').length > 100, entry.point.id);
  }
  const route = entries.find(entry => entry.point.id === 'teatro');
  assert.ok(Number.isFinite(route.point.angle));
  assert.equal(route.related[0].id, 'cine1');
  const chronicle = entries.find(entry => entry.point.id === 'baterias1');
  assert.equal(chronicle.history[0], chronicle.point.cues.es[0][1]);
  assert.ok(chronicle.history.every(Boolean));
});

test('la búsqueda ignora acentos y orden de las palabras y respeta la categoría', () => {
  const keys = (query, category = '') => searchTouristEntries(entries, query, category).map(entry => entry.point.id);
  assert.deepEqual(keys(' ROMANO teatro ', 'arqueologia'), ['anfiteatro', 'teatro']);
  assert.deepEqual(keys('federico casal'), ['per04']);
  assert.deepEqual(keys('gonzalez-pola'), ['cavite']);
  assert.deepEqual(keys('punica muralla'), ['punica']);
  assert.deepEqual(keys('catedral inexistente'), []);
  assert.deepEqual(keys('faro navidad', 'defensa'), []);
  assert.deepEqual(keys('faro navidad', 'mar'), ['faronavidad']);
  assert.ok(keys('palacio', 'modernismo').includes('palacio'));
  assert.ok(keys('', 'museos').includes('arqua'));
});

test('el encuadre incluye las balizas costeras y agrupa las que se solapan', () => {
  const width = 315;
  const height = 265;
  const view = fitView(entries.map(({ point }) => [point.x, point.z]), width, height, 30, { min: 0.006, max: 5 });
  const selected = entries.find(entry => entry.point.id === 'teatro');
  const overview = groupTouristPins(entries, view, width, height, selected);
  assert.deepEqual(new Set(overview.flatMap(pin => pin.entries)), new Set(entries));
  assert.ok(overview.length < entries.length / 2);
  assert.ok(overview.at(-1).selected);
  assert.ok(overview.at(-1).entries.includes(selected));
  const local = groupTouristPins(entries, { x: selected.point.x, z: selected.point.z, k: 3 }, width, height, selected);
  assert.ok(local.length > 0);
  assert.ok(local.flatMap(pin => pin.entries).length < entries.length);
  assert.deepEqual(local.at(-1).entries, [selected]);
});
