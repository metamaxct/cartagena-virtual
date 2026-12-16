// Las otras baterías de la costa ampliada, del plan de defensa de 1926:
// - Jorel (C-2, Cabo Tiñoso): costa; conserva 3 Vickers de 152,4 mm en sus barbetas, en fila por la cresta.
// - Atalayón (Cabo Tiñoso): antiaérea (4 Vickers de 105 mm), desarmada en 1952; hoy edificios en ruina.
// - La Chapa (C-8, Portmán): costa; 4 barbetas vacías en fila paralela a la costa, delante de sus pabellones.
// - Cabo Negrete: antiaérea, en ruina entre el pinar.
// - Conejos: antiaérea, 4 barbetas vacías; mampostería con fachada modernista.
// - Aguilones (C-7): costa; 4 barbetas semienterradas vacías, cada una con su almacén.
// Fuentes: Murcia Today, mymurcia, Hispania Nostra, castillosdeespaña.es, outono.net. Posiciones de barbetas y
// cañones: nodos de OSM y la ortofoto PNOA del IGN (solo mirada). Los pabellones llevan teja roja como en la
// ortofoto; colores de muro y alturas, aproximados.
import * as THREE from '../vendor/three.module.js';
import { box, cap, centroid, edgesOf, frame, lathe, mesher, noise, quad, shade } from './landmarks-kit.js';

const CONCRETE = '#b8b1a2';
const WALL = '#d8c59d';
const RUIN = '#a89a82';
const TILE = '#b05a40';
const STEEL = '#66705f';

export const BATERIAS_COSTA = {
  jorel: {
    guns: [[-11330, 7016], [-11287, 7013], [-11246, 7003]], pit: 7.5,
    roof: ['w575357635', 'w575357636', 'w575357637', 'w1254645870'], ruin: [],
  },
  atalayon: {
    guns: [], pits: [], pit: 0,
    roof: [], ruin: ['w223000243', 'w223000247', 'w223000253', 'w533519534', 'w1254954237', 'w1254954238'],
  },
  chapa: {
    pits: [[12705, 2394], [12739, 2394], [12810, 2389], [12840, 2387]], pit: 6,
    roof: ['w133660137', 'w133660138', 'w133660139', 'w133660140'], ruin: ['w133660141', 'w233435068'],
  },
  negrete: {
    pits: [[14089, 2276]], pit: 6,
    roof: [], ruin: ['w223131999'],
  },
  conejos: {
    pits: [[3365, 4304], [3371, 4326], [3383, 4347], [3405, 4347]], pit: 5.5,
    roof: ['w223130941', 'w223130942', 'w223130948', 'w223130950', 'w223130953'], ruin: ['w223130947'],
    hide: ['w223130951', 'w223130959'],
  },
  aguilones: {
    pits: [[2708, 4391], [2746, 4399], [2783, 4399], [2829, 4390]], pit: 6.5,
    roof: ['w223130940', 'w223130955'], ruin: ['w223130957', 'w223130954', 'w223130944'],
    hide: ['w223130943', 'w223130945', 'w223130949'],
  },
};

export function bateriasCostaBuildings(world) {
  const ids = new Set(Object.values(BATERIAS_COSTA).flatMap((s) => [...s.roof, ...s.ruin, ...(s.hide ?? [])]));
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (ids.has(b.id)) out.add(i); });
  return out;
}

function seaFacing(world, x, z) {
  let best = 0, low = Infinity;
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    let h = 0;
    for (const r of [80, 160, 240]) h += world.heightAt(x + Math.sin(a) * r, z + Math.cos(a) * r);
    if (h < low) { low = h; best = a; }
  }
  return best;
}

// Barbeta: plataforma circular de hormigón hundida, con parapeto y el pivote del montaje en el centro.
function barbette(m, world, x, z, r) {
  const g = world.heightAt(x, z);
  const floor = g - 0.6;
  lathe(m, x, z, [[r + 2.2, g - 1.5], [r + 2.2, g + 0.3], [r + 1, g + 0.9], [r, g + 0.9], [r, floor], [0, floor]], 28, CONCRETE);
  lathe(m, x, z, [[1.6, floor], [1.6, floor + 0.5], [0, floor + 0.5]], 14, '#8d877b');
  // Nichos de munición en el parapeto, hacia tierra.
  const a = seaFacing(world, x, z) + Math.PI;
  for (const d of [-0.6, 0.6]) {
    const b = a + d;
    const f = frame([x + Math.sin(b) * r, z + Math.cos(b) * r], [Math.cos(b), -Math.sin(b)], [Math.sin(b), Math.cos(b)]);
    box(m, f, -0.6, 0.6, floor, floor + 1.2, -0.05, 0.02, '#4a453e');
  }
  world.addObstacle(x, z, r * 0.6);
  return g;
}

