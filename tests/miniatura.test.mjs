// Cartagena en miniatura: catálogo, portada, selector y muros sin parpadeo
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { catalogo, ordenVideo, epocas, lamina } from '../src/diorama/catalogo.js';
import { dioramas } from '../src/diorama/visor.js';
import { Obra } from '../src/diorama/obra.js';
import { separa, comun, SALIDA } from '../src/diorama/planos.js';
import * as agua from '../src/diorama/agua-sonido.js';
const lee = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('cada diorama del catálogo se puede abrir, tiene lámina y época', () => {
  assert.equal(catalogo.length, 27); assert.equal(new Set(catalogo.map((d) => d.id)).size, 27); assert.deepEqual([...ordenVideo].sort(), catalogo.map((d) => d.id).sort()); assert.equal(ordenVideo.indexOf('museo'), 14, 'los vídeos entregados conservan su número');
  for (const d of catalogo) { assert.equal(typeof dioramas[d.id].cargar, 'function', d.id); assert.ok(epocas.some((e) => e.id === d.epoca), d.id); assert.ok(d.texto && d.fecha); assert.ok(existsSync(new URL('../' + lamina(d.id), import.meta.url)), d.id); }
});
test('se entra desde el menú, se vuelve a él y los enlaces antiguos siguen valiendo', () => {
  assert.match(lee('index.html'), /href="\.\/miniatura\.html">Cartagena en miniatura/); assert.match(lee('miniatura.html'), /href="\.\/index\.html"/); assert.match(lee('epocas.html'), /miniatura\.html' \+ location\.hash/);
  const d = lee('diorama.html'); for (const t of ['id="inicio"', 'id="abrir-coleccion"', 'id="coleccion"', 'id="anterior"', 'id="otra"']) assert.ok(d.includes(t), t);
  for (const f of ['index.html', 'miniatura.html', 'diorama.html', 'src/history-hub.js']) assert.doesNotMatch(lee(f), /Cuatro Cartagenas|epocas\.html/, f);
});
const cuadro = (O, m, x, y, z, w, h, c) => O.quad(m, [x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], c);
test('dos caras en el mismo plano se separan y las que no se pisan no se mueven', () => {
  const O = new Obra(); cuadro(O, 'a', 0, 0, 0, 4, 3); cuadro(O, 'b', 1, 1, 0, 1, 1); cuadro(O, 'b', 4, 0, 0, 2, 3); cuadro(O, 'c', 1.2, 1.2, 0, 0.5, 0.5);
  assert.equal(Obra.junta(O), 2); const z = (m, q) => O.lots.get(m).p[q * 12 + 2];
  assert.equal(z('a', 0), 0); assert.ok(Math.abs(z('b', 0) - SALIDA) < 1e-9); assert.equal(z('b', 1), 0); assert.ok(Math.abs(z('c', 0) - 2 * SALIDA) < 1e-9);
  assert.equal(Obra.junta(O), 0); // ya separadas, no se vuelven a mover
});
test('también se separan dos obras distintas y las caras opuestas se dejan en paz', () => {
  const A = new Obra(), B = new Obra(); cuadro(A, 'a', 0, 0, 0, 2, 2); cuadro(B, 'a', 0, 0, 0, 2, 2); assert.equal(Obra.junta(A, B), 1);
  const C = new Obra(); cuadro(C, 'a', 0, 0, 0, 2, 2); C.quad('a', [2, 0, 0], [0, 0, 0], [0, 2, 0], [2, 2, 0]); assert.equal(separa([...C.lots.values()]), 0);
  const q = [[0, 0], [2, 0], [2, 2], [0, 2]], r = q.map(([x, y]) => [x + 1, y + 1]); assert.ok(Math.abs(comun(q, r) - 1) < 1e-9); assert.ok(Math.abs(comun(q, [...r].reverse()) - 1) < 1e-9);
});
test('el agua burbujea en vez de zumbar', () => {
  for (const k of ['fuente', 'cano', 'hilo', 'orilla']) {
    const { datos: d, sr } = agua[k](), w = Math.round(sr / 100), e = []; for (let i = 0; i + w <= d.length; i += w) { let s = 0; for (let j = 0; j < w; j++) s += d[i + j] ** 2; e.push(Math.sqrt(s / w)); }
    const m = e.reduce((a, b) => a + b) / e.length, v = Math.sqrt(e.reduce((a, b) => a + (b - m) ** 2, 0) / e.length) / m, pico = d.reduce((a, b) => Math.max(a, Math.abs(b)), 0);
    assert.ok(v > 0.38, `${k}: caudal demasiado parejo (${v.toFixed(2)})`); assert.ok(pico <= 0.93 && d.every(Number.isFinite), k);
  }
});
