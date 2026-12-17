// Naves grandes del astillero (Navantia) y del Arsenal que el mapa daba como cajas de 10 m de techo plano.
// Vistas desde arriba, esas azoteas de color crema parecían playas. Aquí se levantan como naves de verdad:
// varias crujías paralelas con cubierta de bóveda de cañón o a dos aguas, testeros cerrados, ventanal corrido
// bajo el alero y la altura de una nave de construcción naval. La dirección de las crujías y su número se
// han mirado en la vista de satélite de Google Maps (solo mirada); las alturas son aproximadas.
import * as THREE from '../vendor/three.module.js';
import { mesher, quad, area, cap } from './landmarks-kit.js';

// axis: dirección de las crujías en grados desde +x (0 = este-oeste); si falta, la del lado más largo.
export const NAVES = {
  w167168582: { bays: 4, roof: 'vault', eave: 20, rise: 5, colour: '#e6dfcc' }, // gran nave de bloques, tres bóvedas y una crujía plana
  w167167367: { bays: 6, roof: 'gable', eave: 17, rise: 3.5, axis: 0, colour: '#e9e2cf' },
  w167168650: { bays: 2, roof: 'gable', eave: 19, rise: 3, colour: '#9ea4a8', ribs: true },
  w167167374: { bays: 2, roof: 'gable', eave: 14, rise: 3, colour: '#dcd6c6' },
  w167167376: { bays: 2, roof: 'gable', eave: 14, rise: 3, colour: '#dcd6c6' },
  w167167365: { bays: 2, roof: 'gable', eave: 13, rise: 3, colour: '#d6d0c0' },
  w167167370: { bays: 1, roof: 'gable', eave: 12, rise: 3, colour: '#d6d0c0' },
  w167034063: { bays: 2, roof: 'gable', eave: 12, rise: 3, colour: '#d3cbb8' },
};

const WALL = '#d9d4c8';
const BAND = '#5d6a72';
const PLINTH = '#9a958b';

export function navesBuildings(world) {
  return Object.keys(NAVES).map((id) => world.data.buildings.findIndex((b) => b.id === id)).filter((i) => i >= 0);
}

// Tramo [min, max] de la planta sobre la recta v = vm (coordenadas locales u, v).
function spanAt(local, vm) {
  const hits = [];
  for (let i = 0; i < local.length; i++) {
    const [ua, va] = local[i], [ub, vb] = local[(i + 1) % local.length];
    if ((va <= vm && vb > vm) || (vb <= vm && va > vm)) hits.push(ua + ((vm - va) / (vb - va)) * (ub - ua));
  }
  if (hits.length < 2) return null;
  return [Math.min(...hits), Math.max(...hits)];
}

