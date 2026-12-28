import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CASOS, PROPIOS, SOMBRAS, CLAVES, apunta, crearLugares, esDeNoche, ponHora, rango, reuneLugares, siguienteRango, vistos } from '../src/lugares.js';
import { CASOS as LIBRO } from '../src/crimenes/casos/todos.js';
import { LISTA } from '../src/sombras/lista.js';
import { sites } from '../src/mini-links.js';
import { exportAlbum, importAlbum } from '../src/travel-album.js';
import { pointInRing } from '../src/world.js';

const lee = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const almacen = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const balizas = [...new Set([...Object.values(sites), ...CASOS.map((c) => c.en), ...Object.values(SOMBRAS).map((s) => s.en)])].filter((id) => !PROPIOS.some((p) => p.id === id)).map((id, i) => ({ id, name: id, x: i * 100, z: 9000 }));

test('cada maqueta, caso e historia está en un lugar y solo en uno', () => {
  const L = reuneLugares(balizas);
  assert.deepEqual(L.flatMap((l) => l.maquetas).sort(), Object.keys(sites).sort());
  assert.deepEqual(L.flatMap((l) => l.casos.map((c) => c.id)).sort(), LIBRO.map((c) => c.id).sort());
  assert.deepEqual(L.flatMap((l) => (l.sombra ? [l.sombra.id] : [])).sort(), LISTA.map((s) => s.id).sort());
  for (const l of L) assert.ok(l.maquetas.length + l.casos.length + (l.sombra ? 1 : 0), l.id);
});
test('los títulos y fechas son los del libro', () => { for (const c of CASOS) { const o = LIBRO.find((q) => q.id === c.id); assert.equal(c.titulo, o.titulo); assert.equal(c.fecha, o.fecha); } });
test('los títulos ingleses son los del libro en inglés', async () => { const { CASOS: EN } = await import('../src/crimenes/en/todos.js'); for (const c of CASOS) assert.equal(c.ingles, EN[c.id].titulo); });
test('los sitios con nombre de calle están sobre esa calle y ninguno dentro de un edificio', () => {
  const mapa = JSON.parse(lee('data/cartagena.json'));
  const lejos = (nombre, x, z) => Math.min(...mapa.roads.filter((r) => r.n === nombre).flatMap((r) => r.p.slice(1).map((b, i) => { const a = r.p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); })));
  for (const [id, calle] of [['san-roque', 'Calle San Roque'], ['balcones-azules', 'Calle Balcones Azules'], ['puertas-san-jose', 'Plaza de las Puertas de San José'], ['remedios', 'Calle Remedios'], ['antiguones', 'Calle Adarve de Artillería']]) { const p = PROPIOS.find((q) => q.id === id); assert.ok(lejos(calle, p.x, p.z) < 14, id + ' ' + lejos(calle, p.x, p.z)); }
  for (const p of PROPIOS) assert.ok(!mapa.buildings.some((b) => pointInRing(p.x, p.z, b.p)), p.id);
});
test('las historias de sombras solo se abren de noche', () => {
  assert.deepEqual([21, 23.5, 2, 6].map(esDeNoche), [true, true, true, true]); assert.deepEqual([6.5, 12, 20].map(esDeNoche), [false, false, false]);
  const L = crearLugares(balizas, { almacen: almacen() }), l = L.lista.find((q) => q.id === 'teatro');
  ponHora(12); assert.equal(L.estado(l).sombra.abierta, false); ponHora(23); assert.equal(L.estado(l).sombra.abierta, true); ponHora(12);
});
test('un lugar se descubre una vez, se recuerda y se completa al ver todo lo suyo', () => {
  const a = almacen(), L = crearLugares(balizas, { almacen: a }), l = L.lista.find((q) => q.id === 'san-roque');
  assert.equal(L.cerca(l.x + 5, l.z, 38).lugar, l); assert.equal(L.cerca(l.x + 900, l.z + 900, 38), null);
  assert.equal(L.descubre(l), true); assert.equal(L.descubre(l), false); assert.equal(L.estado(l).completo, false);
  apunta('casos', 'sanroque', a); apunta('casos', 'sanroque', a); assert.deepEqual([...vistos('casos', a)], ['sanroque']);
  const M = crearLugares(balizas, { almacen: a }); assert.equal(M.hallados, 1); assert.equal(M.estado(M.lista.find((q) => q.id === 'san-roque')).completo, true);
});
test('lo ya sellado en el pasaporte cuenta y un almacén roto no estorba', () => {
  assert.equal(crearLugares(balizas, { almacen: almacen(), sellado: (id) => id === 'teatro' }).hallados, 1);
  const L = crearLugares(balizas, { almacen: { getItem: () => '{', setItem() { throw Error(); } } }); assert.equal(L.descubre(L.lista[0]), true); assert.equal(L.hallados, 1);
});
test('los rangos avanzan hasta completar el mapa', () => { assert.equal(rango(0, 40), 'De paso'); assert.equal(rango(40, 40), 'Memoria de Cartagena'); assert.equal(siguienteRango(40, 40), null); assert.deepEqual(siguienteRango(1, 40), { nombre: 'Paseante', faltan: 2 }); assert.equal(siguienteRango(39, 40).faltan, 1); });
test('la copia del progreso se lleva lugares, casos, sombras y maquetas sin perder lo hecho', () => {
  const a = almacen(), b = almacen(); a.setItem(CLAVES.lugares, '["teatro"]'); a.setItem(CLAVES.sombras, '["sirio"]'); a.setItem('cartagena-miniaturas-1', '{"teatro":{"t":0,"done":true}}');
  b.setItem(CLAVES.lugares, '["palacio"]'); b.setItem('cartagena-miniaturas-1', '{"teatro":{"t":5,"star":true},"foro":{"done":true}}');
  assert.equal(importAlbum(exportAlbum(a), b), true); assert.deepEqual(JSON.parse(b.getItem(CLAVES.lugares)).sort(), ['palacio', 'teatro']);
  const m = JSON.parse(b.getItem('cartagena-miniaturas-1')); assert.equal(m.teatro.done && m.teatro.star && m.foro.done, true);
});
test('el libro y el teatro apuntan lo visto y, abiertos desde la calle, no cargan el menú dentro del visor', () => {
  assert.match(lee('src/crimenes/libro.js'), /apunta\('casos', caso\.id\)/); assert.match(lee('src/sombras/sombras.js'), /apunta\('sombras', id\)/);
  for (const f of ['crimenes.html', 'sombras.html']) assert.match(lee(f), /parent !== window\) document\.querySelector\('nav a\[href="\.\/index\.html"\]'\)/);
});
test('ni la tarjeta ni el álbum dicen cuántas historias de sombras hay', () => { const s = lee('src/lugares-panel.js'); assert.doesNotMatch(s, /LISTA|SOMBRAS/); });
