// La bocana del puerto: el dique de Navidad, el dique de la Curra y el muelle que va de la terminal de
// contenedores de Santa Lucía a La Curra.
//
// Trazados de OpenStreetMap: costa w276621543 (Navidad), espaldón w61494053 y costa w278281478 (La Curra),
// cantil w1103029971 (muelle); faros, nodos n1566351506 y n1566351402. Lo que OSM no dice (anchos del paseo y de
// la escollera, tamaño de los bloques, alturas de naves y depósitos) se ha medido a ojo en la vista aérea de
// Google Maps, solo mirada; error de unos metros. El catastro da una planta a todas las naves del muelle.
import * as THREE from '../vendor/three.module.js';
import { box, cap, frame, lathe, mesher, noise, quad } from './landmarks-kit.js';
import { pointInRing } from './world.js';

const CONCRETE = ['#aaa69c', '#b9b4a9', '#9c988f', '#c4bfb3', '#a19d93'];

// ---------- Dique de Navidad ----------
// Ejes: u a lo largo del dique, de la raíz al faro, por la cara de la dársena; v hacia mar abierto (suroeste).
const NA = [6.2, 1638.3];
const NU = [0.602, 0.798];
const NV = [-0.798, 0.602];
export const NAVIDAD = { u0: -4, u1: 92, walk: 10.5, wall: 13.5, toe: 33, y: 3.0, wallTop: 4.6 };
export const NAVIDAD_HEAD = { c: [67.3, 1718.5], r: 13.5, y: 3.6, toe: 31 };
export const nav = (u, v) => [NA[0] + NU[0] * u + NV[0] * v, NA[1] + NU[1] * u + NV[1] * v];
export const navLocal = (x, z) => {
  const dx = x - NA[0], dz = z - NA[1];
  return [dx * NU[0] + dz * NU[1], dx * NV[0] + dz * NV[1]];
};
const circle = ([cx, cz], r, n = 32) => Array.from({ length: n }, (_, k) => {
  const a = (k / n) * Math.PI * 2;
  return [Math.round((cx + Math.cos(a) * r) * 10) / 10, Math.round((cz + Math.sin(a) * r) * 10) / 10];
});
// Hacia la dársena (nordeste) la cabeza no lleva bloques: allí está la escalera del paseo.
const navidadSeaward = (dx, dz) => (dx * -NV[0] + dz * -NV[1]) / Math.hypot(dx, dz) < 0.35;

// ---------- Dique de la Curra ----------
// Espaldón por la vía w61494053, del faro a la raíz; el mar queda a la derecha del avance (t positivo).
export const CURRA_WALL = [[152.8, 1225.4], [837.4, 1245.7], [847.4, 1249.4], [849.4, 1251], [855.9, 1256],
  [861.8, 1263.1], [864.7, 1272.7], [865.4, 1283.3], [863.3, 1291.7], [866.9, 1299.2]];
export const CURRA_HEAD = { c: [142, 1213], r: 11.5, y: 3.0, toe: 27 };
export const CURRA = { band: 19, rise: 1.7 };
// Bloques alrededor de la cabeza del sur al oeste y algo al norte; al nordeste está el espigón de los pescadores.
const curraSeaward = (dx, dz) => {
  const a = (Math.atan2(dz, dx) * 180) / Math.PI;
  return a >= 50 || a <= -125;
};

// ---------- Muelle de la terminal de contenedores a La Curra ----------
// Calle de servicio del muelle (N-343, OSM), de La Curra hacia el norte.
const SERVICE_ROAD = [[929, 1181], [943, 1165], [1019, 1096], [1048, 1068], [1075, 1039], [1102, 1010],
  [1139, 968], [1209, 888], [1228, 860], [1243, 833], [1252, 818]];
