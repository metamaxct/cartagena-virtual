// Edificios históricos y patrimoniales del centro de Cartagena con modelo propio, sobre sus huellas del
// mapa. Formas aproximadas a partir de fotos de Wikimedia Commons (raw/photos/historic, ninguna imagen
// va en el juego). Cada constructor dice al principio de qué foto sale y qué es inventado.
import * as THREE from '../vendor/three.module.js';
import { SEA_LIMIT, pointInRing } from './world.js';
import { mesher, quad, frame, edgesOf, inset, centroid, ringDistance, wall, box, slab, arch, disc, opening, cap, lathe, pitched, noise, textures } from './landmarks-kit.js';

// Edificios por su identificador de OpenStreetMap (los índices de data.buildings no cambian nunca,
// pero así el código sigue valiendo si cambia el recuadro).
export const HISTORIC_IDS = {
  antiguones: 'r399403', // Cuartel de Antiguones
  autopsias: 'w48683508', // Pabellón de Autopsias del Hospital de Marina
  artilleria: 'r1174403', // Parque de Artillería, hoy Museo Histórico Militar
  estacion: 'w901154205', // Estación de ferrocarril (sin nombre en OSM)
  guardiamarinas: 'r399402', // Escuela de Guardiamarinas (Servicios Generales de la Armada)
  portada: 'w223279312', // Antigua Portada CIM (Portada de Aranguren, 1910)
  asamblea: 'w279395882', // Asamblea Regional de Murcia
  capitania: 'w49261231', // Capitanía Marítima de Cartagena
  cofradia: 'w49261242', // Cofradía de Pescadores y Lonja de Pescado
  regatas: 'w49261223', // Real Club de Regatas de Cartagena (nuevo edificio del puerto deportivo)
  regatasAntiguo: 'w49261215', // Antiguo Club de Regatas (Mario Spottorno, 1912), en el muelle de Alfonso XII
  cuartel: 'w1343824576', // Cuartel de la Guardia Civil
  obras: 'w49261212', // Autoridad Portuaria, antiguo edificio de la Junta de Obras del Puerto (1926)
  turismo: 'w226000077', // Oficina de Turismo de las Puertas de San José
};

// Sólo se marcan sólidos los que ninguna calzada del mapa pisa.
const SOLID = ['antiguones', 'autopsias', 'obras', 'artilleria', 'estacion', 'guardiamarinas', 'portada', 'asamblea', 'capitania', 'cofradia', 'regatas', 'cuartel'];

// Contorno exterior simplificado de Antiguones (los dos salientes redondos van aparte).
export const ANTIGUONES = {
  outer: [[596.1, -97.6], [593.3, -126.7], [587.1, -195.6], [584.6, -224.9], [521.8, -218.8], [534, -92.3]],
  turrets: [[598.4, -123.7, 3.7], [592.6, -199.5, 3.2]],
};

const indexOf = (world, id) => world.data.buildings.findIndex((b) => b.id === id);
const buildingOf = (world, key) => world.data.buildings[indexOf(world, HISTORIC_IDS[key])];
export const historicBuildings = (world) => new Set(Object.values(HISTORIC_IDS).map((id) => indexOf(world, id)).filter((i) => i >= 0));

// Los contornos que de verdad se levantan (algunos se retranquean o se simplifican), por clave.
export function historicShells(world) {
  const shells = historicRings(world);
  if (shells.antiguones) shells.antiguones = ANTIGUONES.outer;
  if (shells.obras) shells.obras = inset(shells.obras, 1);
  if (shells.turismo) shells.turismo = turismoShell(world);
  if (shells.regatasAntiguo) shells.regatasAntiguo = regatasShell(shells.regatasAntiguo);
  if (shells.estacion) {
    const P = shells.estacion;
    shells.estacion = [P[6], P[11], P[12], P[5], P[4], P[3], P[2], P[1], P[0], P[13], P[14], P[15]];
  }
  return shells;
}

// Las huellas del mapa de los edificios que se levantan, por clave.
export function historicRings(world) {
  return Object.fromEntries(Object.keys(HISTORIC_IDS).filter((k) => buildingOf(world, k)).map((k) => [k, buildingOf(world, k).p]));
}

export function solidHistoric(world) {
  for (const key of SOLID) {
    const b = buildingOf(world, key);
    if (b) b.solid = true;
  }
}

const ground = (world, x, z) => Math.max(world.heightAt(x, z), SEA_LIMIT);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const at = ([x, z], y) => [x, y, z];

// Alturas del suelo cada metro a lo largo del contorno y en su interior.
function soil(world, ring, holes = []) {
  const pts = ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    return Array.from({ length: n }, (_, k) => mix(a, b, k / n));
  });
  for (const h of holes) h.forEach((a, i) => { const b = h[(i + 1) % h.length]; const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k < n; k++) pts.push(mix(a, b, k / n)); });
  return pts.map(([x, z]) => ground(world, x, z));
}
const lowest = (world, ring, holes) => Math.min(...soil(world, ring, holes)) - 0.5;
const highest = (world, ring, holes) => Math.max(...soil(world, ring, holes));

// Frente de a hacia b, con t hacia el lado contrario al punto `inside`.
function face(a, b, inside) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  let out = [along[1], -along[0]];
  if ((inside[0] - a[0]) * out[0] + (inside[1] - a[1]) * out[1] > 0) out = [-out[0], -out[1]];
  return { f: frame(a, along, out), len, out };
}
const plan = (f, s, t) => {
  const p = f.at(s, 0, t);
  return [p[0], p[2]];
};

// Centros repartidos a lo ancho de un paño.
function bays(len, every, margin = 0) {
  const n = Math.max(1, Math.floor((len - margin * 2) / every));
  return Array.from({ length: n }, (_, i) => margin + ((i + 0.5) * (len - margin * 2)) / n);
}

function walls(m, ring, y0, y1, col) {
  for (const e of edgesOf(ring)) wall(m, e.f, 0, e.len, y0, y1, col);
}

// Hueco con su recercado.
function hueco(m, f, s, w, y0, y1, glass, trim, arched = false, t = 0, side = 1) {
  opening(m, f, s - w / 2 - 0.16, s + w / 2 + 0.16, y0 - 0.12, y1 + 0.16, t + side * 0.04, trim, arched);
  opening(m, f, s - w / 2, s + w / 2, y0, y1, t + side * 0.07, glass, arched);
}

// Reja: barrotes verticales sobre un hueco.
function grille(m, f, s, w, y0, y1, t, col, step = 0.22) {
  for (let u = -w / 2 + step / 2; u < w / 2; u += step) wall(m, f, s + u - 0.018, s + u + 0.018, y0, y1, col, t);
}

// Tejado de faldones sobre un contorno convexo: cada paso es [fracción de la planta, altura sobre y].
function hip(m, ring, y, steps, col, [cx, cz] = centroid(ring), fill = true) {
  const at2 = (k, dy) => ring.map(([x, z]) => at([cx + (x - cx) * k, cz + (z - cz) * k], y + dy));
  const rings = [at2(1, 0), ...steps.map(([k, dy]) => at2(k, dy))];
  for (let r = 0; r < rings.length - 1; r++) {
    rings[r].forEach((a, i) => {
      const j = (i + 1) % ring.length;
      quad(m, a, rings[r][j], rings[r + 1][j], rings[r + 1][i], col);
    });
  }
  const top = rings.at(-1);
  if (fill && steps.at(-1)[0] > 0.02) for (let i = 1; i < top.length - 1; i++) m.tri(top[0], top[i], top[i + 1], col);
}

const CREAM = '#e3d8bf';
const PALE = '#efe8d6';
const GRANITE = '#a79d8d';
const GLASS = '#34454e';
const HOLE = '#2b241d';
const IRON = '#2a2e31';
const TILE = '#b0674c';

// ---------------------------------------------------------------------------------------------------
// Cuartel de Antiguones (1785-1790), hoy de la Universidad Politécnica: cuatro crujías de tres plantas
// en torno a un patio, zócalo de sillería con talud, paños crema con ventanas pequeñas en tres filas,
// remate de cornisa y dos garitas redondas al este. Fotos antigones-1 y antigones-2 (P4K1T0, CC BY-SA 4.0).
// Aproximado: la altura, el reparto de ventanas y los tejados bajos; no se ve la cubierta de vidrio del
// patio ni la portada del lado de la ciudad. Inventadas las crujías interiores del patio.
function antiguones({ world, m: { plain, ashlar, tile } }) {
  const building = buildingOf(world, 'antiguones');
  const hole = building.holes?.[0] ?? [];
  const ring = ANTIGUONES.outer;
  const base = lowest(world, building.p);
  const deck = Math.max(...soil(world, building.p, [hole])) + 0.6; // plataforma sobre la que se alza el cuartel
  const sill = deck + 1.2;
  const top = deck + 13.2;
  const cx = centroid(ring);

  for (const e of edgesOf(ring)) {
    const { f, len } = e;
    // Zócalo con talud: sillería hasta la plataforma y paño más oscuro que se retranquea.
    wall(ashlar, f, 0, len, base, deck, GRANITE);
    quad(plain, f.at(0, deck, 0), f.at(len, deck, 0), f.at(len, deck, -0.3), f.at(0, deck, -0.3), PALE);
    wall(plain, f, 0, len, deck, top, CREAM, -0.3);
    box(plain, f, 0, len, deck + 0.0, deck + 0.35, -0.3, 0.45, PALE);
    // Cornisa y antepecho.
    box(plain, f, 0, len, top - 0.7, top, -0.3, 0.55, PALE);
    box(plain, f, 0, len, top, top + 0.7, -0.3, 0.1, CREAM);
    // Bandas de planta.
    for (const y of [deck + 4.8, deck + 8.9]) box(plain, f, 0, len, y, y + 0.2, -0.3, 0.12, PALE);
    // Pilastras cada 18 m aproximadamente.
    for (const s of bays(len, 18, 0).map((v, i, a) => (i ? (v + a[i - 1]) / 2 : 0)).slice(1)) box(plain, f, s - 0.4, s + 0.4, deck, top - 0.7, -0.3, 0.2, PALE);
    for (const s of [0.4, len - 0.4]) box(plain, f, s - 0.4, s + 0.4, deck, top - 0.7, -0.3, 0.2, PALE);
    // Ventanas: tres filas de huecos estrechos con recercado.
    for (const s of bays(len, 4.2, 1.2)) {
      for (const [y, h] of [[deck + 1.3, 2.1], [deck + 5.4, 2.2], [deck + 9.5, 2.2]]) hueco(plain, f, s, 1.1, y, y + h, GLASS, PALE, false, -0.3);
    }
  }
  // La puerta principal, al lado del oeste de la ciudad: portón con dintel y escudo.
  const west = face(ring[4], ring[5], [560, -160]);
  hueco(plain, west.f, west.len / 2, 3, deck, deck + 3.8, '#3d2f26', PALE, true, -0.3);
  box(plain, west.f, west.len / 2 - 2.2, west.len / 2 + 2.2, deck + 4.2, deck + 4.55, -0.3, 0.6, PALE);

  // Plataforma del tejado: faldón bajo de teja hacia fuera y azotea al centro.
  const k = 0.84;
  hip(tile, ring, top, [[0.9, 1.4], [k, 1.9]], TILE, cx, false);
  const inner = ring.map(([x, z]) => [cx[0] + (x - cx[0]) * k, cx[1] + (z - cx[1]) * k]);
  const faces = THREE.ShapeUtils.triangulateShape(inner.map(([x, z]) => new THREE.Vector2(x, z)), [hole.map(([x, z]) => new THREE.Vector2(x, z))]);
  const pts = [...inner, ...hole];
  for (const [i, j, l] of faces) tile.tri(...[i, j, l].map((n) => at(pts[n], top + 1.9)), '#b4705a');
  // Patio: suelo y paños interiores.
  for (const e of edgesOf(hole)) {
    wall(plain, e.f, 0, e.len, deck, top + 1.9, CREAM);
    box(plain, e.f, 0, e.len, top + 1.4, top + 1.9, -0.2, 0.3, PALE);
    for (const s of bays(e.len, 4.4, 1)) {
      for (const [y, h] of [[deck + 1.3, 2.1], [deck + 5.4, 2.2], [deck + 9.5, 2.2]]) hueco(plain, e.f, s, 1.1, y, y + h, GLASS, PALE, false, 0, -1);
    }
  }
  cap(plain, hole, deck, '#bfb398');

  // Las dos garitas redondas del este.
  for (const [x, z, r] of ANTIGUONES.turrets) {
    lathe(ashlar, x, z, [[r, base], [r, deck], [r - 0.3, deck + 0.01]], 14, GRANITE);
    lathe(plain, x, z, [[r - 0.3, deck], [r - 0.3, top - 0.7], [r + 0.1, top - 0.7], [r + 0.1, top + 0.1], [r - 0.1, top + 0.1], [r - 0.1, top + 0.8]], 14, CREAM);
    lathe(plain, x, z, [[r - 0.1, top + 0.8], [0, top + 0.8]], 14, '#b9ae9c');
    for (const th of [-0.9, -0.3, 0.3, 0.9]) {
      const out = [Math.cos(th), Math.sin(th)];
      const f = frame([x, z], [-out[1], out[0]], out);
      for (const y of [deck + 2.4, deck + 6.5, deck + 10.5]) hueco(plain, f, 0, 0.9, y, y + 2, GLASS, PALE, false, r - 0.25);
    }
  }
}

