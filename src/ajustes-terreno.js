// Dos sitios donde el relieve (MDT de 5 m) no casaba con la ciudad, revisados con la vista aérea y
// Street View:
// - Frente al Museo Naval: el terreno bajaba en rampa hasta el agua y parecía una playa. En realidad
//   hay una explanada llana que acaba en un muelle vertical con pretil de mampostería, y las doce
//   piezas de artillería están sobre ese pretil.
// - Plaza Juan XXIII: el recinto redondo junto a la calle del Parque salía como un hoyo con mar. Es un
//   estanque bajo en la mitad sur y, al norte, un patio cerrado por un muro de piedra con arcos. Entre los
//   dos, el muro de mampostería con ventanas enmarcadas que se ve detrás del estanque en Street View.
import * as THREE from '../vendor/three.module.js';
import { box, frame, inset, mesher, quad, noise } from './landmarks-kit.js';
import { pointInRing } from './world.js';

// ---------- Museo Naval ----------
// Mismo eje que la batería de distritos.js: s a lo largo de la fachada, t hacia la dársena.
export const NAVAL = { origin: [-171.3, 247.4], along: [-0.972, 0.235], out: [0.235, 0.972], s0: -21, s1: 60, back: -10, edge: 10.5, top: 2.05 };
const navalLocal = (x, z) => {
  const dx = x - NAVAL.origin[0], dz = z - NAVAL.origin[1];
  return [dx * NAVAL.along[0] + dz * NAVAL.along[1], dx * NAVAL.out[0] + dz * NAVAL.out[1]];
};
const inNavalStrip = (s, t, pad = 0) => s >= NAVAL.s0 - pad && s <= NAVAL.s1 + pad;
export const navalEsplanade = (x, z) => {
  const [s, t] = navalLocal(x, z);
  return inNavalStrip(s, t) && t >= NAVAL.back && t < NAVAL.edge;
};
// Árboles: la explanada solo lleva palmeras, en hilera junto a la fachada.
export const navalManagesTrees = (x, z) => {
  const [s, t] = navalLocal(x, z);
  return inNavalStrip(s, t, 3) && t >= -11 && t < NAVAL.edge + 2;
};
export function navalPalms() {
  const f = frame(NAVAL.origin, NAVAL.along, NAVAL.out);
  const out = [];
  for (let s = NAVAL.s0 + 4; s <= NAVAL.s1 - 2; s += 8.6) {
    const [x, , z] = f.at(s, 0, -6.5);
    out.push({ x, z, kind: 'date', palm: true, scale: 0.95 + 0.15 * noise(x, z) });
  }
  return out;
}

// ---------- Plaza Juan XXIII ----------
// Contorno del agua de OSM (recinto redondo) y su partición, medida sobre la vista aérea.
export const JUAN_ROUND = [[-184, -516], [-186, -519], [-187, -520], [-190, -521], [-192, -522], [-194, -522], [-196, -523],
  [-199, -522], [-201, -522], [-204, -521], [-206, -520], [-208, -518], [-209, -516], [-210, -514], [-211, -512], [-212, -508],
  [-212, -506], [-212, -502], [-211, -500], [-210, -498], [-208, -496], [-206, -494], [-205, -493], [-203, -492], [-200, -491],
  [-198, -491], [-195, -491], [-193, -491], [-191, -492], [-189, -493], [-187, -494], [-185, -495], [-184, -496]];
const POND = [[-211.6, -503], ...JUAN_ROUND.slice(17), [-184, -500.5]];
const COURT = [...JUAN_ROUND.slice(0, 17), [-211.6, -503], [-196, -501.5], [-194, -513], [-185, -511]];
// Cota de la plaza: unos 4,1 m junto a la calle del Parque y 5 m al norte.
const plazaLevel = (z) => THREE.MathUtils.lerp(4.15, 4.95, THREE.MathUtils.clamp((-490 - z) / 34, 0, 1));
const inRound = (x, z) => x > -214 && x < -182 && z > -525 && z < -489 && pointInRing(x, z, JUAN_ROUND);

