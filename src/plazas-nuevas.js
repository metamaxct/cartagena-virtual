// Plaza de la Universidad (frente al Antiguo Cuartel de Antigones y el CIM) y Plaza Juan XXIII
// (explanada peatonal junto a la dársena de botes y el Museo de Artillería).
// Son plazas urbanas sin referencia fotográfica buena: pavimento, parterres, plátanos, bancos y
// farolas plausibles. Las posiciones salen de los polígonos de OpenStreetMap.
import * as THREE from '../vendor/three.module.js';
import { box, frame, lathe, mesher, noise, ringDistance } from './landmarks-kit.js';
import { pavedForecourt } from './street-paving.js';
import { portStoneTexture } from './port-plaza.js';
import { pointInRing } from './world.js';

const STONE = '#c9bfae';
const STONE_DARK = '#b3a893';
const KERB = '#d8d0c0';
const SOIL = '#6c7552';
const IRON = '#3b3c38';
const WOOD = '#7a6a55';

// Plaza de la Universidad: el hueco que rodean las tres calles en U de OSM (x 314-354, z -616/-662).
export const UNIVERSITY_SQUARE = [[319.5, -621.5], [348.5, -622.3], [348.2, -657], [319, -656.5]];
// Plaza Juan XXIII: el área peatonal de OSM (la «plaza» alargada junto a la dársena).
export const JUAN_SQUARE = [[-252.8, -534.6], [-257.5, -539.6], [-255.9, -543], [-256.3, -546.6], [-255.6, -557],
  [-235.5, -555], [-218.5, -583.5], [-220.8, -588.5], [-220.7, -590.2], [-220.4, -592.1], [-197.3, -588.8],
  [-197.9, -586.7], [-201.2, -569.8], [-191.5, -552.1], [-195.5, -550.5], [-198.5, -547.5], [-199.6, -545.2],
  [-200.2, -541.3], [-199.3, -537.3], [-197.4, -534.3], [-193.9, -531.8], [-196.1, -522.6], [-198.8, -522.4],
  [-200.9, -521.9], [-203.6, -520.9], [-205.7, -519.6], [-207.8, -517.8], [-209.1, -516.2], [-210.5, -514],
  [-211.5, -511.7], [-212.3, -508.3], [-212.3, -505.6], [-211.7, -502.4], [-211, -500.3], [-209.6, -497.8],
  [-208.1, -496], [-206.3, -494.3], [-204.6, -493.1], [-202.6, -492.1], [-200.2, -491.3], [-197.6, -490.9],
  [-195.5, -490.8], [-193.4, -491.1], [-191, -491.7], [-189.1, -492.6], [-186.9, -493.9], [-183.6, -496.5],
  [-176.4, -495.2], [-177.3, -490.5], [-180.2, -490.8], [-182.2, -490.5], [-180.9, -485.8], [-195.8, -461],
  [-273.5, -518.7], [-258.8, -530]];

const inUniversity = (x, z) => pointInRing(x, z, UNIVERSITY_SQUARE);
const inJuan = (x, z) => pointInRing(x, z, JUAN_SQUARE);
export const plazasNuevasManageTrees = (x, z) => inUniversity(x, z) || inJuan(x, z);

// Visto en Street View (2014): en Juan XXIII hay quioscos rojos en hilera y puestos de flores con
// toldo rojo; en la Universidad, palmeras dentro de los parterres. Posiciones aproximadas.
export const KIOSKS = [[-246, -510], [-240.8, -506.2], [-235.6, -502.4]];
// En la misma hilera que los quioscos, en la mediana peatonal entre las dos calles de la plaza.
export const FLOWER_STALLS = [[-251.2, -513.8], [-230.4, -498.6]];
const AXIS = Math.atan2(-0.59, 0.806);
const PLANTER_PALMS = [[326, -633], [326, -645], [342, -633], [342, -645]];

