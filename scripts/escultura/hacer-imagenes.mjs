// Talla las imágenes pieza a pieza, cada una en un hilo, y guarda dos paquetes: el normal y el fino (sólo calidades media y alta).
//   node scripts/escultura/hacer-imagenes.mjs                      lo que falte
//   node scripts/escultura/hacer-imagenes.mjs i_jesus/cara i_dolorosa   rehace esas piezas o esa imagen entera
//   MODULO=./festeros.mjs node … festeros                           otro taller con la misma forma
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { Pack } from './taller.mjs';
const V8 = await import('node:v8'), root = new URL('../../', import.meta.url), modulo = isMainThread ? process.env.MODULO || './imagenes.mjs' : workerData, nombre = modulo.replace(/.*\/|\.mjs/g, ''), cache = new URL('.talla/' + nombre + '/', root), { trabajos } = await import(modulo), hechos = {}, trabajo = (k) => (hechos[k] ||= trabajos[k]()), ruta = (k, p) => new URL(k + '.' + p, cache);
if (isMainThread) {
  fs.mkdirSync(cache, { recursive: true }); const pide = process.argv.slice(2), t0 = Date.now(), todo = [], L = {};
  for (const k of Object.keys(trabajos)) { L[k] = trabajo(k).piezas; for (const p of L[k]) if (pide.some((a) => a === k || (a.startsWith(k + '/') && new RegExp('^(' + a.slice(k.length + 1) + ')').test(p))) || !fs.existsSync(ruta(k, p))) todo.push([k, p]); }
  const hilos = Math.min(todo.length, Number(process.env.TALLA_HILOS) || 8); console.log(todo.length, 'piezas por tallar');
  await Promise.all(Array.from({ length: hilos }, () => new Promise((ok, mal) => { const w = new Worker(new URL(import.meta.url), { workerData: modulo }), sigue = () => { const n = todo.shift(); if (n) w.postMessage(n); else { w.terminate(); ok(); } }; w.on('message', ([k, p, ms, t]) => { if (ms > 15000) console.log(k, p, (ms / 1000).toFixed(0) + ' s', t); sigue(); }); w.on('error', mal); sigue(); })));
  const paquetes = { '': new Pack(), '-fino': new Pack() }; for (const k of Object.keys(trabajos)) { const ps = L[k].map((p) => V8.deserialize(fs.readFileSync(ruta(k, p)))), n = ps[0].length, info = [];
    for (let l = 0; l < n; l++) { let nv = 0, ni = 0; for (const p of ps) { nv += p[l].pos.length / 3; ni += p[l].index.length; } const o = { pos: new Float64Array(nv * 3), index: new Uint32Array(ni), normal: new Float32Array(nv * 3), ao: new Float32Array(nv), color: new Float32Array(nv * 3), band: new Float32Array(nv * 4), uv: new Float32Array(nv * 2) }; let v = 0, j = 0; for (const p of ps) { const g = p[l]; for (const x of g.index) o.index[j++] = x + v; for (const [a, s] of [['pos', 3], ['normal', 3], ['ao', 1], ['color', 3], ['band', 4], ['uv', 2]]) o[a].set(g[a], v * s); v += g.pos.length / 3; } info.push(ni / 3); if (l === 0) paquetes['-fino'].mesh(k, 0, o); else paquetes[''].mesh(k, l - 1, o); } console.log(k, info.join(' / '), 'triángulos'); }
  for (const [s, P] of Object.entries(paquetes)) { const z = gzipSync(P.buffer(), { level: 9 }); fs.writeFileSync(new URL('assets/dioramas/' + nombre + s + '.bin.gz', root), z); console.log(nombre + s, (z.length / 1e6).toFixed(2), 'MB'); } console.log(((Date.now() - t0) / 1000).toFixed(0), 's');
} else parentPort.on('message', ([k, p]) => { const t = Date.now(), r = trabajo(k).una(p); fs.writeFileSync(ruta(k, p), V8.serialize(r)); parentPort.postMessage([k, p, Date.now() - t, r[0].index.length / 3]); });
