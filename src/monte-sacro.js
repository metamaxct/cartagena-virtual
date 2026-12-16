// Monte Sacro (Cantarranas): el molino harinero nº 173 y, en la cima, las ruinas de Cantarranas (el antiguo
// depósito de agua de finales del XIX sobre el caballero del baluarte de Cantarranas). Huellas de OSM
// (w226133434 y w226005229); formas comparadas con la vista aérea y Street View (2026), sin copiar imágenes.
// El molino: torre encalada sobre una plataforma redonda con muro de contención, chapitel cónico oscuro,
// palo de cola y ocho aspas de palos sin velas. La ruina: un rectángulo de sillarejo ocre sin cubierta,
// con sus compartimentos y un cuerpo cubierto en la esquina noroeste.
// Alturas, número de aspas, orientación del chapitel y reparto interior son aproximados.
import * as THREE from '../vendor/three.module.js';
import { beam, box, cap, frame, lathe, mesher, noise, quad } from './landmarks-kit.js';

export const MONTE_SACRO_IDS = { mill: 'w226133434', cantarranas: 'w226005229' };

export const MILL = {
  centre: [187, -533.8],
  radius: 3.4,
  // Plataforma redonda de unos 20 m de diámetro.
  terrace: 10,
  // Rumbo de las aspas (grados desde el norte, en el sentido de las agujas): hacia el suroeste.
  facing: 235,
};

// Rectángulo de la ruina: origen en la esquina suroeste, s hacia el este-sureste, t hacia el norte-noreste.
export const CANTARRANAS = {
  origin: [271.8, -519.4],
  along: [0.957, 0.29],
  out: [0.297, -0.955],
  length: 29.4,
  width: 17.5,
};

const OCHRE = ['#b89a6a', '#c4a676', '#a98d60', '#bd9f70'];
const WHITE = '#efece4';
const HOLE = '#2b241d';

export function monteSacroBuildings(world) {
  const ids = new Set(Object.values(MONTE_SACRO_IDS));
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (ids.has(b.id)) out.add(i); });
  return out;
}

// La cota de la plataforma del molino.
const terraceLevel = (world) => world.data.monteSacroTerrace ?? 0;

// Sobre la plataforma del molino se rueda y se camina a su cota (main.js, groundOverlay).
export function monteSacroGround(x, z, ground, level) {
  if (level && Math.hypot(x - MILL.centre[0], z - MILL.centre[1]) < MILL.terrace) return level;
  return ground;
}

// Muro sobre el terreno, en tramos de unos 2 m, con la coronación a una cota (top) o sobre el suelo (rise).
function wallLine(m, world, a, b, { top, rise, thick, tones, broken = 0, seed = 0, block = true, jitter = 0.6 }) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 0.05) return;
  const f = frame(a, [(b[0] - a[0]) / len, (b[1] - a[1]) / len], [(b[1] - a[1]) / len, -(b[0] - a[0]) / len]);
  const n = Math.max(1, Math.ceil(len / 2));
  for (let k = 0; k < n; k++) {
    const s0 = (len * k) / n, s1 = (len * (k + 1)) / n;
    const [p0, p1] = [f.at(s0, 0, 0), f.at(s1, 0, 0)];
    const [g0, g1] = [world.heightAt(p0[0], p0[2]), world.heightAt(p1[0], p1[2])];
    const r = noise(seed + k * 7, a[0]);
    const crest = (top ?? Math.max(g0, g1) + rise) - (broken && r < broken ? 1.5 + r * 6 : r * jitter);
    if (crest <= Math.max(g0, g1) + 0.2) continue;
    box(m, f, s0, s1, Math.min(g0, g1) - 1.2, crest, -thick / 2, thick / 2, tones[Math.floor(r * tones.length)]);
    if (block) {
      const p = f.at((s0 + s1) / 2, 0, 0);
      world.addObstacle(p[0], p[2], Math.max(0.7, thick / 2));
    }
  }
}

function cantarranas(world, m) {
  const C = CANTARRANAS;
  const f = frame(C.origin, C.along, C.out);
  const P = (s, t) => { const p = f.at(s, 0, t); return [p[0], p[2]]; };
  const summit = world.heightAt(284.5, -524.3);
  const top = summit + 5;
  const L = C.length, W = C.width;
  // Muros perimetrales (gruesos, de depósito) y los interiores de los compartimentos.
  const outer = [P(0, 0), P(L, 0), P(L, W), P(0, W)];
  outer.forEach((a, i) => wallLine(m, world, a, outer[(i + 1) % 4], { top, thick: 1.4, tones: OCHRE, broken: 0.12, seed: i * 31 }));
  for (const [a, b] of [[P(0, 8.5), P(L, 8.5)], [P(10, 0), P(10, 8.5)], [P(20, 0), P(20, W)]]) {
    wallLine(m, world, a, b, { top: top - 0.8, thick: 0.9, tones: OCHRE, broken: 0.2, seed: a[0] });
  }
  // El cuerpo cubierto del noroeste: azotea de tierra apisonada.
  const roof = [P(0.7, 8.5), P(12, 8.5), P(12, W - 0.7), P(0.7, W - 0.7)];
  wallLine(m, world, roof[1], roof[2], { top, thick: 0.9, tones: OCHRE, seed: 77 });
  cap(m, roof, top - 0.35, '#a5774f');
  // Huecos de puerta y ventanas en la fachada sur.
  for (const s of [5, 15, 25]) box(m, f, s - 0.6, s + 0.6, summit - 0.3, summit + 2.1, -0.75, -0.65, HOLE);
  // Cerca baja delante del cuerpo cubierto, al norte.
  const yard = [P(2, W), P(2, W + 5.5), P(14, W + 5.5), P(14, W)];
  for (let i = 0; i < 3; i++) wallLine(m, world, yard[i], yard[i + 1], { rise: 1.3, thick: 0.6, tones: OCHRE, broken: 0.25, seed: 90 + i });
}

