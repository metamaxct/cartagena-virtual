// Muelle de Alfonso XII y muelle del Club de Regatas, lo que no traía el mapa como algo propio:
// - la galería comercial del muelle (OSM w223148970, w1468605898 y w1468605904): locales con escaparates
//   en la planta baja, cubiertas oscuras de lucernarios en retícula y la terraza alta;
// - la pérgola de velas triangulares blancas a lo largo del muelle, entre las dos filas de palmeras, desde
//   la galería hasta el arranque del muelle del Club de Regatas;
// - en ese muelle, camino de la terminal Juan Sebastián Elcano: la fila de casetas blancas, la zona de
//   juegos infantiles de suelo verde y la pérgola de lamas junto al aparcamiento.
// Posiciones y medidas tomadas de la vista de satélite de Google Maps (solo mirada, calibrada con las
// huellas de OSM); las formas de detalle son aproximadas.
import * as THREE from '../vendor/three.module.js';
import { mesher, quad, box, cap, lathe, frame } from './landmarks-kit.js';
import { faces, walls } from './bahia-edificios.js';
import { pointInRing } from './world.js';

export const GALERIA_IDS = ['w223148970', 'w1468605898', 'w1468605904'];

// Borde del muelle de Alfonso XII (de la línea de costa del mapa) y la franja de las velas, en metros
// hacia dentro desde el borde.
const QUAY = [[-6.8, 312.7], [202.8, 303]];
// Entre las dos filas de palmeras (a 5,8 y 14,3 m del borde).
const SAILS = { from: 0.5, to: 204, near: 7.3, far: 12.7, bay: 7.8, height: 4.3 };
// Calle del muelle del Club (living_street del mapa): las casetas van 4,3 m al oeste de su eje.
const PIER_STREET = [[224.1, 295.5], [230.6, 440.3]];
const STALLS = { from: 366, to: 406, count: 12, size: 3, offset: -4.3 };
export const PLAYGROUND = { x: 239.3, z: 355.7, r: 8.3 };
const PERGOLA = { x0: 241, x1: 246, z0: 302, z1: 340, h: 3.1 };

const streetX = (z) => {
  const [[ax, az], [bx, bz]] = PIER_STREET;
  return ax + ((z - az) / (bz - az)) * (bx - ax);
};
const stallCentres = () => Array.from({ length: STALLS.count }, (_, k) => {
  const z = STALLS.from + ((STALLS.to - STALLS.from) * k) / (STALLS.count - 1);
  return [streetX(z) + STALLS.offset, z];
});

export function galeriaBuildings(world) {
  return GALERIA_IDS.map((id) => world.data.buildings.findIndex((b) => b.id === id)).filter((i) => i >= 0);
}

// Sitio ocupado por los juegos, las casetas o la pérgola (para no poner árboles encima).
export function inMuelleAlfonso(x, z, pad = 0) {
  if (Math.hypot(x - PLAYGROUND.x, z - PLAYGROUND.z) < PLAYGROUND.r + pad) return true;
  if (x > PERGOLA.x0 - pad && x < PERGOLA.x1 + pad && z > PERGOLA.z0 - pad && z < PERGOLA.z1 + pad) return true;
  // Piscina, estanterías y cunas del Club de Regatas.
  if (x > 252 - pad && x < 290 + pad && z > 418 - pad && z < 446.5 + pad) return true;
  if (x > 270 - pad && x < 294 + pad && z > 343 - pad && z < 397 + pad) return true;
  return stallCentres().some(([cx, cz]) => Math.abs(x - cx) < STALLS.size / 2 + pad && Math.abs(z - cz) < STALLS.size / 2 + pad);
}

const GLASS = '#2f3d45';
const FRAME = '#e8e8e4';
const CREAM = '#ddd6c8';
const SKY = '#3a4248';
const STEEL = '#9aa0a5';
const SAIL = '#f4f4f0';

