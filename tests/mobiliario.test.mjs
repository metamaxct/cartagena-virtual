import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { extendMap } from '../src/map-extension.js';
import { coastGround } from '../src/costa.js';
import { buildContainerTerminal, prepareTerminal, QUAY } from '../src/contenedores.js';
import { buildMobiliario } from '../src/mobiliario.js';
import { DECKS } from '../src/costa-plan.js';
import { streetLamps } from '../src/furniture.js';
import { urbanIndex } from '../src/urbano.js';

const read = (file) => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'));

test('terminal de Santa Lucía: explanada llana, carretillas, torres de luz y valla con entrada', () => {
  const map = read('cartagena.json');
  prepareTerminal(map);
  const world = createWorld(map, { groundOverlay: coastGround });
  // El relieve ya no asoma por encima de la losa del patio.
  for (const [s, t] of [[60, 120], [200, 200], [330, 150]]) {
    const [x, , z] = QUAY.at(s, 0, t);
    assert.ok(Math.abs(world.heightAt(x, z) - 2.28) < 0.01, `${s}, ${t}`);
  }
  const { stackers, tractors, masts, gates, containers } = buildContainerTerminal(world).userData;
  assert.ok(containers > 500);
  assert.ok(stackers >= 5 && tractors >= 4 && masts.length >= 8, `${stackers} ${tractors} ${masts.length}`);
  // La entrada de camiones queda abierta, sobre la calle de servicio, y la valla corta el paso fuera de ella.
  assert.ok(gates.some(({ at: [x, z] }) => world.onRoad(x, z)));
  const ring = DECKS.find((p) => /Plataforma del Muelle de Santa Lucía/.test(p.name)).p;
  const [a, b] = [ring[11], ring[12]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const post = [a[0] + (b[0] - a[0]) * 5 / len, a[1] + (b[1] - a[1]) * 5 / len];
  assert.equal(world.blockedAt(...post), 'objeto');
});

const map = read('cartagena.json');
for (const file of ['avance-costa.json', 'escombreras.json', 'algameca.json', 'costa-ampliada.json', 'barrios.json', 'rutas.json']) extendMap(map, read(file));
const world = createWorld(map);
const data = read('mobiliario.json');

test('paradas y reciclaje en la orilla, nunca en la calzada ni dentro de una casa', () => {
  const { counts, placed } = buildMobiliario(world, data).userData;
  assert.ok(counts.shelters > 80 && counts.poles > 150 && counts.recycling > 30, JSON.stringify(counts));
  for (const { x, z } of placed) {
    assert.ok(!world.onRoad(x, z), `en la calzada: ${x}, ${z}`);
    assert.ok(!world.buildingAt(x, z), `en un edificio: ${x}, ${z}`);
  }
  // Carreteras de fuera: hitos y bionda, pero no en el centro.
  assert.ok(counts.delineators > 1000 && counts.guardrail > 1000, JSON.stringify(counts));
});

test('farolas en los barrios con casas y ninguna en la carretera de las baterías', () => {
  const urban = urbanIndex(world.data.buildings);
  const lamps = streetLamps(world, 550, { urban, mapped: data.lamps });
  const within = (x0, x1, z0, z1) => lamps.filter(({ x, z }) => x > x0 && x < x1 && z > z0 && z < z1).length;
  // Alrededor de la calle Floridablanca, al norte del centro.
  assert.ok(within(-1700, -1400, -4100, -3800) > 20);
  // Ninguna fuera de las zonas con casas, salvo las cartografiadas en OSM.
  // Carretera de Escombreras, junto al talud.
  assert.equal(lamps.filter(({ x, z }) => Math.hypot(x - 2247, z - 2549) < 150).length, 0);
  const osm = data.lamps;
  for (const l of lamps) {
    // Las calles del centro siguen con farolas algo más allá de su radio.
    if (Math.hypot(l.x, l.z) < 1300 || urban(l.x, l.z)) continue;
    assert.ok(osm.some(([x, z]) => Math.hypot(x - l.x, z - l.z) < 0.5), `farola suelta en ${l.x}, ${l.z}`);
  }
});
