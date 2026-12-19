import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script=readFileSync(new URL('../sw.js',import.meta.url),'utf8');

test('arranque sin caché ante un 503 temporal de un módulo',async()=>{
  for(const [codes,expected] of [[[503,200],200],[[503,503],503],[[404],404],[[200],200]]){
    const scope='https://example.org/cartagena-virtual/';
    const request=new Request(scope+'src/plaza-buildings.js');
    const events={},writes=[];
    let response,attempts=0;
    runInNewContext(script,{
      URL, self:{registration:{scope},addEventListener:(name,fn)=>{events[name]=fn;}},
      caches:{open:async()=>({match:async()=>null,put:async(req,res)=>writes.push(res.status)})},
      setTimeout:fn=>fn(),
      fetch:async(req,options)=>{
        assert.equal(req,request);
        if(attempts)assert.equal(options.cache,'reload');
        const status=codes[attempts++];
        return {status,ok:status===200,type:'basic',clone(){return this;}};
      },
    });
    events.fetch({request,respondWith:p=>{response=p;}});
    assert.equal((await response).status,expected);
    assert.equal(attempts,codes.length);
    assert.deepEqual(writes,expected===200?[200]:[]);
  }
});
