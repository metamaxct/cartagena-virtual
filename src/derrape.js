// Marcas de goma y humo de las ruedas traseras cuando el coche derrapa.
import * as THREE from '../vendor/three.module.js';

const MARKS = 260, PUFFS = 42;

export function createSkid(ground) {
  const group = new THREE.Group();
  group.name = 'Derrape';
  const position = new THREE.BufferAttribute(new Float32Array(MARKS * 18), 3).setUsage(THREE.DynamicDrawUsage);
  const shade = new THREE.BufferAttribute(new Float32Array(MARKS * 24), 4).setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', shade);
  const marks = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  }));
  marks.frustumCulled = false;
  marks.renderOrder = 2;
  marks.visible = false;

  const smokeMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { light: { value: 1 } },
    vertexShader: `attribute float fade; varying vec2 vP; varying float vFade;
      void main() {
        vP = position.xy; vFade = fade;
        vec4 p = viewMatrix * vec4(instanceMatrix[3].xyz, 1.);
        p.xy += position.xy * instanceMatrix[0].x;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `uniform float light; varying vec2 vP; varying float vFade;
      void main() {
        float a = 1. - smoothstep(.1, 1., length(vP));
        gl_FragColor = vec4(vec3(.80, .81, .83) * light, a * a * vFade);
        #include <colorspace_fragment>
      }`,
  });
  const smoke = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), smokeMaterial, PUFFS);
  const fade = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS), 1).setUsage(THREE.DynamicDrawUsage);
  smoke.geometry.setAttribute('fade', fade);
  smoke.frustumCulled = false;
  smoke.renderOrder = 23;
  smoke.visible = false;
  group.add(marks, smoke);

  const puffs = Array.from({ length: PUFFS }, () => ({ age: 9, x: 0, y: 0, z: 0, vx: 0, vz: 0 }));
  const matrix = new THREE.Matrix4();
  let slot = 0, puff = 0, owed = 0, last = null, used = 0;

  function mark(a, b, half, dark) {
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
    const nx = (-dz / len) * half, nz = (dx / len) * half;
    const at = slot * 6;
    const put = (i, p, s) => {
      position.setXYZ(at + i, p.x + nx * s, p.y, p.z + nz * s);
      shade.setXYZW(at + i, 0.03, 0.03, 0.035, dark);
    };
    put(0, a, -1); put(1, a, 1); put(2, b, 1); put(3, a, -1); put(4, b, 1); put(5, b, -1);
    slot = (slot + 1) % MARKS;
    used = Math.min(MARKS, used + 1);
    geometry.setDrawRange(0, used * 6);
    position.needsUpdate = shade.needsUpdate = true;
    marks.visible = true;
  }

  return {
    group,
    // slip: metros por segundo de costado, 0 si las ruedas agarran.
    update(car, slip, dt, { wet = 0, day = 1 } = {}) {
      const strength = Math.min(1, Math.max(0, slip - 1.2) / 6);
      const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
      const [w, l] = car.spec.half;
      let now = null;
      if (strength > 0) {
        now = [-1, 1].map((side) => {
          const x = car.x - fx * l * 0.63 + fz * w * 0.95 * side, z = car.z - fz * l * 0.63 - fx * w * 0.95 * side;
          return { x, y: ground(x, z) + 0.03, z };
        });
        const moved = last ? Math.hypot(now[0].x - last[0].x, now[0].z - last[0].z) : 0;
        if (moved > 4) last = null;
        if (last && moved > 0.35) now.forEach((p, i) => mark(last[i], p, 0.13, (0.2 + 0.4 * strength) * (1 - 0.7 * wet)));
        if (!last || moved > 0.35) last = now;
        owed += dt * 26 * strength;
        while (owed >= 1) {
          owed--;
          const p = now[puff % 2];
          Object.assign(puffs[puff], { age: 0, x: p.x, y: p.y + 0.15, z: p.z, vx: car.vx * 0.22 + (Math.random() - 0.5), vz: car.vz * 0.22 + (Math.random() - 0.5) });
          puff = (puff + 1) % PUFFS;
        }
      } else last = null;
      let alive = 0;
      for (let i = 0; i < PUFFS; i++) {
        const p = puffs[i];
        p.age += dt;
        const t = p.age / 1.5;
        if (t < 1) {
          alive++;
          p.x += p.vx * dt; p.z += p.vz * dt;
          matrix.makeScale(0.35 + t * 1.5, 1, 1).setPosition(p.x, p.y + t * 0.9, p.z);
          fade.setX(i, 0.34 * (1 - t) ** 1.5 * (1 - 0.5 * wet));
        } else { matrix.makeScale(0, 0, 0); fade.setX(i, 0); }
        smoke.setMatrixAt(i, matrix);
      }
      smoke.visible = alive > 0;
      if (alive) {
        smokeMaterial.uniforms.light.value = 0.3 + 0.7 * day;
        smoke.instanceMatrix.needsUpdate = fade.needsUpdate = true;
      }
      return strength;
    },
  };
}
