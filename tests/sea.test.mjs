import test from 'node:test';
import assert from 'node:assert/strict';
import { harbourMask, swellHeight, SWELL } from '../src/sea.js';

test('el oleaje es mayor fuera del puerto que dentro de la dársena', () => {
  let open = 0, port = 0;
  for (let t = 0; t < 40; t += 0.23) {
    open = Math.max(open, Math.abs(swellHeight(700, 2200, t)));
    port = Math.max(port, Math.abs(swellHeight(0, 600, t)));
  }
  assert.equal(harbourMask(0, 600), 1);
  assert.equal(harbourMask(700, 2200), 0);
  assert.ok(open > 0.3 && open < 0.75, `mar abierto ${open}`);
  assert.ok(port > 0.05 && port < 0.18, `puerto ${port}`);
});

test('junto a tierra el oleaje se amortigua', () => {
  let far = 0, near = 0;
  for (let t = 0; t < 40; t += 0.23) {
    far = Math.max(far, Math.abs(swellHeight(700, 2200, t, 1)));
    near = Math.max(near, Math.abs(swellHeight(700, 2200, t, 0)));
  }
  assert.ok(near < far * 0.4);
});

test('la altura sigue el desplazamiento horizontal de las crestas', () => {
  // Las olas avanzan: la misma cresta aparece más adelante un instante después.
  const [dx, dz, L] = SWELL[0];
  const n = Math.hypot(dx, dz);
  const c = Math.sqrt(9.81 * L / (2 * Math.PI));
  const a = swellHeight(700, 2200, 3);
  const b = swellHeight(700 + dx / n * c * 0.5, 2200 + dz / n * c * 0.5, 3.5);
  assert.ok(Math.abs(a - b) < 0.25);
});

test('la dársena de Escombreras está al abrigo', () => {
  assert.equal(harbourMask(2250, 3250), 1);
  let peak = 0;
  for (let t = 0; t < 40; t += 0.23) peak = Math.max(peak, Math.abs(swellHeight(2250, 3250, t)));
  assert.ok(peak < 0.18);
});
