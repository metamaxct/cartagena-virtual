// Plaza de Deportes Urbanos Carlos III (skatepark) y sus jardines, junto a la calle Pedro Martín Zermeño.
// Planta de OSM (way 343086353, leisure=track, sport=skateboard, hormigón). La disposición se ha mirado en
// la vista aérea de Google Maps (solo mirada; ninguna imagen pasa al juego): losa de hormigón en dos
// niveles con un escalón corrido de rampas y bancos en medio, el murete con grafitis al norte y al oeste,
// cajones, barandillas y una escalera al este. Al sur, el paseo de baldosa con su fila de palmeras; al este,
// el parque infantil entre los árboles de OSM. Medidas a ojo.
// prepareSkateCarlos3(map) añade las zonas verdes de OSM que faltaban (ways 1460881112 y 251138763).
import * as THREE from '../vendor/three.module.js';
import { box, frame, mesher, quad } from './landmarks-kit.js';
import { pointInRing } from './world.js';
import { addStreetDetail } from './texturas-calles.js';

export const SKATE_CARLOS3 = [[520.0, -663.8], [521.4, -633.3], [573.9, -635.6], [593.8, -636.5],
  [592.3, -669.4], [571.6, -668.5], [571.7, -666.1], [562.3, -665.6]];
const PARQUES = [
  [[608.1, -572.1], [525.3, -588.7], [520.8, -621.5], [626.5, -626.0], [636.6, -529.7], [637.2, -523.8]],
  [[637.2, -523.8], [619.7, -521.9], [607.4, -520.9], [608.1, -572.1]],
];
// Paseo de Pedro Martín Zermeño (OSM way 352350293), tramo frente al skatepark.
const PASEO = [[506.8, -627.3], [625.8, -633.4]];
// Parque infantil, en el parque de OSM 341499661 (al este del skatepark).
const INFANTIL = [606, -652];

const HORMIGON = '#b9b6ae', HORMIGON_OSCURO = '#a19e96', ACERO = '#8d9296';
const GRAFITI = ['#d0493a', '#3a7fc0', '#e2b43a', '#5aa45a', '#8a4fb0', '#e07a2e', '#2f2f35'];

export function inSkateCarlos3(x, z, pad = 0) {
  if (pointInRing(x, z, SKATE_CARLOS3)) return true;
  if (!pad) return false;
  return [[pad, 0], [-pad, 0], [0, pad], [0, -pad]].some(([dx, dz]) => pointInRing(x + dx, z + dz, SKATE_CARLOS3));
}

export function prepareSkateCarlos3(map) {
  for (const p of PARQUES) map.areas.push({ k: 'park', p });
}

// Palmeras del paseo, al sur del skatepark (cada 6,5 m, en el borde sur de la banda de baldosa).
export function skateCarlos3Palms() {
  const [a, b] = PASEO;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const south = [-u[1], u[0]][1] > 0 ? [-u[1], u[0]] : [u[1], -u[0]];
  const out = [];
  for (let s = 4; s < len - 2; s += 6.5) {
    out.push({ x: a[0] + u[0] * s + south[0] * 3.6, z: a[1] + u[1] * s + south[1] * 3.6, kind: 'fan', palm: true, scale: 0.9 });
  }
  return out;
}

const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

// Muro bajo con paneles de grafiti.
function murete(m, f, s0, s1, y, h, seed) {
  box(m, f, s0, s1, y - 0.6, y + h, -0.12, 0.12, HORMIGON_OSCURO);
  box(m, f, s0 - 0.05, s1 + 0.05, y + h, y + h + 0.08, -0.16, 0.16, '#c9c6be');
  for (let s = s0 + 0.2; s < s1 - 0.6; s += 1.3 + hash(s + seed) * 1.6) {
    const w = 0.8 + hash(s * 3 + seed) * 1.8;
    const col = GRAFITI[Math.floor(hash(s * 7 + seed) * GRAFITI.length)];
    const top = y + 0.25 + hash(s * 11 + seed) * (h - 0.3);
    box(m, f, s, Math.min(s1 - 0.1, s + w), y + 0.08, top, 0.12, 0.14, col);
    box(m, f, s, Math.min(s1 - 0.1, s + w), y + 0.08, top, -0.14, -0.12, GRAFITI[(Math.floor(hash(s + seed) * 7) + 3) % 7]);
  }
}

