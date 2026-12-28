// Las dos baterías gemelas de cañones Vickers-Armstrong de 381 mm/45 (proyecto de 1926), en la costa ampliada:
// - Castillitos (Cabo Tiñoso, 1933-1936): emplazamientos circulares abiertos al mar y, entre ellos, la muralla de
//   piedra con almenas y torreones semicilíndricos que imita un castillo de fantasía.
// - Cenizas (1930-1934): los mismos dos cañones, sin almenas; la portada de entrada, de inspiración maya.
// Cada pieza: tubo de unos 17 m saliendo de su casamata blindada, sobre la plataforma de hormigón (Wikipedia,
// Murcia Today, Vozpópuli; plantas de OSM y vista aérea, solo mirada). Colores, alturas y la posición exacta
// de la portada de Cenizas son aproximados.
import * as THREE from '../vendor/three.module.js';
import { box, cap, centroid, edgesOf, frame, lathe, mesher, noise, quad, shade } from './landmarks-kit.js';

const STONE = '#b5a07c';
const CONCRETE = '#b9b2a3';
const STEEL = '#69705f';
const RENDER = '#d3bf98';

export const CASTILLITOS = {
  guns: ['w223000255', 'w223000788'],
  houses: ['w223128640', 'w223128641', 'w223000236', 'w223129334'],
  // Muralla almenada (OSM w462320933).
  wall: [[-11858.1, 6632.7], [-11867.3, 6621.1], [-11891.3, 6609.2], [-11897.9, 6599], [-11904.3, 6575.7], [-11911.3, 6565.5], [-11917.4, 6562.5],
    [-11924.1, 6560.8], [-11931.5, 6561.8], [-11938.1, 6563.7], [-11948, 6572.9], [-11951.7, 6579], [-11953.3, 6594.3], [-11954.6, 6597.1],
    [-11957, 6600], [-11963.7, 6605.4], [-11972.4, 6608.5], [-11979.8, 6604], [-11988.9, 6602.8], [-11998.7, 6603.3], [-12000.6, 6616.6],
    [-12045, 6609], [-12043.9, 6599.7], [-12064.3, 6596.2]],
};
export const CENIZAS = {
  guns: ['w247762375', 'w247762376'],
  houses: ['w133324559', 'w921289145', 'w133324558', 'w223410792', 'w1127534596', 'w223410789', 'w223410791', 'w223132276'],
  portal: { at: [14348, 2255], along: [0.985, -0.174] },
};

export function baterias381Buildings(world) {
  const ids = new Set([...CASTILLITOS.guns, ...CASTILLITOS.houses, ...CENIZAS.guns, ...CENIZAS.houses]);
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (ids.has(b.id)) out.add(i); });
  return out;
}
const byId = (world, id) => world.data.buildings.find((b) => b.id === id);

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

