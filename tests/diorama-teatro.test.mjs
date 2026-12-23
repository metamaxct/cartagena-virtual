import { catalogo } from '../src/diorama/catalogo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { medidas as M, gradas, plazas, macizo, exedra, ladera, vistas, ficha } from '../src/diorama/teatro-datos.js';
import { dice } from '../src/diorama/obra.js';
import { Camino } from '../src/diorama/reparto.js';
import { unpack } from '../src/diorama/piezas.js';

test('el graderío respeta las medidas publicadas por el museo', () => {
  assert.equal(M.radio * 2, 87);
  assert.equal(M.orchestra * 2, 13);
  assert.deepEqual(['ima', 'media', 'summa'].map((s) => gradas.filter((g) => g.sector === s).length), [17, 5, 6]);
  assert.equal(M.escalerasIma.length, 5);
  assert.equal(M.escalerasAltas.length, 9);
  assert.equal(M.escena.largo, 43.66);
  assert.equal(M.exedras.length, 3);
  assert.ok(exedra(0) > exedra(13.3), 'la exedra central es la más honda');
  // Las gradas suben, no se pisan y caben dentro del muro exterior.
  for (let i = 1; i < gradas.length; i++) { assert.ok(gradas[i].r >= gradas[i - 1].r + gradas[i - 1].fondo - 1e-6); assert.ok(gradas[i].y > gradas[i - 1].y); }
  assert.ok(gradas.at(-1).r + gradas.at(-1).fondo <= M.paseo.r0 + 1e-6 && M.paseo.r1 < M.radio);
});

test('nadie se sienta en las escaleras, en el aire ni encima de otro', () => {
  const gente = plazas(dice(4242), 1);
  assert.ok(gente.length > 1800, String(gente.length));
  const filas = new Map();
  for (const p of gente) {
    const r = Math.hypot(p.x, p.z), a = Math.atan2(p.x, p.z), g = gradas.find((q) => q.r === p.r);
    assert.ok(p.z > 0);
    if (g) { assert.equal(p.y, g.y); assert.ok(r > g.r && r < g.r + g.fondo); for (const e of g.escaleras) assert.ok(Math.abs(a - e) * g.r > 0.6, 'escalera ocupada'); }
    if (!filas.has(p.r)) filas.set(p.r, []);
    filas.get(p.r).push(a);
  }
  for (const [r, l] of filas) { l.sort((a, b) => a - b); for (let i = 1; i < l.length; i++) assert.ok((l[i] - l[i - 1]) * r > 0.5, 'hombros juntos en r ' + r); }
});

test('la cámara no puede entrar en la piedra', () => {
  assert.ok(macizo(0, M.radio - 0.3) > 16);
  assert.equal(macizo(0, 0), 0);
  assert.equal(macizo(0, -6), 1.4);
  assert.ok(macizo(0, -14) > 16);
  assert.ok(macizo(25, -10) > 16);
  assert.ok(Math.abs(macizo(0, 48) - ladera(0, 48)) < 1e-9);
  for (const [k, v] of Object.entries(vistas)) {
    const x = v.t[0] + v.d * Math.sin(v.a) * Math.cos(v.b), y = v.t[1] + v.d * Math.sin(v.b), z = v.t[2] + v.d * Math.cos(v.a) * Math.cos(v.b);
    if (Math.abs(x) < 50 && z > -40 && z < 51) assert.ok(y > macizo(x, z) - 0.4, `${k}: ${y.toFixed(1)} bajo ${macizo(x, z).toFixed(1)}`);
  }
});

test('los paseantes recorren su camino sin saltos', () => {
  const c = new Camino([[0, 0, 0], [10, 0, 0], [10, 2, 5]]), v = { set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
  let antes;
  for (let s = 0; s < c.largo * 4; s += 0.1) { c.en(s, v); if (antes) assert.ok(Math.hypot(v.x - antes[0], v.y - antes[1], v.z - antes[2]) < 0.11); antes = [v.x, v.y, v.z]; }
});

test('el paquete de tallas está completo y tiene huesos válidos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/teatro.bin.gz', import.meta.url)));
  const piezas = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  for (const n of ['tragico', 'heroina', 'mensajero', 'corista', 'flautista', 'citarista', 'timpano', 'c_togado', 'c_matrona', 'capitel', 'aguila', 'pavo', 'lechuza', 'roleo', 'cipres']) {
    const l = piezas.get(n);
    assert.ok(l?.length > 1, n);
    for (let i = 1; i < l.length; i++) assert.ok(l[i].index.count < l[i - 1].index.count, n + ' pierde detalle con la distancia');
    for (const g of l) {
      const v = g.attributes.position.count;
      assert.ok(g.index.array.every((k) => k < v));
      if (g.attributes.skinIndex) { assert.ok(g.attributes.skinIndex.array.every((k) => k < 11)); const w = g.attributes.skinWeight.array; for (let i = 0; i < w.length; i += 4) assert.ok(Math.abs(w[i] + w[i + 1] + w[i + 2] + w[i + 3] - 255) < 6, n + ' pesos'); }
    }
  }
});

test('al aplaudir, el manto y el regazo no siguen a las manos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/teatro.bin.gz', import.meta.url)));
  const piezas = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  for (const n of ['togado', 'manto', 'matrona', 'velada', 'joven', 'anciano', 'capote']) for (const [nivel, g] of piezas.get('c_' + n).entries()) {
    const { aTint, skinIndex, skinWeight, position } = g.attributes; let brazos = 0;
    for (let i = 0; i < position.count; i++) {
      let w = 0; for (let j = 0; j < 4; j++) { const h = skinIndex.array[i * 4 + j]; if (h >= 3 && h <= 6) w += skinWeight.array[i * 4 + j]; }
      const tela = aTint.array[i * 4 + 2] > 100, manto = aTint.array[i * 4 + 3] > 100;
      if (manto || (tela && position.getY(i) < 0.15)) assert.ok(w < 13, `${n}: tela pegada al brazo`);
      if (w > 240) brazos++;
    }
    assert.ok(nivel > 1 || brazos > 40, n + ' tiene brazos móviles');
  }
});

test('la ficha separa lo documentado de lo imaginado y cita sus fuentes', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k);
  for (const [, u] of ficha.fuentes) assert.match(u, /^https:\/\/(teatroromano|puertodeculturas)\.cartagena\.es\//);
  assert.equal(catalogo.find((d) => d.id === 'teatro').epoca, 'romana');
});
