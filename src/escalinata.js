// Escalinata de Víctor Beltrí: la escalera imperial que baja de la Muralla del Mar al paseo de
// Alfonso XII, detrás del busto de Carlos III (OSM n2797855141). Dos tramos bajos salen del centro
// hacia los lados, rellanos en los extremos y dos tramos altos vuelven al centro, al nivel de la calle
// Muralla del Mar. Peldaños de piedra clara, paños blancos, balaustradas blancas y el fondo de
// mampostería. Vista en Google Maps (3D y fotos), solo mirada; medidas a ojo y alturas del relieve.
import * as THREE from '../vendor/three.module.js';
import { mesher, frame, box, beam } from './landmarks-kit.js';

const BUST = [212.1, 191.9];
// Dirección de la muralla de Carlos III (w49261214) entre (149.4, 181.7) y (261.5, 165.8).
const ALONG = (() => {
  const d = [261.5 - 149.4, 165.8 - 181.7];
  const l = Math.hypot(...d);
  return [d[0] / l, d[1] / l];
})();
const OUT = [-ALONG[1], ALONG[0]];
// El frente de la escalera queda unos 3,5 m detrás del busto.
const FRONT = 7.3;
const ORIGIN = [BUST[0] - OUT[0] * (FRONT + 3.6), BUST[1] - OUT[1] * (FRONT + 3.6)];
const F = frame(ORIGIN, ALONG, OUT);
// Medio ancho del tramo central, fondo del tramo alto y fondo del lienzo hasta la calle.
const MID = 1.6;
const UPPER = 3.4;
const BACK = -16;
const RISE = 0.18;
const TREAD = 0.27;
const LANDING = 2.4;

const STEP = '#ddd6c6';
const PLASTER = '#ece6d8';
const RUBBLE = '#a39482';
const WALL = '#b9a37f';
const COPING = '#d6c6a4';
const BALUSTER = '#f3efe6';

function local(x, z) {
  const dx = x - ORIGIN[0], dz = z - ORIGIN[1];
  return [dx * ALONG[0] + dz * ALONG[1], dx * OUT[0] + dz * OUT[1]];
}

// Medidas que dependen del relieve: pie en el paseo, cima en la calle de arriba.
export function escalinataPlan(world) {
  const base = Math.max(...[-MID, 0, MID].flatMap((s) => [UPPER, 5, FRONT].map((t) => world.heightAt(...xz(F.at(s, 0, t))))));
  const top = Math.max(...[-8, -4, 0, 4, 8].map((s) => world.heightAt(...xz(F.at(s, 0, BACK))))) + 0.05;
  const height = top - base;
  const n = Math.max(8, Math.round(height / 2 / RISE));
  const rise = height / 2 / n;
  const run = n * TREAD;
  const side = MID + run;
  const half = side + LANDING;
  return { base, top, height, n, rise, run, side, half };
}

const xz = (p) => [p[0], p[2]];

// Huella en planta, para no levantar ahí la muralla genérica ni dejar pasar coches.
export function inEscalinata(x, z, plan, pad = 0.5) {
  const [s, t] = local(x, z);
  const half = plan?.half ?? 9.7;
  return Math.abs(s) <= half + pad && t >= BACK - pad && t <= FRONT + pad;
}

// Balaustrada entre dos puntos [s, y, t] del suelo, con pilastras en los extremos.
function balustrade(m, a, b) {
  const p = (q, dy) => F.at(q[0], q[1] + dy, q[2]);
  beam(m, p(a, 0.08), p(b, 0.08), 0.11, PLASTER);
  beam(m, p(a, 0.95), p(b, 0.95), 0.1, BALUSTER);
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const count = Math.max(1, Math.round(length / 0.32));
  for (let i = 1; i < count; i++) {
    const k = i / count;
    const q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    beam(m, p(q, 0.18), p(q, 0.86), 0.045, BALUSTER);
  }
  for (const q of [a, b]) box(m, F, q[0] - 0.2, q[0] + 0.2, q[1], q[1] + 1.15, q[2] - 0.2, q[2] + 0.2, PLASTER);
}

