import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCinematic } from '../src/cinematic.js';

test('el modo mueve únicamente la cámara y soporta pausa y cierre', () => {
  const car = { x: 8, z: 12 }, camera = { position: { set(x,y,z) { Object.assign(this,{x,y,z}); } }, lookAt(...v) { this.target = v; } };
  const mode = createCinematic({ world: { heightAt: () => 4 }, car, camera });
  assert.equal(mode.active, false); mode.open(); assert.equal(mode.visible,true); mode.start(); assert.equal(mode.active, true);
  mode.update(1); assert.ok(Number.isFinite(camera.position.x)); assert.deepEqual(car, {x:8,z:12});
  mode.close(); assert.equal(mode.active, false);
});

test('ignora pasos inválidos cuando está inactivo', () => {
  const mode = createCinematic({ camera: {}, world: {} });
  mode.update(1); assert.equal(mode.active, false);
});

test('las cinco rutas permiten volver al menú y el seguimiento responde al tráfico', () => {
  const subject={active:true,v:8,x:22,z:42};
  const camera={position:{set(){}},lookAt(x,y,z){ this.aim=[x,y,z]; }};
  let started=0,ended=0;
  const mode=createCinematic({world:{heightAt:()=>0},traffic:{cars:[subject]},camera,
    onStart:()=>started++,onEnd:()=>ended++});
  mode.open();mode.close();
  assert.equal(ended,0);
  for(let i=0;i<5;i++){
    mode.open();mode.start(i);
    for(let frame=0;frame<300;frame++)mode.update(.1);
    assert.ok(camera.aim.every(Number.isFinite));
    if(i===4){
      subject.x+=2;mode.update(.1);
      assert.ok(camera.aim[0]>22 && camera.aim[0]<24);
    }
    mode.close();
  }
  assert.equal(started,5);
  assert.equal(ended,5);
});
