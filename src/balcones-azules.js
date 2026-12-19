// Calle Balcones Azules, entre la calle Honda y el Barrio del Foro Romano. Según Street View y la vista aérea
// (2026, solo mirados): enlosado de piedra gris azulada, cipreses delante de la valla de lamas verdes y amarillas
// del foro y, en el número 19, un pabellón bajo forrado de esas mismas lamas, con una pérgola y una lámina de agua.
// OSM lo trae como edificio (w1456103882) y el juego levantaba ahí un bloque de pisos dentro del yacimiento.
// Medidas, número de lamas y separación de los cipreses, a ojo.
import * as THREE from '../vendor/three.module.js';
import { box, cap, edgesOf, frame, lathe, mesher } from './landmarks-kit.js';
import { pavedForecourt } from './street-paving.js';

export const BALCONES_PAVILION = 'w1456103882';
export const SLAT_TONES = ['#4f8f3a', '#7fb23c', '#b5cc3c', '#3d7434', '#9cc44a', '#d4d84a'];
const NAME = /^Calle Balcones Azules$/;
const HALF = 4; // medio ancho del enlosado

export function balconesBuildings(world) {
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (b.id === BALCONES_PAVILION) out.add(i); });
  return out;
}

const streetLine = (world) => world.data.roads.find((r) => NAME.test(r.n ?? ''))?.p ?? null;

// Franja enlosada a lo largo del eje de la calle.
function band(line, half) {
  const left = [], right = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    left.push([p[0] + n[0] * half, p[1] + n[1] * half]);
    right.push([p[0] - n[0] * half, p[1] - n[1] * half]);
  });
  return left.concat(right.reverse());
}

// Cipreses al lado norte, delante de la valla de la cubierta del foro, cada 6 m.
const FORUM_CANOPY = 'w1456103878';
const inRing = (ring, x, z) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
};
export function balconesCypresses(world) {
  const line = streetLine(world);
  const canopy = world.data.buildings.find((b) => b.id === FORUM_CANOPY)?.p;
  if (!line || !canopy) return [];
  const out = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    let n = [-u[1], u[0]];
    if (n[1] > 0) n = [-n[0], -n[1]]; // hacia el norte (z más negativa)
    for (let s = 3; s < len - 2; s += 6) {
      const at = (t) => [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t];
      let edge = null;
      for (let t = 0; t < 8; t += 0.25) if (inRing(canopy, ...at(t))) { edge = t; break; }
      if (edge === null || edge < 2.2) continue;
      const p = at(edge - 0.9);
      if (world.buildingAt(...p)) continue;
      out.push(p);
    }
  }
  return out;
}

function cypress(m, world, [x, z], k) {
  const y = world.heightAt(x, z);
  const high = 6.5 + (k % 3) * 0.9;
  lathe(m, x, z, [[0.12, y], [0.12, y + 0.6], [0.75, y + 1], [0.85, y + high * 0.4], [0.6, y + high * 0.75], [0, y + high]], 8, k % 2 ? '#2f5226' : '#345a2a');
  world.addObstacle(x, z, 0.5);
}

// Pabellón de lamas: caja baja de hormigón claro forrada de lamas verticales de colores, con una pérgola de lamas
// que vuela hacia la calle.
function pavilion(m, world, ring) {
  const base = Math.min(...ring.map(([x, z]) => world.heightAt(x, z)));
  const top = base + 3.6;
  cap(m, ring, base + 0.08, '#8e98a0');
  cap(m, ring, top, '#d9d6cf');
  for (const e of edgesOf(ring)) {
    if (e.len < 0.3) continue;
    box(m, e.f, 0, e.len, base - 0.3, top, -0.3, 0, '#d6d2c8');
    for (let s = 0.1, k = 0; s < e.len - 0.05; s += 0.2, k++) {
      box(m, e.f, s, Math.min(e.len, s + 0.13), base, top + 0.25, 0.02, 0.1, SLAT_TONES[(k * 7 + e.i * 3) % SLAT_TONES.length]);
    }
    world.addObstacle(...e.mid, Math.min(4, e.len / 2));
  }
  // Pérgola sobre el lado más largo.
  const long = edgesOf(ring).reduce((a, b) => (b.len > a.len ? b : a));
  for (let s = 0.4, k = 0; s < long.len - 0.4; s += 0.35, k++) {
    box(m, long.f, s, s + 0.12, top + 0.35, top + 0.6, 0, 4.2, SLAT_TONES[(k * 5) % SLAT_TONES.length]);
  }
  for (const s of [0.6, long.len / 2, long.len - 0.6]) {
    box(m, long.f, s - 0.07, s + 0.07, base, top + 0.35, 3.9, 4.05, '#4a4d50');
    const [px, , pz] = long.f.at(s, 0, 4);
    world.addObstacle(px, pz, 0.3);
  }
}

export function buildBalconesAzules(world) {
  const m = mesher();
  const line = streetLine(world);
  if (line) {
    const ring = band(line, HALF);
    const mid = line[Math.floor(line.length / 2)];
    pavedForecourt(m, world, ring, mid, 80, (i, j) => ['#8d969c', '#959ea3', '#848d94', '#9aa2a6'][(i * 3 + j * 5) & 3], (r) => NAME.test(r.n ?? ''), 0.22);
  }
  const building = world.data.buildings.find((b) => b.id === BALCONES_PAVILION);
  if (building) pavilion(m, world, building.p);
  balconesCypresses(world).forEach((p, k) => cypress(m, world, p, k));
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Calle Balcones Azules';
  return mesh;
}
