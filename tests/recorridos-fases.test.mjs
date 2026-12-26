// Solo comprueba las maquetas cuyos datos exportan FASES (55 a 59); las demás se revisaron a la vista.
// Ningún plano debe empezar en una época de la maqueta y acabar en otra: el decorado cambiaría de golpe a media frase.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { catalogo, conRecorrido } from '../src/diorama/catalogo.js';
import { monta } from '../src/diorama/recorrido.js';
const url = (p) => new URL('../' + p, import.meta.url), ids = catalogo.map((d) => d.id).filter((id) => conRecorrido.includes?.(id) ?? conRecorrido.has(id));

test('cada plano del recorrido se queda en una sola época (maquetas con FASES)', async () => {
  const mal = [], vistos = new Set();
  for (const id of ids) {
    if (!existsSync(url(`src/diorama/${id}-datos.js`))) continue;
    const { FASES, CICLO } = await import(url(`src/diorama/${id}-datos.js`)); if (!Array.isArray(FASES) || !CICLO || !Array.isArray(FASES[0]) || typeof FASES[0][1] !== 'number') continue;
    const { recorrido } = await import(url(`src/diorama/recorridos/${id}.js`)), en = (t) => { const u = ((t % CICLO) + CICLO) % CICLO; return FASES.find((f) => u >= f[1] && u < f[2])?.[0]; }; vistos.add(id);
    for (const l of ['es', 'en', 'fr']) {
      const P = monta(recorrido, JSON.parse(readFileSync(url(`assets/dioramas/voz/${id}-${l}.json`), 'utf8'))).planos;
      P.forEach((p, i) => { if (!p.hora) return; const fin = p.hora[0] + (P[i + 1] ? P[i + 1].desde - p.desde : 4) - 0.05; if (en(p.hora[0]) !== en(fin)) mal.push(`${id} ${l} plano ${i}: ${en(p.hora[0])} -> ${en(fin)} (${p.hora[0]}..${fin.toFixed(1)})`); });
    }
  }
  for (const id of ['baluarte', 'atalaya', 'espias', 'cavite', 's80']) assert.ok(vistos.has(id), id); assert.deepEqual(mal, []);
});