// Árboles de cada plaza: se calculan una vez, con rejilla y sin pisar calzadas.
let cache;
function layout(world) {
  if (cache?.world === world) return cache;
  const onStreet = (x, z, r) => {
    const hit = world.nearestRoad(x, z, 2);
    return hit && hit.road.k !== 'pedestrian' && hit.road.k !== 'footway' && hit.d < r;
  };
  const grid = (ring, step, margin, street, offset = [0, 0]) => {
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
    const out = [];
    for (let x = Math.min(...xs) + offset[0]; x < Math.max(...xs); x += step) {
      for (let z = Math.min(...zs) + offset[1]; z < Math.max(...zs); z += step) {
        if (pointInRing(x, z, ring) && ringDistance(x, z, ring) > margin && !onStreet(x, z, street) && !world.buildingAt(x, z)) out.push([x, z]);
      }
    }
    return out;
  };
  const trees = [
    ...grid(UNIVERSITY_SQUARE, 11, 3.5, 0).filter((p, i) => i % 2 === 0 || Math.abs(p[0] - 334) > 6),
    ...grid(JUAN_SQUARE, 9.5, 3, 5.5, [3, 2]),
  ].filter(([x, z]) => ![...KIOSKS, ...FLOWER_STALLS].some(([a, b]) => Math.hypot(x - a, z - b) < 6)
    && !PLANTER_PALMS.some(([a, b]) => Math.hypot(x - a, z - b) < 6))
    .map(([x, z]) => ({ x, z }));
  const treeAt = (x, z, r) => trees.some((t) => Math.hypot(t.x - x, t.z - z) < r);
  // Bancos y farolas por los bordes, a medio camino entre árboles.
  const edge = (ring, step, inset) => {
    const out = [];
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 6) return;
      const ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
      for (let s = step / 2; s < len - 2; s += step) {
        // normal hacia dentro (los anillos de OSM vienen con cualquier sentido: se prueba).
        let nx = uz, nz = -ux;
        const px = a[0] + ux * s, pz = a[1] + uz * s;
        if (!pointInRing(px + nx * 1.5, pz + nz * 1.5, ring)) { nx = -nx; nz = -nz; }
        const x = px + nx * inset, z = pz + nz * inset;
        if (pointInRing(x, z, ring) && !onStreet(x, z, 4) && !world.buildingAt(x, z) && !treeAt(x, z, 2.2)) out.push({ x, z, turn: Math.atan2(-nx, -nz) });
      }
    });
    return out;
  };
  const universityEdge = edge(UNIVERSITY_SQUARE, 13, 2.2);
  const juanEdge = edge(JUAN_SQUARE, 16, 2.6).filter((_, i) => i % 2 === 0);
  cache = { world, trees, benches: [...universityEdge, ...juanEdge], lamps: [...edge(UNIVERSITY_SQUARE, 13, 0.9), ...edge(JUAN_SQUARE, 16, 1.0)].filter((_, i) => i % 2 === 1) };
  return cache;
}

// Arbolado para el motor de mobiliario: plátanos (árbol corriente) y alguna palmera datilera.
export function plazasNuevasTrees(world) {
  return [...PLANTER_PALMS.map(([x, z]) => ({ x, z, kind: 'date', palm: true, scale: 0.75 })), ...layout(world).trees.map(({ x, z }, i) => (i % 5 === 3
    ? { x, z, kind: 'date', palm: true, scale: 0.8 + 0.25 * noise(z, x) }
    : { x, z, scale: 1.05 + 0.4 * noise(x, z) }))];
}

function bench(m, world, x, z, turn) {
  const f = frame([x, z], [Math.cos(turn), -Math.sin(turn)], [Math.sin(turn), Math.cos(turn)]);
  const y = world.heightAt(x, z) + 0.1;
  const half = 0.95;
  for (const s of [-half + 0.2, half - 0.2]) box(m, f, s - 0.07, s + 0.07, y, y + 0.46, -0.24, 0.22, IRON);
  for (const t of [-0.2, -0.07, 0.06, 0.19]) box(m, f, -half, half, y + 0.44, y + 0.5, t - 0.05, t + 0.05, WOOD);
  for (const h of [0.66, 0.8]) box(m, f, -half, half, y + h, y + h + 0.1, -0.3, -0.25, WOOD);
  world.addObstacle(x, z, 0.8);
}

function lamp(m, world, x, z) {
  const y = world.heightAt(x, z) + 0.1;
  lathe(m, x, z, [[0.2, y], [0.14, y + 0.35], [0.07, y + 0.6], [0.06, y + 4.6], [0.2, y + 4.7], [0.2, y + 5.1], [0, y + 5.2]], 8, IRON);
  world.addObstacle(x, z, 0.3);
}

// Parterre rectangular con ribete de piedra.
function planter(m, world, cx, cz, w, d, turn = 0) {
  const f = frame([cx, cz], [Math.cos(turn), -Math.sin(turn)], [Math.sin(turn), Math.cos(turn)]);
  const y = world.heightAt(cx, cz) + 0.1;
  box(m, f, -w / 2, w / 2, y, y + 0.4, -d / 2, d / 2, KERB);
  box(m, f, -w / 2 + 0.2, w / 2 - 0.2, y + 0.38, y + 0.46, -d / 2 + 0.2, d / 2 - 0.2, SOIL);
  world.addObstacle(cx, cz, Math.min(w, d) / 2 + 0.2);
}

