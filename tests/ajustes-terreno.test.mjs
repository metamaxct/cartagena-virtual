import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NAVAL, navalEsplanade, navalManagesTrees, navalPalms, prepareTerrainFixes, fixesGround, JUAN_ROUND } from '../src/ajustes-terreno.js';

test('la explanada del Museo Naval es llana y acaba en muelle', () => {
  const at = (s, t) => [NAVAL.origin[0] + NAVAL.along[0] * s + NAVAL.out[0] * t, NAVAL.origin[1] + NAVAL.along[1] * s + NAVAL.out[1] * t];
  assert.ok(navalEsplanade(...at(20, 5)));
  assert.ok(!navalEsplanade(...at(20, 12)));
  assert.equal(fixesGround(...at(20, 5), 0.8), NAVAL.top);
  assert.ok(navalPalms().length >= 6 && navalPalms().every((p) => p.kind === 'date' && navalManagesTrees(p.x, p.z)));
});

test('el recinto de Juan XXIII deja de ser agua y fuente', () => {
  const map = { terrain: { x0: -250, z0: -540, step: 5, nx: 30, nz: 20, h: new Array(600).fill(-1) }, areas: [{ k: 'water', p: JUAN_ROUND.concat([[-196, -499], [-194, -513], [-185, -511]]) }] };
  const extras = { fountains: [{ p: JUAN_ROUND.slice() }, { p: [[0, 0]] }] };
  prepareTerrainFixes(map, extras);
  assert.equal(map.areas[0].k, 'plaza');
  assert.equal(extras.fountains.length, 1);
  assert.ok(fixesGround(-198, -505, -1) > 4);
});

test('main.js usa los ajustes y los cañones van sobre el pretil', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /prepareTerrainFixes\(map, extras\)/);
  assert.match(main, /buildTerrainFixes\(world\)/);
  assert.match(readFileSync(new URL('../src/distritos.js', import.meta.url), 'utf8'), /NAVAL\.top/);
});

test('la rambla de Benipila es más honda que el MDT05 y las calzadas que la cruzan no se mueven', async () => {
  const { createWorld } = await import('../src/world.js');
  const { ramblaRing } = await import('../src/ajustes-terreno.js');
  const load = () => JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));
  const before = createWorld(load());
  const map = load();
  prepareTerrainFixes(map, {});
  const after = createWorld(map);
  assert.ok(ramblaRing(map));
  // Junto al Puente del Cartagonova: 2,5 m más hondo y más de 6 m bajo la orilla este.
  assert.ok(before.heightAt(-850, -990) - after.heightAt(-850, -990) > 2);
  assert.ok(after.heightAt(-835, -995) - after.heightAt(-850, -990) > 6);
  assert.ok(after.heightAt(-850, -990) >= 0.5, 'el fondo no baja al nivel del mar');
  for (const road of map.roads.filter((r) => r.n === 'Carretera al Espalmador' && !r.b)) {
    for (const [x, z] of road.p) assert.ok(Math.abs(after.heightAt(x, z) - before.heightAt(x, z)) < 0.05, `${x} ${z}`);
  }
});
