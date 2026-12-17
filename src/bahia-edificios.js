// Edificios de la bahía que el mapa solo traía como cajas genéricas: naves de Navantia y del muelle sur
// frente al Espalmador, varaderos del puerto pesquero, el Restaurante Varadero, los locales del Puerto
// Deportivo y las casetas y la torre de adiestramiento del dique de La Curra.
//
// Plantas de OpenStreetMap (ids en la tabla). El aspecto (color de paredes y cubiertas, forma del tejado y
// número de plantas) se ha tomado de la vista 3D y las fotos de Google Maps, solo miradas; las alturas son a
// ojo y sustituyen a las de OSM cuando estas no casan con lo que se ve (p. ej. 34,6 m en la torre de La Curra
// o 10 m en los aseos del Yacht Port).
import * as THREE from '../vendor/three.module.js';
import { area, beam, box, cap, centroid, fan, frame, mesher, quad } from './landmarks-kit.js';
import { warehouse } from './bocana.js';

const NAVE_CREMA = '#d9ceb2';
const CUBIERTA_CLARA = '#c3c1b8';
const VERDE_GRIS = '#93a096';
const TEJA = '#b0583f';
const BLANCO = '#eeebe3';
const VIDRIO = '#4f6b78';

// kind: gable, saw o flat son naves (bocana.js); block, glass, pavilion y tower se dibujan aquí.
export const BAHIA_EDIFICIOS = {
  // Navantia, naves de la explanada norte junto al dique seco: paredes crema y cubiertas claras.
  w167168634: { kind: 'saw', h: 14, wall: NAVE_CREMA, roof: CUBIERTA_CLARA },
  w167168603: { kind: 'gable', h: 11, wall: NAVE_CREMA, roof: CUBIERTA_CLARA },
  w167168647: { kind: 'saw', h: 12, wall: NAVE_CREMA, roof: CUBIERTA_CLARA },
  w167168627: { kind: 'gable', h: 12, wall: NAVE_CREMA, roof: CUBIERTA_CLARA, panels: true },
  w167168621: { kind: 'gable', h: 9, wall: '#d3c7aa', roof: CUBIERTA_CLARA },
  // Muelle sur de Navantia, frente al Espalmador: naves largas de cubierta gris verdosa en varias crujías.
  w243221061: { kind: 'saw', h: 10, wall: '#d8cdb4', roof: VERDE_GRIS },
  w243221064: { kind: 'flat', h: 7, wall: '#d8cdb4', roof: '#b9b5aa' },
  w243221065: { kind: 'block', h: 7, floors: 2, wall: '#ddd5c2', roof: '#a9a69d' },
  w243221063: { kind: 'block', h: 6, floors: 2, wall: '#ddd5c2', roof: '#a9a69d' },
  w1067733004: { kind: 'flat', h: 4, wall: '#cfc6b0', roof: '#a9a69d' },
  w1067733007: { kind: 'flat', h: 4, wall: '#cfc6b0', roof: '#a9a69d' },
  // Puerto pesquero y varadero: naves de teja roja y paredes claras.
  w228116909: { kind: 'gable', h: 8, wall: '#e2dccd', roof: TEJA },
  w228116910: { kind: 'gable', h: 10, wall: '#e2dccd', roof: TEJA, panels: true },
  w228116915: { kind: 'block', h: 7, floors: 2, wall: '#e8e1cf', roof: TEJA },
  w228116913: { kind: 'gable', h: 6, wall: '#ddd3bf', roof: TEJA },
  // Club Social Autoridad Portuaria: no es un edificio corrido sino pistas (azul, tierra, verde y roja) con
  // una caseta baja a un lado.
  w224684862: { kind: 'club', h: 3.6, wall: '#e3ddd0', roof: '#a9a69d' },
  w61494277: { kind: 'pavilion', h: 3.2, tent: 3.6, wall: VIDRIO, roof: '#f4f2ec' },
  // Puerto Deportivo: restaurantes acristalados con cubierta gris, Mare Nostrum blanco, aseos del Yacht Port.
  w223148970: { kind: 'glass', h: 7, floors: 2, wall: VIDRIO, roof: '#8d9092', trim: BLANCO },
  w1468605898: { kind: 'glass', h: 6.5, floors: 2, wall: VIDRIO, roof: '#8d9092', trim: BLANCO },
  w1468605904: { kind: 'glass', h: 3.4, floors: 1, wall: VIDRIO, roof: '#e7e4dc', trim: BLANCO },
  w132940881: { kind: 'glass', h: 6.5, floors: 2, wall: '#6d8794', roof: BLANCO, trim: BLANCO },
  w1257904644: { kind: 'block', h: 3.2, floors: 1, wall: BLANCO, roof: '#b4b1a8' },
  w1257904645: { kind: 'block', h: 3.2, floors: 1, wall: BLANCO, roof: '#b4b1a8' },
  w373313489: { kind: 'block', h: 3.4, floors: 1, wall: BLANCO, roof: '#b4b1a8' },
  w468370383: { kind: 'block', h: 7, floors: 2, wall: BLANCO, roof: '#b4b1a8' },
  // Museo Naval: Edificio Pañol, tres plantas.
  w56061895: { kind: 'block', h: 10.5, floors: 3, wall: '#d8c39a', roof: '#a8875f' },
  // Dique de La Curra: casetas bajas, una nave de teja roja y la torre de adiestramiento de la Comandancia
  // Militar de Marina (rótulo de Google: CEVACO EVACART), hormigón salmón casi ciego sobre pilotes.
  w221826437: { kind: 'tower', h: 18, wall: '#d9a988', roof: '#b7b2a8' },
  w223207583: { kind: 'gable', h: 5.5, wall: BLANCO, roof: TEJA },
  w224992905: { kind: 'flat', h: 3.4, wall: '#a9adb0', roof: '#8f9497' },
  w224992908: { kind: 'flat', h: 3.4, wall: '#c9c4b8', roof: '#8f9497' },
  w224992912: { kind: 'block', h: 6.5, floors: 2, wall: '#d8cbb0', roof: '#a9a69d' },
  w224992922: { kind: 'flat', h: 3.4, wall: '#d8cbb0', roof: '#a9a69d' },
  w223207582: { kind: 'block', h: 6.5, floors: 2, wall: '#e2ddd2', roof: '#a9a69d' },
  w223207584: { kind: 'flat', h: 3, wall: BLANCO, roof: '#a9a69d' },
  w224992915: { kind: 'flat', h: 3, wall: '#c9c4b8', roof: '#8f9497' },
  w224992914: { kind: 'gable', h: 5, wall: BLANCO, roof: '#9ea3a4' },
  w224992920: { kind: 'flat', h: 4.5, wall: BLANCO, roof: '#b4b1a8' },
  w221826438: { kind: 'flat', h: 4, wall: '#d6d0c2', roof: '#a9a69d' },
  w224992918: { kind: 'flat', h: 3.4, wall: '#c9c4b8', roof: '#8f9497' },
  w221828227: { kind: 'flat', h: 3.4, wall: '#c9c4b8', roof: '#8f9497' },
  // Marina del Espalmador: edificio del club, dos plantas blancas.
  w1456994275: { kind: 'block', h: 6.5, floors: 2, wall: BLANCO, roof: '#b4b1a8' },
};