function offsetLine(line, d, towards) {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    if (n[0] * (towards[0] - p[0]) + n[1] * (towards[1] - p[1]) < 0) n = [-n[0], -n[1]];
    return [Math.round((p[0] + n[0] * d) * 10) / 10, Math.round((p[1] + n[1] * d) * 10) / 10];
  });
}
export const MUELLE_CANTIL = [[993.4, 797.7], [898.7, 992.4], [815.6, 1161.6]];
const MUELLE = [
  [1002.4, 754.4], [979.8, 764.8], [971.9, 773.6], [965.6, 786.1], ...MUELLE_CANTIL, [831, 1169.3], [851, 1177.4],
  ...offsetLine(SERVICE_ROAD, 7, [900, 990]), [1167, 732],
];

// Losas para costa-plan.js: las cabezas, antes que los paseos, porque manda la primera que contiene el punto.
export const BOCANA_DECKS = [
  { name: 'Cabeza del dique de Navidad', y: NAVIDAD_HEAD.y, color: '#bdb6a8', p: circle(NAVIDAD_HEAD.c, NAVIDAD_HEAD.r) },
  { name: 'Paseo del dique de Navidad', y: NAVIDAD.y, color: '#c7bfae', p: [nav(NAVIDAD.u0, 0), nav(NAVIDAD.u1, 0), nav(NAVIDAD.u1, NAVIDAD.wall), nav(NAVIDAD.u0, NAVIDAD.wall)] },
  { name: 'Cabeza del dique de la Curra', y: CURRA_HEAD.y, color: '#bdb6a8', p: circle(CURRA_HEAD.c, CURRA_HEAD.r) },
  { name: 'Muelle de la terminal de contenedores a La Curra', y: 2.3, color: '#a7a398', p: MUELLE },
];

// Edificios de OSM que aquí se dibujan con su forma; las colisiones siguen siendo las de OSM.
const WAREHOUSES = {
  w223186230: { h: 11, wall: '#e4e1da', roof: '#d6d7d4', kind: 'gable', panels: true },
  w223186234: { h: 9, wall: '#d7cdbd', roof: '#a8723f', kind: 'saw' },
  w223186231: { h: 8.5, wall: '#cfd3d4', roof: '#e6e6e1', kind: 'flat' },
  w228116908: { h: 6.5, wall: '#a3a8ab', roof: '#6e7377', kind: 'flat' },
  w223186235: { h: 5, wall: '#eae7e0', roof: '#cfcfca', kind: 'flat' },
  w1102977512: { h: 4, wall: '#d9d4c8', roof: '#b9b6ae', kind: 'flat' },
};
// Depósitos redondos de la raíz de la Curra: los dos grandes con cúpula blanca.
const TANKS = {
  w221826439: { h: 7, dome: 1.8, wall: '#e9e7e1', base: '#c97b5a' },
  w221826440: { h: 7, dome: 1.8, wall: '#e9e7e1', base: '#c97b5a' },
  w221828229: { h: 5, dome: 0.8, wall: '#d6d3cb' },
  w225788188: { h: 6, dome: 1, wall: '#d6d3cb' },
};

export function bocanaBuildings(world) {
  return world.data.buildings.flatMap((b, i) => (WAREHOUSES[b.id] || TANKS[b.id] ? [i] : []));
}

