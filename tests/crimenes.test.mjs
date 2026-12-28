import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PAG, esquinas, cruce, giroHoja, pliego } from '../src/crimenes/plegado.js';
import { CASOS } from '../src/crimenes/casos/todos.js';
const ruidos = readFileSync(new URL('../src/crimenes/ruidos.js', import.meta.url), 'utf8');
const H = Math.PI / 2, pliegos = CASOS.flatMap((c) => c.pliegos.map((f) => Object.assign(f(), { caso: c.id })));
const estado = (media, v = {}) => ({ media, v });
const choques = (P, e) => { const M = P.piezas.map((p) => ({ p, m: p.marco(e) })), out = []; for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const a = M[i], b = M[j]; if ([a.p, b.p].some((p) => p.relampago && (e.v[p.gesto] ?? 0) < 1)) continue; if (a.p.toca.includes(b.p.id) || b.p.toca.includes(a.p.id)) continue; const k = cruce(a.m, a.p.r, b.m, b.p.r); if (k > 0.012) out.push(`${a.p.id} × ${b.p.id}: ${k.toFixed(3)}`); } return out; };
for (const P of pliegos) {
  test(`${P.caso}/${P.id}: cerrado, todo queda plano y dentro de la página`, () => {
    for (const p of P.piezas) for (const [x, y, z] of esquinas(p.marco(estado(0)), p.r)) { assert.ok(Math.abs(x) < 0.12, `${p.id} abulta ${x.toFixed(3)}`); if (p.tirador) continue; assert.ok(y < PAG.w - 0.01 && y > -0.01, `${p.id} sale por el canto ${y.toFixed(3)}`); assert.ok(Math.abs(z) < PAG.d / 2 - 0.01, `${p.id} sale por arriba o abajo ${z.toFixed(3)}`); }
  });
  test(`${P.caso}/${P.id}: cada cartulina es rígida (no se estira al plegar)`, () => {
    for (let k = 0; k <= 12; k++) for (const p of P.piezas) { const m = p.marco(estado(H * k / 12)), d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; assert.ok(Math.abs(d(m.ex, m.ex) - 1) < 1e-6 && Math.abs(d(m.ey, m.ey) - 1) < 1e-6, p.id + ' cambia de tamaño'); assert.ok(Math.abs(d(m.ex, m.ey)) < 1e-6, p.id + ' se tuerce'); }
  });
  test(`${P.caso}/${P.id}: al abrir y cerrar ninguna pieza atraviesa a otra`, () => { const o = new Set(); for (let k = 1; k <= 24; k++) choques(P, estado(H * k / 24)).forEach((c) => o.add(c + ` a ${Math.round(k * 7.5)}°`)); assert.deepEqual([...o], []); });
  test(`${P.caso}/${P.id}: al tocar las piezas ninguna atraviesa a otra`, () => {
    const o = new Set(), g = P.gestos.map((x) => x.id);
    for (let a = 0; a < g.length; a++) for (let otros = 0; otros < 2 ** (g.length - 1); otros++) for (let t = 0; t <= 8; t++) { const v = {}; let b = 0; g.forEach((id, i) => { v[id] = i === a ? t / 8 : (otros >> b++) & 1; }); choques(P, estado(H, v)).forEach((c) => o.add(`${c} [${g[a]} ${t}/8]`)); }
    assert.deepEqual([...o].slice(0, 30), []);
  });
  test(`${P.caso}/${P.id}: abierto, nada se hunde en la página`, () => { for (const t of [0, 0.25, 0.5, 0.75, 1]) { const v = Object.fromEntries(P.gestos.map((g) => [g.id, t])); for (const p of P.piezas) for (const [, y] of esquinas(p.marco(estado(H, v)), p.r)) assert.ok(y > -0.015, `${p.id} baja a ${y.toFixed(3)} con ${t}`); } });
  test(`${P.caso}/${P.id}: textos y gestos completos`, () => { assert.ok(P.es && P.titulo); assert.ok(P.gestos.length >= 3 && P.gestos.length <= 5); for (const g of P.gestos) { assert.ok(g.titulo && g.es && g.foco && g.modo, g.id); assert.ok(P.piezas.some((p) => p.gesto === g.id), g.id + ' sin pieza'); } for (const p of P.piezas) if (p.gesto) assert.ok(P.gestos.some((g) => g.id === p.gesto), p.id); });
}
test('las hojas pasan de derecha a izquierda y el pliego vecino se abre mientras el otro se cierra', () => {
  assert.equal(giroHoja(0, 0), 0); assert.equal(giroHoja(0, 1), Math.PI);
  for (let s = 1; s <= 2; s += 0.1) assert.ok(Math.abs(pliego(0, s).media + pliego(1, s).media - H) < 1e-9);
});
for (const c of CASOS) {
  test(`${c.id}: la ficha separa lo documentado de lo dudoso y lo imaginado, con enlaces`, () => { for (const k of ['documentado', 'dudoso', 'imaginado', 'fuentes']) assert.ok(c.ficha[k].length, k); for (const [t, u] of c.ficha.fuentes) assert.ok(t && /^https:/.test(u), t); assert.ok(c.titulo && c.fecha && c.lema); });
  test(`${c.id}: hay una toma de voz por texto`, () => { for (const P of pliegos.filter((p) => p.caso === c.id)) for (const k of [P.id, ...P.gestos.filter((g) => !g.mudo).map((g) => `${P.id}-${g.id}`)]) assert.ok(existsSync(new URL(`../assets/crimenes/${c.id}/${k}.mp3`, import.meta.url)), k); });
  test(`${c.id}: nunca hay dos sustos seguidos y siempre llevan sonido que existe`, () => { for (const P of pliegos.filter((p) => p.caso === c.id)) { const s = P.gestos.filter((g) => g.susto); P.gestos.forEach((g, i) => assert.ok(!(g.susto && g.susto !== 'turba' && P.gestos[i + 1]?.susto), `${P.id}: ${g.id}`)); for (const g of s) for (const q of [g.susto, g.antes].filter(Boolean)) assert.match(ruidos, new RegExp(`export const ${q} =`)); } });
}
const ficha = (id) => JSON.stringify(CASOS.find((c) => c.id === id).ficha), textos = (id) => pliegos.filter((p) => p.caso === id).map((P) => [P.es, ...P.gestos.map((g) => g.es), P.titulo].join(' ')).join(' ');
test('San Roque: la leyenda se llama leyenda y los otros cuatro son solo acusados', () => { assert.match(ficha('sanroque'), /leyenda/); assert.match(ficha('sanroque'), /solo como acusados/); });
test('no se nombra a quien no consta condenado', async () => { const { CASOS: EN } = await import('../src/crimenes/en/todos.js'), { letras } = await import('../src/crimenes/letras.js'); for (const c of CASOS) assert.doesNotMatch(ficha(c.id) + textos(c.id) + JSON.stringify([c.cierre, EN[c.id], letras(c)]), /Meroño|Hernández Zaplana|Salvador Hernández|Gómez Roche|Navarro Ortigos|Mell?ina|Botero|Lorquino|Gómez Ferrer|Mosca Muerta|Hernández Cervantes|Martínez Norte|Falange|Mancebo|Ávila Ortega|Martí Asensi|Berenguer/); });
test('un susto a secas no se ve hasta que salta, no lleva voz y está contado como imaginado', () => { let n = 0; for (const P of pliegos) for (const g of P.gestos.filter((x) => x.mudo)) { n++; const p = P.piezas.find((x) => x.relampago && x.gesto === g.id); assert.ok(p.oculta >= 0.25, g.id); assert.ok(g.susto); assert.match(ficha(P.caso), /sustos|sombra/i); } assert.ok(n >= 5); });
test('una lengüeta sin turno queda recogida dentro de la página', () => { for (const P of pliegos) for (const p of P.piezas.filter((x) => x.tirador)) { const x = Math.max(...esquinas(p.marco({ media: H, v: {}, u: { [p.gesto]: 0 } }), p.r).map(([a]) => Math.abs(a))); assert.ok(x < PAG.w + 0.01, `${P.id}/${p.id} asoma ${(x - PAG.w).toFixed(2)}`); } });
test('los cortes de la sábana son cincuenta y tres', () => assert.match(readFileSync(new URL('../src/crimenes/casos/aljorra.js', import.meta.url), 'utf8'), /i < 53; i\+\+/));
test('crímenes y teatro de sombras tienen su apartado en el menú principal, no dentro de las maquetas', () => {
  const lee = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  for (const f of ['crimenes.html', 'sombras.html']) {
    assert.ok(lee('index.html').includes(`href="./${f}"`), f); assert.ok(!lee('miniatura.html').includes(f), f);
    assert.match(lee(f), /href="\.\/index\.html"/, f); assert.ok(!lee(f).includes('miniatura.html'), f);
  }
});
test('inglés: cada caso tiene todos sus textos, y no queda nada impreso en español', async () => {
  const { CASOS: EN, PAPEL } = await import('../src/crimenes/en/todos.js'), { letras } = await import('../src/crimenes/letras.js'), { traduce } = await import('../src/crimenes/idioma.js'), falta = [];
  for (const c of CASOS) {
    const t = EN[c.id]; assert.ok(t?.titulo && t.sello && t.lema && t.cierre.sabe && t.cierre.duda, c.id);
    for (const k of ['documentado', 'dudoso', 'imaginado']) assert.equal(t.ficha[k].length, c.ficha[k].length, `${c.id} ${k}`);
    assert.deepEqual(Object.keys(t.pliegos), c.pliegos.map((f) => f().id), c.id);
    for (const f of c.pliegos) { const P = f(), [titulo, es, g] = t.pliegos[P.id]; assert.ok(titulo && es); assert.deepEqual(Object.keys(g), P.gestos.map((x) => x.id), `${c.id}/${P.id}`); for (const [i, [a, b]] of Object.entries(g)) assert.ok(a && b, i); }
    for (const f of traduce(c, t).pliegos) { const P = f(); for (const q of [P.es, ...P.gestos.map((g) => g.es)]) if (/[¿¡]|\b(que|los|las|una|para)\b/.test(q.replace(/Los \*?(Habaneros|Remedios|Alcázares)|Añón|Nadie/g, ''))) falta.push(q); }
    for (const q of letras(c)) if (!(q in t.papel) && !(q in PAPEL) && !t.igual.includes(q) && /\p{L}/u.test(q)) falta.push(`${c.id}: ${q}`);
    for (const q of [...Object.keys(t.papel), ...t.igual]) if (!letras(c).includes(q)) falta.push(`sobra ${c.id}: ${q}`);
  }
  assert.deepEqual(falta, []);
});
test('inglés: los menús tienen las mismas palabras y no lo elige el navegador', async () => {
  const { TEXTOS: a } = await import('../src/crimenes/textos.js'), { TEXTOS: b } = await import('../src/crimenes/en/comun.js'), html = readFileSync(new URL('../crimenes.html', import.meta.url), 'utf8');
  for (const k of Object.keys(a)) assert.equal(typeof b[k], typeof a[k], k); assert.doesNotMatch(readFileSync(new URL('../src/crimenes/idioma.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/sombras/idioma.js', import.meta.url), 'utf8'), /navigator\.language/);
  for (const q of [...Object.keys(b.fijos), ...Object.keys(b.rotulos)]) for (const id of q.match(/#[\w-]+/g) ?? []) assert.ok(html.includes(`id="${id.slice(1)}"`), id);
});
test('cada caso se cierra con lo que se sabe y lo que no', () => { for (const c of CASOS) assert.ok(c.cierre?.sabe.length > 30 && c.cierre.duda.length > 20, c.id); });
test('cada sonido elegido tiene su grabación y es la misma lista que prepara el script', async () => { const { TOMAS } = await import('../src/crimenes/ruidos.js'), { existsSync, readdirSync, readFileSync } = await import('node:fs'), a = new URL('../assets/crimenes/sonidos/', import.meta.url), n = Object.keys(TOMAS).sort(); for (const k of n) { assert.ok(existsSync(new URL(k + '.mp3', a)), k); assert.ok(TOMAS[k] > 0 && TOMAS[k] <= 1.5, k); } assert.deepEqual(readdirSync(a).sort(), n.map((k) => k + '.mp3')); const py = readFileSync(new URL('../scripts/crimenes/sonidos.py', import.meta.url), 'utf8').match(/^TOMAS = \{(.*)\}/m)[1]; assert.deepEqual([...py.matchAll(/'(\w+)'/g)].map((x) => x[1]).sort(), n); });
