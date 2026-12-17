// Dique seco de Navantia (OSM, relación 14229030, dock=drydock): el foso vacío con las gradas escalonadas de
// sus costados, la punta hacia poniente, el barco-puerta contra el muelle, picaderos en el fondo y bolardos en
// el borde. Lo de fuera de OSM (número de gradas, fondo, picaderos) se ha tomado de la vista aérea de Google
// Maps, solo mirada; medidas a ojo.
//
// El fondo queda por debajo del mar: el relieve se ahonda bajo el foso, el mar no se pinta dentro (sea.js
// descarta los píxeles con dryDockGLSL) y para el juego es agua, así que nadie entra a pie ni en coche; el
// barco-puerta lleva obstáculos para que tampoco entren las barcas.
import * as THREE from '../vendor/three.module.js';
import { box, cap, edgesOf, frame, inset, mesher, quad, lathe } from './landmarks-kit.js';
import { pointInRing } from './world.js';
import { NAVANTIA_CRANES } from './navantia.js';

export const DRY_DOCK = [[-760.6, 401.2], [-917.5, 439.9], [-930.6, 441.6], [-957.8, 441.7], [-961.4, 436.1],
  [-942.4, 422.9], [-910.5, 410.7], [-768.1, 373.3]];
// Borde del barco-puerta: el tramo de costa entre el último vértice y el primero.
const GATE = [DRY_DOCK[7], DRY_DOCK[0]];
const RIM = 0.8;
const FLOOR = -8.5;
// Gradas: retranqueo y cota de cada escalón, del borde al fondo.
const STEPS = [[0, -1.2], [1.4, -2.8], [2.8, -4.4], [4.2, -6.0], [5.6, FLOOR]];
const CONCRETE = '#b9b5ab';
const TREAD = '#c8c3b6';
const WALLS = '#a49f95';

export const inDryDock = (x, z) => pointInRing(x, z, DRY_DOCK);

// Prueba de polígono para el shader del mar (vértices escritos uno a uno: GLSL ES 1.0 no admite tablas constantes).
export const dryDockGLSL = `
bool dryDock(vec2 p) {
  bool inside = false;
${DRY_DOCK.map((a, i) => {
    const b = DRY_DOCK[(i + 1) % DRY_DOCK.length];
    const f = (v) => v.toFixed(1);
    return `  if (((${f(a[1])} > p.y) != (${f(b[1])} > p.y)) && (p.x < (${f(b[0])} - ${f(a[0])}) * (p.y - ${f(a[1])}) / (${f(b[1])} - ${f(a[1])}) + ${f(a[0])})) inside = !inside;`;
  }).join('\n')}
  return inside;
}`;

