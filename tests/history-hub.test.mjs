import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { quests, eras, stageVoice } from '../src/history-hub.js';
import { dramas } from '../src/guide-dramas.js';
import { storyFilms } from '../src/story-films.js';
import { destinations, resolveLink } from '../src/portal.js';
import { beaconId } from '../src/beacons.js';
import { airArchive } from '../src/air-archive.js';
import { audioPath, nearEnough, toLatLon } from '../src/gps.js';
import { voiceFile } from '../src/voice-file.js';

test('las 53 balizas en español usan una pista breve propia de Cora', () => {
  const paths = airArchive.map(({id}) => audioPath(id, 'es'));
  assert.equal(new Set(paths).size, 53);
  for (const path of paths) {
    assert.match(path, /^\.\/assets\/guide\/es\//);
    assert.ok(new URL(voiceFile(path.slice('./assets/'.length))).searchParams.has('voz'));
  }
  assert.equal(audioPath('ley04','fr'), './assets/cronicas/ley04-fr.mp3');
  assert.equal(new URL(voiceFile('time-tour/es-cercana.mp3')).search, '');
});
import QR from '../vendor/qr.js';
const links = destinations(airArchive);
test('cada etapa tiene una locución propia en español', () => {
  const files = quests.flatMap((quest, i) => quest.steps.map((_, j) => stageVoice(i, j)));
  assert.equal(new Set(files).size, 18);
  for (const file of files) assert.ok(existsSync(new URL(file)), file);
});
const known = new Set(links.filter((l) => l.action === 'story').map((l) => l.id));
test('8 épocas y 18 etapas reproducibles y visitables', () => {
  assert.equal(eras.length, 8);
  assert.equal(quests.length, 6);
  for (const q of quests) {
    assert.equal(q.steps.length, 3);
    for (const [id, n, question, hint, options, key] of q.steps) {
      assert.ok(known.has(id), id);
      assert.ok(
        airArchive.some((p) => p.id === beaconId(id)),
        id,
      );
      assert.ok(n && question && hint && options[key]);
      assert.equal(new Set(options).size, 3);
    }
  }
  for (const [, id] of eras) assert.ok(known.has(id));
});
test('10 intervenciones originales con imágenes y música locales', () => {
  for (const s of storyFilms[2].stops) {
    assert.ok(dramas[s.id].split(' ').length >= 85, s.id);
    assert.ok(existsSync('assets/' + s.plates[0]));
  }
  assert.ok(existsSync('assets/time-tour/music/' + storyFilms[2].music + '.mp3'));
});
test('enlaces y QR del catálogo completo y alias de YouTube', () => {
  assert.equal(known.size, 81);
  for (const l of links) {
    const query = '?' + l.type + '=' + l.id;
    assert.equal(resolveLink(query, links), l);
    const qr = new QR(-1, 0);
    qr.addData('https://metamaxct.github.io/cartagena-virtual/' + query);
    qr.make();
    assert.ok(qr.modules.length);
  }
  assert.equal(resolveLink('?historia=teatro-romano', links).id, 'teatro');
  assert.equal(resolveLink('?leyenda=dona-sol', links).id, 'donsol');
  assert.equal(resolveLink('?vehiculo=noexiste', links), undefined);
});
test('GPS real solo admite posiciones recientes y precisas; fuentes locales disponibles', () => {
  for (const p of airArchive) {
    for (const l of ['es', 'en', 'fr']) assert.ok(existsSync(audioPath(p.id, l)), p.id + l);
    for (const a of [p.past, p.present]) assert.ok(existsSync('assets/history/' + a.file));
  }
  const p = airArchive[0],
    { lat, lon } = toLatLon(p);
  const coords = { latitude: lat, longitude: lon, accuracy: 8 };
  assert.ok(nearEnough({ coords, timestamp: Date.now() }, p));
  assert.ok(!nearEnough({ coords, timestamp: Date.now() - 40000 }, p));
  assert.ok(!nearEnough({ coords: { ...coords, accuracy: 61 }, timestamp: Date.now() }, p));
});

import {filmFiles} from '../src/film-download.js';
import {films} from '../src/visits.js';
import {documentaries} from '../src/beacons.js';
test('los catorce documentales tienen sus recursos descargables en cada idioma',()=>{
  const files=new Set();
  for(const lang of ['es','en','fr','es-cercana']){
    for(const film of lang==='es-cercana'?films:[...films,...documentaries]){
      for(const path of filmFiles(film,lang))files.add(path);
    }
  }
  for(const path of files)assert.ok(existsSync(new URL(path)),path);
});
