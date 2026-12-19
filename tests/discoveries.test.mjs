import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDiscoveries } from '../src/discoveries.js';

test('registra tramos cercanos, calcula progreso y persiste solo al cambiar', () => {
  const data = new Map(); let writes = 0;
  const storage = { getItem: key => data.get(key), setItem: (key, value) => { writes++; data.set(key, value); } };
  const d = createDiscoveries([{ p: [[0, 0], [120, 0]] }, { p: [[0, 200], [120, 200]] }], storage);
  assert.equal(d.percentage, 0);
  assert.equal(d.mark(0, 0), true);
  assert.ok(d.percentage > 0);
  assert.equal(d.mark(0, 0), false);
  assert.equal(writes, 0);
  d.flush();
  assert.equal(writes, 1);
  const restored = createDiscoveries([{ p: [[0, 0], [120, 0]] }, { p: [[0, 200], [120, 200]] }], storage);
  assert.equal(restored.visitedCells, d.visitedCells);
  assert.equal(restored.percentage,d.percentage);
  assert.ok(d.percentage < 50, "solo se ha recorrido parte de la primera calle");
});

test('ignora posiciones inválidas y maneja redes sin calles', () => {
  const d = createDiscoveries([],{ getItem: () => null });
  assert.equal(d.mark(NaN, 0), false);
  assert.equal(d.percentage, 0);
});
