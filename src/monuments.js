// Teatro Romano, fuentes y monumentos.
import * as THREE from '../vendor/three.module.js';
import { THEATRE, theatrePoint, theatreLevels, blockTheatre } from './theatre.js';
import { buildPeral } from './peral.js';
import { monumentTurn } from './map-edits.js';
import { buildStationMonuments } from './station-monuments.js';
import { mesher, quad, lathe, textures } from './landmarks-kit.js';

function builder() {
  const position = [];
  const color = [];
  const c = new THREE.Color();
  return {
    // Cuadrilátero con las esquinas en orden alrededor del perímetro.
    quad(a, b, d, e, tone) {
      c.set(tone);
      for (const p of [a, b, d, a, d, e]) {
        position.push(...p);
        color.push(c.r, c.g, c.b);
      }
    },
    mesh() {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
      geometry.computeVertexNormals();
      return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    },
  };
}

const at = (radius, angle, y) => {
  const [x, z] = theatrePoint(radius, angle);
  return [x, y, z];
};

// Teatro Romano (s. I a. C.): graderío de arenisca escalón a escalón (tres asientos por anillo), con
// escaleras radiales (scalaria) y el pasillo (praecinctio) que separa la ima cavea de la media; orquesta
// enlosada de mármol con la proedria al borde; frente del pulpitum con nichos alternos rectos y curvos, y
// el frente escénico de dos órdenes de columnas de brecha rojiza con basas y capiteles de mármol blanco,
// la exedra curva de la puerta central y los dos nichos rectos de las laterales.
const CAVEA = ['#cbb58f', '#c4ad86', '#d0bb96'];
const SEAT_EDGE = '#b39b74';
const AISLE = '#a9916c';
const MARBLE_W = '#ece6da';
const MARBLE_G = '#d9d3c6';
const BRECCIA = '#b5705f';
const OPUS = '#a99272';