// ---------------------------------------------------------------------------------------------------
// Pabellón de Autopsias del antiguo Hospital de Marina: sala hexagonal de mampostería con pilastras
// de ladrillo en las esquinas, ventanas altas enrejadas y cúpula de teja a seis aguas con remate de
// piedra. Foto autopsias-1 (Wikimedia Commons). Aproximado: la altura; las caras ocultas.
function autopsias({ world, m: { plain, rubble, brick, tile } }) {
  const ring = buildingOf(world, 'autopsias').p;
  const base = lowest(world, ring);
  const floor = highest(world, ring) + 0.15;
  const top = floor + 7.4;
  const edges = edgesOf(ring);
  const RUBBLE = '#b7996f';
  const BRICK = '#d6b685';
  for (const e of edges) {
    const { f, len } = e;
    wall(rubble, f, 0, len, base, top, RUBBLE);
    wall(plain, f, 0, len, base, floor + 0.7, '#a99f91', 0.04);
    // Pilastras de ladrillo en las esquinas y cornisa escalonada.
    for (const s of [0.4, len - 0.4]) box(brick, f, s - 0.4, s + 0.4, base, top, -0.2, 0.1, BRICK);
    box(brick, f, 0, len, top - 0.35, top, -0.3, 0.25, BRICK);
    box(brick, f, 0, len, top, top + 0.2, -0.45, 0.45, BRICK);
    // Ventana alta con arco de ladrillo y reja en tres caras; hornacina ciega en las otras.
    const big = e.i === 0;
    const w = big ? 1.5 : 0.9;
    const y0 = floor + 2.2;
    const y1 = y0 + (big ? 3.1 : 2.8);
    opening(plain, f, len / 2 - w / 2 - 0.4, len / 2 + w / 2 + 0.4, y0 - 0.2, y1 + 0.3, 0.03, BRICK, true);
    opening(plain, f, len / 2 - w / 2, len / 2 + w / 2, y0, y1, 0.07, e.i < 4 ? HOLE : '#7a6c58', true);
    if (e.i < 4) grille(plain, f, len / 2, w, y0, y1 - w / 2, 0.1, IRON, 0.16);
  }
  // Cúpula de teja a seis aguas, algo abombada, y remate.
  const c = centroid(ring);
  const eave = ring.map(([x, z]) => [c[0] + (x - c[0]) * 1.1, c[1] + (z - c[1]) * 1.1]);
  hip(tile, eave, top + 0.2, [[0.97, 0.25], [0.8, 1.6], [0.6, 2.6], [0.36, 3.3], [0.14, 3.8]], '#b86e50', c);
  lathe(plain, c[0], c[1], [[0.3, top + 4], [0.4, top + 4.2], [0.25, top + 4.6], [0.35, top + 4.8], [0, top + 5.1]], 8, '#c9bfae');
  cap(plain, ring, top, '#a8a090');
}

// ---------------------------------------------------------------------------------------------------
// Parque de Artillería (siglo XVIII), hoy Museo Histórico Militar. Fotos de Commons «Fachada del Museo
// de Artillería» y «Museo de Artillería Patio de Armas Derecha/Izquierda» (Yaco Erisso, CC BY-SA 4.0) y
// vista aérea (solo mirada).
// - La entrada está en la fachada ESTE, a la plaza del General López Pinto (Puerta de la Serreta), según
//   Street View (solo mirado): dos plantas en revoco blanco, huecos rectos con recercado, rejas abajo y
//   antepechos de forja arriba; cuerpo central de sillería blanca almohadillada con la puerta
//   (arco rebajado), dos cañones hincados de pie como guardacantones, dos faroles, balcón sobre ménsulas
//   con dos ventanas, y en el pretil de ladrillo un remate escalonado con los dos cañones cruzados y el
//   rótulo PARQUE DE ARTILLERÍA.
// - Las otras fachadas (la de la calle del Parque, al sur, y las de poniente y norte) son de mampostería
//   vista con esquinas de sillar: ventanas bajas con arco rebajado recercado de ladrillo y reja, y huecos
//   rectos con marco de piedra arriba.
// - La puerta da a un zaguán abovedado que atraviesa la crujía hasta el Patio de Armas.
// - Patio: fábrica de piedra vista, arcos de medio punto en planta baja con carpintería verde a
//   cuadrícula (en el lado este, abiertos a una galería), ventanas rectas arriba, Capilla de Santa
//   Bárbara al fondo (norte), mástil con bandera, farolas, piezas de artillería, una estatua, palmeras
//   (en main.js, con artilleriaPalms) y parterres de grava a los lados del paso enlosado.
// - Cubierta de teja a dos aguas tras el pretil (se ve roja desde el aire).
// Aproximado: el reparto exacto de huecos, la posición de la puerta (centrada frente al patio), la
// altura de la capilla (se deja a dos plantas) y el rótulo, que va en bloques sin letras.
const ART = { OCHRE: '#ede6d4', WHITE: '#efe9dc', BRICK: '#c9a273', STONE: '#c4b397', DRESS: '#cbbb9c', GREEN: '#1f8a5c', ROOF: '#a9644a' };
const along = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const project = (a, b, p) => { const u = along(a, b); return (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]; };

// Vano con cuadrícula de carpintería (verde en el patio).
function grid(m, f, s, w, y0, y1, t, col, arched) {
  const r = w / 2;
  const spring = arched ? y1 - r : y1;
  for (const u of [-w / 4, 0, w / 4]) {
    const top = arched ? spring + Math.sqrt(Math.max(0, r * r - u * u)) - 0.05 : y1;
    wall(m, f, s + u - 0.04, s + u + 0.04, y0, top, col, t);
  }
  for (let y = y0 + 0.9; y < spring + (arched ? r * 0.7 : 0) - 0.2; y += 0.9) {
    const h = arched && y > spring ? Math.sqrt(Math.max(0, r * r - (y - spring) ** 2)) : r;
    wall(m, f, s - h + 0.05, s + h - 0.05, y - 0.04, y + 0.04, col, t);
  }
  box(m, f, s - r, s + r, y0, y0 + 0.12, t - 0.02, t + 0.02, col);
}

export const artilleriaPalms = (world) => {
  const b = buildingOf(world, 'artilleria');
  const h = b?.holes?.[0];
  if (!h) return [];
  // h[0]→h[1]: lado norte; h[1]→h[2]: este; h[2]→h[3]: sur; h[3]→h[0]: oeste.
  const out = [];
  for (const [side, [a, c]] of [[h[1], h[2]], [h[0], h[3]]].entries()) {
    for (let k = 0; k < 5; k++) {
      if (side === 0 && k === 2) continue; // delante del zaguán de la entrada (lado este)
      const p = mix(a, c, 0.14 + k * 0.18);
      const towards = mix(h[0], h[2], 0.5);
      const q = mix(p, towards, 0.2);
      out.push({ x: q[0], z: q[1], kind: k % 2 ? 'fan' : 'date', palm: true, scale: k % 2 ? 0.9 : 1.75 + 0.15 * noise(q[0], q[1]) });
    }
  }
  return out;
};

