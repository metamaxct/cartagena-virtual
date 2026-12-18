import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {createClimate} from '../src/atmosphere.js';
import {visitingHours} from '../src/city-life.js';
import {createRomanDistrict,romanGround} from '../src/roman-district.js';

test('Tras la lluvia, el pavimento se seca más despacio que el cielo',()=>{
  const {update,state}=createClimate();
  update(.5,'rain');
  assert.ok(state.wet>0&&state.wet<.5);
  update(15,'rain');
  update(9,'clear');
  assert.ok(state.cloud<.05&&state.rain<.01&&state.wet>.4);
  update(110,'clear');
  assert.equal(state.wet,0);
  update(24,'fog');
  assert.equal(state.fog,1);
  assert.equal(state.rain,0);
});

test('El horario de terraza distingue la madrugada del fin de semana',()=>{
  assert.equal(visitingHours(.5,0).late,true);
  assert.equal(visitingHours(.5,3).late,false);
  assert.equal(visitingHours(13,2).serving,true);
});

test('Carthago Nova se puede cruzar a pie sin atravesar fachadas ni gradas',()=>{
  const d=createRomanDistrict();
  try{
    d.scene.updateMatrixWorld(true);
    const fixed=d.scene.children.filter(m=>m.isInstancedMesh&&m.count>200);
    assert.ok(fixed.length>=3);
    const route=[[0,14.4],[0,2.4],[49,2.4],[49,-38.5],[49,-55]];
    for(let i=1;i<route.length;i++){
      const [x,z]=route[i-1],[a,b]=route[i];
      const length=Math.hypot(a-x,b-z);
      const dir=new T.Vector3(a-x,0,b-z).normalize();
      for(let t=0;t<=length;t+=.1)assert.ok(romanGround(x+t*dir.x,z+t*dir.z));
      for(const h of [.65,1.67]){
        const ray=new T.Raycaster(new T.Vector3(x,h,z),dir,0,length);
        assert.equal(ray.intersectObjects(fixed).length,0,'tramo '+i+' a '+h+' m');
      }
    }
    for(let i=0;i<5;i++){
      d.jump(i);
      const {x,z}=d.camera.position;
      assert.ok(romanGround(x,z));
      d.move(1,0,.1);
      assert.ok(Math.hypot(d.camera.position.x-x,d.camera.position.z-z)>.3);
    }
    assert.equal(romanGround(40,-8),false);
  }finally{d.dispose();}
});