// Ajusta las muestras del relieve antes de crear el mundo (el MDT se pinta con ellas).
// ---------- rambla de Benipila ----------
// El MDT05 da el cauce encauzado con fondo plano (el láser no ve el lecho: 3-4 m justos) y, con celdas de 5 m,
// convierte los muros en rampas de 10-15 m. En la realidad (Street View desde la pasarela junto a la Comisaría
// y foto esférica dentro del cauce junto al Cartagonova, solo miradas) el cauce va entre muros verticales de
// hormigón y el fondo es de tierra con matorral. Dentro de su polígono de OSM: una franja de RAMBLA.wall m
// junto al borde queda a la cota de la orilla (ahí se levanta el muro, rambla.js) y, más adentro, el fondo
// baja RAMBLA.extra. Las calzadas con perfil propio (no los puentes, que pasan por encima) conservan el
// terreno que pisan. Profundidad aproximada.
export const RAMBLA = { extra: 2.5, floor: 0.6, keep: 4, wall: 2.5 };
let surface = null;

// Cota exacta en las celdas que corta la línea de los muros (misma partición en triángulos que la malla).
export function ramblaField(rs, field, x, z) {
  const gx = (x - rs.x0) / rs.step, gz = (z - rs.z0) / rs.step;
  const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz, w = rs.nx;
  const a = field[iz * w + ix], b = field[iz * w + ix + 1], c = field[(iz + 1) * w + ix], d = field[(iz + 1) * w + ix + 1];
  return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
}
export function ramblaHoleAt(rs, x, z) {
  const ix = Math.floor((x - rs.x0) / rs.step), iz = Math.floor((z - rs.z0) / rs.step);
  return rs.holes.has(iz * rs.nx + ix);
}

export function ramblaRing(map) {
  return map.areas.find((a) => a.k === 'water' && a.p.length > 100 && (() => {
    const zs = a.p.map((p) => p[1]);
    return Math.max(...zs) - Math.min(...zs) > 1500;
  })())?.p;
}

