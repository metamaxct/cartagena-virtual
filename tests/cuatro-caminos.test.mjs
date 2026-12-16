import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld, createCar, stepCar } from '../src/world.js';
import { buildCuatroCaminos, roundaboutShape } from '../src/cuatro-caminos.js';
import { ROAD_LIFT } from '../src/markings.js';

const map = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));
const world = createWorld(map);
const group = buildCuatroCaminos(world);
const p = group.children[0]?.geometry.attributes.position.array ?? [];
const shape = roundaboutShape(world);

test('la rotonda tiene el tamaño de la real (unos 60 m de diámetro exterior)', () => {
  assert.ok(shape.outer * 2 > 52 && shape.outer * 2 < 70, `${(shape.outer * 2).toFixed(1)} m`);
  assert.ok(p.length > 1000);
});

test('nada de la isla, las isletas ni las farolas pisa la calzada', () => {
  for (let i = 0; i < p.length; i += 3) {
    const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
    if (!world.onRoad(x, z)) continue;
    const over = y - world.heightAt(x, z) - ROAD_LIFT;
    assert.ok(over < 0.1 || over >= 4.5, `a ${over.toFixed(2)} m en ${x.toFixed(1)} ${z.toFixed(1)}`);
  }
});

test('un coche da la vuelta a la rotonda por el anillo sin chocar con la isla', () => {
  const [cx, cz] = shape.centre;
  const car = createCar({ x: cx + shape.radius, z: cz, heading: Math.PI });
  for (let i = 0; i < 600; i++) {
    const a = Math.atan2(car.z - cz, car.x - cx);
    const want = Math.atan2(-Math.sin(a), Math.cos(a)) + (Math.hypot(car.x - cx, car.z - cz) - shape.radius) * 0.05;
    let diff = want - car.heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    stepCar(world, car, { throttle: 0.35, steer: Math.max(-1, Math.min(1, diff * 3)) }, 1 / 30);
  }
  assert.ok(Math.abs(Math.hypot(car.x - cx, car.z - cz) - shape.radius) < shape.outer - shape.radius + 1);
});
