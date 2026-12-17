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

// Teatro Romano (s. I a. C.) tal como está hoy, tras la restauración de 2003-2008 (fotos de Wikimedia
// Commons, solo miradas): la ima cavea rehecha en piedra clara con algún tramo gastado; la media y la summa,
// roca desnuda con restos de gradas sueltas, tres escaleras restauradas y el pretil liso de coronación;
// orquesta enlosada con la proedria; el escenario cubierto por un entarimado gris oscuro; el frente del
// pulpitum con sus nichos; y del frente escénico solo el tramo oriental levantado con los dos órdenes de
// columnas de fuste rojizo y capiteles blancos. El resto, basas, fustes rotos y muros bajos.
// La catedral vieja en ruinas, arriba al oeste, la dibuja landmarks.js. Los tramos gastados son aproximados.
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
  // Escaleras radiales restauradas: 5 en la ima cavea y 3 en la media.
  const aislesLow = new Set([12, 24, 36, 48, 60]);
  const aislesHigh = new Set([18, 36, 54]);
  // Estado de cada tramo: la ima, restaurada salvo algunos huecos; la media, gastada salvo gradas sueltas
  // al oeste (k bajos) y algún resto disperso.
  const noiseAt = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const worn = (i, k) => (i < PRAECINCTIO
    ? (k > 26 && k < 44 && i < 3 && noiseAt(i, k >> 2) > 0.55) || noiseAt(i, k) > 0.93
    : !((i < 9 && k < 22) || noiseAt(i, k >> 1) > 0.86));
  const ROCK = ['#c7a688', '#bd9c7e', '#cfb193', '#b8977a'];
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
      if (!walkway && !aisle && worn(i, k)) {
        // Roca gastada: rampa irregular en cuatro tramos, con el escalonado apenas insinuado.
        const jit = (q, kk) => (q === 0 || q === 4 ? 0 : (noiseAt(i * 7 + q, kk) - 0.5) * 0.35);
        for (let q = 0; q < 4; q++) {
          const ra = ring.r0 + ((ring.r1 - ring.r0) * q) / 4, rb = ring.r0 + ((ring.r1 - ring.r0) * (q + 1)) / 4;
          const ya = below + ((ring.y - below) * q) / 4, yb = below + ((ring.y - below) * (q + 1)) / 4;
          quad(m, at(ra, a, ya + jit(q, k)), at(ra, b, ya + jit(q, k + 1)), at(rb, b, yb + jit(q + 1, k + 1)), at(rb, a, yb + jit(q + 1, k)),
            ROCK[Math.floor(noiseAt(i + q, k) * ROCK.length)]);
        }
        quad(m, at(ring.r0, a, floor - 2), at(ring.r0, b, floor - 2), at(ring.r0, b, below), at(ring.r0, a, below), OPUS);
        continue;
      }
      for (let j = 0; j < steps; j++) {
        const r0 = ring.r0 + j * depth;
        const r1 = r0 + depth;
        const y0 = j === 0 ? below : below + ((ring.y - below) * j) / steps;
        const y1 = below + ((ring.y - below) * (j + 1)) / steps;
        if (aisle) {
          // Escalera: dos peldaños por asiento, de piedra nueva.
          for (let h = 0; h < 2; h++) {
            const ra = r0 + (depth * h) / 2;
            const rb = ra + depth / 2;
            const ya = y0 + ((y1 - y0) * h) / 2;
            const yb = y0 + ((y1 - y0) * (h + 1)) / 2;
            quad(m, at(ra, a, ya), at(ra, b, ya), at(ra, b, yb), at(ra, a, yb), '#c9b796');
            quad(m, at(ra, a, yb), at(ra, b, yb), at(rb, b, yb), at(rb, a, yb), '#ddd0b4');
          }
          continue;
        }
        const tone = walkway ? '#d6cab0' : CAVEA[(i + j + (k >> 2)) % CAVEA.length];
        // Frente del asiento, con el borde redondeado (dos caras) y el asiento.
        quad(m, at(r0, a, y0), at(r0, b, y0), at(r0, b, y1 - 0.08), at(r0, a, y1 - 0.08), SEAT_EDGE);
        quad(m, at(r0, a, y1 - 0.08), at(r0, b, y1 - 0.08), at(r0 + 0.08, b, y1), at(r0 + 0.08, a, y1), tone);
        quad(m, at(r0 + 0.08, a, y1), at(r0 + 0.08, b, y1), at(r1, b, y1), at(r1, a, y1), tone);
      }
      // Muro que baja hasta el suelo por delante del anillo, para que no quede hueco con el relieve.
      quad(m, at(ring.r0, a, floor - 2), at(ring.r0, b, floor - 2), at(ring.r0, b, below), at(ring.r0, a, below), OPUS);
    }
    below = ring.y;
  }
  // Pretil de coronación, liso y claro, que cierra el graderío por arriba.
  const rim = rings.at(-1);
  for (let k = 0; k < SEG; k++) {
    const a = angle(k), b = angle(k + 1);
    quad(m, at(rim.r1, a, floor - 2), at(rim.r1, b, floor - 2), at(rim.r1, b, rim.y + 2.2), at(rim.r1, a, rim.y + 2.2), '#d9cdb2');
    quad(m, at(rim.r1, a, rim.y + 2.2), at(rim.r1, b, rim.y + 2.2), at(rim.r1 + 0.7, b, rim.y + 2.2), at(rim.r1 + 0.7, a, rim.y + 2.2), '#e4d9c2');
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
    if (top) quad(m, P(s0, y1, d0), P(s1, y1, d0), P(s1, y1, d1), P(s0, y1, d1), top);
  };
  const STAGE = floor + 1.15;
  const W = 23;
  // Pulpitum: tablado de la escena, de d 0,6 a 8, y su frente con nichos alternos.
  block(-W, W, floor - 1, STAGE, 0.6, 8.2, '#b9a27e', null);
  // Entarimado moderno que cubre la escena: tablas gris oscuro en dirección al graderío (tiras alternas).
  for (let q = 0, x0 = -W; x0 < W; q++, x0 += 0.45) {
    const x1 = Math.min(W, x0 + 0.45);
    quad(m, P(x0, STAGE, 0.6), P(x1, STAGE, 0.6), P(x1, STAGE, 8.2), P(x0, STAGE, 8.2), q % 3 === 0 ? '#4a4845' : q % 3 === 1 ? '#55524e' : '#504d49');
  }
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
  // Hoy solo está levantado el tramo oriental (s > 0); el resto del frente queda en muros bajos de altura
  // irregular, la exedra en ruina y, delante, basas y fustes rotos.
  const EAST = EX + 1.6;
  const ruin = (s) => STAGE + 1.4 + Math.abs(Math.sin(s * 1.7) * 1.6 + Math.sin(s * 0.53) * 1.1);
  block(EAST, W, STAGE, TOP2 + 1.2, BACK, BACK + 1.6, '#c6b38f');
  for (let x0 = -W; x0 < EAST - 0.01; x0 += 1.5) {
    const x1 = Math.min(EAST, x0 + 1.5);
    if (Math.abs((x0 + x1) / 2) < EX - 0.3) continue;
    block(x0, x1, STAGE, ruin(x0), BACK, BACK + 1.6, '#bca783');
  }
  for (const [sd, w, h] of doors.filter(([sd]) => sd > 0)) block(sd - w / 2, sd + w / 2, STAGE, STAGE + h, BACK - 0.02, BACK + 0.4, '#2c2620');
  // Exedra en ruina: medio cilindro de muro bajo.
  const EXS = 12;
  for (let q = 0; q < EXS; q++) {
    const a0 = (q / EXS) * Math.PI, a1 = ((q + 1) / EXS) * Math.PI;
    const p0 = [-Math.cos(a0) * EX, BACK + Math.sin(a0) * EX * 0.7], p1 = [-Math.cos(a1) * EX, BACK + Math.sin(a1) * EX * 0.7];
    const y = q === EXS / 2 - 1 || q === EXS / 2 ? STAGE + 0.4 : ruin(q * 3.1) - 0.6;
    quad(m, P(p0[0], STAGE, p0[1]), P(p1[0], STAGE, p1[1]), P(p1[0], y, p1[1]), P(p0[0], y, p0[1]), '#bca783');
    quad(m, P(p0[0], y, p0[1]), P(p1[0], y, p1[1]), P(p1[0], y, p1[1] + 1.2), P(p0[0], y, p0[1] + 1.2), '#c9b590');
  }
  // Podios y entablamentos: el podio del primer orden corre entero (se conserva); lo demás, solo al este.
  const ORDER = [
    { y: STAGE, podium: 1.4, shaft: 6.4, d: 10.2, r: 0.38 },
    { y: TOP1, podium: 1.0, shaft: 4.9, d: 10.7, r: 0.3 },
  ];
  const columnsAt = [-21.5, -18.5, -15.5, -13, -9, -6.8, 6.8, 9, 13, 15.5, 18.5, 21.5];
  for (const [o, order] of ORDER.entries()) {
    const base = order.y + order.podium;
    const head = base + order.shaft + 0.9;
    const from = o === 0 ? -W : EAST - 0.4;
    block(from, W, order.y, base, order.d - 1.1, BACK, MARBLE_G, MARBLE_W);
    block(from - 0.3, W + 0.3, base - 0.12, base, order.d - 1.25, BACK, MARBLE_W);
    block(EAST - 0.4, W, head, head + 0.55, order.d - 0.6, BACK, MARBLE_W);
    block(EAST - 0.4, W, head + 0.55, head + 1.05, order.d - 0.5, BACK, '#e2d9c8');
    block(EAST - 0.8, W + 0.4, head + 1.05, head + 1.3, order.d - 0.95, BACK, MARBLE_W);
    const list = o === 0 ? [...columnsAt, -(EX + 0.2), EX + 0.2] : columnsAt.filter((s) => s > EAST && s < 19);
    for (const s of list) {
      const [x, , z] = P(s, 0, order.d);
      const r = order.r;
      lathe(m, x, z, [[r * 1.45, base], [r * 1.45, base + 0.18], [r * 1.25, base + 0.25], [r * 1.3, base + 0.33], [r * 1.05, base + 0.4]], 12, MARBLE_W);
      if (s > EAST) {
        // Columna completa: fuste rojizo y capitel corintio de mármol blanco.
        lathe(m, x, z, [[r * 1.05, base + 0.4], [r, base + 0.6], [r * 0.86, base + 0.4 + order.shaft], [r * 0.95, base + 0.5 + order.shaft]], 12, BRECCIA);
        lathe(m, x, z, [[r * 0.95, base + 0.5 + order.shaft], [r * 1.15, base + 0.75 + order.shaft], [r * 1.45, head - 0.12], [r * 1.6, head - 0.12], [r * 1.6, head], [0, head]], 12, MARBLE_W);
      } else {
        // Fuste roto, de altura desigual (algunas basas, solas).
        const stub = Math.abs(Math.sin(s * 2.3)) * 4.2;
        if (stub > 0.5) lathe(m, x, z, [[r * 1.05, base + 0.4], [r, base + 0.6], [r * 0.96, base + 0.4 + stub], [0, base + 0.45 + stub]], 12, BRECCIA);
      }
    }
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