function deepenRambla(map) {
  const ring = ramblaRing(map);
  if (!ring) return;
  const { x0, z0, step, nx, nz, h } = map.terrain;
  const original = h.slice();
  // Qué vértices son talud de hormigón (1) y cuáles fondo de grava (2), para pintarlos (city.js).
  const lining = map.terrain.lining = new Uint8Array(nx * nz);
  const ground = (x, z) => {
    const gx = Math.max(0, Math.min(nx - 1.001, (x - x0) / step)), gz = Math.max(0, Math.min(nz - 1.001, (z - z0) / step));
    const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
    const v = (i, j) => original[(iz + j) * nx + ix + i];
    return ((v(0, 0) * (1 - fx) + v(1, 0) * fx) * (1 - fz) + (v(0, 1) * (1 - fx) + v(1, 1) * fx) * fz) / 10;
  };
  const edge = (x, z) => {
    let best = null;
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
      const p = [a[0] + dx * t, a[1] + dz * t];
      const d = Math.hypot(x - p[0], z - p[1]);
      if (!best || d < best.d) best = { d, p };
    }
    return best;
  };
  // Calzadas que no son puentes y llevan perfil, o se conducen: el terreno bajo ellas no se toca.
  // Solo las que pasan cerca de la rambla: con los barrios y las rutas el mapa tiene miles de calles.
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const [minX, maxX, minZ, maxZ] = [Math.min(...xs) - 40, Math.max(...xs) + 40, Math.min(...zs) - 40, Math.max(...zs) + 40];
  const kept = map.roads.filter((r) => !r.b && (r.e || /^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|service)/.test(r.k ?? ''))
    && r.p.some(([x, z], i) => {
      const [px, pz] = r.p[Math.max(0, i - 1)];
      return Math.max(x, px) > minX && Math.min(x, px) < maxX && Math.max(z, pz) > minZ && Math.min(z, pz) < maxZ;
    }));
  const nearKept = (x, z) => kept.some((r) => r.p.some((q, i) => {
    if (!i) return false;
    const a = r.p[i - 1], dx = q[0] - a[0], dz = q[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < (r.w ?? 6) / 2 + RAMBLA.keep;
  }));
  // Dos campos por vértice: la cota de la calle junto al cauce (top) y la del fondo (bed). El relieve toma
  // el fondo dentro de la línea de los muros (inner) y la calle fuera. Las celdas que la línea corta no se
  // pintan (city.js, world.terrainHoles): rambla.js las rellena con la cota exacta de cada lado y levanta
  // el muro vertical en la línea, que así no queda tapado por las rampas de la rejilla de 5 m.
  const inner = inset(ring, RAMBLA.wall);
  const ix0 = Math.max(0, Math.floor((Math.min(...xs) - x0) / step) - 2), ix1 = Math.min(nx - 1, Math.ceil((Math.max(...xs) - x0) / step) + 2);
  const iz0 = Math.max(0, Math.floor((Math.min(...zs) - z0) / step) - 2), iz1 = Math.min(nz - 1, Math.ceil((Math.max(...zs) - z0) / step) + 2);
  const top = new Float32Array(nx * nz).fill(NaN), bed = new Float32Array(nx * nz).fill(NaN);
  const state = new Uint8Array(nx * nz); // 1 calle, 2 fondo, 3 calzada que cruza a nivel
  for (let iz = iz0; iz <= iz1; iz++) {
    for (let ix = ix0; ix <= ix1; ix++) {
      const x = x0 + ix * step, z = z0 + iz * step, k = iz * nx + ix;
      const here = original[k] / 10;
      if (nearKept(x, z)) { top[k] = bed[k] = here; state[k] = 3; continue; }
      const inOuter = pointInRing(x, z, ring);
      top[k] = inOuter ? Math.max(here, ...(() => { const { d, p } = edge(x, z); const o = d > 0.01 ? [(p[0] - x) / d, (p[1] - z) / d] : [0, 0]; return [ground(...p), ground(p[0] + o[0] * 3, p[1] + o[1] * 3)]; })()) : here;
      if (pointInRing(x, z, inner)) { bed[k] = Math.max(here - RAMBLA.extra, RAMBLA.floor); state[k] = 2; } else state[k] = 1;
    }
  }
  // Fondo llano: el MDT deja lomas de tierra dentro del cauce; cada vértice baja a la cota más baja de su entorno.
  const flat = bed.slice();
  for (let iz = iz0; iz <= iz1; iz++) {
    for (let ix = ix0; ix <= ix1; ix++) {
      const k = iz * nx + ix;
      if (state[k] !== 2) continue;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        const q = (iz + j) * nx + ix + i;
        if (state[q] === 2 && bed[q] < flat[k]) flat[k] = bed[q];
      }
    }
  }
  bed.set(flat);
  // El fondo de los vértices de fuera es el de sus vecinos de dentro (para que el fondo junto al muro sea llano).
  for (let iz = iz0; iz <= iz1; iz++) {
    for (let ix = ix0; ix <= ix1; ix++) {
      const k = iz * nx + ix;
      if (!Number.isNaN(bed[k])) continue;
      let best = Infinity;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        const q = (iz + j) * nx + ix + i;
        if (state[q] === 2 && bed[q] < best) best = bed[q];
      }
      bed[k] = best < Infinity ? best : Math.max(top[k] - RAMBLA.extra, RAMBLA.floor);
    }
  }
  const holes = new Set();
  for (let iz = iz0; iz < iz1; iz++) {
    for (let ix = ix0; ix < ix1; ix++) {
      const k = iz * nx + ix, corners = [k, k + 1, k + nx, k + nx + 1].map((q) => state[q]);
      if (corners.includes(3) || corners.includes(0)) continue;
      if (corners.includes(1) && corners.includes(2)) holes.add(k);
    }
  }
  for (let iz = iz0; iz <= iz1; iz++) {
    for (let ix = ix0; ix <= ix1; ix++) {
      const k = iz * nx + ix;
      if (state[k] === 2) { h[k] = Math.round(bed[k] * 10); lining[k] = 2; }
      else if (state[k] === 1 && pointInRing(x0 + ix * step, z0 + iz * step, ring)) { h[k] = Math.round(top[k] * 10); lining[k] = 1; }
    }
  }
  map.terrain.rambla = surface = { inner, holes, top, bed, x0, z0, step, nx, nz };
  // La coronación del talud, justo fuera del cauce, también es de hormigón: así el talud entero sale gris.
  for (let iz = Math.max(0, Math.floor((Math.min(...zs) - z0) / step) - 2); iz <= Math.min(nz - 1, Math.ceil((Math.max(...zs) - z0) / step) + 2); iz++) {
    for (let ix = Math.max(0, Math.floor((Math.min(...xs) - x0) / step) - 2); ix <= Math.min(nx - 1, Math.ceil((Math.max(...xs) - x0) / step) + 2); ix++) {
      const x = x0 + ix * step, z = z0 + iz * step;
      const k = iz * nx + ix;
      if (lining[k]) continue;
      const touches = [-1, 1].some((o) => lining[k + o] === 2 || lining[k + o * nx] === 2 || lining[k + o] === 1 || lining[k + o * nx] === 1);
      if (!touches || pointInRing(x, z, ring) || edge(x, z).d > step * 1.2 || nearKept(x, z)) continue;
      lining[k] = 1;
    }
  }
}

