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
    air: null, level: undefined, tunnel: null, hit: null, vx: 0, vz: 0, speed: 0, turning: 0,
  });
}

export function stepBoat(world, car, { throttle, steer, handbrake }, dt) {
  const { top, reverse, accel, brake, turn, half } = car.spec;
  const target = handbrake ? 0 : throttle * (throttle < 0 ? reverse : top);
  const steps = Math.max(1, Math.ceil(dt * top / 0.65));
  const time = dt / steps;
  car.hit = null;
  for (let i = 0; i < steps; i++) {
    const slowing = Math.abs(target) < Math.abs(car.speed) || car.speed * target < 0;
    const rate = handbrake || (slowing && throttle) ? brake : slowing ? 1.65 : accel;
    const change = Math.max(-rate * time, Math.min(rate * time, target - car.speed));
    const speed = car.speed + change;
    const turning = steer * turn * Math.min(1, Math.abs(speed) / 3.8) * Math.sign(speed) / (1 + Math.abs(speed) / 26);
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

export function createBoatRide(heightAt) {
  const pose = { y: 0, pitch: 0, roll: 0 };
  let x, z;
  return {
    reset() { x = z = undefined; },
    update(car, dt) {
      const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
      const bow = heightAt(car.x + fx * 2.2, car.z + fz * 2.2);
      const stern = heightAt(car.x - fx * 2.2, car.z - fz * 2.2);
      const port = heightAt(car.x + fz, car.z - fx);
      const starboard = heightAt(car.x - fz, car.z + fx);
      const middle = heightAt(car.x, car.z);
      const planing = Math.max(0, Math.min(1, (car.speed - 2) / 11));
      const y = middle * 0.4 + (bow + stern + port + starboard) * 0.15 + 0.16 * planing;
      const pitch = THREE.MathUtils.clamp(Math.atan2(stern - bow, 4.4) - 0.082 * planing, -0.36, 0.36);
      const roll = THREE.MathUtils.clamp(Math.atan2(port - starboard, 2) - car.turning * car.speed * 0.023, -0.38, 0.38);
      const reset = x === undefined || Math.hypot(car.x - x, car.z - z) > 8;
      const mix = reset ? 1 : 1 - Math.exp(-7 * dt);
      pose.y = THREE.MathUtils.clamp(THREE.MathUtils.lerp(pose.y, y, mix), middle - 0.24, middle + 0.35);
      pose.pitch += (pitch - pose.pitch) * mix;
      pose.roll += (roll - pose.roll) * mix;
      x = car.x;
      z = car.z;
      return pose;
    },
  };
}

export function createBoatWake(waterHeight) {
  const capacity = 40;
  const verticesPerStep = 12;
  const position = new THREE.BufferAttribute(new Float32Array(capacity * verticesPerStep * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const color = new THREE.BufferAttribute(new Float32Array(capacity * verticesPerStep * 4), 4).setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', color);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }));
  mesh.name = 'Estela de la lancha';
  mesh.renderOrder = 21;
  mesh.frustumCulled = false;
  mesh.visible = false;
  const spray = new THREE.BufferGeometry();
  const drops = new THREE.BufferAttribute(new Float32Array(72 * 3), 3).setUsage(THREE.DynamicDrawUsage);
  spray.setAttribute('position', drops);
  const splash = new THREE.Points(spray, new THREE.PointsMaterial({
    color: 0xe0f9ff, size: .095, transparent: true, opacity: .7, depthWrite: false,
  }));
  splash.frustumCulled = false;
  splash.renderOrder = 22;
  mesh.add(splash);
  const trail = [];
  let time = 0;
  return {
    mesh,
    reset() {
      trail.length = 0;
      mesh.visible = false;
    },
    update(car, dt) {
      time += dt;
      splash.visible = car.speed > 4;
      if (splash.visible) {
        const strength = Math.min(1, (car.speed - 4) / 13);
        splash.position.set(car.x, waterHeight(car.x,car.z), car.z);
        splash.rotation.y = car.heading;
        for (let i=0; i<drops.count; i++) {
          const age = (time * 2.8 + i * .618034) % 1;
          const seed = (i * .414214) % 1;
          drops.setXYZ(i, (i%2 ? 1 : -1) * (.58 + age * (.7 + seed) * strength),
            .06 + 4 * age * (1-age) * strength * (.35 + seed * .65), 2.1 - age * car.speed * .32 - seed * .55);
        }
        drops.needsUpdate = true;
      }
      while (trail.length && time - trail[0].time > 3.4) trail.shift();
      const last = trail.at(-1);
      if (car.speed > 2.4 && (!last || Math.hypot(car.x - last.x, car.z - last.z) > 1.55)) {
        trail.push({ x: car.x, z: car.z, heading: car.heading, time, speed: car.speed });
        if (trail.length > capacity) trail.shift();
      }
      let n = 0;
      const vertex = ({ x, z, heading, time: stamp, speed }, side, outer) => {
        const age = time - stamp;
        const width = side * (0.53 + age * (0.85 + speed * 0.09) + outer * (0.26 + 0.13 * age));
        x += Math.cos(heading) * width - Math.sin(heading) * 2.95;
        z -= Math.sin(heading) * width + Math.cos(heading) * 2.95;
        position.setXYZ(n, x, waterHeight(x, z) + 0.09, z);
        const alpha = Math.min(0.8, speed * 0.07) * Math.max(0, 1 - age / 3.4) ** 2 * (outer ? 0.12 : 1);
        color.setXYZW(n++, 0.72, 0.91, 0.96, alpha);
      };
      for (let i = 1; i < trail.length; i++) for (const side of [-1, 1]) {
        const a = trail[i - 1], b = trail[i];
        vertex(a, side, 0); vertex(b, side, 0); vertex(b, side, 1);
        vertex(a, side, 0); vertex(b, side, 1); vertex(a, side, 1);
      }
      geometry.setDrawRange(0, n);
      mesh.visible = n > 0;
      if (mesh.visible) {
        position.needsUpdate = true;
        color.needsUpdate = true;
      }
    },
  };
}
