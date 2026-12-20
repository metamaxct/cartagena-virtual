import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.js';
import { streamBlocks } from '../src/city.js';
import { prioritaria, zonaDe } from '../src/zonas.js';
import { createWorld } from '../src/world.js';
import { prepareEspalmador, solidEspalmador, buildEspalmador, espalmadorGround, NAVE, QUAY, QUAY_LEVEL } from '../src/espalmador.js';
import { prepareCampos, buildCampos } from '../src/campos.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));

test('zona prioritaria: el puerto y el centro hasta el eje Alameda – Calle Real – Capitanes Ripoll', () => {
  for (const [x, z] of [[-65.7, 241.1], [67, 1719], [-889, -1571], [-300, -50], [650, -620], [-835, 482], [900, 200]]) {
    assert.equal(zonaDe(x, z), 'Puerto y centro', `${x}, ${z}`);
  }
  for (const [x, z] of [[-1500, -5000], [3000, -1000], [9451, -1901], [-16175, 5167]]) assert.equal(zonaDe(x, z), null);
  assert.ok(prioritaria(-1300, -1700, 400), 'un cuadro que toca el borde cuenta');
  assert.ok(!prioritaria(-2000, -2400, 400));
});

test('los cuadros fijos se levantan tras los cercanos y no se liberan al alejarse', () => {
  const blocks = [{ x: 0, z: 0, ids: [0] }, { x: 5000, z: 0, ids: [1], pinned: true }, { x: 9000, z: 0, ids: [2] }];
  const group = new THREE.Group();
  const built = [];
  const stream = streamBlocks(blocks, ([id]) => { built.push(id); return [new THREE.Mesh(new THREE.BufferGeometry())]; }, group);
  stream.update({ x: 0, z: 0 }, 500, 1);
  assert.deepEqual(built, [0], 'primero el cercano');
  stream.update({ x: 0, z: 0 }, 500, 1);
  assert.deepEqual(built, [0, 1], 'después el fijo, aunque esté lejos');
  stream.update({ x: 9000, z: 0 }, 500, 5);
  assert.ok(blocks[1].meshes, 'el fijo sigue');
  assert.equal(blocks[0].meshes, null, 'el cercano de antes se libera');
  assert.deepEqual(built, [0, 1, 2]);
  // Con tiempo agotado se levanta igualmente lo que queda a menos de near.
  const near = [{ x: 0, z: 0, ids: [0] }, { x: 100, z: 0, ids: [1] }, { x: 1500, z: 0, ids: [2] }];
  const s2 = streamBlocks(near, () => [], new THREE.Group());
  s2.update({ x: 0, z: 0 }, 1600, Infinity, -1, 300);
  assert.equal(s2.resident, 2);
  assert.equal(s2.pending, 1);
});

test('el ahorro de datos quita la anticipación de la cola y mantiene los bloques del radio normal', () => {
  const built = [];
  let allow = true;
  const blocks = [{ x: 230, z: 0, ids: ['cercano'] }, { x: 340, z: 0, ids: ['anticipado'] }];
  const stream = streamBlocks(blocks, ([id]) => { built.push(id); return []; }, new THREE.Group(), {
    prefetch: () => allow,
  });
  stream.update({ x: 0, z: 0 }, 50, 0);
  stream.update({ x: 40, z: 0 }, 50, 0);
  assert.equal(stream.pending, 2);
  allow = false;
  stream.update({ x: 40, z: 0 }, 50, 2);
  assert.deepEqual(built, ['cercano']);
  stream.update({ x: 100, z: 0 }, 50);
  assert.deepEqual(built, ['cercano', 'anticipado']);
});

test('Espalmador: explanada a la cota del terraplén, bloque y nave macizos', () => {
  const map = read('cartagena.json');
  prepareEspalmador(map);
  const world = createWorld(map);
  solidEspalmador(world);
  // Delante de las bocas, a 3 m; en la nave y en el muro de las bocas, obstáculo.
  assert.ok(Math.abs(world.heightAt(-307, 1497) - 3) < 0.3, `${world.heightAt(-307, 1497)}`);
  assert.ok(world.obstacleAt(-312.1, 1509.8), 'muro de las bocas');
  assert.ok(world.obstacleAt(-352 + 0.832 * 50 - 0.555 * NAVE.v0, 607 + 0.555 * 50 + 0.832 * NAVE.v0), 'fachada de la nave');
  assert.ok(map.landmarks.some((l) => /Túneles de submarinos/.test(l.n)));
  const group = buildEspalmador(world);
  assert.ok(group.children[0].geometry.attributes.position.count > 1000);
});

test('pista de atletismo municipal: tartán y césped, llana', () => {
  const map = read('cartagena.json');
  const data = read('parques-campos.json');
  const pista = data.pistas.find((p) => p.id === 'r7803693');
  assert.ok(pista?.inner?.length, 'con su anillo interior');
  prepareCampos(map, data);
  const world = createWorld(map);
  const ys = pista.p.map(([x, z]) => world.heightAt(x, z));
  assert.ok(Math.max(...ys) - Math.min(...ys) < 0.6, `${Math.min(...ys)}..${Math.max(...ys)}`);
  assert.equal(buildCampos(world, data).userData.pistas, data.pistas.length);
});

test('muelle de la explanada del astillero: cantil recto, agua delante y franja a la cota del muelle', () => {
  const map = read('cartagena.json');
  prepareEspalmador(map);
  const world = createWorld(map, { groundOverlay: espalmadorGround });
  // A lo largo del tramo largo (w1067733012): 3 m mar adentro hay agua y 4 m tierra adentro, muelle.
  const [a, b] = [QUAY[1], QUAY[2]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], land = [-u[1], u[0]];
  for (let s = 10; s < len - 10; s += 7) {
    const p = [a[0] + u[0] * s, a[1] + u[1] * s];
    assert.ok(world.heightAt(p[0] - land[0] * 3, p[1] - land[1] * 3) < 0, `agua en ${s}`);
    assert.equal(world.heightAt(p[0] + land[0] * 4, p[1] + land[1] * 4), QUAY_LEVEL, `muelle en ${s}`);
  }
});