// Relieve: plano bajo las losas y fondo de mar alrededor, sin la orilla en dientes de sierra de la rejilla de 5 m.
export function prepareBocana(map) {
  const { x0, z0, step, nx, nz, h } = map.terrain;
  const set = (ix, iz, y) => { h[iz * nx + ix] = Math.round(y * 10); };
  const each = (xa, xb, za, zb, fn) => {
    for (let iz = Math.max(0, Math.ceil((za - z0) / step)); iz <= Math.min(nz - 1, Math.floor((zb - z0) / step)); iz++) {
      for (let ix = Math.max(0, Math.ceil((xa - x0) / step)); ix <= Math.min(nx - 1, Math.floor((xb - x0) / step)); ix++) {
        fn(ix, iz, x0 + ix * step, z0 + iz * step);
      }
    }
  };
  // Navidad.
  each(-60, 130, 1590, 1790, (ix, iz, x, z) => {
    const [u, v] = navLocal(x, z);
    const dh = Math.hypot(x - NAVIDAD_HEAD.c[0], z - NAVIDAD_HEAD.c[1]);
    if (dh <= NAVIDAD_HEAD.r + 1) return set(ix, iz, NAVIDAD_HEAD.y - 0.3);
    if (u >= NAVIDAD.u0 && u <= NAVIDAD.u1 + 4 && v >= -1 && v <= NAVIDAD.wall + 1) return set(ix, iz, NAVIDAD.y - 0.3);
    if (u < 3 || v < -30 || v > 50) return;
    // Bajo la escollera el fondo baja de la cota del muro al agua; fuera, mar.
    const [dx, dz] = [x - NAVIDAD_HEAD.c[0], z - NAVIDAD_HEAD.c[1]];
    let y = -6;
    if (dh < NAVIDAD_HEAD.toe + 4) y = navidadSeaward(dx, dz) ? 1 - (dh - NAVIDAD_HEAD.r) * 0.3 : -6;
    if (u <= NAVIDAD.u1 + 4 && v > NAVIDAD.wall) y = Math.max(y, 1 - (v - NAVIDAD.wall) * 0.3);
    set(ix, iz, Math.min(h[iz * nx + ix] / 10, Math.max(-6, y)));
  });
  // La Curra: cabeza y franja de la escollera, al lado de mar del espaldón.
  each(100, 900, 1170, 1340, (ix, iz, x, z) => {
    const dh = Math.hypot(x - CURRA_HEAD.c[0], z - CURRA_HEAD.c[1]);
    if (dh <= CURRA_HEAD.r + 1) return set(ix, iz, CURRA_HEAD.y - 0.3);
    const t = wallSide(x, z);
    if (t === null || t < 1.2 || t > CURRA.band + 8 || (x > 835 && z < 1247)) return;
    set(ix, iz, Math.min(h[iz * nx + ix] / 10, 1 - (t - 1.2) * 0.3));
  });
  // El muelle: el relieve por debajo de la losa y, frente al cantil, agua hasta el muro.
  const [ca, cb] = [MUELLE_CANTIL[0], MUELLE_CANTIL.at(-1)];
  const cl = Math.hypot(cb[0] - ca[0], cb[1] - ca[1]), cu = [(cb[0] - ca[0]) / cl, (cb[1] - ca[1]) / cl];
  each(780, 1270, 720, 1200, (ix, iz, x, z) => {
    const y = h[iz * nx + ix] / 10;
    const along = (x - ca[0]) * cu[0] + (z - ca[1]) * cu[1];
    const water = cu[0] * (z - ca[1]) - cu[1] * (x - ca[0]);
    // Junto al cantil, por dentro de la losa también: así el talud de la rejilla no asoma delante del muro.
    if (along > -2 && along < cl + 2 && water > -6 && water < 10) return set(ix, iz, Math.min(y, -4));
    if (pointInRing(x, z, MUELLE)) set(ix, iz, Math.min(y, 2.0));
  });
}

// Distancia con signo al espaldón de la Curra (positiva hacia el mar), o null si no cae frente a ningún tramo.
function wallSide(x, z) {
  let best = null;
  for (let i = 1; i < CURRA_WALL.length; i++) {
    const [ax, az] = CURRA_WALL[i - 1], [bx, bz] = CURRA_WALL[i];
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    const along = (x - ax) * ux + (z - az) * uz;
    if (along < -2 || along > len + 2) continue;
    const t = ux * (z - az) - uz * (x - ax);
    if (best === null || Math.abs(t) < Math.abs(best)) best = t;
  }
  return best;
}