// ---------- Oficina de Turismo de las Puertas de San José ----------
// El MDT sube hacia el norte bajo la oficina y la dejaba medio enterrada. En realidad el edificio y la
// acera de delante están a una sola cota (foto de Commons «Puertas de San José»): se allana una banda
// que va de la fachada oeste (A→B, del mapa) 4 m hacia la calle y 10 m hacia la explanada de detrás.
const TURISMO_PAD = { a: [584.1, -395.4], b: [589.8, -364.7], level: 20.0 };
function flattenTurismo(map) {
  const { x0, z0, step, nx, nz, h } = map.terrain;
  const { a, b, level } = TURISMO_PAD;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const n = [-u[1], u[0]]; // hacia el oeste, la calle
  for (let iz = Math.floor((-405 - z0) / step); iz <= Math.ceil((-355 - z0) / step); iz++) {
    for (let ix = Math.floor((570 - x0) / step); ix <= Math.ceil((610 - x0) / step); ix++) {
      if (ix < 0 || iz < 0 || ix >= nx || iz >= nz) continue;
      const dx = x0 + ix * step - a[0], dz = z0 + iz * step - a[1];
      const s = dx * u[0] + dz * u[1], t = dx * n[0] + dz * n[1];
      if (s > -3 && s < len + 2 && t > -10 && t < 4) h[iz * nx + ix] = Math.round(level * 10);
    }
  }
}

export function prepareTerrainFixes(map, extras) {
  const { x0, z0, step, nx, nz, h } = map.terrain;
  for (let iz = 0; iz < nz; iz++) {
    const z = z0 + iz * step;
    if (z < -540 || z > 290) continue;
    for (let ix = 0; ix < nx; ix++) {
      const x = x0 + ix * step;
      if (x < -240 || x > -140) continue;
      const k = iz * nx + ix;
      const [s, t] = navalLocal(x, z);
      if (inNavalStrip(s, t)) {
        // La rejilla guarda decímetros.
        if (t >= NAVAL.back && t < NAVAL.edge) h[k] = Math.max(h[k], Math.round((NAVAL.top - 0.05) * 10));
        else if (t >= NAVAL.edge && t < NAVAL.edge + 9) h[k] = Math.min(h[k], -60);
      }
      // El recinto redondo y una franja de 3 m: a la cota de la plaza.
      if (x > -217 && x < -179 && z > -528 && z < -486) {
        let near = inRound(x, z);
        for (const [dx, dz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) near ||= inRound(x + dx, z + dz);
        if (near) h[k] = Math.max(h[k], Math.round(plazaLevel(z) * 10));
      }
    }
  }
  flattenTurismo(map);
  // Y deja de ser una fuente de OSM (monuments.js la dibujaba como una pileta que lo llenaba entero).
  if (extras?.fountains) extras.fountains = extras.fountains.filter(({ p }) => !(p.length > 20 && p.every(([x, z]) => inRound(x, z) || Math.hypot(x + 198, z + 507) < 20)));
  deepenRambla(map);
  // El recinto deja de ser «agua» para el minimapa y el resto del juego.
  for (const area of map.areas) {
    if (area.k === 'water' && area.p.length === 36 && Math.hypot(area.p[0][0] + 184, area.p[0][1] + 516) < 2) area.k = 'plaza';
  }
}

// Cota fina para vehículos y peatones (el relieve tiene celdas de 5 m).
export function fixesGround(x, z, ground) {
  if (x > -240 && x < -140 && z > 225 && z < 290) {
    const [s, t] = navalLocal(x, z);
    if (inNavalStrip(s, t) && t >= NAVAL.back && t < NAVAL.edge) return Math.max(ground, NAVAL.top);
  }
  if (inRound(x, z)) return Math.max(ground, plazaLevel(z));
  if (surface && x > -1320 && x < -690 && ramblaHoleAt(surface, x, z)) {
    return ramblaField(surface, pointInRing(x, z, surface.inner) ? surface.bed : surface.top, x, z);
  }
  return ground;
}

// ---------- dibujo ----------
const RUBBLE = ['#b59c7e', '#a88f72', '#bba586', '#9f876b'];
const PINK = '#d6a798';
const CURB = '#cfc6b4';

// Muro de mampostería entre dos puntos, con tono por tramos para que no parezca liso.
function rubbleWall(m, a, b, y0, y1, thick, seed) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const f = frame(a, [(b[0] - a[0]) / len, (b[1] - a[1]) / len], [(b[1] - a[1]) / len, -(b[0] - a[0]) / len]);
  const parts = Math.max(1, Math.round(len / 2.5));
  for (let i = 0; i < parts; i++) {
    const tone = RUBBLE[(i + seed) % RUBBLE.length];
    box(m, f, (len * i) / parts, (len * (i + 1)) / parts, y0, y1, -thick / 2, thick / 2, tone);
  }
  return f;
}

