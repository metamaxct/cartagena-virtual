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