function galeria(m, world, b, others) {
  const ring = b.p;
  const base = Math.min(...ring.map(([x, z]) => world.heightAt(x, z))) - 0.3;
  const floor = Math.max(...ring.map(([x, z]) => world.heightAt(x, z))) + 0.1;
  const tall = b.h > 5;
  const shop = floor + 3.4;
  const top = tall ? floor + 6.4 : shop + 0.4;
  walls(m, ring, base, top, CREAM);
  // Las tres piezas de OSM comparten lados: en esos lados no hay fachada (sus escaparates quedarían en el mismo
  // plano que el muro de la vecina y parpadearían). La pieza alta conserva solo sus ventanas por encima.
  const shared = (f, len) => others.some((o) => pointInRing(...((([x, , z]) => [x, z])(f.at(len / 2, 0, 0.5))), o.p));
  for (const { len, f } of faces(ring)) {
    if (len < 2) continue;
    if (shared(f, len)) {
      if (tall) for (let s = 1; s + 1.6 < len; s += 2.6) box(m, f, s, s + 1.6, shop + 0.9, top - 0.7, 0.02, 0.07, GLASS);
      continue;
    }
    // Escaparates: vidrio oscuro con montantes blancos cada 2,4 m, zócalo y la banda de los rótulos.
    box(m, f, 0, len, base, floor + 0.25, 0, 0.08, '#9b978d');
    box(m, f, 0.2, len - 0.2, floor + 0.25, shop - 0.5, 0, 0.05, GLASS);
    for (let s = 0.2; s <= len - 0.1; s += 2.4) box(m, f, s - 0.06, s + 0.06, floor + 0.25, shop - 0.5, 0, 0.1, FRAME);
    box(m, f, 0, len, shop - 0.5, shop + 0.4, 0, 0.35, FRAME);
    // Toldillos de lona sobre algunos escaparates.
    for (let s = 1.4, k = 0; s + 1.8 < len; s += 4.8, k++) {
      const col = ['#2c5f8a', '#a33b2f', '#3d7a4e'][k % 3];
      quad(m, f.at(s, shop - 0.55, 0.35), f.at(s + 1.8, shop - 0.55, 0.35), f.at(s + 1.8, shop - 1.0, 1.4), f.at(s, shop - 1.0, 1.4), col);
    }
    if (tall) {
      // Planta alta con ventanas en banda y la barandilla de vidrio de la terraza.
      for (let s = 1; s + 1.6 < len; s += 2.6) box(m, f, s, s + 1.6, shop + 0.9, top - 0.7, 0, 0.05, GLASS);
      box(m, f, 0, len, top, top + 0.15, -0.1, 0.1, FRAME);
      box(m, f, 0, len, top + 0.15, top + 1.1, -0.03, 0.03, '#a8c1c9');
    }
  }
  cap(m, ring, top, SKY);
  // Retícula de los lucernarios: largueros cada 3 m en los dos sentidos, solo dentro de la planta.
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const rib = (ax, az, bx, bz) => {
    if (!pointInRing((ax + bx) / 2, (az + bz) / 2, ring)) return;
    const len = Math.hypot(bx - ax, bz - az);
    const f = frame([ax, az], [(bx - ax) / len, (bz - az) / len], [-(bz - az) / len, (bx - ax) / len]);
    box(m, f, 0, len, top, top + 0.22, -0.09, 0.09, '#c9cdd0');
  };
  for (let x = x0 + 1.5; x < x1; x += 3) for (let z = z0; z < z1; z += 1.5) rib(x, z, x, Math.min(z1, z + 1.5));
  for (let z = z0 + 1.5; z < z1; z += 3) for (let x = x0; x < x1; x += 1.5) rib(x, z, Math.min(x1, x + 1.5), z);
}