// Plataforma, casamata blindada y tubo de 381 mm.
function gun(m, world, ring) {
  const [x, z] = centroid(ring);
  const r = Math.max(...ring.map(([px, pz]) => Math.hypot(px - x, pz - z)));
  const g = world.heightAt(x, z);
  lathe(m, x, z, [[r + 1, g - 2], [r + 1, g + 0.3], [r, g + 0.5], [0, g + 0.5]], 28, CONCRETE);
  // Anillo de rodadura y pozo.
  lathe(m, x, z, [[6.8, g + 0.52], [6.8, g + 0.7], [6.2, g + 0.7], [6.2, g + 0.52]], 24, '#7d7a72');
  const a = seaFacing(world, x, z);
  const fwd = [Math.sin(a), Math.cos(a)];
  const f = frame([x, z], [fwd[1], -fwd[0]], fwd); // t hacia el mar
  const y = g + 0.7;
  // Casamata: cuerpo con el frente en talud y techo plano.
  box(m, f, -5, 5, y, y + 3.4, -7, 3, STEEL);
  quad(m, f.at(-5, y + 3.4, 3), f.at(5, y + 3.4, 3), f.at(4.2, y + 4.4, 1.2), f.at(-4.2, y + 4.4, 1.2), shade(STEEL, 1.08));
  box(m, f, -4.2, 4.2, y + 3.4, y + 4.4, -6.6, 1.2, shade(STEEL, 1.04));
  quad(m, f.at(-5, y + 3.4, 3), f.at(-4.2, y + 4.4, 1.2), f.at(-4.2, y + 4.4, -6.6), f.at(-5, y + 3.4, -7), shade(STEEL, 0.92));
  quad(m, f.at(4.2, y + 4.4, 1.2), f.at(5, y + 3.4, 3), f.at(5, y + 3.4, -7), f.at(4.2, y + 4.4, -6.6), shade(STEEL, 0.92));
  box(m, f, -0.7, 0.7, y + 4.4, y + 5.4, -4.5, -2.5, shade(STEEL, 0.85));
  // Tubo de unos 17 m, algo elevado, con el brocal en la boca.
  const lift = 0.05;
  const len = 17;
  const seg = 10;
  for (let k = 0; k < seg; k++) {
    const s0 = (k / seg) * len, s1 = ((k + 1) / seg) * len;
    const r0 = 0.62 - (0.2 * k) / seg, r1 = 0.62 - (0.2 * (k + 1)) / seg;
    for (let j = 0; j < 8; j++) {
      const b0 = (j / 8) * Math.PI * 2, b1 = ((j + 1) / 8) * Math.PI * 2;
      const p = (s, rr, b) => f.at(Math.cos(b) * rr, y + 2.2 + s * lift + Math.sin(b) * rr, 3 + s);
      quad(m, p(s0, r0, b0), p(s1, r1, b0), p(s1, r1, b1), p(s0, r0, b1), j % 2 ? '#5c6253' : '#636a5a');
    }
  }
  box(m, f, -0.5, 0.5, y + 2.2 + len * lift - 0.5, y + 2.2 + len * lift + 0.5, 3 + len - 0.6, 3 + len, '#4d5246');
  world.addObstacle(x, z, 6);
  for (let s = 6; s < 20; s += 4) world.addObstacle(x + fwd[0] * s, z + fwd[1] * s, 1.2);
}

// Muralla de piedra con almenas y torreones semicilíndricos en los quiebros.
function crenellatedWall(m, world, line) {
  const H = 5.5;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i];
    const len = Math.hypot(bx - ax, bz - az);
    const u = [(bx - ax) / len, (bz - az) / len];
    const f = frame([ax, az], u, [-u[1], u[0]]);
    const g = Math.min(world.heightAt(ax, az), world.heightAt(bx, bz)) - 1;
    const top = Math.max(world.heightAt(ax, az), world.heightAt(bx, bz)) + H;
    box(m, f, 0, len, g, top, -0.8, 0.8, shade(STONE, 0.92 + 0.14 * noise(ax, az)));
    for (let s = 0.4; s < len - 0.6; s += 1.8) box(m, f, s, s + 0.9, top, top + 0.9, -0.8, 0.8, shade(STONE, 1.04));
    // Arcos ciegos.
    for (let s = 2; s < len - 2.5; s += 4) box(m, f, s, s + 1.6, top - 3.2, top - 1.4, 0.8, 0.86, shade(STONE, 0.78));
    // Muros de 1,6 m. Tomar muestras densas dentro de la sección de piedra.
    for(let s=0;s<len;s+=.9){
      const x=ax+u[0]*s,z=az+u[1]*s;
      world.addObstacle(x,z,.8);
    }
  }
  // Torreones donde la muralla quiebra con fuerza.
  for (let i = 1; i < line.length - 1; i++) {
    const [px, pz] = line[i - 1], [x, z] = line[i], [nx, nz] = line[i + 1];
    const a1 = Math.atan2(x - px, z - pz), a2 = Math.atan2(nx - x, nz - z);
    let turn = Math.abs(a2 - a1);
    if (turn > Math.PI) turn = 2 * Math.PI - turn;
    if (turn < 0.5 && i !== 1 && i !== line.length - 2) continue;
    const g = world.heightAt(x, z) - 1;
    const top = g + H + 3;
    lathe(m, x, z, [[2.6, g], [2.4, top], [2.8, top + 0.3], [2.8, top + 0.6], [0, top + 0.6]], 14, STONE);
    for (let k = 0; k < 7; k++) {
      const b = (k / 7) * Math.PI * 2;
      const tf = frame([x + Math.sin(b) * 2.5, z + Math.cos(b) * 2.5], [Math.cos(b), -Math.sin(b)], [Math.sin(b), Math.cos(b)]);
      box(m, tf, -0.45, 0.45, top + 0.6, top + 1.5, -0.3, 0.3, shade(STONE, 1.04));
      if (k % 2 === 0) box(m, tf, -0.12, 0.12, g + H - 1, g + H + 0.6, 0.2, 0.36, '#2a2520');
    }
    world.addObstacle(x, z, 2.8);
  }
}

