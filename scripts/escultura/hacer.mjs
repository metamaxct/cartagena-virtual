// Talla todas las piezas del Teatro y las guarda en assets/dioramas/teatro.bin.gz
//   node scripts/escultura/hacer.mjs            todo
//   node scripts/escultura/hacer.mjs capitel    sólo esas piezas, sobre el paquete anterior (guardadas en .talla)
import fs from 'node:fs';
import os from 'node:os';
import { gzipSync } from 'node:zlib';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { Pack } from './taller.mjs';
import { carveFigure } from './tallar.mjs';
import { crowd, players, statues } from './reparto.mjs';
import { ornaments, carveOrnament } from './ornamento.mjs';
const root = new URL('../../', import.meta.url), cache = new URL('.talla/', root);
const jobs = [...Object.keys(players), ...Object.keys(crowd).map((k) => 'c_' + k), ...Object.keys(statues).map((k) => 'e_' + k), ...ornaments];
const V8 = await import('node:v8');
if (isMainThread) {
  fs.mkdirSync(cache, { recursive: true }); fs.mkdirSync(new URL('assets/dioramas/', root), { recursive: true });
  const asked = process.argv.slice(2), todo = jobs.filter((n) => !asked.length || asked.includes(n) || !fs.existsSync(new URL(n, cache))), t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(todo.length, Math.max(1, os.cpus().length - 2)) }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url)), next = () => { const n = todo.shift(); if (n) w.postMessage(n); else { w.terminate(); done(); } };
    w.on('message', next); w.on('error', fail); next();
  })));
  const P = new Pack(); let tris = 0;
  for (const n of jobs) { const r = V8.deserialize(fs.readFileSync(new URL(n, cache))); r.lods.forEach((g, i) => { P.mesh(n, i, g, r.joints ? { joints: r.joints } : {}); if (!i) tris += g.index.length / 3; }); }
  const z = gzipSync(P.buffer(), { level: 9 }); fs.writeFileSync(new URL('assets/dioramas/teatro.bin.gz', root), z);
  console.log(jobs.length, 'piezas', tris, 'triángulos', (P.size / 1e6).toFixed(2), 'MB,', (z.length / 1e6).toFixed(2), 'comprimido', ((Date.now() - t0) / 1000).toFixed(0), 's');
} else parentPort.on('message', (n) => {
  const r = ornaments.includes(n) ? carveOrnament(n)
    : n.startsWith('c_') ? carveFigure(crowd[n.slice(2)], [4400, 3400, 480, 1000, [1300, 190]])
    : n.startsWith('e_') ? carveFigure(statues[n.slice(2)], [6000, 3000, 500, 2500, [1500, 260]], 0.009)
    : carveFigure(players[n], [7600, 5000, 850, 2200, [1700, 260]]);
  // El mallado final cabe de sobra en 16 bits.
  fs.writeFileSync(new URL(n, cache), V8.serialize(r)); parentPort.postMessage(n);
});
