// Muralla del Mar (Muralla de Carlos III, OSM w49261214) a lo largo del paseo de Alfonso XII: un muro de
// contención casi vertical, con talud de sillería, cordón y parapeto de ladrillo, y el adarve arriba.
// El MDT de 5 m la convertía en una cuesta de hierba de 15 m; aquí el relieve se escalona en la línea de la
// muralla (arriba la cota de la calle Muralla del Mar, abajo la del paseo) y el muro tapa el escalón.
// Solo donde el salto pasa de 4 m. Perfil como el de la muralla del Arsenal (arsenal.js); vista en Google
// Maps, solo mirada.
import * as THREE from '../vendor/three.module.js';
import { mesher, quad, textures } from './landmarks-kit.js';

// Tramos de la muralla (vértices de w49261214) que dan al paseo.
// Los dos tramos se cortan antes del cruce de la calle con la boca del túnel (x 440–477), que se queda como estaba.
const RUNS = [
  [[16.8, 183.7], [26.5, 185.5], [85.2, 187.1], [86.2, 195.4], [118, 199.6], [149.7, 193], [149.4, 181.7],
    [209.5, 173.3], [261.5, 165.8], [267.5, 182.3], [371.2, 183.4], [440, 145.1]],
  [[477, 93.9], [541.4, 78.3], [608.6, 61.9]],
];
const BACK = 10;
const SHOULDER = 2.6;
const FRONT = 8;
const CAP = 8.6;
const MIN_DROP = 4;
const STATION = 3;

const ASHLAR = ['#d6c9ae', '#cfc1a4', '#dacfb6'];
const CORDON = '#efe4d0';
const BRICK = '#c98d77';
const COPING = '#e9e1cf';
const WALK = '#cdbf9f';
const DAMP = '#b8a98a';

function sampler(map) {
  const { x0, z0, step, nx, nz, h } = map.terrain;
  return (x, z) => {
    const fx = Math.max(0, Math.min(nx - 1.001, (x - x0) / step)), fz = Math.max(0, Math.min(nz - 1.001, (z - z0) / step));
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const at = (a, b) => h[(j + b) * nx + i + a] / 10;
    return at(0, 0) * (1 - u) * (1 - v) + at(1, 0) * u * (1 - v) + at(0, 1) * (1 - u) * v + at(1, 1) * u * v;
  };
}

