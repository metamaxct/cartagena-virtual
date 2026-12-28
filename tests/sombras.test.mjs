// El teatro de sombras: cada historia del cartel tiene sus recortes, su voz y sus dos finales
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LISTA, ENSAYO } from '../src/sombras/lista.js';

const R = new URL('../', import.meta.url), hay = (r) => existsSync(new URL(r, R));
test('las historias en ensayo no salen en el cartel', () => { for (const { id } of ENSAYO) assert.ok(!LISTA.some((h) => h.id === id), `${id} aún no tiene voz`); });
const enCartel = new Set(LISTA.map((h) => h.id));
for (const { id } of [...LISTA, ...ENSAYO]) test(`teatro de sombras: ${id}`, async () => {
  const cod = readFileSync(new URL(`src/sombras/historias/${id}.js`, R), 'utf8'), guion = JSON.parse(readFileSync(new URL(`scripts/sombras/guion/${id}.json`, R), 'utf8'));
  const { piezas } = await import(new URL(`src/sombras/historias/${id}.js`, R)), { VOZ } = await import(new URL(id === 'sirio' ? 'src/sombras/voz.js' : `src/sombras/voz/${id}.js`, R));
  for (const p of piezas) assert.ok(hay(`assets/sombras/${p}.webp`), `falta el recorte ${p}`);
  for (const [, p] of cod.matchAll(/(?:pieza\(|\.tex = )'(\w+)'/g)) assert.ok(piezas.includes(p), `${p} se usa y no se carga`);
  assert.deepEqual(Object.keys(VOZ), Object.keys(guion.voz));
  for (const [k, v] of Object.entries(VOZ)) {
    assert.ok(cod.includes(`'${k}'`), `la frase ${k} no se dice nunca`);
    if (enCartel.has(id)) assert.ok(hay(`assets/sombras/voz/${id === 'sirio' ? '' : `${id}/`}${k}.mp3`), `falta la voz de ${k}`);
    assert.equal(v.r.map((x) => x[1]).join(' '), guion.voz[k].replace(/\s+/g, ' ').trim(), `el rótulo de ${k} no es el del guion`);
    v.r.forEach(([t], i) => assert.ok(t < v.d && (!i || t >= v.r[i - 1][0]), `rótulos de ${k} fuera de orden`));
  }
});
