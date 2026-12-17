import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/world.js';
import { extendMap } from '../src/map-extension.js';
import { ringDistance } from '../src/landmarks-kit.js';
import { HOTELES, buildHoteles, hotelesBuildings } from '../src/hoteles.js';
import { EXCAVACION, F, buildTeatroExcavaciones, inExcavacion } from '../src/teatro-excavaciones.js';

const read = (file) => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'));
const map = read('cartagena.json');
for (const file of ['avance-costa.json', 'escombreras.json', 'algameca.json']) extendMap(map, read(file));
const world = createWorld(map);
const modelled = new Set(read('modelled-buildings.json'));

test('hoteles: Cartagena Puerto, Carlos III y NH Campo sustituyen sus cajas genéricas', () => {
  const indices = hotelesBuildings(world);
  assert.equal(indices.length, Object.keys(HOTELES).length);
  // Ninguno tenía ya modelo propio (el Alfonso XIII, el Gran Hotel y Los Habaneros sí).
  for (const id of Object.keys(HOTELES)) assert.ok(!modelled.has(id), id);
  const group = buildHoteles(world);
  const mesh = group.children[0];
  assert.equal(mesh.userData.count, indices.length);
  const pos = mesh.geometry.attributes.position;
  assert.ok(pos.count / 3 > 3000 && pos.count / 3 < 60000, String(pos.count / 3));
  // Cada vértice queda junto a la planta de algún hotel (la marquesina del Carlos III vuela 1,5 m).
  const rings = indices.map((i) => world.data.buildings[i].p);
  for (let i = 0; i < pos.count; i += 7) {
    const x = pos.getX(i), z = pos.getZ(i);
    const d = Math.min(...rings.map((r) => ringDistance(x, z, r)));
    assert.ok(d < 1.7, `vértice a ${d.toFixed(2)} m de la planta`);
  }
  // Alturas: el Carlos III, torre de nueve plantas; el NH Campo, cinco.
  const top = (id) => {
    const b = world.data.buildings.find((v) => v.id === id);
    let max = -Infinity;
    for (let i = 0; i < pos.count; i++) if (ringDistance(pos.getX(i), pos.getZ(i), b.p) < 0.2 && pos.getY(i) > max) max = pos.getY(i);
    return max - Math.min(...b.p.map(([x, z]) => world.heightAt(x, z)));
  };
  assert.ok(top('w224968006') > 26, String(top('w224968006')));
  assert.ok(top('w224234386') > 14 && top('w224234386') < 20);
});

test('trasera del teatro: solar excavado fuera de calles y edificios y cercado para el coche', () => {
  const { s0, s1, t0, t1 } = EXCAVACION;
  for (let s = s0; s <= s1; s += 1.5) {
    for (let t = t0; t <= t1; t += 1.5) {
      const p = F.at(s, 0, t);
      assert.ok(!world.onRoad(p[0], p[2]), `calzada en s ${s} t ${t}`);
      assert.ok(!world.buildingAt(p[0], p[2]), `edificio en s ${s} t ${t}`);
      assert.ok(inExcavacion(p[0], p[2]));
    }
  }
  const group = buildTeatroExcavaciones(world);
  assert.ok(group.userData.triangles > 2000 && group.userData.triangles < 30000, String(group.userData.triangles));
  // La cerca detiene el coche en los tres lados abiertos.
  for (const [s, t] of [[s0, (t0 + t1) / 2], [s1, (t0 + t1) / 2], [(s0 + s1) / 2, t1]]) {
    const p = F.at(s, 0, t);
    assert.ok(world.obstacleAt(p[0], p[2]), `sin cerca en s ${s} t ${t}`);
  }
});
