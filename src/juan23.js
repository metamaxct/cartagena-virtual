// Parque de la Plaza Juan XXIII (la fuente, el estanque del recinto redondo, la dibuja ajustes-terreno.js).
// Parque: el polígono de OSM (way 320711255, en OSM «Parque Maestranza de Artillería»;
// Google lo rotula Plaza Juan XXIII). En la vista aérea va pavimentado, con un gran círculo de tierra vallado
// (la valla de OSM way 224164191), dos zonas de juegos (OSM: muelles, estructura, panel, columpios, tobogán)
// y los ficus monumentales junto a la segunda. Todo lo que no da OSM (medidas, colores) es a ojo; ninguna imagen
// pasa al juego. El monumento a San Isidoro ya lo pone memorials.js.
import * as THREE from '../vendor/three.module.js';
import { box, cap, frame, mesher } from './landmarks-kit.js';
import { pavedForecourt } from './street-paving.js';

const IRON = '#3b3c38';
const RUBBER = '#b5563f', SAND = '#d6bf93';
// Vértice inicial de cada área de OSM en data/cartagena.json, para quitarla del mapa genérico.
const PARK_KEY = [-201.2, -569.8];
// Círculo vallado: centro y radio sacados de la caja de la valla de OSM.
const CIRCLE = { c: [-145.5, -533.5], r: 13 };
const PLAY_1 = { c: [-175.5, -515.3], r: 3 };
const PLAY_2 = [[-115, -546], [-104.5, -546], [-104.5, -531], [-115, -531]];
// Ficus monumentales (Google los rotula junto a la segunda zona de juegos); posiciones a ojo.
const FICUS = [[-121, -521], [-107, -522.5], [-124.5, -541], [-118, -510]];
const PALMS = [0, 1, 2, 3, 4, 5].map((k) => [PLAY_1.c[0] + Math.cos(k * 1.05 + 0.3) * 8, PLAY_1.c[1] + Math.sin(k * 1.05 + 0.3) * 8]);

let park = null;
const same = (p, q) => Math.abs(p[0] - q[0]) < 0.05 && Math.abs(p[1] - q[1]) < 0.05;

export function prepareJuan23(map) {
  map.areas = map.areas.filter((a) => {
    if (a.k === 'park' && same(a.p[0], PARK_KEY)) { park = a.p; return false; }
    return true;
  });
}

export const juan23ManagesTrees = (x, z) => Math.hypot(x - CIRCLE.c[0], z - CIRCLE.c[1]) < CIRCLE.r + 1;

export function juan23Trees() {
  return [
    ...FICUS.map(([x, z]) => ({ x, z, scale: 2.3 })),
    ...PALMS.map(([x, z]) => ({ x, z, kind: 'fan', palm: true, scale: 0.85 })),
  ];
}

const circleRing = (r, seg = 48) => Array.from({ length: seg }, (_, k) => [CIRCLE.c[0] + Math.cos((k / seg) * Math.PI * 2) * r, CIRCLE.c[1] + Math.sin((k / seg) * Math.PI * 2) * r]);

function disc(m, cx, cz, r, y, col, seg = 32) {
  const pts = [];
  for (let k = 0; k < seg; k++) pts.push([cx + Math.cos((k / seg) * Math.PI * 2) * r, cz + Math.sin((k / seg) * Math.PI * 2) * r]);
  cap(m, pts, y, col);
}

function swingFrame(m, f, y, s0, s1) {
  for (const s of [s0, s1]) {
    box(m, f, s - 0.06, s + 0.06, y, y + 2.3, -0.9, -0.78, IRON);
    box(m, f, s - 0.06, s + 0.06, y, y + 2.3, 0.78, 0.9, IRON);
  }
  box(m, f, s0, s1, y + 2.25, y + 2.37, -0.06, 0.06, IRON);
}