// Casa de piedra almenada (Castillitos) o de revoco con cornisa escalonada (Cenizas).
function house(m, world, ring, style) {
  const g = Math.min(...ring.map(([x, z]) => world.heightAt(x, z))) - 1;
  const top = Math.max(...ring.map(([x, z]) => world.heightAt(x, z))) + 4.5;
  const col = style === 'castle' ? STONE : RENDER;
  for (const e of edgesOf(ring)) {
    quad(m, [e.a[0], g, e.a[1]], [e.b[0], g, e.b[1]], [e.b[0], top, e.b[1]], [e.a[0], top, e.a[1]], shade(col, 0.92 + 0.12 * noise(e.a[0], e.a[1])));
    if (style === 'castle') for (let s = 0.3; s < e.len - 0.6; s += 1.8) box(m, e.f, s, s + 0.9, top, top + 0.8, -0.5, 0.05, shade(col, 1.05));
    else { box(m, e.f, 0, e.len, top - 0.6, top - 0.2, 0, 0.3, shade(col, 1.06)); box(m, e.f, 0, e.len, top - 0.2, top + 0.2, 0, 0.6, shade(col, 0.95)); }
    for (let s = 2; s < e.len - 1.5; s += 4) box(m, e.f, s, s + 0.8, top - 3, top - 1.6, 0.01, 0.05, '#2c2823');
  }
  cap(m, ring, top + (style === 'castle' ? 0.01 : 0.2), shade(col, 0.85));
  const [cx, cz] = centroid(ring);
  world.addObstacle(cx, cz, Math.min(6, Math.sqrt(Math.abs(edgesOf(ring).reduce((s, e) => s + e.len, 0))) * 0.9));
}