// Escollera: cubos de hormigón de 3 m girados al azar (ruido determinista), en una capa que baja del muro al agua
// y algunos encima. f es un marco con t hacia el mar.
function armourBand(m, f, s0, s1, t0, t1, yTop, yToe, seed) {
  const size = 3.1;
  for (let s = s0; s < s1; s += size * 1.08) {
    for (let t = t0 + size / 2; t < t1; t += size * 1.02) {
      const n = noise(seed + s * 1.31, t * 2.17 + seed);
      const k = (t - t0) / (t1 - t0);
      const cs = s + (n - 0.5) * 1.2, ct = t + (((n * 7) % 1) - 0.5) * 1.1;
      const [x, , z] = f.at(cs, 0, ct);
      block(m, x, z, yTop + (yToe - yTop) * k + n * 0.6, size * (0.88 + ((n * 13) % 1) * 0.2), n * 6.283, CONCRETE[Math.floor(((n * 31) % 1) * CONCRETE.length)]);
      // Una segunda capa suelta en la mitad alta.
      if (k < 0.55 && (n * 17) % 1 < 0.35) {
        const [x2, , z2] = f.at(cs + 1.4, 0, ct + 1.1);
        block(m, x2, z2, yTop + (yToe - yTop) * k + size * 0.75, size * 0.9, n * 11, CONCRETE[Math.floor(((n * 53) % 1) * CONCRETE.length)]);
      }
    }
  }
}
// Un cubo con la cara de arriba a la altura top y algo inclinado según su giro.
function block(m, x, z, top, size, yaw, col) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const f = frame([x, z], [c, s], [-s, c]);
  const half = size / 2;
  const tilt = Math.sin(yaw * 3) * 0.35;
  const p = (a, y, b) => f.at(a, y + (a / half) * tilt, b);
  const y0 = top - size, y1 = top;
  const A = p(-half, y0, half), B = p(half, y0, half), C = p(half, y1, half), D = p(-half, y1, half);
  const E = p(-half, y0, -half), F = p(half, y0, -half), G = p(half, y1, -half), H = p(-half, y1, -half);
  quad(m, A, B, C, D, col); quad(m, F, E, H, G, col); quad(m, E, A, D, H, col);
  quad(m, B, F, G, C, col); quad(m, D, C, G, H, col);
}
function armourRing(m, [cx, cz], r0, r1, yTop, yToe, seaward, seed) {
  const size = 3.1;
  for (let r = r0 + size / 2; r < r1; r += size * 1.02) {
    const k = (r - r0) / (r1 - r0);
    const n0 = Math.max(6, Math.round((2 * Math.PI * r) / (size * 1.08)));
    for (let i = 0; i < n0; i++) {
      const a = (i / n0) * Math.PI * 2 + noise(seed + r, i) * 0.2;
      const dx = Math.cos(a), dz = Math.sin(a);
      if (!seaward(dx, dz)) continue;
      const n = noise(seed + i * 1.7, r * 2.3);
      block(m, cx + dx * r, cz + dz * r, yTop + (yToe - yTop) * k + n * 0.6, size * (0.88 + ((n * 13) % 1) * 0.2), n * 6.283, CONCRETE[Math.floor(((n * 31) % 1) * CONCRETE.length)]);
    }
  }
}

// Barandilla de tubo: postes cada 2 m y dos pasamanos.
function railing(m, a, b, y, col = '#d7d9d6') {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const f = frame(a, u, [-u[1], u[0]]);
  for (let s = 0; s <= len; s += 2) box(m, f, s - 0.04, s + 0.04, y, y + 1.05, -0.04, 0.04, col);
  box(m, f, 0, len, y + 1.0, y + 1.07, -0.04, 0.04, col);
  box(m, f, 0, len, y + 0.5, y + 0.55, -0.03, 0.03, col);
}
function lamp(m, x, z, y) {
  const f = frame([x, z], [1, 0], [0, 1]);
  box(m, f, -0.09, 0.09, y, y + 4.6, -0.09, 0.09, '#3b3f42');
  box(m, f, -0.25, 0.25, y + 4.6, y + 4.9, -0.25, 0.25, '#f1eee2');
}