function playgrounds(m, world) {
  // Zona 1: suelo de caucho dentro del corro de bancos y árboles de OSM, muelles, torre y panel.
  const y1 = world.heightAt(...PLAY_1.c) + 0.25;
  disc(m, PLAY_1.c[0], PLAY_1.c[1], PLAY_1.r, y1, RUBBER, 24);
  const spring = frame([-175.6, -514.5], [1, 0], [0, 1]);
  box(m, spring, -0.05, 0.05, y1, y1 + 0.45, -0.05, 0.05, IRON);
  box(m, spring, -0.35, 0.35, y1 + 0.45, y1 + 0.8, -0.15, 0.15, '#e1b33a');
  const t = frame([-173.3, -514.6], [1, 0], [0, 1]);
  for (const [s, q] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) box(m, t, s - 0.05, s + 0.05, y1, y1 + 2.2, q - 0.05, q + 0.05, '#3d7fb8');
  box(m, t, -0.65, 0.65, y1 + 0.9, y1 + 1.0, -0.65, 0.65, '#3d7fb8');
  box(m, t, -0.75, 0.75, y1 + 2.15, y1 + 2.3, -0.75, 0.75, '#d0493a');
  box(m, frame([-174.8, -516.4], [1, 0], [0, 1]), -0.6, 0.6, y1, y1 + 1.1, -0.04, 0.04, '#5aa45a');
  world.addObstacle(-173.3, -514.6, 0.9);
  // Zona 2: suelo de caucho en la planta de OSM, columpios, columpio de nido, tobogán y estructura.
  const y2 = world.heightAt(-110, -538) + 0.25;
  cap(m, PLAY_2, y2, RUBBER);
  const w = frame([-114, -531.3], [1, 0], [0, 1]);
  swingFrame(m, w, y2, -1.5, 1.5);
  for (const s of [-0.7, 0.7]) box(m, w, s - 0.25, s + 0.25, y2 + 0.45, y2 + 0.52, -0.12, 0.12, '#2f2f35');
  const sl = frame([-109.1, -535.9], [0, 1], [1, 0]);
  box(m, sl, -1.6, -0.9, y2, y2 + 1.5, -0.4, 0.4, '#e1b33a');
  m.tri(sl.at(-0.9, y2 + 1.5, -0.35), sl.at(-0.9, y2 + 1.5, 0.35), sl.at(1.6, y2 + 0.3, 0.35), '#d0493a');
  m.tri(sl.at(-0.9, y2 + 1.5, -0.35), sl.at(1.6, y2 + 0.3, 0.35), sl.at(1.6, y2 + 0.3, -0.35), '#d0493a');
  const st = frame([-109.9, -532.2], [1, 0], [0, 1]);
  box(m, st, -0.8, 0.8, y2 + 1.0, y2 + 1.1, -0.8, 0.8, '#5aa45a');
  for (const [s, q] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) box(m, st, s - 0.05, s + 0.05, y2, y2 + 2.4, q - 0.05, q + 0.05, '#e07a2e');
  box(m, st, -0.9, 0.9, y2 + 2.3, y2 + 2.45, -0.9, 0.9, '#3d7fb8');
  for (const [x, z] of [[-114, -531.3], [-109.1, -535.9], [-109.9, -532.2]]) world.addObstacle(x, z, 1);
}

function sandCircle(m, world, walk) {
  pavedForecourt(walk, world, circleRing(CIRCLE.r + 0.05), CIRCLE.c, 40, (i, j) => ((i * 5 + j * 3) % 7 === 0 ? '#ccb487' : SAND), () => false, 0.24);
  const [cx, cz] = CIRCLE.c;
  // Valla baja de barrotes con dos entradas (este y oeste).
  const seg = 72;
  for (let k = 0; k < seg; k++) {
    const a = (k / seg) * Math.PI * 2;
    if (Math.abs(Math.cos(a)) > 0.985) continue;
    const a1 = ((k + 1) / seg) * Math.PI * 2;
    const p = [cx + Math.cos(a) * (CIRCLE.r + 0.2), cz + Math.sin(a) * (CIRCLE.r + 0.2)];
    const q = [cx + Math.cos(a1) * (CIRCLE.r + 0.2), cz + Math.sin(a1) * (CIRCLE.r + 0.2)];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const f = frame(p, [(q[0] - p[0]) / len, (q[1] - p[1]) / len], [Math.cos(a), Math.sin(a)]);
    const yy = world.heightAt(p[0], p[1]) + 0.24;
    box(m, f, 0, len, yy + 0.9, yy + 0.96, -0.03, 0.03, IRON);
    box(m, f, 0, len, yy + 0.1, yy + 0.15, -0.03, 0.03, IRON);
    for (let s = 0; s < len; s += 0.25) box(m, f, s - 0.015, s + 0.015, yy - 0.2, yy + 0.95, -0.015, 0.015, IRON);
    if (k % 3 === 0) world.addObstacle(p[0], p[1], 0.3);
  }
}

export function buildJuan23(world) {
  const m = mesher(), walk = mesher(1.75);
  if (park) {
    // Losa beige con hiladas de baldosa rojiza, como en la vista aérea.
    pavedForecourt(walk, world, park, [-146, -533], 120, (i, j) => ((i + 2 * j) % 7 === 0 ? '#b98a72' : (i * 3 + j) % 5 === 0 ? '#cdb9a0' : '#d8c8b0'), () => false, 0.22, [circleRing(CIRCLE.r + 0.05).reverse()]);
  }
  playgrounds(m, world);
  sandCircle(m, world, walk);
  const group = new THREE.Group();
  group.name = 'Fuente y parque de la Plaza Juan XXIII';
  group.add(
    new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })),
    new THREE.Mesh(walk.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })),
  );
  return group;
}