export function bahiaBuildings(world) {
  return world.data.buildings.flatMap((b, i) => (BAHIA_EDIFICIOS[b.id] ? [i] : []));
}

// Recorre las fachadas con su normal hacia fuera.
export function faces(ring) {
  const sign = area(ring) > 0 ? 1 : -1;
  return ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    // Con área positiva (x hacia el este, z hacia el sur) la normal exterior es (u.z, -u.x).
    const n = [u[1] * sign, -u[0] * sign];
    return { a, b, len, f: frame(a, u, n) };
  });
}

export function walls(m, ring, base, top, col) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], c = ring[(i + 1) % ring.length];
    quad(m, [a[0], base, a[1]], [c[0], base, c[1]], [c[0], top, c[1]], [a[0], top, a[1]], col);
  }
}

// Bloque de oficinas o servicios: ventanas en banda por planta, zócalo y pretil.
export function block(m, ring, base, spec) {
  const top = base + spec.h;
  walls(m, ring, base, top, spec.wall);
  const storey = spec.h / spec.floors;
  for (const { len, f } of faces(ring)) {
    if (len < 2.5) continue;
    box(m, f, 0, len, base, base + 0.5, 0, 0.06, '#8d8a83');
    for (let k = 0; k < spec.floors; k++) {
      const y = base + k * storey;
      for (let s = 1; s + 1.4 < len; s += 2.6) box(m, f, s, s + 1.4, y + storey * 0.35, y + storey * 0.8, 0, 0.05, '#3d4a52');
    }
  }
  cap(m, ring, top, spec.roof);
  for (const { len, f } of faces(ring)) box(m, f, 0, len, top, top + 0.5, -0.2, 0.02, spec.wall);
}

