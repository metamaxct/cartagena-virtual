import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { createBoatRide } from '../src/boat.js';
import { createBoatWake } from '../src/estela.js';
import { createDetailCull } from '../src/visual.js';
import { swellHeight } from '../src/sea.js';
import { VEHICLES, vehicleModel } from '../src/vehicles.js';

// Navega recto en mar abierto a velocidad constante, contra las olas largas.
function voyage({ wind, storm, fps = 60, seconds = 30 }) {
  let t = 0;
  const heading = Math.PI + 0.34, top = VEHICLES.lancha.top;
  const ride = createBoatRide((x, z) => swellHeight(x, z, t, 1, wind, storm));
  const car = { x: 100, z: 6500, heading, speed: top, turning: 0 };
  const out = { air: 0, jumps: 0, slam: 0, under: 0, slowest: top };
  let was = false;
  for (let i = 0; i < seconds * fps; i++) {
    t += 1 / fps;
    car.speed += Math.min(6 / fps, top - car.speed);
    car.x += Math.sin(heading) * car.speed / fps;
    car.z += Math.cos(heading) * car.speed / fps;
    const pose = ride.update(car, 1 / fps);
    assert.ok([pose.y, pose.pitch, pose.roll, pose.view, car.speed].every(Number.isFinite));
    if (pose.aloft) out.air += 1 / fps;
    if (pose.aloft && !was) out.jumps++;
    was = pose.aloft;
    out.slam = Math.max(out.slam, pose.slam);
    out.under = Math.min(out.under, pose.y - swellHeight(car.x, car.z, t, 1, wind, storm));
    out.slowest = Math.min(out.slowest, car.speed);
  }
  return out;
}

test('la lancha no despega con buen tiempo y salta sobre las olas del temporal', () => {
  const calm = voyage({ wind: 1, storm: 0 }), gale = voyage({ wind: 2.2, storm: 3.2 });
  assert.ok(calm.air < 0.3, 'como mucho, un roce');
  assert.ok(gale.jumps >= 5 && gale.air > 4 && gale.air < 18, JSON.stringify(gale));
  assert.ok(gale.slam > 4, 'cae con golpe');
  assert.ok(gale.slowest < VEHICLES.lancha.top - 2, 'el golpe frena');
  assert.ok(gale.under > -1, 'el casco no se hunde');
});

test('con lluvia salta menos que con temporal', () => {
  const rain = voyage({ wind: 1.75, storm: 0 }), gale = voyage({ wind: 2.2, storm: 3.2 });
  assert.ok(rain.jumps > 3 && rain.air < gale.air / 2, JSON.stringify(rain));
});

test('los saltos no dependen de los fotogramas por segundo', () => {
  const slow = voyage({ wind: 2.2, storm: 3.2, fps: 25 }), quick = voyage({ wind: 2.2, storm: 3.2, fps: 60 });
  assert.ok(Math.abs(slow.air - quick.air) < 2, `${slow.air} y ${quick.air}`);
});

test('la lancha lleva tres fueraborda que giran con el timón', () => {
  const boat = vehicleModel('lancha');
  const engines = boat.children.filter((o) => o.name === 'Motor fueraborda');
  assert.equal(engines.length, 3);
  boat.animate(0.2, 10, 1);
  assert.ok(engines.every((o) => o.rotation.y < -0.05));
});

test('la estela sigue el agua, salpica al caer y se borra', () => {
  const height = (x, z) => 0.3 * Math.sin(x * 0.2 + z * 0.1);
  const wake = createBoatWake(height), [trail, drops] = wake.mesh.children;
  const car = { x: 0, z: 0, heading: 0, speed: 25, turning: 0, aloft: false };
  const go = (n, ride) => { for (let i = 0; i < n; i++) { car.z += car.speed / 60; wake.update(car, 1 / 60, ride); } };
  go(120);
  assert.ok(trail.visible && drops.visible && wake.length > 10);
  const p = trail.geometry.attributes.position;
  for (let i = 0; i < trail.geometry.drawRange.count / 6; i++) {
    const above = p.getY(i) - height(p.getX(i), p.getZ(i));
    assert.ok(above > 0.04 && above < 0.3, `a ${above} del agua`);
  }
  car.x += 900;
  wake.update(car, 1 / 60);
  assert.ok(wake.length <= 1, 'un traslado no deja estela');
  go(60);
  car.aloft = true;
  go(70);
  assert.equal(wake.drops, 0, 'en el aire no salpica');
  car.aloft = false;
  wake.update(car, 1 / 60, { slam: 7 });
  assert.ok(wake.drops > 60, 'cortina al caer');
  wake.reset();
  assert.ok(!trail.visible && !drops.visible && wake.length === 0);
});

test('el recorte de detalle no oculta lo que se coloca en el sombreador', () => {
  const geometry = new THREE.PlaneGeometry(2, 2), fixed = new THREE.Mesh(geometry), loose = new THREE.Mesh(geometry);
  loose.frustumCulled = false;
  createDetailCull([fixed, loose])(new THREE.Vector3(5000, 0, 0));
  assert.equal(fixed.layers.mask, 0);
  assert.equal(loose.layers.mask, 1);
});
