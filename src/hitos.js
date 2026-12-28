// Tres hitos con forma propia en lugar de la caja genérica:
// - La Linterna del Parque Torres (cerro de la Concepción): torre troncocónica de mampostería de 10 m,
//   4,32 m de diámetro abajo y 2,98 m arriba (ficha de Turismo Región de Murcia). La linterna que le dio
//   nombre ya no está: hoy acaba en plano. Los huecos son aproximados.
// - Ermita del Monte Calvario: cuerpo central encalado con hastial, puerta de arco de madera y ventanuco,
//   y dos alas bajas de cubierta plana, con escalinata delante (vista en Google Maps, solo mirada).
// - Palacio de Deportes, la «gota de mercurio»: una única concha de chapa gris clara que se curva hasta el
//   suelo, con una banda acristalada en la base (vista aérea, solo mirada). Altura aproximada.
import * as THREE from '../vendor/three.module.js';
import { facing, signboard } from './centros-comerciales.js';
import { box, cap, centroid, edgesOf, frame, lathe, mesher, noise, quad, ringDistance } from './landmarks-kit.js';

export const HITO_IDS = { linterna: 'w1456933165', ermita: 'w1185690626', palacio: 'w233853239', sanAntonio: 'w273075656' };
export const LINTERNA = [323, 27];

// Construcciones pegadas a la ermita en OpenStreetMap (ids correlativos): las dos primeras son sus alas, que
// ya dibuja ermita(); las otras dos, dependencias bajas encaladas, no bloques de pisos.
const ERMITA_ALAS = ['w1185690627', 'w1185690628'];
const ERMITA_ANEJOS = ['w1185690630', 'w1185690631'];

export function hitosBuildings(world) {
  const ids = new Set([...Object.values(HITO_IDS), ...ERMITA_ALAS, ...ERMITA_ANEJOS]);
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (ids.has(b.id)) out.add(i); });
  return out;
}
const byId = (world, id) => world.data.buildings.find((b) => b.id === id);
const lowest = (world, ring) => Math.min(...ring.map(([x, z]) => world.heightAt(x, z)));

function linterna(m, world) {
  const [cx, cz] = LINTERNA;
  const g = world.heightAt(cx, cz) - 0.4;
  // Hoy es solo el fuste: tronco de cono de mampostería de cantos redondeados, sin linterna arriba
  // (fotos de Wikimedia Commons, solo miradas). Hiladas irregulares en tonos ocres y grises.
  // Mosaico de cantos: hiladas de piedras de tono y relieve variables, a tresbolillo.
  const rows = 30, SEG = 28;
  const r = (y) => 2.16 - ((2.16 - 1.49) * (y - g)) / 10.4;
  const TONES = ['#b8a684', '#a99878', '#c2b08e', '#9e917a', '#b5a58a', '#c8b796', '#8f8472'];
  for (let i = 0; i < rows; i++) {
    const y0 = g + (10.4 * i) / rows, y1 = g + (10.4 * (i + 1)) / rows;
    const shift = (i % 2) * 0.5;
    for (let k = 0; k < SEG; k++) {
      const a0 = ((k + shift) / SEG) * Math.PI * 2, a1 = ((k + 1 + shift) / SEG) * Math.PI * 2;
      const bulge = 0.012 + noise(i * 31 + k, 2) * 0.018;
      const P = (a, y, dr = 0) => [cx + Math.sin(a) * (r(y) + dr), y, cz + Math.cos(a) * (r(y) + dr)];
      const am = (a0 + a1) / 2, ym = (y0 + y1) / 2;
      const tone = TONES[Math.floor(noise(i * 17 + k * 3, 9) * TONES.length)];
      // Cada canto, abombado: cuatro triángulos hacia su centro saliente.
      const c = P(am, ym, bulge);
      const A = P(a0, y0), B = P(a1, y0), C = P(a1, y1), D = P(a0, y1);
      m.tri(A, B, c, tone); m.tri(B, C, c, tone); m.tri(C, D, c, tone); m.tri(D, A, c, tone);
    }
  }
  // Coronación: borde irregular de piedras sueltas y la azotea plana, con un pretil bajo.
  const top = g + 10.4;
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2;
    const h = 0.15 + noise(k, 5) * 0.35;
    const f = frame([cx + Math.sin(a) * 1.3, cz + Math.cos(a) * 1.3], [Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]);
    box(m, f, -0.28, 0.28, top - 0.05, top + h, -0.05, 0.22, k % 2 ? '#a99878' : '#bdae8c');
  }
  lathe(m, cx, cz, [[1.3, top + 0.02], [0, top + 0.02]], 20, '#8d8170');
  // Puerta adintelada al pie (cerrada, oscura) y dos saeteras.
  const door = frame([cx, cz + 2.12], [1, 0], [0, 1]);
  box(m, door, -0.45, 0.45, g + 0.4, g + 2.2, 0, 0.08, '#2c2723');
  box(m, door, -0.6, 0.6, g + 2.2, g + 2.45, -0.02, 0.1, '#c9b898');
  for (const [a, y] of [[2.2, 5], [4.1, 7.6]]) {
    const rr = r(g + y);
    const f = frame([cx + Math.sin(a) * rr, cz + Math.cos(a) * rr], [Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]);
    box(m, f, -0.1, 0.1, g + y, g + y + 0.9, -0.02, 0.06, '#2a2622');
  }
  world.addObstacle(cx, cz, 2.3);
}

