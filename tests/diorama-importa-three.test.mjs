// Un módulo de maqueta que usa T.Algo sin importar three no falla en las pruebas de Node: solo al abrir la maqueta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
const D = new URL('../src/diorama/', import.meta.url);
test('todo módulo que usa T importa three', () => {
  const mal = readdirSync(D).filter((f) => f.endsWith('.js')).filter((f) => { const s = readFileSync(new URL(f, D), 'utf8'); return /\bT\.[A-Z]\w+/.test(s) && !/import \* as T from|import \{[^}]*\bT\b[^}]*\} from|(const|let|var)\s[^;]*?\bT\b\s*[,}=]|\bT\s*[,}][^;()]*\}?\s*=>/.test(s); });
  assert.deepEqual(mal, []);
});
