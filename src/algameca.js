// La Algameca Chica: el poblado de casetas en la desembocadura de la rambla de Benipila. OSM lo dibuja como
// manzanas enteras de 10 m de alto; aquí cada manzana se llena de casetas bajas de una planta, encaladas o
// pintadas de colores, con tejado de chapa, y en el caño quedan barcas amarradas. El reparto de las casetas
// dentro de cada manzana es aproximado; las manzanas siguen siendo las de OSM, también para los choques.
import * as THREE from '../vendor/three.module.js';
import { box, cap, frame, mesher, noise } from './landmarks-kit.js';
import { pointInRing } from './world.js';

export const HUT_BLOCKS = ['w903413610', 'w903413611', 'w903413612', 'w903413614', 'w903413616', 'w903413617',
  'w903413618', 'w903413619', 'w903413620', 'w903413622', 'w903413623'];
const WALLS = ['#f2efe6', '#e9e4d6', '#9cc3d5', '#e8c98a', '#e3a89a', '#b9d1a3', '#f0dc8c', '#d7d2c8', '#7fa8c9', '#f2efe6'];
const ROOFS = ['#9a9c9e', '#a4653d', '#8a8f93', '#b7b2a8'];
// Puntos del caño donde se amarran las barcas (entre las dos orillas de la costa de OSM).
const MOORINGS = [[-1425, 1200, 0.35], [-1404, 1236, 0.4], [-1388, 1268, 0.45], [-1376, 1298, 0.6], [-1352, 1334, 0.7], [-1330, 1362, 0.8]];

// Espigón de la estación naval de la Algameca Grande, por la costa de OSM (vía 276629011): cara exterior al sur,
// con escollera de bloques, y cara interior de muelle hacia la dársena. El muro de abrigo (espaldón) va por el
// lado de mar. Los bloques se reparten con ruido determinista; su tamaño, a ojo.
const BREAKWATER_OUT = [[-2080, 1842], [-2039, 1833], [-1848, 1814], [-1822, 1823], [-1802, 1820], [-1791, 1810], [-1789, 1801]];
const BREAKWATER_IN = [[-1794, 1797], [-1807, 1784], [-1821, 1785], [-2040, 1807]];

function buildBreakwater(m, world) {
  const g = (x, z) => world.heightAt(x, z);
  const walk = (line, fn) => {
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      // En la costa de OSM la tierra queda a la izquierda: el mar, a (-dz, dx).
      fn(a, u, [-u[1], u[0]], len);
    }
  };
  // Explanada de hormigón del espigón: el relieve de 10 m solo da una loma, aquí queda plana a 2,6 m.
  cap(m, [...BREAKWATER_OUT, ...BREAKWATER_IN], 2.6, '#cfcabe');
  walk(BREAKWATER_OUT, (a, u, sea, len) => {
    const f = frame(a, u, sea);
    const top = 2.6;
    // Espaldón: muro de hormigón de 2,4 m a 3 m tierra adentro del borde.
    box(m, f, 0, len, top - 0.5, top + 2.4, -4.2, -3, '#c9c4b8');
    for (let s = 0; s < len; s += 1.6) world.addObstacle(...f.at(s, 0, -3.6).filter((_, k) => k !== 1), 0.9);
    // Escollera: dos o tres hileras de bloques cúbicos que bajan hasta el agua.
    for (let s = 0; s < len; s += 2.1) {
      for (let row = 0; row < 3; row++) {
        const n = noise(a[0] + s * 3.1, a[1] + row * 7.7);
        const t = -2 + row * 2.4 + n * 0.8;
        const y = top - 0.6 - row * 1.3;
        const size = 1.6 + n * 0.6;
        box(m, f, s + n * 0.5, s + n * 0.5 + size, y - size, y, t, t + size, ['#9d988d', '#b1ac9f', '#8c877d'][Math.floor(n * 3)]);
      }
    }
  });
  walk(BREAKWATER_IN, (a, u, sea, len) => {
    const f = frame(a, u, sea);
    // Cantil del muelle: cara de hormigón hasta el agua y bordillo con norays.
    box(m, f, 0, len, -1.5, 2.6, 0, 0.6, '#bdb7aa');
    for (let s = 6; s < len; s += 12) box(m, f, s - 0.25, s + 0.25, 2.6, 3.1, -0.6, -0.1, '#3d3f42');
  });
}

export function algamecaBuildings(world) {
  const want = new Set(HUT_BLOCKS);
  return world.data.buildings.flatMap((b, i) => (want.has(b.id) ? [i] : []));
}