function theatre(world) {
  const { floor, rings } = theatreLevels(world);
  const maps = textures();
  const m = mesher(1.8);
  const SEG = 72;
  const half = Math.PI / 2;
  const angle = (k) => THEATRE.facing - half + (k / SEG) * Math.PI;
  const PRAECINCTIO = 6; // el anillo 6 es el pasillo entre la ima y la media cavea
  // Escaleras radiales: 7 en la ima cavea y 8 (desfasadas) en la media.
  const aislesLow = new Set([0, 12, 24, 36, 48, 60, 71].map((k) => Math.min(k, SEG - 1)));
  const aislesHigh = new Set([0, 6, 18, 30, 42, 54, 66, 71]);
  let below = floor;
  for (const [i, ring] of rings.entries()) {
    const aisles = i < PRAECINCTIO ? aislesLow : aislesHigh;
    const walkway = i === PRAECINCTIO;
    const steps = walkway ? 1 : 3;
    const depth = (ring.r1 - ring.r0) / steps;
    for (let k = 0; k < SEG; k++) {
      const a = angle(k);
      const b = angle(k + 1);
      const aisle = !walkway && aisles.has(k);
      for (let j = 0; j < steps; j++) {
        const r0 = ring.r0 + j * depth;
        const r1 = r0 + depth;
        const y0 = j === 0 ? below : below + ((ring.y - below) * j) / steps;
        const y1 = below + ((ring.y - below) * (j + 1)) / steps;
        if (aisle) {
          // Escalera: dos peldaños por asiento.
          for (let h = 0; h < 2; h++) {
            const ra = r0 + (depth * h) / 2;
            const rb = ra + depth / 2;
            const ya = y0 + ((y1 - y0) * h) / 2;
            const yb = y0 + ((y1 - y0) * (h + 1)) / 2;
            quad(m, at(ra, a, ya), at(ra, b, ya), at(ra, b, yb), at(ra, a, yb), SEAT_EDGE);
            quad(m, at(ra, a, yb), at(ra, b, yb), at(rb, b, yb), at(rb, a, yb), AISLE);
          }
          continue;
        }
        const tone = walkway ? '#bfa983' : CAVEA[(i + j + (k >> 2)) % CAVEA.length];
        // Frente del asiento, con el borde redondeado (dos caras) y el asiento.
        quad(m, at(r0, a, y0), at(r0, b, y0), at(r0, b, y1 - 0.08), at(r0, a, y1 - 0.08), SEAT_EDGE);
        quad(m, at(r0, a, y1 - 0.08), at(r0, b, y1 - 0.08), at(r0 + 0.08, b, y1), at(r0 + 0.08, a, y1), tone);
        quad(m, at(r0 + 0.08, a, y1), at(r0 + 0.08, b, y1), at(r1, b, y1), at(r1, a, y1), tone);
      }
      // Muro que baja hasta el suelo por delante del anillo, para que no quede hueco con el relieve.
      quad(m, at(ring.r0, a, floor - 2), at(ring.r0, b, floor - 2), at(ring.r0, b, below), at(ring.r0, a, below), OPUS);
    }
    // Balteus: el pretil que separa el pasillo de la media cavea.
    if (walkway) {
      for (let k = 0; k < SEG; k++) {
        const a = angle(k), b = angle(k + 1);
        if (aislesHigh.has(k)) continue;
        const r = ring.r1 - 0.05;
        quad(m, at(r - 0.35, a, ring.y), at(r - 0.35, b, ring.y), at(r - 0.35, b, ring.y + 0.9), at(r - 0.35, a, ring.y + 0.9), MARBLE_G);
        quad(m, at(r - 0.35, a, ring.y + 0.9), at(r - 0.35, b, ring.y + 0.9), at(r, b, ring.y + 0.9), at(r, a, ring.y + 0.9), MARBLE_W);
      }
    }
    below = ring.y;
  }
  // Muro exterior de la media cavea, de opus caementicium.
  const rim = rings.at(-1);
  for (let k = 0; k < SEG; k++) {
    const a = angle(k), b = angle(k + 1);
    quad(m, at(rim.r1, a, floor - 2), at(rim.r1, b, floor - 2), at(rim.r1, b, rim.y + 0.9), at(rim.r1, a, rim.y + 0.9), OPUS);
    quad(m, at(rim.r1, a, rim.y + 0.9), at(rim.r1, b, rim.y + 0.9), at(rim.r1 + 0.6, b, rim.y + 0.9), at(rim.r1 + 0.6, a, rim.y + 0.9), '#bba584');
  }
  // Muros laterales (los analemmata) que cierran el graderío junto a los accesos.
  for (const side of [angle(0), angle(SEG)]) {
    for (const ring of rings) quad(m, at(ring.r0, side, floor - 2), at(ring.r1, side, floor - 2), at(ring.r1, side, ring.y + 0.4), at(ring.r0, side, ring.y + 0.4), OPUS);
  }
  // Orquesta: losas de mármol en anillos, con la proedria (dos gradas bajas y anchas) en el borde.
  const OSEG = 36;
  const oAngle = (k) => THEATRE.facing - half + (k / OSEG) * Math.PI;
  for (let k = 0; k < OSEG; k++) {
    const a = oAngle(k), b = oAngle(k + 1);
    for (let r = 0; r < 10.4; r += 1.3) {
      const tone = ((r / 1.3) + k) % 2 ? MARBLE_W : MARBLE_G;
      quad(m, at(r, a, floor), at(r, b, floor), at(r + 1.3, b, floor), at(r + 1.3, a, floor), tone);
    }
    for (const [r0, r1, y] of [[10.4, 11.7, 0.25], [11.7, 13, 0.5]]) {
      quad(m, at(r0, a, floor + y - 0.25), at(r0, b, floor + y - 0.25), at(r0, b, floor + y), at(r0, a, floor + y), MARBLE_G);
      quad(m, at(r0, a, floor + y), at(r0, b, floor + y), at(r1, b, floor + y), at(r1, a, floor + y), MARBLE_W);
    }
    quad(m, at(13, a, floor + 0.5), at(13, b, floor + 0.5), at(13, b, rings[0].y - (rings[0].y - floor) * 2 / 3), at(13, a, rings[0].y - (rings[0].y - floor) * 2 / 3), OPUS);
  }

  // Escena, en un sistema local: s a lo largo del frente, d hacia el fondo de la escena (contrario al graderío).
  const ux = Math.sin(THEATRE.facing), uz = Math.cos(THEATRE.facing);
  const lx = Math.cos(THEATRE.facing), lz = -Math.sin(THEATRE.facing);
  const P = (s, y, d) => [THEATRE.x + lx * s - ux * d, y, THEATRE.z + lz * s - uz * d];
  // Caja alineada con el frente: s0..s1, y0..y1, d0..d1 (cinco caras; la de abajo no se ve).
  const block = (s0, s1, y0, y1, d0, d1, col, top = col) => {
    quad(m, P(s0, y0, d0), P(s1, y0, d0), P(s1, y1, d0), P(s0, y1, d0), col);
    quad(m, P(s1, y0, d1), P(s0, y0, d1), P(s0, y1, d1), P(s1, y1, d1), col);
    quad(m, P(s0, y0, d1), P(s0, y0, d0), P(s0, y1, d0), P(s0, y1, d1), col);
    quad(m, P(s1, y0, d0), P(s1, y0, d1), P(s1, y1, d1), P(s1, y1, d0), col);
    quad(m, P(s0, y1, d0), P(s1, y1, d0), P(s1, y1, d1), P(s0, y1, d1), top);
  };
  const STAGE = floor + 1.15;
  const W = 23;
  // Pulpitum: tablado de la escena, de d 0,6 a 8, y su frente con nichos alternos.
  block(-W, W, floor - 1, STAGE, 0.6, 8.2, '#b9a27e', '#9c7f5c');
  for (let s = -W + 2.2, n = 0; s < W - 1.5; s += 3.6, n++) {
    if (n % 2) {
      // Nicho curvo.
      const r = 0.8;
      for (let q = 0; q < 6; q++) {
        const a0 = (q / 6) * Math.PI, a1 = ((q + 1) / 6) * Math.PI;
        const p0 = [s - Math.cos(a0) * r, 0.6 + Math.sin(a0) * r * 0.8], p1 = [s - Math.cos(a1) * r, 0.6 + Math.sin(a1) * r * 0.8];
        quad(m, P(p0[0], floor + 0.15, p0[1]), P(p1[0], floor + 0.15, p1[1]), P(p1[0], STAGE - 0.25, p1[1]), P(p0[0], STAGE - 0.25, p0[1]), '#8f7a5e');
      }
    } else {
      block(s - 0.75, s + 0.75, floor + 0.15, STAGE - 0.25, 0.55, 0.62, '#8f7a5e');
    }
    // Pilastras de mármol entre los nichos.
    block(s + 1.55, s + 2.05, floor, STAGE, 0.45, 0.6, MARBLE_W);
  }
  block(-W, W, STAGE - 0.25, STAGE, 0.35, 0.6, MARBLE_W);

  // Frente escénico: muro del fondo con la exedra central y los nichos de las puertas laterales.
  const TOP1 = STAGE + 1.4 + 7.6; // podio y primer orden
  const TOP2 = TOP1 + 1 + 5.8;    // segundo orden
  const BACK = 12.5;
  const EX = 4.6; // radio de la exedra central
  const doors = [[-11, 2.4, 4.6], [11, 2.4, 4.6]];
  // Muro del fondo a tramos, sin tapar la exedra.
  for (const [s0, s1] of [[-W, -EX], [EX, W]]) {
    block(s0, s1, STAGE, TOP2 + 1.2, BACK, BACK + 1.6, '#c6b38f');
  }
  for (const [s, w, h] of doors) block(s - w / 2, s + w / 2, STAGE, STAGE + h, BACK - 0.02, BACK + 0.4, '#2c2620');
  // Exedra: medio cilindro de muro con la puerta regia en el centro.
  const EXS = 12;
  for (let q = 0; q < EXS; q++) {
    const a0 = (q / EXS) * Math.PI, a1 = ((q + 1) / EXS) * Math.PI;
    const p0 = [-Math.cos(a0) * EX, BACK + Math.sin(a0) * EX * 0.7], p1 = [-Math.cos(a1) * EX, BACK + Math.sin(a1) * EX * 0.7];
    const door = q === EXS / 2 - 1 || q === EXS / 2;
    quad(m, P(p0[0], door ? STAGE + 5.4 : STAGE, p0[1]), P(p1[0], door ? STAGE + 5.4 : STAGE, p1[1]), P(p1[0], TOP2 + 1.2, p1[1]), P(p0[0], TOP2 + 1.2, p0[1]), '#c6b38f');
    if (door) quad(m, P(p0[0], STAGE, p0[1] + 0.3), P(p1[0], STAGE, p1[1] + 0.3), P(p1[0], STAGE + 5.4, p1[1] + 0.3), P(p0[0], STAGE + 5.4, p0[1] + 0.3), '#2c2620');
  }
  // Podios corridos de cada orden y entablamentos (arquitrave, friso y cornisa volada).
  const ORDER = [
    { y: STAGE, podium: 1.4, shaft: 6.4, d: 10.2, r: 0.38 },
    { y: TOP1, podium: 1.0, shaft: 4.9, d: 10.7, r: 0.3 },
  ];
  const columnsAt = [-21.5, -18.5, -15.5, -13, -9, -6.8, 6.8, 9, 13, 15.5, 18.5, 21.5];
  for (const [o, order] of ORDER.entries()) {
    const base = order.y + order.podium;
    const head = base + order.shaft + 0.9;
    block(-W, W, order.y, base, order.d - 1.1, BACK, MARBLE_G, MARBLE_W);
    block(-W - 0.3, W + 0.3, base - 0.12, base, order.d - 1.25, BACK, MARBLE_W);
    block(-W, W, head, head + 0.55, order.d - 0.6, BACK, MARBLE_W);
    block(-W, W, head + 0.55, head + 1.05, order.d - 0.5, BACK, '#e2d9c8');
    block(-W - 0.4, W + 0.4, head + 1.05, head + 1.3, order.d - 0.95, BACK, MARBLE_W);
    const list = o === 0 ? [...columnsAt, ...[-1, 1].flatMap((side) => [side * (EX + 0.2)])] : columnsAt.filter((s) => Math.abs(s) < 19).concat([-(EX + 0.2), EX + 0.2]);
    for (const s of list) {
      const [x, , z] = P(s, 0, order.d);
      const r = order.r;
      // Basa ática, fuste de brecha y capitel corintio (cesta que se abre y ábaco).
      lathe(m, x, z, [[r * 1.45, base], [r * 1.45, base + 0.18], [r * 1.25, base + 0.25], [r * 1.3, base + 0.33], [r * 1.05, base + 0.4]], 12, MARBLE_W);
      lathe(m, x, z, [[r * 1.05, base + 0.4], [r, base + 0.6], [r * 0.86, base + 0.4 + order.shaft], [r * 0.95, base + 0.5 + order.shaft]], 12, BRECCIA);
      lathe(m, x, z, [[r * 0.95, base + 0.5 + order.shaft], [r * 1.15, base + 0.75 + order.shaft], [r * 1.45, head - 0.12], [r * 1.6, head - 0.12], [r * 1.6, head], [0, head]], 12, MARBLE_W);
    }
  }
  // La exedra lleva su propio entablamento curvo sobre el primer orden.
  for (let q = 0; q < EXS; q++) {
    const a0 = (q / EXS) * Math.PI, a1 = ((q + 1) / EXS) * Math.PI;
    const y = STAGE + 1.4 + 6.4 + 0.9;
    const p = (a, rr) => [-Math.cos(a) * rr, BACK + Math.sin(a) * rr * 0.7];
    const [s0, d0] = p(a0, EX - 0.6), [s1, d1] = p(a1, EX - 0.6), [t0, e0] = p(a0, EX), [t1, e1] = p(a1, EX);
    quad(m, P(s0, y, d0), P(s1, y, d1), P(s1, y + 1.3, d1), P(s0, y + 1.3, d0), MARBLE_W);
    quad(m, P(s0, y + 1.3, d0), P(s1, y + 1.3, d1), P(t1, y + 1.3, e1), P(t0, y + 1.3, e0), MARBLE_W);
  }

  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, map: maps.ashlar ?? null, side: THREE.DoubleSide }));
  mesh.name = 'Teatro Romano';
  const group = new THREE.Group();
  group.name = 'Teatro Romano';
  group.userData.triangles = m.triangles();
  group.add(mesh);
  return group;
}

