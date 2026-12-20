import { MathUtils } from '../vendor/three.module.js';
import { inside } from './drone.js';

const { clamp } = MathUtils;
const RIDE = {
  asphalt: [0.008, 1.7],
  stone: [0.027, 3.4],
  setts: [0.043, 6],
  gravel: [0.046, 2.8],
};

function surfaceAt(world, streets, car) {
  if (car.tunnel) return 'asphalt';
  const { x, z } = car;
  const hit = streets.at(x, z);
  if (hit?.run.historic) return hit.run.finish === 'setts' ? 'setts' : 'stone';
  const near = world.nearestRoad(x, z, 0);
  if (near && near.d <= near.road.w / 2 && near.road.k !== 'track') return 'asphalt';
  return car.spec.bike && world.onBikeway(x, z) ? 'asphalt' : 'gravel';
}

export function createRideMotion(world, streets, ground) {
  let distance = 0, speed = 0, nextSample = 0, braking = 0;
  let x, z, spec, tunnel;
  const pose = { y: 0, pitch: 0, roll: 0, lean: 0, heave: 0, squat: 0, sway: 0, surface: 'asphalt', braking: false };
  return {
    reset() { spec = null; },
    update(car, drive, dt) {
      const { half, lean } = car.spec;
      const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
      const axle = half[1] * 0.67, track = half[0] * 0.88;
      const front = ground(car.x + fx * axle, car.z + fz * axle);
      const rear = ground(car.x - fx * axle, car.z - fz * axle);
      const left = ground(car.x + fz * track, car.z - fx * track);
      const right = ground(car.x - fz * track, car.z + fx * track);
      const jump = spec !== car.spec || Math.hypot(car.x - x, car.z - z) > 8;
      nextSample -= dt;
      if (jump || tunnel !== car.tunnel || nextSample <= 0) {
        pose.surface = surfaceAt(world, streets, car);
        nextSample = 0.12;
      }
      if (jump) {
        speed = car.speed;
        distance = braking = 0;
      }
      const acceleration = clamp((car.speed - speed) / Math.max(dt, 0.001), -24, 24);
      const brakingNow = drive.handbrake || (speed * drive.throttle < 0 && Math.abs(speed) > 0.5)
        || (Math.abs(speed) > 1.4 && acceleration * Math.sign(speed) < -3.2);
      braking = brakingNow ? 0.16 : Math.max(0, braking - dt);
      pose.braking = braking > 0;
      speed = car.speed;
      distance += Math.abs(speed) * dt;
      const [roughness, frequency] = RIDE[pose.surface];
      const bump = Math.sin(distance * frequency) * roughness * Math.min(1, Math.abs(speed) / 5);
      const corner = speed * car.turning;
      const bank = lean ? -clamp(Math.atan(corner / 9.81) * (lean / 0.065), -0.61, 0.61) : clamp(corner * 0.005, -0.075, 0.075);
      const grade = -Math.atan2(front - rear, 2 * axle);
      const camber = clamp(Math.atan2(left - right, 2 * track), -0.32, 0.32);
      const pitch = grade - acceleration * 0.003 + bump * 0.35;
      const roll = camber + bank;
      const response = jump ? 1 : 1 - Math.exp(-10 * dt);
      const base = (front + rear) / 2;
      pose.y = clamp(pose.y + (base + bump - pose.y) * response, base - 0.09, base + 0.14);
      pose.pitch += (pitch - pose.pitch) * response;
      pose.roll += (roll - pose.roll) * response;
      pose.lean += (bank - pose.lean) * response;
      pose.heave = pose.y - base;
      pose.squat = clamp(pose.pitch - grade, -0.085, 0.085);
      pose.sway = lean ? 0 : clamp(pose.roll - camber, -0.085, 0.085);
      x = car.x;
      z = car.z;
      spec = car.spec;
      tunnel = car.tunnel;
      return pose;
    },
  };
}

// Planos en movimiento, con un encuadre trasero si las calles cierran el plano lateral.
const SHOTS = [[11, 6, 4], [7, -7, 3], [16, -3, 10]];

export function createRideCamera(world) {
  let shot = -1, elapsed = 0;
  function clear(car, y, eye) {
    for (let i = 1; i <= 8; i++) {
      const t = i / 8;
      if (inside(world, MathUtils.lerp(car.x, eye.x, t), MathUtils.lerp(y + 1.3, eye.y, t),
        MathUtils.lerp(car.z, eye.z, t))) return false;
    }
    return true;
  }
  return {
    reset() { shot = -1; elapsed = 0; },
    update(car, y, dt, eye) {
      if (car.tunnel || car.speed < 2.2) {
        this.reset();
        return false;
      }
      elapsed += dt;
      if (elapsed >= 7 || shot < 0) {
        elapsed = 0;
        shot = (shot + 1) % SHOTS.length;
      }
      const [back, side, up] = SHOTS[shot];
      const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
      eye.set(car.x - fx * back + fz * side, y + up, car.z - fz * back - fx * side);
      return clear(car, y, eye);
    },
    clear,
  };
}
