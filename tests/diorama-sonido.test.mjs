import test from 'node:test';
import assert from 'node:assert/strict';
import { sonidos, COMPAS, GOLPE, pandero } from '../src/diorama/teatro-sonido.js';
import { Sonido, ganancia } from '../src/diorama/sonido.js';

test('cada sonido es finito, no satura y cierra el bucle sin chasquido', () => {
  for (const c of sonidos(() => 0)) {
    const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0;
    for (let i = 0; i < d.length; i++) { assert.ok(Number.isFinite(d[i]), c.id); pico = Math.max(pico, Math.abs(d[i])); s += d[i] ** 2; if (i) salto = Math.max(salto, Math.abs(d[i] - d[i - 1])); }
    const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.015, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`);
    assert.ok(Math.abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); if (c.compas) assert.ok(Math.abs(d.length / sr - COMPAS) < 1e-3, c.id);
  }
});
test('el pandero suena cuando la mano toca la piel', () => {
  const { sr, datos } = pandero(), e = (t) => { let s = 0; for (let i = 0; i < 0.04 * sr; i++) s += datos[Math.floor(t * sr) + i] ** 2; return s; };
  for (let k = 0; k < 16; k++) { const t = GOLPE / 4 + k * GOLPE; assert.ok(Math.abs(Math.sin(6.24 * t) - 1) < 1e-9); assert.ok(e(t) > 4 * e(t - 0.06)); }
});
test('los sonidos crecen al acercarse y respetan izquierda y derecha', () => {
  const capa = { pos: [0, 0, 0], cerca: 10, vol: 1 }, cam = (x, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 0, z, 1];
  assert.ok(ganancia(capa, cam(0, 5)).g > ganancia(capa, cam(0, 40)).g * 5); assert.ok(ganancia(capa, cam(-5, 5)).pan > 0.3 && ganancia(capa, cam(5, 5)).pan < -0.3);
});
test('nace apagado y no crea audio hasta que se pide', () => { let n = 0; const s = new Sonido([], { Contexto: class { constructor() { n++; } } }); s.actualiza({ matrixWorld: { elements: [] } }, 1); s.detener(true); s.cerrar(); assert.equal(n, 0); });