// Pabellón acristalado: montantes blancos, forjado y cubierta en voladizo.
function glass(m, ring, base, spec) {
  const top = base + spec.h;
  walls(m, ring, base, top, spec.wall);
  const storey = spec.h / spec.floors;
  for (const { len, f } of faces(ring)) {
    for (let s = 0; s <= len + 0.01; s += Math.max(1.5, len / Math.ceil(len / 2.2))) box(m, f, s - 0.07, s + 0.07, base, top, 0, 0.08, spec.trim);
    for (let k = 1; k < spec.floors; k++) box(m, f, 0, len, base + k * storey - 0.25, base + k * storey + 0.15, 0, 0.6, spec.trim);
    box(m, f, -0.3, len + 0.3, top - 0.1, top + 0.35, -0.3, 0.9, spec.trim);
  }
  cap(m, ring, top + 0.36, spec.roof);
}

// Carpa blanca del Restaurante Varadero: cerramiento de vidrio bajo y toldo en punta sobre mástiles.
function pavilion(m, ring, base, spec) {
  const top = base + spec.h;
  walls(m, ring, base, top, spec.wall);
  const [cx, cz] = centroid(ring);
  const apex = [cx, top + spec.tent, cz];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], c = ring[(i + 1) % ring.length];
    // El toldo sale medio metro y se combea un poco hacia dentro.
    const out = (p) => [cx + (p[0] - cx) * 1.06, top + 0.15, cz + (p[1] - cz) * 1.06];
    fan(m, [out(a), out(c), apex], spec.roof);
  }
  beam(m, [cx, top, cz], [cx, apex[1] + 1.2, cz], 0.12, '#d9d9d4');
  for (const p of ring.filter((_, i) => i % 5 === 0)) beam(m, [p[0], base, p[1]], [p[0], top + 0.2, p[1]], 0.08, '#d9d9d4');
}

// Torre de adiestramiento: planta baja diáfana sobre pilotes y fuste casi ciego con ventanucos sueltos.
function tower(m, ring, base, spec) {
  const top = base + spec.h;
  const [cx, cz] = centroid(ring);
  const inner = ring.map(([x, z]) => [cx + (x - cx) * 0.8, cz + (z - cz) * 0.8]);
  walls(m, inner, base, base + 3, '#6f6a62');
  for (const p of ring) box(m, frame(p, [1, 0], [0, 1]), -0.4, 0.4, base, base + 3.2, -0.4, 0.4, '#bdb6aa');
  walls(m, ring, base + 3, top, spec.wall);
  cap(m, ring, base + 3, '#bdb6aa');
  for (const [j, { len, f }] of faces(ring).entries()) {
    // Cantos claros y unos pocos huecos alargados, a distinta altura en cada cara.
    box(m, f, 0, 0.5, base + 3, top, 0, 0.06, '#e4ded4');
    for (let k = 0; k < 5; k++) {
      const s = ((k * 37 + j * 11) % 10) / 10 * (len - 3) + 1;
      const y = base + 5 + ((k * 13 + j * 7) % 10) / 10 * (spec.h - 8);
      box(m, f, s, s + (k % 2 ? 0.5 : 1.8), y, y + (k % 2 ? 1.6 : 0.5), 0, 0.05, '#4b5257');
    }
  }
  cap(m, ring, top, spec.roof);
  for (const { len, f } of faces(ring)) box(m, f, 0, len, top, top + 0.9, -0.2, 0.02, '#e4ded4');
}