function mill(world, m) {
  const [cx, cz] = MILL.centre;
  const level = terraceLevel(world);
  // Muro de contención de la plataforma, abierto donde llega la pista «Subida al Molino».
  const ring = Array.from({ length: 28 }, (_, k) => [cx + Math.cos((k / 28) * Math.PI * 2) * MILL.terrace, cz + Math.sin((k / 28) * Math.PI * 2) * MILL.terrace]);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const road = world.nearestRoad?.(...mid, 1);
    if (road && road.d < (road.road.w ?? 3) / 2 + 1) return;
    wallLine(m, world, a, b, { top: level + 0.6, thick: 0.6, tones: ['#cfc9bd', '#c6c0b3', '#d6d0c4'], seed: i, jitter: 0 });
  });
  const disc = Array.from({ length: 28 }, (_, k) => [cx + Math.cos((k / 28) * Math.PI * 2) * (MILL.terrace - 0.3), cz + Math.sin((k / 28) * Math.PI * 2) * (MILL.terrace - 0.3)]);
  cap(m, disc, level, '#b9a88a');
  // Torre encalada, algo troncocónica, con zócalo.
  const r = MILL.radius, high = level + 6.4;
  lathe(m, cx, cz, [[r + 0.15, level - 0.6], [r + 0.15, level + 0.4], [r, level + 0.4], [r * 0.9, high], [r * 0.9 + 0.12, high], [r * 0.9 + 0.12, high + 0.25]], 22, WHITE);
  // Chapitel cónico de madera oscura.
  lathe(m, cx, cz, [[r * 0.9 + 0.25, high + 0.25], [r * 0.55, high + 1.9], [0.01, high + 3]], 22, '#4f4a45');
  // Puerta hacia la pista (al este-noreste) y un ventanuco.
  const door = frame([cx, cz], [-0.5, -0.866], [0.866, -0.5]);
  box(m, door, -0.55, 0.55, level, level + 2.1, r - 0.06, r + 0.06, '#5a3a24');
  box(m, frame([cx, cz], [0.866, -0.5], [0.5, 0.866]), -0.3, 0.3, level + 4.1, level + 4.8, r * 0.92 - 0.05, r * 0.92 + 0.05, HOLE);
  world.addObstacle(cx, cz, r + 0.2);
  // Eje, aspas y palo de cola.
  const az = (MILL.facing * Math.PI) / 180;
  const dir = [Math.sin(az), -Math.cos(az)];
  const side = [-dir[1], dir[0]];
  const hubY = high + 1.2;
  const hub = [cx + dir[0] * (r + 0.9), hubY, cz + dir[1] * (r + 0.9)];
  beam(m, [cx, hubY, cz], hub, 0.14, '#3c3631');
  const arm = 6.6;
  const tips = Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4 + 0.2;
    return [hub[0] + side[0] * Math.cos(a) * arm, hubY + Math.sin(a) * arm, hub[2] + side[1] * Math.cos(a) * arm];
  });
  tips.forEach((tip, k) => {
    beam(m, hub, tip, 0.07, '#5b5148');
    beam(m, tip, tips[(k + 1) % 8], 0.015, '#3a3530');
  });
  const tail = [cx - dir[0] * (MILL.terrace - 1.2), level + 0.1, cz - dir[1] * (MILL.terrace - 1.2)];
  beam(m, [cx - dir[0] * r, high + 0.9, cz - dir[1] * r], tail, 0.09, '#5b5148');
}

export function prepareMonteSacro(map) {
  // La plataforma, a la altura de lo más alto del terreno junto al pie del molino.
  const { x0, z0, step, nx, h } = map.terrain;
  let top = -Infinity;
  for (let dx = -4; dx <= 4; dx += step) for (let dz = -4; dz <= 4; dz += step) {
    const ix = Math.round((MILL.centre[0] + dx - x0) / step), iz = Math.round((MILL.centre[1] + dz - z0) / step);
    top = Math.max(top, h[iz * nx + ix] / 10);
  }
  map.monteSacroTerrace = top + 0.2;
  map.landmarks.push({ n: 'Cantarranas (Monte Sacro)', x: 287, z: -523 }, { n: 'Molino del Monte Sacro', x: 187, z: -534 });
}

export function buildMonteSacro(world) {
  const group = new THREE.Group();
  group.name = 'Monte Sacro: molino y Cantarranas';
  if (!monteSacroBuildings(world).size) return group;
  const m = mesher(2);
  mill(world, m);
  cantarranas(world, m);
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), { name: 'monte sacro' }));
  return group;
}