// Rampa de cuarto de tubo (perfil escalonado en 6 tramos) que sube hacia +t.
function cuarto(m, f, s0, s1, t0, y, h, r) {
  let lastT = t0, lastY = y;
  for (let k = 1; k <= 6; k++) {
    const a = (k / 6) * Math.PI / 2;
    const t = t0 + r * Math.sin(a), yy = y + h * (1 - Math.cos(a));
    quad(m, f.at(s0, lastY, lastT), f.at(s1, lastY, lastT), f.at(s1, yy, t), f.at(s0, yy, t), HORMIGON);
    lastT = t; lastY = yy;
  }
  for (const s of [s0, s1]) box(m, f, s - 0.12, s, y, y + h, t0, t0 + r, HORMIGON_OSCURO);
  box(m, f, s0, s1, y + h - 0.05, y + h + 0.03, t0 + r - 0.06, t0 + r + 0.02, ACERO);
}

function cajon(m, f, s0, s1, t0, t1, y, h) {
  box(m, f, s0, s1, y, y + h, t0, t1, HORMIGON);
  box(m, f, s0, s1, y + h - 0.04, y + h + 0.02, t0 - 0.02, t0 + 0.05, ACERO);
  box(m, f, s0, s1, y + h - 0.04, y + h + 0.02, t1 - 0.05, t1 + 0.02, ACERO);
}

function barandilla(m, f, s0, s1, t, y, h) {
  for (const s of [s0 + 0.2, s1 - 0.2]) box(m, f, s - 0.04, s + 0.04, y, y + h, t - 0.04, t + 0.04, ACERO);
  box(m, f, s0, s1, y + h - 0.03, y + h + 0.03, t - 0.03, t + 0.03, ACERO);
}

function infantil(m, world) {
  const [x, z] = INFANTIL;
  const y = world.heightAt(x, z);
  const f = frame([x, z], [1, 0], [0, 1]);
  // Suelo de caucho, tobogán con torre, columpios y dos muelles.
  box(m, f, -6, 6, y - 0.3, y + 0.05, -5, 5, '#c0573f');
  box(m, f, -4, -2, y, y + 1.5, -1, 1, '#3d7fb8');
  for (const [s, t] of [[-4, -1], [-2, -1], [-4, 1], [-2, 1]]) box(m, f, s - 0.07, s + 0.07, y, y + 2.6, t - 0.07, t + 0.07, '#e1b33a');
  box(m, f, -4.2, -1.8, y + 2.5, y + 2.7, -1.2, 1.2, '#d0493a');
  quad(m, f.at(-2, y + 1.5, -0.4), f.at(-2, y + 1.5, 0.4), f.at(1.2, y + 0.25, 0.4), f.at(1.2, y + 0.25, -0.4), '#e1b33a');
  for (const s of [2.5, 5.5]) {
    box(m, f, s - 0.06, s + 0.06, y, y + 2.3, 2.2, 2.32, ACERO);
    box(m, f, s - 0.06, s + 0.06, y, y + 2.3, 4.2, 4.32, ACERO);
  }
  box(m, f, 2.5, 5.5, y + 2.25, y + 2.35, 2.2, 4.3, ACERO);
  for (const s of [3.3, 4.7]) box(m, f, s - 0.25, s + 0.25, y + 0.45, y + 0.52, 3.1, 3.4, '#2f2f35');
  for (const [s, t, col] of [[1.5, -3, '#5aa45a'], [3.5, -3, '#e07a2e']]) {
    box(m, f, s - 0.05, s + 0.05, y, y + 0.45, t - 0.05, t + 0.05, ACERO);
    box(m, f, s - 0.35, s + 0.35, y + 0.45, y + 0.8, t - 0.15, t + 0.15, col);
  }
}

