import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { buildMotorwaySigns, MOTORWAY_SIGNS } from '../src/senales-autovia.js';
import { ROAD_LIFT } from '../src/markings.js';

const map = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));
const world = createWorld(map);
const group = buildMotorwaySigns(world);
const p = group.children[0].geometry.attributes.position.array;

test('hay un pórtico por cada salida o placa de la lista', () => {
  // Cada pórtico lleva dos pares de postes: se cuentan los grupos de vértices separados más de 60 m.
  const centres = [];
  for (let i = 0; i < p.length; i += 3) {
    if (!centres.some(([x, z]) => Math.hypot(x - p[i], z - p[i + 2]) < 60)) centres.push([p[i], p[i + 2]]);
  }
  assert.ok(centres.length >= MOTORWAY_SIGNS.length, `${centres.length} grupos`);
  // Banderola de «Salida» en todas las salidas con ramal a la derecha.
  assert.equal(group.userData.flags.placed, group.userData.flags.tried, JSON.stringify(group.userData.flags));
  assert.ok(group.userData.flags.placed >= 5, JSON.stringify(group.userData.flags));
});

test('las placas dejan al menos 4,5 m libres sobre cualquier calzada', () => {
  for (let i = 0; i < p.length; i += 3) {
    const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
    if (!world.onRoad(x, z)) continue;
    const over = y - world.groundAt(x, z, null) - ROAD_LIFT;
    assert.ok(over < -0.2 || over >= 4.5, `a ${over.toFixed(2)} m en ${x.toFixed(1)} ${z.toFixed(1)}`);
  }
});
