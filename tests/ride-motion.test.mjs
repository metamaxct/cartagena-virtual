import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SpotLight, Vector3 } from '../vendor/three.module.js';
import { createBoatRide } from '../src/boat.js';
import { createRideCamera, createRideMotion } from '../src/ride-motion.js';
import { rollingSound } from '../src/sound.js';
import { animateRide, lightVehicle, vehicleModel, VEHICLES } from '../src/vehicles.js';

test('la moto se inclina al girar y la luz de freno se distingue de día', () => {
  const world = { nearestRoad: () => ({ d: 0, road: { w: 6, k: 'residential' } }) };
  const motion = createRideMotion(world, { at: () => undefined }, () => 0.22);
  const bike = vehicleModel('moto');
  const car = { spec: VEHICLES.moto, x: 0, z: 0, heading: 0, speed: 10, turning: 1 };
  let pose = motion.update(car, { throttle: 1 }, 0.04);
  animateRide(bike, pose);
  assert.ok(pose.roll < -0.3);
  assert.ok(bike.userData.rider.rotation.z < 0);

  car.speed = 9.5;
  pose = motion.update(car, { throttle: -1 }, 0.04);
  assert.equal(pose.braking, true);
  const beam = new SpotLight();
  lightVehicle(bike, beam, 0, pose.braking, 1, true);
  assert.ok(bike.userData.lamps.find(lamp => lamp.userData.lens === 'rear').material.emissiveIntensity > 1);
  assert.ok(bike.userData.indicators[1].every(lamp => lamp.visible));
  assert.ok(bike.userData.indicators[0].every(lamp => !lamp.visible));
});

test('el adoquín y la gravilla tienen timbres distintos, ambos en silencio al detenerse', () => {
  const setts = rollingSound('setts', 8);
  const gravel = rollingSound('gravel', 8);
  assert.ok(setts.level > 0 && gravel.level > 0);
  assert.ok(setts.band < gravel.band);
  assert.equal(rollingSound('setts', 0).level, 0);
  assert.equal(rollingSound('asphalt', 8).level, 0);
});

test('la cámara alterna el encuadre y cede ante terreno alto o un túnel', () => {
  let obstructed = false;
  const world = { buildingAt: () => undefined, heightAt: () => obstructed ? 18 : 0 };
  const rig = createRideCamera(world);
  const vessel = { x: 0, z: 0, heading: 0, speed: 8 };
  const eye = new Vector3();
  assert.equal(rig.update(vessel, 0.22, 0.04, eye), true);
  assert.ok(eye.x > 0);
  assert.equal(rig.update(vessel, 0.22, 7, eye), true);
  assert.ok(eye.x < 0);
  obstructed = true;
  assert.equal(rig.update(vessel, 0.22, 0.04, eye), false);
  obstructed = false;
  vessel.tunnel = {};
  assert.equal(rig.update(vessel, 0.22, 0.04, eye), false);
});

test('la lancha sigue la pendiente del agua y levanta la proa al planear', () => {
  const ride = createBoatRide((x, z) => 0.15 + 0.04 * x + 0.02 * z);
  const car = { x: 0, z: 0, heading: 0, speed: 0, turning: 0 };
  const idle = { ...ride.update(car, 0.04) };
  assert.ok(idle.pitch < 0 && idle.roll > 0);
  car.speed = 14;
  const fast = ride.update(car, 0.3);
  assert.ok(fast.y > idle.y && fast.pitch < idle.pitch);
});