function navalQuay(m, world) {
  const { s0, s1, edge, back, top } = NAVAL;
  const f = frame(NAVAL.origin, NAVAL.along, NAVAL.out);
  // Explanada de losas grises, algo por encima del relieve.
  const cell = 2;
  for (let s = s0; s < s1; s += cell) {
    for (let t = back; t < edge - 0.9; t += cell) {
      const t1 = Math.min(t + cell, edge - 0.9);
      const tone = noise(s * 0.7, t * 0.7) > 0.6 ? '#a7a39a' : noise(t, s) > 0.5 ? '#b5b1a7' : '#bdb9ae';
      quad(m, f.at(s, top + 0.04, t), f.at(s + cell, top + 0.04, t), f.at(s + cell, top + 0.04, t1), f.at(s, top + 0.04, t1), tone);
    }
  }
  // Cantil vertical hacia la dársena y pretil de mampostería con albardilla.
  for (let s = s0; s < s1; s += 3) {
    const s2 = Math.min(s1, s + 3);
    const tone = RUBBLE[Math.floor(s / 3 + 40) % RUBBLE.length];
    quad(m, f.at(s, -2.5, edge), f.at(s2, -2.5, edge), f.at(s2, top, edge), f.at(s, top, edge), '#8d7b66');
    box(m, f, s, s2, top, top + 0.95, edge - 0.95, edge, tone);
    box(m, f, s, s2, top + 0.95, top + 1.08, edge - 1.0, edge + 0.05, '#c8bba5');
  }
  // Testeros de los extremos.
  for (const s of [s0, s1]) quad(m, f.at(s, -2.5, edge), f.at(s, -2.5, back), f.at(s, top, back), f.at(s, top, edge), '#8d7b66');
  for (let s = s0; s < s1; s += 2) {
    const [x, , z] = f.at(s + 1, 0, edge - 0.5);
    world.addObstacle(x, z, 0.6);
  }
}

