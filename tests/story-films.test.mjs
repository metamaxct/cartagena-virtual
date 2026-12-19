import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {storyFilms} from '../src/story-films.js';
import {beaconId,storiesAt,walkups,documentaries} from '../src/beacons.js';
import {stories} from '../src/story-routes.js';
import {SIGHTS} from '../src/tours.js';
import {FORT_STOPS, EXTRA_GUIDE_STOPS, NARRATIONS} from '../src/guide-text.js';
import {YESTERDAY_STOPS} from '../src/yesterday.js';

test('el archivo aéreo cubre las mismas 53 balizas con encuadres emparejados',()=>{
  const base=[...SIGHTS,...FORT_STOPS,...EXTRA_GUIDE_STOPS].filter(p=>NARRATIONS[p.id]);
  assert.deepEqual(new Set(YESTERDAY_STOPS.map(s=>s.id)),new Set([...base,...walkups].map(p=>p.id)));
  const files=new Set();
  for(const s of YESTERDAY_STOPS){
    const [past,present]=[s.past,s.present].map(p=>new URL(p.source).searchParams);
    for(const key of ['BBOX','CRS','WIDTH','HEIGHT'])assert.equal(past.get(key),present.get(key));
    assert.notEqual(past.get('LAYERS'),present.get('LAYERS'));
    for(const p of [s.past,s.present])files.add(p.file);
  }
  assert.equal(files.size,106);
});

test('las tres rutas temáticas enlazan 30 balizas con 90 parejas y 90 voces',()=>{
  assert.equal(documentaries.length,10);
  const pictures=new Set(),plates=new Set(),voices=new Set();
  storyFilms.forEach((film,i)=>{
    assert.deepEqual(film.stops.map(s=>beaconId(s.id)),stories[i].stops.map(([id])=>id));
    assert.ok(readFileSync('assets/time-tour/music/'+film.music+'.mp3').length);
    for(const s of film.stops){
      assert.ok(storiesAt(s.site).includes(s));
      assert.ok(YESTERDAY_STOPS.some(p=>p.id===s.site));
      assert.equal(s.photos.length,3);
      assert.equal(s.plates.length,3);
      for(const path of s.plates){
        assert.ok(readFileSync('assets/'+path).length>1000);
        plates.add(path);
      }
      for(const p of s.photos){
        assert.ok(p.by && p.lic && p.url && readFileSync('assets/'+p.src).length>1000);
        pictures.add(p.src);
      }
      for(const lang of ['es','en','fr']){
        const cues=s.cues[lang];
        assert.equal(cues.length,4);
        assert.equal(cues[0][0],0);
        for(let j=0;j<3;j++)assert.ok(cues[j][1].length>70 && cues[j+1][0]>cues[j][0]);
        const path='assets/cronicas/'+s.id+'-'+lang+'.mp3';
        assert.ok(Math.abs(readFileSync(path).length/8000-cues[3][0])<.3,path);
        voices.add(path);
      }
    }
  });
  assert.deepEqual([pictures.size,plates.size,voices.size],[90,90,90]);
});
