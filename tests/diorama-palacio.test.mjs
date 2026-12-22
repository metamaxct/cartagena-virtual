import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as D from '../src/diorama/palacio-datos.js';
import * as P from '../src/diorama/palacio-paseos.js';
import { Vector3 } from '../vendor/three.module.js';
import { Camino } from '../src/diorama/reparto.js';
import { rutaCoche } from '../src/diorama/palacio-plaza.js';
import { rutaEscalera, rutaBaja } from '../src/diorama/palacio-escalera.js';
import { dice } from '../src/diorama/obra.js';
import { CADA, horaEn } from '../src/diorama/palacio-cupulas.js';
import { ficha } from '../src/diorama/palacio-ficha.js';

const recorre = (r, f, cerrada = true) => r.forEach((a, i) => { if (!cerrada && i === r.length - 1) return; const b = r[(i + 1) % r.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1) || 1; for (let k = 0; k <= n; k++) f(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n); });

test('las cuatro fachadas y los chaflanes cierran la planta', () => {
  const o = D.envolvente(40); let area = 0; o.forEach((a, i) => { const b = o[(i + 1) % o.length]; area += (a[0] * b[1] - b[0] * a[1]) / 2; });
  assert.ok(Math.abs(area) > 1100 && Math.abs(area) < 1700, `superficie ${area.toFixed(0)}`);
  for (const [n, c] of Object.entries(D.caras)) { assert.ok(D.enPalacio(c.x - c.n[0] * 0.5, c.z - c.n[1] * 0.5), `dentro ${n}`); if (n !== 'centro') assert.ok(!D.enPalacio(c.x + c.n[0] * 1.2, c.z + c.n[1] * 1.2) || Math.abs(c.x) < 10.1, `fuera ${n}`); }
});
test('nadie está parado sobre agua, piedra, calzada o mobiliario', () => {
  for (const [n, x, z] of P.quietos) assert.ok(P.libre(x, z, { gente: false }), `${n} ${x} ${z}`);
  for (const [n, [x, z]] of Object.entries(P.puestos)) if (n !== 'guardia') assert.ok(P.libre(x, z, { gente: false }), n);
  const g = P.puestos.guardia; assert.ok(D.portico.columnas.every((c) => Math.hypot(g[0] - c, g[1] - D.portico.zc) > 0.5) && Math.abs(g[0]) < D.portico.x && g[1] < D.portico.z, 'guardia entre columnas');
  const todos = [...P.quietos.map(([, x, z]) => [x, z]), ...Object.values(P.puestos)]; todos.forEach((a, i) => todos.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.7, `${a} ${b}`)));
});
test('los paseos y el farolero no atraviesan nada', () => {
  for (const [n, r] of Object.entries(P.rutas)) recorre(r, (x, z) => assert.ok(P.libre(x, z), `${n} ${x.toFixed(1)} ${z.toFixed(1)}`));
  recorre(P.faroles, (x, z) => assert.ok(P.libre(x, z), `farolero ${x.toFixed(1)} ${z.toFixed(1)}`), false);
  for (const [z] of P.ZONAS) for (const r of P.vueltas(6, dice(5), z)) recorre(r, (x, y) => assert.ok(P.libre(x, y)));
});
test('la calzada rodea el palacio sin tocar agua ni piedra', () => { for (const [x, , z] of rutaCoche) { assert.ok(!D.enAgua(x, z)); assert.ok(!D.enPalacio(x, z, 1.5), `${x} ${z}`); } });
test('el coche avanza sin saltos y para en la escalinata', () => {
  const L = 240, f = P.carrera(L); let a = f(0).s; for (let t = 0; t < f.T * 2.2; t += 0.1) { const { s, v } = f(t); assert.ok(s >= a - 1e-9 && s - a < 0.3, `${t} ${s - a}`); assert.ok(v <= 2.61); a = s; }
  assert.equal(f(5).v, 0); assert.ok(Math.abs(f(f.T + 5).s - L) < 1e-6);
});
test('la escalera sube del vestíbulo a la planta noble y se baja por el otro lado', () => {
  assert.ok(Math.abs(rutaEscalera[0][1] - D.alt.bajo) < 0.01 && Math.abs(rutaEscalera.at(-1)[1] - D.alt.noble) < 0.01 && rutaBaja[0][0] < 0);
  rutaEscalera.slice(1).forEach((p, i) => { const s = p[1] - rutaEscalera[i][1]; assert.ok(s >= -1e-6 && s < 0.35, `escalón ${i} ${s}`); });
});
test('en la escalera nadie alcanza ni se cruza con nadie', () => {
  const c = new Camino(P.rutaTotal, true), n = 4, p = Array.from({ length: n }, () => new Vector3());
  for (let t = 0; t < c.largo / 0.45; t += 0.2) { p.forEach((q, i) => c.en(12.6 + t * 0.45 + (c.largo * i) / n, q)); p.forEach((a, i) => p.slice(i + 1).forEach((b) => assert.ok(a.distanceTo(b) > 1.1, `t ${t.toFixed(1)} ${a.distanceTo(b).toFixed(2)}`))); }
});
test('el reloj empieza en la hora de la escena', () => { assert.equal(horaEn(0), D.HORA[0] * 60 + D.HORA[1]); assert.equal(horaEn(CADA), horaEn(0) + 60); });
test('las vistas no nacen dentro de la piedra', () => {
  for (const [n, v] of Object.entries(D.vistas)) { const [x, y, z] = v.t, c = Math.cos(v.b), p = [x + v.d * Math.sin(v.a) * c, y + v.d * Math.sin(v.b), z + v.d * Math.cos(v.a) * c], dentro = /escalera|galeria|despacho/.test(n); if (!dentro) assert.ok(p[1] > D.macizo(p[0], p[2], false), `${n} ${p.map((q) => q.toFixed(1))}`); }
});
test('la ficha separa lo documentado de lo interpretado y la época enlaza el diorama', () => {
  assert.ok(ficha.documentado.length > 2 && ficha.interpretado.length > 2 && ficha.imaginado.length > 0 && ficha.fuentes.length > 3);
  assert.match(readFileSync('src/epocas.js', 'utf8'), /1899: \[.*\['palacio'/); assert.match(readFileSync('src/diorama/visor.js', 'utf8'), /palacio: \{ epoca: '1899'/);
});
test('los paquetes de tallas están completos', async () => {
  const { unpack } = await import('../src/diorama/piezas.js'), lee = (n) => { const b = gunzipSync(readFileSync(`assets/dioramas/${n}.bin.gz`)); return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
  const a = new Map(lee('palacio-adornos')), f = new Map(lee('palacio-figuras')), { TALLAS } = await import('../src/diorama/palacio-tallas.js');
  for (const n of Object.keys(TALLAS)) assert.ok(a.has(n), n); for (const [n] of P.quietos) assert.ok(f.has(n), n);
  for (const n of ['v_alcalde_s', 'v_guardia', 'v_ujier', 'v_secretaria', 'v_cochero_s', 'v_dama_sombrilla', 'v_senor_brazo', 'v_dama_brazo', 'v_farolero', 'v_florista', 'v_vendedor_periodicos', 'v_acordeon', 'v_caballo', 'v_perro', 'gaviota']) assert.ok(f.has(n), n);
});