// Pistas deportivas sobre la planta, en franjas a lo largo del lado mayor, y caseta al fondo.
function club(m, ring, base, spec, night) {
  let best = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], p = ring[best], q = ring[(best + 1) % ring.length];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > Math.hypot(q[0] - p[0], q[1] - p[1])) best = i;
  });
  const p = ring[best], q = ring[(best + 1) % ring.length];
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const U = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  const V = [-U[1], U[0]];
  const loc = ring.map(([x, z]) => [(x - p[0]) * U[0] + (z - p[1]) * U[1], (x - p[0]) * V[0] + (z - p[1]) * V[1]]);
  const s0 = Math.min(...loc.map((l) => l[0])), s1 = Math.max(...loc.map((l) => l[0]));
  const t0 = Math.min(...loc.map((l) => l[1])), t1 = Math.max(...loc.map((l) => l[1]));
  const f = frame(p, U, V);
  const y = base + 0.4;
  cap(m, ring, y, '#b9b2a4');
  const courts = ['#3f6fa8', '#c9a77a', '#5f8a55', '#b5643f'];
  const house = (s1 - s0) * 0.2;
  const step = (s1 - s0 - house) / courts.length;
  courts.forEach((col, i) => {
    const a = s0 + house + i * step + 1, b = a + step - 2;
    box(m, f, a, b, y, y + 0.04, t0 + 2, t1 - 2, col);
    // Torres de focos en las cuatro esquinas de cada pista; de noche se encienden (material aparte).
    for (const s of [a + 0.4, b - 0.4]) {
      for (const [t, k] of [[t0 + 1.5, 1], [t1 - 1.5, -1]]) {
        box(m, f, s - 0.09, s + 0.09, y, y + 9, t - 0.09, t + 0.09, '#8f969a');
        box(m, f, s - 0.55, s + 0.55, y + 8.8, y + 9.35, t - 0.15 + k * 0.2, t + 0.15 + k * 0.2, '#3b4044');
        box(night, f, s - 0.5, s + 0.5, y + 8.85, y + 9.3, t + k * 0.38 - 0.02, t + k * 0.38 + 0.02, '#fff6d8');
      }
    }
    // Charco de luz sobre la pista.
    box(night, f, a + 0.3, b - 0.3, y + 0.07, y + 0.08, t0 + 2.3, t1 - 2.3, '#5c5038');
    box(m, f, a + 0.3, b - 0.3, y + 0.04, y + 0.06, (t0 + t1) / 2 - 0.05, (t0 + t1) / 2 + 0.05, '#f2f2ee');
    for (const t of [t0 + 1.2, t1 - 1.2]) box(m, f, a, b, y, y + 3, t - 0.03, t + 0.03, '#2f4a3a');
  });
  box(m, f, s0 + 1, s0 + house - 1, y, y + spec.h, t0 + 2, t1 - 2, spec.wall);
  box(m, f, s0 + 0.6, s0 + house - 0.6, y + spec.h, y + spec.h + 0.3, t0 + 1.6, t1 - 1.6, spec.roof);
  for (let t = t0 + 4; t < t1 - 4; t += 3.5) box(m, f, s0 + house - 1.05, s0 + house - 0.95, y + 1, y + 2.4, t, t + 1.8, '#3d4a52');
}

export function buildBahiaEdificios(world) {
  const m = mesher(2);
  const night = mesher(2);
  let count = 0;
  for (const b of world.data.buildings) {
    const spec = BAHIA_EDIFICIOS[b.id];
    if (!spec) continue;
    count++;
    if (spec.kind === 'gable' || spec.kind === 'saw' || spec.kind === 'flat') {
      warehouse(m, world, b, spec);
      continue;
    }
    const ring = b.p;
    const base = Math.min(...ring.map(([x, z]) => world.heightAt(x, z))) - 0.3;
    ({ block, glass, pavilion, tower, club })[spec.kind](m, ring, base, spec, night);
  }
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Edificios de la bahía';
  mesh.userData.count = count;
  const group = new THREE.Group();
  group.name = 'Edificios de la bahía';
  group.add(mesh);
  // Focos de las pistas: sin luces nuevas de Three (no recompilan nada al anochecer), solo brillo.
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const lamps = new THREE.Mesh(night.geometry(), glow);
  lamps.name = 'Focos de las pistas · Club Social Autoridad Portuaria';
  lamps.visible = false;
  group.add(lamps);
  group.userData.setNight = (level) => {
    glow.opacity = level;
    lamps.visible = level > 0.02;
  };
  return group;
}
