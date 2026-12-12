import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInterior } from '../src/interiors.js';

test('Fortuna, Refugio y Augusteum son escenas transitables de escala humana', () => {
  const interiors = ['fortuna', 'refugio', 'augusteum'].map(createInterior);
  assert.ok(interiors.every(({ scene, camera }) => scene.isScene && camera.isPerspectiveCamera));
  assert.equal(new Set(interiors.map(({ scene }) => scene.name)).size, 3);
  assert.ok(interiors[0].scene.getObjectByName('impluvium · borde norte'));
  assert.equal(interiors[1].scene.getObjectByName('texto').count,30);
  assert.equal(interiors[1].scene.children.filter(node=>node.name==='vitrina').length,2);
  assert.ok(interiors[2].scene.children.some((node) => node.name === 'busto romano'));
  for (const { scene } of interiors) {
    assert.ok(scene.children.some((node) => node.name === 'muro norte'));
    assert.ok(scene.children.some((node) => node.name === 'muro oeste'));
    assert.ok(scene.children.some((node) => node.name === 'dintel de entrada'));
  }
  const mosaic = interiors[0].scene.getObjectByName('teselas del mosaico');
  assert.ok(mosaic?.isInstancedMesh && mosaic.count === 81);
  for (const { camera } of interiors) assert.ok(Math.abs(camera.position.y - 1.65) < 1e-6);
  interiors.forEach(({ dispose }) => dispose());
});

test('el movimiento gira, avanza y no atraviesa los muros', () => {
  const { camera, move } = createInterior('refugio');
  const start = camera.position.clone();
  const forward = camera.getWorldDirection(new (camera.position.constructor)());
  move(1, 0, 0.1);
  const travelled = camera.position.clone().sub(start);
  assert.ok(travelled.length() > 0);
  assert.ok(travelled.dot(forward) > 0, 'avance en el sentido de la cámara');
  assert.ok(camera.position.z < start.z, 'el interior queda hacia -z');
  move(0, 1, 0.1);
  const left = camera.getWorldDirection(new (camera.position.constructor)());
  assert.ok(left.x < 0, 'giro positivo mira a la izquierda');
  for (let i = 0; i < 500; i++) move(1, 0, 0.1);
  assert.ok(Math.abs(camera.position.x) < 6);
  assert.ok(Math.abs(camera.position.z) < 7);
});

test('rechaza identificadores no incluidos', () => {
  assert.throws(() => createInterior('teatro'), RangeError);
});