function sails(m, world) {
  const [a, b] = QUAY;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const f = frame(a, u, [-u[1], u[0]]);
  // En este sistema t crece hacia el mar: la franja va a t negativos.
  const g = (s, t) => world.heightAt(...(([x, , z]) => [x, z])(f.at(s, 0, t)));
  const { from, to, near, far, bay, height: H } = SAILS;
  const n = Math.round((to - from) / bay);
  const step = (to - from) / n;
  const post = (s, t) => {
    const [x, , z] = f.at(s, 0, t);
    const y = world.heightAt(x, z);
    lathe(m, x, z, [[0.12, y - 0.2], [0.12, y + H + 0.15], [0, y + H + 0.15]], 8, STEEL);
    world.addObstacle(x, z, 0.25);
    return y;
  };
  const yLevel = g((from + to) / 2, -(near + far) / 2) + H;
  for (let k = 0; k <= n; k++) {
    const s = from + k * step;
    post(s, -near);
    post(s, -far);
  }
  // Bastidor: largueros en los dos bordes y travesaños en cada pórtico.
  for (const t of [-near, -far]) box(m, f, from, to, yLevel - 0.1, yLevel + 0.1, t - 0.1, t + 0.1, STEEL);
  for (let k = 0; k <= n; k++) {
    const s = from + k * step;
    box(m, f, s - 0.08, s + 0.08, yLevel - 0.1, yLevel + 0.1, -far, -near, STEEL);
  }
  // Una vela triangular por vano, alternando: la base en un borde y el vértice, algo más bajo para que tense,
  // en el otro (así se ven desde el paseo los dientes blancos de la pérgola).
  for (let k = 0; k < n; k++) {
    const s0 = from + k * step + 0.2, s1 = from + (k + 1) * step - 0.2;
    const [tb, ta] = k % 2 ? [-far + 0.15, -near - 0.15] : [-near - 0.15, -far + 0.15];
    const A = f.at(s0, yLevel - 0.12, tb), B = f.at(s1, yLevel - 0.12, tb), C = f.at((s0 + s1) / 2, yLevel - 0.7, ta);
    m.tri(A, B, C, SAIL);
    m.tri(A, C, B, SAIL);
  }
}

function stalls(m, world) {
  for (const [cx, cz] of stallCentres()) {
    const h = STALLS.size / 2;
    const y = world.heightAt(cx, cz);
    // Caseta: tres paredes de lona blanca, mostrador delante (hacia el paseo, al oeste) y tejadillo a cuatro aguas.
    const f = frame([cx - h, cz - h], [0, 1], [-1, 0]); // s a lo largo del muelle, t hacia el oeste
    box(m, f, 0, STALLS.size, y, y + 2.2, -STALLS.size, -STALLS.size + 0.06, '#f6f6f3');
    box(m, f, 0, 0.06, y, y + 2.2, -STALLS.size, 0, '#f6f6f3');
    box(m, f, STALLS.size - 0.06, STALLS.size, y, y + 2.2, -STALLS.size, 0, '#f6f6f3');
    box(m, f, 0.1, STALLS.size - 0.1, y, y + 0.95, -0.5, 0, '#d8d2c4');
    for (const [s, t] of [[0, 0], [STALLS.size, 0]]) box(m, f, s - 0.04, s + 0.04, y, y + 2.2, t - 0.04, t + 0.04, STEEL);
    const p = (s, t, yy) => f.at(s, yy, t);
    const eave = y + 2.2, peak = y + 3.3;
    const c = p(STALLS.size / 2, -STALLS.size / 2, peak);
    const corners = [p(-0.1, 0.1, eave), p(STALLS.size + 0.1, 0.1, eave), p(STALLS.size + 0.1, -STALLS.size - 0.1, eave), p(-0.1, -STALLS.size - 0.1, eave)];
    for (let i = 0; i < 4; i++) m.tri(corners[i], corners[(i + 1) % 4], c, '#fbfbf8');
    world.addObstacle(cx, cz, STALLS.size / 2);
  }
}

