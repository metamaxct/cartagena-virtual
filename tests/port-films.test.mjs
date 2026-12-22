import test from 'node:test';
import assert from 'node:assert/strict';
import { additions, storiesAt, beaconId } from '../src/beacons.js';
import { airArchive } from '../src/air-archive.js';
import { filmFiles } from '../src/film-download.js';
import { challenge } from '../src/passport-quiz.js';
import { statSync } from 'node:fs';

test('Sabores, Cantón y sus protagonistas se pueden visitar, escuchar y guardar', () => {
  assert.deepEqual(additions.map(f => f.stops.length), [10, 10, 3]);
  const ids = new Set();
  for (const film of additions) {
    const files = filmFiles(film, 'es');
    for (const lang of ['en', 'fr']) assert.deepEqual(filmFiles(film, lang), files);
    for (const file of files) assert.ok(statSync(new URL(file)).size > 1000);
    for (const stop of film.stops) {
      ids.add(stop.id);
      assert.ok(airArchive.some(p => p.id === beaconId(stop.id)));
      assert.ok(storiesAt(stop.site).includes(stop));
      assert.ok(Number.isFinite(stop.x) && Number.isFinite(stop.z));
      assert.equal(stop.cues.es.length, 4);
      assert.equal(stop.cues.es[0][0], 0);
      assert.ok(stop.cues.es.at(-1)[0] > 20);
      for (let j = 0; j < 3; j++) {
        assert.ok(stop.cues.es[j][0] < stop.cues.es[j + 1][0]);
        assert.ok(stop.photos[j].lic && stop.photos[j].by && stop.photos[j].url);
      }
      assert.equal(challenge(stop.id, 'en').quote, challenge(stop.id, 'es').quote);
    }
  }
  assert.equal(ids.size, 23);
});
test('Los montajes conservan las 25 fotos gastronómicas y las dos caras del duro', () => {
  const [food, canton] = additions;
  const images = food.stops.flatMap(s => s.frames.filter(Boolean));
  assert.equal(new Set(images).size, 25);
  const expanded = food.stops.slice(5);
  assert.ok(expanded.every(s => s.paired && s.photos.length===3 && s.plates.length===3));
  assert.equal(new Set(expanded.flatMap(s=>s.photos.map(p=>p.url))).size,15);
  assert.equal(new Set(expanded.flatMap(s=>s.plates)).size,15);
  const duro = canton.stops.find(s => s.id === 'duro');
  assert.match(duro.photos[0].src, /setiembre.webp$/);
  assert.match(duro.photos[1].src, /cinco-pesetas.webp$/);
  assert.match(canton.stops.at(-1).photos[0].url, /archivo.cartagena.es/);
  for (const [film, duration] of [[food,420.8], [canton,375.4]]) {
    const total = film.stops.reduce((t,s)=>t+s.cues.es.at(-1)[0],0);
    assert.ok(Math.abs(total-duration)<0.01);
  }
});
