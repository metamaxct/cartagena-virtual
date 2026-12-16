// Baterías de costa que faltaban, sobre sus plantas de OpenStreetMap y con lo que dicen las fichas del
// ITREM (Región de Murcia) y Wikipedia, más la vista aérea (solo mirada):
// - Santa Ana Acasamatada: fuerte de casamatas de mampostería sobre el saliente, con torreones redondos.
// - San Isidoro y Santa Florentina: casamatas enterradas en un cuerpo alargado paralelo a la costa.
// - Santa Ana Complementaria (1888): dos emplazamientos cerrados por muros; sin piezas (los Krupp se fueron
//   a Tarifa en 1941).
// - General Ordóñez: fila de asentamientos abiertos entre traveses sobre la cresta, sin piezas.
// - La Parajola (1926): cuatro asentamientos redondos, desartillada en 1994, y sus depósitos y cuarteles
//   de estilo historicista con cornisa de gola egipcia.
// Alturas y huecos son aproximados.
import * as THREE from '../vendor/three.module.js';
import { box, cap, centroid, edgesOf, lathe, mesher, noise, quad, shade } from './landmarks-kit.js';

const STONE = '#c3a57b';
const EARTH = '#a39167';
const CONCRETE = '#bdb5a5';
const RENDER = '#d8b98a';

export const BATERIAS = {
  acasamatada: { id: 'w223134602', kind: 'fort', height: 7, towers: 2 },
  isidoro: { id: 'w223135362', kind: 'fort', height: 6 },
  complementaria: { id: 'w1076250775', kind: 'pits', pits: 2 },
  ordonez: { id: 'w223273866', kind: 'line' },
};
export const PARAJOLA_PITS = ['w148054079', 'w148054090', 'w148054088', 'w148054117'];
export const PARAJOLA_HOUSES = ['w148054087', 'w148054095', 'w148054096', 'w148054102', 'w148054104', 'w148054107', 'w148054109', 'w148054114', 'w148054116'];

export function bateriasBuildings(world) {
  const ids = new Set([...Object.values(BATERIAS).map((b) => b.id), ...PARAJOLA_PITS, ...PARAJOLA_HOUSES]);
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (ids.has(b.id)) out.add(i); });
  return out;
}
const byId = (world, id) => world.data.buildings.find((b) => b.id === id);

// Muro vertical de un contorno, del suelo (algo enterrado) hasta top, con tono de sillarejo que varía.
function walls(m, world, ring, top, col) {
  for (const e of edgesOf(ring)) {
    const ga = world.heightAt(...e.a) - 1.5, gb = world.heightAt(...e.b) - 1.5;
    if (Math.max(ga, gb) > top) continue;
    quad(m, [e.a[0], ga, e.a[1]], [e.b[0], gb, e.b[1]], [e.b[0], top, e.b[1]], [e.a[0], top, e.a[1]], shade(col, 0.9 + 0.15 * noise(e.a[0], e.a[1])));
  }
}
// El lado que mira a terreno más bajo (al mar): ahí van troneras y piezas.
const seaward = (world, e, top) => world.heightAt(e.mid[0] + e.out[0] * 14, e.mid[1] + e.out[1] * 14) < top - 4;

function fort(m, world, ring, { height, towers = 0 }) {
  const ground = ring.map(([x, z]) => world.heightAt(x, z)).sort((a, b) => a - b);
  const top = ground[Math.floor(ground.length / 2)] + height;
  walls(m, world, ring, top, STONE);
  // Cordón y parapeto corrido; cubierta de tierra de las casamatas.
  for (const e of edgesOf(ring)) {
    box(m, e.f, 0, e.len, top - 0.5, top - 0.2, 0, 0.35, shade(STONE, 1.08));
    box(m, e.f, 0, e.len, top, top + 1.1, -1.2, 0, shade(STONE, 0.95));
    if (!seaward(world, e, top)) continue;
    for (let s = 3; s < e.len - 2; s += 5.5) box(m, e.f, s, s + 1.1, top - 3.6, top - 2.4, 0.01, 0.05, '#2b2622');
  }
  cap(m, ring, top + 0.02, EARTH);
  // Torreones redondos en los vértices más salientes hacia el mar.
  const c = centroid(ring);
  const far = [...ring].sort((a, b) => Math.hypot(b[0] - c[0], b[1] - c[1]) - Math.hypot(a[0] - c[0], a[1] - c[1]));
  const picked = [];
  for (const p of far) {
    if (picked.length >= towers) break;
    if (picked.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 30)) continue;
    picked.push(p);
  }
  for (const [x, z] of picked) {
    const g = world.heightAt(x, z) - 1.5;
    lathe(m, x, z, [[5, g], [4.6, top + 0.8], [4.8, top + 1], [4.8, top + 2], [0, top + 2]], 16, STONE);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      box(m, { at: (s, y, t) => [x + Math.sin(a) * (4.82 + t) + Math.cos(a) * s, y, z + Math.cos(a) * (4.82 + t) - Math.sin(a) * s] }, -0.5, 0.5, top - 2.2, top - 1.2, 0, 0.04, '#2b2622');
    }
  }
  for (const [x, z] of [c, ...ring.filter((_, i) => i % 2 === 0)]) world.addObstacle(x, z, 4);
  return top;
}