function playground(m, world) {
  const { x, z, r } = PLAYGROUND;
  // El muelle del Club lleva su propio pavimento (harbour.js) a 2,17 m, por encima del relieve.
  const y = world.heightAt(x, z) + 0.24;
  const N = 36;
  for (let k = 0; k < N; k++) {
    const a0 = (k / N) * Math.PI * 2, a1 = ((k + 1) / N) * Math.PI * 2;
    const P = (rr, a, yy) => [x + Math.sin(a) * rr, yy, z + Math.cos(a) * rr];
    // Suelo de caucho verde y bordillo bajo con valla.
    quad(m, P(0, a0, y), P(0, a1, y), P(r, a1, y), P(r, a0, y), '#2f8a4e');
    quad(m, P(r, a0, y - 0.3), P(r, a1, y - 0.3), P(r, a1, y + 0.15), P(r, a0, y + 0.15), '#c9c4b8');
    if (k % 9 !== 0) {
      quad(m, P(r + 0.05, a0, y + 0.85), P(r + 0.05, a1, y + 0.85), P(r + 0.05, a1, y + 0.95), P(r + 0.05, a0, y + 0.95), '#3b6fa8');
      if (k % 2 === 0) lathe(m, ...[x + Math.sin(a0) * (r + 0.05), z + Math.cos(a0) * (r + 0.05)], [[0.04, y], [0.04, y + 0.95], [0, y + 0.95]], 5, '#3b6fa8');
    }
  }
  const f = frame([x, z], [1, 0], [0, 1]);
  // Torre con tobogán: plataforma, cuatro postes, tejadillo y la rampa amarilla.
  const tx = -2, tz = -1.5;
  for (const [ds, dt] of [[0, 0], [1.6, 0], [0, 1.6], [1.6, 1.6]]) box(m, f, tx + ds - 0.07, tx + ds + 0.07, y, y + 2.9, tz + dt - 0.07, tz + dt + 0.07, '#d6a12a');
  box(m, f, tx, tx + 1.6, y + 1.2, y + 1.32, tz, tz + 1.6, '#8a5a3a');
  const roof = [f.at(tx - 0.15, y + 2.9, tz - 0.15), f.at(tx + 1.75, y + 2.9, tz - 0.15), f.at(tx + 1.75, y + 2.9, tz + 1.75), f.at(tx - 0.15, y + 2.9, tz + 1.75)];
  const apex = f.at(tx + 0.8, y + 3.6, tz + 0.8);
  for (let i = 0; i < 4; i++) m.tri(roof[i], roof[(i + 1) % 4], apex, '#c0392b');
  quad(m, f.at(tx + 1.6, y + 1.32, tz + 0.3), f.at(tx + 1.6, y + 1.32, tz + 1.3), f.at(tx + 4.2, y + 0.25, tz + 1.3), f.at(tx + 4.2, y + 0.25, tz + 0.3), '#f1c232');
  for (const dt of [0.3, 1.3]) box(m, f, tx + 1.6, tx + 4.2, y + 0.25, y + 0.5, tz + dt - 0.04, tz + dt + 0.04, '#f1c232');
  // Columpio doble.
  const sx = 2.5, sz = -4.5;
  for (const ds of [0, 3]) {
    quad(m, f.at(sx + ds - 0.05, y, sz - 0.9), f.at(sx + ds + 0.05, y, sz - 0.9), f.at(sx + ds + 0.05, y + 2.3, sz), f.at(sx + ds - 0.05, y + 2.3, sz), '#3b6fa8');
    quad(m, f.at(sx + ds - 0.05, y, sz + 0.9), f.at(sx + ds + 0.05, y, sz + 0.9), f.at(sx + ds + 0.05, y + 2.3, sz), f.at(sx + ds - 0.05, y + 2.3, sz), '#3b6fa8');
  }
  box(m, f, sx, sx + 3, y + 2.25, y + 2.38, sz - 0.07, sz + 0.07, '#3b6fa8');
  for (const ds of [0.9, 2.1]) {
    box(m, f, ds + sx - 0.02, ds + sx + 0.02, y + 0.45, y + 2.25, sz - 0.02, sz + 0.02, '#555');
    box(m, f, ds + sx - 0.25, ds + sx + 0.25, y + 0.42, y + 0.5, sz - 0.12, sz + 0.12, '#222');
  }
  // Muelles de balancín (figuras de colores) y un balancín.
  for (const [ds, dt, col] of [[-4.5, 2.5, '#e67e22'], [-1.5, 4.5, '#27ae60'], [2.5, 3.5, '#8e44ad']]) {
    const [px, , pz] = f.at(ds, 0, dt);
    lathe(m, px, pz, [[0.12, y], [0.12, y + 0.45], [0, y + 0.45]], 6, '#666');
    box(m, f, ds - 0.4, ds + 0.4, y + 0.45, y + 0.85, dt - 0.15, dt + 0.15, col);
    box(m, f, ds + 0.2, ds + 0.45, y + 0.85, y + 1.15, dt - 0.15, dt + 0.15, col);
  }
  box(m, f, -5.5, -2.5, y + 0.45, y + 0.55, -3.6, -3.4, '#c0392b');
  box(m, f, -4.1, -3.9, y, y + 0.45, -3.6, -3.4, '#666');
  world.addObstacle(x + tx + 0.8, z + tz + 0.8, 1.3);
  world.addObstacle(x + sx + 1.5, z + sz, 1.2);
}

