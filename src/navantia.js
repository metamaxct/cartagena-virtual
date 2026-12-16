// Astillero de Navantia: la gran carpa blanca de bóveda de membrana sobre la explanada de la orilla, con un
// submarino en construcción dentro, y las grúas de pluma amarillas del muelle (las dibuja arsenal.js con
// NAVANTIA_CRANES). Situación y tamaño medidos a ojo sobre la vista aérea (Google Maps, solo mirada);
// la carpa no está en OpenStreetMap. Alturas aproximadas.
import * as THREE from '../vendor/three.module.js';
import { mesher, quad } from './landmarks-kit.js';

export const CARPA = { centre: [-835, 482], along: [0.983, -0.183], length: 92, half: 17, height: 24 };
// Grúas de pluma en el borde del muelle, mirando al agua (+x).
export const NAVANTIA_CRANES = [
  { x: -772, z: 386, gauge: 8, angle: Math.PI / 2 },
  { x: -752, z: 428, gauge: 8, angle: Math.PI / 2 },
];

const MEMBRANE = ['#eef0ef', '#e1e5e4'];
const RIB = '#9aa2a8';
const HULL = '#2d3236';

function frameOf({ centre, along }) {
  const out = [-along[1], along[0]];
  return (s, t, y) => [centre[0] + along[0] * s + out[0] * t, y, centre[1] + along[1] * s + out[1] * t];
}

// Bóveda: arco elíptico de semiancho half y flecha height, con bandas alternas y costillas grises.
function carpa(m, world, spec) {
  const at = frameOf(spec);
  const { length, half, height } = spec;
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at((a * length) / 2, b * half, 0));
  const base = Math.min(...corners.map(([x, , z]) => world.heightAt(x, z))) - 0.3;
  const ARC = 18;
  const arc = (k) => {
    const a = Math.PI * (k / ARC);
    return [-Math.cos(a) * half, Math.sin(a) * height];
  };
  const BAY = 6.1;
  const bays = Math.round(length / BAY);
  for (let b = 0; b < bays; b++) {
    const s0 = -length / 2 + (length * b) / bays, s1 = -length / 2 + (length * (b + 1)) / bays;
    for (let k = 0; k < ARC; k++) {
      const [t0, y0] = arc(k), [t1, y1] = arc(k + 1);
      quad(m, at(s0, t0, base + y0), at(s1, t0, base + y0), at(s1, t1, base + y1), at(s0, t1, base + y1), MEMBRANE[b % 2]);
    }
  }
  // Costillas: un arco de perfil un poco por fuera en cada junta.
  for (let b = 0; b <= bays; b++) {
    const s = -length / 2 + (length * b) / bays;
    for (let k = 0; k < ARC; k++) {
      const [t0, y0] = arc(k), [t1, y1] = arc(k + 1);
      const g = 1.04;
      quad(m, at(s - 0.35, t0 * g, base + y0 * g), at(s + 0.35, t0 * g, base + y0 * g), at(s + 0.35, t1 * g, base + y1 * g), at(s - 0.35, t1 * g, base + y1 * g), RIB);
    }
  }
  // Fondo cerrado hacia tierra; la boca hacia el agua queda abierta con un faldón alto.
  const back = -length / 2;
  for (let k = 0; k < ARC; k++) {
    const [t0, y0] = arc(k), [t1, y1] = arc(k + 1);
    quad(m, at(back, t0, base), at(back, t1, base), at(back, t1, base + y1), at(back, t0, base + y0), '#d7dbda');
    const front = length / 2;
    const skirt = height * 0.72;
    if (y0 > skirt || y1 > skirt) quad(m, at(front, t0, base + Math.max(y0, skirt)), at(front, t1, base + Math.max(y1, skirt)), at(front, t1, base + y1), at(front, t0, base + y0), '#d7dbda');
  }
  // Solera de hormigón.
  quad(m, at(-length / 2, -half, base + 0.35), at(length / 2, -half, base + 0.35), at(length / 2, half, base + 0.35), at(-length / 2, half, base + 0.35), '#9c9a94');
  // Los costados no se atraviesan.
  for (let s = -length / 2; s <= length / 2; s += 2) {
    for (const t of [-half, half]) {
      const [x, , z] = at(s, t, 0);
      world.addObstacle(x, z, 1.1);
    }
  }
  for (let t = -half; t <= half; t += 2) {
    const [x, , z] = at(back, t, 0);
    world.addObstacle(x, z, 1.1);
  }
  return base;
}

// Submarino sobre picaderos: casco cilíndrico de 7,3 m de diámetro, vela y timones de cola.
function submarine(m, world, spec, base) {
  const at = frameOf(spec);
  const R = 3.65, L = 70, SEG = 14;
  const y0 = base + 1.6 + R;
  const radius = (s) => {
    const u = (s + L / 2) / L;
    if (u < 0.08) return R * Math.sqrt(Math.max(0, u / 0.08));
    if (u > 0.82) return R * Math.max(0.12, 1 - (u - 0.82) / 0.18);
    return R;
  };
  const step = 2.5;
  for (let s = -L / 2; s < L / 2; s += step) {
    const r0 = radius(s), r1 = radius(Math.min(L / 2, s + step));
    for (let k = 0; k < SEG; k++) {
      const a0 = (k / SEG) * Math.PI * 2, a1 = ((k + 1) / SEG) * Math.PI * 2;
      const p = (ss, r, a) => at(ss, Math.cos(a) * r, y0 + Math.sin(a) * r);
      quad(m, p(s, r0, a0), p(s + step, r1, a0), p(s + step, r1, a1), p(s, r0, a1), HULL);
    }
  }
  // Vela (torreta) y timones.
  const box = (s0, s1, t0, t1, ya, yb, col) => {
    quad(m, at(s0, t0, ya), at(s1, t0, ya), at(s1, t0, yb), at(s0, t0, yb), col);
    quad(m, at(s0, t1, ya), at(s1, t1, ya), at(s1, t1, yb), at(s0, t1, yb), col);
    quad(m, at(s0, t0, ya), at(s0, t1, ya), at(s0, t1, yb), at(s0, t0, yb), col);
    quad(m, at(s1, t0, ya), at(s1, t1, ya), at(s1, t1, yb), at(s1, t0, yb), col);
    quad(m, at(s0, t0, yb), at(s1, t0, yb), at(s1, t1, yb), at(s0, t1, yb), col);
  };
  box(10, 18, -0.8, 0.8, y0 + R - 0.3, y0 + R + 4.2, HULL);
  box(13, 15.5, -3.2, 3.2, y0 + R + 2.6, y0 + R + 2.9, HULL);
  box(L / 2 - 7, L / 2 - 4, -0.25, 0.25, y0 - R + 0.6, y0 + R + 1.4, HULL);
  box(L / 2 - 7, L / 2 - 4, -4.2, 4.2, y0 - 0.2, y0 + 0.2, HULL);
  // Picaderos.
  for (let s = -26; s <= 26; s += 8) box(s - 0.8, s + 0.8, -2.6, 2.6, base + 0.35, base + 1.9, '#8a6a4a');
  for (let s = -L / 2 + 4; s <= L / 2 - 4; s += 5) {
    const [x, , z] = at(s, 0, 0);
    world.addObstacle(x, z, R);
  }
}

export function buildNavantia(world) {
  const group = new THREE.Group();
  group.name = 'Navantia';
  const m = mesher(1);
  const base = carpa(m, world, CARPA);
  submarine(m, world, CARPA, base);
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Carpa de Navantia y submarino';
  group.add(mesh);
  return group;
}