// Asentamiento redondo de pieza, vacío: foso circular con su anillo de pivote y el parapeto delante.
function pit(m, world, x, z, r, facing) {
  const g = world.heightAt(x, z);
  lathe(m, x, z, [[r + 2.2, g - 1], [r + 2.2, g + 1.1], [r, g + 1.1], [r, g - 0.6], [0, g - 0.6]], 20, CONCRETE);
  lathe(m, x, z, [[1.6, g - 0.58], [1.6, g - 0.3], [1.1, g - 0.3], [1.1, g - 0.58]], 16, '#6f6a62');
  // Parapeto curvo hacia el mar.
  for (let k = -3; k < 3; k++) {
    const a0 = facing + (k / 6) * 1.6, a1 = facing + ((k + 1) / 6) * 1.6;
    const p = (a, rr) => [x + Math.sin(a) * rr, z + Math.cos(a) * rr];
    const [ax, az] = p(a0, r + 2.2), [bx, bz] = p(a1, r + 2.2);
    quad(m, [ax, g + 1.1, az], [bx, g + 1.1, bz], [bx, g + 2.3, bz], [ax, g + 2.3, az], CONCRETE);
  }
}

function seaFacing(world, x, z) {
  let best = 0, low = Infinity;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const h = world.heightAt(x + Math.sin(a) * 40, z + Math.cos(a) * 40);
    if (h < low) { low = h; best = a; }
  }
  return best;
}

function complementaria(m, world, ring) {
  const c = centroid(ring);
  const ground = Math.min(...ring.map(([x, z]) => world.heightAt(x, z)));
  walls(m, world, ring, ground + 2.2, STONE);
  cap(m, ring, ground + 2.2, shade(CONCRETE, 0.95));
  const face = seaFacing(world, ...c);
  const side = [Math.cos(face), -Math.sin(face)];
  for (const k of [-1, 1]) {
    const x = c[0] + side[0] * k * 5.5, z = c[1] + side[1] * k * 5.5;
    lathe(m, x, z, [[4.2, ground + 2.21], [4.2, ground + 2.25], [0, ground + 2.25]], 18, '#9d968a');
    lathe(m, x, z, [[1.4, ground + 2.26], [1.4, ground + 2.5], [0.9, ground + 2.5]], 14, '#6f6a62');
  }
  world.addObstacle(...c, 9);
}

// Línea de asentamientos de Ordóñez: el parapeto en franja con sus entrantes; las bahías entre traveses,
// rebajadas.
function ordonez(m, world, ring) {
  const ground = ring.map(([x, z]) => world.heightAt(x, z));
  const top = Math.max(...ground) + 1.2;
  walls(m, world, ring, top, CONCRETE);
  cap(m, ring, top, shade(EARTH, 1.05));
  const xs = ring.map((p) => p[0]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const zOf = (x) => { const near = ring.filter((p) => Math.abs(p[0] - x) < 12); return near.reduce((s, p) => s + p[1], 0) / near.length; };
  for (let x = x0 + 8; x < x1 - 4; x += 32) {
    const z = zOf(x) - 2;
    lathe(m, x, z, [[3.4, top + 0.01], [3.4, top + 0.05], [0, top + 0.05]], 16, '#a19a8d');
    lathe(m, x, z, [[1.2, top + 0.06], [1.2, top + 0.3], [0.8, top + 0.3]], 12, '#6f6a62');
  }
  for (let x = x0; x < x1; x += 10) world.addObstacle(x, zOf(x), 4);
}

// Casa de la Parajola: revoco ocre, zócalo, cornisa en gola (moldura volada como en los templos egipcios).
function parajolaHouse(m, world, ring) {
  const g = Math.max(...ring.map(([x, z]) => world.heightAt(x, z)));
  const top = g + 4.2;
  walls(m, world, ring, top, RENDER);
  for (const e of edgesOf(ring)) {
    box(m, e.f, 0, e.len, g - 0.5, g + 0.7, 0, 0.15, shade(RENDER, 0.82));
    // Gola: banda inclinada hacia fuera y listel encima.
    quad(m, e.f.at(0, top - 0.6, 0), e.f.at(e.len, top - 0.6, 0), e.f.at(e.len, top + 0.3, 0.7), e.f.at(0, top + 0.3, 0.7), shade(RENDER, 1.06));
    box(m, e.f, 0, e.len, top + 0.3, top + 0.55, 0, 0.75, shade(RENDER, 0.92));
    for (let s = 2.5; s < e.len - 2; s += 4) box(m, e.f, s, s + 1, g + 1.2, g + 2.6, 0.01, 0.05, '#3a332c');
  }
  cap(m, ring, top + 0.3, '#b9a98c');
  world.addObstacle(...centroid(ring), 5);
}

export function buildBaterias(world) {
  const group = new THREE.Group();
  group.name = 'Baterías de costa';
  const m = mesher(1);
  let built = 0;
  for (const spec of Object.values(BATERIAS)) {
    const b = byId(world, spec.id);
    if (!b) continue;
    if (spec.kind === 'fort') fort(m, world, b.p, spec);
    else if (spec.kind === 'pits') complementaria(m, world, b.p);
    else ordonez(m, world, b.p);
    built++;
  }
  for (const id of PARAJOLA_PITS) {
    const b = byId(world, id);
    if (!b) continue;
    const [x, z] = centroid(b.p);
    pit(m, world, x, z, 6.5, seaFacing(world, x, z));
    world.addObstacle(x, z, 7);
    built++;
  }
  for (const id of PARAJOLA_HOUSES) {
    const b = byId(world, id);
    if (b) { parajolaHouse(m, world, b.p); built++; }
  }
  group.userData = { built };
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'baterías';
  group.add(mesh);
  return group;
}
