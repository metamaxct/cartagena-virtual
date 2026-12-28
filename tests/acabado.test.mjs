import {clipStaticMeshes} from '../src/visible-ranges.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { blur, createSurroundings, dressStatic, finish, stampRing } from '../src/acabado.js';
import { createDetailCull } from '../src/visual.js';

test('los trozos de three.js que se amplían siguen existiendo y los materiales comparten los uniformes', () => {
  const { ShaderChunk, ShaderLib, UniformsUtils } = THREE;
  assert.match(ShaderChunk.shadowmap_pars_fragment, /cvRim/);
  assert.match(ShaderChunk.shadowmap_vertex, /directionalShadowMatrix\[ i \]\[ 0 \]\.z/);
  assert.match(ShaderChunk.tonemapping_pars_fragment, /vec3 CustomToneMapping\( vec3 color \) \{\s+color = max/);
  for (const name of ['lambert', 'phong']) {
    assert.match(ShaderLib[name].fragmentShader, /#include <lights_pars_begin>[\s\S]*#include <normal_fragment_maps>[\s\S]*#include <aomap_fragment>/);
    const own = UniformsUtils.clone(ShaderLib[name].uniforms);
    assert.equal(own.cvArea.value, finish.area);
    assert.equal(own.cvMap.value, ShaderLib[name].uniforms.cvMap.value);
  }
});

test('la huella de un edificio respeta el patio y el desenfoque conserva la altura media', () => {
  const n = 32, heights = new Float32Array(n * n);
  stampRing(heights, [[8, 8], [40, 8], [40, 40], [8, 40]], [[[20, 20], [28, 20], [28, 28], [20, 28]]], 0, 0, n, 2, 10);
  assert.equal(heights[5 * n + 5], 10);
  assert.equal(heights[11 * n + 11], 0, 'patio');
  assert.equal(heights[2 * n + 2], 0, 'fuera');
  const before = heights.reduce((a, b) => a + b, 0);
  blur(heights, n, 2);
  assert.ok(Math.abs(heights.reduce((a, b) => a + b, 0) - before) / before < 0.01);
  assert.ok(heights[3 * n + 10] > 0 && heights[3 * n + 10] < 10);
});

test('el entorno se calcula alrededor de la cámara y no se repite al moverse poco', () => {
  const world = { heightAt: () => 3, data: { buildings: [{ h: 12, p: [[0, 0], [20, 0], [20, 20], [0, 20]] }] } };
  const update = createSurroundings(world, [{ x: 40, z: 40 }], () => 15);
  assert.equal(update({ x: 0, z: 0 }, true), true);
  assert.deepEqual([finish.area.x, finish.area.y], [-256, -256]);
  const { data } = THREE.ShaderLib.lambert.uniforms.cvMap.value.image;
  const at = (x, z, c) => THREE.DataUtils.fromHalfFloat(data[(Math.floor((z + 256) / 2) * 256 + Math.floor((x + 256) / 2)) * 4 + c]);
  assert.ok(at(10, 10, 0) > 14 && at(100, 100, 0) === 3);
  assert.ok(at(40, 40, 3) > 0.8 && at(100, 100, 3) === 0);
  assert.equal(update({ x: 30, z: 0 }, true), false);
  assert.equal(update({ x: 90, z: 0 }, true), true);
});

test('la obra fija recibe sombra y relieve, y lo transparente no', () => {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(1,1,1,16,16,16), new THREE.MeshLambertMaterial());
  const glass = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial({ transparent: true }));
  dressStatic(new THREE.Group().add(wall, glass));
  assert.ok(wall.receiveShadow && wall.castShadow && wall.material.defines.CV_RELIEF);
  assert.ok(!glass.receiveShadow && !glass.material.defines);
  assert.deepEqual(clipStaticMeshes(wall), [wall], 'clipStaticMeshes sigue recortando con oclusión precalculada');
});

test('los objetos pequeños se ocultan de lejos sin tocar visible, y los móviles nunca', () => {
  const small = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial());
  const boat = small.clone();
  boat.position.x = 5;
  const cull = createDetailCull([small, boat]);
  cull(new THREE.Vector3(2000, 0, 0));
  assert.deepEqual([small.layers.mask, boat.layers.mask, small.visible], [0, 1, true]);
  cull(new THREE.Vector3(50, 0, 0));
  assert.equal(small.layers.mask, 1);
});
