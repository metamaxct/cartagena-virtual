import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createTheatre } from '../src/roman-theatre.js';
import { cues } from '../src/time-cues.js';
import { cues as romanCues } from '../src/roman-cues.js';
import { createRomanStop } from '../src/roman-stops.js';
import { timeStops, trails } from '../src/visits.js';
import { NARRATIONS } from '../src/guide-text.js';
import { createTimeTour } from '../src/time-tour.js';
import { createHash } from 'node:crypto';
import { gallery } from '../src/roman-gallery.js';
import { modernGallery } from '../src/modern-gallery.js';
import { cues as modernCues } from '../src/modern-cues.js';
import { militaryGallery } from '../src/military-gallery.js';
import { cues as militaryCues } from '../src/military-cues.js';
import { maritimeGallery } from '../src/maritime-gallery.js';
import { cues as maritimeCues } from '../src/maritime-cues.js';

test('cada lámina cuenta con una foto distinta, localizada y acreditada',()=>{
  const hashes=new Set(),urls=new Set();
  for(const id of Object.keys(timeStops)){
    const {shots,cuts}=gallery[id]??modernGallery[id]??militaryGallery[id]??maritimeGallery[id];
    assert.equal(shots.length,3);
    for(const lines of Object.values(id==='teatro'?cues:romanCues[id]??modernCues[id]??militaryCues[id]??maritimeCues[id])){
      const [a,b,c,d]=cuts;
      assert.ok(0<a && a<b && b<=c && c<d && d<lines.length-1);
    }
    shots.forEach(({caption,url,year,author,license},i)=>{
      const file=id+(i?'-'+i:'')+'.webp';
      const photo=readFileSync(new URL('../assets/time-tour/photos/'+file,import.meta.url));
      assert.equal(photo.toString('ascii',8,12),'WEBP');
      hashes.add(createHash('sha256').update(photo).digest('hex'));
      assert.ok(author && license && Number.isInteger(year));
      assert.ok(['es','en','fr'].every(lang=>caption[lang]?.trim()));
      urls.add(url);
    });
  }
  assert.equal(hashes.size,66);
  assert.equal(urls.size,66);
});

for(const [trail,shots,tracks] of [[trails[1],modernGallery,modernCues],[trails[2],militaryGallery,militaryCues],[trails[3],maritimeGallery,maritimeCues]]){
test(trail[0]+' tiene láminas diferentes y música propia en cada parada',()=>{
  assert.deepEqual(Object.keys(shots),trail[2]);
  assert.deepEqual(Object.keys(tracks),trail[2]);
  const hashes=new Set();
  for(const id of trail[2]){
    assert.ok(timeStops[id]);
    for(const suffix of ['','-1','-2']){
      const data=readFileSync(new URL('../assets/time-tour/plates/'+id+suffix+'.webp',import.meta.url));
      assert.equal(data.toString('ascii',8,12),'WEBP');
      hashes.add(createHash('sha256').update(data).digest('hex'));
    }
    const music=readFileSync(new URL('../assets/time-tour/music/'+id+'.mp3',import.meta.url));
    assert.ok(Math.abs(music.length/16000-120)<.25);
    hashes.add(createHash('sha256').update(music).digest('hex'));
  }
  assert.equal(hashes.size,4*trail[2].length);
});
}

test('las ocho paradas tienen música distinta y restauran las sombras de la ciudad',()=>{
  const hashes=new Set();
  for(const id of Object.keys(gallery)){
    const data=readFileSync(new URL('../assets/time-tour/music/'+id+'.mp3',import.meta.url));
    assert.ok(Math.abs(data.length/16000-120)<.25);
    const art=readFileSync(new URL('../assets/time-tour/plates/'+id+'.webp',import.meta.url));
    for(const file of ['photos/'+id,'plates/'+id+'-1','plates/'+id+'-2']){
      const image=readFileSync(new URL('../assets/time-tour/'+file+'.webp',import.meta.url));
      assert.equal(image.toString('ascii',8,12),'WEBP');
    }
    assert.equal(art.toString('ascii',8,12),'WEBP');
    hashes.add(createHash('sha256').update(data.subarray(4096)).digest('hex'));
    const view=id==='teatro'?createTheatre():createRomanStop(id);
    const renderer={shadowMap:{enabled:false,autoUpdate:true,needsUpdate:true},domElement:{width:720}};
    const old={...renderer.shadowMap};
    view.scene.onBeforeRender(renderer,view.scene,view.camera);
    view.scene.onAfterRender(renderer);
    assert.deepEqual(renderer.shadowMap,old);
    view.dispose();
  }
  assert.equal(hashes.size,8);
});

test('la música sigue a la voz al pausar, repetir y cerrar, y respeta el silencio',()=>{
  const elements=new Map(),tracks=[];
  const prior=[globalThis.Audio,globalThis.document];
  globalThis.Audio=class{
    constructor(){tracks.push(this);this.paused=true;this.currentTime=0;}
    play(){this.paused=false;return Promise.resolve();}
    pause(){this.paused=true;}
    removeAttribute(){this.src='';}
    load(){}
  };
  globalThis.document={
    createElement(){return {removeAttribute(){}};},
    getElementById(id){if(!elements.has(id))elements.set(id,{append(){},replaceChildren(){},removeAttribute(){}});return elements.get(id);},
    addEventListener(){},removeEventListener(){}
  };
  try{
    const tour=createTimeTour('es','cercana',true,'fortuna');
    assert.ok(tracks.every(t=>t.paused));
    elements.get('time-toggle').onclick();
    assert.ok(tracks.every(t=>!t.paused));
    assert.equal(tracks[0].playbackRate,1.25);
    assert.equal(tracks[0].preservesPitch,true);
    const seek=elements.get('time-seek');
    assert.equal(seek.max,96);
    seek.value=60;seek.oninput();
    assert.deepEqual(tracks.map(t=>t.currentTime),[75,60]);
    elements.get('time-toggle').onclick();
    assert.ok(tracks.every(t=>t.paused));
    elements.get('time-replay').onclick();
    assert.ok(tracks.every(t=>!t.paused&&t.currentTime===0));
    tour.dispose();
    assert.ok(tracks.every(t=>t.paused&&!t.src));
  }finally{[globalThis.Audio,globalThis.document]=prior;}
});