function artilleria({ world, m: { plain, brick, rubble, tile } }) {
  const building = buildingOf(world, 'artilleria');
  const ring = building.p;
  const hole = building.holes?.[0] ?? [];
  const base = lowest(world, ring, [hole]);
  const floor = highest(world, ring, [hole]) + 0.15;
  const mid = floor + 4.7;
  const eave = floor + 9.4;
  const { OCHRE, WHITE, BRICK, STONE, DRESS, GREEN, ROOF } = ART;
  const edges = edgesOf(ring);
  const front = edges[5];
  const EAST = new Set([4, 5, 6, 7]); // fachada revocada a la plaza
  const holeEdges = edgesOf(hole);
  const court = centroid(hole);
  // La puerta, frente al centro del patio (la proyección cae casi en la esquina con el tramo 6: se deja
  // sitio para el cuerpo central de 10 m).
  const door = Math.min(project(ring[5], ring[6], court), front.len - 6.5);
  const DW = 1.7;
  const DH = floor + 4.1;
  const bay = (m, f, s, w, y0, y1, trim, side = 1, t = 0) => hueco(m, f, s, w, y0, y1, GLASS, trim, false, t, side);

  edges.forEach((e, index) => {
    const { f, len } = e;
    const isFront = e === front;
    const stucco = EAST.has(index);
    // Paño, con el hueco de la puerta en la fachada.
    if (isFront) {
      wall(plain, f, 0, door - DW, base, eave, OCHRE);
      wall(plain, f, door + DW, len, base, eave, OCHRE);
      wall(plain, f, door - DW, door + DW, DH, eave, OCHRE);
      wall(plain, f, 0, door - DW, base, floor + 0.8, '#b9ad98', 0.04);
      wall(plain, f, door + DW, len, base, floor + 0.8, '#b9ad98', 0.04);
    } else if (stucco) {
      wall(plain, f, 0, len, base, eave, OCHRE);
      wall(plain, f, 0, len, base, floor + 0.8, '#b9ad98', 0.04);
    } else {
      // Mampostería vista con esquinas de sillar.
      wall(rubble, f, 0, len, base, eave, '#b59c78');
      for (const s0 of [0, len - 1.1]) box(plain, f, s0, s0 + 1.1, base, eave - 0.62, 0, 0.06, DRESS);
    }
    box(plain, f, 0, len, mid - 0.12, mid + 0.12, 0, 0.22, stucco ? WHITE : DRESS);
    box(plain, f, 0, len, eave - 0.5, eave, -0.2, 0.42, '#d8d3c8');
    box(plain, f, 0, len, eave - 0.62, eave - 0.5, 0, 0.3, WHITE);
    wall(brick, f, 0, len, eave, eave + 1.5, BRICK, -0.1);
    box(plain, f, 0, len, eave + 1.4, eave + 1.6, -0.2, 0.3, '#d8d3c8');
    if (len < 6) return;
    for (const s of bays(len, 5.2, 1.6)) {
      if (isFront && Math.abs(s - door) < 6.2) continue;
      if (!stucco) {
        // Abajo, arco rebajado con rosca de ladrillo y reja; arriba, hueco recto con marco de piedra.
        opening(plain, f, s - 0.8, s + 0.8, floor + 1.0, floor + 3.1, 0.02, GLASS, true);
        arch(plain, f, s, floor + 2.3, 0.8, 1.15, 0, 0.1, BRICK, 7);
        box(plain, f, s - 1.15, s - 0.8, floor + 0.9, floor + 2.3, 0, 0.1, BRICK);
        box(plain, f, s + 0.8, s + 1.15, floor + 0.9, floor + 2.3, 0, 0.1, BRICK);
        box(plain, f, s - 1.2, s + 1.2, floor + 0.78, floor + 0.92, 0, 0.18, DRESS);
        grille(plain, f, s, 1.6, floor + 1.0, floor + 2.9, 0.12, IRON, 0.15);
        bay(plain, f, s, 1.2, mid + 1.0, mid + 3.0, DRESS);
        continue;
      }
      bay(plain, f, s, 1.25, floor + 1.3, floor + 3.6, WHITE);
      box(plain, f, s - 0.85, s + 0.85, floor + 3.6, floor + 3.95, 0.02, 0.14, WHITE);
      grille(plain, f, s, 1.25, floor + 1.3, floor + 3.4, 0.14, IRON, 0.16);
      bay(plain, f, s, 1.25, mid + 0.9, mid + 3.4, WHITE);
      box(plain, f, s - 0.85, s + 0.85, mid + 3.4, mid + 3.75, 0.02, 0.14, WHITE);
      box(plain, f, s - 0.8, s + 0.8, mid + 0.85, mid + 0.92, 0, 0.32, '#d8d3c8');
      box(plain, f, s - 0.8, s + 0.8, mid + 1.8, mid + 1.85, 0.27, 0.32, IRON);
      grille(plain, f, s, 1.55, mid + 0.92, mid + 1.8, 0.3, IRON, 0.14);
    }
  });

  // Cuerpo central de la portada.
  {
    const { f } = front;
    const c = door;
    const L = c - 4.6, R = c + 4.6;
    box(plain, f, L, c - DW, base, eave - 0.62, 0, 0.3, WHITE);
    box(plain, f, c + DW, R, base, eave - 0.62, 0, 0.3, WHITE);
    box(plain, f, c - DW, c + DW, DH + 0.5, eave - 0.62, 0, 0.3, WHITE);
    for (let y = floor + 0.6; y < eave - 1; y += 0.62) {
      wall(plain, f, L - 0.01, c - DW - 0.02, y, y + 0.05, '#cfc8b8', 0.325);
      wall(plain, f, c + DW + 0.02, R + 0.01, y, y + 0.05, '#cfc8b8', 0.325);
      if (y > DH + 0.6) wall(plain, f, c - DW, c + DW, y, y + 0.05, '#cfc8b8', 0.325);
    }
    // Arco rebajado de la puerta, con dovelas.
    const seg = 7;
    for (let k = 0; k < seg; k++) {
      const a0 = Math.PI * (0.2 + (0.6 * k) / seg), a1 = Math.PI * (0.2 + (0.6 * (k + 1)) / seg);
      const R0 = DW / Math.cos(Math.PI * 0.2), yc = DH - Math.sin(Math.PI * 0.2) * R0;
      const p = (a, r) => [c - Math.cos(a) * r, yc + Math.sin(a) * r];
      const [q0, q1, q2, q3] = [p(a0, R0), p(a1, R0), p(a1, R0 + 0.5), p(a0, R0 + 0.5)];
      slab(plain, f, [q0, q1, q2, q3], 0.3, 0.36, k === 3 ? '#e6dfcf' : WHITE);
      slab(plain, f, [[q0[0], q0[1]], [q1[0], q1[1]], [q1[0], DH + 0.5], [q0[0], DH + 0.5]], 0.3, 0.3, WHITE);
    }
    // Jambas.
    box(plain, f, c - DW - 0.3, c - DW, base, DH, 0, 0.36, '#e6dfcf');
    box(plain, f, c + DW, c + DW + 0.3, base, DH, 0, 0.36, '#e6dfcf');
    // Cañones hincados y faroles.
    for (const d of [-1, 1]) {
      const [x, z] = plan(f, c + d * (DW + 0.75), 0.3);
      lathe(plain, x, z, [[0.24, base], [0.24, floor + 0.15], [0.19, floor + 0.3], [0.16, floor + 1.5], [0.2, floor + 1.6], [0.2, floor + 1.72], [0.12, floor + 1.82], [0, floor + 1.86]], 10, '#24272a');
      box(plain, f, c + d * (DW + 0.75) - 0.04, c + d * (DW + 0.75) + 0.04, floor + 3.3, floor + 3.36, 0.3, 0.5, IRON);
      box(plain, f, c + d * (DW + 0.75) - 0.15, c + d * (DW + 0.75) + 0.15, floor + 2.75, floor + 3.3, 0.36, 0.62, '#3a3a36');
      box(plain, f, c + d * (DW + 0.75) - 0.11, c + d * (DW + 0.75) + 0.11, floor + 2.82, floor + 3.22, 0.34, 0.64, '#f2e3b0');
    }
    // Balcón sobre ménsulas.
    box(plain, f, c - 3.1, c + 3.1, mid, mid + 0.25, 0.3, 0.68, WHITE);
    for (const d of [-2.6, -0.9, 0.9, 2.6]) box(plain, f, c + d - 0.16, c + d + 0.16, mid - 0.7, mid, 0.3, 0.62, '#e6dfcf');
    box(plain, f, c - 3.05, c + 3.05, mid + 1.2, mid + 1.26, 0.6, 0.66, IRON);
    grille(plain, f, c, 6.0, mid + 0.25, mid + 1.2, 0.63, IRON, 0.13);
    for (const d of [-1.25, 1.25]) {
      bay(plain, f, c + d, 1.0, mid + 0.25, mid + 3.3, '#f6f1e5', 1, 0.31);
      box(plain, f, c + d - 0.7, c + d + 0.7, mid + 3.3, mid + 3.6, 0.31, 0.44, '#f6f1e5');
    }
    // Remate escalonado del pretil con los cañones cruzados y el rótulo.
    slab(brick, f, [[c - 5, eave], [c + 5, eave], [c + 5, eave + 1.9], [c + 2.4, eave + 1.9], [c + 2.4, eave + 2.7], [c - 2.4, eave + 2.7], [c - 2.4, eave + 1.9], [c - 5, eave + 1.9]], -0.1, 0.2, BRICK);
    box(plain, f, c - 5.1, c + 5.1, eave + 1.85, eave + 2.0, -0.12, 0.28, '#d8d3c8');
    box(plain, f, c - 2.5, c + 2.5, eave + 2.62, eave + 2.75, -0.12, 0.28, '#d8d3c8');
    for (const d of [-1, 1]) {
      const y = eave + 2.25;
      quad(plain, f.at(c - 0.75, y - d * 0.32 - 0.06, 0.23), f.at(c + 0.75, y + d * 0.32 - 0.06, 0.23), f.at(c + 0.75, y + d * 0.32 + 0.06, 0.23), f.at(c - 0.75, y - d * 0.32 + 0.06, 0.23), '#2c2a28');
    }
    disc(plain, f, c, eave + 2.25, 0.1, 0.235, '#2c2a28', 8);
    const letters = 'PARQUE DE ARTILLERIA';
    letters.split('').forEach((ch, i) => {
      if (ch === ' ') return;
      const s = c - 3.6 + (i * 7.2) / (letters.length - 1);
      box(plain, f, s - 0.12, s + 0.12, eave + 1.0, eave + 1.38, 0.2, 0.24, '#2c2a28');
    });
  }

  // Zaguán abovedado hasta el patio.
  const doorPt = plan(front.f, door, 0);
  const courtS = project(hole[1], hole[2], doorPt);
  {
    const { f } = front;
    const back = holeEdges[1];
    // Profundidad: del umbral a la fachada del patio, siguiendo -t.
    const [bx, bz] = plan(back.f, courtS, 0);
    const depth = Math.hypot(bx - doorPt[0], bz - doorPt[1]);
    const T = -depth;
    for (const d of [-1, 1]) {
      const s = door + d * DW;
      quad(plain, f.at(s, floor, 0), f.at(s, floor, T), f.at(s, DH, T), f.at(s, DH, 0), '#d9cfb8');
    }
    const seg = 8;
    for (let k = 0; k < seg; k++) {
      const a0 = (k / seg) * Math.PI, a1 = ((k + 1) / seg) * Math.PI;
      const P = (a, t) => f.at(door - Math.cos(a) * DW, DH - 0.6 + Math.sin(a) * 0.6, t);
      quad(plain, P(a0, 0), P(a1, 0), P(a1, T), P(a0, T), k % 2 ? '#cbbf9f' : '#d4c9ab');
    }
    quad(plain, f.at(door - DW, floor + 0.02, 0.3), f.at(door + DW, floor + 0.02, 0.3), f.at(door + DW, floor + 0.02, T), f.at(door - DW, floor + 0.02, T), '#bdb3a0');
    box(plain, f, door - DW - 0.02, door - DW + 0.1, floor, DH - 0.6, -0.4, -2.2, '#5b3a24');
    box(plain, f, door + DW - 0.1, door + DW + 0.02, floor, DH - 0.6, -0.4, -2.2, '#5b3a24');
  }

  // Cubierta: faldones de teja desde los aleros del patio y del pretil, y el plano alto.
  cap(tile, ring, eave + 2.7, ROOF, [hole]);
  for (const e of holeEdges) box(tile, e.f, -0.6, e.len + 0.6, eave, eave + 0.12, -0.6, 0.2, ROOF);
  for (const e of holeEdges) quad(tile, e.f.at(-0.6, eave + 0.12, -0.6), e.f.at(e.len + 0.6, eave + 0.12, -0.6), e.f.at(e.len + 3.5, eave + 2.7, 3.5), e.f.at(-3.5, eave + 2.7, 3.5), ROOF);
  for (const e of edges) quad(tile, e.f.at(0, eave + 1.6, -0.35), e.f.at(e.len, eave + 1.6, -0.35), e.f.at(e.len, eave + 2.7, -2.0), e.f.at(0, eave + 2.7, -2.0), '#9c5c44');

  // Patio de Armas: piedra vista, arcos verdes abajo y ventanas arriba.
  holeEdges.forEach((e, i) => {
    const { f, len } = e;
    const open = i === 1; // galería abierta al este
    const isChapel = i === 0;
    const gaps = i === 1 ? [[courtS - DW, courtS + DW]] : [];
    const runs = gaps.length ? [[0, gaps[0][0]], [gaps[0][1], len]] : [[0, len]];
    for (const [a, b] of runs) wall(rubble, f, a, b, floor - 0.2, eave, STONE);
    if (gaps.length) wall(rubble, f, gaps[0][0], gaps[0][1], DH, eave, STONE);
    box(plain, f, 0, len, mid - 0.15, mid + 0.1, -0.22, 0, DRESS);
    box(plain, f, 0, len, eave - 0.45, eave - 0.05, -0.35, 0, DRESS);
    box(plain, f, 0, len, floor - 0.2, floor + 0.5, -0.08, 0, '#8f826e');
    const spots = bays(len, isChapel ? 6 : 4.8, 1.2).filter((s) => !gaps.some(([a, b]) => s > a - 2 && s < b + 2));
    for (const s of spots) {
      const w = isChapel ? 3.6 : 2.8;
      arch(plain, f, s, floor + 4.0 - w / 2, w / 2, w / 2 + 0.45, -0.02, -0.12, DRESS, 9);
      box(plain, f, s - w / 2 - 0.3, s - w / 2, floor, floor + 4.0 - w / 2, -0.12, -0.02, DRESS);
      box(plain, f, s + w / 2, s + w / 2 + 0.3, floor, floor + 4.0 - w / 2, -0.12, -0.02, DRESS);
      opening(plain, f, s - w / 2, s + w / 2, floor, floor + 4.0, -0.05, open ? '#1d1a16' : GLASS, true);
      if (!open) grid(plain, f, s, w, floor, floor + 4.0, -0.08, GREEN, true);
      if (!isChapel) {
        hueco(plain, f, s, 1.6, mid + 1.0, mid + 2.9, GLASS, DRESS, false, 0, -1);
        grid(plain, f, s, 1.6, mid + 1.0, mid + 2.9, -0.1, GREEN, false);
      }
    }
    if (isChapel) {
      // Rótulo de la capilla sobre el arco central.
      const c = len / 2;
      for (let k = 0; k < 16; k++) box(plain, f, c - 2.6 + k * 0.34, c - 2.42 + k * 0.34, floor + 4.6, floor + 4.9, -0.16, -0.12, '#3a2f26');
      for (const s of bays(len, 4.8, 1.2)) {
        hueco(plain, f, s, 1.6, mid + 1.0, mid + 2.9, GLASS, DRESS, false, 0, -1);
        grid(plain, f, s, 1.6, mid + 1.0, mid + 2.9, -0.1, GREEN, false);
      }
    }
  });

  // Suelo: paso enlosado en el eje y grava a los lados.
  cap(plain, hole, floor + 0.02, '#d8d0bf');
  {
    const k = 0.24;
    const west = [hole[3], hole[0], mix(hole[0], hole[1], k), mix(hole[3], hole[2], k)];
    // La franja de grava del este se corta delante del zaguán.
    const len1 = holeEdges[1].len;
    const P = (u) => mix(hole[1], hole[2], u);
    const Q = (u) => mix(mix(hole[0], hole[1], 1 - k), mix(hole[3], hole[2], 1 - k), u);
    const a = (courtS - DW - 0.8) / len1, b = (courtS + DW + 0.8) / len1;
    const east = [[Q(a), Q(0), P(0), P(a)], [Q(1), Q(b), P(b), P(1)]];
    for (const g of [west, ...east]) {
      cap(plain, g, floor + 0.14, '#b8b3a6');
      for (const ed of edgesOf(g)) box(plain, ed.f, 0, ed.len, floor, floor + 0.2, -0.12, 0, '#9d968a');
    }
  }
  // Mástil, farolas, piezas y estatua.
  const N = holeEdges[0];
  {
    const [x, z] = plan(N.f, N.len / 2, -5.5);
    lathe(plain, x, z, [[0.5, floor], [0.5, floor + 0.4], [0.09, floor + 0.4], [0.06, floor + 11], [0.1, floor + 11.1], [0, floor + 11.25]], 8, '#d9d9d6');
    const u = along(hole[0], hole[1]);
    const F = frame([x, z], u, [u[1], -u[0]]);
    for (const [k, col] of [[0, '#c4161c'], [1, '#f1bf00'], [2, '#f1bf00'], [3, '#c4161c']]) {
      const y0 = floor + 10.9 - (k + 1) * 0.4, y1 = floor + 10.9 - k * 0.4;
      quad(plain, F.at(0.08, y0, 0), F.at(2.4, y0, 0), F.at(2.4, y1, 0), F.at(0.08, y1, 0), col);
    }
  }
  for (const [e, ss, tt] of [[holeEdges[1], [0.25, 0.75], -2.6], [holeEdges[3], [0.25, 0.75], -2.6]]) {
    for (const u of ss) {
      const [x, z] = plan(e.f, e.len * u, tt);
      lathe(plain, x, z, [[0.16, floor], [0.1, floor + 0.3], [0.06, floor + 3.3], [0.16, floor + 3.4], [0.2, floor + 3.8], [0.12, floor + 4.0], [0, floor + 4.15]], 8, '#25292b');
    }
  }
  {
    const W3 = holeEdges[3];
    for (const k of [0.4, 0.62]) {
      const s = W3.len * k;
      const u = along(hole[3], hole[0]);
      const g = frame(plan(W3.f, s, -4.6), [u[1], -u[0]], u);
      for (const d of [-0.8, 0.8]) disc(plain, g, 0, floor + 0.62, 0.6, d, '#3d3a34', 10);
      box(plain, g, -0.3, 0.3, floor + 0.55, floor + 0.85, -0.75, 0.75, '#5a5e55');
      box(plain, g, 0.2, 2.6, floor + 0.95, floor + 1.2, -0.12, 0.12, '#4a4e47');
      box(plain, g, -1.8, -0.2, floor + 0.2, floor + 0.4, -0.1, 0.1, '#5a5e55');
    }
    const [x, z] = plan(W3.f, W3.len * 0.85, -1.6);
    lathe(plain, x, z, [[0.55, floor], [0.55, floor + 1.0], [0.45, floor + 1.05], [0.28, floor + 1.1], [0.3, floor + 1.9], [0.22, floor + 2.5], [0.14, floor + 2.6], [0.16, floor + 2.85], [0, floor + 2.95]], 10, '#6f6a5e');
  }
}