function kiosk(m, world, x, z) {
  const f = frame([x, z], [Math.cos(AXIS), -Math.sin(AXIS)], [Math.sin(AXIS), Math.cos(AXIS)]);
  const y = world.heightAt(x, z) + 0.1;
  box(m, f, -1.8, 1.8, y, y + 2.6, -1.2, 1.2, '#8e2f27');
  box(m, f, -2.05, 2.05, y + 2.6, y + 2.85, -1.5, 1.5, '#b23a2e');
  for (const t of [-1.22, 1.22]) box(m, f, -1.2, 1.2, y + 1.05, y + 2.15, t - 0.02, t + 0.02, '#2f3a40');
  for (const s of [-1.1, 0, 1.1]) world.addObstacle(...[f.at(s, 0, 0)[0], f.at(s, 0, 0)[2]], 1.2);
}

// Puesto de flores: mostrador, cubos con flores y toldo rojo sobre dos postes.
function stall(m, world, x, z) {
  const f = frame([x, z], [Math.cos(AXIS), -Math.sin(AXIS)], [Math.sin(AXIS), Math.cos(AXIS)]);
  const y = world.heightAt(x, z) + 0.1;
  box(m, f, -1.9, 1.9, y, y + 0.75, -0.6, 0.6, '#d9d3c4');
  const blooms = ['#c9384a', '#e6b32e', '#8a4aa0', '#f0eee6', '#d66a2b'];
  for (let i = 0; i < 9; i++) {
    const s = -1.6 + i * 0.4;
    box(m, f, s - 0.14, s + 0.14, y + 0.75, y + 1.0, -0.2, 0.2, '#4f6b3a');
    box(m, f, s - 0.17, s + 0.17, y + 1.0, y + 1.22, -0.23, 0.23, blooms[i % blooms.length]);
  }
  for (const s of [-2, 2]) box(m, f, s - 0.04, s + 0.04, y, y + 2.45, -0.75, -0.67, IRON);
  box(m, f, -2.2, 2.2, y + 2.4, y + 2.55, -1.0, 1.0, '#a5261f');
  for (const s of [-1.2, 0, 1.2]) world.addObstacle(f.at(s, 0, 0)[0], f.at(s, 0, 0)[2], 0.9);
}

export function buildNewPlazas(world) {
  const group = new THREE.Group();
  group.name = 'Plaza de la Universidad y Plaza Juan XXIII';
  const m = mesher();
  const walk = mesher(1.43);
  const noStreet = () => false;
  // La de Juan XXIII va casi a ras de suelo (3 cm) para que sus calles de servicio queden por encima.
  pavedForecourt(walk, world, JUAN_SQUARE, [-232, -515], 110, (i, j) => (noise(j, i) > 0.6 ? STONE_DARK : '#bfa79a'), noStreet, 0.03);
  pavedForecourt(walk, world, UNIVERSITY_SQUARE, [334, -639], 40, (i, j) => (noise(i, j) > 0.55 ? STONE_DARK : STONE), noStreet, 0.1);
  const { trees, benches, lamps } = layout(world);
  for (const { x, z } of trees) world.addObstacle(x, z, 0.6);
  for (const { x, z, turn } of benches) bench(m, world, x, z, turn);
  for (const { x, z } of lamps) lamp(m, world, x, z);
  for (const [x, z] of KIOSKS) kiosk(m, world, x, z);
  for (const [x, z] of FLOWER_STALLS) stall(m, world, x, z);
  // Plaza de la Universidad: dos parterres largos a los lados del paseo central y una fuente baja.
  planter(m, world, 326, -639, 3.2, 20);
  planter(m, world, 342, -639, 3.2, 20);
  const pool = frame([334, -639], [1, 0], [0, 1]);
  const py = world.heightAt(334, -639) + 0.1;
  box(m, pool, -2.6, 2.6, py, py + 0.45, -2.6, 2.6, KERB);
  box(m, pool, -2.2, 2.2, py + 0.4, py + 0.43, -2.2, 2.2, '#4f7f95');
  lathe(m, 334, -639, [[0.3, py], [0.2, py + 0.5], [0.12, py + 1.3], [0.4, py + 1.4], [0, py + 1.5]], 10, '#b9b3a6');
  world.addObstacle(334, -639, 2.8);
  group.add(
    new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })),
    new THREE.Mesh(walk.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, map: portStoneTexture(), side: THREE.DoubleSide })),
  );
  return group;
}
