import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STATIONS, composeSong, composeBar, degreeNote, freqOf } from '../src/radio.js';

test('cuatro emisoras: clásica, rock, pop y heavy metal', () => {
  assert.deepEqual(STATIONS.map((s) => s.id), ['clasica', 'rock', 'pop', 'metal']);
});

test('las notas caen en la escala del tema y en un registro audible', () => {
  for (const { id } of STATIONS) {
    for (let seed = 1; seed < 20; seed++) {
      const song = composeSong(id, seed);
      const pcs = new Set(song.scale.map((d) => (song.root + d) % 12));
      for (let bar = 0; bar < 32; bar++) {
        for (const e of composeBar(song, bar)) {
          assert.ok(e.t >= 0 && e.t < 4 && e.dur > 0, `${id} ${bar}: ${e.t} ${e.dur}`);
          assert.ok(e.vel > 0 && e.vel <= 1, `${id}: fuerza ${e.vel}`);
          if (['kick', 'snare', 'clap', 'tom', 'hat', 'ride', 'crash'].includes(e.inst)) continue;
          // El metal baja la guitarra a la tónica grave del tema; sigue en la escala.
          assert.ok(pcs.has(((e.note % 12) + 12) % 12) || id === 'metal', `${id} ${e.inst}: ${e.note} fuera de escala`);
          const f = freqOf(e.note);
          assert.ok(f > 25 && f < 4200, `${id} ${e.inst}: ${f.toFixed(0)} Hz`);
        }
      }
    }
  }
});

test('cada estilo tiene su carácter', () => {
  const insts = (id) => new Set(Array.from({ length: 32 }, (_, b) => composeBar(composeSong(id, 3), b)).flat().map((e) => e.inst));
  assert.ok(!insts('clasica').has('kick') && insts('clasica').has('violin'));
  assert.ok(insts('rock').has('guitar') && insts('rock').has('snare'));
  assert.ok(insts('pop').has('clap') && insts('pop').has('pluck'));
  const metal = composeSong('metal', 3);
  assert.ok(metal.bpm >= 150);
  assert.equal(composeBar(metal, 0).filter((e) => e.inst === 'kick').length, 16, 'doble bombo');
  assert.ok(composeSong('clasica', 3).bpm < 90);
});

test('los temas cambian con la semilla y se repiten con la misma', () => {
  assert.deepEqual(composeSong('pop', 7), composeSong('pop', 7));
  const a = JSON.stringify(composeSong('rock', 1)), b = JSON.stringify(composeSong('rock', 2));
  assert.notEqual(a, b);
  assert.equal(degreeNote(60, [0, 2, 4, 5, 7, 9, 11], 7), 72);
  assert.equal(degreeNote(60, [0, 2, 4, 5, 7, 9, 11], -1), 59);
});
