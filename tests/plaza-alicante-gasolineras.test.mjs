import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onPlazaAlicante, plazaAlicanteIslands, plazaAlicantePalms } from '../src/plaza-alicante.js';
import { STATIONS, prepareGasolineras } from '../src/gasolineras.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));

test('Plaza de Alicante: dos isletas en media luna con palmeras, fuera de las calzadas del paseo', () => {
  const islands = plazaAlicanteIslands();
  assert.equal(islands.length, 2);
  assert.ok(islands[0].every(([, z]) => z <= -797.7) && islands[1].every(([, z]) => z >= -776.9));
  assert.ok(!onPlazaAlicante(948, -787));
  const palms = plazaAlicantePalms();
  assert.equal(palms.length, 6);
  for (const p of palms) assert.ok(onPlazaAlicante(p.x, p.z));
});

test('Gasolineras: cada marquesina existe en los datos y contiene su nodo; tiendas de una planta', () => {
  const map = read('cartagena');
  const byId = new Map(map.buildings.map((b) => [b.id, b]));
  const inside = (ring, x, z) => {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, zi] = ring[i], [xj, zj] = ring[j];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
    }
    return hit;
  };
  assert.ok(STATIONS.length >= 15);
  for (const [id, x, z, , canopy] of STATIONS) {
    if (!canopy) continue;
    const b = byId.get(canopy);
    assert.ok(b, `${id} ${canopy}`);
    assert.ok(inside(b.p, x, z), `${id} fuera de ${canopy}`);
  }
  prepareGasolineras(map);
  for (const shop of STATIONS.flatMap((s) => s[5])) assert.equal(byId.get(shop)?.h, 4.2, shop);
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /buildGasolineras\(world\)/);
  assert.match(main, /gasolinerasBuildings\(world\)/);
  assert.match(main, /buildPlazaAlicante\(world\)/);
});

test('Balcones Azules: el pabellón del nº 19 no se levanta como bloque y la calle lleva cipreses y enlosado', async () => {
  const { BALCONES_PAVILION, balconesBuildings, balconesCypresses } = await import('../src/balcones-azules.js');
  const { createWorld } = await import('../src/world.js');
  const world = createWorld(read('cartagena'));
  const skip = balconesBuildings(world);
  assert.equal(skip.size, 1);
  assert.equal(world.data.buildings[[...skip][0]].id, BALCONES_PAVILION);
  assert.ok(balconesCypresses(world).length >= 8);
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /balconesBuildings\(world\)/);
  assert.match(main, /buildBalconesAzules\(world\)/);
  const plan = readFileSync(new URL('../src/casco-streets-plan.js', import.meta.url), 'utf8');
  assert.match(plan, /w224982124: \{[^}]*stoneBase/);
});
