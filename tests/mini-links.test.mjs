import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogo, conRecorrido} from '../src/diorama/catalogo.js';
import {sites,modelsAt,progress,remember,completed} from '../src/mini-links.js';
import {airArchive} from '../src/air-archive.js';
import {forecast,createClimate} from '../src/atmosphere.js';

test('Toda maqueta tiene una baliza existente y un recorrido',()=>{
  assert.deepEqual(Object.keys(sites).sort(),catalogo.map(m=>m.id).sort());
  for(const {id} of catalogo){
    assert.ok(airArchive.some(a=>a.id===sites[id]),id);
    assert.ok(modelsAt(sites[id]).includes(id));
    assert.ok(conRecorrido.has(id));
  }
});

test('El favorito conserva la visita y las repeticiones no duplican sellos',()=>{
  remember('peral',{star:true});
  remember('peral',{t:30});
  assert.equal(progress('peral').star,true);
  remember('peral',{t:0,done:true});
  remember('peral',{t:6});
  assert.equal(completed(),1);
});

test('Tiempo variable gradual con transición de mar y recuperación del cielo',()=>{
  const climate=createClimate();
  assert.equal(forecast(480),'clear');
  for(let i=0;i<4800;i++){
    const prev={...climate.state};
    const next=climate.update(.1,forecast(i/10));
    for(const k in next)assert.ok(Math.abs(next[k]-prev[k])<.09);
    if(i===2400)assert.ok(next.storm>.95);
    if(i===4000)assert.ok(next.fog>.95);
  }
  assert.ok(climate.state.wet<.01);
});