function nave(m, world, b, spec) {
  const ring = b.p;
  const base = Math.min(...ring.map(([x, z]) => world.heightAt(x, z))) - 0.3;
  // Suelo del patio: el más bajo (la nave del oeste mete sus esquinas traseras en la ladera, que la tapa).
  const floor = base + 0.7;
  const eave = floor + spec.eave;
  // Ejes locales: u a lo largo de las crujías, v a través.
  let angle = spec.axis;
  if (angle === undefined) {
    let best = 0;
    ring.forEach((a, i) => {
      const c = ring[(i + 1) % ring.length];
      const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
      if (len > best) { best = len; angle = (Math.atan2(c[1] - a[1], c[0] - a[0]) * 180) / Math.PI; }
    });
  }
  const r = (angle * Math.PI) / 180;
  const U = [Math.cos(r), Math.sin(r)], V = [-Math.sin(r), Math.cos(r)];
  const toLocal = ([x, z]) => [x * U[0] + z * U[1], x * V[0] + z * V[1]];
  const toWorld = (u, v, y) => [u * U[0] + v * V[0], y, u * U[1] + v * V[1]];
  const local = ring.map(toLocal);
  const vs = local.map((p) => p[1]);
  const [v0, v1] = [Math.min(...vs), Math.max(...vs)];
  // Muros: fachada de chapa clara con zócalo y el ventanal corrido bajo el alero.
  const sign = area(ring) > 0 ? 1 : -1;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], c = ring[(i + 1) % ring.length];
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (len < 0.5) continue;
    const n = [((c[1] - a[1]) / len) * sign * 0.06, (-(c[0] - a[0]) / len) * sign * 0.06];
    quad(m, [a[0], base, a[1]], [c[0], base, c[1]], [c[0], eave, c[1]], [a[0], eave, a[1]], WALL);
    quad(m, [a[0] + n[0], base, a[1] + n[1]], [c[0] + n[0], base, c[1] + n[1]], [c[0] + n[0], floor + 1.2, c[1] + n[1]], [a[0] + n[0], floor + 1.2, a[1] + n[1]], PLINTH);
    quad(m, [a[0] + n[0], eave - 3.2, a[1] + n[1]], [c[0] + n[0], eave - 3.2, c[1] + n[1]], [c[0] + n[0], eave - 1.2, c[1] + n[1]], [a[0] + n[0], eave - 1.2, a[1] + n[1]], BAND);
    // Portones altos cada 30 m.
    for (let s = 12; s + 8 < len; s += 30) {
      const p = (t) => [a[0] + ((c[0] - a[0]) * t) / len + n[0] * 1.5, a[1] + ((c[1] - a[1]) * t) / len + n[1] * 1.5];
      const [p0, p1] = [p(s), p(s + 8)];
      quad(m, [p0[0], floor, p0[1]], [p1[0], floor, p1[1]], [p1[0], floor + Math.min(12, spec.eave - 4), p1[1]], [p0[0], floor + Math.min(12, spec.eave - 4), p0[1]], '#8b9297');
    }
  }
  // Cubierta por crujías, cada una recortada a lo largo de la planta.
  const width = (v1 - v0) / spec.bays;
  const STEPS = spec.roof === 'vault' ? 8 : 2;
  const dark = new THREE.Color(spec.colour).multiplyScalar(0.86).getStyle();
  for (let k = 0; k < spec.bays; k++) {
    const va = v0 + k * width, vb = va + width;
    // La crujía cubre todo lo que la planta abarca en su anchura (mejor que vuele un poco a que quede un hueco).
    const spans = [va + 0.05, (va + vb) / 2, vb - 0.05].map((v) => spanAt(local, v)).filter(Boolean);
    if (!spans.length) continue;
    const ua = Math.min(...spans.map((sp) => sp[0])), ub = Math.max(...spans.map((sp) => sp[1]));
    // Una crujía de la gran nave es plana, con placas solares: la de más al norte, como en la foto.
    const north = V[1] > 0 ? 0 : spec.bays - 1; // la crujía de menor z (al norte)
    const flat = spec.roof === 'vault' && k === north;
    const profile = (t) => {
      if (flat) return 0.4;
      if (spec.roof === 'vault') return Math.sin(t * Math.PI) * spec.rise;
      return (1 - Math.abs(2 * t - 1)) * spec.rise;
    };
    for (let j = 0; j < STEPS; j++) {
      const t0 = j / STEPS, t1 = (j + 1) / STEPS;
      const y0 = eave + profile(t0), y1 = eave + profile(t1);
      const w0 = va + width * t0, w1 = va + width * t1;
      const col = flat ? '#c9c4b5' : (spec.ribs && j % 2) || (!spec.ribs && j === STEPS / 2 - 1) ? dark : spec.colour;
      quad(m, toWorld(ua, w0, y0), toWorld(ub, w0, y0), toWorld(ub, w1, y1), toWorld(ua, w1, y1), col);
      // Testeros: el hueco entre el alero y la bóveda en cada extremo.
      for (const u of [ua, ub]) quad(m, toWorld(u, w0, eave), toWorld(u, w1, eave), toWorld(u, w1, y1), toWorld(u, w0, y0), WALL);
    }
    if (flat) {
      for (let u = ua + 3; u + 4 < ub; u += 6) quad(m, toWorld(u, va + 3, eave + 0.9), toWorld(u + 4, va + 3, eave + 0.9), toWorld(u + 4, vb - 3, eave + 0.6), toWorld(u, vb - 3, eave + 0.6), '#27343f');
    } else if (spec.ribs) {
      // Lucernarios: tiras claras a lo largo de la cumbrera.
      quad(m, toWorld(ua + 4, va + width * 0.45, eave + profile(0.45) + 0.05), toWorld(ub - 4, va + width * 0.45, eave + profile(0.45) + 0.05), toWorld(ub - 4, va + width * 0.55, eave + profile(0.55) + 0.05), toWorld(ua + 4, va + width * 0.55, eave + profile(0.55) + 0.05), '#d8dde0');
    }
    // Canalón entre crujías.
    if (k > 0) quad(m, toWorld(ua, va - 0.4, eave + 0.05), toWorld(ub, va - 0.4, eave + 0.05), toWorld(ub, va + 0.4, eave + 0.05), toWorld(ua, va + 0.4, eave + 0.05), '#7f8589');
  }
  // Tapa por debajo de la cubierta, para que no se vea el interior entre muro y crujía.
  cap(m, ring, eave - 0.05, '#bdb8ac');
}

export function buildNavesNavantia(world) {
  const m = mesher(4);
  let count = 0;
  for (const b of world.data.buildings) {
    const spec = NAVES[b.id];
    if (!spec) continue;
    nave(m, world, b, spec);
    count++;
  }
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Naves de Navantia y del Arsenal';
  mesh.userData.count = count;
  const group = new THREE.Group();
  group.name = 'Naves de Navantia y del Arsenal';
  group.add(mesh);
  return group;
}
