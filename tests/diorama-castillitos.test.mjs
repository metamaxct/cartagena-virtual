import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/castillitos-datos.js';
import { ficha } from '../src/diorama/castillitos-ficha.js';
import { sonidos } from '../src/diorama/castillitos-sonido.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
test('la pieza tiene las medidas documentadas', () => { assert.ok(abs(D.TUBO.L - 17.67) < 0.02 && abs(D.PROYECTIL.r * 2 - 0.381) < 1e-6 && D.EXP === 11); assert.ok(D.TIRO < 0.7 && D.DISPARO < D.CICLO); });
test('el proyectil y la carga van sin saltos y entran en la recámara antes de cerrar la culata', () => {
  let a = D.ciclo(0); for (let t = 0.05; t < 52; t += 0.05) { const b = D.ciclo(t); for (const q of ['bala', 'saco']) assert.ok(Math.hypot(b[q].x - a[q].x, b[q].y - a[q].y, b[q].z - a[q].z) < 0.2, `${q} ${t.toFixed(2)}`); a = b; }
  for (let t = 48.6; t < 56; t += 0.1) assert.equal(D.ciclo(t).cierre, 1); assert.equal(D.ciclo(59.1).cierre, 0); for (let t = 66; t < 73; t += 0.2) assert.equal(D.ciclo(t).cierre, 0, 'nunca dispara abierta'); assert.ok(!D.ciclo(D.DISPARO).bala.ve && D.ciclo(D.DISPARO + 0.05).luz > 0.5 && D.ciclo(D.DISPARO + 1).luz === 0);
});
test('la carga sigue a su vagoneta y el proyectil a la suya', () => { for (let t = 19.6; t < 30; t += 0.2) assert.ok(abs(D.ciclo(t).bala.x - D.ciclo(t).carro) < 0.02); for (let t = 9; t < 27; t += 0.2) assert.ok(abs(D.ciclo(t).saco.x - D.ciclo(t).carro2) < 0.02); });
test('los túneles caben dentro del monte y el pozo, bajo la explanada', () => { for (let x = D.MAQ.x0 + 0.2; x < 11; x += 0.3) assert.ok(D.hueco(x) < D.monte(x, D.CORTE - 0.1) - 0.8 || abs(x - D.PIEZA.x) < 3.5, x.toFixed(1)); for (let x = -36; x < 46; x += 0.7) for (let z = -38; z < 3; z += 0.7) assert.ok(Number.isFinite(D.monte(x, z))); });
test('ninguna vista nace dentro de algo macizo', () => { for (const [k, w] of Object.entries(D.vistas)) { if (w.ancla) continue; for (const v of [w, { ...w, ...w.vertical }]) { const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) + 0.5, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`); } } });
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = D.contorno.flatMap(([x, z]) => [[x, -6, z], [x, 17, z]]);
  for (const [v, aspecto] of [[D.vistas.conjunto, 1.7], [{ ...D.vistas.conjunto, ...D.vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } }
});
test('las tallas que se usan están completas', () => { const b = gunzipSync(readFileSync(new URL('../assets/dioramas/castillitos.bin.gz', import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); const usadas = new Set([...lee('../src/diorama/castillitos-escena.js').matchAll(/'(w_c_[a-z0-9_]+)'/g)].map((m) => m[1])); assert.equal(usadas.size, 17); for (const k of usadas) assert.ok(M.get(k)?.length > 2, k); });
test('cada sonido es finito, no satura y cierra el bucle; el disparo suena con el fogonazo', () => {
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); if (c.compas) assert.ok(abs(d.length / sr - D.CICLO) < 1e-3); if (c.id === 'disparo') { const n = Math.floor(D.DISPARO * sr); let a = 0, b = 0; for (let i = 1; i < sr; i++) { a = max(a, abs(d[n - i])); b = max(b, abs(d[n + i])); } assert.ok(b > 10 * a); } }
});
test('la ficha da los datos y sus dudas', () => { for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//); assert.ok(ficha.documentado.some((t) => /885 kg/.test(t)) && ficha.interpretado.some((t) => /submarino.*Canarias/.test(t)) && ficha.imaginado.some((t) => /Ninguna es un retrato/.test(t))); assert.equal(dioramas.castillitos.epoca, 'xx'); });