// Muro de piedra con arcos (soportales) que cierra el patio del recinto por el oeste y el norte.
function arcadeWall(m, world) {
  // El contorno de OSM tiene tramos de 1-3 m: se reparte de nuevo en vanos iguales de unos 4,5 m.
  const src = JUAN_ROUND.slice(2, 18);
  const cum = [0];
  for (let i = 1; i < src.length; i++) cum.push(cum[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
  const total = cum[cum.length - 1];
  const bays = Math.round(total / 4.5);
  const ring = Array.from({ length: bays + 1 }, (_, k) => {
    const d = (total * k) / bays;
    let i = 1;
    while (i < src.length - 1 && cum[i] < d) i++;
    const u = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return [src[i - 1][0] + (src[i][0] - src[i - 1][0]) * u, src[i - 1][1] + (src[i][1] - src[i - 1][1]) * u];
  });
  const H = 5.2;
  const T = 0.9;
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1], b = ring[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.3) continue;
    const y0 = plazaLevel(Math.max(a[1], b[1])) - 0.4;
    if (len < 3.2) {
      rubbleWall(m, a, b, y0, y0 + 0.4 + H, T, i);
      continue;
    }
    // Un arco de medio punto centrado en el tramo, con jambas y rosca de sillería rosada.
    const f = frame(a, [(b[0] - a[0]) / len, (b[1] - a[1]) / len], [(b[1] - a[1]) / len, -(b[0] - a[0]) / len]);
    const w = Math.min(2.6, len - 1.2);
    const c = len / 2;
    const spring = y0 + 0.4 + 2.5;
    const r = w / 2;
    for (const [p0, p1] of [[0, c - r], [c + r, len]]) box(m, f, p0, p1, y0, y0 + 0.4 + H, -T / 2, T / 2, RUBBLE[(i + (p0 > 0 ? 1 : 0)) % 4]);
    const top = y0 + 0.4 + H;
    for (let k = 0; k < 8; k++) {
      const a0 = (k / 8) * Math.PI, a1 = ((k + 1) / 8) * Math.PI;
      const P = (ang, rad) => [c + Math.cos(ang) * rad, spring + Math.sin(ang) * rad];
      const [x0, yy0] = P(a0, r), [x1, yy1] = P(a1, r);
      for (const t of [-T / 2, T / 2]) quad(m, f.at(x0, yy0, t), f.at(x1, yy1, t), f.at(x1, top, t), f.at(x0, top, t), RUBBLE[(i + k) % 4]);
      quad(m, f.at(x0, yy0, -T / 2), f.at(x1, yy1, -T / 2), f.at(x1, yy1, T / 2), f.at(x0, yy0, T / 2), PINK);
      const [X0, Y0] = P(a0, r + 0.35), [X1, Y1] = P(a1, r + 0.35);
      quad(m, f.at(x0, yy0, T / 2 + 0.02), f.at(x1, yy1, T / 2 + 0.02), f.at(X1, Y1, T / 2 + 0.02), f.at(X0, Y0, T / 2 + 0.02), '#e0c9b4');
    }
    // Jambas de sillería.
    for (const side of [-1, 1]) box(m, f, c + side * r - 0.18, c + side * r + 0.18, y0, spring, -T / 2 - 0.04, T / 2 + 0.04, '#e0c9b4');
    box(m, f, 0, len, top, top + 0.18, -T / 2 - 0.06, T / 2 + 0.06, '#c4b297');
    for (const p of [0.6, len - 0.6]) {
      const [x, , z] = f.at(p, 0, 0);
      world.addObstacle(x, z, 0.6);
    }
  }
}

function fill(m, ring, y, tone) {
  const shape = ring.map(([x, z]) => new THREE.Vector2(x, z));
  for (const tri of THREE.ShapeUtils.triangulateShape(shape, [])) {
    const [a, b, c] = tri.map((i) => [ring[i][0], typeof y === 'function' ? y(ring[i][1]) : y, ring[i][1]]);
    m.tri(a, b, c, tone);
  }
}

