// Salto del Tesla: un guiño al Roadster con propulsores de gas frío. No es volar: es un brinco de unos dos segundos
// que pasa por encima de varios coches, dando una vuelta completa sobre sí mismo sin cambiar de rumbo.
// La altura y el giro sólo cuentan para el dibujo; por el suelo se sigue moviendo stepCar, así que no atraviesa casas.
import * as THREE from '../vendor/three.module.js';

const GRAVITY = 9.81, LAUNCH = 9.4, SPIN = 1.55, BOOST = 5;
const smooth = (t) => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); };

export function canHop(world, car) {
  if (car.hop || car.air || car.tunnel || car.spec.water) return false;
  const level = car.level ?? world.heightAt(car.x, car.z);
  // Bajo un puente se daría en la cabeza.
  const over = world.decks.at(car.x, car.z, level + 7);
  return !(over && over.y > level + 1);
}

export function startHop(world, car, steer = 0) {
  if (!canHop(world, car)) return false;
  const speed = Math.hypot(car.vx, car.vz);
  if (car.speed > 3) {
    const gain = Math.min(car.spec.top, speed + BOOST) / speed;
    car.vx *= gain;
    car.vz *= gain;
  }
  car.hop = { y: car.level ?? world.heightAt(car.x, car.z), h: 0, vy: LAUNCH, t: 0, yaw: 0, pitch: 0, way: steer < 0 ? -1 : 1, jet: 1 };
  car.slide = car.slip = 0;
  return true;
}

// ground: altura del suelo bajo el coche; under: lo que mide el vehículo que tenga debajo (0 si no hay).
// Devuelve la velocidad de caída al tocar suelo, o 0 mientras vuela.
export function stepHop(car, ground, under, dt) {
  const { hop } = car;
  hop.t += dt;
  hop.vy -= GRAVITY * dt;
  // Si al bajar queda un coche debajo, los propulsores lo sostienen un poco más.
  const low = ground + under + 0.5;
  const held = under > 0 && hop.t < 6 && hop.y < low + 0.6 && hop.vy < 1;
  if (held) hop.vy = Math.max(hop.vy, hop.y < low ? 2 : 0);
  // Y frenan la caída justo antes de tocar.
  const landing = hop.vy < 0 && hop.y - ground < 1.6;
  if (landing) hop.vy = Math.max(hop.vy, -4.5);
  hop.y += hop.vy * dt;
  hop.h = Math.max(0, hop.y - ground);
  hop.yaw = hop.way * Math.PI * 2 * smooth(hop.t / SPIN);
  hop.pitch = -0.13 * Math.sin(Math.PI * Math.min(1, hop.t / 1.9));
  hop.jet = hop.t < 0.4 || held ? 1 : landing ? 0.8 : hop.t < SPIN ? 0.45 : 0.15;
  if (hop.t < 0.1 || hop.y > ground) return 0;
  const fall = Math.max(0.1, -hop.vy);
  car.hop = null;
  return fall;
}

const PUFFS = 1100;
// Chorros de gas blanco por las cuatro esquinas y la zaga.
export function createJets() {
  const place = new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const look = new THREE.BufferAttribute(new Float32Array(PUFFS * 2), 2).setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry().setAttribute('position', place).setAttribute('look', look);
  const uniforms = { light: { value: 1 }, height: { value: 900 } };
  const mesh = new THREE.Points(geometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms,
    vertexShader: `attribute vec2 look; uniform float height; varying float vAlpha;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.);
        vAlpha = look.y;
        gl_Position = projectionMatrix * p;
        gl_PointSize = look.x * height * projectionMatrix[1][1] / max(1., -p.z);
      }`,
    fragmentShader: `uniform float light; varying float vAlpha;
      void main() {
        float a = 1. - smoothstep(.12, 1., length(gl_PointCoord - .5) * 2.);
        gl_FragColor = vec4(vec3(.93, .96, 1.) * light, a * a * vAlpha);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name = 'Gas de los propulsores';
  mesh.frustumCulled = false;
  mesh.renderOrder = 23;
  mesh.visible = false;
  const puffs = Array.from({ length: PUFFS }, () => ({ age: 9, life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }));
  let slot = 0, owed = 0, alive = 0;
  const wide = () => Math.random() - 0.5;

  // late: cuánto hace, dentro del fotograma, que salió; sin eso, a mucha velocidad saldría a tirones.
  function puff(car, base, yaw, side, along, up, out, back, down, late) {
    const angle = car.heading + yaw, s = Math.sin(angle), c = Math.cos(angle);
    Object.assign(puffs[slot], {
      age: late, life: 0.35 + Math.random() * 0.45,
      x: car.x + s * along + c * side - car.vx * late * 0.2, y: base + up - down * late, z: car.z + c * along - s * side - car.vz * late * 0.2,
      vx: car.vx * 0.8 + c * out - s * back + wide() * 1.6, vy: -down + wide(), vz: car.vz * 0.8 - s * out - c * back + wide() * 1.6,
    });
    slot = (slot + 1) % PUFFS;
  }

  return {
    mesh,
    get alive() { return alive; },
    // base: altura a la que se dibuja el coche.
    update(car, base, dt, { day = 1, height = 900 } = {}) {
      const { hop } = car;
      if (hop) {
        owed += dt * 1300 * hop.jet;
        for (; owed >= 1; owed--) {
          const late = Math.random() * dt, front = Math.random() < 0.5 ? 1 : -1, side = Math.random() < 0.5 ? 1 : -1;
          if (hop.t < SPIN && Math.random() < 0.4) puff(car, base, hop.yaw, side * 0.95, front * 1.9, 0.5, -hop.way * front * 8, 0, 0.4, late); // hacen girar
          else if (Math.random() < 0.22) puff(car, base, hop.yaw, side * 0.55, -2.35, 0.55, 0, 11, 0.5, late); // zaga
          else puff(car, base, hop.yaw, side * 0.8, front * 1.55, 0.2, side * 1.4, 0, 11, late); // sustentan
        }
      }
      alive = 0;
      for (let i = 0; i < PUFFS; i++) {
        const p = puffs[i];
        p.age += dt;
        const t = p.age / p.life;
        if (t >= 1) { look.setXY(i, 0, 0); continue; }
        alive++;
        const drag = Math.exp(-2.4 * dt);
        p.vx *= drag; p.vy *= drag; p.vz *= drag;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        place.setXYZ(i, p.x, p.y, p.z);
        look.setXY(i, 0.3 + 1.5 * t, 0.5 * (1 - t) ** 1.3);
      }
      mesh.visible = alive > 0;
      if (!alive) return;
      uniforms.light.value = 0.35 + 0.65 * day;
      uniforms.height.value = height / 2;
      place.needsUpdate = look.needsUpdate = true;
    },
  };
}