test('los detalles se anticipan, se liberan y vuelven a cargarse al retroceder',()=>{
  const prior=[globalThis.Audio,globalThis.document];
  const imgs=[],elements=new Map(),tracks=[];
  globalThis.Audio=class{
    constructor(){tracks.push(this);}
    pause(){}
    removeAttribute(){this.src='';}
    load(){}
  };
  globalThis.document={
    createElement(){
      const img={removeAttribute(){this.src='';},remove(){this.removed=true;}};
      imgs.push(img);
      return img;
    },
    getElementById(id){
      if(!elements.has(id))elements.set(id,{append(){},replaceChildren(){}});
      return elements.get(id);
    },
    addEventListener(){},removeEventListener(){}
  };
  try{
    const tour=createTimeTour('es','cercana',true,'estacion');
    const seek=elements.get('time-seek');
    const at=t=>{seek.value=t/1.25;seek.oninput();};
    const [a,,,d]=modernGallery.estacion.cuts;
    const lines=modernCues.estacion['es-cercana'];
    assert.ok(tracks.every(track=>track.preload==='none'));
    assert.equal(imgs.length,2);
    imgs.forEach(img=>img.onload());
    at(lines[a][0]-2);
    assert.equal(imgs.length,4);
    const detail=imgs.slice(2);
    for(const img of detail)img.onload();
    assert.ok(detail.every(img=>img.hidden));
    at(lines[a][0]+.1);
    assert.ok(detail.every(img=>!img.hidden));
    at(lines[d][0]+.1);
    assert.ok(detail.every(img=>img.removed&&!img.src&&!img.onload));
    at(lines[a][0]+.1);
    assert.ok(imgs.slice(-2).every(img=>img.src.endsWith('estacion-1.webp')));
    tour.dispose();
    assert.ok(imgs.every(img=>!img.src&&!img.onload));
  }finally{[globalThis.Audio,globalThis.document]=prior;}
});

test('toda la ruta romana tiene viaje y las escenas adicionales liberan sus recursos',()=>{
  assert.ok(trails[0][2].every(id=>Object.hasOwn(timeStops,id)));
  assert.deepEqual(Object.keys(romanCues).sort(),Object.keys(gallery).filter(id=>id!=='teatro').sort());
  for(const id of Object.keys(romanCues)){
    assert.ok(NARRATIONS[id]);
    const view=createRomanStop(id);
    const initial=view.camera.position.clone();
    view.perform(.5);
    assert.ok(view.camera.position.distanceTo(initial)>1);
    view.perform(0);
    assert.ok(view.camera.position.distanceTo(initial)<.001);
    for(const dir of [-1,1]){
      for(let i=0;i<100;i++)view.move(dir,dir,.08);
      assert.ok(view.camera.position.toArray().every(Number.isFinite));
    }
    const meshes=view.scene.children.filter(node=>node.isInstancedMesh);
    assert.ok(meshes.length>0 && meshes.length<=5);
    let disposed=0;
    for(const mesh of meshes)mesh.addEventListener('dispose',()=>disposed++);
    view.dispose();
    assert.equal(disposed,meshes.length);
  }
});

test('el teatro mantiene la cámara dentro del graderío y libera los lotes de geometría',()=>{
  const view=createTheatre();
  for(const direction of [1,-1]){
    for(let i=0;i<200;i++)view.move(direction,direction,.05);
    const {x,y,z}=view.camera.position;
    assert.ok(z>0 && y>1 && Math.hypot(x,z)<=39.01);
  }
  const meshes=view.scene.children.filter(node=>node.isInstancedMesh);
  assert.ok(meshes.length>0 && meshes.length<=5);
  let disposed=0;
  for(const m of meshes)m.geometry.addEventListener('dispose',()=>disposed++);
  view.dispose();
  assert.equal(disposed,meshes.length);
});

for(const [id,tracks] of Object.entries({teatro:cues,...romanCues,...modernCues,...militaryCues,...maritimeCues})){
test(id+' tiene cuatro pistas con subtítulos temporizados',()=>{
  assert.deepEqual(Object.keys(tracks).sort(),['en','es','es-cercana','fr']);
  for(const [key,lines] of Object.entries(tracks)){
    const audio=readFileSync(new URL('../assets/time-tour/'+(id==='teatro'?'':id+'/')+key+'.mp3',import.meta.url));
    assert.equal(audio.toString('ascii',0,3),'ID3');
    assert.equal(lines[0][0],0);
    assert.ok(lines.slice(0,-1).every(([,line])=>line.trim().length));
    assert.ok(lines.slice(1).every(([start],i)=>start>lines[i][0]));
    const [end,text]=lines.at(-1);
    assert.equal(text,'');
    if (key==='es') assert.ok(end>60 && end<160);
    else assert.equal(end,120);
    assert.ok(lines.length>=(gallery[id]?14:13) && Math.abs(audio.length/12000-end)<.25);
  }
});
}
