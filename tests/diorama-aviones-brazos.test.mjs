// En la cueva, nadie sentado pasa los brazos por debajo ni a través de las piernas
import test from 'node:test';
import assert from 'node:assert/strict';
import { posturas, hombro } from '../scripts/escultura/aviones-sentados.mjs';
const mez = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), N = 40;
for (const [n, q] of Object.entries(posturas)) test(`sentado ${n}: brazos sobre las piernas`, () => {
  ['L', 'R'].forEach((k, i) => {
    const s = i ? -1 : 1, E = [s * q[k].E[0], ...q[k].E.slice(1)], W = [s * q[k].W[0], ...q[k].W.slice(1)], S = hombro(q, s);
    assert.ok(dist(S, E) > 0.23 && dist(S, E) < 0.33, `${n} ${k} brazo ${dist(S, E)}`); assert.ok(dist(E, W) > 0.23 && dist(E, W) < 0.35, `${n} ${k} antebrazo ${dist(E, W)}`);
    for (const g of q.piernas) for (const [a, b] of [[g.h, g.k], [g.k, g.a]]) for (const [c, d] of [[S, E], [E, W]]) for (let u = 0; u <= N; u++) for (let v = 0; v <= N; v++) {
      const x = mez(c, d, u / N), y = mez(a, b, v / N); assert.ok(dist(x, y) > 0.095, `${n} ${k} se clava en la pierna: ${dist(x, y).toFixed(3)}`);
      if (n !== 'muele' && Math.hypot(x[0] - y[0], x[2] - y[2]) < 0.05) assert.ok(x[1] > y[1], `${n} ${k} pasa por debajo`);
    }
  });
});