// ---------------------------------------------------------------------------------------------------
// Oficina de Turismo de las Puertas de San José: lo que queda de las puertas (bóvedas del siglo XVIII)
// rehabilitado como oficina, al pie de la Subida de San José. Foto de Commons «Puertas de San José»
// (P4K1T0, CC BY-SA 4.0) y vista aérea (solo mirada): edificio bajo y largo con la fachada al oeste;
// en el centro, un cuerpo de sillería con dos grandes arcos acristalados (en el primero, la puerta y el
// panel azul de información); al norte, un tramo revocado en crema con un arco alto y una puerta
// pequeña; al sur, un cuerpo más bajo de cristal oscuro con terraza y barandilla de vidrio, y la
// escalera exterior que sube a ella. Aproximado: el fondo (se dejan 8 m de los 15 de la huella del mapa,
// el resto es la explanada de detrás), las alturas y el reparto de los tramos.
// El extremo sur se recorta 2,7 m: por ahí pasa la senda peatonal del mapa.
export const TURISMO = { depth: 8, trim: 2.7 };
function turismoFrame(world) {
  const b = buildingOf(world, 'turismo');
  // b.p[2] es el extremo norte de la fachada oeste y b.p[3] el sur: s crece de sur a norte.
  const [, , N, S] = b.p;
  const full = Math.hypot(N[0] - S[0], N[1] - S[1]);
  const A = mix(S, N, TURISMO.trim / full);
  return { b, A, ...face(A, N, centroid(b.p)) };
}
export function turismoShell(world) {
  const { A, f, len } = turismoFrame(world);
  return [A, plan(f, len, 0), plan(f, len, -TURISMO.depth), plan(f, 0, -TURISMO.depth)];
}
function turismo({ world, m: { plain, ashlar, rubble } }) {
  const { f, len } = turismoFrame(world);
  const D = -TURISMO.depth;
  const shell = turismoShell(world);
  const base = Math.min(...shell.map(([x, z]) => ground(world, x, z))) - 0.5;
  const floor = Math.min(...[1, len / 2, len - 1].map((s) => ground(world, ...plan(f, s, 0.5)))) + 0.06;
  const top = floor + 6.9;
  const low = floor + 3.3;
  const CREAM = '#ecdcae', SAND = '#d3c39f', GL = '#5f7a70', FR = '#4a3a2c';
  const W0 = 4.8, W1 = 10.6, A1 = 24.2;
  // Fondo y testeros.
  const back = frame(plan(f, len, D), [-f.along[0], -f.along[1]], [-f.out[0], -f.out[1]]);
  wall(plain, back, 0, len - W1, base, top, CREAM);
  wall(plain, back, len - W1, len, base, low, CREAM);
  const north = frame(plan(f, len, 0), [-f.out[0], -f.out[1]], f.along);
  wall(plain, north, 0, -D, base, top, CREAM);
  box(plain, north, 0, -D, top - 0.4, top, 0, 0.12, '#f3e7c4');
  const southF = frame(plan(f, 0, D), f.out, [-f.along[0], -f.along[1]]);
  wall(rubble, southF, 0, -D - 2.8, base, low, '#a99a83');
  // Remates de cubierta.
  cap(plain, [plan(f, W1, 0.2), plan(f, len, 0.2), plan(f, len, D), plan(f, W1, D)], top, '#8f8c85');
  box(plain, f, W1, len, top - 0.45, top + 0.25, -0.1, 0.3, '#f3e7c4');
  box(plain, back, 0, len - W1, top - 0.45, top + 0.25, -0.1, 0.2, '#f3e7c4');
  // Tramo norte, revocado.
  wall(plain, f, A1, len, base, top, CREAM);
  wall(plain, f, A1, len, base, floor + 0.5, '#c9b98f', 0.03);
  box(plain, f, A1, len, floor + 5.1, floor + 5.3, 0, 0.12, '#f3e7c4');
  {
    const s = (A1 + len) / 2, w = 2.2;
    opening(plain, f, s - w / 2 - 0.45, s + w / 2 + 0.45, floor, floor + 4.9 + 0.45, 0.03, SAND, true);
    opening(plain, f, s - w / 2, s + w / 2, floor + 0.05, floor + 4.9, 0.06, GL, true);
    for (const u of [-0.4, 0.4]) wall(plain, f, s + u - 0.04, s + u + 0.04, floor + 0.05, floor + 4.6, FR, 0.08);
    wall(plain, f, s - w / 2, s + w / 2, floor + 2.9, floor + 3.0, FR, 0.08);
  }
  // Cuerpo de sillería con los dos arcos.
  wall(plain, f, W1, A1, floor + 6.0, top, CREAM, 0);
  box(ashlar, f, W1, A1, base, floor + 6.0, 0, 0.35, '#cbbd9b');
  for (const sc of [W1 + 3.4, W1 + 10.2]) {
    const r = 2.2, spring = floor + 3.5;
    // El vano se pinta delante del paño de sillería; la rosca, encima.
    opening(plain, f, sc - r, sc + r, floor + 0.02, spring + r, 0.37, GL, true);
    arch(plain, f, sc, spring, r, r + 0.5, 0.36, 0.42, '#d6c9a8', 10);
    for (const u of [-1.1, 0, 1.1]) {
      const h = spring + Math.sqrt(r * r - u * u) - 0.05;
      wall(plain, f, sc + u - 0.05, sc + u + 0.05, floor + 0.02, h, FR, 0.4);
    }
    wall(plain, f, sc - r, sc + r, spring - 0.95, spring - 0.85, FR, 0.4);
    box(plain, f, sc - r, sc + r, floor, floor + 0.1, 0.36, 0.44, FR);
  }
  // Puerta y panel de información en el primer arco.
  {
    const sc = W1 + 3.4;
    wall(plain, f, sc - 1.05, sc - 0.02, floor + 0.1, floor + 2.5, '#2f3a36', 0.41);
    wall(plain, f, sc + 0.02, sc + 1.05, floor + 0.1, floor + 2.5, '#2f3a36', 0.41);
    box(plain, f, sc + 1.2, sc + 2.0, floor + 0.9, floor + 2.3, 0.42, 0.5, '#1d5fae');
    disc(plain, f, sc + 1.6, floor + 2.0, 0.17, 0.51, '#ffffff', 10);
    box(plain, f, sc + 1.56, sc + 1.64, floor + 1.45, floor + 1.82, 0.5, 0.52, '#ffffff');
  }
  // Cuerpo bajo de cristal oscuro con terraza.
  wall(plain, f, W0, W1, base, floor, '#8f826e', -0.9);
  wall(plain, f, W0, W1, floor, low, '#273034', -0.9);
  for (let s = W0 + 1.2; s < W1; s += 1.2) wall(plain, f, s - 0.04, s + 0.04, floor, low, '#15191b', -0.85);
  wall(plain, f, W0, W1, floor + 2.3, floor + 2.38, '#15191b', -0.85);
  box(plain, f, W0 - 0.2, W1, low, low + 0.35, D, 0.15, '#d9d2c1');
  box(plain, f, 0, W0 - 0.2, low, low + 0.35, D, -2.8, '#d9d2c1');
  // Barandilla de vidrio sobre el frente de la terraza.
  for (const [s0, s1] of [[W0, W1]]) {
    wall(plain, f, s0, s1, low + 0.36, low + 1.4, '#a9c6c8', 0.08);
    box(plain, f, s0, s1, low + 1.36, low + 1.42, 0.04, 0.12, '#c7cbcc');
    for (let s = s0; s <= s1 + 0.01; s += 1.4) box(plain, f, s - 0.03, s + 0.03, low + 0.36, low + 1.4, 0.05, 0.11, '#c7cbcc');
  }
  // Escalera exterior al sur, de peldaños oscuros, y su muro de mampostería.
  wall(rubble, f, 0, W0, base, low, '#a99a83', -2.8);
  const steps = 12;
  for (let k = 0; k < steps; k++) {
    const s0 = 0.3 + (k * (W0 - 0.3)) / steps, s1 = 0.3 + ((k + 1) * (W0 - 0.3)) / steps;
    box(plain, f, s0, W0, base, floor + ((k + 1) * (low + 0.36 - floor)) / steps, -2.7, -0.4, k % 2 ? '#5b3b30' : '#63423a');
  }
  box(plain, f, 0, W0, base, floor + 0.1, -2.8, 0, '#8f826e');
  for (const t of [-0.45, -2.65]) {
    quad(plain, f.at(0.3, floor + 0.95, t), f.at(W0, low + 1.3, t), f.at(W0, low + 1.38, t), f.at(0.3, floor + 1.03, t), '#c7cbcc');
    for (let k = 0; k <= 3; k++) {
      const s = 0.4 + k * ((W0 - 0.6) / 3);
      const y = floor + ((s - 0.3) / (W0 - 0.3)) * (low + 0.36 - floor);
      box(plain, f, s - 0.03, s + 0.03, y, y + 1.0, t - 0.03, t + 0.03, '#c7cbcc');
    }
  }
  // Maceteros blancos con palmitos a lo largo de la fachada.
  for (const s of [W1 + 1.0, W1 + 6.3, W1 + 7.6, W1 + 13.1]) {
    box(plain, f, s - 0.3, s + 0.3, floor, floor + 0.55, 0.06, 0.64, '#f2f0ea');
    const [x, z] = plan(f, s, 0.35);
    lathe(plain, x, z, [[0.06, floor + 0.55], [0.24, floor + 0.95], [0.3, floor + 1.3], [0.18, floor + 1.6], [0, floor + 1.7]], 7, '#4f7b3d');
  }
}

// ---------------------------------------------------------------------------------------------------
// Estación de ferrocarril (1907, Marqués de Fuente el Sol; compañía MZA): revoco amarillo con
// recercados claros, gran arco central con vidriera y marquesina de cristal, reloj en el frontón,
// arcos abajo y ventanas con frontones y balconcillos arriba, y dos alas bajas hacia las vías. Fotos
// estacion-2 (Holmstad, CC BY-SA 4.0) y estacion-3 (Ricote, CC BY 2.0). Aproximado: reparto de huecos y
// alturas; la playa de vías y la marquesina se levantan aparte en rail-station.js.
function estacion({ world, m: { plain, brick, ashlar } }) {
  const outline = buildingOf(world, 'estacion').p;
  const P = outline;
  const base = lowest(world, outline);
  const floor = highest(world, outline) + 0.1;
  const BRICK = '#e8b84a'; // revoco amarillo de la fachada
  const STONE = '#f3ecd9';
  const GREEN = '#33483a';
  const top = floor + 11.4;
  const main = [P[6], P[11], P[12], P[5]];
  const front = face(P[6], P[11], [880, -552]);
  const { f, len } = front;
  const c = len / 2;
  // Cuerpo central: ladrillo, zócalo de piedra y cornisa.
  // Las tres puertas del pórtico quedan abiertas al vestíbulo (hueco hasta el arranque del arco).
  const DOORS = [-3.6, 0, 3.6].map((d) => [c + d - 1.1, c + d + 1.1]);
  const doorTop = floor + 3.3;
  for (const e of edgesOf(main)) {
    const isFront = e.i === 0;
    if (isFront) {
      let s0 = 0;
      for (const [a, b] of DOORS) {
        wall(plain, e.f, s0, a, base, top, BRICK);
        wall(plain, e.f, a, b, base, floor + 1.0, BRICK);
        wall(plain, e.f, a, b, doorTop, top, BRICK);
        s0 = b;
      }
      wall(plain, e.f, s0, e.len, base, top, BRICK);
    } else wall(plain, e.f, 0, e.len, base, top, BRICK);
    wall(ashlar, e.f, 0, e.len, base, floor + 1.0, '#cbbfa6', 0.04);
    box(plain, e.f, 0, e.len, floor + 5.5, floor + 5.85, -0.05, 0.3, STONE);
    box(plain, e.f, 0, e.len, top - 0.55, top, -0.1, 0.5, STONE);
    box(plain, e.f, 0, e.len, top, top + 0.15, -0.2, 0.4, STONE);
    box(plain, e.f, 0, e.len, top + 0.85, top + 1.0, -0.2, 0.4, STONE);
    for (let s = 0.3; s < e.len; s += 1.1) box(plain, e.f, s - 0.12, s + 0.12, top + 0.15, top + 0.85, -0.05, 0.3, '#efe4c6');
    if (isFront) continue;
    for (const s of bays(e.len, 4.4, 1.5)) {
      hueco(plain, e.f, s, 1.3, floor + 1.3, floor + 4.4, GREEN, STONE, true);
      hueco(plain, e.f, s, 1.2, floor + 6.9, floor + 9.6, GREEN, STONE, false);
    }
  }
  // Esquinas de piedra del frente.
  for (const s of [0.5, len - 0.5]) box(plain, f, s - 0.5, s + 0.5, floor + 1, top, -0.05, 0.3, STONE);
  // Planta baja: arcos de piedra con puertas verdes; el pórtico central, más grande.
  for (const s of bays(len, 4.4, 1.6)) {
    const gate = Math.abs(s - c) < 6.5;
    if (!gate) {
      opening(plain, f, s - 1.35, s + 1.35, floor + 0.9, floor + 4.9, 0.05, STONE, true);
      opening(plain, f, s - 1.05, s + 1.05, floor + 1.0, floor + 4.6, 0.09, GREEN, true);
      box(plain, f, s - 0.04, s + 0.04, floor + 1.0, floor + 3.4, 0.1, 0.13, '#1f2b23');
    }
    // Primera planta: balconcillo, ventana y frontón triangular.
    if (Math.abs(s - c) > 6.5) {
      box(plain, f, s - 1.15, s + 1.15, floor + 6.0, floor + 6.35, 0, 0.55, STONE);
      wall(plain, f, s - 1.1, s + 1.1, floor + 6.35, floor + 7.2, '#efe4c6', 0.5);
      box(plain, f, s - 1.15, s + 1.15, floor + 7.2, floor + 7.3, 0.1, 0.55, STONE);
      hueco(plain, f, s, 1.25, floor + 7.4, floor + 10.0, GREEN, '#f6efdc', true);
      slab(plain, f, [[s - 1.1, floor + 10.2], [s + 1.1, floor + 10.2], [s, floor + 10.9]], 0, 0.18, STONE);
    }
  }
  // Portal central: gran arco con vidriera, pilastras y frontón del reloj.
  box(plain, f, c - 5.5, c + 5.5, doorTop, top, 0, 0.3, STONE);
  for (const [a, b] of [[c - 5.5, DOORS[0][0]], [DOORS[0][1], DOORS[1][0]], [DOORS[1][1], DOORS[2][0]], [DOORS[2][1], c + 5.5]]) box(plain, f, a, b, floor + 1, doorTop, 0, 0.3, STONE);
  opening(plain, f, c - 4.2, c + 4.2, floor + 5.2, floor + 10.8, 0.35, '#f6efdc', true);
  opening(plain, f, c - 3.7, c + 3.7, floor + 5.2, floor + 10.5, 0.4, '#6e4b37', true);
  for (let u = -3.2; u <= 3.3; u += 0.8) wall(plain, f, c + u - 0.03, c + u + 0.03, floor + 5.2, floor + 9.6, '#3b2a20', 0.43);
  for (const d of [-3.6, 0, 3.6]) {
    // Recercado y montante acristalado sobre la puerta abierta; las hojas, abatidas hacia dentro.
    box(plain, f, c + d - 1.4, c + d + 1.4, doorTop, floor + 4.6, 0.3, 0.38, STONE);
    opening(plain, f, c + d - 1.0, c + d + 1.0, doorTop + 0.1, floor + 4.45, 0.4, '#8fa7a6');
    for (const sgn of [-1, 1]) box(plain, f, c + d + sgn * 1.1 - (sgn > 0 ? 0.06 : 0), c + d + sgn * 1.1 + (sgn < 0 ? 0.06 : 0), floor + 1.0, doorTop - 0.05, -1.0, 0, GREEN);
    box(plain, f, c + d - 1.1, c + d + 1.1, floor + 0.85, floor + 1.0, -0.4, 0.4, '#bdb3a0');
  }
  vestibulo(plain, f, len, edgesOf(main)[1].len, floor, c);
  for (const d of [-5.6, 5.6]) {
    box(plain, f, c + d - 0.5, c + d + 0.5, top, top + 2.1, 0, 0.35, STONE);
    disc(plain, f, c + d, top + 2.5, 0.35, 0.3, STONE, 8);
  }
  slab(plain, f, [[c - 4.6, top], [c + 4.6, top], [c + 4, top + 1.1], [c + 2.4, top + 1.6], [c + 2.2, top + 3.4], [c, top + 4.4], [c - 2.2, top + 3.4], [c - 2.4, top + 1.6], [c - 4, top + 1.1]], -0.1, 0.3, STONE);
  disc(plain, f, c, top + 2.4, 1.05, 0.34, '#f2eee2', 14);
  box(plain, f, c - 0.04, c + 0.04, top + 2.4, top + 3.25, 0.36, 0.4, '#2b2a28');
  box(plain, f, c, c + 0.6, top + 2.36, top + 2.44, 0.36, 0.4, '#2b2a28');
  // Marquesina de cristal sobre el pórtico.
  box(plain, f, c - 5.2, c + 5.2, floor + 5.0, floor + 5.12, 0.3, 0.7, '#4c6a5a');
  for (let u = -4.8; u <= 4.85; u += 1.6) box(plain, f, c + u - 0.05, c + u + 0.05, floor + 4.3, floor + 5.0, 0.3, 0.7, '#242628');
  // Las dos alas bajas hacia las vías.
  const wings = [[P[4], P[3], P[2], P[1]], [P[0], P[12], P[13], P[14], P[15]]];
  wings.forEach((ring) => {
    const eave = floor + 6.6;
    for (const e of edgesOf(ring)) {
      if (e.len < 1) continue;
      wall(plain, e.f, 0, e.len, base, eave, BRICK);
      wall(ashlar, e.f, 0, e.len, base, floor + 1.0, '#cbbfa6', 0.04);
      box(plain, e.f, 0, e.len, floor + 5.5, floor + 5.8, -0.05, 0.25, STONE);
      box(plain, e.f, 0, e.len, eave - 0.45, eave, -0.1, 0.45, STONE);
      box(plain, e.f, 0, e.len, eave, eave + 0.8, -0.2, 0.1, '#efe4c6');
      if (e.len < 5) continue;
      for (const s of bays(e.len, 4.4, 1.2)) {
        hueco(plain, e.f, s, 1.62, floor + 0.25, floor + 5.05, GREEN, STONE, true);
      }
    }
    cap(plain, ring, eave + 0.1, '#8b857a');
  });
  cap(plain, main, top + 0.1, '#8b857a');
}

