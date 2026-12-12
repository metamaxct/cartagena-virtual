import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.js';
import { createWorld } from '../src/world.js';
import { createStreetLife, signalCrossings, stepCrossing, TERRACE_TABLES } from '../src/streetlife.js';

const data = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));

test('solo prepara cruces semaforizados alineados con las señales', () => {
  const marks = { crossings: [
    { t: 's', p: [-5, 0, 5, 0] },
    { t: 'z', p: [-5, 20, 5, 20] },
  ] };
  const signals = [
    { x: 0, z: 2, dx: 0, dz: 1, state: 0 },
    { x: 0, z: 30, dx: 0, dz: 1, state: 0 },
  ];
  const crossings = signalCrossings(marks, signals);
  assert.equal(crossings.length, 1);
  assert.equal(crossings[0].signals[0], signals[0]);
});

test('espera al rojo, completa el cruce y cambia el sentido', () => {
  const signals = [{ state: 2 }];
  const person = { active: false, crossing: { length: 4 }, speed: 1, dir: 1, progress: 0 };
  assert.equal(stepCrossing(person, 1, signals), false);
  assert.equal(person.active, false);
  signals[0].state = 0;
  assert.equal(stepCrossing(person, 1, signals), false);
  assert.equal(person.active, true);
  assert.equal(stepCrossing(person, 4, signals), true);
  assert.equal(person.active, false);
  assert.equal(person.dir, -1);
});

test('usa los bancos cartografiados y añade clientes en las terrazas existentes', () => {
  const world = createWorld(data);
  const signals = [{ x: 0, z: 2, dx: 0, dz: 1, state: 2 }];
  const life = createStreetLife(world, {
    marks: { crossings: [{ t: 's', p: [-5, 0, 5, 0] }] },
    signals,
    streetObjects: [['bench', 568.5, -787.3, 1, { seats: 4 }], ['lamp', 20, 20, 2]],
    maxCrossers: 2,
  });
  assert.equal(life.crossings.length, 1);
  assert.ok(life.seated >= TERRACE_TABLES.reduce((n, table) => n + table.seats, 0) - 1);
  assert.equal(life.walkers.length, 1);
  assert.ok(life.group.children.every((mesh) => mesh.isInstancedMesh));
  life.update(1 / 60, { x: 0, z: 0 });
});

test('coloca clientes en las sillas reales y a altura de asiento', () => {
  const world = createWorld(data);
  const life = createStreetLife(world, { streetObjects: [], maxSeated: 0, maxCrossers: 0 });
  life.update(1 / 60, { x: 40, z: -156 });
  const [torso, , leftLeg, rightLeg, seatedLegs] = life.group.children;
  const table = TERRACE_TABLES[0];
  const chairAngle = table.angle;
  const expectedX = table.x + Math.cos(chairAngle) * 0.75;
  const expectedZ = table.z + Math.sin(chairAngle) * 0.75;
  const pose = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  torso.getMatrixAt(0, matrix);
  matrix.decompose(pose, new THREE.Quaternion(), new THREE.Vector3());
  assert.ok(Math.hypot(pose.x - expectedX, pose.z - expectedZ) < 0.01);
  assert.ok(Math.abs(pose.y - (world.groundAt(expectedX, expectedZ) - 0.02)) < 0.02);
  seatedLegs.getMatrixAt(0, matrix);
  matrix.decompose(new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3());
  leftLeg.getMatrixAt(0, matrix);
  const hiddenScale = new THREE.Vector3();
  matrix.decompose(new THREE.Vector3(), new THREE.Quaternion(), hiddenScale);
  assert.equal(hiddenScale.length(), 0, 'las piernas caminantes se ocultan al sentarse');
});

test('alinea los sentados al eje de los bancos cartografiados', () => {
  const world = createWorld(data);
  const bench = ['bench', 568.5, -787.3, 1, { seats: 4, direction: 90 }];
  const life = createStreetLife(world, { streetObjects: [bench], maxSeated: 2, maxCrossers: 0 });
  life.update(1 / 60, { x: 568.5, z: -787.3 });
  const torso = life.group.children[0];
  const pose = new THREE.Vector3(), rotation = new THREE.Quaternion(), scale = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  torso.getMatrixAt(0, matrix);
  matrix.decompose(pose, rotation, scale);
  const axis = Math.PI + Math.PI / 2;
  const span = 0.96 - 0.28;
  assert.ok(Math.abs(pose.x - (bench[1] - Math.cos(axis) * span)) < 0.02);
  assert.ok(Math.abs(pose.z - (bench[2] - Math.sin(axis) * span)) < 0.02);
  const facing = new THREE.Vector3(0, 0, 1).applyQuaternion(rotation);
  assert.ok(facing.x > 0.98 && Math.abs(facing.z) < 0.02, 'mira hacia delante del banco');
});

test('mantiene matrices y colores de peatones fijos entre frames', () => {
  const world = createWorld(data);
  const life = createStreetLife(world, { streetObjects: [], maxSeated: 0, maxCrossers: 0 });
  life.update(1 / 60, { x: 40, z: -156 });
  const fixed = life.group.children.slice(0, 5);
  const versions = fixed.map((mesh) => mesh.instanceMatrix.version);
  const colors = fixed.map((mesh) => mesh.instanceColor?.array.slice());
  const matrices = fixed.map((mesh) => mesh.instanceMatrix.array.slice());
  life.update(1 / 60, { x: 40.1, z: -156.1 });
  assert.deepEqual(fixed.map((mesh) => mesh.instanceMatrix.version), versions);
  assert.deepEqual(fixed.map((mesh) => mesh.instanceMatrix.array), matrices);
  assert.deepEqual(fixed.map((mesh) => mesh.instanceColor?.array), colors);
});

test('anima ambas piernas al cruzar sin recalcular los colores', () => {
  const world = createWorld(data);
  const signals = [{ x: 0, z: 2, dx: 0, dz: 1, state: 0 }];
  const life = createStreetLife(world, {
    marks: { crossings: [{ t: 's', p: [-5, 0, 5, 0] }] }, signals,
    streetObjects: [], maxSeated: 0, maxCrossers: 1,
  });
  const colors = life.group.children.map((mesh) => mesh.instanceColor?.array.slice());
  const walkerIndex = 0;
  life.update(0.1, { x: 0, z: 0 });
  assert.equal(life.walkers[0].active, true);
  const left = new THREE.Matrix4();
  const right = new THREE.Matrix4();
  life.group.children[7].getMatrixAt(walkerIndex, left);
  life.group.children[8].getMatrixAt(walkerIndex, right);
  assert.notDeepEqual(left.elements, right.elements, 'las piernas alternan el paso');
  life.update(0.1, { x: 0, z: 0 });
  assert.deepEqual(life.group.children.map((mesh) => mesh.instanceColor?.array), colors);
});
