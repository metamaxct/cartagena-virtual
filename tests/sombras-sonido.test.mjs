// Los sonidos del teatro de sombras: seguro() calla los errores, así que un timbre roto solo se nota aquí
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as T from '../src/sombras/timbres.js';

const R = new URL('../src/sombras/', import.meta.url), cod = readFileSync(new URL('sonido.js', R), 'utf8'), usa = [...new Set([...cod.matchAll(/toca\('(\w+)'/g)].map((m) => m[1]))], CON = { crece: [3], cruje: [2], verja: [0.7], aplauso: [2, 0.3] }, SR = { mar: 12000, viento: 8000, crece: 8000, campana: 12000 };
for (const k of [...usa, 'mar', 'viento']) test(`timbre ${k}`, () => {
  assert.equal(typeof T[k], 'function'); if (usa.includes(k)) assert.match(cod, new RegExp(`[{,] ${k}: [\\d.]+`), `${k} no tiene volumen`);
  const saca = () => [T[k](SR[k] || 48000, ...(CON[k] || []))].flat(), a = saca()[0], b = saca()[0]; let pico = 0, e = 0;
  for (const v of a) { assert.ok(Number.isFinite(v)); pico = Math.max(pico, Math.abs(v)); e += v * v; } assert.ok(pico > 0.5 && pico <= 1.001, `pico ${pico}`); assert.ok(Math.sqrt(e / a.length) > 0.02, 'casi en silencio');
  if (k !== 'mar' && k !== 'viento') assert.ok(Math.abs(a.at(-1)) < 0.02, 'acaba con un chasquido'); assert.ok(a.length !== b.length || a.some((v, i) => v !== b[i]), 'siempre sale igual');
});
test('las grabaciones reales están en su sitio', () => { const G = cod.match(/const GRABADOS = (\{.*?\});/)[1], L = [...G.matchAll(/'([\w-]+)'/g)].map((m) => m[1]); const H = cod.match(/for \(const n of \[(.*?)\]\) GRABADOS/)[1].match(/[\w-]+/g); for (const n of H) { assert.match(cod, new RegExp(`[{,] ${n}: [\\d.]+`), `${n} no tiene volumen`); assert.match(cod, new RegExp(`export const ${n} = hecho\\('${n}', `), n); } assert.ok(L.length > 10); for (const n of [...L, ...H]) assert.ok(readFileSync(new URL(`../../assets/sombras/sonidos/${n}.mp3`, R)).length > 1500, n); });
test('las historias solo piden sonidos que existen', () => { for (const h of readdirSync(new URL('historias/', R))) for (const [, n] of readFileSync(new URL(`historias/${h}`, R), 'utf8').matchAll(/\bson\.(\w+)/g)) assert.match(cod, new RegExp(`^export (const|function) ${n}\\b`, 'm'), `${h}: ${n}`); });
