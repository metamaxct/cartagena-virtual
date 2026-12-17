// Equipamientos de la ciudad que seguían siendo cajas genéricas: la UNED, los hospitales (Santa Lucía, Rosell,
// Perpetuo Socorro y Ribera CMV Caridad) y el Parque de Seguridad. Huellas e ids de OSM; alturas y aspecto,
// mirados (no copiados) en la vista 3D y las fotos de Google Maps, a ojo.
import * as THREE from '../vendor/three.module.js';
import { box, cap, centroid, frame, mesher, quad } from './landmarks-kit.js';
import { block, faces, walls } from './bahia-edificios.js';
import { warehouse } from './bocana.js';
import { drawSign } from './elevations.js';

const CREMA_UNED = '#e4d9c1';
const TEAL = '#3f8f8c';
const VIDRIO = '#3e5560';
const OSCURO = '#3d4a52';
const SOLAR = '#2c3b55';
const ROSELL = '#ccc9bd';

export const EQUIPAMIENTOS = {
  // UNED (centro asociado de Cartagena): cubo de piedra crema de siete plantas con una cruz de vidrio verde
  // azulado en cada cara (franja vertical y banda alta) y ventanucos sueltos.
  w77213471: { kind: 'uned', h: 26, name: 'UNED' },
  // Centro de Rehabilitación de Salud Mental, pegado a la UNED: volumen bajo del mismo crema.
  w225741930: { kind: 'block', h: 10, floors: 3, wall: '#ddd2bb', roof: '#b2ada2' },
  // Rosell: alas que faltaban junto al bloque ya modelado (ensanche-buildings.js), mismos grises y placas solares.
  w221476091: { kind: 'block', h: 17, floors: 5, wall: ROSELL, roof: '#a9a69d', solar: true },
  w224989645: { kind: 'block', h: 10, floors: 3, wall: ROSELL, roof: '#a9a69d', solar: true },
  w225030672: { kind: 'block', h: 4, floors: 1, wall: '#bdb4a6', roof: '#a9a69d' },
  w225030673: { kind: 'block', h: 4, floors: 1, wall: '#bdb4a6', roof: '#a9a69d' },
  w256898927: { kind: 'block', h: 4, floors: 1, wall: '#bdb4a6', roof: '#a9a69d' },
  // Hospital Perpetuo Socorro: fachadas blancas de seis plantas, franja diagonal naranja y azul, el icono de la
  // Virgen en un paño de la torre y la planta baja acristalada de Urgencias.
  w224271127: { kind: 'socorro', h: 21, floors: 6 },
  // Hospital Ribera CMV Caridad: muro cortina verdoso sobre una planta baja porticada.
  w77213619: { kind: 'curtain', h: 18.5, floors: 5 },
  w1456239902: { kind: 'block', h: 3.5, floors: 1, wall: '#e6e3dc', roof: '#a9a69d' },
  w1456239903: { kind: 'block', h: 3.5, floors: 1, wall: '#e6e3dc', roof: '#a9a69d' },
  // Hospital General Universitario Santa Lucía: zócalo envuelto en una piel clara ondulada y, encima, un
  // peine de alas de piedra gris con placas solares en las cubiertas.
  w84944994: { kind: 'santaLucia', h: 27 },
  // Parque de Seguridad (bomberos, policía local, Protección Civil): naves blancas de cubierta clara y un
  // edificio de oficinas de tres plantas.
  w221263638: { kind: 'flat', h: 7, wall: '#e9e8e4', roof: '#d2d4d6' },
  w221263640: { kind: 'flat', h: 7, wall: '#e9e8e4', roof: '#d2d4d6' },
  w221263643: { kind: 'block', h: 10, floors: 3, wall: '#eeede8', roof: '#c9cbcd' },
  w224686624: { kind: 'block', h: 6, floors: 2, wall: '#eeede8', roof: '#c9cbcd' },
  w224686625: { kind: 'flat', h: 6, wall: '#e9e8e4', roof: '#d2d4d6' },
};

export function equipamientosBuildings(world) {
  return world.data.buildings.flatMap((b, i) => (EQUIPAMIENTOS[b.id] ? [i] : []));
}