function fountains(world) {
  const out = builder();
  const water = builder();
  for (const { p } of world.data.extras?.fountains ?? []) {
    const cx = p.reduce((s, v) => s + v[0], 0) / p.length;
    const cz = p.reduce((s, v) => s + v[1], 0) / p.length;
    // Los puntos sueltos se dibujan como una pileta redonda pequeña.
    const ring = p.length > 3 ? p : Array.from({ length: 10 }, (_, i) => [cx + Math.cos(i * 0.628) * 1.4, cz + Math.sin(i * 0.628) * 1.4]);
    const y = world.heightAt(cx, cz);
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i];
      const [bx, bz] = ring[(i + 1) % ring.length];
      out.quad([ax, y - 0.4, az], [bx, y - 0.4, bz], [bx, y + 0.7, bz], [ax, y + 0.7, az], '#d8d2c4');
      water.quad([cx, y + 0.55, cz], [ax, y + 0.55, az], [bx, y + 0.55, bz], [cx, y + 0.55, cz], '#4fa3c7');
    }
    const radius = Math.max(...ring.map(([x, z]) => Math.hypot(x - cx, z - cz)));
    if (radius < 12) world.addObstacle(cx, cz, radius);
  }
  const group = new THREE.Group();
  group.add(out.mesh(), water.mesh());
  return group;
}