function pergola(m, world) {
  const { x0, x1, z0, z1, h } = PERGOLA;
  const f = frame([x0, z0], [0, 1], [1, 0]); // s a lo largo (z), t a lo ancho (x)
  const L = z1 - z0, W = x1 - x0;
  const y = world.heightAt((x0 + x1) / 2, (z0 + z1) / 2);
  for (let s = 0; s <= L + 0.01; s += 4.75) {
    for (const t of [0.2, W - 0.2]) {
      box(m, f, s - 0.1, s + 0.1, y - 0.2, y + h, t - 0.1, t + 0.1, '#6d7276');
      world.addObstacle(x0 + t, z0 + s, 0.25);
    }
  }
  for (const t of [0.2, W - 0.2]) box(m, f, 0, L, y + h - 0.3, y + h, t - 0.1, t + 0.1, '#6d7276');
  for (let s = 0.2; s < L; s += 0.5) box(m, f, s - 0.05, s + 0.05, y + h, y + h + 0.18, -0.3, W + 0.3, '#8b8f93');
}


// Club de Regatas: la piscina (OSM w224684867, que el mapa del juego no trae), los balandros en sus
// estanterías junto al varadero y las embarcaciones mayores varadas en sus cunas, al este del muelle.
// Posiciones de la vista de satélite; número de barcos y medidas, aproximados.
const POOL = [[253.1, 440.5], [253.3, 445.9], [289.2, 444.5], [289, 439.1]];
const RACKS = [[258, 420], [266, 420], [274, 420], [258, 428], [266, 428]];
const CRADLES = [[276, 345, 11], [285, 350, 9], [278, 362, 12], [288, 368, 8.5], [276, 379, 10], [287, 386, 9]];
const HULLS = ['#f4f4f2', '#1f3d6b', '#f4f4f2', '#a8322c', '#f4f4f2', '#2b6c5a', '#e8d9b0'];

function hull(m, f, L, B, D, y, col) {
  // Casco en 5 secciones: popa estampa, cuerpo y proa en punta; obra muerta del color, fondo rojo antiincrustante.
  const sec = [[0, 0.78, 0.6], [0.25, 1, 0.95], [0.6, 1, 1], [0.85, 0.7, 0.85], [1, 0, 0.7]];
  const P = (k, side, low) => {
    const [t, w, d] = sec[k];
    return f.at(t * L, y + (low ? D * (1 - d) : D), side * (B / 2) * w * (low ? 0.35 : 1));
  };
  for (let k = 0; k < sec.length - 1; k++) {
    for (const side of [-1, 1]) {
      quad(m, P(k, side, true), P(k + 1, side, true), P(k + 1, side, false), P(k, side, false), col);
      quad(m, P(k, side, true), P(k + 1, side, true), P(k + 1, -side, true), P(k, -side, true), '#8f2f26');
    }
    quad(m, P(k, -1, false), P(k + 1, -1, false), P(k + 1, 1, false), P(k, 1, false), '#e9e4d8');
  }
  quad(m, P(0, -1, true), P(0, 1, true), P(0, 1, false), P(0, -1, false), col);
}

