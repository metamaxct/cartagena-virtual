// Rayos del temporal: el trazo quebrado, el fogonazo en el cielo y las calles, y el trueno que llega después,
// a 343 m/s. El fogonazo sube luces y colores que ya existen: añadir o quitar luces recompila los materiales.
import * as THREE from '../vendor/three.module.js';

const SOUND = 343;
const STEPS = 22, BRANCHES = 4, BRANCH_STEPS = 7;
const SEGMENTS = STEPS + BRANCHES * BRANCH_STEPS;

// Un rayo son dos o tres descargas seguidas por el mismo camino. Devuelve de 0 a 1.
export function flashAt(age, strokes) {
  let light = 0;
  for (const [at, power] of strokes) if (age >= at) light = Math.max(light, power * Math.exp(-(age - at) / 0.085));
  return light > 0.02 ? light : 0;
}

export function createStorm(scene, { random = Math.random, thunder = () => {}, calm = false } = {}) {
  const position = new THREE.BufferAttribute(new Float32Array(SEGMENTS * 12 * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const color = new THREE.BufferAttribute(new Float32Array(SEGMENTS * 12 * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', color);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }));
  mesh.name = 'Rayo';
  mesh.frustumCulled = false;
  mesh.renderOrder = 101;
  mesh.visible = false;
  scene.add(mesh);

  let next = 2.5, age = Infinity, strokes = [], flash = 0, strikes = 0;
  const pending = [];

  // Tira vertical de cara a la cámara: un núcleo blanco y un halo azulado.
  function draw(x, z, right, height, width) {
    let n = 0;
    const strip = (ax, ay, bx, by, w, r, g, b) => {
      const p = (off, y, side) => {
        position.setXYZ(n, x + right.x * (off + side), y, z + right.z * (off + side));
        color.setXYZ(n++, r, g, b);
      };
      p(ax, ay, -w); p(ax, ay, w); p(bx, by, w); p(ax, ay, -w); p(bx, by, w); p(bx, by, -w);
    };
    const segment = (ax, ay, bx, by, w) => {
      strip(ax, ay, bx, by, w * 3.6, 0.13, 0.16, 0.34);
      strip(ax, ay, bx, by, w, 1, 1, 1);
    };
    const path = [[0, height]];
    let drift = (random() - 0.5) * 0.3;
    for (let i = 1; i <= STEPS; i++) {
      if (random() < 0.25) drift = (random() - 0.5) * 0.7;
      const [px] = path.at(-1);
      path.push([px + (drift + (random() - 0.5) * 1.5) * (height / STEPS) * 0.75, height * (1 - i / STEPS) - 4]);
    }
    for (let i = 1; i <= STEPS; i++) segment(...path[i - 1], ...path[i], width);
    for (let k = 0; k < BRANCHES; k++) {
      let [bx, by] = path[3 + Math.floor(random() * (STEPS - 9))];
      const way = random() < 0.5 ? -1 : 1;
      for (let i = 0; i < BRANCH_STEPS; i++) {
        const cx = bx + way * (0.35 + random() * 0.9) * (height / STEPS), cy = by - (0.35 + random() * 0.8) * (height / STEPS);
        segment(bx, by, cx, cy, width * 0.5 * (1 - i / BRANCH_STEPS));
        [bx, by] = [cx, cy];
      }
    }
    position.needsUpdate = color.needsUpdate = true;
  }

  const right = new THREE.Vector3();
  function strike(eye, far, distance = 260 + random() * 1500, angle = random() * Math.PI * 2) {
    strikes++;
    age = 0;
    strokes = [[0, 1], [0.13 + random() * 0.07, 0.75]];
    if (random() < 0.4) strokes.push([0.36 + random() * 0.1, 0.5]);
    // Más allá de lo que se dibuja sólo se ve el resplandor.
    mesh.userData.near = distance < far * 0.92;
    if (mesh.userData.near) {
      right.set(Math.cos(angle), 0, -Math.sin(angle));
      draw(eye.x + Math.sin(angle) * distance, eye.z + Math.cos(angle) * distance, right, 300 + distance * 0.5, 0.25 + distance * 0.0011);
    }
    pending.push({ wait: distance / SOUND, distance });
  }

  return {
    mesh, strike,
    get flash() { return flash; },
    get strikes() { return strikes; },
    // level: fuerza del temporal, de 0 a 1. Devuelve la luz del fogonazo.
    update(dt, level, eye, far, hidden = false) {
      for (let i = pending.length - 1; i >= 0; i--) {
        if ((pending[i].wait -= dt) > 0) continue;
        thunder(pending[i].distance);
        pending.splice(i, 1);
      }
      if (level > 0.6) {
        next -= dt;
        if (next <= 0) {
          next = 4.5 + random() * 8;
          strike(eye, far);
        }
      }
      age += dt;
      flash = age < 1.2 ? flashAt(age, strokes) : 0;
      mesh.visible = flash > 0 && mesh.userData.near && !hidden;
      mesh.material.opacity = Math.min(1, flash * 1.3);
      // Quien pide menos movimiento en su sistema ve el rayo, pero sin fogonazo en toda la pantalla.
      return hidden ? 0 : flash * (calm ? 0.12 : 1);
    },
  };
}
