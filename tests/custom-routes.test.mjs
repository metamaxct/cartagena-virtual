import test from 'node:test';
import assert from 'node:assert/strict';
import { createCustomRoutes, orderRoute } from '../src/custom-routes.js';

const point = (id, x, z = 0) => ({ id, name: id, x, z });

test('ordena el itinerario desde la posición del vehículo sin modificar las balizas', () => {
  const stops = [point('norte', 0, 100), point('lejos', 40), point('cerca', 5)];
  assert.deepEqual(orderRoute(point('coche', 0), stops).map(stop => stop.id), ['cerca', 'lejos', 'norte']);
  assert.deepEqual(stops.map(stop => stop.id), ['norte', 'lejos', 'cerca']);
});

test('guarda el avance y restablece la parada actual después de recargar', async () => {
  const saved = new Map();
  const hud = () => {
    const children = new Map();
    return { setAttribute() {}, querySelector(key) {
      if (!children.has(key)) children.set(key, {});
      return children.get(key);
    } };
  };
  globalThis.document = { createElement: hud, body: { append() {} } };
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value) },
  });
  const targets = [];
  let cancelled = 0;
  const opts = {
    car: point('coche', 0),
    travelRoute(stop) { targets.push(stop.id); },
    cancelTravel() { cancelled++; },
    async optimizeOrder(points) { return points.toReversed(); },
  };
  try {
    let routes = createCustomRoutes(opts);
    routes.toggle('primera');
    routes.toggle('segunda');
    routes = createCustomRoutes(opts);
    assert.deepEqual(routes.draft, ['primera', 'segunda']);
    await routes.startDraft([point('primera', 100), point('segunda', 200)]);
    assert.deepEqual(routes.draft, []);
    routes.update(point('vehículo', 200));
    assert.deepEqual(targets, ['segunda', 'primera']);
    routes = createCustomRoutes(opts);
    routes.resume();
    assert.deepEqual(targets, ['segunda', 'primera', 'primera']);
    routes.update(point('vehículo', 100));
    assert.equal(routes.active, false);
    assert.equal(cancelled, 1);
    routes.startPreset({ name: 'Leyenda', stops: [{ point: point('leyenda', 10), text: 'Historia' }] });
    routes.cancel();
    assert.equal(routes.active, false);
    assert.equal(cancelled, 2);
  } finally {
    delete globalThis.document;
    delete globalThis.localStorage;
  }
});
