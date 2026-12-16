// Terminal de contenedores del muelle de Santa Lucía: grúas pórtico en el cantil, pilas de contenedores de
// hasta cinco alturas al norte y filas sueltas de una al sur, en la plataforma del muelle (costa-plan.js).
// Disposición vista en la vista aérea (Google Maps, solo mirada); número de pilas, colores de los
// contenedores y medidas de las grúas, aproximados.
import * as THREE from '../vendor/three.module.js';
import { box, frame, mesher, noise } from './landmarks-kit.js';
import { pointInRing } from './world.js';
import { DECKS } from './costa-plan.js';

// Cantil: del extremo norte al sur; el agua queda a la izquierda (t negativo).
const QUAY_A = [831, 410.5];
const QUAY_B = [1002.4, 754.4];
const LEN = Math.hypot(QUAY_B[0] - QUAY_A[0], QUAY_B[1] - QUAY_A[1]);
const ALONG = [(QUAY_B[0] - QUAY_A[0]) / LEN, (QUAY_B[1] - QUAY_A[1]) / LEN];
const INLAND = [ALONG[1], -ALONG[0]];
export const QUAY = frame(QUAY_A, ALONG, INLAND);
export const STS_CRANES = [42, 128, 286];

const COLOURS = ['#b2392e', '#2d5f9a', '#d9d6cf', '#c8752a', '#3f7a4e', '#8a8f94', '#d1a52a', '#7a3b2e', '#1f3f6b', '#c94c3c'];
const STEEL = '#d6d9dc';
const HOUSE = '#2f6fb0';

const deck = () => DECKS.find((p) => /Santa Lucía/.test(p.name) && /Plataforma/.test(p.name));
const platform = () => deck()?.p;
// Suelo de la plataforma: la losa del muelle o el terreno si queda por encima.
const floor = (world, x, z) => Math.max(world.heightAt(x, z), deck()?.y ?? 0);

// Grúa pórtico de muelle: cuatro patas sobre carriles, viga con pluma sobre el agua, caballete y cabina.
function stsCrane(m, world, s) {
  const y = floor(world, ...QUAY.at(s, 0, 12).filter((_, i) => i !== 1)) + 0.1;
  const legs = [[s - 8, -3], [s + 8, -3], [s - 8, 19], [s + 8, 19]];
  for (const [ls, lt] of legs) {
    box(m, QUAY, ls - 0.7, ls + 0.7, y, y + 32, lt - 0.7, lt + 0.7, STEEL);
    const [x, , z] = QUAY.at(ls, 0, lt);
    world.addObstacle(x, z, 1.2);
  }
  // Travesaños bajos y altos.
  for (const lt of [-3, 19]) box(m, QUAY, s - 8, s + 8, y + 30, y + 32, lt - 0.7, lt + 0.7, STEEL);
  for (const ls of [s - 8, s + 8]) box(m, QUAY, ls - 0.6, ls + 0.6, y + 14, y + 15, -3, 19, STEEL);
  // Viga y pluma: de la trasera (t 38) a la punta sobre el agua (t -36).
  for (const side of [-3.2, 3.2]) box(m, QUAY, s + side - 0.6, s + side + 0.6, y + 38, y + 40.4, -36, 38, STEEL);
  for (let t = -34; t < 38; t += 4) box(m, QUAY, s - 3.2, s + 3.2, y + 38, y + 38.4, t, t + 0.4, STEEL);
  // Caballete en A y tirantes a la punta.
  for (const side of [-3, 3]) {
    box(m, QUAY, s + side - 0.5, s + side + 0.5, y + 32, y + 56, 13.5, 14.5, STEEL);
  }
  box(m, QUAY, s - 3.5, s + 3.5, y + 55, y + 57, 13, 15, STEEL);
  const tie = (t0, y0, t1, y1) => {
    const n = 14;
    for (let k = 0; k < n; k++) {
      const a = k / n, b = (k + 1) / n;
      box(m, QUAY, s - 0.25, s + 0.25, y0 + (y1 - y0) * a, y0 + (y1 - y0) * b + 0.3, t0 + (t1 - t0) * a - 0.25, t0 + (t1 - t0) * a + 0.25, STEEL);
    }
  };
  tie(14, y + 56, -34, y + 40.4);
  tie(14, y + 56, 36, y + 40.4);
  // Sala de máquinas azul en la trasera y cabina colgada bajo la viga.
  box(m, QUAY, s - 5, s + 5, y + 40.4, y + 45, 26, 37, HOUSE);
  box(m, QUAY, s - 1.5, s + 1.5, y + 34.5, y + 37.8, -2, 1.5, HOUSE);
  box(m, QUAY, s - 1.4, s + 1.4, y + 35.2, y + 37.2, -2.1, -1.9, '#2a3a44');
  // Spreader colgando sobre el cantil.
  box(m, QUAY, s - 1.2, s + 1.2, y + 18, y + 18.8, -6.2, 6.2, '#e0b12a');
}

