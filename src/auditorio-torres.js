// Auditorio «Paco Martín» del Parque Torres (OSM w560688523, «Auditorio Parque Torres»), en lo alto del
// cerro de la Concepción, encima del Teatro Romano. Graderío al aire libre en abanico, abierto hacia el
// suroeste: filas de bancos blancos sobre peldaños rojizos, un pasillo que separa las gradas de abajo
// (tres sectores) de las de arriba (cuatro), y el escenario redondo cubierto, con el Mirador de Iván Gómez
// en su azotea. Centro, radios y ángulos medidos sobre el contorno de OSM; el aspecto, mirado en la vista
// de satélite de Google Maps (solo mirada, nada copiado).
import * as THREE from '../vendor/three.module.js';
import { mesher, quad, lathe, textures } from './landmarks-kit.js';

export const AUDITORIO = {
  x: 139.5,
  z: 79,
  stage: 10.5,
  // Rumbos (atan2(dx, dz)) de los dos lados del abanico, en grados.
  from: 97,
  to: 159,
  lower: [13, 28.6],
  walk: [28.6, 31],
  upper: [31, 46],
  row: 0.9,
};

const BENCH = '#f1efe9';
const STEP = '#c58e6b';
const RISER = '#b27c5b';
const WALL = '#d8c3a2';
const DARK = '#44474c';
const ROOF = '#5d6166';

const rad = (deg) => (deg * Math.PI) / 180;
const pointAt = (r, a) => [AUDITORIO.x + Math.sin(a) * r, AUDITORIO.z + Math.cos(a) * r];

// Dentro del graderío o del escenario, con un margen.
export function inAuditorioTorres(x, z, pad = 0) {
  const dx = x - AUDITORIO.x, dz = z - AUDITORIO.z;
  const r = Math.hypot(dx, dz);
  if (r <= AUDITORIO.stage + pad) return true;
  if (r > AUDITORIO.upper[1] + pad) return false;
  let a = (Math.atan2(dx, dz) * 180) / Math.PI;
  if (a < 0) a += 360;
  const margin = (pad / Math.max(r, 1)) * (180 / Math.PI);
  return a >= AUDITORIO.from - margin && a <= AUDITORIO.to + margin && r >= AUDITORIO.lower[0] - pad;
}

// Filas: radio de delante y cota del peldaño, siempre por encima del monte y subiendo.
export function auditorioRows(world) {
  const a0 = rad(AUDITORIO.from), a1 = rad(AUDITORIO.to);
  const highest = (r0, r1) => {
    let top = -Infinity;
    for (const r of [r0, (r0 + r1) / 2, r1]) {
      for (let k = 0; k <= 16; k++) top = Math.max(top, world.heightAt(...pointAt(r, a0 + ((a1 - a0) * k) / 16)));
    }
    return top;
  };
  const floor = world.heightAt(AUDITORIO.x, AUDITORIO.z) + 0.2;
  const rows = [];
  let y = floor + 0.2;
  const add = ([r0, r1], kind) => {
    const n = kind === 'walk' ? 1 : Math.round((r1 - r0) / AUDITORIO.row);
    const depth = (r1 - r0) / n;
    for (let i = 0; i < n; i++) {
      const ra = r0 + i * depth;
      y = Math.max(y + (kind === 'walk' ? 0.1 : 0.34), highest(ra, ra + depth) + 0.1);
      rows.push({ r0: ra, r1: ra + depth, y, kind });
    }
  };
  add(AUDITORIO.lower, 'lower');
  add(AUDITORIO.walk, 'walk');
  add(AUDITORIO.upper, 'upper');
  return { floor, rows };
}