function club(m, world) {
  // Piscina: lámina de agua con borde blanco.
  const y = Math.max(...POOL.map(([x, z]) => world.heightAt(x, z))) + 0.05;
  cap(m, POOL, y - 0.35, '#3fa7c9');
  const rim = POOL.map(([x, z]) => [x, z]);
  for (let i = 0; i < 4; i++) {
    const a = rim[i], b = rim[(i + 1) % 4];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const f = frame(a, [(b[0] - a[0]) / len, (b[1] - a[1]) / len], [-(b[1] - a[1]) / len, (b[0] - a[0]) / len]);
    box(m, f, -0.6, len + 0.6, y - 0.4, y, -0.6, 0.6, '#f1efe8');
  }
  for (let k = 1; k < 6; k++) {
    // Corcheras de calle.
    const t = k / 6;
    const a = [POOL[0][0] + (POOL[1][0] - POOL[0][0]) * t, POOL[0][1] + (POOL[1][1] - POOL[0][1]) * t];
    const b = [POOL[3][0] + (POOL[2][0] - POOL[3][0]) * t, POOL[3][1] + (POOL[2][1] - POOL[3][1]) * t];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const f = frame(a, [(b[0] - a[0]) / len, (b[1] - a[1]) / len], [0, 1]);
    box(m, f, 0.6, len - 0.6, y - 0.33, y - 0.25, -0.05, 0.05, k % 2 ? '#d33c2f' : '#f2f2f2');
  }
  // Estanterías de balandros: dos alturas, tres barcos por altura.
  RACKS.forEach(([x, z], r) => {
    const g = world.heightAt(x, z);
    const f = frame([x, z], [1, 0], [0, 1]);
    for (const s of [0, 3.5, 7]) for (const t of [0, 4.2]) box(m, f, s - 0.05, s + 0.05, g, g + 2.4, t - 0.05, t + 0.05, STEEL);
    for (const yy of [0.9, 2.2]) for (const t of [0, 4.2]) box(m, f, 0, 7, g + yy - 0.05, g + yy + 0.05, t - 0.05, t + 0.05, STEEL);
    for (const [yy, lift] of [[0.95, 0], [2.25, 1]]) {
      for (let k = 0; k < 3; k++) {
        const hf = frame([x + 1.2 + k * 2.3, z - 0.1], [0, 1], [-1, 0]);
        hull(m, hf, 4.3, 1.4, 0.45, g + yy, HULLS[(r * 6 + lift * 3 + k) % HULLS.length]);
      }
    }
    world.addObstacle(x + 3.5, z + 2.1, 3.6);
  });
  // Barcos mayores en cunas, con el puntal de apoyo.
  CRADLES.forEach(([x, z, L], k) => {
    const g = world.heightAt(x, z);
    const f = frame([x, z], [0, 1], [-1, 0]);
    const B = L * 0.33, lift = 0.9;
    for (const s of [L * 0.25, L * 0.65]) box(m, f, s - 0.15, s + 0.15, g, g + lift + 0.2, -B * 0.25, B * 0.25, '#2f3a44');
    hull(m, f, L, B, L * 0.16, g + lift, HULLS[k % HULLS.length]);
    // Cabina sencilla y palo (los veleros, alternos).
    box(m, f, L * 0.3, L * 0.6, g + lift + L * 0.16, g + lift + L * 0.16 + 0.9, -B * 0.28, B * 0.28, '#ecebe6');
    if (k % 2 === 0) {
      const [px, , pz] = f.at(L * 0.45, 0, 0);
      lathe(m, px, pz, [[0.09, g + lift + L * 0.16], [0.06, g + lift + L * 1.25], [0, g + lift + L * 1.25]], 6, '#d9dcdf');
    }
    const [cx, , cz] = f.at(L / 2, 0, 0);
    world.addObstacle(cx, cz, L / 2);
  });
}

export function buildMuelleAlfonso(world) {
  const m = mesher(1.5);
  const group = new THREE.Group();
  group.name = 'Muelle de Alfonso XII: galería, velas, casetas y juegos';
  let count = 0;
  for (const b of world.data.buildings) {
    if (!GALERIA_IDS.includes(b.id)) continue;
    galeria(m, world, b, world.data.buildings.filter((o) => o !== b && GALERIA_IDS.includes(o.id)));
    count++;
  }
  sails(m, world);
  stalls(m, world);
  playground(m, world);
  pergola(m, world);
  club(m, world);
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Muelle de Alfonso XII';
  mesh.userData.count = count;
  mesh.userData.triangles = m.triangles();
  group.add(mesh);
  return group;
}
