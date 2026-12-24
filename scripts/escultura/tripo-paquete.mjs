// Junta los niveles que deja tripo-blender.py, les calcula la sombra de contacto y guarda dos paquetes: el normal y el fino.
//   node scripts/escultura/tripo-paquete.mjs tripo-sanpedro s_pedro=carpeta s_pedrocara=carpeta
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { Pack } from './taller.mjs';
const [paquete, ...partes] = process.argv.slice(2), piezas = partes.map((p) => p.split('=')), lee = (carpeta, n, C) => { const b = fs.readFileSync(path.join(carpeta, n)); return new C(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
// Sombra: rayos cortos contra una rejilla de la propia talla más fina
const celda = 0.012, lleno = new Set(), clave = (x, y, z) => (Math.floor(x / celda) + 512) * 1048576 + (Math.floor(y / celda) + 512) * 1024 + Math.floor(z / celda) + 512;
for (const [, carpeta] of piezas) { const V = lee(carpeta, 'pos0.bin', Float32Array), I = lee(carpeta, 'idx0.bin', Uint32Array); for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; for (const [u, v] of [[0.33, 0.33], [0, 0], [1, 0], [0, 1], [0.5, 0.5], [0.5, 0], [0, 0.5]]) lleno.add(clave(...[0, 1, 2].map((k) => V[a + k] * (1 - u - v) + V[b + k] * u + V[c + k] * v))); } }
const RAYOS = Array.from({ length: 40 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 40, r = Math.sqrt(1 - y * y), f = i * 2.399963; return [r * Math.cos(f), y, r * Math.sin(f)]; });
const sombra = (P, N) => Float32Array.from({ length: P.length / 3 }, (_, i) => { let s = 0, w = 0; const p = P.subarray(i * 3, i * 3 + 3), n = N.subarray(i * 3, i * 3 + 3); for (const d of RAYOS) { const c = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; if (c < 0.12) continue; w += c; let libre = 1; for (let t = 2.2; t < 12; t += 1) { const h = t * celda; if (lleno.has(clave(p[0] + n[0] * celda + d[0] * h, p[1] + n[1] * celda + d[1] * h, p[2] + n[2] * celda + d[2] * h))) { libre = t / 14; break; } } s += c * libre; } return w ? 0.25 + 0.75 * (s / w) : 1; });
const P = { '': new Pack(), '-fino': new Pack() };
for (const [nombre, carpeta] of piezas) { const n = fs.readdirSync(carpeta).filter((f) => /^pos\d+\.bin$/.test(f)).length;
for (let i = 0; i < n; i++) { const g = { pos: lee(carpeta, `pos${i}.bin`, Float32Array), normal: lee(carpeta, `nor${i}.bin`, Float32Array), uv: lee(carpeta, `uv${i}.bin`, Float32Array), index: lee(carpeta, `idx${i}.bin`, Uint32Array) }; g.ao = sombra(g.pos, g.normal); (i ? P[''] : P['-fino']).mesh(nombre, i ? i - 1 : 0, g); } }
for (const [s, p] of Object.entries(P)) { const z = gzipSync(p.buffer(), { level: 9 }); fs.writeFileSync(new URL(`../../assets/dioramas/${paquete}${s}.bin.gz`, import.meta.url), z); console.log(paquete + s, (z.length / 1e6).toFixed(2), 'MB'); }