// Vestíbulo de la estación tras la reforma de Adif: solería en damero, zócalo de azulejo, paredes crema,
// artesonado de madera, taquillas al fondo, bancos y faroles. Se ve por las puertas abiertas del pórtico.
// Aproximado: no hay plano publicado del reparto interior.
function vestibulo(m, f, len, depth, floor, c) {
  const W = Math.min(10, c - 1.2), D = Math.min(depth - 1, 14);
  const s0 = c - W, s1 = c + W, t0 = -D, t1 = -0.45;
  const y = floor + 0.9;
  for (let s = s0; s < s1 - 0.01; s += 1) for (let t = t0; t < t1 - 0.01; t += 1) {
    const odd = (Math.round(s - s0) + Math.round(t - t0)) % 2;
    quad(m, f.at(s, y + 0.02, t), f.at(Math.min(s1, s + 1), y + 0.02, t), f.at(Math.min(s1, s + 1), y + 0.02, Math.min(t1, t + 1)), f.at(s, y + 0.02, Math.min(t1, t + 1)), odd ? '#e9e0cc' : '#9c5a45');
  }
  const H = 9.4;
  // Paredes interiores (fondo y costados) con zócalo de azulejo azul y blanco.
  const panel = (a, b, ta, tb) => {
    // a,b: puntos en planta (s,t); pared vertical entre ellos.
    const P = (s, t, yy) => f.at(s, yy, t);
    quad(m, P(a[0], a[1], y), P(b[0], b[1], y), P(b[0], b[1], y + H), P(a[0], a[1], y + H), '#efe3c4');
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
    for (let k = 0; k < n; k++) {
      const u0 = k / n, u1 = (k + 1) / n;
      const q = (u, yy) => P(a[0] + (b[0] - a[0]) * u + ta, a[1] + (b[1] - a[1]) * u + tb, yy);
      quad(m, q(u0, y), q(u1, y), q(u1, y + 1.5), q(u0, y + 1.5), k % 2 ? '#f4f1e8' : '#3d5f93');
    }
    const q = (u, yy) => P(a[0] + (b[0] - a[0]) * u + ta * 1.5, a[1] + (b[1] - a[1]) * u + tb * 1.5, yy);
    quad(m, q(0, y + 1.5), q(1, y + 1.5), q(1, y + 1.65), q(0, y + 1.65), '#c79a3b');
  };
  panel([s0, t0], [s1, t0], 0, 0.03);
  panel([s0, t1], [s0, t0], 0.03, 0);
  panel([s1, t0], [s1, t1], -0.03, 0);
  // Artesonado: casetones oscuros entre vigas de madera.
  for (let s = s0; s < s1 - 0.01; s += 2) for (let t = t0; t < t1 - 0.01; t += 2) {
    const sb = Math.min(s1, s + 2), tb = Math.min(t1, t + 2);
    quad(m, f.at(s, y + H, t), f.at(sb, y + H, t), f.at(sb, y + H, tb), f.at(s, y + H, tb), '#6b4329');
    quad(m, f.at(s + 0.25, y + H - 0.3, t + 0.25), f.at(sb - 0.25, y + H - 0.3, t + 0.25), f.at(sb - 0.25, y + H - 0.3, tb - 0.25), f.at(s + 0.25, y + H - 0.3, tb - 0.25), '#4a2d1b');
  }
  for (let s = s0; s <= s1 + 0.01; s += 2) box(m, f, s - 0.12, s + 0.12, y + H - 0.45, y + H, t0, t1, '#7a5034');
  for (let t = t0; t <= t1 + 0.01; t += 2) box(m, f, s0, s1, y + H - 0.45, y + H, t - 0.12, t + 0.12, '#7a5034');
  // Taquillas en el fondo: mostrador de madera con tres ventanillas.
  box(m, f, c - 5, c + 5, y, y + 1.1, t0 + 0.05, t0 + 1.2, '#7d5536');
  box(m, f, c - 5, c + 5, y + 1.1, y + 1.18, t0 + 0.05, t0 + 1.35, '#5e3d25');
  box(m, f, c - 5, c + 5, y + 2.6, y + 3.4, t0 + 0.05, t0 + 0.4, '#7d5536');
  for (const d of [-3, 0, 3]) {
    box(m, f, c + d - 1.1, c + d + 1.1, y + 1.18, y + 2.6, t0 + 0.08, t0 + 0.12, '#a9c3c6');
    box(m, f, c + d - 0.9, c + d + 0.9, y + 2.75, y + 3.2, t0 + 0.4, t0 + 0.44, '#1e3a6b');
  }
  // Paso al andén a los lados de las taquillas.
  for (const d of [-7.5, 7.5]) box(m, f, c + d - 1.2, c + d + 1.2, y, y + 3.2, t0 + 0.02, t0 + 0.06, '#d8e2df');
  // Bancos de madera y faroles colgados.
  for (const [sx, tz] of [[-6, -5], [6, -5], [-6, -9], [6, -9]]) {
    if (-tz > D - 2) continue;
    box(m, f, c + sx - 1.8, c + sx + 1.8, y + 0.45, y + 0.55, tz - 0.25, tz + 0.25, '#8a5b37');
    box(m, f, c + sx - 1.8, c + sx + 1.8, y + 0.55, y + 1.0, tz + 0.2, tz + 0.27, '#8a5b37');
    for (const e of [-1.5, 1.5]) box(m, f, c + sx + e - 0.06, c + sx + e + 0.06, y, y + 0.45, tz - 0.2, tz + 0.2, '#2b2b2b');
  }
  for (const [sx, tz] of [[-4, -4], [4, -4], [-4, -10], [4, -10], [0, -7]]) {
    if (-tz > D - 1) continue;
    box(m, f, c + sx - 0.02, c + sx + 0.02, y + 6.2, y + H - 0.45, tz - 0.02, tz + 0.02, '#2b2b2b');
    box(m, f, c + sx - 0.35, c + sx + 0.35, y + 5.5, y + 6.2, tz - 0.35, tz + 0.35, '#f3e2a6');
  }
}

// ---------------------------------------------------------------------------------------------------
// Escuela de Guardiamarinas (hoy Servicios Generales de la Armada): bloque crema de cuatro plantas con
// sillares en las esquinas, cornisas marcadas, balconcillos en la planta noble, paños rehundidos a los
// lados, balaustrada y un cuerpo octogonal sobre el centro. Fotos guardia-1 (P4K1T0, CC0) y guardia-3
// (Ortega, CC BY-SA 2.0). Aproximado: reparto de huecos y alturas; el patio y los costados sin foto son
// inventados; la terraza con escalinata de la foto no se ve en el relieve y no se dibuja.
function guardiamarinas({ world, m: { plain, ashlar } }) {
  const building = buildingOf(world, 'guardiamarinas');
  const ring = building.p;
  const hole = building.holes?.[0] ?? [];
  const base = lowest(world, ring, [hole]);
  const floor = highest(world, ring, [hole]) + 0.2;
  const CREAM2 = '#ead9a8';
  const QUOIN = '#dccb98';
  const WHITE = '#f1e8cf';
  const m1 = floor + 4.4;
  const m2 = floor + 9.2;
  const top = floor + 13.0;
  const edges = edgesOf(ring);
  const mainEdge = edges[1];
  for (const e of edges) {
    const { f, len } = e;
    const main = e === mainEdge;
    wall(plain, f, 0, len, base, top, CREAM2);
    wall(ashlar, f, 0, len, base, m1, QUOIN, 0.05);
    box(plain, f, 0, len, m1 - 0.3, m1 + 0.12, -0.05, 0.4, WHITE);
    box(plain, f, 0, len, m2 - 0.1, m2 + 0.25, -0.05, 0.5, WHITE);
    box(plain, f, 0, len, top - 0.7, top, -0.1, 0.6, WHITE);
    box(plain, f, 0, len, top, top + 0.2, -0.2, 0.5, WHITE);
    box(plain, f, 0, len, top + 0.9, top + 1.1, -0.2, 0.5, WHITE);
    for (let s = 0.3; s < len; s += 1.0) box(plain, f, s - 0.1, s + 0.1, top + 0.2, top + 0.9, -0.05, 0.3, '#e8dfc4');
    // Sillares alternos en las esquinas.
    for (let k = 0, y = floor + 4.4; y < top - 0.7; k++, y += 0.6) {
      const w = k % 2 ? 1.5 : 0.9;
      for (const [s0, s1] of [[0, w], [len - w, len]]) wall(plain, f, s0, s1, y, y + 0.55, QUOIN, 0.07);
    }
    for (const s of bays(len, 4.2, 2.2)) {
      // Planta baja: ventana enrejada.
      hueco(plain, f, s, 1.3, floor + 1.0, floor + 3.4, GLASS, WHITE, false);
      grille(plain, f, s, 1.3, floor + 1.0, floor + 3.4, 0.12, IRON, 0.2);
      // Planta noble con balconcillo.
      hueco(plain, f, s, 1.25, m1 + 0.9, m1 + 3.7, GLASS, WHITE, false);
      box(plain, f, s - 1.0, s + 1.0, m1 + 0.4, m1 + 0.6, 0, 0.6, WHITE);
      box(plain, f, s - 1.0, s + 1.0, m1 + 1.4, m1 + 1.5, 0.5, 0.58, WHITE);
      grille(plain, f, s, 2, m1 + 0.6, m1 + 1.4, 0.54, WHITE, 0.2);
      // Segunda planta.
      hueco(plain, f, s, 1.1, m2 + 0.9, m2 + 3.0, GLASS, WHITE, false);
    }
    if (main) {
      const c = len / 2;
      // Entrada central: arco, escudo y balcón sobre ménsulas.
      opening(plain, f, c - 1.6, c + 1.6, floor, floor + 4.1, 0.08, WHITE, true);
      opening(plain, f, c - 1.3, c + 1.3, floor, floor + 3.8, 0.11, '#1d1a18', true);
      box(plain, f, c - 2.2, c + 2.2, m1 + 0.4, m1 + 0.6, 0, 0.6, WHITE);
      // Cuerpo octogonal con balaustrada sobre el centro.
      const [px, pz] = plan(f, c, -9);
      lathe(plain, px, pz, [[3.2, top], [3.2, top + 3.6], [3.55, top + 3.7], [3.55, top + 4], [3.2, top + 4], [3.2, top + 4.9]], 8, CREAM2, { turn: Math.PI / 8 });
      lathe(plain, px, pz, [[3.2, top + 4.9], [3.6, top + 4.9], [3.6, top + 5.1], [0, top + 5.1]], 8, WHITE, { turn: Math.PI / 8 });
      const apothem = 3.2 * Math.cos(Math.PI / 8);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const side = frame([px, pz], [Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]);
        hueco(plain, side, 0, 1.0, top + 1.2, top + 3.0, GLASS, WHITE, false, apothem);
      }
    }
  }
  // Azotea y patio.
  const [cx, cz] = centroid(ring);
  const inner = ring.map(([x, z]) => [cx + (x - cx) * 0.99, cz + (z - cz) * 0.99]);
  const faces = THREE.ShapeUtils.triangulateShape(inner.map(([x, z]) => new THREE.Vector2(x, z)), [hole.map(([x, z]) => new THREE.Vector2(x, z))]);
  const pts = [...inner, ...hole];
  for (const [i, j, l] of faces) plain.tri(...[i, j, l].map((n) => at(pts[n], top + 0.1)), '#8f877b');
  for (const e of edgesOf(hole)) {
    wall(plain, e.f, 0, e.len, floor, top + 0.1, CREAM2);
    box(plain, e.f, 0, e.len, top - 0.5, top + 0.1, -0.15, 0.3, WHITE);
    for (const s of bays(e.len, 4.2, 1.5)) for (const y of [floor + 1.0, m1 + 0.9, m2 + 0.9]) hueco(plain, e.f, s, 1.1, y, y + 2.4, GLASS, WHITE, false, 0, -1);
  }
  cap(plain, hole, floor, '#b9ab8e');
}

