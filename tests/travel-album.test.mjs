import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { albumProgress, exportAlbum, importAlbum, trackDistance } from '../src/travel-album.js';
import { storyFilms } from '../src/story-films.js';
function storage() {
  const m = new Map();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    dump: m,
  };
}
test('registra kilómetros plausibles y evita distancias inválidas', () => {
  const s = storage();
  trackDistance('bici', 50, s);
  trackDistance('bici', 25, s);
  trackDistance('bici', Infinity, s);
  trackDistance('bici', 99, s);
  assert.ok(Math.abs(JSON.parse(s.getItem('cartagena-album-v1')).km.bici - 0.174) < 1e-10);
});
test('nombres, ilustraciones y postales usan recursos reales del juego', () => {
  assert.equal(albumProgress(storage()).portraits.length, 10);
  for (const stop of storyFilms[2].stops) {
    assert.ok(stop.name);
    assert.ok(stop.plates?.[0]);
    assert.ok(existsSync(new URL('../assets/' + stop.plates[0], import.meta.url)), stop.plates[0]);
  }
  for (const path of [
    '../assets/cronicas/laminas/punica3-1.webp',
    '../assets/cronicas/laminas/peral-1.webp',
    '../assets/history/virtual/granhotel.webp',
  ])
    assert.ok(existsSync(new URL(path, import.meta.url)), path);
});
test('importa estructuras reales y preserva visita, pasaporte, fotos, partida y aventuras', () => {
  const s = storage();
  s.setItem('cartagena-visitas-v1', JSON.stringify(['teatro']));
  s.setItem('cartagena-descubrimientos-v1', JSON.stringify(['1,2']));
  s.setItem(
    'cartagena-partida-v1',
    JSON.stringify({ position: { x: 1, z: 2, heading: 0 }, id: 'coche', hour: 12, weather: 'clear' }),
  );
  s.setItem(
    'cartagena-pasaporte-v1',
    JSON.stringify({
      seen: ['teatro'],
      solved: [],
      shots: ['teatro'],
      secrets: [],
      resume: { ids: ['cine1', 'cine2'], i: 1 },
    }),
  );
  s.setItem('cartagena-fotos-v1', JSON.stringify([{ src: 'data:image/jpeg;base64,abc', ids: ['teatro'] }]));
  s.setItem('cartagena-history-quests-v2', JSON.stringify({ 0: 2 }));
  s.setItem('otra-app-secret', 'preservar');
  const exported = exportAlbum(s);
  assert.equal(importAlbum(exported, s), true);
  assert.deepEqual(JSON.parse(s.getItem('cartagena-pasaporte-v1')).resume, { ids: ['cine1', 'cine2'], i: 1 });
  assert.equal(JSON.parse(s.getItem('cartagena-history-quests-v2'))[0], 2);
  assert.equal(JSON.parse(s.getItem('cartagena-fotos-v1')).length, 1);
  assert.equal(s.getItem('otra-app-secret'), 'preservar');
});
test('rechaza importaciones inválidas y mayores de 100 KB sin cambiar el progreso', () => {
  const s = storage();
  s.setItem('cartagena-visitas-v1', '["teatro"]');
  const before = s.getItem('cartagena-visitas-v1');
  assert.equal(importAlbum('<img src=x>', s), false);
  assert.equal(importAlbum(JSON.stringify({ app: 'otro', version: 1 }), s), false);
  assert.equal(importAlbum(' '.repeat(100_001), s), false);
  assert.equal(
    importAlbum(
      JSON.stringify({
        app: 'cartagena-virtual-album',
        version: 1,
        data: { 'cartagena-partida-v1': { position: { x: 'bad' }, id: 'x' } },
      }),
      s,
    ),
    false,
  );
  assert.equal(s.getItem('cartagena-visitas-v1'), before);
});
test('no declara retratos disponibles antes de visitar la historia real', () => {
  const p = albumProgress(storage());
  assert.equal(p.portraits.length, 10);
  assert.ok(p.portraits.every((x) => !x.unlocked));
  assert.equal(p.visited, 0);
  assert.equal(p.postcards.length, 3);
  const s = storage();
  s.setItem('cartagena-visitas-v1', '["museonaval"]');
  assert.ok(albumProgress(s).portraits.some((x) => x.name === 'Isaac Peral' && x.unlocked));
});