function ermita(m, world) {
  const b = byId(world, HITO_IDS.ermita);
  if (!b) return;
  // Eje: del centro hacia la carretera del Calvario, que sube por el suroeste.
  const c = centroid(b.p);
  const toRoad = [2804.5 - c[0], 1743.1 - c[1]];
  const n = Math.hypot(...toRoad);
  const out = [toRoad[0] / n, toRoad[1] / n];
  const along = [out[1], -out[0]];
  const f = frame(c, along, out);
  const g = lowest(world, b.p) + 0.1;
  const WHITE = '#f3f1ea', ROOF = '#b5643f';
  // Zócalo y escalinata.
  box(m, f, -10, 10, g - 1.5, g + 0.45, -6, 8.5, '#c9c3b5');
  for (let k = 0; k < 3; k++) box(m, f, -4 + k * 0.4, 4 - k * 0.4, g + 0.45 - k * 0.15 - 0.15, g + 0.45 - k * 0.15, 8.5 + (2 - k) * 0.45, 8.95 + (2 - k) * 0.45, '#d8d3c6');
  // Nave central más alta, con tejado a dos aguas y hastial a la fachada.
  box(m, f, -3.4, 3.4, g + 0.45, g + 6.2, -6, 6, WHITE);
  const ridge = g + 8.4;
  for (const side of [-1, 1]) quad(m, f.at(side * 3.7, g + 6.1, -6.3), f.at(side * 3.7, g + 6.1, 6.3), f.at(0, ridge, 6.3), f.at(0, ridge, -6.3), ROOF);
  // Hastial: triángulo encalado con remate y pináculos.
  quad(m, f.at(-3.4, g + 6.2, 6.05), f.at(3.4, g + 6.2, 6.05), f.at(0, ridge + 0.2, 6.05), f.at(0, ridge + 0.2, 6.05), WHITE);
  box(m, f, -0.35, 0.35, ridge + 0.1, ridge + 0.9, 5.9, 6.3, WHITE);
  for (const s of [-3.3, 3.3]) box(m, f, s - 0.25, s + 0.25, g + 6.2, g + 6.9, 5.9, 6.3, WHITE);
  // Ventanuco bajo el remate, puerta de arco de madera y su recercado.
  box(m, f, -0.45, 0.45, g + 6.4, g + 7.2, 6.05, 6.1, '#2e2a26');
  box(m, f, -1.25, 1.25, g + 0.45, g + 3.6, 6.0, 6.08, '#e2ddd2');
  box(m, f, -1.0, 1.0, g + 0.45, g + 3.3, 6.05, 6.12, '#6a3f24');
  // Alas bajas a los lados, de cubierta plana, con su puerta y su ventana.
  for (const side of [-1, 1]) {
    box(m, f, side > 0 ? 3.4 : -9.5, side > 0 ? 9.5 : -3.4, g + 0.45, g + 4.1, -5, 5, WHITE);
    box(m, f, side > 0 ? 3.3 : -9.6, side > 0 ? 9.6 : -3.3, g + 4.1, g + 4.35, -5.1, 5.1, '#e6e2d8');
    const s = side * 6.4;
    if (side < 0) box(m, f, s - 0.6, s + 0.6, g + 0.45, g + 2.6, 5.0, 5.07, '#5b3a24');
    else box(m, f, s - 0.5, s + 0.5, g + 1.5, g + 2.5, 5.0, 5.07, '#5b3a24');
  }
  // Cruz de hierro sobre el remate.
  box(m, f, -0.06, 0.06, ridge + 0.9, ridge + 2.0, 6.05, 6.15, '#2b2b2b');
  box(m, f, -0.35, 0.35, ridge + 1.5, ridge + 1.62, 6.05, 6.15, '#2b2b2b');
  for (const id of ERMITA_ANEJOS) {
    const a = byId(world, id);
    if (!a) continue;
    const base = lowest(world, a.p);
    for (const e of edgesOf(a.p)) {
      quad(m, [e.a[0], base - 1, e.a[1]], [e.b[0], base - 1, e.b[1]], [e.b[0], base + 3.4, e.b[1]], [e.a[0], base + 3.4, e.a[1]], WHITE);
    }
    cap(m, a.p, base + 3.4, '#e4e0d6');
    const [x, z] = centroid(a.p);
    world.addObstacle(x, z, 2.5);
  }
  for (const [s, t] of [[-9, -5], [9, -5], [-9, 5], [9, 5], [0, 0]]) {
    const [x, , z] = f.at(s, 0, t);
    world.addObstacle(x, z, 3.2);
  }
}

