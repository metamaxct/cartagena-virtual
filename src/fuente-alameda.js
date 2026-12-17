// Fuente de la Alameda de San Antón, en el bulevar central: el estanque alargado de OSM (área de agua) con su
// fila de surtidores y, en el extremo norte, la escultura de piedra dorada: cuatro columnas salomónicas que
// sostienen una bandeja de borde ondulado, entre dos grandes volutas que bajan en cascada hacia los lados.
// Forma mirada en las fotos de Google Maps (no copiadas); medidas a ojo.
import * as THREE from '../vendor/three.module.js';
import { beam, box, cap, frame, lathe, mesher } from './landmarks-kit.js';

// Estanque de OSM (área water) en la mediana de la Alameda.
export const FUENTE_ALAMEDA = [[-763.3, -1213.8], [-756.3, -1196], [-759.9, -1194.6], [-766.9, -1212.4]];
const PIEDRA = '#cfae74';
const PIEDRA_OSCURA = '#b8955e';
const BORDE = '#d9cbb0';
const AGUA = '#5f9fb3';

function plan() {
  const [a, b, c, d] = FUENTE_ALAMEDA;
  const south = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2];
  const north = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
  const len = Math.hypot(north[0] - south[0], north[1] - south[1]);
  const u = [(north[0] - south[0]) / len, (north[1] - south[1]) / len];
  const v = [-u[1], u[0]];
  const half = Math.hypot(b[0] - c[0], b[1] - c[1]) / 2;
  return { south, north, len, u, v, half };
}

export function inFuenteAlameda(x, z, pad = 0) {
  const { south, len, u, v, half } = plan();
  const dx = x - south[0], dz = z - south[1];
  const s = dx * u[0] + dz * u[1], t = dx * v[0] + dz * v[1];
  return s > -1 - pad && s < len + 4.5 + pad && Math.abs(t) < Math.max(half + 0.6, 4.6) + pad;
}