function navidad(m, world) {
  const { u0, u1, walk, wall, toe, y, wallTop } = NAVIDAD;
  const f = frame(NA, NU, NV);
  // Espaldón: muro de hormigón del lado de mar, hasta donde empieza la cabeza.
  box(m, f, u0, 96, y - 0.4, wallTop, walk, wall, '#c6c0b3');
  box(m, f, u0, 96, wallTop, wallTop + 0.12, walk - 0.15, wall + 0.1, '#d3cdc0');
  for (let s = u0; s < 96; s += 2) world.addObstacle(...nav(s, walk + 1.5), 1.6);
  // Junta del pavimento del paseo cada 6 m y un banco de piedra cada 18 m junto al muro.
  for (let s = 0; s < u1 - 4; s += 6) box(m, f, s, s + 0.12, y + 0.05, y + 0.07, 0.6, walk, '#a9a292');
  for (let s = 9; s < 82; s += 18) box(m, f, s, s + 2.2, y, y + 0.45, walk - 1, walk - 0.4, '#d8d1c2');
  for (let s = 4; s < 86; s += 20) lamp(m, ...nav(s, walk - 0.6), y);
  // Cara de la dársena: barandilla y pie de piedras.
  railing(m, nav(u0, 0.3), nav(86, 0.3), y);
  armourBand(m, frame(nav(0, 0), NU, [-NV[0], -NV[1]]), 2, 84, 0.4, 4, y - 1.2, -1.2, 71);
  // Escollera del lado de mar.
  armourBand(m, f, 4, 95, wall + 0.2, toe, wallTop - 1.1, -2.4, 13);
  // Cabeza: pretil hacia el mar, barandilla hacia la dársena y escalones al paseo.
  const { c, r, y: hy, toe: htoe } = NAVIDAD_HEAD;
  const seg = 40;
  for (let k = 0; k < seg; k++) {
    const a0 = (k / seg) * Math.PI * 2, a1 = ((k + 1) / seg) * Math.PI * 2;
    const p0 = [c[0] + Math.cos(a0) * r, c[1] + Math.sin(a0) * r], p1 = [c[0] + Math.cos(a1) * r, c[1] + Math.sin(a1) * r];
    const mid = [Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2)];
    const [mu, mv] = navLocal(c[0] + mid[0] * r, c[1] + mid[1] * r);
    const towardsWalk = mu < 96 && mv > -0.5 && mv < wall;
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const u = [(p1[0] - p0[0]) / len, (p1[1] - p0[1]) / len];
    const g = frame(p0, u, [-u[1], u[0]]);
    // Cara del muelle de la cabeza, hasta el agua.
    box(m, g, 0, len, -1.5, hy, -0.6, 0, '#b3ad9f');
    if (towardsWalk) {
      box(m, g, 0, len, y, y + 0.3, 0, 0.9, '#cbc4b5');
      continue;
    }
    if (navidadSeaward(mid[0], mid[1])) {
      box(m, g, 0, len, hy, hy + 1.1, -0.6, 0, '#c6c0b3');
      world.addObstacle(c[0] + mid[0] * (r - 0.8), c[1] + mid[1] * (r - 0.8), 1);
    } else railing(m, p0, p1, hy);
  }
  armourRing(m, c, r, htoe, hy - 0.2, -2.4, navidadSeaward, 29);
}

