import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { buildProps } from '../src/props.js';

test('las copas y las farolas reutilizan vértices sin alterar sus triángulos ni sus instancias', () => {
  const world = {
    data: { roads: [{ k: 'residential', w: 6, p: [[400, -100], [500, -100]] }], areas: [] },
    heightAt: () => 1,
    groundAt: () => 1,
    buildingAt: () => null,
    onRoad: () => false,
    decks: { at: () => null, own: () => null },
    tunnels: [],
    addObstacle() {},
  };
  const trees = [
    { x: 1600, z: 0, kind: 'laurel' },
    { x: 1610, z: 0, palm: true },
    { x: 1620, z: 0, kind: 'date', palm: true },
    { x: 1630, z: 0, kind: 'fan', palm: true },
  ];
  const props = buildProps(world, { trees });
  const layer = (hex) => props.children.filter((mesh) => mesh.material.color?.getHex() === hex);

  for (const [hex, corners, x] of [
    [0x455b3b, 840, 1600], [0x3f7d3a, 216, 1610], [0x547841, 432, 1620], [0x657e47, 336, 1630],
  ]) {
    const crowns = layer(hex);
    assert.equal(crowns.length, 1);
    const [crown] = crowns;
    assert.equal(crown.count, 1);
    assert.equal(crown.instanceMatrix.array[12], x);
    assert.equal(crown.geometry.index.count, corners);
    assert.ok(crown.geometry.attributes.position.count < corners);
  }

  const poles = layer(0x20272b);
  assert.equal(poles.reduce((total, pole) => total + pole.count, 0), 5);
  const geometry = poles[0].geometry;
  assert.ok(geometry.attributes.position.count < geometry.index.count);
  const flat = geometry.toNonIndexed();
  const parts = [
    new THREE.CylinderGeometry(0.06, 0.11, 4.2, 6).translate(0, 2.1, 0),
    new THREE.BoxGeometry(0.08, 0.08, 0.7).translate(0, 4.15, 0.3),
  ].map((part) => part.toNonIndexed());
  for (const key of ['position', 'normal']) {
    assert.deepEqual([...flat.attributes[key].array], parts.flatMap((part) => [...part.attributes[key].array]));
  }
});