// ---------------------------------------------------------------------------------------------------
// Portada de Aranguren (1910), antigua puerta del cuartel de marinería: frente blanco de dos alturas
// con dos pilonos altos, gran arco con ventanas enrejadas y puerta de forja, remate con «1910» y alas
// bajas con ventana enrejada. Foto aranguren-1 (P4K1T0, CC0). Aproximado: el grosor y el reverso; la
// reja curva de detrás del ala derecha no se dibuja.
function portada({ world, m: { plain } }) {
  const ring = buildingOf(world, 'portada').p;
  const base = lowest(world, ring);
  const floor = highest(world, ring) + 0.1;
  const WHITE = '#eeeadb';
  const SHADE = '#d9d3bf';
  const front = face(ring[0], ring[1], [-230, 116]);
  const { f, len } = front;
  const c = len / 2;
  const h = (y) => floor + y;
  // Silueta del frente, de izquierda a derecha, extruida hacia el interior.
  const sil = [[0, base], [len, base], [len, h(5.4)], [len - 6.4, h(5.4)], [len - 6.4, h(8)], [c + 3.7, h(8.2)], [c + 3.7, h(12.4)], [c + 2.1, h(12.4)], [c + 2.1, h(10.4)], [c + 1.2, h(10.4)], [c + 1.2, h(11.9)], [c - 1.2, h(11.9)], [c - 1.2, h(10.4)], [c - 2.1, h(10.4)], [c - 2.1, h(12.4)], [c - 3.7, h(12.4)], [c - 3.7, h(8.2)], [6.4, h(8)], [6.4, h(5.4)], [0, h(5.4)]];
  slab(plain, f, sil, -1.4, 0, WHITE);
  wall(plain, f, 0, len, base, floor + 0.9, '#bdb6a3', 0.04);
  // Cornisas y remates.
  box(plain, f, 0, 6.4, h(5.4), h(5.75), -0.2, 0.35, SHADE);
  box(plain, f, len - 6.4, len, h(5.4), h(5.75), -0.2, 0.35, SHADE);
  for (const s of [c - 2.9, c + 2.9]) {
    box(plain, f, s - 1.05, s + 1.05, h(12.4), h(12.9), -0.2, 0.35, SHADE);
    for (const y of [h(6.4), h(9.4)]) wall(plain, f, s - 0.55, s + 0.55, y, y + 0.9, SHADE, 0.06);
  }
  box(plain, f, c - 1.5, c + 1.5, h(11.9), h(12.3), -0.1, 0.3, SHADE);
  // Gran arco con las ventanas altas enrejadas.
  arch(plain, f, c, h(6.4), 2.9, 3.5, 0, 0.35, SHADE, 12);
  opening(plain, f, c - 2.9, c + 2.9, h(4.9), h(6.4) + 2.9, 0.08, '#3a3733', true);
  for (const d of [-1.2, 1.2]) {
    opening(plain, f, c + d - 0.55, c + d + 0.55, h(6.2), h(8.6), 0.11, '#6f7c84', true);
    grille(plain, f, c + d, 1.1, h(6.2), h(8.2), 0.13, IRON, 0.18);
  }
  box(plain, f, c - 3.2, c + 3.2, h(4.7), h(5.0), 0, 0.4, SHADE);
  // Puerta de forja.
  opening(plain, f, c - 1.5, c + 1.5, floor, h(4.3), 0.1, SHADE, true);
  opening(plain, f, c - 1.25, c + 1.25, floor, h(4.1), 0.13, '#26241f', true);
  grille(plain, f, c, 2.5, floor, h(3.4), 0.15, '#4a4640', 0.16);
  // Ventanas enrejadas de las alas.
  for (const s of [2.3, len - 3.4]) {
    hueco(plain, f, s, 1.0, h(1.6), h(4.0), '#2f2d29', WHITE, false);
    grille(plain, f, s, 1.0, h(1.6), h(4.0), 0.12, IRON, 0.17);
  }
  disc(plain, f, len - 6.9, h(6.7), 0.5, 0.15, SHADE, 8);
  // Costados y trasera lisos.
  for (const e of edgesOf(ring).slice(1)) {
    wall(plain, e.f, 0, e.len, base, h(5.6), WHITE);
    box(plain, e.f, 0, e.len, h(5.4), h(5.7), -0.1, 0.25, SHADE);
  }
  cap(plain, ring, h(5.65), '#a9a396');
}

// ---------------------------------------------------------------------------------------------------
// Asamblea Regional de Murcia (1998, Martorell, Bohigas y Mackay): zócalo oscuro con columnas de mármol
// con anillos de bronce, plataforma oval de cristal sobre ménsulas, banda de mosaico gris azulado de
// trencadís y piso superior de ventanas en arco con columnillas blancas bajo un borde ondulado. Fotos
// asamblea-1 (Beatriz90, CC BY-SA 3.0) y asamblea-2 (Zarateman, CC0). Muy esquemático: la forma
// verdadera es curva y aquí se sigue la huella recta; faltan los arbotantes inclinados, el escudo y
// los relieves; las columnas se ponen en los lados que miran al sur, donde está el Paseo de Alfonso XIII.
function asamblea({ world, m: { plain, ashlar } }) {
  const ring = buildingOf(world, 'asamblea').p;
  const base = lowest(world, ring);
  const floor = highest(world, ring) + 0.15;
  const DARK = '#55524f';
  const MOSAIC = '#a2b3ba';
  const MOSAIC2 = '#c4cdc8';
  const MARBLE = '#dcd9d0';
  const deck = floor + 5.6;
  const mid = floor + 9.4;
  const top = floor + 13.0;
  for (const e of edgesOf(ring)) {
    const { f, len } = e;
    wall(ashlar, f, 0, len, base, deck, DARK);
    // Plataforma de cristal sobre el zócalo.
    box(plain, f, 0, len, deck, deck + 0.55, -0.1, 0.6, MOSAIC);
    wall(plain, f, 0, len, deck + 0.55, mid, '#8fa3ad', 0.01);
    box(plain, f, 0, len, mid - 0.45, mid, -0.1, 0.6, MOSAIC);
    for (let s = 0.6; s < len; s += 1.7) box(plain, f, s - 0.05, s + 0.05, deck + 0.55, mid - 0.45, 0.01, 0.12, '#f1eee6');
    // Piso superior de arcos con columnillas, bajo el borde ondulado de mosaico.
    wall(plain, f, 0, len, mid, top - 0.5, '#c9d4d8', 0.0);
    for (let s = 0.9; s < len - 0.4; s += 1.45) {
      opening(plain, f, s - 0.45, s + 0.45, mid + 0.6, top - 0.8, 0.05, '#46565d', true);
      box(plain, f, s + 0.65 - 0.06, s + 0.65 + 0.06, mid, top - 0.5, 0.02, 0.15, '#f1eee6');
    }
    box(plain, f, 0, len, top - 0.5, top + 0.3, -0.15, 0.5, MOSAIC2);
    // Columnas de mármol en los lados que miran al sur.
    if (e.out[1] > 0.5 && len > 4.5) {
      for (let s = 1.5; s < len - 1.0; s += 4.6) {
        const [x, z] = plan(f, s, 0);
        lathe(plain, x, z, [[0.6, floor], [0.6, floor + 0.3], [0.48, floor + 0.4], [0.48, deck - 0.5], [0.6, deck - 0.4], [0.6, deck]], 10, MARBLE);
        lathe(plain, x, z, [[0.52, floor + 2.2], [0.52, floor + 2.4]], 10, '#8a5a2f');
      }
    }
  }
  cap(plain, ring, top + 0.3, '#9aa7ac');
}

// ---------------------------------------------------------------------------------------------------
// Capitanía Marítima: palacete neoclásico de piedra clara, tres plantas y azotea con cornisa. Zócalo
// almohadillado con puerta de arco en el centro y dos ventanas enrejadas; piso noble con tres balcones
// de forja sobre ménsulas; segundo piso con tres balcones y frontón sobre el hueco central. Foto
// capitania-1 (Puntin1969, CC BY 2.0). Aproximado: el reparto exacto de huecos; la altura total (unos
// 17 m) se deduce de la proporción de la foto; los otros tres lados son inventados (huecos simples).
function capitania({ world, m: { plain, ashlar } }) {
  const ring = buildingOf(world, 'capitania').p;
  const base = lowest(world, ring);
  const floor = highest(world, ring) + 0.1;
  const STONE = '#e4dbc8';
  const SHADE = '#cfc5b0';
  const [cx, cz] = centroid(ring);
  const front = face(ring[2], ring[3], [cx, cz]);
  const m1 = floor + 5.2;
  const m2 = floor + 10.2;
  const top = floor + 15.6;
  for (const e of edgesOf(ring)) {
    const { f, len } = e;
    const main = e.i === 2;
    wall(plain, f, 0, len, base, top, STONE);
    wall(ashlar, f, 0, len, base, m1, '#d6ccb6', 0.05);
    box(plain, f, 0, len, m1 - 0.2, m1 + 0.2, -0.05, 0.4, SHADE);
    box(plain, f, 0, len, m2 - 0.15, m2 + 0.15, -0.05, 0.35, SHADE);
    box(plain, f, 0, len, top - 0.8, top, -0.1, 0.6, SHADE);
    box(plain, f, 0, len, top, top + 0.8, -0.05, 0.3, STONE);
    box(plain, f, 0, len, top + 0.8, top + 1.0, -0.1, 0.4, SHADE);
    for (const sc of [0.8, len - 0.8]) box(plain, f, sc - 0.5, sc + 0.5, m1, top - 0.8, 0.0, 0.12, SHADE);
    if (len < 3) continue;
    if (!main) {
      for (const sc of bays(len, 4.3, 1.4)) {
        hueco(plain, f, sc, 1.1, floor + 1.2, floor + 3.8, GLASS, SHADE, false);
        hueco(plain, f, sc, 1.2, m1 + 1.0, m1 + 3.8, GLASS, SHADE, false);
        hueco(plain, f, sc, 1.1, m2 + 0.9, m2 + 3.3, GLASS, SHADE, false);
      }
    }
  }
  const { f, len } = front;
  const c = len / 2;
  const xs = [4.0, c, len - 4.0];
  // Planta baja: puerta de arco al centro y ventanas enrejadas.
  for (const sc of [xs[0], xs[2]]) {
    hueco(plain, f, sc, 2.0, floor + 1.3, floor + 4.0, '#2d3033', SHADE, false);
    grille(plain, f, sc, 2.0, floor + 1.3, floor + 4.0, 0.15, IRON, 0.2);
  }
  opening(plain, f, c - 1.9, c + 1.9, floor, floor + 4.5, 0.08, SHADE, true);
  opening(plain, f, c - 1.6, c + 1.6, floor, floor + 4.2, 0.11, '#17181a', true);
  box(plain, f, c - 2.1, c + 2.1, floor + 4.7, floor + 5.0, 0.0, 0.5, '#2f5a9a');
  // Piso noble y segundo piso: balcones.
  xs.forEach((sc, k) => {
    for (const [y0, w, arched] of [[m1, 1.5, k === 1], [m2, 1.3, false]]) {
      hueco(plain, f, sc, w, y0 + 1.0, y0 + 3.9, GLASS, SHADE, arched);
      box(plain, f, sc - 1.5, sc + 1.5, y0 + 0.25, y0 + 0.5, 0.0, 0.65, SHADE);
      box(plain, f, sc - 1.45, sc + 1.45, y0 + 1.45, y0 + 1.55, 0.55, 0.62, IRON);
      grille(plain, f, sc, 2.9, y0 + 0.5, y0 + 1.45, 0.6, IRON, 0.18);
      if (k === 1 && y0 === m2) slab(plain, f, [[sc - 1.2, y0 + 4.0], [sc + 1.2, y0 + 4.0], [sc, y0 + 4.8]], 0, 0.25, SHADE);
    }
  });
  cap(plain, ring, top + 0.15, '#9a9486');
}