// Filas de placas solares sobre una cubierta plana.
function solar(m, ring, y) {
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const inside = (x, z) => {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, zi] = ring[i], [xj, zj] = ring[j];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
    }
    return c;
  };
  const f = frame([0, 0], [1, 0], [0, 1]);
  // Cada fila, una tira continua por tramo dentro de la cubierta (no una caja por placa).
  for (let z = Math.min(...zs) + 2; z < Math.max(...zs) - 2; z += 3) {
    let start = null;
    for (let x = Math.min(...xs) + 2; x < Math.max(...xs) + 0.2; x += 1) {
      const ok = x < Math.max(...xs) - 2 && inside(x, z) && inside(x, z + 1.6);
      if (ok && start === null) start = x;
      if (!ok && start !== null) {
        if (x - 1 - start > 1.5) box(m, f, start, x - 1, y + 0.1, y + 0.35, z, z + 1.6, SOLAR);
        start = null;
      }
    }
  }
}

function uned(m, ring, base, spec, group) {
  const top = base + spec.h;
  walls(m, ring, base, top, CREMA_UNED);
  for (const [j, { len, f }] of faces(ring).entries()) {
    if (len < 6) continue;
    box(m, f, 0, len, base, base + 0.6, 0, 0.06, '#b8ad97');
    // Cruz de vidrio: franja vertical en el centro y banda bajo la coronación.
    const mid = len / 2;
    box(m, f, mid - 1.1, mid + 1.1, base + 3.2, top - 1.2, 0, 0.12, TEAL);
    for (let y = base + 3.2; y < top - 1.2; y += 3.4) box(m, f, mid - 1.15, mid + 1.15, y, y + 0.12, 0, 0.16, '#d9d6cc');
    box(m, f, 0.8, len - 0.8, top - 5.4, top - 4.1, 0, 0.12, TEAL);
    // Ventanas corridas de la planta baja y la primera, y ventanucos sueltos más arriba.
    box(m, f, 1.2, mid - 1.8, base + 1.2, base + 2.6, 0, 0.05, VIDRIO);
    box(m, f, mid + 1.8, len - 1.2, base + 1.2, base + 2.6, 0, 0.05, VIDRIO);
    for (let k = 0; k < 14; k++) {
      const s = 1.5 + (((k * 37 + j * 13) % 100) / 100) * (len - 4);
      if (Math.abs(s + 0.45 - mid) < 2) continue;
      const y = base + 5 + (((k * 53 + j * 29) % 100) / 100) * (spec.h - 12);
      const w = k % 3 === 0 ? 2.2 : 0.9;
      box(m, f, s, s + w, y, y + (k % 3 === 0 ? 0.6 : 0.9), 0, 0.05, OSCURO);
    }
    if (j === 0) drawSign(group, f, mid, top + 0.8, 7, 'UNED', '#2c2f31', { height: 1.1 });
  }
  cap(m, ring, top, '#bcb4a3');
  for (const { len, f } of faces(ring)) box(m, f, 0, len, top, top + 0.6, -0.25, 0.02, CREMA_UNED);
}

