import * as THREE from '../vendor/three.module.js';
import { SEA_LIMIT, pointInRing } from './world.js';

export const BOAT_LAUNCH = { x: -67, z: 478, heading: Math.PI / 12 };
const LIMITS = [-1240, 1575, 120, 2210];
// Proa estrecha y popa ancha. Se comprueba también el centro para detectar pantalanes finos.
const HULL = [[0, 1], [-0.86, 0.52], [0.86, 0.52], [-1, 0], [1, 0],
  [-0.88, -1], [0, -1], [0.88, -1], [0, 0]];

export function prepareNavigation(map, costaAmpliada, palos) {
  map.islands = (costaAmpliada?.islands ?? []).map(({p}) => {
    const xs = p.map(v=>v[0]), zs = p.map(v=>v[1]);
    return {p, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]};
  });
  map.navigation = costaAmpliada && { east: palos ? 26480 : 14780, north: palos ? -4900 : 120, edge: palos?.limits.map(l=>l[2]) };
}

export function boatBlocked(world, x, z, heading, [halfWidth, halfLength]) {
  const sin = Math.sin(heading), cos = Math.cos(heading);
  const coast = world.data?.navigation;
  const [west, east, north, south] = coast ? [-13580, coast.east, coast.north, 8800] : LIMITS;
  for (const [side, along] of HULL) {
    const px = x + sin * along * halfLength + cos * side * halfWidth;
    const pz = z + cos * along * halfLength - sin * side * halfWidth;
    if (px < west || px > east || pz < north || pz > south) return 'limite';
    if (coast && px > 14800 &&
        pz < coast.edge[Math.floor((px - 14800) / 300)]) return 'limite';
    if (coast && px <= 14800 && pz < 120) return 'limite';
    if (coast && world.data.islands.some(({p, box}) => px >= box[0] && px <= box[1] && pz >= box[2] && pz <= box[3] && pointInRing(px,pz,p))) return 'costa';
    if (world.heightAt(px, pz) >= SEA_LIMIT || world.buildingAt(px, pz)) return 'costa';
    if (world.harbourPontoonAt?.(px, pz) || world.obstacleAt(px, pz)) return 'muelle';
    if (world.mooredTopAt?.(px, pz) !== undefined) return 'embarcacion';
  }
  return null;
}

export function launchBoat(world, car, berth = BOAT_LAUNCH) {
  const safe = !boatBlocked(world, berth.x, berth.z, berth.heading, car.spec.half);
  Object.assign(car, safe ? berth : BOAT_LAUNCH, {
    air: null, level: undefined, tunnel: null, hit: null, vx: 0, vz: 0, speed: 0, turning: 0, aloft: false,
  });
}

export function stepBoat(world, car, { throttle, steer, handbrake }, dt) {
  const { top, reverse, accel, brake, turn, half } = car.spec;
  // En el aire las hélices no empujan ni gobiernan: sólo queda la inercia.
  const grip = car.aloft ? 0.12 : 1;
  const target = car.aloft ? car.speed * 0.9 : handbrake ? 0 : throttle * (throttle < 0 ? reverse : top);
  const steps = Math.max(1, Math.ceil(dt * top / 0.65));
  const time = dt / steps;
  car.hit = null;
  for (let i = 0; i < steps; i++) {
    const slowing = Math.abs(target) < Math.abs(car.speed) || car.speed * target < 0;
    const rate = car.aloft ? 0.8 : handbrake || (slowing && car.speed * throttle < 0) ? brake : slowing ? 2.4 : accel * (1 - 0.55 * Math.abs(car.speed) / top);
    const change = Math.max(-rate * time, Math.min(rate * time, target - car.speed));
    const speed = car.speed + change;
    const turning = grip * steer * turn * Math.min(1, Math.abs(speed) / 3.8) * Math.sign(speed) / (1 + Math.abs(speed) / 17);
    const heading = car.heading + turning * time;
    const middle = (car.heading + heading) / 2;
    const x = car.x + Math.sin(middle) * speed * time;
    const z = car.z + Math.cos(middle) * speed * time;
    const hit = boatBlocked(world, x, z, heading, half);
    if (hit) {
      Object.assign(car, { hit, speed: 0, turning: 0, vx: 0, vz: 0 });
      return;
    }
    Object.assign(car, { x, z, heading, speed, turning, vx: Math.sin(heading) * speed, vz: Math.cos(heading) * speed });
  }
}