// Un contenedor de 40 pies con las puertas oscuras en un extremo.
function container(m, f, s, t, y, colour, lift = 2.6) {
  box(m, f, s - 1.2, s + 1.2, y, y + lift, t - 6.05, t + 6.05, colour);
  // Franja oscura arriba, que separa las alturas de la pila.
  box(m, f, s - 1.21, s + 1.21, y + lift - 0.12, y + lift, t - 6.07, t + 6.07, '#3a3b3c');
  box(m, f, s - 1.18, s + 1.18, y + 0.08, y + lift - 0.08, t + 6.05, t + 6.09, '#3d3f41');
}

// Cantil de hormigón hasta el agua: losa, paramento vertical, defensas y bolardos.
function quayWall(m, world) {
  const top = (deck()?.y ?? 2.3) + 0.02;
  box(m, QUAY, 0, LEN, top - 0.3, top, -7, 0.5, '#a9a79f');
  box(m, QUAY, 0, LEN, -4.5, top, -7.4, -7, '#8f8c84');
  for (let s = 6; s < LEN - 4; s += 14) {
    box(m, QUAY, s - 0.9, s + 0.9, top - 2.4, top - 0.4, -7.75, -7.4, '#1f2224');
    box(m, QUAY, s + 6.5, s + 7.1, top, top + 0.6, -6.6, -6.0, '#3a3c3e');
  }
}

export function buildContainerTerminal(world) {
  const group = new THREE.Group();
  group.name = 'Terminal de contenedores de Santa Lucía';
  const ring = platform();
  if (!ring) return group;
  const m = mesher(1);
  const inside = (s, t) => {
    const [x, , z] = QUAY.at(s, 0, t);
    return pointInRing(x, z, ring) && !world.onRoad(x, z) && !world.buildingAt(x, z);
  };
  quayWall(m, world);
  for (const s of STS_CRANES) stsCrane(m, world, s);
  let count = 0;
  // Norte: bloques de pilas de 1 a 5 alturas; cada bloque son 6 filas de contenedores en t.
  for (let blockS = 30; blockS < 200; blockS += 20) {
    for (let blockT = 46; blockT < 190; blockT += 30) {
      for (let lane = 0; lane < 6; lane++) {
        const s = blockS + lane * 2.6;
        const t = blockT;
        if (![[-1.3, -6.2], [1.3, -6.2], [-1.3, 6.2], [1.3, 6.2]].every(([ds, dt]) => inside(s + ds, t + dt))) continue;
        const [x, , z] = QUAY.at(s, 0, t);
        const y = floor(world, x, z) + 0.02;
        const high = 1 + Math.floor(noise(s * 0.37, t * 0.21) * 5);
        for (let k = 0; k < high; k++) {
          container(m, QUAY, s, t, y + k * 2.6, COLOURS[Math.floor(noise(s + k * 7, t * 3) * COLOURS.length) % COLOURS.length]);
          count++;
        }
        for (const dt of [-4, 0, 4]) {
          const [ox, , oz] = QUAY.at(s, 0, t + dt);
          world.addObstacle(ox, oz, 1.4);
        }
      }
    }
  }
  // Sur: filas sueltas de una altura, con calles entre medias.
  for (let s = 215; s < 372; s += 9) {
    for (let t = 60; t < 240; t += 16) {
      if (noise(s * 0.5, t * 0.5) < 0.3) continue;
      if (![[-1.3, -6.2], [1.3, -6.2], [-1.3, 6.2], [1.3, 6.2]].every(([ds, dt]) => inside(s + ds, t + dt))) continue;
      const [x, , z] = QUAY.at(s, 0, t);
      container(m, QUAY, s, t, floor(world, x, z) + 0.02, COLOURS[Math.floor(noise(s, t) * COLOURS.length) % COLOURS.length]);
      count++;
      for (const dt of [-4, 0, 4]) {
        const [ox, , oz] = QUAY.at(s, 0, t + dt);
        world.addObstacle(ox, oz, 1.4);
      }
    }
  }
  group.userData = { containers: count, cranes: STS_CRANES.length };
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Grúas pórtico y contenedores';
  group.add(mesh);
  return group;
}
