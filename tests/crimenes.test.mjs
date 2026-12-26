import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PAG, esquinas, cruce, giroHoja, pliego } from '../src/crimenes/plegado.js';
import { caso } from '../src/crimenes/casos/sanroque.js';
const H = Math.PI / 2, pliegos = caso.pliegos.map((f) => f());
const estado = (media, v = {}) => ({ media, v });
const choques = (P, e) => { const M = P.piezas.map((p) => ({ p, m: p.marco(e) })), out = []; for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const a = M[i], b = M[j]; if (a.p.toca.includes(b.p.id) || b.p.toca.includes(a.p.id)) continue; const k = cruce(a.m, a.p.r, b.m, b.p.r); if (k > 0.012) out.push(`${a.p.id} × ${b.p.id}: ${k.toFixed(3)}`); } return out; };
for (const P of pliegos) {
  test(`${P.id}: cerrado, todo queda plano y dentro de la página`, () => {
    for (const p of P.piezas) for (const [x, y, z] of esquinas(p.marco(estado(0)), p.r)) { assert.ok(Math.abs(x) < 0.12, `${p.id} abulta ${x.toFixed(3)}`); if (p.tirador) continue; assert.ok(y < PAG.w - 0.01 && y > -0.01, `${p.id} sale por el canto ${y.toFixed(3)}`); assert.ok(Math.abs(z) < PAG.d / 2 - 0.01, `${p.id} sale por arriba o abajo ${z.toFixed(3)}`); }
  });
  test(`${P.id}: cada cartulina es rígida (no se estira al plegar)`, () => {
    for (let k = 0; k <= 12; k++) for (const p of P.piezas) { const m = p.marco(estado(H * k / 12)), d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; assert.ok(Math.abs(d(m.ex, m.ex) - 1) < 1e-6 && Math.abs(d(m.ey, m.ey) - 1) < 1e-6, p.id + ' cambia de tamaño'); assert.ok(Math.abs(d(m.ex, m.ey)) < 1e-6, p.id + ' se tuerce'); }
  });
  test(`${P.id}: al abrir y cerrar ninguna pieza atraviesa a otra`, () => { const o = new Set(); for (let k = 1; k <= 24; k++) choques(P, estado(H * k / 24)).forEach((c) => o.add(c + ` a ${Math.round(k * 7.5)}°`)); assert.deepEqual([...o], []); });
  test(`${P.id}: al tocar las piezas ninguna atraviesa a otra`, () => {
    const o = new Set(), g = P.gestos.map((x) => x.id);
    for (let a = 0; a < g.length; a++) for (let otros = 0; otros < 2 ** (g.length - 1); otros++) for (let t = 0; t <= 8; t++) { const v = {}; let b = 0; g.forEach((id, i) => { v[id] = i === a ? t / 8 : (otros >> b++) & 1; }); choques(P, estado(H, v)).forEach((c) => o.add(`${c} [${g[a]} ${t}/8]`)); }
    assert.deepEqual([...o].slice(0, 30), []);
  });
  test(`${P.id}: abierto, nada se hunde en la página`, () => { for (const t of [0, 0.25, 0.5, 0.75, 1]) { const v = Object.fromEntries(P.gestos.map((g) => [g.id, t])); for (const p of P.piezas) for (const [, y] of esquinas(p.marco(estado(H, v)), p.r)) assert.ok(y > -0.015, `${p.id} baja a ${y.toFixed(3)} con ${t}`); } });
  test(`${P.id}: textos y gestos completos`, () => { assert.ok(P.es && P.titulo); assert.equal(P.gestos.length, 3); for (const g of P.gestos) { assert.ok(g.titulo && g.es && g.foco && g.modo, g.id); assert.ok(P.piezas.some((p) => p.gesto === g.id), g.id + ' sin pieza'); } for (const p of P.piezas) if (p.gesto) assert.ok(P.gestos.some((g) => g.id === p.gesto), p.id); });
}
test('las hojas pasan de derecha a izquierda y el pliego vecino se abre mientras el otro se cierra', () => {
  assert.equal(giroHoja(0, 0), 0); assert.equal(giroHoja(0, 1), Math.PI);
  for (let s = 1; s <= 2; s += 0.1) assert.ok(Math.abs(pliego(0, s).media + pliego(1, s).media - H) < 1e-9);
});
test('la ficha separa lo documentado de lo dudoso y lo imaginado, y no señala a los otros cuatro como culpables', () => { const f = caso.ficha; for (const k of ['documentado', 'dudoso', 'imaginado', 'fuentes']) assert.ok(f[k].length, k); assert.match(f.dudoso.join(' '), /leyenda/); assert.match(f.dudoso.join(' '), /solo como acusados/); });
test('hay una toma de voz por texto y la página se enlaza desde las maquetas', () => { for (const P of pliegos) for (const k of [P.id, ...P.gestos.map((g) => `${P.id}-${g.id}`)]) assert.ok(existsSync(new URL(`../assets/crimenes/${caso.id}/${k}.mp3`, import.meta.url)), k); assert.match(readFileSync(new URL('../miniatura.html', import.meta.url), 'utf8'), /href="\.\/crimenes\.html"/); });
