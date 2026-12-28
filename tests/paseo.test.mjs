// El paseo a pie, lo que se comparte y el inglés del teatro
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { airArchive } from '../src/air-archive.js';
import { CASOS, apunta, estadoSombra } from '../src/lugares.js';
import { LISTA } from '../src/sombras/lista.js';
import { LISTA as INGLES, MANDOS } from '../src/sombras/en/comun.js';
import { FUERA, LEJOS, aGps, aMapa, paradas } from '../src/paseo-datos.js';
import { toLatLon } from '../src/gps.js';

const R = new URL('../', import.meta.url), lee = (f) => readFileSync(new URL(f, R), 'utf8'), WEB = 'https://metamaxct.github.io/cartagena-virtual/', P = paradas(airArchive);
test('cada crimen y cada historia está en el paseo o fuera de él, una sola vez', () => {
  const dentro = P.flatMap((p) => p.cosas), ids = [...dentro, ...LEJOS].map((q) => q.id); assert.deepEqual(ids.toSorted(), [...CASOS, ...LISTA].map((q) => q.id).toSorted());
  for (const p of P) assert.ok(p.cosas.length, p.id); assert.equal(LEJOS.length, Object.keys(FUERA).length); for (const q of dentro) assert.ok(!CASOS.find((c) => c.id === q.id)?.nota?.startsWith('No se sabe'), q.id);
});
test('el plano del paseo es el de sus paradas, y las coordenadas son las del GPS', () => {
  const m = JSON.parse(lee('data/paseo.json')); assert.equal(m.ruta.length, P.length - 1); assert.equal(m.metros.length, P.length - 1);
  P.forEach((p, i) => { const [x, z] = (m.ruta[i] ?? m.ruta[i - 1]).match(/^M(-?\d+) (-?\d+)/).slice(1).map(Number); if (m.ruta[i]) assert.ok(Math.hypot(x - p.x, z - p.z) < 31, `${p.id}: el camino no sale de la parada`); assert.ok(p.x > m.caja[0] && p.x < m.caja[2] && p.z > m.caja[1] && p.z < m.caja[3], p.id); const g = aGps(p), o = toLatLon(p), v = aMapa(g.lat, g.lon); assert.ok(Math.abs(g.lat - o.lat) + Math.abs(g.lon - o.lon) < 1e-9 && Math.hypot(v.x - p.x, v.z - p.z) < 0.01, p.id); });
});
test('cada página, historia y caso se comparte con su título y su imagen', () => {
  const paginas = [['index.html', ''], ...['crimenes.html', 'sombras.html', 'miniatura.html', 'paseo.html', ...LISTA.map((h) => `historias/${h.id}.html`), ...CASOS.map((c) => `casos/${c.id}.html`)].map((f) => [f, f])];
  for (const [f, ruta] of paginas) { const s = lee(f); assert.doesNotMatch(s, /noindex/, f); for (const q of ['og:title', 'og:description', 'og:image']) assert.equal(s.split(`property="${q}"`).length, 2, `${f}: ${q}`); assert.ok(s.includes(`property="og:url" content="${WEB}${ruta}"`), f); const img = s.match(/property="og:image" content="([^"]+)"/)[1]; assert.ok(img.startsWith(WEB) && existsSync(new URL(img.slice(WEB.length), R)), img); }
  for (const h of LISTA) assert.ok(lee(`historias/${h.id}.html`).includes(h.id === 'sirio' ? '../sombras.html"' : `../sombras.html?h=${h.id}"`), h.id); for (const c of CASOS) assert.ok(lee(`casos/${c.id}.html`).includes(`../crimenes.html#${c.id}"`), c.id);
});
test('el teatro en inglés tiene todas las frases, en el mismo orden y sin tocar la voz', async () => {
  assert.deepEqual(Object.keys(INGLES).toSorted(), LISTA.map((h) => h.id).toSorted()); assert.ok(MANDOS.falta);
  for (const { id } of LISTA) {
    const { VOZ } = await import(new URL(id === 'sirio' ? 'src/sombras/voz.js' : `src/sombras/voz/${id}.js`, R)), en = (await import(new URL(`src/sombras/en/${id}.js`, R))).default, cod = lee(`src/sombras/historias/${id}.js`);
    assert.deepEqual(Object.keys(en.voz), Object.keys(VOZ), id); for (const [k, v] of Object.entries(VOZ)) assert.equal(en.voz[k].length, v.r.length, `${id} ${k}`); assert.equal(en.titulo, INGLES[id][0]); assert.equal(en.botones.length, 2); assert.equal(!!en.otra, /otra: '/.test(cod), `${id}: otra`);
    assert.ok(cod.includes('<h3>Fuentes</h3>') && !en.ficha.includes('Sources'), id); for (const [, s] of cod.matchAll(/\bdi\('([^']+)'\)/g)) assert.ok(en.di?.[s], `${id}: ${s}`);
  }
});
test('el teatro sabe qué final falta', () => {
  const m = new Map(), a = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; assert.equal(estadoSombra('sol', a), null); apunta('sombras', 'sol', a); assert.equal(estadoSombra('sol', a), 'vista');
  apunta('finales', 'sol-si', a); assert.equal(estadoSombra('sol', a), 'falta'); assert.equal(estadoSombra('sirio', a), null); apunta('finales', 'sol-no', a); assert.equal(estadoSombra('sol', a), 'entera');
});
