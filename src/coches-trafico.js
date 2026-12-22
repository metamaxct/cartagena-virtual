// Carrocerías del tráfico y autobuses urbanos: formas propias, sin marcas ni logotipos.
// Cada coche se levanta por secciones, del paragolpes trasero al delantero, con costados abombados, cintura
// marcada y cristales metidos hacia dentro; encima van montantes, faros, pasos de rueda y juntas de las puertas.
// Todos caben en la huella de siempre (1,7 × 3,8 m). El blanco toma el color de cada coche.
import * as THREE from '../vendor/three.module.js';

const WHITE = '#ffffff', GLASS = '#1b252d', TYRE = '#141517', TRIM = '#212326', RIM = '#b4b8bc', PLATE = '#eceae2';
const GLOSS = { paint: 0.55, glass: 1, metal: 0.4, dull: 0 };

export const block = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
function bar(a, b, w, d = w) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
  const g = new THREE.BoxGeometry(w, from.distanceTo(to), d);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}

// Piel por secciones [z, bajo, alto, medio ancho]; ring da el contorno de media sección en [ancho, altura] de 0 a 1.
const BODY_RING = [[0.88, 0], [0.98, 0.12], [1, 0.42], [0.985, 0.7], [0.95, 0.88], [0.86, 0.985], [0.45, 1.02], [0, 1.03]];
function loft(stations, ring = BODY_RING) {
  const half = ring.length, across = half * 2 - 1, position = [], index = [];
  for (const [z, low, top, w] of stations) {
    for (let i = 0; i < across; i++) {
      const left = i < half, [u, v] = ring[left ? i : across - 1 - i];
      position.push((left ? 1 : -1) * u * w, low + v * (top - low), z);
    }
  }
  for (let s = 1; s < stations.length; s++) for (let i = 1; i < across; i++) {
    const a = (s - 1) * across + i - 1, b = a + 1, c = a + across, d = c + 1;
    index.push(a, b, c, b, d, c);
  }
  // Tapas de popa y proa, con vértices propios para que el canto quede marcado.
  for (const [s, flip] of [[0, true], [stations.length - 1, false]]) {
    const base = position.length / 3;
    for (let i = 0; i < across; i++) position.push(...position.slice((s * across + i) * 3, (s * across + i) * 3 + 3));
    for (let i = 1; i < across - 1; i++) index.push(base, base + (flip ? i + 1 : i), base + (flip ? i : i + 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// Rueda: neumático, llanta de cinco radios y el hueco negro del paso de rueda, que asoma de la carrocería.
function wheel(x, z, r, arch = TRIM) {
  const out = Math.sign(x), parts = [];
  const disc = (radius, width, at, sides) => new THREE.CylinderGeometry(radius, radius, width, sides).rotateZ(Math.PI / 2).translate(at, r, z);
  parts.push([disc(r + 0.07, 0.1, x - out * 0.035, 18), arch, GLOSS.dull]);
  // Lo que sigue gira: assemble apunta en cada vértice el radio y el eje.
  const fixed = parts.length;
  parts.push([disc(r, 0.2, x - out * 0.075, 18), TYRE, GLOSS.dull]);
  parts.push([disc(r * 0.68, 0.02, x + out * 0.022, 16), '#2b2d30', GLOSS.dull]);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + 0.3;
    parts.push([bar([x + out * 0.036, r, z], [x + out * 0.036, r + Math.cos(a) * r * 0.66, z + Math.sin(a) * r * 0.66], 0.022, r * 0.2), RIM, GLOSS.metal]);
  }
  parts.push([disc(r * 0.17, 0.04, x + out * 0.03, 8), RIM, GLOSS.metal]);
  for (const part of parts.slice(fixed)) part[3] = [r, z];
  return parts;
}

// Habitáculo: vidrio de una pieza, techo del color del coche y montantes por encima.
function cabin({ front, rear, belt, roof, w, wr, pillars = [], thick = 0.075, back = 0.09 }) {
  const [zf, zft] = front, [zr, zrt] = rear;
  const parts = [];
  const g = new THREE.BufferGeometry(), v = [], n = [];
  const face = (...p) => {
    const [a, b, c, d] = p.map((q) => new THREE.Vector3(...q));
    const normal = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
    for (const q of [a, b, c, a, c, d]) { v.push(q.x, q.y, q.z); n.push(normal.x, normal.y, normal.z); }
  };
  const FL = [w, belt, zf], FR = [-w, belt, zf], RL = [w, belt, zr], RR = [-w, belt, zr];
  const fl = [wr, roof, zft], fr = [-wr, roof, zft], rl = [wr, roof, zrt], rr = [-wr, roof, zrt];
  face(FR, FL, fl, fr); face(RL, RR, rr, rl); face(FL, RL, rl, fl); face(RR, FR, fr, rr);
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  parts.push([g, GLASS, GLOSS.glass]);
  // Techo ligeramente bombeado, que vuela un dedo sobre los cristales.
  const long = zft - zrt;
  parts.push([loft([[zrt - 0.05, roof - 0.05, roof - 0.01, wr * 0.97], [zrt + long * 0.12, roof - 0.045, roof + 0.045, wr + 0.03],
    [zrt + long * 0.6, roof - 0.045, roof + 0.06, wr + 0.03], [zft - 0.02, roof - 0.045, roof + 0.02, wr * 0.98]],
  [[1, 0], [1, 0.35], [0.93, 0.8], [0.5, 1], [0, 1.05]]), WHITE, GLOSS.paint]);
  for (const s of [1, -1]) {
    parts.push([bar([s * w, belt - 0.02, zf], [s * wr, roof, zft], thick * 0.8, thick), WHITE, GLOSS.paint]);
    parts.push([bar([s * w, belt - 0.02, zr], [s * wr, roof, zrt], thick, back), WHITE, GLOSS.paint]);
    // Montantes entre puertas (negros) y custodia trasera (del color del coche).
    for (const [z, wide, tone = TRIM] of pillars) {
      parts.push([bar([s * (w + 0.004), belt - 0.02, z], [s * (wr + 0.004), roof, z - 0.03], 0.03, wide), tone, tone === TRIM ? GLOSS.dull : GLOSS.paint]);
    }
    parts.push([block(0.02, 0.028, zf - zr - 0.1, s * (w + 0.022), belt + 0.005, (zf + zr) / 2), TRIM, GLOSS.dull]);
  }
  return parts;
}

// Lo que comparten todos: ruedas, bajos, parrilla, matrículas, espejos, juntas, tiradores y luces.
function car({ body, cab, wheels, r = 0.31, w = 0.82, front, rear, grille, lamp, tail, doors = [], handles, mirror, cladding = false, extras = [] }) {
  const parts = [[loft(body), WHITE, GLOSS.paint], ...cab];
  for (const z of wheels) for (const x of [-w, w]) parts.push(...wheel(x, z, r));
  const belly = body[0][1];
  parts.push([block(w * 1.86, 0.12, front - rear - 0.5, 0, belly + 0.02, (front + rear) / 2), TRIM, GLOSS.dull]);
  // Boca inferior y parrilla del morro.
  parts.push([block(1.12, 0.13, 0.05, 0, belly + 0.13, front + 0.005), TRIM, GLOSS.dull]);
  parts.push([block(grille[0], grille[1], 0.05, 0, grille[2], front - 0.005), '#17191b', GLOSS.metal]);
  parts.push([block(grille[0] * 0.98, 0.016, 0.06, 0, grille[2], front), RIM, GLOSS.metal]);
  parts.push([block(0.46, 0.1, 0.02, 0, belly + 0.16, front + 0.035), PLATE, GLOSS.dull]);
  parts.push([block(0.46, 0.1, 0.02, 0, tail[1] - 0.12, rear - 0.012), PLATE, GLOSS.dull]);
  parts.push([block(1.3, 0.14, 0.05, 0, belly + 0.08, rear - 0.005), TRIM, GLOSS.dull]);
  parts.push([bar([0.52, belly + 0.02, rear + 0.1], [0.52, belly + 0.02, rear - 0.045], 0.06), RIM, GLOSS.metal]);
  const waist = mirror[1];
  for (const s of [-1, 1]) {
    parts.push([loft([[mirror[0] - 0.09, waist - 0.02, waist + 0.1, 0.085], [mirror[0] + 0.07, waist, waist + 0.08, 0.055]]).translate(s * (w + 0.07), 0, 0), WHITE, GLOSS.paint]);
    parts.push([block(0.13, 0.085, 0.01, s * (w + 0.07), waist + 0.04, mirror[0] - 0.096), '#5d6a73', GLOSS.glass]);
    const side = s * (w + 0.001);
    for (const z of doors) parts.push([block(0.008, waist - belly - 0.16, 0.014, side, (waist + belly) / 2 + 0.01, z), '#17181a', GLOSS.dull]);
    for (const z of handles) parts.push([block(0.03, 0.028, 0.15, side, waist - 0.13, z), cladding ? TRIM : WHITE, GLOSS.paint]);
    if (cladding) parts.push([block(0.03, 0.15, wheels[0] - wheels[1] - r * 2 - 0.16, side, belly + 0.09, (wheels[0] + wheels[1]) / 2), TRIM, GLOSS.dull]);
  }
  parts.push(...extras);
  const light = ([x, y, wide, high, z], tone) => [-1, 1].map((s) => [block(wide, high, 0.06, s * x, y, z), tone, GLOSS.dull]);
  return { parts, front: light([...lamp, front - 0.012], '#fff6da'), rear: light([...tail, rear + 0.012], '#e3201a') };
}

const sedan = (extras = []) => car({
  body: [[-1.9, 0.34, 0.84, 0.72], [-1.82, 0.26, 0.95, 0.79], [-1.3, 0.22, 0.99, 0.83], [-0.4, 0.2, 0.96, 0.84], [0.6, 0.2, 0.94, 0.84],
    [1.15, 0.21, 0.87, 0.835], [1.62, 0.24, 0.78, 0.815], [1.84, 0.28, 0.69, 0.75], [1.9, 0.34, 0.6, 0.62]],
  cab: cabin({ front: [0.86, 0.12], rear: [-1.45, -0.78], belt: 0.94, roof: 1.4, w: 0.73, wr: 0.55, pillars: [[-0.3, 0.07], [-1.03, 0.12, WHITE]] }),
  wheels: [1.2, -1.2], front: 1.9, rear: -1.9, grille: [0.66, 0.13, 0.56], lamp: [0.56, 0.63, 0.32, 0.11], tail: [0.56, 0.78, 0.32, 0.13],
  doors: [0.68, -0.3, -1.02], handles: [-0.12, -0.86], mirror: [0.66, 0.95], extras,
});

export const CAR_TYPES = {
  // Berlina de tres volúmenes.
  turismo: () => sedan(),
  // Utilitario de cinco puertas: morro corto y portón casi vertical.
  compacto: () => car({
    body: [[-1.82, 0.32, 0.86, 0.74], [-1.74, 0.24, 0.98, 0.8], [-1.2, 0.2, 1, 0.83], [0.4, 0.2, 0.96, 0.83], [1.05, 0.21, 0.88, 0.83],
      [1.52, 0.24, 0.8, 0.81], [1.76, 0.28, 0.7, 0.73], [1.82, 0.34, 0.6, 0.58]],
    cab: cabin({ front: [0.98, 0.2], rear: [-1.72, -1.4], belt: 0.95, roof: 1.45, w: 0.73, wr: 0.57, pillars: [[-0.3, 0.07], [-1.24, 0.2, WHITE]], back: 0.13 }),
    wheels: [1.17, -1.17], r: 0.305, front: 1.82, rear: -1.82, grille: [0.6, 0.1, 0.56], lamp: [0.52, 0.65, 0.3, 0.14], tail: [0.62, 0.82, 0.2, 0.26],
    doors: [0.72, -0.3, -1.0], handles: [-0.12, -0.84], mirror: [0.76, 0.97],
  }),
  // Todocamino: alto, con protecciones negras y barras en el techo.
  todoterreno: () => car({
    body: [[-1.88, 0.42, 1, 0.76], [-1.8, 0.33, 1.12, 0.82], [-1.2, 0.29, 1.15, 0.85], [0.4, 0.29, 1.11, 0.85], [1.05, 0.3, 1.05, 0.84],
      [1.6, 0.32, 0.97, 0.81], [1.84, 0.36, 0.86, 0.74], [1.9, 0.42, 0.74, 0.66]],
    cab: cabin({ front: [0.94, 0.28], rear: [-1.74, -1.42], belt: 1.1, roof: 1.61, w: 0.76, wr: 0.61, pillars: [[-0.28, 0.08], [-1.2, 0.16, WHITE]], back: 0.12 }),
    wheels: [1.19, -1.19], r: 0.36, w: 0.84, front: 1.9, rear: -1.88, grille: [0.74, 0.18, 0.74], lamp: [0.58, 0.82, 0.32, 0.1], tail: [0.62, 0.94, 0.24, 0.17],
    doors: [0.72, -0.28, -1.0], handles: [-0.1, -0.82], mirror: [0.74, 1.12], cladding: true,
    extras: [-0.55, 0.55].flatMap((x) => [[block(0.035, 0.035, 1.45, x, 1.72, -0.55), RIM, GLOSS.metal],
      ...[0.12, -1.2].map((z) => [block(0.035, 0.07, 0.07, x, 1.68, z), TRIM, GLOSS.dull])]),
  }),
  // Furgoneta de reparto, con la caja cerrada desde las puertas delanteras.
  furgoneta: () => car({
    body: [[-1.9, 0.32, 1.02, 0.82], [-1.2, 0.24, 1.05, 0.84], [0.5, 0.24, 1.03, 0.84], [1.2, 0.25, 0.98, 0.835], [1.66, 0.28, 0.88, 0.81], [1.85, 0.32, 0.76, 0.7], [1.9, 0.38, 0.66, 0.62]],
    cab: cabin({ front: [1.3, 0.62], rear: [-0.1, -0.1], belt: 1, roof: 1.62, w: 0.76, wr: 0.68, pillars: [] }),
    wheels: [1.2, -1.2], r: 0.32, front: 1.9, rear: -1.9, grille: [0.8, 0.12, 0.62], lamp: [0.58, 0.72, 0.28, 0.2], tail: [0.75, 0.95, 0.12, 0.4],
    doors: [0.95, 0.0, -1.05], handles: [0.14, -0.2], mirror: [1.0, 1.05],
    extras: [
      [loft([[-1.88, 0.98, 1.8, 0.79], [-1.8, 0.98, 1.86, 0.83], [-0.1, 0.98, 1.87, 0.83], [0.3, 1.5, 1.84, 0.76], [0.58, 1.58, 1.72, 0.7]],
        [[1, 0], [1, 0.5], [0.96, 0.86], [0.86, 0.98], [0.4, 1], [0, 1]]), WHITE, GLOSS.paint],
      [block(0.012, 1.35, 0.01, 0, 1.12, -1.905), '#17181a', GLOSS.dull],
      ...[-0.38, 0.38].map((x) => [block(0.52, 0.36, 0.02, x, 1.48, -1.893), GLASS, GLOSS.glass]),
      ...[-0.835, 0.835].map((x) => [block(0.012, 0.03, 1.3, x, 1.2, -0.75), TRIM, GLOSS.dull]),
    ],
  }),
  // Camioneta de doble cabina con la caja abierta.
  pickup: () => car({
    body: [[-0.72, 0.36, 1.1, 0.83], [0.4, 0.34, 1.1, 0.84], [1.05, 0.35, 1.06, 0.84], [1.62, 0.37, 1, 0.81], [1.85, 0.41, 0.9, 0.75], [1.9, 0.46, 0.78, 0.68]],
    cab: cabin({ front: [0.95, 0.36], rear: [-0.72, -0.6], belt: 1.08, roof: 1.6, w: 0.75, wr: 0.61, pillars: [[-0.08, 0.08]] }),
    wheels: [1.2, -1.22], r: 0.37, w: 0.84, front: 1.9, rear: -1.9, grille: [0.8, 0.2, 0.78], lamp: [0.6, 0.86, 0.28, 0.13], tail: [0.75, 0.92, 0.12, 0.28],
    doors: [0.74, -0.08, -0.7], handles: [0.08, -0.56], mirror: [0.76, 1.1], cladding: true,
    extras: [
      ...[-0.79, 0.79].map((x) => [block(0.1, 0.74, 1.2, x, 0.73, -1.29), WHITE, GLOSS.paint]),
      [block(1.66, 0.62, 0.07, 0, 0.79, -1.86), WHITE, GLOSS.paint], [block(1.5, 0.05, 1.12, 0, 0.72, -1.28), '#2c2e30', GLOSS.dull],
      ...[-0.79, 0.79].map((x) => [block(0.12, 0.03, 1.2, x, 1.11, -1.29), TRIM, GLOSS.dull]),
      ...[-0.6, 0.6].map((x) => [bar([x, 1.1, -0.78], [x * 0.92, 1.6, -0.78], 0.05), RIM, GLOSS.metal]),
      [bar([-0.56, 1.6, -0.78], [0.56, 1.6, -0.78], 0.05), RIM, GLOSS.metal],
    ],
  }),
  // Taxi: berlina blanca con el módulo del techo y su luz verde.
  taxi: () => sedan([[block(0.46, 0.12, 0.16, 0, 1.51, -0.3), '#f2f3f0', GLOSS.dull], [block(0.12, 0.09, 0.17, -0.28, 1.5, -0.3), '#2fc25a', GLOSS.dull]]),
};
export const CAR_TYPE_IDS = Object.keys(CAR_TYPES);

// Junta las piezas en una malla. Las luces van al final, primero las delanteras: el sombreador enciende las que
// llevan lampEmission, y las traseras además al frenar.
export function assemble({ parts, front, rear }) {
  const all = [...parts, ...front, ...rear];
  const total = all.reduce((n, [g]) => n + g.attributes.position.count, 0);
  const position = new Float32Array(total * 3), normal = new Float32Array(total * 3), color = new Float32Array(total * 3);
  const emission = new Float32Array(total * 3), rearLamp = new Float32Array(total), gloss = new Float32Array(total), axle = new Float32Array(total * 2), index = [];
  const c = new THREE.Color();
  let at = 0;
  all.forEach(([g, tone, shine, spin], k) => {
    const count = g.attributes.position.count, lit = k >= parts.length;
    position.set(g.attributes.position.array, at * 3);
    normal.set(g.attributes.normal.array, at * 3);
    c.set(tone);
    for (let i = 0; i < count; i++) {
      c.toArray(color, (at + i) * 3);
      if (lit) c.toArray(emission, (at + i) * 3);
      gloss[at + i] = shine;
      if (spin) axle.set(spin, (at + i) * 2);
    }
    if (k >= parts.length + front.length) rearLamp.fill(1, at, at + count);
    if (g.index) for (const i of g.index.array) index.push(at + i);
    else for (let i = 0; i < count; i++) index.push(at + i);
    at += count;
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3));
  geometry.setAttribute('lampEmission', new THREE.BufferAttribute(emission, 3));
  geometry.setAttribute('rearLamp', new THREE.BufferAttribute(rearLamp, 1));
  geometry.setAttribute('gloss', new THREE.BufferAttribute(gloss, 1));
  geometry.setAttribute('axle', new THREE.BufferAttribute(axle, 2));
  return geometry;
}

// Chapa y cristales que reflejan el cielo (el color de cada coche sólo tiñe la chapa, no faros ni matrículas), y faros que se encienden de noche. lamps: { value } de 0 a 1.
export function carPaint(material, lamps) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.nightLamps = lamps;
    shader.vertexShader = 'attribute vec2 axle; attribute float roll;\n' + 'attribute vec3 lampEmission; attribute float rearLamp; attribute float brakeLamp; attribute float gloss; varying vec3 vLampEmission; varying float vBrake; varying float vGloss;\n' +
      shader.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvLampEmission = lampEmission; vBrake = brakeLamp * rearLamp; vGloss = gloss;\n#ifdef USE_INSTANCING_COLOR\n  if (abs(gloss - .55) > .01) vColor = color;\n#endif')
        // Ruedas: cada vértice gira roll radianes sobre su eje (radio y posición en axle).
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat rollC = axle.x > 0. ? cos(roll) : 1., rollS = axle.x > 0. ? sin(roll) : 0.; mat2 rollM = mat2(rollC, rollS, -rollS, rollC); objectNormal.yz = rollM * objectNormal.yz;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (axle.x > 0.) transformed.yz = rollM * (transformed.yz - axle) + axle;');
    shader.fragmentShader = 'uniform float nightLamps; varying vec3 vLampEmission; varying float vBrake; varying float vGloss;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += (nightLamps + 1.65 * vBrake) * vLampEmission;
        vec3 carEye = normalize(vViewPosition);
        vec3 carRay = inverseTransformDirection(reflect(-carEye, normal), viewMatrix);
        float carRim = 1. - clamp(dot(carEye, normal), 0., 1.);
        float carSky = smoothstep(-.04, .3, carRay.y);
        totalEmissiveRadiance += vGloss * (.05 + .5 * carRim * carRim * carRim) * cvSky.rgb * carSky;
        totalEmissiveRadiance += vGloss * cvSun.w * vec3(1., .9, .74) * pow(max(dot(carRay, cvSun.xyz), 0.), 140.) * .5;`);
  };
  return material;
}

// Autobús urbano de Cartagena: azul vivo, con la banda de lunas y el frontal en negro, a partir de fotos de la flota
// actual (sólo miradas). 10,1 × 2,42 m. Sin el nombre de la empresa.
// Un eje suelto del autobús, centrado en el origen para girarlo entero.
export const BUS_WHEEL = 0.48, BUS_AXLES = [-3.05, 3];
export function busAxle() {
  const spin = [-1, 1].flatMap((s) => wheel(s * 1.2, 0, BUS_WHEEL)).filter((part) => part[3]);
  for (const part of spin) { part[0].translate(0, -BUS_WHEEL, 0); part.length = 3; }
  return { parts: spin, front: [], rear: [] };
}

const BLUE = '#1691d0', NAVY = '#123a63', BLACK = '#12171b';
export function busParts() {
  const parts = [];
  const add = (g, tone, shine = GLOSS.dull) => parts.push([g, tone, shine]);
  const ring = [[0.97, 0], [1, 0.06], [1, 0.5], [0.99, 0.84], [0.95, 0.95], [0.84, 1], [0, 1.01]];
  add(loft([[-5.05, 0.42, 2.86, 1.12], [-4.95, 0.34, 2.93, 1.19], [-4.6, 0.32, 2.96, 1.21], [4.5, 0.32, 2.96, 1.21], [4.9, 0.33, 2.93, 1.18], [5.05, 0.4, 2.84, 1.1]], ring), BLUE, GLOSS.paint);
  for (const s of [-1, 1]) {
    // Lunas corridas, con sus montantes, y el cristal que baja junto al conductor.
    add(block(0.02, 1.02, 9.1, s * 1.213, 2.02, -0.1), BLACK, GLOSS.glass);
    add(block(0.02, 0.5, 1.5, s * 1.214, 1.42, 3.95), BLACK, GLOSS.glass);
    for (const z of [-3.55, -2.15, -0.75, 0.65, 2.05, 3.2]) add(block(0.012, 1, 0.035, s * 1.226, 2.02, z), '#39434a');
    // Trazo azul oscuro de la zaga y perfil inferior.
    add(block(0.015, 0.66, 2.3, s * 1.214, 1.05, -3.75), NAVY, GLOSS.paint);
    add(block(0.015, 0.1, 9.2, s * 1.212, 0.42, 0), '#1d2226');
    for (const z of BUS_AXLES) parts.push(...wheel(s * 1.2, z, BUS_WHEEL, '#101214').filter((part) => !part[3]));
    // Espejos colgados del techo.
    add(bar([s * 1.05, 2.75, 5.02], [s * 1.27, 2.62, 5.2], 0.05), BLACK);
    add(block(0.16, 0.4, 0.1, s * 1.28, 2.38, 5.2), BLACK, GLOSS.metal);
  }
  // Puertas del lado derecho (el de la acera): delantera, central doble.
  for (const [z, w] of [[4.12, 1.15], [0.35, 1.3]]) {
    add(block(0.02, 2.1, w, -1.222, 1.48, z), '#0e1316', GLOSS.glass);
    for (const d of [-w / 2, 0, w / 2]) add(block(0.02, 2.1, 0.045, -1.232, 1.48, z + d), '#2b3338');
  }
  // Frontal: luna panorámica, letrero, morro negro y matrícula.
  add(block(2.14, 1.42, 0.05, 0, 1.96, 5.05), BLACK, GLOSS.glass);
  add(block(2.1, 0.36, 0.06, 0, 2.86, 5.06), '#0c0f11');
  add(block(1.3, 0.2, 0.05, 0, 0.72, 5.05), BLACK, GLOSS.metal);
  add(block(0.52, 0.11, 0.02, 0, 0.52, 5.075), PLATE);
  for (const x of [-0.45, 0.5]) add(bar([x, 1.3, 5.085], [x + 0.62, 1.52, 5.085], 0.02), '#050607');
  // Trasera: luna, rejilla del motor y matrícula. En el techo, climatización y depósitos.
  add(block(1.9, 0.78, 0.04, 0, 2.22, -5.045), BLACK, GLOSS.glass);
  add(block(1.5, 0.6, 0.04, 0, 1.06, -5.045), '#1a2025');
  for (let y = 0.84; y < 1.3; y += 0.11) add(block(1.44, 0.025, 0.05, 0, y, -5.055), '#39424a');
  add(block(0.52, 0.11, 0.02, 0, 0.58, -5.065), PLATE);
  add(loft([[-1.9, 2.9, 3.12, 0.8], [-1.7, 2.9, 3.2, 0.86], [0.5, 2.9, 3.2, 0.86], [0.8, 2.9, 3.1, 0.8]]), '#dfe5e8');
  add(loft([[-4.5, 2.9, 3.08, 0.7], [-4.3, 2.9, 3.16, 0.78], [-2.6, 2.9, 3.16, 0.78], [-2.4, 2.9, 3.08, 0.7]]), BLUE, GLOSS.paint);
  const lights = (x, y, w, h, z, tone) => [-1, 1].map((s) => [block(w, h, 0.05, s * x, y, z), tone, GLOSS.dull]);
  return { parts, front: lights(0.84, 0.74, 0.3, 0.15, 5.05, '#fff6da'), rear: [...lights(0.96, 1.5, 0.12, 0.42, -5.05, '#e3201a'), ...lights(0.96, 0.95, 0.12, 0.3, -5.05, '#e3201a')] };
}
