import test from 'node:test';
import assert from 'node:assert/strict';
import { toLatLon, distanceMetres } from '../src/gps.js';
import { airArchive } from '../src/air-archive.js';
test('proyección GPS produce coordenadas cerca de Cartagena', () => {
  const p = toLatLon({ x: 0, z: 0 });
  assert.ok(Math.abs(p.lat - 37.6) < 1e-8);
  assert.ok(Math.abs(p.lon + 0.985) < 1e-8);
});
test('centros tienen coordenadas y referencias de recursos requeridas', () => {
  assert.equal(airArchive.length, 53);
  for (const p of airArchive) {
    const c = toLatLon(p);
    assert.ok(c.lat > 35 && c.lat < 40 && c.lon > -2 && c.lon < 0);
    assert.ok(p.past.file.endsWith('-ayer.jpg'));
    assert.ok(p.present.file.endsWith('-hoy.jpg'));
    assert.ok(p.past.author && p.present.author);
  }
});
test('distancia entre puntos cercanos es positiva y simétrica', () => {
  const a = { lat: 37.6, lon: -0.985 },
    b = { lat: 37.601, lon: -0.985 };
  assert.ok(distanceMetres(a, b) > 100);
  assert.ok(Math.abs(distanceMetres(a, b) - distanceMetres(b, a)) < 1e-6);
});