// Concha de la gota: anillos desde el borde hacia un centro, con la altura creciendo deprisa en el borde
// y aplanándose dentro. Gajos alternos de tono, como las juntas de la chapa.
function palacio(m, world) {
  const b = byId(world, HITO_IDS.palacio);
  if (!b) return;
  const ring = [];
  for (const e of edgesOf(b.p)) {
    const n = Math.max(1, Math.round(e.len / 4));
    for (let k = 0; k < n; k++) ring.push([e.a[0] + (e.b[0] - e.a[0]) * (k / n), e.a[1] + (e.b[1] - e.a[1]) * (k / n)]);
  }
  const c = centroid(b.p);
  const g = lowest(world, b.p) + 0.05;
  const GLASS = 4.2, H = 22, R = 34;
  const levels = [0, 0.04, 0.09, 0.15, 0.22, 0.3, 0.4, 0.52, 0.66, 0.82, 1];
  const point = (p, k) => {
    const d = Math.hypot(c[0] - p[0], c[1] - p[1]) * k;
    const u = Math.min(1, d / R);
    return [p[0] + (c[0] - p[0]) * k, g + GLASS + H * Math.sqrt(1 - (1 - u) * (1 - u)), p[1] + (c[1] - p[1]) * k];
  };
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    const tone = i % 2 ? '#c4c6c4' : '#b6b9b8';
    for (let j = 0; j < levels.length - 1; j++) {
      quad(m, point(p, levels[j]), point(q, levels[j]), point(q, levels[j + 1]), point(p, levels[j + 1]), tone);
    }
    // Banda acristalada y su montante.
    quad(m, [p[0], g, p[1]], [q[0], g, q[1]], [q[0], g + GLASS, q[1]], [p[0], g + GLASS, p[1]], '#3c4a55');
    if (i % 2 === 0) quad(m, [p[0], g, p[1]], [p[0] + 0.01, g, p[1] + 0.01], [p[0] + 0.01, g + GLASS, p[1] + 0.01], [p[0], g + GLASS, p[1]], '#20272c');
  }
  // Tres lucernarios redondos cerca del entrante del norte.
  for (const [x, z] of [[-1985, -1395], [-1972, -1388], [-1958, -1382]]) {
    const u = Math.min(1, ringDistance(x, z, b.p) / R);
    const y = g + GLASS + H * Math.sqrt(1 - (1 - u) * (1 - u));
    lathe(m, x, z, [[2.6, y - 1], [2.6, y + 0.5], [0, y + 0.5]], 12, '#2a3036');
  }
  cap(m, b.p, g + 0.05, '#8d8a84');
}

// Cartagena SAT (reparación de móviles), plaza de la Universidad 3: bajo chapado en paneles rojos con
// pilastras grises, escaparate y puerta de cristal y rótulo blanco encima (Google Maps, solo mirada). En la
// esquina del frente que da a la plaza de la manzana w256169835.
export const SAT = { a: [305, -648.7], b: [305.7, -638.5], from: 4.6, to: 10 };
function cartagenaSat(m, group, world) {
  const { a, b, from, to } = SAT;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const out = [along[1], -along[0]];
  const f = frame(a, along, out);
  const g = world.heightAt(...a);
  box(m, f, 0.2, len - 0.1, g - 0.3, g + 4.3, 0, 0.1, '#b3282c');
  for (const s of [from - 0.45, to - 0.45]) box(m, f, s, s + 0.45, g - 0.3, g + 4.3, 0, 0.2, '#9a958c');
  box(m, f, from + 0.2, to - 0.7, g + 0.05, g + 2.9, 0.1, 0.15, '#33454f');
  box(m, f, from + 1.9, from + 2.0, g + 0.05, g + 2.9, 0.15, 0.18, '#9aa1a6');
  box(m, f, from + 0.1, to - 0.6, g + 3.0, g + 3.85, 0.1, 0.22, '#f4f4f2');
  const mid = (from + to - 0.5) / 2;
  signboard(group, { text: 'CARTAGENA SAT', at: f.at(mid, g + 3.43, 0.24), angle: facing(out), width: to - from - 1.1, height: 0.62, fg: '#c0262b' });
}

