import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { comparisons } from '../src/yesterday.js';
import { airArchive } from '../src/air-archive.js';
import { soundField } from '../src/spatial-audio.js';
import { secrets, secretAt } from '../src/passport-collection.js';
import { planTour, TOUR_MINUTES, TOUR_PROFILES } from '../src/tour-planner.js';
import { qualityGrid } from '../tools/editor-management.js';

test('53 encuadres de la ciudad y pares documentales con los dos archivos presentes',()=>{
  let details=0;
  assert.equal(airArchive.length,53);
  for(const site of airArchive){
    const pairs=comparisons(site);
    assert.equal(pairs[1][2].file,'virtual/'+site.id+'.webp');
    details+=pairs.length-3;
    for(const [,a,b] of pairs)for(const item of [a,b]){
      const file=item.asset??'history/'+item.file;
      assert.ok(existsSync(new URL('../assets/'+file,import.meta.url)),file);
    }
  }
  assert.equal(details,243);
});

test('el audio respeta el horario, el túnel y la orientación del oyente',()=>{
  assert.equal(soundField(-263,-642,0,10,false).nearest.kind,'mercado');
  assert.equal(soundField(-263,-642,0,17,false).nearest,undefined);
  assert.equal(soundField(847,-557,0,10,true).nearest,undefined);
  assert.equal(soundField(261,-16,0,10,false).wind,1);
  assert.equal(soundField(837,-557,0,10,false).nearest.pan,1);
  assert.equal(soundField(837,-557,Math.PI,10,false).nearest.pan,-1);
});

test('los secretos no se desbloquean dos veces',()=>{
  for(const {id,at} of secrets){
    assert.equal(secretAt(...at,new Set()).id,id);
    assert.equal(secretAt(...at,new Set([id])),undefined);
  }
});

test('los 21 planes respetan presupuesto y no repiten paradas',()=>{
  for(const profile of TOUR_PROFILES)for(const minutes of TOUR_MINUTES){
    const sites=[...new Set((profile.sites+' '+(profile.finish??'')).trim().split(' '))];
    const points=sites.map((id,i)=>({id,name:id,x:i*10,z:0}));
    const plan=planTour(points,{x:0,z:0},minutes,profile.id);
    assert.ok(plan?.estimatedMinutes<=minutes,profile.id);
    assert.equal(new Set(plan.stops).size,plan.stops.length);
    if(profile.finish)assert.equal(plan.stops.at(-1).id,profile.finish);
  }
});

test('la cuadrícula del editor separa edificios genéricos y detallados en coordenadas negativas',()=>{
  const [tile]=qualityGrid([{x:-1,z:-3,generic:true},{x:-200,z:-100,generic:false}]);
  assert.deepEqual(tile,{cell:[-200,-200,200],total:2,detailed:1});
});