export function buildSkateCarlos3(world) {
  const m = mesher(2);
  const ring = SKATE_CARLOS3;
  const [sw, se, nw] = [ring[1], ring[3], ring[0]];
  const len = Math.hypot(se[0] - sw[0], se[1] - sw[1]);
  const u = [(se[0] - sw[0]) / len, (se[1] - sw[1]) / len];
  const depth = Math.hypot(nw[0] - sw[0], nw[1] - sw[1]);
  const v = [(nw[0] - sw[0]) / depth, (nw[1] - sw[1]) / depth];
  const f = frame(sw, u, v);
  // La losa va a la cota más alta de la planta (el terreno baja hacia el norte); el relleno tapa el desnivel.
  const y = Math.max(...ring.map(([x, z]) => world.heightAt(x, z)), world.heightAt(556, -650)) + 0.08;
  const step = depth * 0.52, up = 0.7;
  // Losa: nivel bajo al sur, nivel alto al norte.
  box(m, f, 0, len, y - 1.6, y, 0, step, HORMIGON);
  box(m, f, 0, len, y - 1.6, y + up, step, depth, '#bebbb3');
  for (let s = 3; s < len; s += 3) box(m, f, s - 0.03, s + 0.03, y + 0.004, y + 0.012, 0.1, step - 0.1, '#a6a39b');
  for (let s = 3; s < len; s += 3) box(m, f, s - 0.03, s + 0.03, y + up + 0.004, y + up + 0.012, step + 0.1, depth - 3.3, '#a9a69e');
  // Escalón corrido con rampas, bancos de grafiti y escalera al este.
  for (const [s0, s1] of [[4, 11], [20, 27], [38, 45]]) {
    quad(m, f.at(s0, y, step - 2.2), f.at(s1, y, step - 2.2), f.at(s1, y + up, step), f.at(s0, y + up, step), HORMIGON);
  }
  for (const [s0, s1, k] of [[13, 18, 1], [29, 36, 2], [47, 53, 3]]) {
    box(m, f, s0, s1, y, y + 0.45, step - 1.2, step, HORMIGON_OSCURO);
    box(m, f, s0, s1, y + 0.05, y + 0.4, step - 1.22, step - 1.2, GRAFITI[k]);
  }
  for (let k = 0; k < 4; k++) box(m, f, len - 14, len - 8, y, y + up * (k + 1) / 4, step - 1.6 + k * 0.4, step, HORMIGON_OSCURO);
  barandilla(m, f, len - 14, len - 8, step - 0.9, y + 0.35, 0.6);
  // Nivel alto: cuartos de tubo contra el murete norte.
  for (const [s0, s1] of [[6, 18], [26, 40], [50, 62]]) cuarto(m, f, s0, s1, depth - 3.2, y + up, 1.6, 2.6);
  // Nivel bajo: cajones, barandillas y una pirámide.
  cajon(m, f, 8, 14, 5, 6.6, y, 0.45);
  cajon(m, f, 30, 33, 6, 9, y, 0.5);
  barandilla(m, f, 18, 25, 8, y, 0.45);
  barandilla(m, f, 42, 48, 4.5, y, 0.4);
  const P = [56, 5, 62, 11];
  box(m, f, P[0] + 1.2, P[2] - 1.2, y, y + 0.6, P[1] + 1.2, P[3] - 1.2, HORMIGON_OSCURO);
  quad(m, f.at(P[0], y, P[1]), f.at(P[2], y, P[1]), f.at(P[2] - 1.2, y + 0.6, P[1] + 1.2), f.at(P[0] + 1.2, y + 0.6, P[1] + 1.2), HORMIGON);
  quad(m, f.at(P[2], y, P[3]), f.at(P[0], y, P[3]), f.at(P[0] + 1.2, y + 0.6, P[3] - 1.2), f.at(P[2] - 1.2, y + 0.6, P[3] - 1.2), HORMIGON);
  quad(m, f.at(P[0], y, P[3]), f.at(P[0], y, P[1]), f.at(P[0] + 1.2, y + 0.6, P[1] + 1.2), f.at(P[0] + 1.2, y + 0.6, P[3] - 1.2), HORMIGON);
  quad(m, f.at(P[2], y, P[1]), f.at(P[2], y, P[3]), f.at(P[2] - 1.2, y + 0.6, P[3] - 1.2), f.at(P[2] - 1.2, y + 0.6, P[1] + 1.2), HORMIGON);
  // Muretes con grafitis al norte y al oeste; bordillo al sur y al este.
  murete(m, frame(nw, u, v), 0, len, y + up, 1.0, 3);
  murete(m, frame(sw, v, [-u[0], -u[1]]), 0, depth, y, 1.0, 9);
  box(m, f, 0, len, y - 0.4, y + 0.18, -0.25, 0, '#cfccc4');
  box(m, frame(se, v, u), 0, depth, y - 0.4, y + up + 0.18, 0, 0.25, '#cfccc4');
  // Farolas de la pista.
  for (const s of [12, 36, 60]) {
    box(m, f, s - 0.09, s + 0.09, y, y + 7, -0.6, -0.42, '#5b6066');
    box(m, f, s - 0.4, s + 0.4, y + 6.9, y + 7.1, -0.75, -0.25, '#3c3f44');
  }
  infantil(m, world);
  // El nivel bajo hace de suelo; el coche no entra por los muretes.
  for (let s = 0; s <= depth; s += 1.5) {
    const [x, , z] = f.at(-0.1, 0, s);
    world.addObstacle?.(x, z, 0.3);
  }
  for (let s = 0; s <= len; s += 1.5) {
    const [x, , z] = f.at(s, 0, depth + 0.1);
    world.addObstacle?.(x, z, 0.3);
  }

  const material = addStreetDetail(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { floor: 0.9, wall: 0.7 });
  const mesh = new THREE.Mesh(m.geometry(), material);
  mesh.name = 'Plaza de Deportes Urbanos Carlos III';
  const group = new THREE.Group();
  group.name = 'Skatepark y jardines de Carlos III';
  group.add(mesh);
  return group;
}