function curra(m, world) {
  const top = (x, z) => Math.max(2.2, world.heightAt(x, z));
  for (let i = 1; i < CURRA_WALL.length; i++) {
    const a = CURRA_WALL[i - 1], b = CURRA_WALL[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const f = frame(a, u, [-u[1], u[0]]);
    for (let s = 0; s < len; s += 8) {
      const s1 = Math.min(len, s + 8);
      const [x, , z] = f.at((s + s1) / 2, 0, -3);
      const base = top(x, z);
      // Espaldón de 1,7 m sobre la acera, con su albardilla.
      box(m, f, s, s1 + 0.05, base - 0.6, base + CURRA.rise, -1.4, 1.4, '#c6c0b3');
      box(m, f, s, s1 + 0.05, base + CURRA.rise, base + CURRA.rise + 0.12, -1.55, 1.55, '#d3cdc0');
      armourBand(m, f, s, s1, 1.6, CURRA.band, base + CURRA.rise - 1.5, -2.6, i * 97 + s);
    }
    for (let s = 0; s < len; s += 2.2) world.addObstacle(...f.at(s, 0, 0).filter((_, k) => k !== 1), 1.5);
  }
  const { c, r, y: hy, toe } = CURRA_HEAD;
  for (let k = 0; k < 32; k++) {
    const a0 = (k / 32) * Math.PI * 2, a1 = ((k + 1) / 32) * Math.PI * 2;
    const p0 = [c[0] + Math.cos(a0) * r, c[1] + Math.sin(a0) * r], p1 = [c[0] + Math.cos(a1) * r, c[1] + Math.sin(a1) * r];
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const u = [(p1[0] - p0[0]) / len, (p1[1] - p0[1]) / len];
    const g = frame(p0, u, [-u[1], u[0]]);
    const mid = [Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2)];
    box(m, g, 0, len, -1.5, hy, -0.6, 0, '#b3ad9f');
    if (curraSeaward(mid[0], mid[1])) box(m, g, 0, len, hy, hy + 1.1, -0.6, 0, '#c6c0b3');
    else railing(m, p0, p1, hy);
  }
  armourRing(m, c, r, toe, hy - 0.2, -2.6, curraSeaward, 41);
}

