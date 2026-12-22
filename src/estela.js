// Estela y rociones de la lancha. La estela es una cinta que se pega al oleaje: agua batida por las hélices en el
// centro y dos bigotes que se abren desde la proa. Los rociones son gotas con su propia trayectoria. Todo comparte
// con el mar la luz del día, la niebla y el temporal, así que la espuma se apaga de noche y la mar gruesa la deshace.
import * as THREE from '../vendor/three.module.js';

const SAMPLES = 96, COLUMNS = 9, LIFE = 11, DROPS = 420;
const ACROSS = [-1, -0.86, -0.6, -0.25, 0, 0.25, 0.6, 0.86, 1];
const WIND = [0.33, 0.944]; // hacia donde corren las olas largas (sea.js)

const LIGHT = `
uniform float day; uniform float twilight; uniform float storm; uniform vec3 horizon; uniform vec2 visibility;
vec3 foamLight() {
  vec3 foam = mix(vec3(.10, .17, .25), vec3(.80, .89, .91), day);
  foam = mix(foam, foam * vec3(1.12, .86, .74), twilight * .6);
  return foam * (1. - .09 * storm);
}`;
const NOISE = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float lumps(vec2 p) {
  vec2 c = floor(p), t = fract(p); t = t * t * (3. - 2. * t);
  return mix(mix(hash(c), hash(c + vec2(1, 0)), t.x), mix(hash(c + vec2(0, 1)), hash(c + vec2(1, 1)), t.x), t.y);
}
// Cada escala de ruido va girada: si no, la rejilla común se ve como peldaños a lo largo de la estela.
vec2 turn(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }`;

export function createBoatWake(waterHeight, water = {}) {
  const plain = { day: 1, twilight: 0, storm: 0, wind: 1, elapsed: 0, horizon: new THREE.Color('#b7ddef'), visibility: new THREE.Vector2(1e4, 2e4) };
  const shared = Object.fromEntries(Object.entries(plain).map(([key, value]) => [key, water[key] ?? { value }]));
  const group = new THREE.Group();
  group.name = 'Estela de la lancha';

  // ---------- cinta ----------
  const position = new THREE.BufferAttribute(new Float32Array(SAMPLES * COLUMNS * 3), 3).setUsage(THREE.DynamicDrawUsage);
  // x: metros desde el eje; y: a cuántos metros va el bigote; z: edad; w: fuerza al pasar.
  const trace = new THREE.BufferAttribute(new Float32Array(SAMPLES * COLUMNS * 4), 4).setUsage(THREE.DynamicDrawUsage);
  const index = [];
  for (let i = 1; i < SAMPLES; i++) for (let j = 1; j < COLUMNS; j++) {
    const a = (i - 1) * COLUMNS + j - 1, b = a + 1, c = a + COLUMNS, d = c + 1;
    index.push(a, c, b, b, c, d);
  }
  const ribbon = new THREE.BufferGeometry();
  ribbon.setIndex(index);
  ribbon.setAttribute('position', position);
  ribbon.setAttribute('trace', trace);
  const trail = new THREE.Mesh(ribbon, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: shared,
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    vertexShader: `attribute vec4 trace; varying vec4 vTrace; varying vec3 vPlace;
      void main() { vTrace = trace; vPlace = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float elapsed; uniform float wind; varying vec4 vTrace; varying vec3 vPlace;
      ${LIGHT}${NOISE}
      void main() {
        float across = abs(vTrace.x), arm = vTrace.y, age = vTrace.z, power = vTrace.w;
        // Con marejada la espuma dura menos y el viento la arrastra; en calma tarda en cerrarse.
        float rough = clamp((wind - 1.) * .5 + storm * .28, 0., 1.4);
        float life = 4.8 / (1. + 1.25 * rough);
        float fade = exp(-age / life) * (1. - smoothstep(${(LIFE * 0.7).toFixed(1)}, ${LIFE.toFixed(1)}, age));
        vec2 p = vPlace.xz - vec2(${WIND.join(', ')}) * age * .55 * rough;
        float big = lumps(turn(p, .5) * .55 + 7.), mid = lumps(turn(p, 1.27) * 1.7 + big * 2.),
          fine = lumps(turn(p, 2.1) * 4.7 - elapsed * .35), grit = lumps(turn(p, 2.8) * 10.3);
        float froth = big * .24 + mid * .30 + fine * .28 + grit * .18;
        // Agua batida: maciza tras las hélices y, con la edad, encaje cada vez más roto.
        float width = .95 + min(age, 6.) * .42;
        float core = 1. - smoothstep(width * .45, width * (1. + .45 * (big - .5)), across);
        float solid = exp(-age / (.75 / (1. + .5 * rough)));
        float lace = smoothstep(.40 - .34 * solid + .16 * (1. - fade), .68 - .2 * solid + .12 * (1. - fade), froth);
        float churn = core * lace * (.45 * fade + .55 * solid);
        // Bigotes: cresta fina que se abre y se deshace antes que el centro.
        float ridge = 1. - smoothstep(0., .34 + .26 * min(age, 4.), abs(across - arm));
        float curl = ridge * smoothstep(.36 + .05 * age, .66 + .04 * age, froth) * exp(-age / (1.9 / (1. + rough)));
        float foam = clamp((churn + curl * .85) * power, 0., 1.);
        // Bajo la espuma queda agua con burbujas, más clara y verdosa.
        float milky = core * power * exp(-age / (life * .8)) * .34;
        float alpha = max(foam * .94, milky);
        if (alpha < .004) discard;
        vec3 bubbles = mix(vec3(.02, .06, .08), vec3(.16, .47, .50), day) * (1. - .12 * storm);
        vec3 color = mix(bubbles, foamLight() * (.82 + .3 * fine), clamp(foam * 1.5 / max(alpha, .01), 0., 1.));
        float air = smoothstep(visibility.x, visibility.y, distance(cameraPosition, vPlace));
        gl_FragColor = vec4(mix(color, horizon, air), alpha * (1. - air));
        #include <colorspace_fragment>
      }`,
  }));
  trail.frustumCulled = false;
  trail.renderOrder = 21;
  trail.visible = false;

  // ---------- rociones ----------
  const spray = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(2, 2);
  spray.setIndex(quad.index);
  spray.setAttribute('position', quad.attributes.position);
  const place = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 4), 4).setUsage(THREE.DynamicDrawUsage);
  const motion = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 4), 4).setUsage(THREE.DynamicDrawUsage);
  spray.setAttribute('place', place);
  spray.setAttribute('motion', motion);
  const drops = new THREE.Mesh(spray, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: shared,
    vertexShader: `attribute vec4 place; attribute vec4 motion; varying vec2 vP; varying float vA; varying float vSeed; varying float vFar;
      void main() {
        vP = position.xy; vA = motion.w; vSeed = fract(place.w * 91.7);
        vec4 c = viewMatrix * vec4(place.xyz, 1.);
        // Las gotas rápidas se alargan en el sentido en que vuelan.
        vec2 run = (viewMatrix * vec4(motion.xyz, 0.)).xy;
        float v = length(run);
        vec2 along = v > .01 ? run / v : vec2(0., 1.);
        c.xy += (along * position.y * (1. + min(v * .16, 1.5)) + vec2(along.y, -along.x) * position.x) * place.w;
        vFar = -c.z;
        // Medio metro más cerca por el mismo rayo: no cambia el dibujo y el agua no corta las gotas en línea recta.
        c.xyz *= 1. - min(.5, .5 / max(vFar, 1.));
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: `varying vec2 vP; varying float vA; varying float vSeed; varying float vFar;
      ${LIGHT}${NOISE}
      void main() {
        float r = length(vP);
        float body = 1. - smoothstep(.15, 1., r);
        // Cada rocío es un puñado de gotas, no una bola: el ruido lo rompe por los bordes.
        float grain = lumps(vP * 3.4 + vSeed * 40.) * .6 + lumps(vP * 8. + vSeed * 90.) * .4;
        float a = smoothstep(.34, .60, grain * .5 + body * .42) * min(1., body * 1.7) * vA;
        if (a < .01) discard;
        float air = smoothstep(visibility.x, visibility.y, vFar);
        gl_FragColor = vec4(mix(foamLight() * 1.06, horizon, air), a);
        #include <colorspace_fragment>
      }`,
  }));
  drops.frustumCulled = false;
  drops.renderOrder = 22;
  drops.visible = false;
  group.add(trail, drops);

  const pool = Array.from({ length: DROPS }, () => ({ life: 0, age: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0, alpha: 0 }));
  const samples = [];
  let time = 0, slot = 0, owedSide = 0, owedTail = 0, alive = 0;
  const random = (a, b) => a + Math.random() * (b - a);

  // side y along en metros desde el centro del casco; out, up y ahead, la velocidad de la gota.
  function throwDrop(car, side, along, height, out, up, ahead, size, life, alpha) {
    const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
    const x = car.x + fx * along + fz * side, z = car.z + fz * along - fx * side;
    Object.assign(pool[slot], { x, z, y: waterHeight(x, z) + height, size, life, alpha, age: 0,
      vx: fx * ahead + fz * out, vy: up, vz: fz * ahead - fx * out });
    slot = (slot + 1) % DROPS;
  }

  function emit(car, dt, ride) {
    const speed = Math.max(0, car.speed), rough = Math.min(1, shared.storm.value * 0.3);
    if (ride?.slam > 1) {
      // Panzazo: cortina a los dos lados, tanto mayor cuanto más fuerte es la caída.
      const force = Math.min(1, ride.slam / 9);
      for (let i = 0; i < 26 + 110 * force; i++) {
        const s = i % 2 ? 1 : -1;
        throwDrop(car, s * random(0.7, 1.15), random(-2.2, 2.3), 0.1, s * random(1.6, 3 + 6 * force), random(1.6, 2.6 + 5.6 * force),
          speed * random(0.35, 0.85), random(0.12, 0.22 + 0.3 * force), random(0.6, 1.5), random(0.4, 0.85));
      }
    }
    if (car.aloft || speed < 3) return;
    const power = Math.min(1, (speed - 3) / 22);
    // Cuanto más planea, más atrás rompe el agua contra el casco.
    const contact = 2 - 1.9 * Math.min(1, speed / 24);
    owedSide += dt * (22 + 125 * power) * (1 + 0.6 * rough);
    for (; owedSide >= 1; owedSide--) {
      const s = Math.random() < 0.5 ? 1 : -1;
      // En las viradas moja más el costado de fuera.
      const lean = 1 + THREE.MathUtils.clamp(-s * (car.turning ?? 0) * 1.4, -0.6, 0.9);
      throwDrop(car, s * random(0.85, 1.1), contact + random(-0.7, 0.5), 0.05, s * random(1.2, 2.2 + 3.6 * power) * lean, random(0.7, 1.4 + 2.5 * power) * lean,
        speed * random(0.5, 0.86), random(0.06, 0.13 + 0.15 * power), random(0.4, 0.95), random(0.3, 0.72));
    }
    // Surtidor de las tres hélices.
    owedTail += dt * 80 * power;
    for (; owedTail >= 1; owedTail--) {
      throwDrop(car, (Math.floor(Math.random() * 3) - 1) * 0.66 + random(-0.12, 0.12), -3.25, 0.05, random(-0.7, 0.7), random(1, 1.7 + 2.6 * power),
        speed * random(0.12, 0.5), random(0.09, 0.17 + 0.13 * power), random(0.4, 0.9), random(0.35, 0.75));
    }
  }

  function move(dt) {
    const gale = 1.2 * (shared.wind.value - 1) + 2.4 * shared.storm.value;
    alive = 0;
    for (let i = 0; i < DROPS; i++) {
      const p = pool[i];
      if (p.age < p.life) {
        p.age += dt;
        const drag = Math.exp(-1.5 * dt);
        p.vx = WIND[0] * gale + (p.vx - WIND[0] * gale) * drag;
        p.vz = WIND[1] * gale + (p.vz - WIND[1] * gale) * drag;
        p.vy = p.vy * Math.exp(-0.5 * dt) - 9.81 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.vy < 0 && p.y < waterHeight(p.x, p.z) - 0.05) p.age = p.life;
      }
      const t = p.life > 0 ? p.age / p.life : 1;
      if (t < 1) {
        alive++;
        place.setXYZW(i, p.x, p.y, p.z, p.size * (1 + 1.5 * t));
        motion.setXYZW(i, p.vx, p.vy, p.vz, p.alpha * (1 - t * t));
      } else { place.setW(i, 0); motion.setW(i, 0); }
    }
    drops.visible = alive > 0;
    if (alive) place.needsUpdate = motion.needsUpdate = true;
  }

  function lay(car, dt) {
    while (samples.length && time - samples[0].time > LIFE) samples.shift();
    // Un traslado (volver al puerto, ir a un destino) no deja estela por el camino.
    const from = samples.at(-1);
    if (from && Math.hypot(car.x - from.x, car.z - from.z) > 20) samples.length = 0;
    const speed = Math.abs(car.speed), last = samples.at(-1);
    const step = Math.max(1.1, speed * 0.105);
    const power = car.aloft ? 0 : Math.min(1, speed / 9);
    const now = { x: car.x - Math.sin(car.heading) * 2.6, z: car.z - Math.cos(car.heading) * 2.6, heading: car.heading, time, speed, power };
    if (speed > 0.8 && (!last || Math.hypot(now.x - last.x, now.z - last.z) > step)) {
      samples.push(now);
      if (samples.length > SAMPLES - 1) samples.shift();
    }
    // El último tramo va siempre pegado al casco.
    const line = samples.length ? [...samples, now] : samples;
    const n = line.length;
    for (let i = 0; i < n; i++) {
      const s = line[i], age = time - s.time;
      // A más velocidad, estela más larga y más cerrada.
      const arm = 1.1 + Math.min(17, age * s.speed * (0.3 - 0.13 * Math.min(1, s.speed / 28)));
      const half = Math.max(arm + 1.6, 3.4), c = Math.cos(s.heading), k = Math.sin(s.heading);
      const swell = 0.2 * s.power * Math.exp(-age * 0.9);
      for (let j = 0; j < COLUMNS; j++) {
        const off = ACROSS[j] * half, x = s.x + c * off, z = s.z - k * off, at = i * COLUMNS + j;
        const ridge = Math.max(0, 1 - Math.abs(Math.abs(off) - arm) / 1.2);
        position.setXYZ(at, x, waterHeight(x, z) + 0.06 + swell * ridge, z);
        trace.setXYZW(at, off, arm, age, s.power);
      }
    }
    trail.visible = n > 1;
    ribbon.setDrawRange(0, Math.max(0, n - 1) * (COLUMNS - 1) * 6);
    if (trail.visible) position.needsUpdate = trace.needsUpdate = true;
  }

  return {
    mesh: group,
    get drops() { return alive; },
    get length() { return samples.length; },
    reset() {
      samples.length = 0;
      for (const p of pool) p.age = p.life;
      trail.visible = drops.visible = false;
    },
    // ride: lo que devuelve createBoatRide().update, con el golpe de la caída en slam.
    update(car, dt, ride) {
      if (!(dt > 0)) return;
      time += dt;
      emit(car, dt, ride);
      move(dt);
      lay(car, dt);
    },
  };
}