export function buildFuenteAlameda(world) {
  const { south, len, u, v, half } = plan();
  const y = world.heightAt(south[0] + u[0] * len / 2, south[1] + u[1] * len / 2);
  const m = mesher(2);
  const jets = mesher(2);
  const f = frame(south, u, v);
  const w = half + 0.5;
  // Estanque: pretil bajo de piedra clara y lámina de agua.
  box(m, f, -0.5, len, y, y + 0.55, -w - 0.5, -w, BORDE);
  box(m, f, -0.5, len, y, y + 0.55, w, w + 0.5, BORDE);
  box(m, f, -0.5, 0, y, y + 0.55, -w, w, BORDE);
  box(m, f, 0, len, y, y + 0.06, -w, w, '#7b8f94');
  box(m, f, 0, len, y + 0.38, y + 0.4, -w, w, AGUA);
  // Taza redonda al pie de la escultura, más ancha que el estanque.
  const C = f.at(len + 0.8, 0, 0);
  const R = 4.2;
  const ringPts = [];
  for (let k = 0; k <= 28; k++) {
    const a = -Math.PI / 2 + (k / 28) * Math.PI * 2;
    ringPts.push([C[0] + (u[0] * Math.cos(a) + v[0] * Math.sin(a)) * R, C[2] + (u[1] * Math.cos(a) + v[1] * Math.sin(a)) * R]);
  }
  for (let k = 0; k + 1 < ringPts.length; k++) {
    const p = ringPts[k], q = ringPts[k + 1];
    beam(m, [p[0], y + 0.3, p[1]], [q[0], y + 0.3, q[1]], 0.32, BORDE);
  }
  cap(m, ringPts.slice(0, -1), y + 0.4, AGUA);
  cap(m, ringPts.slice(0, -1), y + 0.05, '#7b8f94');

  // Escultura, de cara al estanque (eje s hacia el norte, t de lado).
  const g = frame([C[0], C[2]], u, v);
  const y0 = y + 0.4;
  box(m, g, -1.1, 1.1, y0, y0 + 0.75, -2.6, 2.6, PIEDRA_OSCURA);
  // Cascada escalonada delante de las columnas.
  for (let k = 0; k < 3; k++) box(m, g, -1.1 - (k + 1) * 0.45, -1.1 - k * 0.45, y0, y0 + 0.75 - k * 0.22, -1.9, 1.9, PIEDRA);
  // Cuatro columnas salomónicas: fuste con bultos alternos que sugieren la torsión.
  for (const t of [-1.65, -0.55, 0.55, 1.65]) {
    const [cx, , cz] = g.at(0, 0, t);
    const prof = [[0.3, y0 + 0.75], [0.26, y0 + 0.95]];
    for (let k = 0; k <= 12; k++) prof.push([k % 2 ? 0.2 : 0.27, y0 + 1.0 + k * 0.18]);
    prof.push([0.3, y0 + 3.25], [0.36, y0 + 3.4]);
    lathe(m, cx, cz, prof, 8, PIEDRA, { turn: 0.4 });
  }
  // Bandeja de borde ondulado sobre las columnas.
  box(m, g, -1.0, 1.0, y0 + 3.4, y0 + 3.7, -2.5, 2.5, PIEDRA);
  for (let k = 0; k < 10; k++) {
    const t = -2.5 + k * 0.5;
    const lift = 0.12 + 0.18 * Math.abs(Math.sin(k * 1.3));
    box(m, g, -1.15, -0.9, y0 + 3.6, y0 + 3.7 + lift, t, t + 0.5, PIEDRA_OSCURA);
    box(m, g, 0.9, 1.15, y0 + 3.6, y0 + 3.7 + lift, t, t + 0.5, PIEDRA_OSCURA);
  }
  // Volutas a los dos lados: espiral en el plano de la fachada y ala que baja hasta la taza.
  // La espiral se enrosca desde el centro hasta salir por arriba hacia la bandeja; por debajo, el ala ancha
  // baja escalonada hasta el borde de la taza.
  for (const side of [-1, 1]) {
    const tc = side * 3.35, yc = y0 + 1.85;
    const turns = Math.PI * 3.2, n = 44;
    let prev = null;
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * turns;
      const r = 0.2 + 1.2 * (k / n);
      // Al final (k = n) el brazo apunta hacia arriba; antes gira por fuera y por abajo.
      const phi = Math.PI / 2 - side * (turns - a);
      const p = g.at(0, yc + r * Math.sin(phi), tc + r * Math.cos(phi));
      if (prev) beam(m, prev, p, 0.12 + 0.2 * (k / n), k % 2 ? PIEDRA : PIEDRA_OSCURA);
      prev = p;
    }
    beam(m, prev, g.at(0, y0 + 3.45, side * 2.45), 0.32, PIEDRA);
    // Ala inferior: tres peldaños que bajan hacia fuera.
    for (let k = 0; k < 3; k++) {
      const t0 = side * (3.6 + k * 0.6), t1 = side * (4.3 + k * 0.6);
      box(m, g, -0.9, 0.9, y0, y0 + 1.25 - k * 0.32, Math.min(t0, t1), Math.max(t0, t1), k % 2 ? PIEDRA_OSCURA : PIEDRA);
    }
  }
  // Surtidores a lo largo del estanque y chorros de la cascada.
  for (let s = 2.5; s < len - 1; s += 3.2) beam(jets, f.at(s, y + 0.4, 0), f.at(s, y + 1.9, 0), 0.06, '#e6f1f3');
  for (const t of [-1.1, 0, 1.1]) beam(jets, g.at(-1.3, y0 + 0.5, t), g.at(-2.9, y + 0.4, t), 0.05, '#e6f1f3');

  for (let s = 0; s <= len + 4; s += 2) world.addObstacle(...[f.at(s, 0, 0)].map((p) => [p[0], p[2]])[0], Math.max(w, 2.6));
  world.addObstacle(C[0], C[2], R);

  const group = new THREE.Group();
  group.name = 'Fuente de la Alameda de San Antón';
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Fuente de la Alameda de San Antón';
  group.add(mesh);
  const water = new THREE.Mesh(jets.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false }));
  water.name = 'Surtidores de la Alameda';
  group.add(water);
  return group;
}