// Naves del muelle con la forma de su tejado.
export function warehouse(m, world, b, spec) {
  const ring = b.p;
  const base = Math.min(...ring.map(([x, z]) => world.heightAt(x, z))) - 0.3;
  const top = base + 0.3 + spec.h;
  // Paredes.
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], c = ring[(i + 1) % ring.length];
    quad(m, [a[0], base, a[1]], [c[0], base, c[1]], [c[0], top, c[1]], [a[0], top, a[1]], spec.wall);
    // Zócalo oscuro y portones en las caras largas.
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const u = [(c[0] - a[0]) / len, (c[1] - a[1]) / len];
    const f = frame(a, u, [-u[1], u[0]]);
    box(m, f, 0, len, base, base + 1.2, -0.05, 0.05, '#8d8f8f');
    if (len > 30) for (let s = 10; s < len - 8; s += 24) box(m, f, s, s + 5, base, base + Math.min(5.5, spec.h - 1.5), -0.08, 0.08, '#5b6166');
  }
  // Eje largo del edificio: el lado más largo.
  let best = 0;
  for (let i = 1; i < ring.length; i++) {
    const [a, c] = [ring[i], ring[(i + 1) % ring.length]];
    const [p, q] = [ring[best], ring[(best + 1) % ring.length]];
    if (Math.hypot(c[0] - a[0], c[1] - a[1]) > Math.hypot(q[0] - p[0], q[1] - p[1])) best = i;
  }
  const [p, q] = [ring[best], ring[(best + 1) % ring.length]];
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const U = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  const V = [-U[1], U[0]];
  const loc = ring.map(([x, z]) => [(x - p[0]) * U[0] + (z - p[1]) * U[1], (x - p[0]) * V[0] + (z - p[1]) * V[1]]);
  const s0 = Math.min(...loc.map((l) => l[0])), s1 = Math.max(...loc.map((l) => l[0]));
  const t0 = Math.min(...loc.map((l) => l[1])), t1 = Math.max(...loc.map((l) => l[1]));
  const f = frame(p, U, V);
  cap(m, ring, top, spec.kind === 'flat' ? spec.roof : spec.wall);
  if (spec.kind === 'flat') {
    // Pretil y paneles claros en cuadrícula.
    for (let s = s0 + 3; s < s1 - 3; s += 6) box(m, f, s, s + 0.1, top, top + 0.08, t0 + 1, t1 - 1, '#c8c8c3');
  } else if (spec.kind === 'gable') {
    // Cubierta a dos aguas muy tendida, cumbrera por el eje largo, y placas solares en un extremo.
    const mid = (t0 + t1) / 2, rise = 1.6;
    const P = (s, t, y) => f.at(s, y, t);
    quad(m, P(s0, t0, top), P(s1, t0, top), P(s1, mid, top + rise), P(s0, mid, top + rise), spec.roof);
    quad(m, P(s1, t1, top), P(s0, t1, top), P(s0, mid, top + rise), P(s1, mid, top + rise), spec.roof);
    quad(m, P(s0, t0, top), P(s0, mid, top + rise), P(s0, t1, top), P(s0, t1, top), spec.wall);
    quad(m, P(s1, t1, top), P(s1, mid, top + rise), P(s1, t0, top), P(s1, t0, top), spec.wall);
    if (spec.panels) {
      for (let s = s0 + 4; s < s0 + (s1 - s0) * 0.35; s += 5) {
        const y0 = top + rise * 0.25, y1 = top + rise * 0.8;
        quad(m, P(s, t0 + 4, y0 + 0.08), P(s + 4, t0 + 4, y0 + 0.08), P(s + 4, mid - 2, y1 + 0.08), P(s, mid - 2, y1 + 0.08), '#2e3d57');
      }
    }
  } else {
    // Tejado de dientes de sierra: dientes de 7 m a lo largo, con la cara vertical oscura; solo sobre la planta.
    const P = (s, t, y) => f.at(s, y, t);
    const inside = (s, t) => pointInRing(...f.at(s, 0, t).filter((_, k) => k !== 1), ring);
    for (let s = s0; s < s1 - 1; s += 7) {
      const e = Math.min(s1, s + 7);
      for (let t = t0; t < t1 - 0.5; t += 4) {
        const t2 = Math.min(t1, t + 4);
        if (!inside((s + e) / 2, (t + t2) / 2)) continue;
        quad(m, P(s, t, top), P(e, t, top + 1.8), P(e, t2, top + 1.8), P(s, t2, top), spec.roof);
        quad(m, P(e, t, top), P(e, t2, top), P(e, t2, top + 1.8), P(e, t, top + 1.8), '#6f5a44');
      }
    }
  }
}
function tank(m, world, b, spec) {
  const cx = b.p.reduce((s, p) => s + p[0], 0) / b.p.length, cz = b.p.reduce((s, p) => s + p[1], 0) / b.p.length;
  const r = Math.max(...b.p.map(([x, z]) => Math.hypot(x - cx, z - cz)));
  const base = Math.min(...b.p.map(([x, z]) => world.heightAt(x, z))) - 0.3;
  if (spec.base) cap(m, b.p.map(([x, z]) => [cx + (x - cx) * 1.25, cz + (z - cz) * 1.25]), base + 0.35, spec.base);
  lathe(m, cx, cz, [[r, base], [r, base + spec.h], [r * 0.7, base + spec.h + spec.dome * 0.8], [0.1, base + spec.h + spec.dome]], 28, spec.wall, { ribs: 14 });
}

export function buildBocana(world) {
  const group = new THREE.Group();
  group.name = 'Diques de la bocana y muelle de La Curra';
  const m = mesher(2);
  navidad(m, world);
  curra(m, world);
  for (const b of world.data.buildings) {
    if (WAREHOUSES[b.id]) warehouse(m, world, b, WAREHOUSES[b.id]);
    else if (TANKS[b.id]) tank(m, world, b, TANKS[b.id]);
  }
  // Norays por el cantil del muelle.
  for (let i = 1; i < MUELLE_CANTIL.length; i++) {
    const [a, b] = [MUELLE_CANTIL[i - 1], MUELLE_CANTIL[i]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const f = frame(a, u, [u[1], -u[0]]);
    for (let s = 8; s < len - 4; s += 18) box(m, f, s - 0.3, s + 0.3, 2.3, 2.85, 0.5, 1.1, '#2e3134');
  }
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), { name: 'diques y muelle' }));
  return group;
}