// ---------------------------------------------------------------------------------------------------
// Cofradía de Pescadores y Lonja (años 1940): bloque blanco con franjas azules, cuerpo central de dos
// plantas con portal de arco azul y torre con reloj, alas más bajas con persianas, y detrás la nave
// larga de la lonja. Foto cofradia-1 (P4K1T0, CC0). Aproximado: el fondo de la nave, su altura y los
// costados (huecos simples, inventados); la torre se ha medido sobre la foto.
function cofradia({ world, m: { plain } }) {
  const ring = buildingOf(world, 'cofradia').p;
  const base = lowest(world, ring);
  const floor = highest(world, ring) + 0.15;
  const WHITE = '#f1f0ea';
  const BLUE = '#2f5bb8';
  const front = face(ring[0], ring[1], [767, 170]);
  const { f, len } = front;
  const c = len / 2;
  const roof = floor + 8.4;
  const wing = floor + 4.7;
  const hall = floor + 6.2;
  // Nave larga y costados: paredes blancas con zócalo azul y ventanas sencillas.
  for (const e of edgesOf(ring)) {
    if (e.i === 0) continue;
    wall(plain, e.f, 0, e.len, base, hall, WHITE);
    wall(plain, e.f, 0, e.len, base, floor + 0.8, BLUE, 0.03);
    box(plain, e.f, 0, e.len, hall - 0.15, hall + 0.5, -0.05, 0.2, BLUE);
    if (e.len > 10) for (const sc of bays(e.len, 5.0, 3)) {
      if (e.i === 1 && sc < 16) continue;
      hueco(plain, e.f, sc, 2.4, floor + 2.2, floor + 4.6, '#3c5b72', '#ffffff', false);
      box(plain, e.f, sc - 1.4, sc + 1.4, floor + 2.0, floor + 2.12, 0.0, 0.2, BLUE);
    }
  }
  cap(plain, ring, hall + 0.1, '#9fa09b');
  // Frente: cuerpo central de dos plantas y alas bajas.
  const wallsFront = (s0, s1, y) => {
    wall(plain, f, s0, s1, base, y, WHITE);
    wall(plain, f, s0, s1, base, floor + 0.7, BLUE, 0.04);
  };
  wallsFront(0, len, wing);
  wallsFront(c - 6, c + 6, roof);
  box(plain, f, c - 6.1, c + 6.1, roof, roof + 0.18, -0.1, 0.3, BLUE);
  box(plain, f, 0, c - 6, wing, wing + 0.14, -0.1, 0.3, BLUE);
  box(plain, f, c + 6, len, wing, wing + 0.14, -0.1, 0.3, BLUE);
  // Planta alta de las alas, retrasada.
  for (const [s0, s1] of [[1.2, c - 6.1], [c + 6.1, len - 1.2]]) {
    box(plain, f, s0, s1, wing, wing + 2.5, -3.5, -0.1, WHITE);
    box(plain, f, s0, s1, wing + 2.5, wing + 2.65, -3.6, 0.0, BLUE);
  }
  // Portal de arco azul con puerta y rótulo.
  opening(plain, f, c - 2.3, c + 2.3, floor, floor + 4.4, 0.4, BLUE, true);
  opening(plain, f, c - 1.7, c + 1.7, floor, floor + 3.9, 0.46, WHITE, true);
  opening(plain, f, c - 1.1, c + 1.1, floor, floor + 2.6, 0.5, '#8a5a30', false);
  // Ventanas: rejas a los lados del portal y persianas arriba.
  for (const sc of [c - 6.8, c - 4.1, c + 4.1, c + 6.8]) {
    const [s0, s1] = [sc - 1.2, sc + 1.2];
    opening(plain, f, s0, s1, floor + 1.4, floor + 3.2, 0.06, BLUE, false);
    for (let u = s0 + 0.3; u < s1; u += 0.35) wall(plain, f, u - 0.02, u + 0.02, floor + 1.45, floor + 3.15, '#dfe6f2', 0.1);
  }
  for (const sc of [c - 3.1, c + 3.1]) opening(plain, f, sc - 0.9, sc + 0.9, floor + 5.0, floor + 6.8, 0.08, '#d8d7d0', false);
  opening(plain, f, c - 0.6, c + 0.6, floor + 5.0, floor + 7.0, 0.08, '#3f4a55', false);
  for (const sc of [c - 9.8, c + 9.8]) {
    opening(plain, f, sc - 1.3, sc + 1.3, floor + 1.4, floor + 3.2, 0.06, BLUE, false);
    for (let u = sc - 1.0; u < sc + 1.3; u += 0.4) wall(plain, f, u - 0.02, u + 0.02, floor + 1.45, floor + 3.15, '#dfe6f2', 0.1);
  }
  // Torre del reloj con campanario.
  box(plain, f, c - 1.7, c + 1.7, roof, roof + 6.7, -3.4, -0.05, WHITE);
  box(plain, f, c - 1.7, c + 1.7, roof + 6.7, roof + 8.0, -3.4, -0.05, BLUE);
  box(plain, f, c - 2.2, c + 2.2, roof + 8.0, roof + 8.35, -3.9, 0.3, '#8b4a33');
  for (const row of [2.0, 3.1, 4.2, 5.3]) for (const du of [-0.9, 0, 0.9]) opening(plain, f, c + du - 0.18, c + du + 0.18, roof + row, roof + row + 0.5, 0.0, '#3c4651', false);
  disc(plain, f, c, roof + 5.9, 0.62, 0.05, '#f4f1e6', 14);
  box(plain, f, c - 0.03, c + 0.03, roof + 5.9, roof + 6.35, 0.06, 0.1, '#222');
  box(plain, f, c - 0.01, c + 0.35, roof + 5.9, roof + 5.95, 0.06, 0.1, '#222');
  for (const du of [-0.9, 0, 0.9]) opening(plain, f, c + du - 0.3, c + du + 0.3, roof + 6.9, roof + 7.8, 0.0, '#27455e', true);
  box(plain, f, c - 0.03, c + 0.03, roof + 8.35, roof + 11.0, -2.0, -1.94, '#444');
}

// ---------------------------------------------------------------------------------------------------
// Real Club de Regatas (años 2000): caja baja de dos alturas con la planta baja acristalada y entre
// pilares, y el piso superior envuelto en lamas horizontales de lámina verde, con el escudo del club
// (corona, áncora y gallardete naranja) sobre un lienzo de lamas. Fotos regatas-1 (P4K1T0, CC BY-SA 4.0)
// y regatas-2 (Zarateman, CC0). Aproximado: el número de lamas, y que el escudo se pone en ambos
// extremos y en un lado largo; la escuela de vela de la foto (otro volumen) no se dibuja.
function regatas({ world, m: { plain } }) {
  const ring = buildingOf(world, 'regatas').p;
  const base = lowest(world, ring);
  const floor = highest(world, ring) + 0.2;
  const GREEN = '#3f6c58';
  const GREEN2 = '#2f5545';
  const DARK = '#232a2d';
  const glassTop = floor + 3.5;
  const top = floor + 8.8;
  for (const e of edgesOf(ring)) {
    const { f, len } = e;
    // Planta baja: vidrio oscuro entre pilares.
    wall(plain, f, 0, len, base, glassTop, '#4a6670');
    for (let sc = 0.6; sc < len; sc += 4.2) box(plain, f, sc - 0.3, sc + 0.3, base, glassTop, -0.05, 0.3, '#6a5946');
    // Piso superior: fondo oscuro y lamas.
    wall(plain, f, 0, len, glassTop, top, DARK);
    box(plain, f, 0, len, glassTop, glassTop + 0.25, -0.05, 0.45, '#44464a');
    for (let y = glassTop + 0.3, k = 0; y < top - 0.4; y += 0.62, k++) wall(plain, f, 0, len, y, y + 0.5, k % 2 ? GREEN2 : GREEN, 0.25);
    for (let sc = 0; sc <= len + 0.01; sc += 5.0) box(plain, f, Math.max(0, sc - 0.07), Math.min(len, sc + 0.07), glassTop, top + 0.2, 0.0, 0.5, '#9aa0a3');
    box(plain, f, 0, len, top, top + 0.2, -0.05, 0.45, '#44464a');
    // Escudo: lienzo liso con gallardete naranja y corona.
    if (e.i !== 2 && len > 10) {
      const c = len / 2;
      wall(plain, f, c - 5.5, c + 5.5, glassTop + 0.3, top - 0.2, '#3a7a6a', 0.28);
      slab(plain, f, [[c - 2.8, glassTop + 1.8], [c + 3.2, glassTop + 3.0], [c - 2.8, glassTop + 4.2]], 0.3, 0.36, '#e0833a');
      disc(plain, f, c - 0.8, top - 1.6, 0.6, 0.36, '#d6b24a', 8);
      box(plain, f, c - 3.4, c - 3.0, glassTop + 0.9, top - 1.0, 0.3, 0.36, '#d6b24a');
    }
  }
  cap(plain, ring, top + 0.25, '#7b8083');
}