// Casco sobre el oleaje: el agua empuja como un muelle amortiguado, pero nunca tira hacia abajo más que el peso. Por
// eso, si la ola cae más deprisa de lo que cae la lancha, se despega y vuela hasta dar el pantocazo.
const GRAVITY = 9.81, STIFF = 62, DAMP = 9;
// Cae algo más deprisa que en la realidad para que el patrón recupere pronto el timón.
const FALL = 15;

export function createBoatRide(heightAt) {
  const pose = { y: 0, pitch: 0, roll: 0, view: 0, slam: 0, aloft: false, air: 0 };
  let x, z, lastWater, rise = 0, tip = 0;
  return {
    reset() { x = z = undefined; },
    update(car, dt) {
      const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
      const bow = heightAt(car.x + fx * 2.2, car.z + fz * 2.2);
      const stern = heightAt(car.x - fx * 2.2, car.z - fz * 2.2);
      const port = heightAt(car.x + fz, car.z - fx);
      const starboard = heightAt(car.x - fz, car.z + fx);
      const middle = heightAt(car.x, car.z);
      const planing = Math.max(0, Math.min(1, (car.speed - 2) / 14));
      const water = middle * 0.4 + (bow + stern + port + starboard) * 0.15 + 0.09 * planing;
      const slope = (bow - stern) / 4.4;
      const trim = Math.atan(-slope) - 0.075 * planing;
      const bank = THREE.MathUtils.clamp(Math.atan2(port - starboard, 2) - car.turning * car.speed * 0.021, -0.42, 0.42);
      pose.slam = 0;
      if (x === undefined || Math.hypot(car.x - x, car.z - z) > 8) {
        Object.assign(pose, { y: water, pitch: trim, roll: bank, view: water, aloft: false, air: 0 });
        rise = tip = 0;
      } else if (dt > 0) {
        const steps = Math.ceil(dt * 120), h = dt / steps, climb = (water - lastWater) / dt;
        for (let i = 1; i <= steps; i++) {
          const surface = lastWater + ((water - lastWater) * i) / steps;
          const depth = surface - pose.y;
          const flying = depth < -0.14;
          if (flying) {
            // Tope de juego: sin él, a toda máquina contra el temporal volaría como un avión.
            if (!pose.air) rise = Math.min(rise, 4.2);
            pose.air += h;
            rise -= FALL * h;
            // En el aire conserva el giro que llevaba y la proa va cayendo por su peso.
            tip += (0.34 - tip * 0.5) * h;
            pose.pitch = THREE.MathUtils.clamp(pose.pitch + tip * h, -0.5, 0.3);
          } else {
            if (pose.air > 0.16) {
              pose.slam = Math.max(pose.slam, climb - rise);
              car.speed *= 1 - Math.min(0.3, 0.03 * Math.max(0, pose.slam - 1));
            }
            pose.air = 0;
            rise += Math.max(-GRAVITY, STIFF * depth - DAMP * (rise - climb)) * h;
            tip += ((trim - pose.pitch) * 70 - tip * 11) * h;
            pose.pitch += tip * h;
          }
          pose.y += rise * h;
          // El casco no se hunde más allá de la borda.
          if (pose.y < surface - 0.42) { pose.y = surface - 0.42; rise = Math.max(rise, climb); }
        }
        pose.aloft = pose.air > 0.05;
        pose.roll += ((pose.aloft ? pose.roll * 0.9 : bank) - pose.roll) * (1 - Math.exp(-(pose.aloft ? 1 : 7) * dt));
        // Subir la ola cuesta y bajarla empuja.
        if (!pose.aloft && Math.abs(car.speed) > 3) car.speed -= 3.4 * THREE.MathUtils.clamp(slope, -0.5, 0.5) * dt;
        // La cámara sube y baja más despacio que el casco: así se ve el salto.
        pose.view += (pose.y - pose.view) * (1 - Math.exp(-2.6 * dt));
        pose.view = THREE.MathUtils.clamp(pose.view, pose.y - 2.4, pose.y + 1.6);
      }
      car.aloft = pose.aloft;
      lastWater = water;
      x = car.x;
      z = car.z;
      return pose;
    },
  };
}
