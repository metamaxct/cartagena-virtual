// Cauce encauzado de la rambla de Benipila a su paso por la ciudad (calle Doctor Luis Calandre, el
// Cartagonova y la Comisaría): muros verticales de hormigón a los dos lados con su pretil y barandilla,
// mechinales de desagüe y fondo de tierra con matorral. Según Street View desde la pasarela junto a la
// Comisaría y una foto esférica dentro del cauce (solo miradas); el polígono es el de OSM y el relieve lo
// prepara ajustes-terreno.js: los muros van RAMBLA.wall m por dentro del borde, el fondo queda RAMBLA.extra
// más hondo que el MDT y las celdas de 5 m que corta la línea de los muros no las pinta city.js: aquí se
// rellenan con la cota exacta de la calle y del fondo. Alturas, juntas y separación de desagües, aproximadas.
import * as THREE from '../vendor/three.module.js';
import { box, disc, frame, mesher, noise } from './landmarks-kit.js';
import { pointInRing } from './world.js';
import { ramblaField } from './ajustes-terreno.js';

const MURO = '#b9b5aa';
const JUNTA = '#a29e94';
const MANCHA = '#8f8a7d';
const ALBARDILLA = '#cdc9bf';
const HIERRO = '#4a4f52';
const ACERA = '#bcbdba'; // el gris del talud que ya pintaba city.js
const GRAVA = '#8a8470';
const MATOJO = ['#6f7a46', '#7d8450', '#5f6b3e'];
const PIEZA = 4; // largo de cada tramo de muro, para seguir el relieve
const SUB = 2.5; // las celdas cortadas se rellenan en cuadros de 2,5 m

// Recorta un polígono convexo por el semiplano n·p >= c.
function clip(poly, n, c) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = a[0] * n[0] + a[1] * n[1] - c, db = b[0] * n[0] + b[1] * n[1] - c;
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

// Lado de la línea de los muros más cercano a un punto.
function nearestEdge(ring, x, z) {
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    const d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
    if (!best || d < best.d) best = { d, a, b };
  }
  return best;
}

// Tramos de muro a lo largo de la línea interior, con la cota de la calle y la del fondo.
export function ramblaWalls(world) {
  const rs = world.data.terrain.rambla;
  if (!rs) return [];
  const ring = rs.inner;
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const A = ring[i], B = ring[(i + 1) % ring.length];
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (len < 0.3) continue;
    const n = Math.max(1, Math.ceil(len / PIEZA));
    for (let k = 0; k < n; k++) {
      const lerp = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
      const P = lerp(k / n), Q = lerp((k + 1) / n), mid = lerp((k + 0.5) / n);
      const u = [(Q[0] - P[0]) / (len / n), (Q[1] - P[1]) / (len / n)];
      // Hacia dentro del cauce: la normal que cae dentro del polígono.
      let inward = [-u[1], u[0]];
      if (!pointInRing(mid[0] + inward[0] * 0.5, mid[1] + inward[1] * 0.5, ring)) inward = [u[1], -u[0]];
      const top = [P, Q].map((p) => ramblaField(rs, rs.top, ...p));
      const bed = [P, Q].map((p) => ramblaField(rs, rs.bed, ...p));
      if (top.some(Number.isNaN) || bed.some(Number.isNaN)) continue;
      if (Math.min(top[0] - bed[0], top[1] - bed[1]) < 0.8) continue; // calzada que cruza a nivel
      out.push({ P, Q, u, inward, top, bed, bridge: world.onRoad(...mid) });
    }
  }
  return out;
}

