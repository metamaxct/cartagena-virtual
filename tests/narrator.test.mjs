import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createNarrator } from '../src/narrator.js';
import { voiceFile } from '../src/voice-file.js';
import { STREET_VIEWS, YESTERDAY_STOPS } from '../src/yesterday.js';
import { storyFilms } from '../src/story-films.js';

test('las 56 vistas y las diez guías tienen pistas propias en español', () => {
  const paths = [
    ...YESTERDAY_STOPS.map(s => 'ayer/aerea-' + s.id),
    ...STREET_VIEWS.map(s => 'ayer/calle-' + s.id),
    ...storyFilms[2].stops.map(s => 'personajes/' + s.id),
  ];
  assert.equal(new Set(paths).size, 66);
  for (const path of paths) {
    const mp3 = readFileSync(new URL(voiceFile(path + '-es.mp3')));
    assert.equal(mp3.toString('ascii', 0, 3), 'ID3', path);
    assert.ok(mp3.length > 16000, path);
  }
});

test('una descarga tardía no interrumpe el siguiente relato ni activa la síntesis', async () => {
  const tracks = [];
  const view = {
    Audio: class {
      constructor() { tracks.push(this); }
      play() { return new Promise((_, reject) => { this.fail = reject; }); }
      pause() { this.paused = true; }
    },
    SpeechSynthesisUtterance: class {},
    speechSynthesis: { speak() { view.spoken = true; } },
  };
  const narrator = createNarrator(view);
  const a = { textContent: 'Escuchar relato' }, b = { textContent: 'Escuchar narración' };
  narrator.toggle(a, 'uno', 'Primero');
  narrator.toggle(b, 'dos', 'Segundo');
  tracks[0].fail();
  await Promise.resolve();
  tracks[0].onended();
  assert.ok(tracks[0].paused && narrator.playing && !view.spoken);
  assert.equal(a.textContent, 'Escuchar relato');
  narrator.stop();
  assert.ok(tracks[1].paused && !narrator.playing);
  assert.equal(b.textContent, 'Escuchar narración');
});