function socorro(m, ring, base, spec, group) {
  const top = base + spec.h;
  walls(m, ring, base, top, '#f1f0ec');
  const storey = spec.h / spec.floors;
  const list = faces(ring);
  // La fachada principal da al sur, a la calle Sebastián Feringán: la cara más larga mirando a +z.
  const [cx, cz] = centroid(ring);
  const facing = ({ a, b, len }) => len * Math.max(0, ((a[1] + b[1]) / 2 - cz) / (Math.hypot((a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cz) || 1));
  const front = list.reduce((p, q) => (facing(q) > facing(p) ? q : p));
  for (const face of list) {
    const { len, f } = face;
    if (len < 3) continue;
    // Planta baja acristalada y ventanas apaisadas por planta.
    box(m, f, 0.3, len - 0.3, base + 0.4, base + storey - 0.6, 0, 0.05, VIDRIO);
    for (let k = 1; k < spec.floors; k++) {
      const y = base + k * storey;
      for (let s = 1; s + 1.8 < len; s += 3.2) box(m, f, s, s + 1.8, y + storey * 0.3, y + storey * 0.78, 0, 0.05, '#4a5a66');
    }
    if (face !== front) continue;
    // Franja diagonal naranja y azul que sube por la fachada.
    const steps = Math.floor(len / 0.75);
    for (let i = 0; i < steps; i++) {
      const s = 1 + i * 0.75;
      if (s + 0.75 > len - 1) break;
      const y = base + storey * 1.2 + (i / steps) * (spec.h - storey * 2.4);
      box(m, f, s, s + 0.8, y, y + 0.45, 0, 0.1, '#e58a3a');
      box(m, f, s, s + 0.8, y + 0.45, y + 0.9, 0, 0.1, '#3a6db5');
    }
    // Paño del icono de la Perpetuo Socorro: marco dorado y fondo oscuro, en la esquina de la torre.
    box(m, f, 1.2, 4.4, base + storey * 2.6, base + storey * 4.4, 0, 0.12, '#c8a24c');
    box(m, f, 1.45, 4.15, base + storey * 2.7, base + storey * 4.3, 0, 0.16, '#5a3328');
    box(m, f, 2.3, 3.3, base + storey * 3.2, base + storey * 3.9, 0, 0.18, '#a5713d');
    // Marquesina de la entrada y rótulo de Urgencias.
    box(m, f, len * 0.55, len * 0.55 + 7, base + storey - 0.55, base + storey - 0.25, 0, 3.2, '#e8e7e2');
    drawSign(group, f, len * 0.55 + 3.5, base + storey - 0.05, 6, 'URGENCIAS', '#2f6fb3', { height: 0.5 });
  }
  cap(m, ring, top, '#b9b7b0');
  for (const { len, f } of list) box(m, f, 0, len, top, top + 0.6, -0.2, 0.02, '#f1f0ec');
}

function curtain(m, ring, base, spec) {
  const top = base + spec.h;
  const ground = 4.6;
  const storey = (spec.h - ground) / (spec.floors - 1);
  const [cx, cz] = centroid(ring);
  const inner = ring.map(([x, z]) => {
    const d = Math.hypot(x - cx, z - cz) || 1;
    return [x - ((x - cx) / d) * 2, z - ((z - cz) / d) * 2];
  });
  // Planta baja retranqueada tras el pórtico, y muro cortina encima.
  walls(m, inner, base, base + ground, VIDRIO);
  walls(m, ring, base + ground, top, '#5d7f8c');
  cap(m, ring, base + ground, '#d7d9d6');
  for (const { len, f } of faces(ring)) {
    if (len < 3) continue;
    const n = Math.max(1, Math.round(len / 6.5));
    for (let j = 0; j <= n; j++) box(m, f, (len * j) / n - 0.35, (len * j) / n + 0.35, base, base + ground, -0.7, 0, '#e4e4df');
    for (let s = 0; s <= len + 0.01; s += len / Math.ceil(len / 1.6)) box(m, f, s - 0.05, s + 0.05, base + ground, top, 0, 0.08, '#c9d3d6');
    for (let k = 0; k < spec.floors; k++) box(m, f, 0, len, base + ground + k * storey - 0.2, base + ground + k * storey + 0.25, 0, 0.12, '#d7dcdc');
    box(m, f, -0.2, len + 0.2, top - 0.2, top + 0.5, -0.2, 0.3, '#e4e4df');
  }
  cap(m, ring, top + 0.5, '#b7b9b6');
}

// Ejes propios de una huella alargada: dirección mayor por la covarianza de los vértices.
function axes(ring) {
  const [cx, cz] = centroid(ring);
  let sxx = 0, szz = 0, sxz = 0;
  for (const [x, z] of ring) {
    sxx += (x - cx) ** 2; szz += (z - cz) ** 2; sxz += (x - cx) * (z - cz);
  }
  const a = 0.5 * Math.atan2(2 * sxz, sxx - szz);
  return { c: [cx, cz], u: [Math.cos(a), Math.sin(a)], v: [-Math.sin(a), Math.cos(a)] };
}

// Cortes de la huella por la recta s = cte (en ejes propios): tramos [t0, t1] dentro.
function scan(ring, ax, s) {
  const loc = ring.map(([x, z]) => {
    const dx = x - ax.c[0], dz = z - ax.c[1];
    return [dx * ax.u[0] + dz * ax.u[1], dx * ax.v[0] + dz * ax.v[1]];
  });
  const ts = [];
  for (let i = 0; i < loc.length; i++) {
    const a = loc[i], b = loc[(i + 1) % loc.length];
    if ((a[0] > s) !== (b[0] > s)) ts.push(a[1] + ((s - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
  }
  ts.sort((p, q) => p - q);
  const out = [];
  for (let i = 0; i + 1 < ts.length; i += 2) out.push([ts[i], ts[i + 1]]);
  return { loc, spans: out };
}

function santaLucia(m, ring, base, spec) {
  const podium = 9;
  const pTop = base + podium;
  walls(m, ring, base, pTop, VIDRIO);
  cap(m, ring, pTop, '#b5b3ad');
  // Piel ondulada: lamas claras separadas de la fachada, con el borde superior en ola.
  for (const { len, f } of faces(ring)) {
    const n = Math.max(1, Math.round(len / 2.5));
    for (let j = 0; j < n; j++) {
      const s0 = (len * j) / n, s1 = (len * (j + 1)) / n;
      const wave = (s) => 1.1 * Math.sin((s / 9) * Math.PI);
      quad(m, f.at(s0, base + 3.2 + wave(s0) * 0.5, 1.2), f.at(s1, base + 3.2 + wave(s1) * 0.5, 1.2),
        f.at(s1, pTop + 0.6 + wave(s1), 1.2), f.at(s0, pTop + 0.6 + wave(s0), 1.2), j % 2 ? '#f1ede4' : '#e8e3d8');
    }
  }
  // Peine de alas sobre el zócalo, atravesadas al eje largo, y la espina que las une.
  const ax = axes(ring);
  const { loc } = scan(ring, ax, 0);
  const ss = loc.map((p) => p[0]);
  const s0 = Math.min(...ss) + 14, s1 = Math.max(...ss) - 14;
  const P = (s, t) => [ax.c[0] + ax.u[0] * s + ax.v[0] * t, ax.c[1] + ax.u[1] * s + ax.v[1] * t];
  // Alas de piedra gris: ventanas en banda por planta, hundidas tras pilastras cada 6 m (pocas caras para
  // tantos metros de fachada).
  const wing = (sa, sb, ta, tb, top) => {
    const r = [P(sa, ta), P(sb, ta), P(sb, tb), P(sa, tb)];
    walls(m, r, pTop, top, '#aaa79f');
    const floors = Math.round((top - pTop) / 3.3), storey = (top - pTop) / floors;
    for (const { len, f } of faces(r)) {
      for (let k = 0; k < floors; k++) box(m, f, 0.5, len - 0.5, pTop + k * storey + 0.9, pTop + k * storey + 2.5, 0, 0.04, OSCURO);
      for (let s = 0; s <= len + 0.01; s += len / Math.max(1, Math.round(len / 6))) box(m, f, s - 0.35, s + 0.35, pTop, top, 0, 0.45, '#b4b1a9');
    }
    cap(m, r, top, '#9a9891');
    for (const { len, f } of faces(r)) box(m, f, 0, len, top, top + 0.7, -0.2, 0.45, '#b4b1a9');
    solar(m, r, top);
  };
  const mids = [];
  for (let s = s0; s <= s1; s += 26) {
    for (const [ta, tb] of scan(ring, ax, s).spans) {
      if (tb - ta < 30) continue;
      wing(s - 6.5, s + 6.5, ta + 7, tb - 7, base + spec.h);
      mids.push((ta + tb) / 2);
    }
  }
  if (mids.length) {
    const t = mids.reduce((a, b) => a + b, 0) / mids.length;
    wing(s0, s1, t - 8, t + 8, base + spec.h - 3);
  }
}

export function buildEquipamientos(world) {
  const m = mesher(2);
  const group = new THREE.Group();
  group.name = 'Equipamientos';
  let count = 0;
  for (const b of world.data.buildings) {
    const spec = EQUIPAMIENTOS[b.id];
    if (!spec) continue;
    count++;
    if (spec.kind === 'flat' || spec.kind === 'gable') {
      warehouse(m, world, b, spec);
      continue;
    }
    const ring = b.p;
    const base = Math.min(...ring.map(([x, z]) => world.heightAt(x, z))) - 0.3;
    if (spec.kind === 'block') {
      block(m, ring, base, spec);
      if (spec.solar) solar(m, ring, base + spec.h);
    } else ({ uned, socorro, curtain, santaLucia })[spec.kind](m, ring, base, spec, group);
  }
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Equipamientos · UNED, hospitales y Parque de Seguridad';
  mesh.userData.count = count;
  group.add(mesh);
  return group;
}
