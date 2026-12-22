import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/diorama/palacio-sonido.js';
import { ganancia } from '../src/diorama/sonido.js';

const coche = [1, 2, 3], auto = [4, 5, 6], capas = S.sonidos({ coche, auto }), t0 = performance.now();
const pistas = new Map(capas.map((c) => [c.id, c.crea()])), sintesis = performance.now() - t0;
const energia = (id, a, b) => { const { sr, datos } = pistas.get(id); let s = 0; const i0 = Math.round(a * sr), i1 = Math.round(b * sr); for (let i = i0; i < i1; i++) s += datos[i % datos.length] ** 2; return Math.sqrt(s / (i1 - i0)); };
// Goertzel: amplitud de una frecuencia en un tramo
const tono = (id, f, a, dur) => { const { sr, datos } = pistas.get(id), w = (2 * Math.PI * f) / sr, i0 = Math.round(a * sr), n = Math.round(dur * sr); let re = 0, im = 0; for (let i = 0; i < n; i++) { re += datos[i0 + i] * Math.cos(w * i); im += datos[i0 + i] * Math.sin(w * i); } return (2 * Math.hypot(re, im)) / n; };

test('cada sonido es finito, no satura y cierra el bucle sin chasquido', () => {
  for (const c of capas) {
    const { sr, datos: d } = pistas.get(c.id); let pico = 0, s = 0, salto = 0;
    for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = Math.max(pico, Math.abs(d[i])); s += d[i] ** 2; if (i) salto = Math.max(salto, Math.abs(d[i] - d[i - 1])); }
    const rms = Math.sqrt(s / d.length); assert.ok(pico > 0.1 && pico < 0.9 && rms > 0.008, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`);
    assert.ok(Math.abs(d[0] - d.at(-1)) <= Math.min(salto * 1.01, 0.12), c.id + ': costura');
    assert.ok(c.pos.length === 3 && c.cerca > 0 && c.vol > 0, c.id); assert.ok(sr >= 11025);
  }
});
test('la síntesis es rápida y las pistas caben', () => {
  let bytes = 0; for (const p of pistas.values()) bytes += p.datos.byteLength;
  assert.ok(bytes < 25e6, `${(bytes / 1e6).toFixed(1)} MB`); assert.ok(sintesis < 15000, `${sintesis.toFixed(0)} ms`);
});
test('las horas concuerdan con el reloj que empieza a las 18:40', () => {
  for (const [t, hora] of [[20, 7], [80, 8], [320, 12], [380, 1], [740, 7]]) { const g = S.golpesEn(t); assert.equal(g.hora, hora, `t ${t}`); assert.ok(g.dentro); }
  assert.ok(!S.golpesEn(19).dentro && !S.golpesEn(0).dentro && !S.golpesEn(70).dentro);
});
test('la puerta deja pasar exactamente las campanadas de cada hora y se mueve en silencio', () => {
  const { datos, sr } = pistas.get('campana'), D = datos.length / sr, ataque = (S.golpesEn(20).inicio) % D;
  assert.ok(energia('campana', ataque, ataque + 0.2) > 10 * energia('campana', ataque + D - 0.55, ataque + D - 0.02));
  for (let k = 0; k < 12; k++) {
    const desde = 20 + 60 * k, n = S.golpesEn(desde).hora; let golpes = 0;
    for (let i = 0; i * D < 60; i++) { const t = S.golpesEn(desde).inicio + i * D; if (S.puertaHoras(t + 0.01)) golpes++; }
    assert.equal(golpes, n, `hora ${n}`);
    for (let t = desde; t < desde + 60; t += 0.01) if (S.puertaHoras(t) !== S.puertaHoras(t + 0.01)) assert.ok(energia('campana', t - 0.02, t + 0.08) < 0.005, `la puerta corta en ${t.toFixed(2)}`);
  }
  const campana = capas.find((c) => c.id === 'campana'), cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  S.ponTiempo(10); assert.equal(ganancia(campana, cam).g, 0); S.ponTiempo(27); assert.ok(ganancia(campana, cam).g > 0); S.ponTiempo(0);
});
test('los cuartos caen cada quince segundos, de uno a cuatro', () => {
  assert.equal(pistas.get('cuartos').datos.length / pistas.get('cuartos').sr, 60);
  for (const [t, n] of [[35, 1], [50, 2], [5, 3], [20, 4]]) { for (let i = 0; i < n; i++) { const a = t + i * S.GOLPE_CUARTO; assert.ok(energia('cuartos', a, a + 0.1) > 1.3 * energia('cuartos', a - 0.12 + 60, a - 0.01 + 60), `cuarto ${n}.${i}`); } assert.ok(S.RETARDO > 3 * S.GOLPE_CUARTO + 1); }
  assert.ok(energia('cuartos', 12, 19) < 0.001);
});
test('la campana grande tiene parciales de campana y la de cuartos es más aguda', () => {
  const a = S.golpesEn(20).inicio % S.GOLPE_HORA + 0.05, fondo = tono('campana', 330, a, 1);
  for (const f of [195, 390, 468, 585, 780]) assert.ok(tono('campana', f, a, 1) > 5 * fondo, `${f} Hz`);
  assert.ok(tono('cuartos', 587, 35.05, 1) > 8 * tono('cuartos', 390, 35.05, 1));
});
test('cada compás dura lo que dice', () => {
  const dura = (id) => pistas.get(id).datos.length / pistas.get(id).sr;
  for (const [id, s] of [['acordeón', S.VALS * S.VALS_COMPASES], ['cascos', S.ZANCADA * 16], ['despacho', S.DESPACHO], ['campana', S.GOLPE_HORA]]) assert.ok(Math.abs(dura(id) - s) < 1e-3, id);
  assert.equal(S.MELODIA.length, S.VALS_COMPASES); for (const c of S.MELODIA) assert.equal(c.reduce((a, [, d]) => a + d, 0), 3);
});
test('el coche y el automóvil suenan donde estén', () => {
  assert.equal(capas.find((c) => c.id === 'cascos').pos, coche); assert.equal(capas.find((c) => c.id === 'motor').pos, auto);
});
test('cada fuente vive en su banda', () => {
  const alto = (id) => { const d = pistas.get(id).datos, sr = pistas.get(id).sr; let s = 0, e = 0; for (let i = 1; i < d.length; i++) { s += (d[i] - d[i - 1]) ** 2; e += d[i] ** 2; } return (Math.sqrt(s / e) * sr) / (2 * Math.PI); }; // frecuencia media aproximada
  assert.ok(alto('motor') < 700, `motor ${alto('motor')}`); assert.ok(alto('vapor') < 500, `vapor ${alto('vapor')}`); assert.ok(alto('gaviotas') > 1200, `gaviotas ${alto('gaviotas')}`); assert.ok(alto('gaviotas') > 2 * alto('motor'));
});
