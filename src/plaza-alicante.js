// Plaza de Alicante: glorieta partida por el paseo Alfonso XIII, que la cruza por el centro. Quedan dos isletas en
// media luna (norte y sur), con bordillo, arbustos tupidos y palmeras, como se ve en la vista aérea y en Street View
// (2026), sin copiar imágenes. Centro y radio salen del anillo de OSM; el número de arbustos y palmeras es aproximado.
import * as THREE from '../vendor/three.module.js';
import { box, cap, frame, lathe, mesher } from './landmarks-kit.js';

const CENTER = [947.9, -787.4];
const RADIUS = 17.6;          // borde interior de la calzada del anillo (radio 23,6 m menos media calzada) con holgura
const CHORDS = [-798.95, -776.8]; // bordes de las calzadas de Alfonso XIII que cruzan la glorieta, con 0,8 m de holgura

// Contorno de cada isleta: arco del círculo cerrado por la cuerda junto al paseo.
function island(side) {
  const chord = side < 0 ? CHORDS[0] : CHORDS[1];
  const dz = chord - CENTER[1];
  const half = Math.sqrt(RADIUS * RADIUS - dz * dz);
  const a0 = Math.atan2(dz, -half), a1 = Math.atan2(dz, half);
  const ring = [];
  // Recorre el arco por el lado de la isleta (lejos del centro).
  const from = a1, to = a0;
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    const p = [CENTER[0] + Math.cos(a) * RADIUS, CENTER[1] + Math.sin(a) * RADIUS];
    if ((p[1] - chord) * side >= -0.01) ring.push(p);
  }
  return ring;
}

const ISLANDS = [island(-1), island(1)];

const inside = (ring, x, z) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
};

export const plazaAlicanteIslands = () => ISLANDS.map((r) => r.map((p) => [...p]));
export const onPlazaAlicante = (x, z) => ISLANDS.some((r) => inside(r, x, z));

// Tres palmeras datileras por isleta, repartidas a lo largo de la media luna.
export function plazaAlicantePalms() {
  const out = [];
  for (const [k, side] of [[0, -1], [1, 1]]) {
    const chord = CHORDS[k];
    for (const [dx, f] of [[-7, 0.45], [0, 0.6], [7.5, 0.45]]) {
      const x = CENTER[0] + dx;
      const edge = CENTER[1] + side * Math.sqrt(RADIUS * RADIUS - dx * dx);
      out.push({ x, z: chord + (edge - chord) * f, kind: 'date', palm: true, scale: 0.9 + 0.08 * (k + (dx > 0 ? 1 : 0)) });
    }
  }
  return out;
}

const GREENS = ['#3f6a2e', '#4a7835', '#365f29', '#557f3a', '#6b8a3c'];

export function buildPlazaAlicante(world) {
  const m = mesher();
  for (const ring of ISLANDS) {
    const ys = ring.map(([x, z]) => world.heightAt(x, z));
    const y = Math.max(...ys);
    // Bordillo de hormigón por todo el contorno.
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.05) continue;
      const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      const f = frame(a, u, [-u[1], u[0]]);
      box(m, f, -0.05, len + 0.05, Math.min(...ys) - 0.4, y + 0.22, -0.15, 0.15, '#cfcbc2');
      for (let s = 0; s < len; s += .4) world.addObstacle(a[0] + u[0] * s, a[1] + u[1] * s, .23);
    }
    cap(m, ring, y + 0.2, '#6b5a40');
    // Arbustos tupidos en rejilla irregular, dejando libres los pies de las palmeras.
    let n = 0;
    for (let x = CENTER[0] - RADIUS; x < CENTER[0] + RADIUS; x += 1.6) {
      for (let z = CENTER[1] - RADIUS; z < CENTER[1] + RADIUS; z += 1.6) {
        const jx = x + ((n * 0.37) % 1) * 0.8, jz = z + ((n * 0.61) % 1) * 0.8;
        n++;
        if (!inside(ring, jx, jz)) continue;
        // A más de un metro del bordillo.
        if (ring.some(([px, pz]) => Math.hypot(px - jx, pz - jz) < 1.1)) continue;
        if(world.clearance && world.clearance.distance(jx,jz)<1.35)continue;
        const r = 0.8 + ((n * 0.29) % 1) * 0.5, hgt = 0.7 + ((n * 0.43) % 1) * 0.6;
        lathe(m, jx, jz, [[r, y + 0.2], [r * 0.95, y + 0.2 + hgt * 0.55], [r * 0.6, y + 0.2 + hgt * 0.9], [0, y + 0.2 + hgt]], 7, GREENS[n % GREENS.length]);
      }
    }
  }
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Plaza de Alicante';
  return mesh;
}