const material = (color, extra) => new THREE.MeshLambertMaterial({ color, ...extra });

function put(group, geometry, mat, x, y, z) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

// Figura de pie, muy simplificada.
function statue(group, mat, x, y, z, height) {
  put(group, new THREE.CapsuleGeometry(height * 0.14, height * 0.5, 3, 8), mat, x, y + height * 0.42, z);
  put(group, new THREE.SphereGeometry(height * 0.1, 8, 6), mat, x, y + height * 0.9, z);
}

// Monumento a los Héroes de Cavite, según la foto: gradas, grupo de marinos en bronce,
// pedestal con escudo y obelisco rematado en punta. Medidas aproximadas.
function cavite(world) {
  const group = new THREE.Group();
  const x = -71.2;
  const z = 198.6;
  group.position.set(x, world.heightAt(x, z), z);
  const stone = material('#e8e1cf');
  const bronze = material('#2f4a3c');
  const box = (w, h, d, y, mat = stone) => put(group, new THREE.BoxGeometry(w, h, d), mat, 0, y + h / 2, 0);
  box(9, 0.8, 9, 0);
  box(7.4, 0.8, 6.8, 0.8);
  box(6, 0.8, 5, 1.6);
  box(4.6, 0.8, 3.6, 2.4);
  box(3.2, 1.8, 2.6, 3.2);
  statue(group, bronze, 0.5, 3.3, 1.9, 2);
  const lying = put(group, new THREE.CapsuleGeometry(0.28, 1.4, 3, 8), bronze, -0.4, 3.5, 2.1);
  lying.rotation.z = Math.PI / 2;
  box(2.3, 2.3, 2.1, 5);
  box(2.7, 0.25, 2.5, 7.3);
  put(group, new THREE.TorusGeometry(0.55, 0.12, 8, 18), bronze, 0, 6.1, 1.12);
  for (const side of [-1.5, 1.5]) statue(group, bronze, side, 5, 0.7, 1.9);
  // Obelisco de sección cuadrada, más estrecho arriba.
  const shaft = put(group, new THREE.CylinderGeometry(0.46, 0.7, 3.8, 4), stone, 0, 9.45, 0);
  shaft.rotation.y = Math.PI / 4;
  const tip = put(group, new THREE.ConeGeometry(0.46, 0.45, 4), stone, 0, 11.57, 0);
  tip.rotation.y = Math.PI / 4;
  put(group, new THREE.TorusGeometry(0.28, 0.06, 6, 16), bronze, 0, 8.6, 0.56);
  const iron = material('#16181a');
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    put(group, new THREE.CylinderGeometry(0.09, 0.14, 0.9, 6), iron, Math.cos(a) * 6.6, 0.45, Math.sin(a) * 6.6);
  }
  world.addObstacle(x, z, 6.6);
  return group;
}