function juanRound(m, water, world) {
  // Patio norte: suelo terrizo con algo de césped.
  fill(m, COURT, (z) => plazaLevel(z) + 0.06, '#7d7552');
  // Estanque bajo (Street View desde la calle del Parque): vaso de azulejo azul claro, lámina de agua y bordillo
  // de bloques de piedra blanca con las juntas marcadas.
  const lip = 0.5;
  fill(m, POND, (z) => plazaLevel(z) + 0.02, '#8cc4d0');
  fill(water, POND, (z) => plazaLevel(z) + lip - 0.14, '#79bccd');
  for (let i = 0; i < POND.length; i++) {
    const a = POND[i], b = POND[(i + 1) % POND.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.2) continue;
    const f = frame(a, [(b[0] - a[0]) / len, (b[1] - a[1]) / len], [(b[1] - a[1]) / len, -(b[0] - a[0]) / len]);
    const y = plazaLevel(Math.max(a[1], b[1]));
    const pieces = Math.max(1, Math.round(len / 1.1));
    for (let k = 0; k < pieces; k++) {
      box(m, f, (len * k) / pieces + 0.02, (len * (k + 1)) / pieces - 0.02, y - 0.3, y + lip, -0.3, 0.3, (i + k) % 2 ? '#e8e2d4' : '#dcd5c5');
    }
  }
  for (let i = 0; i < POND.length; i += 3) world.addObstacle(POND[i][0], POND[i][1], 0.8);
  // Muro de mampostería entre el estanque y el patio, con ventanas enmarcadas de sillería y reja.
  const [wa, wb] = [POND[0], [-196, -501.5]];
  const y0 = plazaLevel(-502) - 0.3;
  const wall = rubbleWall(m, wa, wb, y0, y0 + 5.6, 0.9, 2);
  const wlen = Math.hypot(wb[0] - wa[0], wb[1] - wa[1]);
  for (const c of [wlen * 0.22, wlen * 0.5, wlen * 0.78]) {
    for (const t of [-0.47, 0.47]) {
      const o = Math.sign(t) * 0.02;
      box(m, wall, c - 0.95, c + 0.95, y0 + 2.0, y0 + 2.2, t, t + o, '#e3d6bd');
      box(m, wall, c - 0.95, c + 0.95, y0 + 3.9, y0 + 4.1, t, t + o, '#e3d6bd');
      box(m, wall, c - 0.95, c - 0.75, y0 + 2.0, y0 + 4.1, t, t + o, '#e3d6bd');
      box(m, wall, c + 0.75, c + 0.95, y0 + 2.0, y0 + 4.1, t, t + o, '#e3d6bd');
      box(m, wall, c - 0.75, c + 0.75, y0 + 2.2, y0 + 3.9, t + o * 0.5, t + o, '#2f3438');
      for (let g = -0.5; g <= 0.5; g += 0.25) box(m, wall, c + g - 0.02, c + g + 0.02, y0 + 2.2, y0 + 3.9, t + o, t + o * 2, '#55595c');
    }
  }
  for (let s = 0.5; s < wlen; s += 1.5) {
    const [x, , z] = wall.at(s, 0, 0);
    world.addObstacle(x, z, 0.6);
  }
  // Surtidor: bloque de piedra al pie del muro, con un chorro.
  const [sx, , sz] = wall.at(wlen * 0.35, 0, -1.3);
  const sy = plazaLevel(sz);
  const sf = frame([sx, sz], wall.along, wall.out);
  box(m, sf, -0.45, 0.45, sy, sy + 1.15, -0.45, 0.45, '#7d7466');
  box(m, sf, -0.55, 0.55, sy + 1.15, sy + 1.27, -0.55, 0.55, '#d9d0bd');
  for (let k = 0; k < 6; k++) {
    const a0 = (k / 6) * Math.PI * 2, a1 = ((k + 1) / 6) * Math.PI * 2;
    const P = (a, r, y) => [sx + Math.cos(a) * r, y, sz + Math.sin(a) * r];
    water.tri(P(a0, 0.08, sy + 1.27), P(a1, 0.08, sy + 1.27), P(a1, 0.02, sy + 2.1), '#d6eef4');
    water.tri(P(a0, 0.08, sy + 1.27), P(a1, 0.02, sy + 2.1), P(a0, 0.02, sy + 2.1), '#d6eef4');
  }
  arcadeWall(m, world);
}

export function buildTerrainFixes(world) {
  const group = new THREE.Group();
  group.name = 'Muelle del Museo Naval y recinto de Juan XXIII';
  const m = mesher();
  const water = mesher();
  navalQuay(m, world);
  juanRound(m, water, world);
  group.add(
    new THREE.Mesh(m.geometry().deleteAttribute('uv'), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })),
    new THREE.Mesh(water.geometry().deleteAttribute('uv'), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })),
  );
  return group;
}
