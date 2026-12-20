import {readFileSync} from 'node:fs';
import {extendMap} from '../src/map-extension.js';
import {prepareNavigation,boatBlocked} from '../src/boat.js';
import {createWorld} from '../src/world.js';
import {createSea} from '../src/sea.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {chronicles} from '../src/chronicles-data.js';

test('Siete crónicas con fotos, música y pistas completas en tres idiomas',()=>{
  assert.equal(chronicles.length,7);
  for(const film of chronicles){
    assert.equal(film.stops.length,3);
    assert.ok(readFileSync('assets/time-tour/music/'+film.music+'.mp3').length);
    for(const stop of film.stops){
      assert.equal(new Set(stop.photos.map(p=>p.src)).size,3);
      for(let j=1;j<=3;j++) assert.ok(readFileSync('assets/cronicas/laminas/'+stop.id+'-'+j+'.webp').length);
      assert.ok(stop.cues.es.at(-1)[0]>60);
      for(const p of stop.photos) assert.ok(p.by && p.url && p.lic && readFileSync('assets/'+p.src).length);
      for(const lang of ['es','en','fr']){
        const cues=stop.cues[lang];
        assert.equal(cues.length,4);
        assert.equal(cues[0][0],0);
        for(let i=1;i<4;i++)assert.ok(cues[i][0]>cues[i-1][0]);
        const bytes=readFileSync('assets/cronicas/'+stop.id+'-'+lang+'.mp3').length;
        assert.ok(bytes>30000);
        if(lang==='es' && ['punica','pasion','castillos','baterias'].includes(film.key)){
          assert.ok(Math.abs(bytes/8000-cues[3][0])<.3,stop.id);
          for(let j=0;j<3;j++){
            const breaks=stop.captionBreaks.es[j];
            assert.equal(breaks.length+1,Math.ceil(cues[j][1].split(' ').length/11));
            const times=[cues[j][0],...breaks,cues[j+1][0]];
            assert.ok(times.slice(1).every((t,k)=>t>times[k]), stop.id);
          }
        }
      }
    }
  }
});

test('Lancha desde la salida de la bahía hasta Tiñoso y Palos',()=>{
  const read=k=>JSON.parse(readFileSync('data/'+k+'.json'));
  const data=read('cartagena'), coast=read('costa-ampliada'), palos=read('palos');
  for(const ext of [read('avance-costa'),read('escombreras'),read('algameca'),coast,read('barrios'),read('rutas'),palos]) extendMap(data,ext);
  prepareNavigation(data,coast,palos);
  const world=createWorld(data);
  assert.ok(data.far.h instanceof Float32Array);
  assert.equal(boatBlocked(world,26900,0,0,[1.2,3]),'limite');
  const course=[[100,2110],[100,8100],[-12250,8100],[-12250,7520],[-12250,8100],[100,8100],[15000,6000],[26350,1400],[26350,-3870]];
  for(let i=1;i<course.length;i++){
    const [x,z]=course[i-1], [u,v]=course[i];
    const steps=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let j=0;j<=steps;j++){
      const a=x+(u-x)*j/steps, b=z+(v-z)*j/steps;
      const hit=boatBlocked(world,a,b,Math.atan2(u-x,v-z),[1.2,3]);
      assert.equal(hit,null, `paso en ${a},${b}`);
    }
  }
});

test('El clima cambia el oleaje y la calidad baja conserva la física de flotación',()=>{
  const terrain={nx:3,nz:3,x0:0,z0:0,step:10,h:Array(9).fill(-40)};
  const sea=createSea({data:{terrain}},{day:1});
  const uniforms=sea.mesh.material.uniforms;
  sea.setWeather('rain');
  sea.update(5);
  assert.ok(uniforms.wind.value>1.5);
  const y=sea.heightAt(800,3200), full=sea.mesh.geometry.index.count;
  sea.setQuality(0);
  assert.ok(sea.mesh.geometry.index.count<full);
  assert.equal(sea.heightAt(800,3200),y);
  sea.setWeather('fog');
  sea.update(5);
  assert.ok(uniforms.wind.value<.7);
});

import { SIGHTS } from '../src/tours.js';
import { FORT_STOPS, EXTRA_GUIDE_STOPS, NARRATIONS } from '../src/guide-text.js';
import { walkups, beaconId, storiesAt } from '../src/beacons.js';
import { specials } from '../src/beacon-stories.js';
import { timeStops, createAlbum } from '../src/visits.js';

test('La visita libre cubre las 35 balizas iniciales y los 21 relatos sin duplicar lugares',()=>{
  const base=[...SIGHTS,...FORT_STOPS,...EXTRA_GUIDE_STOPS].filter(p=>NARRATIONS[p.id]);
  const ids=new Set([...base,...walkups].map(p=>p.id));
  const chapters=[...specials,...chronicles].flatMap(f=>f.stops);
  assert.equal(base.length,35);
  assert.equal(ids.size,53);
  assert.equal(chapters.length,29);
  for(const id of ids) {
    assert.ok(timeStops[id] || walkups.some(s=>s.id===id) || chapters.some(s=>beaconId(s.id)===id),id);
  }
  for(const s of chapters) assert.ok(ids.has(beaconId(s.id)),s.id);
  for(const id of ['teatro','palacio','molinete','anfiteatro']){
    assert.ok(timeStops[id]);
    assert.equal(storiesAt(id).length,id==='palacio'?1:2);
  }
  const album=createAlbum(ids,{getItem:()=>'["punica1","castillos3","roldan","baterias2"]'});
  assert.equal(album.size,3);
  assert.ok(album.has('punica') && album.has('sanjulian'));
});

test('Ocho nuevos viajes con láminas, fotos acreditadas y narración en tres idiomas',()=>{
  assert.equal(specials.length,8);
  for(const {music,stops:[s]} of specials){
    assert.ok(readFileSync('assets/time-tour/music/'+music+'.mp3').length);
    assert.equal(new Set(s.photos.map(p=>p.src)).size,3);
    for(const [i,p] of s.photos.entries()){
      assert.ok(p.url && p.lic && p.by && readFileSync('assets/'+p.src).length);
      assert.ok(readFileSync('assets/cronicas/laminas/'+s.id+'-'+(i+1)+'.webp').length);
    }
    for(const lang of ['es','en','fr']){
      const lines=s.cues[lang];
      assert.equal(lines.length,4);
      assert.ok(lines.at(-1)[0]>40);
      assert.ok(readFileSync('assets/cronicas/'+s.id+'-'+lang+'.mp3').length>30000);
    }
  }
});
