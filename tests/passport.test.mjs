import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPassport} from '../src/passport.js';
import {challenge} from '../src/passport-quiz.js';
import {stories} from '../src/beacons.js';
import {specials} from '../src/beacon-stories.js';
import {timeStops} from '../src/visits.js';

const titles={...timeStops,...Object.fromEntries([...stories,...specials.flatMap(f=>f.stops)].map(s=>[s.id,s.name]))};
test('Las 60 historias tienen preguntas en tres lenguas con una sola respuesta válida',()=>{
  assert.equal(Object.keys(titles).length,60);
  for(const id of Object.keys(titles))for(const lang of ['es','fr','en']){
    const {quote,choices}=challenge(id,lang);
    assert.ok(quote.length>8,id+' '+lang);
    assert.equal(new Set(choices).size,3);
    assert.ok(choices.includes(id)&&choices.every(k=>Object.hasOwn(titles,k)));
  }
});
test('El pasaporte conserva dos relatos de la misma baliza, la parada y los retos',()=>{
  const data=new Map();
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const book=createPassport(storage,titles);
  book.finish('teatro');book.finish('teatro');book.finish('cine1');book.finish('inexistente');
  book.answer('cine1');book.answer('palacio');
  book.remember(['cine1','cine2','cine3'],1);
  for(let i=0;i<15;i++)book.photo({src:'data:image/jpeg;base64,'+i,ids:['estacion']});
  const restored=createPassport(storage,titles);
  assert.deepEqual([...restored.seen],['teatro','cine1']);
  assert.deepEqual([...restored.solved],['cine1']);
  assert.deepEqual(restored.resume,{ids:['cine1','cine2','cine3'],i:1});
  assert.equal(restored.gallery().length,12);
  restored.remove(0);
  assert.equal(restored.gallery()[0].src,'data:image/jpeg;base64,13');
  assert.ok(restored.shots.has('estacion'));
  restored.remember(null);
  assert.equal(createPassport(storage,titles).resume,null);
});
test('Pasaporte de sesión con almacenamiento bloqueado o corrupto',()=>{
  for(const storage of [null,{getItem:()=>'{',setItem(){throw Error();}}]){
    const book=createPassport(storage,titles);
    book.finish('palacio');
    book.photo({src:'data:image/jpeg;base64,data',ids:[]});
    assert.ok(book.seen.has('palacio')&&book.temporary);
    assert.equal(book.gallery().length,1);
  }
});