// Portada de inspiración maya (Chichén Itzá): un bloque macizo en talud atravesado por un falso arco maya
// (hiladas que vuelan hasta cerrarse en punta), friso con grecas escalonadas entre dos molduras, crestería
// de almenas escalonadas y mascarones en las esquinas. Puesta de través sobre la pista de acceso.
function mayanPortal(m, world, { at, along }) {
  const f = frame(at, along, [-along[1], along[0]]);
  const g = Math.min(...[-7, 0, 7].map((s) => { const p = f.at(s, 0, 0); return world.heightAt(p[0], p[2]); })) - 0.6;
  const W = 3.2; // media luz del paso al pie
  const O = 8.5; // media anchura total
  const D = 2.6; // medio fondo
  const H = 5.2; // arranque del friso
  const stone = (k) => shade(RENDER, 0.9 + 0.16 * noise(at[0] + k * 3.7, at[1] - k));
  // Machones en talud a cada lado del paso.
  for (const side of [-1, 1]) {
    const [lo, hi] = side < 0 ? [-O, -W] : [W, O];
    for (let k = 0; k < 5; k++) {
      const y0 = g + k * (H / 5), y1 = g + (k + 1) * (H / 5);
      const lean = k * 0.12;
      box(m, f, side < 0 ? lo + lean : lo, side < 0 ? hi : hi - lean, y0, y1, -D + lean, D - lean, stone(k));
    }
  }
  // Falso arco: hiladas que vuelan 0,45 m cada una hasta cerrar.
  let half = W;
  for (let k = 0; half > 0.35; k++) {
    const y0 = g + H * 0.55 + k * 0.55;
    half -= 0.45;
    for (const side of [-1, 1]) {
      const [lo, hi] = side < 0 ? [-W - 0.01, -half] : [half, W + 0.01];
      box(m, f, lo, hi, y0, y0 + 0.55, -D + 0.6, D - 0.6, stone(10 + k));
    }
  }
  box(m, f, -W, W, g + H * 0.55 + 6 * 0.55, g + H + 0.01, -D + 0.6, D - 0.6, stone(20));
  // Friso entre molduras, con grecas escalonadas en las dos caras.
  box(m, f, -O - 0.3, O + 0.3, g + H, g + H + 0.4, -D - 0.3, D + 0.3, shade(RENDER, 1.08));
  box(m, f, -O, O, g + H + 0.4, g + H + 2.2, -D, D, shade(RENDER, 0.97));
  box(m, f, -O - 0.3, O + 0.3, g + H + 2.2, g + H + 2.6, -D - 0.3, D + 0.3, shade(RENDER, 1.08));
  const FRET = '#8a7354';
  for (const face of [-1, 1]) {
    const t0 = face > 0 ? D : -D - 0.06, t1 = face > 0 ? D + 0.06 : -D;
    for (let s = -O + 0.4; s < O - 1.4; s += 1.6) {
      box(m, f, s, s + 0.25, g + H + 0.6, g + H + 2.0, t0, t1, FRET);
      box(m, f, s, s + 1.1, g + H + 1.75, g + H + 2.0, t0, t1, FRET);
      box(m, f, s + 0.85, s + 1.1, g + H + 1.05, g + H + 2.0, t0, t1, FRET);
      box(m, f, s + 0.5, s + 1.1, g + H + 1.05, g + H + 1.3, t0, t1, FRET);
      box(m, f, s + 0.5, s + 0.75, g + H + 0.6, g + H + 1.3, t0, t1, FRET);
    }
    // Mascarones (bloques con ojos y nariz) en las esquinas del friso.
    for (const side of [-1, 1]) {
      const s = side * (O - 0.7);
      box(m, f, s - 0.7, s + 0.7, g + H + 0.5, g + H + 2.1, face > 0 ? D : -D - 0.25, face > 0 ? D + 0.25 : -D, shade(RENDER, 1.02));
      for (const e of [-0.32, 0.32]) box(m, f, s + e - 0.12, s + e + 0.12, g + H + 1.5, g + H + 1.75, face > 0 ? D + 0.25 : -D - 0.3, face > 0 ? D + 0.3 : -D - 0.25, '#3b342c');
      box(m, f, s - 0.12, s + 0.12, g + H + 0.8, g + H + 1.4, face > 0 ? D + 0.25 : -D - 0.4, face > 0 ? D + 0.4 : -D - 0.25, shade(RENDER, 0.92));
    }
  }
  // Crestería: almenas escalonadas.
  for (let s = -O + 0.6; s < O - 0.6; s += 2.4) {
    box(m, f, s, s + 1.4, g + H + 2.6, g + H + 3.1, -D + 0.6, D - 0.6, stone(30));
    box(m, f, s + 0.35, s + 1.05, g + H + 3.1, g + H + 3.6, -D + 0.9, D - 0.9, stone(31));
  }
  for (const side of [-1, 1]) { const [x, , z] = f.at(side * (O + W) / 2, 0, 0); world.addObstacle(x, z, 2.6); }
}

export function buildBaterias381(world) {
  const group = new THREE.Group();
  group.name = 'Baterías de Castillitos y Cenizas';
  const m = mesher(1);
  let guns = 0;
  for (const id of [...CASTILLITOS.guns, ...CENIZAS.guns]) {
    const b = byId(world, id);
    if (b) { gun(m, world, b.p); guns++; }
  }
  if (byId(world, CASTILLITOS.guns[0])) crenellatedWall(m, world, CASTILLITOS.wall);
  for (const id of CASTILLITOS.houses) { const b = byId(world, id); if (b) house(m, world, b.p, 'castle'); }
  for (const id of CENIZAS.houses) { const b = byId(world, id); if (b) house(m, world, b.p, 'plain'); }
  if (byId(world, CENIZAS.guns[0])) mayanPortal(m, world, CENIZAS.portal);
  group.userData = { guns };
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'baterías de 381 mm';
  group.add(mesh);
  return group;
}
