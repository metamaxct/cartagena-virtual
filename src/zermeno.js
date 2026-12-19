// Calle Pedro Martín Zermeño: bulevar peatonal entre la Plaza de la Universidad y el skatepark de Carlos III
// (OSM way 352350293). Visto en la vista aérea de Google Maps (solo mirada): banda ancha de baldosa roja con
// rombos claros, una fila de palmeras hacia el borde sur y, al sur, un murete bajo sobre los solares de la
// ladera. Anchura, separación de palmeras, bancos y farolas a ojo.
import * as THREE from '../vendor/three.module.js';
import { box, frame, lathe, mesher } from './landmarks-kit.js';
import { pavedForecourt } from './street-paving.js';
import { pointInRing } from './world.js';

// Eje de OSM, sin el quiebro final junto al parque.
const AXIS = [[362.6, -620], [429.9, -623.5], [506.8, -627.3], [625.8, -633.4]];
const NORTH = -5, SOUTH = 7, PALMS = 4.5;
// Por encima de la calzada peatonal de OSM, que va debajo (con menos altura parpadean).
const LIFT = 0.36;
const IRON = '#3b3c38', WOOD = '#7a6a55';

function offsetLine(t) {
  return AXIS.map((p, i) => {
    const a = AXIS[Math.max(0, i - 1)], b = AXIS[Math.min(AXIS.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    return [p[0] + n[0] * t, p[1] + n[1] * t];
  });
}

export const ZERMENO_BAND = [...offsetLine(NORTH), ...offsetLine(SOUTH).reverse()];
export const inZermeno = (x, z) => pointInRing(x, z, ZERMENO_BAND);

// Puntos a lo largo del eje, desplazados t metros hacia el sur, cada step metros.
function along(t, step, start) {
  const out = [];
  for (let i = 0; i + 1 < AXIS.length; i++) {
    const [a, b] = [AXIS[i], AXIS[i + 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [-u[1], u[0]];
    for (let s = i ? start % step : start; s < len - 1; s += step) out.push({ x: a[0] + u[0] * s + n[0] * t, z: a[1] + u[1] * s + n[1] * t, u, n });
  }
  return out;
}

export function zermenoPalms() {
  return along(PALMS, 6.5, 3).map(({ x, z }) => ({ x, z, kind: 'fan', palm: true, scale: 0.9 }));
}

export function buildZermeno(world) {
  const m = mesher();
  const walk = mesher(1.75);
  // Baldosa roja con retícula de rombos claros (celdas de 1,75 m de la losa).
  const tone = (i, j) => {
    const a = ((i + j) % 6 + 6) % 6, b = ((i - j) % 6 + 6) % 6;
    if (a === 0 || b === 0) return (i + j) % 2 ? '#d7aa9c' : '#dcb3a5';
    return (i * 7 + j * 3) % 5 === 0 ? '#ad5246' : '#b95a4e';
  };
  pavedForecourt(walk, world, ZERMENO_BAND, [494, -626], 200, tone, () => false, LIFT);
  // Murete bajo del borde sur.
  for (let i = 0; i + 1 < AXIS.length; i++) {
    const [a, b] = offsetLine(SOUTH + 0.2).slice(i, i + 2);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const f = frame(a, u, [-u[1], u[0]]);
    const y = Math.min(world.heightAt(a[0], a[1]), world.heightAt(b[0], b[1]));
    box(m, f, 0, len, y - 0.8, y + 0.7, 0, 0.35, '#d8cdb8');
    box(m, f, -0.05, len + 0.05, y + 0.7, y + 0.8, -0.05, 0.4, '#e9e1d2');
    for (let s = 0; s < len; s += 2) world.addObstacle(...f.at(s, 0, 0.2).filter((_, k) => k !== 1), 0.3);
  }
  // Bancos de cara al norte entre palmeras y farolas en la línea de las palmeras.
  for (const { x, z, u, n } of along(PALMS + 1.2, 13, 6.2)) {
    const f = frame([x, z], u, n);
    const y = world.heightAt(x, z) + LIFT;
    for (const s of [-0.75, 0.75]) box(m, f, s - 0.07, s + 0.07, y, y + 0.46, -0.22, 0.24, IRON);
    for (const t of [-0.18, -0.05, 0.08, 0.21]) box(m, f, -0.95, 0.95, y + 0.44, y + 0.5, t - 0.05, t + 0.05, WOOD);
    for (const h of [0.66, 0.8]) box(m, f, -0.95, 0.95, y + h, y + h + 0.1, 0.27, 0.32, WOOD);
    world.addObstacle(x, z, 0.8);
  }
  for (const { x, z } of along(PALMS, 26, 16)) {
    const y = world.heightAt(x, z) + LIFT;
    lathe(m, x, z, [[0.18, y], [0.12, y + 0.4], [0.07, y + 0.7], [0.06, y + 4.4], [0.22, y + 4.5], [0.22, y + 4.9], [0, y + 5]], 8, IRON);
    world.addObstacle(x, z, 0.3);
  }
  const group = new THREE.Group();
  group.name = 'Calle Pedro Martín Zermeño';
  group.add(
    new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })),
    new THREE.Mesh(walk.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })),
  );
  return group;
}
