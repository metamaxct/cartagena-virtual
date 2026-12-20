import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FORT_STOPS, EXTRA_GUIDE_STOPS, GUIDE_APPROACHES, NARRATIONS } from '../src/guide-text.js';
import { SIGHTS } from '../src/tours.js';
import { cercanaText } from '../src/guide-cercana.js';

test('la voz A tiene su propio guion y audio en las 35 paradas', () => {
  for (const [id, {es}] of Object.entries(NARRATIONS)) {
    const text = cercanaText(id, es);
    assert.notEqual(text, es, id);
    assert.ok(text.split(/\s+/).length >= 40, id);
    const bytes = readFileSync(new URL(`../assets/guide/es-cercana/${id}.mp3`,import.meta.url));
    assert.equal(bytes.toString('ascii',0,3),'ID3',id);
    // 96 kb/s, sin rebasar la duración de la parada automática.
    assert.ok(bytes.length >= 240000 && bytes.length < 324000,id);
  }
});
import { createWorld } from '../src/world.js';
import { solidAncient } from '../src/ancient.js';
import { solidForts } from '../src/forts.js';
import { solidSites } from '../src/sites.js';

test('cada parada tiene un relato de duración parecida en español, inglés y francés', () => {
  const ids = [...SIGHTS, ...FORT_STOPS, ...EXTRA_GUIDE_STOPS].map(stop => stop.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(Object.keys(NARRATIONS).sort(), ids.sort());
  for (const [id, translations] of Object.entries(NARRATIONS)) {
    assert.deepEqual(Object.keys(translations).sort(), ['en', 'es', 'fr'], id);
    for (const [language, narration] of Object.entries(translations)) {
      const words = narration.split(/\s+/).length;
      assert.ok(words >= 49 && words <= 61, `${id} ${language}: ${words} palabras`);
      // MP3 a 64 kb/s constantes, Cora conserva su duración natural.
      const file = new URL(`../assets/guide/${language}/${id}.mp3`,import.meta.url);
      const bytes = readFileSync(file);
      assert.equal(bytes.toString('ascii',0,3),'ID3',file.pathname);
      assert.ok(bytes.length >= (language==='es'?136000:160000) && bytes.length < 242000,file.pathname);
    }
  }
});

test('las balizas de fortalezas y restos quedan en el terreno transitable', () => {
  const map = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));
  const world = createWorld(map);
  solidAncient(world);
  solidForts(world);
  solidSites(world);
  for (const stop of [...FORT_STOPS, ...EXTRA_GUIDE_STOPS, GUIDE_APPROACHES.castillo]) {
    assert.ok(world.heightAt(stop.x, stop.z) > 0, stop.name);
    assert.equal(world.blockedAt(stop.x, stop.z, true), null, stop.name);
  }
});