// Estaciones cada 3 m con la cota de arriba y la del pie, y la normal hacia el lado bajo.
function stations(height) {
  const runs = [];
  for (const run of RUNS) {
    const list = [];
    for (let i = 0; i + 1 < run.length; i++) {
      const [ax, az] = run[i], [bx, bz] = run[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const u = [(bx - ax) / len, (bz - az) / len];
      let n = [-u[1], u[0]];
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      // El lado bajo se decide por la cota, no por el sentido del trazado (los baluartes dan la vuelta).
      if (height(mx + n[0] * 12, mz + n[1] * 12) > height(mx - n[0] * 12, mz - n[1] * 12)) n = [-n[0], -n[1]];
      const parts = Math.max(1, Math.round(len / STATION));
      for (let k = 0; k <= parts; k++) {
        if (k === 0 && list.length) continue;
        const x = ax + (bx - ax) * k / parts, z = az + (bz - az) * k / parts;
        const top = Math.max(height(x - n[0] * BACK, z - n[1] * BACK), height(x - n[0] * 13, z - n[1] * 13));
        const foot = Math.min(height(x + n[0] * FRONT, z + n[1] * FRONT), height(x + n[0] * 11, z + n[1] * 11));
        list.push({ x, z, n, seg: i, top, foot });
      }
    }
    // Cotas suavizadas a lo largo para que la coronación no vaya a saltos.
    const smooth = (key) => list.map((_, i) => {
      const near = list.slice(Math.max(0, i - 3), i + 4);
      return near.reduce((s, p) => s + p[key], 0) / near.length;
    });
    const tops = smooth('top'), foots = smooth('foot');
    list.forEach((p, i) => Object.assign(p, { top: tops[i], foot: foots[i], on: tops[i] - foots[i] >= MIN_DROP }));
    runs.push(list);
  }
  return runs;
}

// Distancia con signo (positiva hacia el paseo) al tramo con muralla más cercano.
function nearest(runs, x, z) {
  let best = null;
  for (const list of runs) {
    for (let i = 0; i + 1 < list.length; i++) {
      const a = list[i], b = list[i + 1];
      if (!a.on || !b.on) continue;
      const dx = b.x - a.x, dz = b.z - a.z;
      const L2 = dx * dx + dz * dz;
      const raw = ((x - a.x) * dx + (z - a.z) * dz) / L2;
      // Más allá del extremo de un tramo con muro no se toca nada (bocas de túnel, el Batel, cruces).
      const first = i === 0 || !list[i - 1].on, last = i === list.length - 2 || !list[i + 2]?.on;
      const outside = (first && raw < 0) || (last && raw > 1);
      const t = Math.max(0, Math.min(1, raw));
      const px = a.x + dx * t, pz = a.z + dz * t;
      const dist = Math.hypot(x - px, z - pz);
      if (best && dist >= best.dist) continue;
      const n = t < 0.5 ? a.n : b.n;
      const d = (x - px) * n[0] + (z - pz) * n[1];
      best = { dist, d, outside, top: a.top + (b.top - a.top) * t, foot: a.foot + (b.foot - a.foot) * t };
    }
  }
  return best?.outside ? null : best;
}

export function prepareMurallaMar(map) {
  const height = sampler(map);
  const runs = stations(height);
  map.murallaMar = runs;
  const { x0, z0, step, nx, nz, h } = map.terrain;
  const all = runs.flat();
  const xs = all.map((p) => p.x), zs = all.map((p) => p.z);
  const [minX, maxX, minZ, maxZ] = [Math.min(...xs) - 15, Math.max(...xs) + 15, Math.min(...zs) - 15, Math.max(...zs) + 15];
  const changes = [];
  for (let j = 0; j < nz; j++) {
    const z = z0 + j * step;
    if (z < minZ || z > maxZ) continue;
    for (let i = 0; i < nx; i++) {
      const x = x0 + i * step;
      if (x < minX || x > maxX) continue;
      const near = nearest(runs, x, z);
      if (!near || near.dist > Math.max(BACK, FRONT) + 0.5) continue;
      const { d, top, foot } = near;
      if (d >= -BACK && d < -SHOULDER) changes.push([j * nx + i, Math.max(h[j * nx + i], Math.round(top * 10))]);
      else if (d >= -SHOULDER && d <= FRONT) changes.push([j * nx + i, Math.min(h[j * nx + i], Math.round(foot * 10))]);
    }
  }
  for (const [k, v] of changes) h[k] = v;
}

// Tramos con muro propio: ahí details.js no levanta la muralla genérica.
export function inMurallaMar(world, x, z) {
  const runs = world.data.murallaMar;
  if (!runs) return false;
  const near = nearest(runs, x, z);
  return !!near && near.dist < 3.5;
}

export function buildMurallaMar(world, skip = () => false) {
  const runs = world.data.murallaMar;
  // Sillería con su textura de hiladas para el talud, cordón y albardilla; ladrillo aparejado en el parapeto.
  const m = mesher(1.8);
  const bricks = mesher(1.2);
  let pieces = 0;
  for (const list of runs ?? []) {
    for (let i = 0; i + 1 < list.length; i++) {
      const a = list[i], b = list[i + 1];
      if (!a.on || !b.on) continue;
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
      if (skip(mx, mz)) continue;
      pieces++;
      // Normal del tramo al que pertenece la pieza; en los vértices, la junta de abajo cierra la esquina.
      const na = a.seg === b.seg ? a.n : b.n, nb = na;
      const P = (p, nn, o, y) => [p.x + nn[0] * o, y, p.z + nn[1] * o];
      const batter = (p) => Math.max(1.2, (p.top - p.foot) * 0.24);
      const stone = ASHLAR[i % ASHLAR.length];
      // Talud de sillería, del cordón al pie, con la franja de abajo más oscura (humedad y salitre).
      const lerp = (p, k) => [p.top - 0.75 + (p.foot - 0.8 - (p.top - 0.75)) * k, 0.3 + (batter(p) - 0.3) * k];
      const [ya, oa] = lerp(a, 0.82), [yb, ob] = lerp(b, 0.82);
      quad(m, P(a, na, 0.3, a.top - 0.75), P(b, nb, 0.3, b.top - 0.75), P(b, nb, ob, yb), P(a, na, oa, ya), stone);
      quad(m, P(a, na, oa, ya), P(b, nb, ob, yb), P(b, nb, batter(b), b.foot - 0.8), P(a, na, batter(a), a.foot - 0.8), DAMP);
      // Cordón: moldura de media caña, en cuatro facetas.
      const ring = [[0.3, -0.75], [0.48, -0.7], [0.58, -0.6], [0.48, -0.5], [0.3, -0.45], [0, -0.45]];
      for (let j = 0; j + 1 < ring.length; j++) {
        const [o0, y0] = ring[j], [o1, y1] = ring[j + 1];
        quad(m, P(a, na, o0, a.top + y0), P(b, nb, o0, b.top + y0), P(b, nb, o1, b.top + y1), P(a, na, o1, a.top + y1), CORDON);
      }
      // Parapeto de ladrillo con albardilla clara.
      for (const o of [0, -0.6]) quad(bricks, P(a, na, o, a.top - 0.45), P(b, nb, o, b.top - 0.45), P(b, nb, o, b.top + 1.05), P(a, na, o, a.top + 1.05), BRICK);
      quad(m, P(a, na, 0.1, a.top + 0.95), P(b, nb, 0.1, b.top + 0.95), P(b, nb, 0.1, b.top + 1.05), P(a, na, 0.1, a.top + 1.05), COPING);
      quad(m, P(a, na, 0.05, a.top + 1.05), P(b, nb, 0.05, b.top + 1.05), P(b, nb, -0.65, b.top + 1.05), P(a, na, -0.65, a.top + 1.05), COPING);
      // Adarve: losa a la cota de arriba que tapa el escalón del relieve.
      quad(m, P(a, na, -0.6, a.top + 0.04), P(b, nb, -0.6, b.top + 0.04), P(b, nb, -CAP, b.top + 0.04), P(a, na, -CAP, a.top + 0.04), WALK);
      // Junta del talud con el tramo siguiente en las esquinas salientes de los baluartes.
      if (b.seg !== a.seg || i + 2 >= list.length) continue;
      const c = list[i + 2];
      if (c && c.seg !== b.seg && c.on) {
        quad(m, P(b, b.n, 0.3, b.top - 0.75), P(b, c.n, 0.3, b.top - 0.75), P(b, c.n, batter(b), b.foot - 0.8), P(b, b.n, batter(b), b.foot - 0.8), stone);
      }
    }
  }
  const maps = textures();
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, map: maps.ashlar ?? null, side: THREE.DoubleSide }));
  mesh.name = 'Muralla del Mar sobre el paseo';
  mesh.userData.pieces = pieces;
  const brickMesh = new THREE.Mesh(bricks.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, map: maps.brick ?? null, side: THREE.DoubleSide }));
  brickMesh.name = 'Muralla del Mar: parapeto';
  const group = new THREE.Group();
  group.name = 'Muralla del Mar';
  group.add(mesh, brickMesh);
  return group;
}