// El Zulo: figura colosal sentada, plegada sobre sí misma, sin pedestal.
function zulo(world) {
  const group = new THREE.Group();
  const x = -106.2;
  const z = 271.7;
  group.position.set(x, world.heightAt(x, z), z);
  const bronze = material('#9a7234', { emissive: '#241805' });
  put(group, new THREE.BoxGeometry(4.6, 0.12, 4.6), material('#5a2f28'), 0, 0.2, 0);
  const limb = (from, to, radius) => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const length = a.distanceTo(b);
    const mesh = put(group, new THREE.CapsuleGeometry(radius, length, 4, 10), bronze, 0, 0, 0);
    mesh.position.copy(a).lerp(b, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
  };
  limb([0, 0.9, -0.9], [0, 2.5, -0.2], 0.72);
  for (const s of [-1, 1]) {
    limb([s * 0.5, 0.75, -0.8], [s * 0.55, 2.2, 0.8], 0.36);
    limb([s * 0.55, 2.2, 0.8], [s * 0.45, 0.45, 0.9], 0.28);
    limb([s * 0.45, 0.4, 0.9], [s * 0.45, 0.35, 1.5], 0.22);
    limb([s * 0.8, 2.5, -0.2], [s * 0.95, 1.7, 0.5], 0.24);
    limb([s * 0.95, 1.7, 0.5], [s * 0.1, 1.35, 1.15], 0.2);
  }
  put(group, new THREE.SphereGeometry(0.55, 14, 12), bronze, 0, 2.55, 0.45);
  world.addObstacle(x, z, 2.4);
  return group;
}

export function buildMonuments(world) {
  blockTheatre(world);
  const group = new THREE.Group();
  const named = Object.entries({ cavite, zulo }).map(([name, make]) => {
    const object = make(world);
    object.name = name;
    object.rotation.y = monumentTurn(world, name, object.rotation.y);
    return object;
  });
  group.add(theatre(world), fountains(world), buildPeral(world), ...buildStationMonuments(world), ...named);
  return group;
}
