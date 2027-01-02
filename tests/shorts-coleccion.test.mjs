// El vídeo de la colección dice tantas maquetas como hay en el catálogo, y sus planos existen
import test from 'node:test';
import assert from 'node:assert/strict';
import { shorts } from '../scripts/shorts/lee.mjs';
import { catalogo } from '../src/diorama/catalogo.js';
const DICHO = { 54: 'Cincuenta y cuatro', 55: 'Cincuenta y cinco', 56: 'Cincuenta y seis', 57: 'Cincuenta y siete', 58: 'Cincuenta y ocho', 59: 'Cincuenta y nueve', 60: 'Sesenta', 62: 'Sesenta y dos', 63: 'Sesenta y tres', 64: 'Sesenta y cuatro', 65: 'Sesenta y cinco', 66: 'Sesenta y seis' }, col = shorts().find((s) => s.id === 'coleccion'), n = catalogo.length;
test('la colección cuenta bien sus maquetas', () => { assert.ok(col.texto.startsWith(`${n} maquetas`), col.texto); assert.ok(col.frases.some((f) => f.cruda.startsWith(`${DICHO[n]} maquetas`))); });
test('los planos de la colección existen', async () => { for (const p of col.frases.flatMap((f) => f.planos)) { assert.ok(catalogo.some((d) => d.id === p.m), p.m); const { recorrido: r } = await import(`../src/diorama/recorridos/${p.m}.js`); assert.ok(r[p.e], `${p.m}:${p.e}`); } });