function edgeDistance(x, z, ring) {
  let best = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

// Ahonda el relieve bajo el foso y hasta 2,5 m fuera de su borde, para que la rejilla de 5 m no asome por
// encima de las gradas; la albardilla del borde tapa el escalón que queda fuera.
export function prepareDiqueSeco(map) {
  const { x0, z0, step, nx, nz, h } = map.terrain;
  const xs = DRY_DOCK.map((p) => p[0]), zs = DRY_DOCK.map((p) => p[1]);
  for (let j = 0; j < nz; j++) {
    const z = z0 + j * step;
    if (z < Math.min(...zs) - 6 || z > Math.max(...zs) + 6) continue;
    for (let i = 0; i < nx; i++) {
      const x = x0 + i * step;
      if (x < Math.min(...xs) - 6 || x > Math.max(...xs) + 6) continue;
      if (inDryDock(x, z) || edgeDistance(x, z, DRY_DOCK) < 2.5) h[j * nx + i] = Math.min(h[j * nx + i], FLOOR * 10);
    }
  }
}

export function buildDiqueSeco(world) {
  const m = mesher(2);
  const rings = STEPS.map(([d]) => (d ? inset(DRY_DOCK, d) : DRY_DOCK));
  // Paredes y huellas de cada grada.
  let top = RIM;
  rings.forEach((ring, k) => {
    const y = STEPS[k][1];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      quad(m, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], WALLS);
      const next = rings[k + 1];
      if (next) {
        const c = next[(i + 1) % ring.length], d = next[i];
        quad(m, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], k % 2 ? TREAD : CONCRETE);
      }
    }
    top = y;
  });
  cap(m, rings.at(-1), FLOOR, '#9c978c');

  // Albardilla: el borde de hormigón, 8 m hacia fuera (tapa la rejilla ahondada), salvo por el lado del barco-puerta.
  const outer = inset(DRY_DOCK, -8);
  for (let i = 0; i < DRY_DOCK.length; i++) {
    if (i === DRY_DOCK.length - 1) continue;
    const a = DRY_DOCK[i], b = DRY_DOCK[i + 1], c = outer[i + 1], d = outer[i];
    quad(m, [a[0], RIM + 0.04, a[1]], [b[0], RIM + 0.04, b[1]], [c[0], RIM + 0.04, c[1]], [d[0], RIM + 0.04, d[1]], '#aeaaa0');
    box(m, frame(a, ...(() => { const e = edgesOf(DRY_DOCK)[i]; return [e.along, e.out]; })()), 0, Math.hypot(b[0] - a[0], b[1] - a[1]), RIM, RIM + 0.22, 0, 0.4, '#d2cec4');
  }

  // Picaderos a lo largo del eje y barco-puerta.
  const east = [(GATE[0][0] + GATE[1][0]) / 2, (GATE[0][1] + GATE[1][1]) / 2];
  const tip = [(DRY_DOCK[3][0] + DRY_DOCK[4][0]) / 2, (DRY_DOCK[3][1] + DRY_DOCK[4][1]) / 2];
  const L = Math.hypot(tip[0] - east[0], tip[1] - east[1]);
  const u = [(tip[0] - east[0]) / L, (tip[1] - east[1]) / L];
  const axis = frame(east, u, [-u[1], u[0]]);
  for (let s = 14; s < L - 26; s += 3.2) box(m, axis, s - 0.6, s + 0.6, FLOOR, FLOOR + 1.5, -0.7, 0.7, '#6d5a45');
  for (let s = 20; s < L - 40; s += 12) for (const t of [-5.5, 5.5]) box(m, axis, s - 0.5, s + 0.5, FLOOR, FLOOR + 1.1, t - 0.5, t + 0.5, '#6d5a45');
  const gate = frame(GATE[0], ...(() => {
    const len = Math.hypot(GATE[1][0] - GATE[0][0], GATE[1][1] - GATE[0][1]);
    const along = [(GATE[1][0] - GATE[0][0]) / len, (GATE[1][1] - GATE[0][1]) / len];
    return [along, [along[1], -along[0]]];
  })());
  const gateLen = Math.hypot(GATE[1][0] - GATE[0][0], GATE[1][1] - GATE[0][1]);
  box(m, gate, -0.6, gateLen + 0.6, FLOOR, RIM + 0.4, -2.2, 2.2, '#56606a');
  box(m, gate, -0.6, gateLen + 0.6, RIM + 0.4, RIM + 0.55, -2.3, 2.3, '#8a4b3b');
  for (let s = 0; s <= gateLen; s += 2) box(m, gate, s - 0.04, s + 0.04, RIM + 0.55, RIM + 1.6, 2.1, 2.2, '#d7d8d2');
  box(m, gate, 0, gateLen, RIM + 1.55, RIM + 1.62, 2.08, 2.22, '#d7d8d2');
  for (let s = 1; s < gateLen; s += 2.5) world.addObstacle(...gate.at(s, 0, 0).filter((_, k) => k !== 1), 2.4);

  // Las grúas del borde (las dibuja arsenal.js) frenan el coche por sus patas.
  for (const c of NAVANTIA_CRANES.slice(-2)) world.addObstacle(c.x, c.z, 3.2);

  // Bolardos en el borde.
  for (const { a, len, along, out } of edgesOf(DRY_DOCK).slice(0, -1)) {
    for (let s = 6; s < len - 3; s += 14) {
      const x = a[0] + along[0] * s + out[0] * 1.2, z = a[1] + along[1] * s + out[1] * 1.2;
      lathe(m, x, z, [[0.22, RIM], [0.18, RIM + 0.55], [0.26, RIM + 0.65], [0, RIM + 0.7]], 8, '#2f3437');
    }
  }

  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Dique seco de Navantia';
  const group = new THREE.Group();
  group.name = 'Dique seco de Navantia';
  group.add(mesh);
  return group;
}