export function buildAuditorioTorres(world) {
  const maps = textures();
  const m = mesher(1.2);
  const { floor, rows } = auditorioRows(world);
  const a0 = rad(AUDITORIO.from), a1 = rad(AUDITORIO.to);
  const span = a1 - a0;
  const P = (r, a, y) => {
    const [x, z] = pointAt(r, a);
    return [x, y, z];
  };
  const ground = (r, a) => world.heightAt(...pointAt(r, a)) - 0.6;
  // Pasillos radiales (en fracción del abanico): dos abajo y tres arriba, de 1,3 m.
  const AISLES = { lower: [1 / 3, 2 / 3], upper: [1 / 4, 1 / 2, 3 / 4], walk: [] };
  let below = floor;
  for (const row of rows) {
    // Tramos del abanico: sectores de bancos y, entre ellos, los pasillos con sus bordes exactos.
    const w = 0.65 / row.r0 / span;
    const cuts = [0, ...AISLES[row.kind].flatMap((f) => [f - w, f + w]), 1];
    const base = Math.min(below, ground(row.r0, a0), ground(row.r0, a0 + span / 2), ground(row.r0, a1));
    for (let c = 0; c + 1 < cuts.length; c++) {
      const aisle = c % 2 === 1;
      const n = aisle ? 1 : Math.max(2, Math.round(((cuts[c + 1] - cuts[c]) * span * row.r1) / 2));
      for (let k = 0; k < n; k++) {
        const a = a0 + span * (cuts[c] + ((cuts[c + 1] - cuts[c]) * k) / n);
        const b = a0 + span * (cuts[c] + ((cuts[c + 1] - cuts[c]) * (k + 1)) / n);
        quad(m, P(row.r0, a, base), P(row.r0, b, base), P(row.r0, b, row.y), P(row.r0, a, row.y), RISER);
        if (aisle || row.kind === 'walk') {
          // Escalera del pasillo (dos peldaños por fila) o el andén del pasillo transversal.
          const mid = (below + row.y) / 2;
          if (aisle) {
            const rm = (row.r0 + row.r1) / 2;
            quad(m, P(row.r0, a, mid), P(row.r0, b, mid), P(rm, b, mid), P(rm, a, mid), STEP);
            quad(m, P(rm, a, mid), P(rm, b, mid), P(rm, b, row.y), P(rm, a, row.y), RISER);
            quad(m, P(rm, a, row.y), P(rm, b, row.y), P(row.r1, b, row.y), P(row.r1, a, row.y), STEP);
          } else {
            quad(m, P(row.r0, a, row.y), P(row.r0, b, row.y), P(row.r1, b, row.y), P(row.r1, a, row.y), STEP);
          }
          continue;
        }
        // Peldaño rojizo y, delante, el banco blanco corrido.
        const rb = row.r0 + 0.5;
        const top = row.y + 0.42;
        quad(m, P(row.r0, a, row.y), P(row.r0, b, row.y), P(row.r1, b, row.y), P(row.r1, a, row.y), STEP);
        quad(m, P(row.r0 + 0.05, a, row.y), P(row.r0 + 0.05, b, row.y), P(row.r0 + 0.05, b, top), P(row.r0 + 0.05, a, top), BENCH);
        quad(m, P(row.r0 + 0.05, a, top), P(row.r0 + 0.05, b, top), P(rb, b, top), P(rb, a, top), BENCH);
        quad(m, P(rb, a, top), P(rb, b, top), P(rb, b, row.y), P(rb, a, row.y), '#dedbd3');
      }
    }
    below = row.y;
  }
  // Muro de coronación detrás de la última fila y muros laterales escalonados.
  const last = rows.at(-1);
  const segs = Math.round((last.r1 * span) / 2);
  for (let k = 0; k < segs; k++) {
    const a = a0 + (span * k) / segs, b = a0 + (span * (k + 1)) / segs;
    quad(m, P(last.r1, a, Math.min(last.y, ground(last.r1, a))), P(last.r1, b, Math.min(last.y, ground(last.r1, b))), P(last.r1, b, last.y + 1.1), P(last.r1, a, last.y + 1.1), WALL);
    quad(m, P(last.r1, a, last.y + 1.1), P(last.r1, b, last.y + 1.1), P(last.r1 + 0.4, b, last.y + 1.1), P(last.r1 + 0.4, a, last.y + 1.1), '#e8dcc6');
  }
  for (const side of [a0, a1]) {
    const out = side === a0 ? -1 : 1;
    const ang = (r) => side + (out * 0.3) / r;
    for (const row of rows) {
      const y = row.y + 1;
      const g0 = ground(row.r0, side), g1 = ground(row.r1, side);
      quad(m, P(row.r0, side, g0), P(row.r1, side, g1), P(row.r1, side, y), P(row.r0, side, y), WALL);
      quad(m, P(row.r0, ang(row.r0), g0), P(row.r1, ang(row.r1), g1), P(row.r1, ang(row.r1), y), P(row.r0, ang(row.r0), y), WALL);
      quad(m, P(row.r0, side, y), P(row.r1, side, y), P(row.r1, ang(row.r1), y), P(row.r0, ang(row.r0), y), '#e8dcc6');
    }
  }
  // Explanada entre el escenario y la primera fila.
  for (let k = 0; k < 16; k++) {
    const a = a0 + (span * k) / 16, b = a0 + (span * (k + 1)) / 16;
    quad(m, P(AUDITORIO.stage, a, floor + 0.2), P(AUDITORIO.stage, b, floor + 0.2), P(AUDITORIO.lower[0], b, floor + 0.2), P(AUDITORIO.lower[0], a, floor + 0.2), STEP);
  }

  // Escenario redondo: tarima, muro de fondo en la mitad que no mira al público, cubierta plana con
  // pretil (el mirador) y pilares en la boca.
  const cx = AUDITORIO.x, cz = AUDITORIO.z, R = AUDITORIO.stage;
  const deck = floor + 1.2;
  const roof = floor + 5.6;
  const facing = (a0 + a1) / 2;
  const base = Math.min(world.heightAt(cx, cz), floor) - 1.5;
  lathe(m, cx, cz, [[R - 0.6, base], [R - 0.6, deck], [0, deck]], 32, DARK);
  const N = 32;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2, b = ((k + 1) / N) * Math.PI * 2;
    const rel = Math.abs(((a + b) / 2 - facing + Math.PI * 3) % (Math.PI * 2) - Math.PI);
    const open = rel < 1.25;
    const lo = open ? roof - 1.6 : base;
    for (const r of [R, R - 0.45]) quad(m, P2(cx, cz, r, a, lo), P2(cx, cz, r, b, lo), P2(cx, cz, r, b, roof + 1.1), P2(cx, cz, r, a, roof + 1.1), DARK);
    quad(m, P2(cx, cz, R - 0.45, a, roof + 1.1), P2(cx, cz, R - 0.45, b, roof + 1.1), P2(cx, cz, R, b, roof + 1.1), P2(cx, cz, R, a, roof + 1.1), '#5a5e63');
    if (open) quad(m, P2(cx, cz, R, a, lo), P2(cx, cz, R, b, lo), P2(cx, cz, R - 0.45, b, lo), P2(cx, cz, R - 0.45, a, lo), DARK);
    // Azotea del mirador.
    quad(m, P2(cx, cz, 0, a, roof), P2(cx, cz, 0, b, roof), P2(cx, cz, R - 0.45, b, roof), P2(cx, cz, R - 0.45, a, roof), ROOF);
    quad(m, P2(cx, cz, 0, a, roof - 0.4), P2(cx, cz, 0, b, roof - 0.4), P2(cx, cz, R - 0.45, b, roof - 0.4), P2(cx, cz, R - 0.45, a, roof - 0.4), '#2b2d30');
  }
  for (const d of [-1.05, -0.35, 0.35, 1.05]) lathe(m, ...pointAt2(cx, cz, R - 0.3, facing + d), [[0.25, deck - 1], [0.25, roof - 1.6], [0, roof - 1.6]], 8, DARK);

  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, map: maps.ashlar ?? null, side: THREE.DoubleSide }));
  mesh.name = 'Auditorio Paco Martín (Parque Torres)';
  const group = new THREE.Group();
  group.name = 'Auditorio Parque Torres';
  group.userData.triangles = m.triangles();
  group.add(mesh);

  // No se atraviesa: el escenario y el graderío.
  world.addObstacle(cx, cz, R);
  for (let r = AUDITORIO.lower[0] + 1.5; r <= AUDITORIO.upper[1]; r += 3.5) {
    for (let a = a0; a <= a1 + 1e-6; a += 3 / r) world.addObstacle(...pointAt(r, a), 2.1);
  }
  return group;
}

function pointAt2(cx, cz, r, a) {
  return [cx + Math.sin(a) * r, cz + Math.cos(a) * r];
}
function P2(cx, cz, r, a, y) {
  return [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r];
}