// Parroquia de San Antonio Abad (s. XVIII, barrio de San Antón): fachada de revoco salmón a la plaza de la
// Iglesia, portada de arco, campanario claro a un lado de la fachada y cúpula ochavada de teja sobre el
// crucero (Google Maps, solo mirada). Alturas aproximadas.
function sanAntonio(m, world) {
  const b = byId(world, HITO_IDS.sanAntonio);
  if (!b) return;
  const SALMON = '#e2a184', CREAM = '#efe3c6', TILE = '#b9673f';
  const g = Math.min(...b.p.map(([x, z]) => world.heightAt(x, z))) - 0.3;
  const eaves = Math.max(...b.p.map(([x, z]) => world.heightAt(x, z))) + 11;
  for (const e of edgesOf(b.p)) {
    quad(m, [e.a[0], g - 1, e.a[1]], [e.b[0], g - 1, e.b[1]], [e.b[0], eaves, e.b[1]], [e.a[0], eaves, e.a[1]], SALMON);
    box(m, e.f, 0, e.len, g - 1, g + 0.9, 0, 0.12, '#c98a6e');
    box(m, e.f, 0, e.len, eaves - 0.5, eaves, 0, 0.4, CREAM);
  }
  cap(m, b.p, eaves, '#a65b38');
  // Fachada: el lado que da a la plaza (al norte), con portada, óculo y frontón.
  const A = [-1117.4, -1876], B = [-1092.8, -1882.9];
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const along = [(B[0] - A[0]) / len, (B[1] - A[1]) / len];
  const f = frame(A, along, [-along[1], along[0]]);
  const mid = len / 2 - 3;
  const [fx, , fz] = f.at(mid, 0, 2);
  const door = Math.max(g, world.heightAt(fx, fz) - 0.1);
  box(m, f, mid - 3, mid + 3, g, door + 7.5, 0, 0.35, CREAM);
  box(m, f, mid - 1.6, mid + 1.6, g, door + 4.6, 0.35, 0.4, '#5a3a26');
  box(m, f, mid - 0.8, mid + 0.8, door + 7.9, door + 9.3, 0.02, 0.06, '#3a3633');
  quad(m, f.at(mid - 9, eaves, 0.05), f.at(mid + 9, eaves, 0.05), f.at(mid, eaves + 3.2, 0.05), f.at(mid, eaves + 3.2, 0.05), SALMON);
  box(m, f, mid - 0.15, mid + 0.15, eaves + 3.1, eaves + 4.4, 0, 0.2, '#3a3633');
  box(m, f, mid - 0.6, mid + 0.6, eaves + 3.9, eaves + 4.1, 0, 0.2, '#3a3633');
  // Campanario al extremo este de la fachada: caña, cuerpo de campanas con arcos, cupulín.
  const ts0 = len - 6.2, ts1 = len - 0.2;
  box(m, f, ts0, ts1, g, eaves + 6, -6, 0, CREAM);
  box(m, f, ts0 - 0.2, ts1 + 0.2, eaves + 6, eaves + 6.5, -6.2, 0.2, '#e4d6b4');
  box(m, f, ts0 + 0.3, ts1 - 0.3, eaves + 6.5, eaves + 11, -5.7, -0.3, CREAM);
  for (const [s0, s1, t0, t1] of [[ts0 + 1.9, ts1 - 1.9, -0.32, -0.28], [ts0 + 1.9, ts1 - 1.9, -5.72, -5.68]]) box(m, f, s0, s1, eaves + 7.3, eaves + 10, t0, t1, '#2b2724');
  const [tx, , tz] = f.at((ts0 + ts1) / 2, 0, -3);
  lathe(m, tx, tz, [[3.1, eaves + 11], [3.1, eaves + 11.4], [2.2, eaves + 12.6], [0.9, eaves + 13.6], [0.3, eaves + 14.2], [0, eaves + 14.4]], 8, TILE);
  // Cúpula ochavada sobre el crucero.
  const c = centroid(b.p);
  lathe(m, c[0], c[1], [[5.2, eaves], [5.2, eaves + 3.5], [4.6, eaves + 5.2], [3, eaves + 7], [1, eaves + 8], [0.6, eaves + 9], [0, eaves + 9.2]], 8, TILE);
  // Los círculos de seis metros con centro en cada esquina salían de la
  // iglesia hasta las calles Olivo y de la Plaza. Seguir la huella real.
  for(const {f,len} of edgesOf(b.p)){
    for(let s=.38;s<len;s+=.7){
      const [x,,z]=f.at(s,0,-.55);
      world.addObstacle(x,z,.49);
    }
  }
}

export function buildHitos(world) {
  const group = new THREE.Group();
  group.name = 'Linterna, ermita del Calvario y Palacio de Deportes';
  const m = mesher(1);
  linterna(m, world);
  ermita(m, world);
  palacio(m, world);
  cartagenaSat(m, group, world);
  sanAntonio(m, world);
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'hitos';
  group.add(mesh);
  return group;
}