export function buildRambla(world) {
  const rs = world.data.terrain.rambla;
  const group = new THREE.Group();
  group.name = 'Cauce de la rambla de Benipila';
  if (!rs) return group;
  const m = mesher(2);

  // Relleno de las celdas cortadas: calle fuera de la línea de los muros, fondo dentro.
  for (const k of rs.holes) {
    const ix = k % rs.nx, iz = Math.floor(k / rs.nx);
    const cx = rs.x0 + ix * rs.step, cz = rs.z0 + iz * rs.step;
    for (let sx = 0; sx < rs.step - 0.01; sx += SUB) {
      for (let sz = 0; sz < rs.step - 0.01; sz += SUB) {
        const sq = [[cx + sx, cz + sz], [cx + sx + SUB, cz + sz], [cx + sx + SUB, cz + sz + SUB], [cx + sx, cz + sz + SUB]];
        const ins = sq.map(([x, z]) => pointInRing(x, z, rs.inner));
        let parts;
        if (ins.every(Boolean)) parts = [[sq, true]];
        else if (!ins.some(Boolean)) parts = [[sq, false]];
        else {
          // Se corta por la recta del lado de la línea más cercano al centro del cuadro.
          const { a, b } = nearestEdge(rs.inner, cx + sx + SUB / 2, cz + sz + SUB / 2);
          let nrm = [-(b[1] - a[1]), b[0] - a[0]];
          const l = Math.hypot(...nrm) || 1;
          nrm = [nrm[0] / l, nrm[1] / l];
          const c = a[0] * nrm[0] + a[1] * nrm[1];
          const side = pointInRing(a[0] + (b[0] - a[0]) / 2 + nrm[0] * 0.3, a[1] + (b[1] - a[1]) / 2 + nrm[1] * 0.3, rs.inner);
          const inPart = side ? clip(sq, nrm, c) : clip(sq, [-nrm[0], -nrm[1]], -c);
          const outPart = side ? clip(sq, [-nrm[0], -nrm[1]], -c) : clip(sq, nrm, c);
          parts = [[inPart, true], [outPart, false]];
        }
        for (const [poly, inside] of parts) {
          if (poly.length < 3) continue;
          const field = inside ? rs.bed : rs.top;
          const col = inside ? GRAVA : ACERA;
          const v = poly.map(([x, z]) => [x, ramblaField(rs, field, x, z) + (inside ? 0 : 0.02), z]);
          for (let i = 1; i < v.length - 1; i++) m.tri(v[0], v[i + 1], v[i], col);
        }
      }
    }
  }

  // Muros.
  const walls = ramblaWalls(world);
  let run = 0;
  for (const { P, Q, u, inward, top, bed, bridge } of walls) {
    const len = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    const f = frame(P, u, inward); // t > 0 hacia el cauce
    const at = (s, y, t) => f.at(s, y, t);
    const yTop = (s) => top[0] + (top[1] - top[0]) * (s / len);
    const yBed = (s) => bed[0] + (bed[1] - bed[0]) * (s / len) - 0.4;
    // Cara hacia el cauce.
    m.tri(at(0, yBed(0), 0), at(len, yTop(len), 0), at(len, yBed(len), 0), MURO);
    m.tri(at(0, yBed(0), 0), at(0, yTop(0), 0), at(len, yTop(len), 0), MURO);
    // Zócalo manchado por las avenidas.
    m.tri(at(0, yBed(0), 0.02), at(len, yBed(len) + 1.1, 0.02), at(len, yBed(len), 0.02), MANCHA);
    m.tri(at(0, yBed(0), 0.02), at(0, yBed(0) + 1.1, 0.02), at(len, yBed(len) + 1.1, 0.02), MANCHA);
    if (Math.floor((run + len) / 6) !== Math.floor(run / 6)) {
      const s = 6 * Math.ceil(run / 6 + 1e-6) - run;
      if (s > 0.1 && s < len - 0.1) box(m, f, s - 0.03, s + 0.03, yBed(s) + 1.1, yTop(s), 0, 0.02, JUNTA);
    }
    if (Math.floor((run + len) / 24) !== Math.floor(run / 24) && top[0] - bed[0] > 2.5) disc(m, f, len / 2, yBed(len / 2) + 1.8, 0.35, 0.04, '#2d2b28', 10);
    run += len;
    // El extremo del pretil tampoco puede atravesar el acceso al puente.
    if (bridge || (world.clearance && [0,len/2,len].some(s=>{
      const [x,,z]=f.at(s,0,-.2);
      return world.clearance.distance(x,z)<.62;
    }))) continue; // bajo un puente: sin pretil ni barandilla
    // Pretil de 0,9 m con albardilla y barandilla encima.
    const y0 = Math.min(...top), pre = Math.max(...top) + 0.9;
    box(m, f, 0, len, y0 - 0.1, pre, -0.4, 0, MURO);
    box(m, f, -0.02, len + 0.02, pre, pre + 0.08, -0.45, 0.05, ALBARDILLA);
    box(m, f, 0, len, pre + 0.62, pre + 0.68, -0.24, -0.16, HIERRO);
    for (let s = 0; s < len; s += 2) box(m, f, s, s + 0.06, pre + 0.08, pre + 0.62, -0.23, -0.17, HIERRO);
    // El coche no se cae al cauce.
    for (let s = 0; s < len; s += 2) {
      const [ox, , oz] = f.at(s, 0, -0.2);
      world.addObstacle(ox, oz, 0.6);
    }
  }

  // Matorral en el fondo, lejos de los muros.
  const xs = rs.inner.map((v) => v[0]), zs = rs.inner.map((v) => v[1]);
  for (let x = Math.min(...xs); x < Math.max(...xs); x += 6) {
    for (let z = Math.min(...zs); z < Math.max(...zs); z += 6) {
      const jx = x + (noise(x, z) - 0.5) * 5, jz = z + (noise(z, x) - 0.5) * 5;
      if (noise(jx * 0.31, jz * 0.17) < 0.45 || !pointInRing(jx, jz, rs.inner) || nearestEdge(rs.inner, jx, jz).d < 2 || world.onRoad(jx, jz)) continue;
      const y = world.heightAt(jx, jz);
      const r = 0.4 + noise(jx, jz * 2) * 0.8;
      const col = MATOJO[Math.floor(noise(jz, jx * 3) * MATOJO.length)];
      const tip = [jx, y + r * 1.1, jz];
      const base = Array.from({ length: 5 }, (_, k) => [jx + Math.cos(k * 1.2566) * r, y + r * 0.35, jz + Math.sin(k * 1.2566) * r]);
      for (let k = 0; k < 5; k++) {
        const A = base[k], B = base[(k + 1) % 5];
        m.tri(A, B, tip, col);
        m.tri(B, A, [jx, y - 0.05, jz], col);
      }
    }
  }

  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.userData.walls = walls.length;
  group.add(mesh);
  group.userData.walls = walls.length;
  return group;
}
