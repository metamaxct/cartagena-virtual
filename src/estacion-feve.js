// Estación de Cartagena-Plaza Bastarreche, cabecera de la antigua FEVE (hoy Cercanías C-1 de ancho métrico a
// Los Nietos), en la plaza de las Puertas de San José. Edificio en L de cinco plantas como se ve hoy (Street
// View, solo mirada): planta baja de revoco gris claro con zócalo de piedra; cuatro plantas de revoco amarillo
// ocre con una banda crema a la altura de las ventanas en cada planta; marquesina blanca en voladizo sobre la
// entrada de la fachada oeste y reloj en la fachada. Reparto de huecos aproximado.
import * as THREE from '../vendor/three.module.js';
import { box, cap, disc, edgesOf, mesher, quad, shade } from './landmarks-kit.js';

export const FEVE_ID = 'w275230270';
const OCHRE = '#dbb565';
const BAND = '#ede3c6';
const GROUND = '#d8d5cd';
const PLINTH = '#a8a399';
const GLASS = '#55646c';
const FRAME = '#f4f2ec';

export function feveBuildings(world) {
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (b.id === FEVE_ID) out.add(i); });
  return out;
}

export function buildEstacionFeve(world) {
  const group = new THREE.Group();
  group.name = 'Estación de la antigua FEVE (Plaza Bastarreche)';
  const b = world.data.buildings.find((x) => x.id === FEVE_ID);
  if (!b) return group;
  const m = mesher(1);
  const ring = b.p;
  const g = Math.min(...ring.map(([x, z]) => world.heightAt(x, z))) - 0.4;
  const G1 = g + 0.4 + 3.6; // techo de la planta baja
  const FLOOR = 2.95;
  const top = G1 + 4 * FLOOR;
  const edges = edgesOf(ring);
  // La fachada principal: la que da al oeste, a la calzada frente a la plaza (la más larga que mira a -x).
  const front = edges.filter((e) => e.out[0] < -0.7).sort((a, b2) => b2.len - a.len)[0];
  for (const e of edges) {
    const { f, len } = e;
    // Planta baja.
    quad(m, f.at(0, g, 0), f.at(len, g, 0), f.at(len, G1, 0), f.at(0, G1, 0), GROUND);
    box(m, f, 0, len, g, g + 1.4, 0, 0.06, PLINTH);
    box(m, f, 0, len, G1 - 0.25, G1, 0, 0.12, FRAME);
    // Plantas altas: ocre con banda crema en la franja de ventanas.
    quad(m, f.at(0, G1, 0), f.at(len, G1, 0), f.at(len, top, 0), f.at(0, top, 0), OCHRE);
    for (let k = 0; k < 4; k++) {
      const y = G1 + k * FLOOR;
      box(m, f, 0, len, y + 0.75, y + 2.3, 0, 0.03, BAND);
    }
    box(m, f, 0, len, top, top + 0.6, -0.15, 0.05, OCHRE);
    box(m, f, 0, len, top + 0.6, top + 0.7, -0.15, 0.08, shade(BAND, 0.95));
    // Huecos.
    const n = Math.max(1, Math.floor((len - 1.2) / 3.1));
    const step = (len - 1.2) / n;
    for (let i = 0; i < n; i++) {
      const s = 0.6 + step * (i + 0.5);
      if (e !== front || Math.abs(s - len * 0.62) > 4.8) {
        box(m, f, s - 0.6, s + 0.6, g + 1.6, g + 3.0, 0.05, 0.09, GLASS);
        for (const d of [-0.8, -0.27, 0.27, 0.8]) box(m, f, s - 0.6 + (d + 0.8) * 0.75 - 0.02, s - 0.6 + (d + 0.8) * 0.75 + 0.02, g + 1.6, g + 3.0, 0.09, 0.11, '#e9e9e4');
      }
      for (let k = 0; k < 4; k++) {
        const y = G1 + k * FLOOR;
        box(m, f, s - 0.72, s + 0.72, y + 0.85, y + 2.15, 0.03, 0.06, FRAME);
        box(m, f, s - 0.6, s + 0.6, y + 0.95, y + 1.75, 0.06, 0.09, GLASS);
        box(m, f, s - 0.6, s + 0.6, y + 1.75, y + 2.05, 0.06, 0.1, '#e6e1d6'); // persiana
        box(m, f, s - 0.75, s + 0.75, y + 0.8, y + 0.88, 0.03, 0.2, FRAME); // vierteaguas
      }
    }
  }
  // Entrada principal: puertas acristaladas, marquesina blanca en voladizo y reloj encima.
  if (front) {
    const { f, len } = front;
    const c = len * 0.62;
    box(m, f, c - 3.2, c + 3.2, g + 0.4, g + 3.2, 0.06, 0.12, '#30383c');
    for (const d of [-1.6, 0, 1.6]) box(m, f, c + d - 0.04, c + d + 0.04, g + 0.4, g + 3.2, 0.12, 0.15, '#bfc4c4');
    box(m, f, c - 4.6, c + 4.6, g + 3.45, g + 3.75, 0, 2.8, '#f6f5f1');
    box(m, f, c - 4.6, c + 4.6, g + 3.75, g + 3.95, 2.6, 2.8, '#e8e6e0');
    disc(m, f, c + 2.2, G1 + 2 * FLOOR + 1.5, 0.55, 0.12, '#f4f2ea', 16);
    box(m, f, c + 2.18, c + 2.22, G1 + 2 * FLOOR + 1.5, G1 + 2 * FLOOR + 1.95, 0.13, 0.15, '#222');
    box(m, f, c + 2.2, c + 2.55, G1 + 2 * FLOOR + 1.48, G1 + 2 * FLOOR + 1.52, 0.13, 0.15, '#222');
  }
  cap(m, ring, top + 0.6, '#a6a097');
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'estación de la antigua FEVE';
  group.add(mesh);
  group.userData = { front: front ? Math.round(front.len) : 0, height: top + 0.6 - g };
  return group;
}
