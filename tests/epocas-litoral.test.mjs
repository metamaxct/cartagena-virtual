import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scanRing, shoreline } from '../src/epocas-litoral.js';
import { sectors } from '../src/epocas-modelos.js';
import { walls } from '../src/epocas-gomera.js';

const data = JSON.parse(readFileSync(new URL('../data/epocas-base.json', import.meta.url)));
const levels = (x, z) =>
  Object.keys(sectors(data)).map((id) => shoreline(data.coast, [x], [z])(id)(0, x, z, 2));
test('El barrido no depende del sentido del polígono y admite orillas cóncavas', () => {
  const ring = [
    [0, 0],
    [4, 0],
    [4, 4],
    [3, 4],
    [3, 1],
    [1, 1],
    [1, 4],
    [0, 4],
  ];
  for (const r of [ring, [...ring].reverse()]) {
    const mask = scanRing(r, [-1, 0.5, 2, 3.5, 5], [0.5, 2, 5]);
    assert.deepEqual([...mask], [0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0]);
  }
});
test('El teatro y el istmo permanecen en tierra, el puerto interior en agua', () => {
  assert.ok(levels(74, 53).every((h) => h > 0.12));
  assert.ok(levels(559, -453).every((h) => h > 0.12));
  assert.ok(levels(120, 520).every((h) => h < 0.12));
});
test('El estero, el muelle y la Curra cambian de fase al cambiar de ciudad', () => {
  const at = (x, z, id) => shoreline(data.coast, [x], [z])(id)(0, x, z, 2);
  assert.ok(at(0, -665, 'punica') < 0.12);
  assert.ok(at(0, -665, 'romana') > 0.12);
  for (const [x, z] of [
    [340, 220],
    [400, 1210],
  ]) {
    for (const id of ['punica', 'romana', 'medieval']) assert.ok(at(x, z, id) < 0.12);
    assert.ok(at(x, z, '1899') > 0.12);
  }
});
test('Los ejes de Gomera se mantienen separados por tramos y sin segmentos vacíos', () => {
  assert.ok(walls.length >= 30);
  for (const wall of walls) {
    assert.ok(wall.length > 1);
    for (let i = 1; i < wall.length; i++) assert.notDeepEqual(wall[i - 1], wall[i]);
  }
});
