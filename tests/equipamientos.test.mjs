import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { extendMap } from '../src/map-extension.js';
import { EQUIPAMIENTOS, buildEquipamientos, equipamientosBuildings } from '../src/equipamientos.js';
import { FUENTE_ALAMEDA, buildFuenteAlameda, inFuenteAlameda } from '../src/fuente-alameda.js';

const read = (file) => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'));
const map = read('cartagena.json');
for (const file of ['avance-costa.json', 'escombreras.json', 'algameca.json']) extendMap(map, read(file));
const world = createWorld(map);

test('equipamientos: UNED, hospitales y Parque de Seguridad sustituyen sus cajas genéricas', () => {
  const ids = new Set(world.data.buildings.map((b) => b.id));
  for (const id of Object.keys(EQUIPAMIENTOS)) assert.ok(ids.has(id), id);
  const indices = equipamientosBuildings(world);
  assert.equal(indices.length, Object.keys(EQUIPAMIENTOS).length);
  const mesh = buildEquipamientos(world).children.find((c) => c.isMesh);
  assert.equal(mesh.userData.count, indices.length);
  const tris = mesh.geometry.attributes.position.count / 3;
  assert.ok(tris > 5000 && tris < 60000, String(tris));
  // La UNED es un cubo de siete plantas y Santa Lucía, el hospital grande, sube por encima del zócalo.
  assert.ok(EQUIPAMIENTOS.w77213471.h > 20);
  assert.ok(EQUIPAMIENTOS.w84944994.h > 20);
  // El bloque principal del Rosell y el antiguo hospital de la Cruz Roja ya tenían modelo propio.
  assert.ok(!EQUIPAMIENTOS.w221476094 && !EQUIPAMIENTOS.w342737491);
});

test('Fuente de la Alameda de San Antón: estanque en la mediana con la escultura al norte', () => {
  const [cx, cz] = [(FUENTE_ALAMEDA[0][0] + FUENTE_ALAMEDA[2][0]) / 2, (FUENTE_ALAMEDA[0][1] + FUENTE_ALAMEDA[2][1]) / 2];
  assert.ok(inFuenteAlameda(cx, cz));
  assert.ok(!world.onRoad(cx, cz));
  const group = buildFuenteAlameda(world);
  assert.ok(group.children[0].geometry.attributes.position.count / 3 > 1000);
  // El coche no atraviesa ni el estanque ni la escultura.
  assert.ok(world.obstacleAt(cx, cz));
  assert.ok(world.obstacleAt(-757.5, -1193.5));
  // Las calzadas de los dos lados siguen libres.
  assert.ok(!inFuenteAlameda(cx + 12, cz - 5));
});