// ---------------------------------------------------------------------------------------------------
// Antiguo Club de Regatas (Mario Spottorno, 1912; BIC): pabellón modernista blanco de planta
// rectangular con las esquinas abombadas. Abajo, en cada lado largo, un gran hueco acristalado de arco
// rebajado enmarcado por una moldura de rocalla que acaba en volutas; encima, la terraza con balaustrada,
// el escudo con corona en el centro y remates de bola sobre volutas en las esquinas; arriba, un cuerpo
// retranqueado con pilastras, cornisa y otra balaustrada con un adorno central. Foto de Wikimedia
// Commons enlazada en OSM (Cartagena_club_regatas.jpg). Aproximado: alturas, número de balaustres y que los
// lados cortos llevan dos ventanas en arco (no salen en la foto).
// La calle del muelle (living_street) acaba dentro de la huella por levante: ese testero se retira 2 m y
// todo el muro va 1 m dentro, para que quepan los pilares redondos de las esquinas.
function regatasShell(p) {
  const [a, b, c, d] = p;
  const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const u = [((a[0] - b[0]) / len) * 2, ((a[1] - b[1]) / len) * 2];
  return inset([a, [b[0] + u[0], b[1] + u[1]], [c[0] + u[0], c[1] + u[1]], d], 1);
}
function regatasAntiguo({ world, m: { plain, ashlar } }) {
  const ring = regatasShell(buildingOf(world, 'regatasAntiguo').p);
  const base = lowest(world, ring);
  const floor = highest(world, ring) + 0.15;
  const WHITE = '#f4f1ea';
  const TRIM = '#e6e1d6';
  const GLASS = '#2a2f33';
  const G = floor + 5.2; // terraza
  const U = G + 3.4; // cornisa del cuerpo alto
  const arcPts = (sc, half, y0, rise, n = 10) => Array.from({ length: n + 1 }, (_, k) => {
    const u = -half + (2 * half * k) / n;
    return [sc + u, y0 + rise * (1 - (u / half) ** 2)];
  });
  const balustrade = (f, s0, s1, y, t0, t1) => {
    box(plain, f, s0, s1, y, y + 0.14, t0, t1, TRIM);
    box(plain, f, s0, s1, y + 0.86, y + 1.0, t0 - 0.03, t1 + 0.03, TRIM);
    for (let s = s0 + 0.2; s < s1 - 0.1; s += 0.26) {
      box(plain, f, s - 0.06, s + 0.06, y + 0.14, y + 0.86, t0 + 0.04, t1 - 0.04, WHITE);
      box(plain, f, s - 0.09, s + 0.09, y + 0.4, y + 0.52, t0 + 0.02, t1 - 0.02, WHITE);
    }
  };
  for (const e of edgesOf(ring)) {
    const { f, len } = e;
    const long = len > 14;
    const sc = len / 2;
    // Zócalo, muro de la planta baja y cornisa de la terraza.
    box(ashlar, f, 0, len, base, floor + 0.45, 0, 0.18, TRIM);
    wall(ashlar, f, 0, len, floor + 0.45, G, WHITE);
    box(ashlar, f, 0, len, G - 0.25, G + 0.35, 0, 0.5, TRIM);
    box(ashlar, f, 0, len, G - 0.6, G - 0.25, 0, 0.25, WHITE);
    if (long) {
      // Gran hueco de arco rebajado, carpintería oscura y la moldura de rocalla con volutas.
      const half = 4.4, spring = floor + 3.1, rise = 1.25;
      slab(plain, f, [[sc - half, floor + 0.25], [sc + half, floor + 0.25], ...arcPts(sc, half, spring, rise).reverse()], 0.02, 0.06, GLASS);
      for (let k = -3; k <= 3; k++) box(plain, f, sc + k * 1.25 - 0.05, sc + k * 1.25 + 0.05, floor + 0.25, spring + rise * (1 - ((k * 1.25) / half) ** 2), 0.06, 0.1, '#4a3a2c');
      const outer = arcPts(sc, half + 1.0, spring + 0.1, rise + 1.0, 14);
      const inner = arcPts(sc, half + 0.25, spring, rise + 0.2, 14);
      slab(ashlar, f, [...outer, ...inner.reverse()], 0, 0.32, TRIM);
      for (let k = 0; k < 14; k += 2) {
        const [s0, y0] = outer[k];
        box(ashlar, f, s0 - 0.08, s0 + 0.08, y0 - 0.55, y0 + 0.05, 0.32, 0.42, WHITE);
      }
      for (const side of [-1, 1]) {
        const vs = sc + side * (half + 0.65);
        disc(ashlar, f, vs, spring - 0.4, 0.55, 0.36, TRIM, 12);
        disc(ashlar, f, vs + side * 0.15, spring - 0.4, 0.3, 0.42, WHITE, 10);
        box(ashlar, f, vs - 0.3, vs + 0.3, floor + 0.45, spring - 0.9, 0, 0.22, TRIM);
      }
      // Escudo con corona sobre la clave, delante de la balaustrada.
      disc(ashlar, f, sc, G + 0.9, 0.85, 0.62, WHITE, 14);
      disc(ashlar, f, sc, G + 0.9, 0.62, 0.66, TRIM, 14);
      box(ashlar, f, sc - 0.45, sc + 0.45, G + 1.7, G + 2.05, 0.4, 0.62, '#e9dfc4');
      for (const d of [-0.32, 0, 0.32]) box(ashlar, f, sc + d - 0.06, sc + d + 0.06, G + 2.05, G + 2.3, 0.45, 0.58, '#e9dfc4');
      for (const side of [-1, 1]) slab(ashlar, f, [[sc + side * 0.8, G + 0.2], [sc + side * 2.2, G + 0.35], [sc + side * 1.3, G + 1.3], [sc + side * 0.7, G + 1.2]], 0.3, 0.52, TRIM);
    } else {
      // Lados cortos: dos ventanas de medio punto con su moldura.
      for (const d of [-2.2, 2.2]) {
        opening(plain, f, sc + d - 0.8, sc + d + 0.8, floor + 1.0, floor + 4.0, 0.03, GLASS, true);
        arch(ashlar, f, sc + d, floor + 3.2, 0.8, 1.05, 0, 0.18, TRIM, 8);
      }
    }
    // Balaustrada de la terraza, retirada de las esquinas.
    balustrade(f, 1.4, long ? sc - 1.2 : len - 1.4, G + 0.35, 0.1, 0.4);
    if (long) balustrade(f, sc + 1.2, len - 1.4, G + 0.35, 0.1, 0.4);
  }
  // Esquinas abombadas con su remate: pilar redondo, voluta y bola.
  for (const [x, z] of ring) {
    lathe(ashlar, x, z, [[0.92, base], [0.92, floor + 0.45], [0.85, floor + 0.6], [0.85, G - 0.3], [0.95, G - 0.2], [0.95, G + 0.35], [0, G + 0.35]], 16, WHITE);
    lathe(ashlar, x, z, [[0.55, G + 0.35], [0.7, G + 0.9], [0.45, G + 1.5], [0.5, G + 1.7], [0.2, G + 1.75], [0.32, G + 1.95], [0.32, G + 2.15], [0, G + 2.3]], 10, WHITE);
  }
  cap(ashlar, ring, G + 0.35, '#d9d2c4');
  // Cuerpo alto retranqueado.
  const upper = inset(ring, 2.1);
  for (const e of edgesOf(upper)) {
    const { f, len } = e;
    wall(ashlar, f, 0, len, G + 0.35, U, WHITE);
    const n = Math.max(2, Math.round(len / 2.6));
    for (let k = 0; k <= n; k++) box(ashlar, f, (k * len) / n - 0.22, (k * len) / n + 0.22, G + 0.35, U, 0, 0.14, TRIM);
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) * len) / n;
      if (k % 2 === 0 || n < 4) opening(plain, f, s - 0.45, s + 0.45, G + 1.3, G + 2.6, 0.03, GLASS);
      box(ashlar, f, s - 0.6, s + 0.6, G + 2.7, G + 2.82, 0, 0.12, TRIM);
    }
    box(ashlar, f, 0, len, U, U + 0.35, 0, 0.45, TRIM);
    box(ashlar, f, -0.2, len + 0.2, U + 0.35, U + 0.5, -0.1, 0.5, WHITE);
    balustrade(f, 0.8, len - 0.8, U + 0.5, -0.05, 0.25);
    box(ashlar, f, 0, 0.8, U + 0.5, U + 1.55, -0.05, 0.28, WHITE);
    box(ashlar, f, len - 0.8, len, U + 0.5, U + 1.55, -0.05, 0.28, WHITE);
    if (len > 10) slab(ashlar, f, [[len / 2 - 0.9, U + 0.5], [len / 2 + 0.9, U + 0.5], [len / 2 + 0.5, U + 1.1], [len / 2, U + 1.35], [len / 2 - 0.5, U + 1.1]], 0.05, 0.3, TRIM);
  }
  cap(plain, upper, U + 0.35, '#cfc9bd');
}

// ---------------------------------------------------------------------------------------------------
// Cuartel de la Guardia Civil (años 60): bloque bajo de dos plantas, con testeros de sillería de
// piedra y entre ellos fajas continuas de ventanas con montantes de color crema, cubierta plana con
// cornisa fina. Foto guardiacivil-1 (P4K1T0, CC BY-SA 4.0). Aproximado: las alturas y el reparto de
// los costados; el cuerpo trasero más alto de la foto se resuelve como un solo nivel.
function cuartel({ world, m: { plain, rubble } }) {
  const ring = buildingOf(world, 'cuartel').p;
  const base = lowest(world, ring);
  const floor = highest(world, ring) + 0.1;
  const STONE = '#c7b48e';
  const CREAM = '#e3d9bc';
  const top = floor + 7.8;
  for (const e of edgesOf(ring)) {
    const { f, len } = e;
    wall(rubble, f, 0, len, base, top, STONE);
    box(plain, f, 0, len, top - 0.1, top + 0.35, -0.05, 0.4, CREAM);
    box(plain, f, 0, len, floor + 3.95, floor + 4.35, -0.02, 0.3, CREAM);
    if (len < 12) continue;
    const s0 = Math.min(5, len * 0.2);
    for (const [y0, y1] of [[floor + 1.1, floor + 3.8], [floor + 4.7, floor + 7.2]]) {
      wall(plain, f, s0, len - s0, y0 - 0.15, y1 + 0.15, CREAM, 0.06);
      wall(plain, f, s0 + 0.2, len - s0 - 0.2, y0, y1, '#2f3a40', 0.1);
      for (let sc = s0; sc <= len - s0 + 0.01; sc += 1.3) box(plain, f, sc - 0.07, sc + 0.07, y0 - 0.15, y1 + 0.15, 0.04, 0.16, CREAM);
    }
  }
  cap(plain, ring, top + 0.35, '#8c8a84');
}

// ---------------------------------------------------------------------------------------------------
// Edificio de la Junta de Obras del Puerto, hoy Autoridad Portuaria (1926): planta baja de sillería
// con grandes ventanas en arco y rejas de forja, cornisa con modillones, planta noble blanca con
// balconcillos y ventanas con frontones triangulares y curvos alternos, y balaustrada. Fotos obras-1,
// obras-2 y obras-3 (Ricote, Ortega y P4K1T0). Aproximado: el reparto de huecos, la altura y el pabellón
// de entrada (puesto en el lado sur, sin comprobar); inventadas las fachadas que no salen en las fotos.
function obras({ world, m: { plain, ashlar } }) {
  const outline = buildingOf(world, 'obras').p;
  // El muro se mete un metro: la cornisa, los balcones y el pabellón salen hasta la línea de la huella.
  const ring = inset(outline, 1);
  const base = lowest(world, outline);
  const floor = highest(world, outline) + 0.1;
  const noble = floor + 5.8;
  const top = floor + 12.2;
  const WHITE = '#ece7da';
  const STONE = '#dcc59c';
  const MARBLE = '#c9c4b8';
  const edges = edgesOf(ring);
  for (const e of edges) {
    const { f, len } = e;
    wall(plain, f, 0, len, base, floor + 0.9, MARBLE, 0.05);
    wall(ashlar, f, 0, len, base, noble, STONE);
    wall(plain, f, 0, len, noble, top, WHITE);
    // Cornisa con modillones entre plantas.
    box(plain, f, 0, len, noble - 0.45, noble, -0.1, 0.65, '#efe9da');
    box(plain, f, 0, len, noble, noble + 0.15, -0.1, 0.55, '#d9d2c0');
    // Pilastras de esquina de la planta noble y cornisa alta con balaustrada.
    for (const s of [0.9, len - 0.9]) box(plain, f, s - 0.9, s + 0.9, noble, top, -0.05, 0.3, WHITE);
    box(plain, f, 0, len, top - 0.55, top, -0.1, 0.8, '#efe9da');
    box(plain, f, 0, len, top, top + 0.22, -0.2, 0.6, '#efe9da');
    box(plain, f, 0, len, top + 0.82, top + 1.02, -0.2, 0.6, '#efe9da');
    for (let s = 0.3; s < len; s += 1.2) box(plain, f, s - 0.12, s + 0.12, top + 0.22, top + 0.82, 0, 0.4, '#e4ddca');
    for (const s of [0.5, len - 0.5, len / 2]) box(plain, f, s - 0.3, s + 0.3, top, top + 1.5, -0.2, 0.6, '#efe9da');
    const entrance = e.i === 2;
    for (const s of bays(len, 4.2, 1.8)) {
      const gate = entrance && Math.abs(s - len / 2) < 4.3;
      // Ventana baja en arco con reja (el pabellón de entrada lleva tres arcos abiertos).
      if (!gate) {
        hueco(plain, f, s, 1.6, floor + 0.9, floor + 4.9, '#1d1b19', '#efe6cf', true);
        grille(plain, f, s, 1.6, floor + 0.9, floor + 4.1, 0.12, IRON, 0.19);
        for (const y of [1.8, 3.0]) wall(plain, f, s - 0.8, s + 0.8, floor + y, floor + y + 0.05, IRON, 0.13);
        box(plain, f, s - 0.2, s + 0.2, noble - 0.95, noble - 0.45, 0.0, 0.3, '#efe9da');
      }
      // Planta noble: balconcillo, ventana y frontón.
      if (!gate) {
        box(plain, f, s - 1.1, s + 1.1, noble + 0.15, noble + 0.5, 0, 0.7, '#efe9da');
        wall(plain, f, s - 1, s + 1, noble + 0.5, noble + 1.2, '#cfc7b3', 0.66);
        box(plain, f, s - 1.1, s + 1.1, noble + 1.2, noble + 1.3, 0.1, 0.7, '#efe9da');
      }
      hueco(plain, f, s, 1.3, noble + 1.6, noble + 5.2, '#3b4a52', '#f3eddc', false);
      const triangle = Math.round((s - 1.8) / 4.2) % 2 === 0;
      if (triangle) slab(plain, f, [[s - 1.1, noble + 5.4], [s + 1.1, noble + 5.4], [s, noble + 6.2]], 0.0, 0.2, '#efe9da');
      else arch(plain, f, s, noble + 5.4, 0, 1.1, 0.0, 0.2, '#efe9da', 8);
    }
    if (entrance) {
      // Pabellón de entrada: tres arcos con farolas y balcón corrido encima.
      const mid = len / 2;
      box(plain, f, mid - 6.4, mid + 6.4, base, noble, 0.0, 1.0, STONE);
      for (const d of [-3.6, 0, 3.6]) {
        hueco(plain, f, mid + d, 2.2, floor + 0.3, floor + 4.9, '#2a1d14', '#efe6cf', true, 1.0);
        grille(plain, f, mid + d, 2.2, floor + 0.3, floor + 3.7, 1.14, IRON, 0.25);
        box(plain, f, mid + d - 0.2, mid + d + 0.2, floor + 2.6, floor + 3.1, 1.1, 1.5, '#4a3f2a');
      }
      box(plain, f, mid - 6.9, mid + 6.9, noble - 0.45, noble + 0.1, 0.0, 1.5, '#efe9da');
      box(plain, f, mid - 6.9, mid + 6.9, noble + 1.0, noble + 1.1, 1.3, 1.5, '#efe9da');
      for (let s = mid - 6.8; s < mid + 6.9; s += 0.5) box(plain, f, s - 0.07, s + 0.07, noble + 0.1, noble + 1.0, 1.3, 1.45, '#efe9da');
      slab(plain, f, [[mid - 6, top + 1], [mid + 6, top + 1], [mid + 5, top + 2.2], [mid + 2.5, top + 2.6], [mid, top + 3.4], [mid - 2.5, top + 2.6], [mid - 5, top + 2.2]], -0.2, 0.4, '#efe9da');
      disc(plain, f, mid, top + 1.9, 0.5, 0.45, '#cfa968', 8);
    }
  }
  cap(plain, ring, top, '#5c5b5d');
}

export function buildHistoric(world) {
  const maps = textures();
  const m = { plain: mesher(1), ashlar: mesher(1.8), brick: mesher(1.2), tile: mesher(2), rubble: mesher(2) };
  const c = { world, m };
  const group = new THREE.Group();
  group.name = 'historic';
  const makers = { antiguones, autopsias, obras, artilleria, estacion, guardiamarinas, portada, asamblea, capitania, cofradia, regatas, regatasAntiguo, cuartel, turismo };
  const count = () => Object.values(m).reduce((sum, out) => sum + out.triangles(), 0);
  // Triángulos de cada edificio, para el presupuesto.
  const triangles = {};
  for (const [key, make] of Object.entries(makers)) {
    if (!buildingOf(world, key)) continue;
    const before = count();
    make(c);
    triangles[key] = count() - before;
  }
  group.userData.triangles = triangles;
  for (const [key, out] of Object.entries(m)) {
    if (!out.triangles()) continue;
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, map: maps[key] ?? null, side: THREE.DoubleSide });
    group.add(Object.assign(new THREE.Mesh(out.geometry(), material), { name: key }));
  }
  return group;
}