export function buildEscalinata(world) {
  const plan = escalinataPlan(world);
  const { base, top, n, rise, side, half } = plan;
  const low = base - 0.6;
  const m = mesher(1);
  const mid = base + n * rise;
  for (const sign of [-1, 1]) {
    const S = (s) => s * sign;
    // Tramo bajo: del centro hacia fuera, delante.
    for (let i = 0; i < n; i++) {
      const s0 = MID + i * TREAD, s1 = s0 + TREAD;
      box(m, F, Math.min(S(s0), S(s1)), Math.max(S(s0), S(s1)), low, base + (i + 1) * rise, UPPER, FRONT, i % 2 ? STEP : '#d7cfbe');
    }
    // Rellano del extremo.
    box(m, F, Math.min(S(side), S(half)), Math.max(S(side), S(half)), low, mid, 0, FRONT, STEP);
    // Tramo alto: del rellano hacia el centro, detrás.
    for (let j = 0; j < n; j++) {
      const s0 = side - j * TREAD, s1 = s0 - TREAD;
      box(m, F, Math.min(S(s0), S(s1)), Math.max(S(s0), S(s1)), low, mid + (j + 1) * rise, 0, UPPER, j % 2 ? STEP : '#d7cfbe');
    }
    // Paño blanco bajo el tramo alto, visto por encima del tramo bajo.
    box(m, F, Math.min(S(MID), S(side)), Math.max(S(MID), S(side)), low, mid, UPPER - 0.02, UPPER + 0.02, PLASTER);

    // Balaustradas.
    balustrade(m, [S(MID + 0.15), base + rise, FRONT - 0.2], [S(side), mid, FRONT - 0.2]);
    balustrade(m, [S(side), mid, FRONT - 0.2], [S(half - 0.2), mid, FRONT - 0.2]);
    balustrade(m, [S(half - 0.2), mid, FRONT - 0.2], [S(half - 0.2), mid, 0.2]);
    balustrade(m, [S(side), mid, UPPER - 0.2], [S(MID), top, UPPER - 0.2]);
    balustrade(m, [S(MID + 0.2), top, -0.2], [S(half), top, -0.2]);
  }
  // Rellano alto en el centro y paño de mampostería detrás del busto.
  box(m, F, -MID, MID, low, top, 0, UPPER, STEP);
  box(m, F, -MID, MID, base + 0.3, top - 0.4, UPPER, UPPER + 0.05, RUBBLE);
  balustrade(m, [-MID, top, UPPER - 0.2], [MID, top, UPPER - 0.2]);
  // Peldaños comunes al pie.
  box(m, F, -MID, MID, low, base + 0.12, UPPER, FRONT + 0.4, STEP);
  box(m, F, -half, half, low, base + 0.05, FRONT, FRONT + 0.4, STEP);
  // Lienzo de la muralla detrás, hasta la acera de arriba, con su cordón y albardilla.
  box(m, F, -half, half, low, top, BACK, 0, WALL);
  box(m, F, -half, half, top - 0.02, top + 0.03, BACK, -0.1, '#cfc4ad');
  box(m, F, -half - 0.15, half + 0.15, top - 1.1, top - 0.85, -0.25, 0.12, COPING);
  // Pilastras de mampostería a los lados del lienzo.
  for (const sign of [-1, 1]) box(m, F, sign * half - 0.4, sign * half + 0.4, low, top + 0.3, BACK, 0.3, WALL);

  // Que el coche no la atraviese.
  for (let s = -half; s <= half; s += 2) {
    for (let t = BACK; t <= FRONT; t += 2) world.addObstacle(...xz(F.at(s, 0, t)), 1.5);
  }

  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Escalinata de Víctor Beltrí';
  mesh.userData.plan = plan;
  const group = new THREE.Group();
  group.name = 'Escalinata de Víctor Beltrí';
  group.add(mesh);
  return group;
}