// Vickers de 152,4 mm con su escudo, apuntando al mar.
function gun152(m, world, x, z) {
  const g = world.heightAt(x, z) - 0.1;
  const a = seaFacing(world, x, z);
  const fwd = [Math.sin(a), Math.cos(a)];
  const f = frame([x, z], [fwd[1], -fwd[0]], fwd);
  box(m, f, -1.4, 1.4, g, g + 1.1, -1.6, 1.2, shade(STEEL, 0.9));
  // Escudo: frente en talud y techo.
  box(m, f, -1.8, 1.8, g + 1.1, g + 2.9, -1.8, 0.6, STEEL);
  quad(m, f.at(-1.8, g + 1.1, 0.6), f.at(1.8, g + 1.1, 0.6), f.at(1.6, g + 2.9, 1.6), f.at(-1.6, g + 2.9, 1.6), shade(STEEL, 1.08));
  quad(m, f.at(-1.6, g + 2.9, 1.6), f.at(1.6, g + 2.9, 1.6), f.at(1.8, g + 2.9, 0.6), f.at(-1.8, g + 2.9, 0.6), shade(STEEL, 1.04));
  for (const s of [-1, 1]) quad(m, f.at(1.8 * s, g + 1.1, 0.6), f.at(1.6 * s, g + 2.9, 1.6), f.at(1.8 * s, g + 2.9, 0.6), f.at(1.8 * s, g + 1.1, 0.6), shade(STEEL, 0.9));
  // Tubo de unos 6,9 m (45 calibres).
  const y = g + 1.9;
  for (let j = 0; j < 8; j++) {
    const b0 = (j / 8) * Math.PI * 2, b1 = ((j + 1) / 8) * Math.PI * 2;
    const p = (s, rr, b) => f.at(Math.cos(b) * rr, y + 0.06 * s + Math.sin(b) * rr, 1.2 + s);
    quad(m, p(0, 0.22, b0), p(6.9, 0.14, b0), p(6.9, 0.14, b1), p(0, 0.22, b1), j % 2 ? '#5b6252' : '#626a58');
  }
  world.addObstacle(x, z, 2.2);
  world.addObstacle(x + fwd[0] * 4.5, z + fwd[1] * 4.5, 0.8);
}

// Pabellón: muros de mampostería encalada en crema, cornisa sencilla y tejado rojo a cuatro aguas muy tendido.
function pavilion(m, world, ring) {
  const ys = ring.map(([x, z]) => world.heightAt(x, z));
  const g = Math.min(...ys) - 0.8;
  const top = Math.max(...ys) + 3.6;
  const edges = edgesOf(ring);
  for (const e of edges) {
    quad(m, [e.a[0], g, e.a[1]], [e.b[0], g, e.b[1]], [e.b[0], top, e.b[1]], [e.a[0], top, e.a[1]], shade(WALL, 0.92 + 0.12 * noise(e.a[0], e.a[1])));
    box(m, e.f, 0, e.len, top - 0.35, top, 0, 0.25, shade(WALL, 1.06));
    for (let s = 1.6; s < e.len - 1.2; s += 3.2) {
      box(m, e.f, s, s + 1, top - 2.6, top - 1.1, 0.01, 0.06, '#3a332b');
      box(m, e.f, s - 0.12, s + 1.12, top - 1.1, top - 0.95, 0.01, 0.1, shade(WALL, 1.1));
    }
  }
  const [cx, cz] = centroid(ring);
  const rise = 1.2;
  for (const e of edges) {
    const pull = (p) => [p[0] + (cx - p[0]) * 0.55, p[1] + (cz - p[1]) * 0.55];
    const a2 = pull(e.a), b2 = pull(e.b);
    quad(m, [e.a[0], top, e.a[1]], [e.b[0], top, e.b[1]], [b2[0], top + rise, b2[1]], [a2[0], top + rise, a2[1]], shade(TILE, 0.92 + 0.1 * noise(e.a[0] * 0.2, e.a[1] * 0.2)));
  }
  cap(m, ring.map((p) => [p[0] + (cx - p[0]) * 0.55, p[1] + (cz - p[1]) * 0.55]), top + rise, shade(TILE, 0.95));
  world.addObstacle(cx, cz, Math.min(7, Math.sqrt(edges.reduce((s, e) => s + e.len, 0)) * 0.8));
}

// Ruina: muros de mampostería sin techo, de altura desigual, con huecos.
function ruin(m, world, ring) {
  const g = Math.min(...ring.map(([x, z]) => world.heightAt(x, z))) - 0.8;
  for (const e of edgesOf(ring)) {
    const n = Math.max(1, Math.round(e.len / 2.5));
    for (let k = 0; k < n; k++) {
      const s0 = (e.len * k) / n, s1 = (e.len * (k + 1)) / n;
      const h = 1.2 + 2.6 * noise(e.a[0] + k * 7.3, e.a[1] - k * 3.1);
      if (h < 1.5 && k % 3 === 1) continue; // hueco
      const top = Math.max(...[e.f.at(s0, 0, 0), e.f.at(s1, 0, 0)].map((p) => world.heightAt(p[0], p[2]))) + h;
      box(m, e.f, s0, s1, g, top, -0.55, 0, shade(RUIN, 0.86 + 0.2 * noise(e.a[0] * 0.5 + k, e.a[1])));
    }
  }
  const [cx, cz] = centroid(ring);
  world.addObstacle(cx, cz, 2);
}

export function buildBateriasCosta(world) {
  const group = new THREE.Group();
  group.name = 'Baterías de Jorel, Atalayón, La Chapa, Negrete, Conejos y Aguilones';
  const m = mesher(1);
  const byId = new Map(world.data.buildings.map((b) => [b.id, b]));
  let guns = 0, pits = 0, buildings = 0;
  for (const site of Object.values(BATERIAS_COSTA)) {
    for (const [x, z] of site.guns ?? []) { barbette(m, world, x, z, site.pit); gun152(m, world, x, z); guns++; pits++; }
    for (const [x, z] of site.pits ?? []) { barbette(m, world, x, z, site.pit); pits++; }
    for (const id of site.roof) { const b = byId.get(id); if (b) { pavilion(m, world, b.p); buildings++; } }
    for (const id of site.ruin) { const b = byId.get(id); if (b) { ruin(m, world, b.p); buildings++; } }
  }
  group.userData = { guns, pits, buildings };
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'baterías de la costa ampliada';
  group.add(mesh);
  return group;
}