export function buildAlgameca(world) {
  const group = new THREE.Group();
  group.name = 'Algameca Chica';
  const m = mesher(1);
  const g = (x, z) => world.heightAt(x, z);
  let huts = 0;
  for (const index of algamecaBuildings(world)) {
    const ring = world.data.buildings[index].p;
    // Rejilla de casetas alineada con el lado más largo de la manzana.
    let best = [ring[0], ring[1]];
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > Math.hypot(best[1][0] - best[0][0], best[1][1] - best[0][1])) best = [a, b];
    }
    const len = Math.hypot(best[1][0] - best[0][0], best[1][1] - best[0][1]);
    const u = [(best[1][0] - best[0][0]) / len, (best[1][1] - best[0][1]) / len];
    const v = [-u[1], u[0]];
    const proj = ring.map((p) => [(p[0] - best[0][0]) * u[0] + (p[1] - best[0][1]) * u[1], (p[0] - best[0][0]) * v[0] + (p[1] - best[0][1]) * v[1]]);
    const [s0, s1] = [Math.min(...proj.map((p) => p[0])), Math.max(...proj.map((p) => p[0]))];
    const [t0, t1] = [Math.min(...proj.map((p) => p[1])), Math.max(...proj.map((p) => p[1]))];
    const PITCH = 5.2;
    for (let s = s0 + 0.4; s + 3 <= s1; s += PITCH) {
      for (let t = t0 + 0.4; t + 3 <= t1; t += PITCH) {
        const n = noise(best[0][0] + s * 1.7, best[0][1] + t * 2.3);
        const w = 3.4 + (n % 0.13) * 10, d = 3.2 + ((n * 7) % 0.15) * 10;
        const corners = [[s, t], [s + w, t], [s + w, t + d], [s, t + d]].map(([a, b]) => [best[0][0] + u[0] * a + v[0] * b, best[0][1] + u[1] * a + v[1] * b]);
        if (!corners.every(([x, z]) => pointInRing(x, z, ring)) || corners.some(([x, z]) => g(x, z) < 0.2)) continue;
        // Ni un palmo sobre la pista: se mira toda la planta (con medio metro de margen), no solo las esquinas.
        let onTrack = false;
        for (let a = -0.5; a <= w + 0.5 && !onTrack; a += 0.75) for (let b = -0.5; b <= d + 0.5 && !onTrack; b += 0.75) {
          onTrack = world.onRoad(best[0][0] + u[0] * (s + a) + v[0] * (t + b), best[0][1] + u[1] * (s + a) + v[1] * (t + b));
        }
        if (onTrack) continue;
        const base = Math.min(...corners.map(([x, z]) => g(x, z))) - 0.3;
        const h = 2.6 + ((n * 13) % 1) * 1.4;
        const f = frame(corners[0], u, v);
        const k = Math.floor(((n * 31) % 1) * WALLS.length);
        box(m, f, 0, w, base, base + h + 0.3, 0, d, WALLS[k]);
        // Tejado de chapa con algo de vuelo y una puerta oscura en el frente.
        box(m, f, -0.25, w + 0.25, base + h + 0.3, base + h + 0.45, -0.25, d + 0.25, ROOFS[Math.floor(((n * 17) % 1) * ROOFS.length)]);
        box(m, f, w * 0.3, w * 0.3 + 0.9, base + 0.3, base + 2.3, -0.04, 0, '#4b3a2c');
        if (h > 3.2) box(m, f, w * 0.65, w * 0.65 + 0.8, base + 1.5, base + 2.3, -0.04, 0, '#3c4a55');
        huts++;
      }
    }
  }
  // Embarcaderos de tablas desde la orilla más cercana hasta cada barca, y la barca amarrada a su lado:
  // casco blanco con franja de color, solo donde hay agua.
  let jetties = 0;
  for (const [x, z, a] of MOORINGS) {
    if (g(x, z) > -1) continue;
    const across = [-Math.sin(a), Math.cos(a)];
    let bank = null;
    for (let d = 1; d < 30 && !bank; d += 0.5) {
      for (const sgn of [1, -1]) {
        const q = [x + across[0] * d * sgn, z + across[1] * d * sgn];
        if (g(q[0], q[1]) > 0.3) { bank = { d, sgn }; break; }
      }
    }
    if (bank) {
      const j = frame([x, z], [across[0] * bank.sgn, across[1] * bank.sgn], [Math.cos(a), Math.sin(a)]);
      // s: de la barca a la orilla; t: a lo largo del caño. Tablero a 0,8 m sobre el agua, pilotes cada 2,5 m.
      box(m, j, -0.6, bank.d + 1.5, 0.75, 0.9, 1.1, 2.7, '#8a6a4a');
      for (let s = -0.4; s <= bank.d + 0.5; s += 2.5) for (const t of [1.2, 2.6]) box(m, j, s - 0.09, s + 0.09, -1.5, 0.78, t - 0.09, t + 0.09, '#5e4632');
      jetties++;
    }
    const f = frame([x, z], [Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]);
    box(m, f, -2.4, 2.4, -0.3, 0.45, -0.85, 0.85, '#f4f2ec');
    box(m, f, -2.4, 2.4, 0.45, 0.6, -0.9, 0.9, ['#2f6fa8', '#b8442f', '#3f8a5a'][Math.round((x * 7) % 3 + 3) % 3]);
    box(m, f, -0.6, 0.6, 0.6, 1.3, -0.5, 0.5, '#d8d3c6');
  }
  buildBreakwater(m, world);
  group.userData.huts = huts;
  group.userData.jetties = jetties;
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })), { name: 'casetas' }));
  return group;
}
