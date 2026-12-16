// Palacio de Capitanía General, Gobierno Militar y baterías de costa (San Fulgencio, General Fajardo y
// San Leandro). Los castillos de la Atalaya y de San Julián están en castillos.js, sobre el relieve real.
// Huellas de OpenStreetMap; formas aproximadas a partir de fotos de Wikimedia Commons (ninguna imagen
// va en el juego). Catastro da la planta y número de pisos de las alas de Capitanía. Son aproximados
// la trasera y el ala este del Gobierno Militar, los interiores de las baterías, el emplazamiento
// Fajardo nº 3.
import * as THREE from '../vendor/three.module.js';
import { mesher, quad, frame, edgesOf, inset, ringDistance, wall, box, slab, arch, opening, cap, lathe, noise, textures } from './landmarks-kit.js';
import { pointInRing } from './world.js';
import { CAPITANIA_WINGS } from './rey-plan.js';

export const OUTER_IDS = {
  capitania: 'w359180048', // en OSM, «Fuerza de Acción Marítima»
  gobierno: 'w49261221', // en OSM, «Residencia del Coronel del Regimiento de Artillería»
  fulgencio: 'w223126673',
  fajardo1: 'w1067733018',
  fajardo2: 'w223129526',
  muralla: 'w223129528', // barrier=wall sin nombre pegada a la nº 2: city.js la alzaba como un bloque de pisos
  cuartel: 'r955151',
  leandro: 'w223133917',
  ruina: 'w223133384', // ruina junto a la Podadera: city.js la alzaba como un bloque de 10 m
};

// Ninguna calzada pisa estas huellas, así que pueden ser macizas. En las demás no se marca nada: una
// calle o una pista las muerde y la huella tiene que seguir dejando pasar por la calzada.
const SOLID = ['fulgencio', 'fajardo1', 'cuartel', 'leandro'];

// La batería Fajardo nº 3 es solo un punto en OSM (n3065082020, en -347, 1678): va 3 m al sureste,
// para dejar libre la carretera que pasa pegada.
export const FAJARDO3 = [-345.5, 1681.2];

// Los dos torreones semicirculares de las cabeceras del cuartel (w61494083 al este y w61494401 al oeste en OSM);
// cada uno va de una esquina de la fachada corta a la otra.
export const CUARTEL_TOWERS = [
  [[-433.1, 1728.2], [-429.2, 1726.8], [-425, 1727.2], [-421.6, 1728.7], [-418.7, 1731.2], [-417.8, 1735.9], [-417.6, 1740.3], [-420.1, 1743.4], [-423.2, 1746.3], [-427.5, 1747.7], [-430.6, 1747.1], [-433.5, 1745.7], [-437, 1742.5], [-428.3, 1738.2]],
  [[-461.1, 1702.1], [-464.2, 1698.6], [-467.7, 1696.1], [-472.8, 1695.9], [-476.7, 1697.8], [-480.2, 1701.3], [-481.4, 1705.2], [-481.6, 1710.2], [-478.8, 1713.7], [-475.3, 1716.7], [-471.4, 1717.3], [-466.2, 1716.2], [-470.7, 1707.1]],
];

// Los pozos de cañón de la batería nº 2: los lóbulos redondos de su traza (w223129526), centro y radio.
export const FAJARDO2_PITS = [[[-425.4, 1784.3], 3.6], [[-439.6, 1799], 3.2], [[-451.2, 1817], 3.6], [[-474, 1814], 3.8], [[-505.3, 1804], 3.8]];

// Batería de la Punta de la Podadera (w223133388, en ruinas), su muro (w223133387), el cuerpo de guardia
// (w223133385) y la ruina vecina (w223133384). Sin foto de detalle: parapetos rotos de altura irregular.
export const PODADERA = {
  battery: [[-369.1, 1981.9], [-398.9, 1986.6], [-409.8, 1999.3], [-418.8, 2011.6], [-425.2, 2014.8], [-418.6, 2034.1], [-389.7, 2037.4], [-358, 2030.1], [-343.3, 2014.9], [-350.2, 2008.7], [-359, 1997.5]],
  wall: [[-354.7, 1974.7], [-361.8, 1979.4], [-361.1, 1991.3], [-347.8, 2008], [-343.6, 2008.1], [-340, 2012]],
  guard: [[-394.4, 2013.9], [-382.6, 2017.2], [-382.4, 2011.3], [-384.3, 2006.2], [-389, 2001.9], [-396.8, 1999.3], [-399.9, 2004.8]],
  ruin: [[-402.1, 1956.2], [-398.7, 1966.8], [-386, 1962.8], [-389.4, 1952.2]],
  pits: [[[-405, 2018], 3.4], [[-385, 2026], 3.4], [[-362, 2018], 3.4]],
};

// Contornos levantados donde la huella la muerde una calle (como CIM_OUTLINE en civic.js). El primer
// lado del de Capitanía es la fachada principal; el último del Gobierno Militar, la de la plaza.
export const RETRACTED = {
  capitania: [[-185.6, -176.4], [-195.9, -193.9], [-238.5, -179.4], [-267.1, -169.6], [-265.4, -164.7], [-254.1, -128.7], [-253.5, -126.9], [-235.9, -73.6], [-227.7, -75.5], [-213.2, -81.1], [-215.3, -91.6], [-221.9, -126.3], [-223.9, -133.2], [-231.2, -158.9]],
  gobierno: [[-19.4, 142.6], [-2.6, 134.5], [-3, 156], [-0.3, 162.3], [-19.6, 162.3]],
  // El ala baja del Gobierno Militar, que trepa la ladera.
  ala: [[-3, 156], [-0.1, 156], [0, 156.7], [9.1, 157], [9.1, 159.4], [13.8, 157], [20.6, 171], [14.9, 173.6], [9.1, 162.3], [-0.3, 162.3]],
};


const indexOf = (world, id) => world.data.buildings.findIndex((b) => b.id === id);
const buildingOf = (world, key) => world.data.buildings[indexOf(world, OUTER_IDS[key])];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const at = ([x, z], y) => [x, y, z];
const pick = (list, a, b) => list[Math.floor(noise(a, b) * list.length)];
const plan = (f, s, t) => {
  const p = f.at(s, 0, t);
  return [p[0], p[2]];
};

// Puntos cada `every` metros como mucho, extremos incluidos.
function along(a, b, every) {
  const n = Math.max(1, Math.ceil(dist(a, b) / every));
  return Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
}

const AROUND = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4)]);
const roadNear = (world, [x, z], r) => world.onRoad(x, z) || AROUND.some(([dx, dz]) => world.onRoad(x + dx * r, z + dz * r) || world.onRoad(x + (dx * r) / 2, z + (dz * r) / 2));

// Puntos del contorno y de su interior, para saber hasta dónde sube y baja el terreno.
function samples(ring, every = 2) {
  const out = ring.flatMap((a, i) => along(a, ring[(i + 1) % ring.length], every));
  const xs = ring.map((p) => p[0]);
  const zs = ring.map((p) => p[1]);
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += every) {
    for (let z = Math.min(...zs); z <= Math.max(...zs); z += every) if (pointInRing(x, z, ring)) out.push([x, z]);
  }
  return out;
}
const lowest = (world, points) => Math.min(...points.map(([x, z]) => world.heightAt(x, z)));
const highest = (world, points) => Math.max(...points.map(([x, z]) => world.heightAt(x, z)));

// Los contornos que de verdad se levantan.
export function outerRings(world) {
  const out = {};
  if (buildingOf(world, 'capitania')) out.capitania = RETRACTED.capitania;
  if (buildingOf(world, 'gobierno')) Object.assign(out, { gobierno: RETRACTED.gobierno, ala: RETRACTED.ala });
  for (const key of SOLID) if (buildingOf(world, key)) out[key] = buildingOf(world, key).p;
  return out;
}

export function outerBuildings(world) {
  return new Set(Object.values(OUTER_IDS).map((id) => indexOf(world, id)).filter((i) => i >= 0));
}

export function solidOuter(world) {
  for (const key of SOLID) {
    const building = buildingOf(world, key);
    if (building) building.solid = true;
  }
  if (!roadNear(world, FAJARDO3, 5.4)) world.addObstacle(...FAJARDO3, 5.2);
}

const GLASS = '#33454f';
const HOLE = '#26201b';
const IRON = '#22262a';

// ---------------------------------------------------------------------------------------------------
// Palacio de Capitanía General: tres huecos de sillería clara a la plaza de San Sebastián.

const CREAM = '#e4d8bd';
const TRIM = '#f1e9d4';
const GRANITE = '#8f8a80';

// Balcón con losa, ménsulas y barandilla de forja.
function balcony({ plain }, f, s, half, y, depth = 0.7, col = TRIM) {
  box(plain, f, s - half, s + half, y - 0.22, y, 0, depth, col);
  for (const d of [-half + 0.35, half - 0.35]) box(plain, f, s + d - 0.14, s + d + 0.14, y - 0.55, y - 0.22, 0, depth * 0.6, col);
  box(plain, f, s - half, s + half, y + 0.98, y + 1.05, depth - 0.09, depth - 0.02, IRON);
  for (let u = s - half + 0.05; u <= s + half; u += 0.24) wall(plain, f, u - 0.025, u + 0.025, y, y + 1, IRON, depth - 0.05);
}

// Ventana con recercado y parteluz.
function sash({ plain }, f, s, w, y0, y1, trim, arched = false) {
  opening(plain, f, s - w / 2 - 0.22, s + w / 2 + 0.22, y0 - 0.05, y1 + 0.22, 0.04, trim, arched);
  opening(plain, f, s - w / 2, s + w / 2, y0, y1, 0.07, GLASS, arched);
  wall(plain, f, s - 0.04, s + 0.04, y0, y1, trim, 0.09);
}

function pediment({ plain }, f, s, y, half, rise, curved) {
  const shape = curved
    ? [[s - half, y], [s + half, y], [s + half * 0.72, y + rise * 0.7], [s + half * 0.35, y + rise * 0.95], [s, y + rise], [s - half * 0.35, y + rise * 0.95], [s - half * 0.72, y + rise * 0.7]]
    : [[s - half, y], [s + half, y], [s, y + rise]];
  slab(plain, f, shape, 0, 0.18, TRIM);
}

function palaceFront(m, { f, len }, floor, top) {
  const { plain } = m;
  const mid = len / 2;
  const sides = [len * 0.17, len * 0.83];
  // Almohadillado de la planta baja.
  for (let y = floor + 1.5; y < floor + 5.2; y += 0.55) wall(plain, f, 0, len, y, y + 0.05, '#bfb298', 0.03);
  // Pilastras que enmarcan el cuerpo central y las esquinas.
  for (const s of [0.4, len * 0.33, len * 0.67, len - 0.4]) box(plain, f, s - 0.4, s + 0.4, floor + 5.6, top - 1.4, 0, 0.14, TRIM);
  // Puerta de medio punto, toldo azul, faroles y escudo.
  opening(plain, f, mid - 2.2, mid + 2.2, floor, floor + 4.55, 0.06, TRIM, true);
  opening(plain, f, mid - 1.65, mid + 1.65, floor, floor + 4.2, 0.09, '#1c1a19', true);
  wall(plain, f, mid - 0.04, mid + 0.04, floor, floor + 4.1, '#4a4037', 0.11);
  box(plain, f, mid - 3.1, mid + 3.1, floor + 4.55, floor + 4.85, 0, 0.8, '#2c4c8f');
  wall(plain, f, mid - 3.1, mid + 3.1, floor + 4.62, floor + 4.72, '#e9e6dc', 0.82);
  for (const s of [mid - 3.6, mid + 3.6]) box(plain, f, s - 0.18, s + 0.18, floor + 3.2, floor + 3.95, 0.05, 0.4, '#3a3426');
  box(plain, f, mid + 3.1, mid + 4, floor + 1.9, floor + 2.9, 0, 0.08, '#c9bb9a');
  // Ventanas bajas enrejadas.
  for (const s of sides) {
    sash(m, f, s, 2.1, floor + 1.2, floor + 4.1, TRIM);
    for (let u = -0.9; u <= 0.91; u += 0.3) wall(plain, f, s + u - 0.025, s + u + 0.025, floor + 1.2, floor + 4.1, IRON, 0.13);
    for (const y of [1.5, 2.6, 3.8]) wall(plain, f, s - 1, s + 1, floor + y, floor + y + 0.06, IRON, 0.13);
  }
  // Principal: balcones corridos, frontones curvos a los lados y triangular sobre el arco central.
  for (const s of sides) {
    sash(m, f, s, 1.8, floor + 5.9, floor + 9.1, TRIM);
    pediment(m, f, s, floor + 9.55, 1.55, 0.75, true);
    balcony(m, f, s, 2, floor + 5.9);
  }
  sash(m, f, mid, 1.8, floor + 5.9, floor + 9.2, TRIM, true);
  pediment(m, f, mid, floor + 9.6, 1.8, 0.8, false);
  for (const d of [-1.65, 1.65]) box(plain, f, mid + d - 0.22, mid + d + 0.22, floor + 5.9, floor + 9.6, 0, 0.18, TRIM);
  balcony(m, f, mid, 2.8, floor + 5.9, 0.8);
  // Segundo piso.
  for (const s of sides) {
    sash(m, f, s, 1.2, floor + 10.8, floor + 12.9, TRIM);
    balcony(m, f, s, 1.7, floor + 10.8);
  }
  sash(m, f, mid, 1.2, floor + 10.8, floor + 12.9, TRIM);
  pediment(m, f, mid, floor + 13.15, 1.1, 0.55, false);
  balcony(m, f, mid, 2.5, floor + 10.8);
  // La bandera del balcón principal y la del tejado.
  quad(plain, f.at(mid - 0.04, floor + 6.5, 0.8), f.at(mid + 0.04, floor + 6.5, 0.8), f.at(mid + 0.04, floor + 10.4, 1.15), f.at(mid - 0.04, floor + 10.4, 1.15), '#8d7a52');
  for (const [y0, y1, col] of [[9.4, 10.2, '#b3242a'], [8, 9.4, '#e8b62c'], [7.2, 8, '#b3242a']]) wall(plain, f, mid + 0.08, mid + 0.95, floor + y0, floor + y1, col, 1);
  box(plain, f, mid - 0.05, mid + 0.05, top, top + 3.4, -1.05, -0.95, '#6d6a64');
  wall(plain, f, mid + 0.05, mid + 1.3, top + 2.6, top + 3.35, '#c4332c', -1);
}

function capitania(world, m, ring) {
  const { ashlar, plain } = m;
  const edges = edgesOf(ring);
  const [front] = edges;
  const base = lowest(world, samples(ring)) - 1;
  const floor = highest(world, along(front.a, front.b, 2));
  const top = floor + 15.4;
  const serviceRoof = floor + 4.75;
  for (const e of edges) {
    const { f, len } = e;
    if (e.i === front.i) {
      wall(ashlar, f, 0, len, base, top, CREAM);
      wall(ashlar, f, 0, len, base, floor + 0.9, GRANITE, 0.04);
      box(plain, f, 0, len, floor + 5.25, floor + 5.6, 0, 0.18, TRIM);
      box(plain, f, 0, len, top - 1.4, top - 1.1, 0, 0.22, TRIM);
      box(plain, f, 0, len, top - 0.35, top, -0.1, 0.45, TRIM);
      box(plain, f, 0, len, top, top + 0.55, -0.3, 0, CREAM);
      palaceFront(m, e, floor, top);
      continue;
    }
    // Las dependencias bajas dan al jardín. Los pabellones altos arrancan más atrás.
    const gardens = e.i >= 3 && e.i <= 8;
    wall(gardens ? plain : ashlar, f, 0, len, base, serviceRoof, gardens ? '#dbceb4' : CREAM);
    wall(ashlar, f, 0, len, base, floor + 0.72, '#9f9787', 0.035);
    box(plain, f, 0, len, serviceRoof - 0.36, serviceRoof, -0.11, 0.24, TRIM);
    for (const h of [0.92, 1.46, 1.99, 2.52, 3.05, 3.58]) {
      wall(plain, f, 0, len, floor + h, floor + h + 0.025, '#c2b9a2', 0.021);
    }
    const n = Math.floor(len / (gardens ? 4.9 : 4.45));
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) * len) / n;
      if (gardens && k % 5 === 3 && (e.i === 4 || e.i === 6)) {
        sash(m, f, s, 1.73, floor + 0.11, floor + 3.45, TRIM, true);
        box(plain, f, s - 0.97, s + 0.97, floor - 0.04, floor + 0.13, 0.0, 0.37, '#ccc2ae');
      } else {
        sash(m, f, s, gardens ? 1.52 : 1.32, floor + 1.18, floor + 3.53, TRIM);
        for (const u of [-0.55, -0.30, -0.05, 0.20, 0.45]) {
          wall(plain, f, s + u - 0.014, s + u + 0.014, floor + 1.16, floor + 3.57, IRON, 0.114);
        }
        for (const h of [1.32, 2.19, 3.32]) wall(plain, f, s - 0.70, s + 0.70, floor + h, floor + h + 0.036, IRON, 0.118);
      }
    }
    if (e.i === 4 || e.i === 6) {
      box(plain, f, 0, len, serviceRoof + 0.59, serviceRoof + 0.73, -0.19, 0.08, TRIM);
      for (let s = 0.26; s < len - 0.10; s += 0.40) {
        const [x, z] = plan(f, s, -0.07);
        lathe(plain, x, z, [[0.10, serviceRoof], [0.114, serviceRoof + 0.18], [0.068, serviceRoof + 0.43],
          [0.103, serviceRoof + 0.62]], 6, TRIM);
      }
    }
  }
  cap(plain, ring, serviceRoof, '#b0a38e');
  for (const [i, [floors, outline, ...patios]] of CAPITANIA_WINGS.entries()) {
    const roof = floor + (floors === 3 ? 11.62 : floors === 4 ? 15.42 : 16.75);
    cap(plain, outline, roof, floors === 3 ? '#ab8976' : '#9d8b7b', patios);
    for (const patio of patios) {
      for (const { f, len } of edgesOf(patio)) wall(plain, f, 0, len, serviceRoof - 0.024, roof, '#c6b59b');
    }
    for (const e of edgesOf(outline)) {
      const { f, len, out, mid } = e;
      if (len < 0.11 || (i === 9 && out[0] > 0.67 && mid[0] > -196)) continue;
      const outside = plan(f, len / 2, 0.21);
      const neighbor = CAPITANIA_WINGS.some(([level, p], j) => i !== j && level >= floors && pointInRing(...outside, p));
      if (neighbor) continue;
      wall(plain, f, 0, len, serviceRoof - 0.024, roof, '#ded1b5');
      box(plain, f, 0, len, roof - 0.25, roof + 0.13, -0.09, 0.16, TRIM);
      const amount = Math.floor(len / (out[0] < -0.4 ? 3.7 : 4.15));
      for (const h of [5.4, 9.18, 12.30]) {
        if (floor + h + 1.93 >= roof) continue;
        const y = floor + h;
        wall(plain, f, 0, len, y - 0.21, y - 0.10, '#c6b59b', 0.023);
        for (let j = 0; j < amount; j++) {
          const s = ((j + 0.50) * len) / amount;
          sash(m, f, s, h === 12.3 ? 1.02 : 1.34, y, y + 1.90, TRIM);
          box(plain, f, s - 0.82, s + 0.82, y - 0.17, y - 0.04, 0.015, 0.21, TRIM);
          if (h === 5.4 && out[0] < -0.44) balcony(m, f, s, 0.91, y - 0.04, 0.36);
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------------------------------
// Gobierno Militar (1870): gris azulado con esquinas y recercados blancos, tres plantas de huecos en
// arco rebajado y, a la plaza, tres arcos con abanico de forja.

const BLUE = '#a9b4c3';
const WHITE = '#ece9e1';
const SOCLE = '#b9a283';

function gobierno(world, m, block, wing) {
  const { plain, ashlar } = m;
  const edges = edgesOf(block);
  const west = edges.at(-1); // del vértice suroeste al noroeste
  const base = lowest(world, samples(block)) - 1;
  const floor = highest(world, along(west.a, west.b, 2));
  const top = floor + 16.8;
  for (const e of edges) {
    const { f, len } = e;
    wall(plain, f, 0, len, base, top, BLUE);
    wall(plain, f, 0, len, base, floor + 0.9, SOCLE, 0.05);
    for (const y of [5.4, 9.2, 12.9]) box(plain, f, 0, len, floor + y, floor + y + 0.2, 0, 0.12, WHITE);
    box(plain, f, 0, len, top - 0.6, top, -0.1, 0.4, WHITE);
    box(plain, f, 0, len, top, top + 0.6, -0.3, 0.05, '#b6bcc6');
    if (len < 4) continue;
    // Sillares alternos de las esquinas.
    for (let k = 0, y = floor + 0.9; y < top - 0.75; k++, y += 0.5) {
      const w = k % 2 ? 0.9 : 0.55;
      for (const [s0, s1] of [[0, w], [len - w, len]]) wall(plain, f, s0, s1, y, y + 0.45, WHITE, 0.07);
    }
    const n = len > 14 ? 4 : Math.floor(len / 3.6);
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) * len) / n;
      for (const y of [6.1, 9.8, 13.5]) {
        sash(m, f, s, 1.25, floor + y, floor + y + 2.2, WHITE, true);
        wall(plain, f, s - 0.6, s + 0.6, floor + y + 0.8, floor + y + 0.86, '#d8d6cf', 0.14);
        for (let u = -0.5; u <= 0.51; u += 0.25) wall(plain, f, s + u - 0.025, s + u + 0.025, floor + y, floor + y + 0.8, '#d8d6cf', 0.14);
      }
      // Rejas de la planta baja, donde la cuesta no las tapa.
      if (e.i !== west.i && world.heightAt(...plan(f, s, 0.5)) < floor + 1.4) {
        sash(m, f, s, 1.1, floor + 2, floor + 4.3, WHITE);
        for (let u = -0.36; u <= 0.37; u += 0.24) wall(plain, f, s + u - 0.025, s + u + 0.025, floor + 2, floor + 4.3, IRON, 0.12);
      }
    }
  }
  cap(plain, block, top, '#a29e95');
  // Los tres arcos; el del norte es ventana y los otros dos, portones blancos.
  const { f, len } = west;
  for (const [i, d] of [-3.9, 0, 3.9].entries()) {
    const s = len / 2 + d;
    const spring = floor + 3.2;
    arch(plain, f, s, spring, 1.5, 1.9, 0, 0.14, WHITE, 12);
    opening(plain, f, s - 1.5, s + 1.5, floor, spring + 1.5, 0.06, '#4b4a46', true);
    for (let k = 1; k < 8; k++) {
      const a = (k / 8) * Math.PI;
      quad(plain, f.at(s - 0.04, spring, 0.09), f.at(s + 0.04, spring, 0.09), f.at(s + Math.cos(a) * 1.45 + 0.04, spring + Math.sin(a) * 1.45, 0.09), f.at(s + Math.cos(a) * 1.45 - 0.04, spring + Math.sin(a) * 1.45, 0.09), WHITE);
    }
    box(plain, f, s - 1.5, s + 1.5, spring - 0.2, spring, 0, 0.12, WHITE);
    if (i === 2) {
      wall(plain, f, s - 1.35, s + 1.35, floor + 1, floor + 3, WHITE, 0.08);
      for (let u = -1.05; u <= 1.06; u += 0.7) wall(plain, f, s + u - 0.25, s + u + 0.25, floor + 1.1, floor + 2.9, GLASS, 0.1);
    } else {
      wall(plain, f, s - 1.4, s + 1.4, floor, floor + 3, '#dfe0dd', 0.08);
      wall(plain, f, s - 0.03, s + 0.03, floor, floor + 3, '#9a9c9c', 0.1);
    }
  }
  // Ala este, baja y ocre.
  const low = lowest(world, samples(wing)) - 1;
  const eave = highest(world, samples(wing)) + 2.8;
  for (const e of edgesOf(wing)) {
    wall(ashlar, e.f, 0, e.len, low, eave, '#c8a779');
    box(plain, e.f, 0, e.len, eave, eave + 0.35, -0.25, 0.1, '#b58f63');
  }
  cap(plain, wing, eave, '#a9906c');
}

// ---------------------------------------------------------------------------------------------------
// Baterías de costa.

const MASONRY = ['#b9a37f', '#ad9672', '#c2ad89', '#a99373'];
const CONCRETE = '#b8ae9a';

// Parapeto cerrado que sigue el terreno, entre el contorno y otro metido hacia dentro.
function parapet(world, { rubble }, ring, high, thick = 0.9) {
  const outer = inset(ring, 0.05);
  const inner = inset(ring, thick);
  const base = lowest(world, samples(ring)) - 1;
  outer.forEach((a, i) => {
    const j = (i + 1) % outer.length;
    const n = Math.max(1, Math.ceil(dist(a, outer[j]) / 2.5));
    const column = (k) => {
      const o = mix(a, outer[j], k / n);
      const q = mix(inner[i], inner[j], k / n);
      return { o, q, y: world.heightAt(...o) + high };
    };
    for (let k = 0; k < n; k++) {
      const [p, r] = [column(k), column(k + 1)];
      const tone = pick(MASONRY, i * 7 + k, 3);
      quad(rubble, at(p.o, base), at(r.o, base), at(r.o, r.y), at(p.o, p.y), tone);
      quad(rubble, at(p.q, base), at(r.q, base), at(r.q, r.y), at(p.q, p.y), tone);
      quad(rubble, at(p.o, p.y), at(r.o, r.y), at(r.q, r.y), at(p.q, p.y), '#cdbd9c');
    }
  });
}

// Pozo de cañón: anillo de hormigón con su piso y el perno central.
function gunPit(world, { plain }, [x, z], r) {
  const ground = [[x, z], ...AROUND.map(([dx, dz]) => [x + dx * r, z + dz * r])];
  const base = lowest(world, ground) - 1;
  const deck = highest(world, ground) + 0.15;
  lathe(plain, x, z, [[r, base], [r, deck + 0.8], [r - 0.7, deck + 0.8], [r - 0.7, deck], [0.01, deck]], 14, CONCRETE);
  lathe(plain, x, z, [[0.8, deck], [0.7, deck + 0.35], [0.25, deck + 0.4], [0.2, deck + 0.75], [0.01, deck + 0.8]], 8, '#6e675c');
}

// Nave abovedada con la boca en arco hacia `out`.
function casemate(world, { rubble, plain }, centre, out, width, depth) {
  const f = frame(centre, [-out[1], out[0]], out);
  const half = width / 2;
  const ground = samples([plan(f, -half, 0), plan(f, half, 0), plan(f, half, -depth), plan(f, -half, -depth)]);
  const base = lowest(world, ground) - 1;
  const floor = world.heightAt(...centre);
  const spring = Math.max(floor + 1.8, highest(world, ground) - 0.6);
  const curve = Array.from({ length: 9 }, (_, k) => [Math.cos((k / 8) * Math.PI) * half, spring + Math.sin((k / 8) * Math.PI) * half * 0.65]);
  slab(rubble, f, [[-half, base], [half, base], ...curve], -0.5, 0, '#c4ad87');
  opening(plain, f, -half + 0.9, half - 0.9, base, spring + 1, 0.04, HOLE, true);
  arch(plain, f, 0, spring - 0.3, half - 0.9, half - 0.55, 0, 0.12, '#cfbb95', 10);
  for (let k = 0; k < 8; k++) {
    const [a, b] = [curve[k], curve[k + 1]];
    quad(plain, f.at(a[0], a[1], 0), f.at(b[0], b[1], 0), f.at(b[0], b[1], -depth), f.at(a[0], a[1], -depth), CONCRETE);
  }
  slab(rubble, f, [[-half, base], [half, base], ...curve], -depth, -depth + 0.4, MASONRY[1]);
  for (const s of [-half, half]) wall(rubble, frame(plan(f, s, 0), [-out[0], -out[1]], f.along), 0, depth, base, spring, MASONRY[0]);
}

// San Fulgencio: parapeto, dos naves abovedadas hacia el camino, dos pozos y una escalera.
function fulgencio(world, m, ring) {
  parapet(world, m, ring, 1.5);
  const out = [0.97, -0.24];
  for (const s of [-3.2, 3.2]) casemate(world, m, [-700.5 + 0.24 * s, 1555.5 + 0.97 * s], out, 6.2, 9);
  for (const p of [[-716, 1541], [-732.5, 1553]]) gunPit(world, m, p, 3.6);
  const f = frame([-715, 1549], [0.97, -0.24], [0.24, 0.97]);
  const foot = lowest(world, [plan(f, 0, 0), plan(f, 4, 1.8)]) - 1;
  const head = world.heightAt(...plan(f, 0, 0.9));
  for (let k = 0; k < 8; k++) box(m.plain, f, k * 0.45, (k + 1) * 0.45, foot, head + 2.4 - k * 0.28, 0, 1.8, CONCRETE);
}

// Fajardo nº 1: la plataforma larga con sus pozos.
function fajardo1(world, m, ring) {
  parapet(world, m, ring, 1.8);
  for (const [p, r] of [[[-588.5, 1714], 3], [[-574.5, 1731], 3.6], [[-559.5, 1746], 3]]) {
    if (pointInRing(...p, ring) && ringDistance(...p, ring) >= r + 0.2) gunPit(world, m, p, r);
  }
}

// Tramos de las murallas de Fajardo que dejan libres las pistas.
function fajardo2Pieces(world, ring) {
  return edgesOf(ring).flatMap((e) => {
    const run = along(e.a, e.b, 1.6).map((p) => [p[0] - e.out[0] * 0.3, p[1] - e.out[1] * 0.3]);
    return run.slice(1).map((b, k) => ({ a: run[k], b, e }));
    // Fuera también lo que se sale de la traza en las puntas agudas.
  }).filter(({ a, b }) => along(a, b, 0.5).every((p) => !roadNear(world, p, 1.2) && (pointInRing(...p, ring) || ringDistance(...p, ring) < 0.1)));
}

function fajardo2(world, { rubble }, ring, pits = []) {
  const inPit = (p) => pits.some(([c, r]) => dist(p, c) < r + 0.4);
  for (const [i, { a, b }] of fajardo2Pieces(world, ring).entries()) {
    if (inPit(mix(a, b, 0.5))) continue;
    const length = dist(a, b);
    if (length < 0.05) continue;
    const u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const f = frame(a, u, [-u[1], u[0]]);
    const ground = [a, mix(a, b, 0.5), b].map((p) => world.heightAt(...p));
    box(rubble, f, 0, length, Math.min(...ground) - 1, Math.max(...ground) + 2, -0.25, 0.25, pick(MASONRY, i, 5));
  }
}

// Fajardo nº 3: sin huella ni foto propia, un pozo con su abrigo.
function fajardo3(world, m) {
  gunPit(world, m, FAJARDO3, 4.2);
  const f = frame([FAJARDO3[0], FAJARDO3[1] + 4], [1, 0], [0, -1]);
  const ground = [plan(f, -2.4, -0.6), plan(f, 2.4, -0.6), plan(f, -2.4, 0.6), plan(f, 2.4, 0.6)];
  const top = highest(world, ground) + 2.2;
  box(m.rubble, f, -2.4, 2.4, lowest(world, ground) - 1, top, -0.6, 0.6, MASONRY[1]);
  opening(m.plain, f, -0.7, 0.7, top - 2.4, top - 0.4, 0.64, HOLE, true);
}

// Cuartel defensivo de Fajardo: sillería en torno a un patio estrecho, con aspilleras y una garita.
function cuartel(world, { ashlar, plain }, { p: ring, holes = [] }) {
  const ground = samples(ring);
  const base = lowest(world, ground) - 1;
  const top = highest(world, ground) + 3.8;
  const stone = '#bfa983';
  const faces = (r, flip) => {
    for (const e of edgesOf(r)) {
      const f = flip ? { at: (s, y, t = 0) => e.f.at(s, y, -t) } : e.f;
      wall(ashlar, f, 0, e.len, base, top, stone);
      box(plain, f, 0, e.len, top - 0.4, top - 0.1, 0, 0.18, '#d3c09c');
      const n = Math.floor(e.len / 3.6);
      for (let k = 0; k < n; k++) {
        const s = ((k + 0.5) * e.len) / n;
        const y = f.at(s, 0, 0.5);
        const soil = world.heightAt(y[0], y[2]);
        for (const sill of [top - 2.6, top - 6, top - 9.2]) {
          if (sill > soil + 0.5) opening(plain, f, s - 0.45, s + 0.45, sill, sill + 1.5, 0.05, HOLE, true);
        }
      }
    }
  };
  faces(ring, false);
  for (const hole of holes) faces(hole, true);
  // Torreones semicirculares de las cabeceras, a la altura del cuartel, con aspilleras y azotea.
  for (const trace of CUARTEL_TOWERS) {
    const tower = clearOfRoads(world, trace);
    const face = tower.length - 1;
    edgesOf(tower).forEach((e, i) => {
      if (i === face) return;
      wall(ashlar, e.f, 0, e.len, base, top, stone);
      for (const sill of [top - 2.6, top - 6]) {
        const p = e.f.at(e.len / 2, 0, 0.5);
        if (e.len > 2.6 && sill > world.heightAt(p[0], p[2]) + 0.5) opening(plain, e.f, e.len / 2 - 0.35, e.len / 2 + 0.35, sill, sill + 1.3, 0.05, HOLE, true);
      }
      box(plain, e.f, 0, e.len, top, top + 0.7, -0.45, 0, '#c8b48f');
      for (const p of along(e.a, e.b, 1.5)) world.addObstacle(...p, 0.9);
    });
    cap(plain, tower, top, '#a8977a');
  }
  for (const e of edgesOf(ring)) box(plain, e.f, 0, e.len, top, top + 0.7, -0.45, 0, '#c8b48f');
  const flat = (r) => r.map(([x, z]) => new THREE.Vector2(x, z));
  const all = [...ring, ...holes.flat()];
  for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(flat(ring), holes.map(flat))) plain.tri(at(all[i], top), at(all[j], top), at(all[k], top), '#a8977a');
  const [x, z] = inset(ring, 3)[0];
  lathe(ashlar, x, z, [[1.5, top], [1.5, top + 3], [1.75, top + 3.2], [0.9, top + 4.2], [0.01, top + 4.5]], 8, '#c6b08a');
}

// Encoge el semicírculo hacia su fachada hasta que deja libre la calzada que lo roza (la del este).
function clearOfRoads(world, ring) {
  const [a, b] = [ring[0], ring[ring.length - 1]];
  const centre = mix(a, b, 0.5);
  for (let k = 1; k >= 0.5; k -= 0.02) {
    const r = ring.map((p) => mix(centre, p, k));
    if (edgesOf(r).every((e) => along(e.a, e.b, 0.5).every((p) => !roadNear(world, p, 1.4)))) return r;
  }
  return ring.map((p) => mix(centre, p, 0.5));
}

// Pozo de cañón que además frena al coche.
function pit(world, m, p, r) {
  gunPit(world, m, p, r);
  world.addObstacle(...p, r);
}

// Muro roto: tramos de altura irregular sobre el terreno y algún hueco.
function ruinedWall(world, { rubble }, line, high, thick, seed) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const length = dist(a, b);
    const u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const f = frame(a, u, [-u[1], u[0]]);
    const n = Math.max(1, Math.ceil(length / 2.2));
    for (let k = 0; k < n; k++) {
      const r = noise(seed + i * 13 + k, 7);
      if (r < 0.12) continue;
      const [s0, s1] = [(length * k) / n, (length * (k + 1)) / n];
      const middle = mix(a, b, (s0 + s1) / 2 / length);
      if (roadNear(world, middle, thick / 2 + 1)) continue;
      world.addObstacle(...middle, Math.max(0.8, (s1 - s0) / 2));
      const ground = [mix(a, b, s0 / length), mix(a, b, s1 / length)].map((p) => world.heightAt(...p));
      box(rubble, f, s0, s1, Math.min(...ground) - 1, Math.max(...ground) + high * (0.45 + r * 0.75), -thick / 2, thick / 2, pick(MASONRY, seed + k, i));
    }
  }
}

function podadera(world, m) {
  const P = PODADERA;
  const close = (r) => [...r, r[0]];
  ruinedWall(world, m, close(P.battery), 1.4, 1.1, 3);
  ruinedWall(world, m, P.wall, 1.8, 0.7, 11);
  ruinedWall(world, m, close(P.guard), 2.8, 0.6, 19);
  ruinedWall(world, m, close(P.ruin), 2.4, 0.6, 29);
  for (const [p, r] of P.pits) if (!roadNear(world, p, r + 0.5)) pit(world, m, p, r);
}

// San Leandro: casamatas enlucidas con la cubierta de tierra, puertas en arco (varias tapiadas) y la
// gran bóveda de un extremo. La coronación sigue la ladera.
function leandro(world, { rubble, plain }, ring) {
  const base = lowest(world, samples(ring)) - 1;
  const tops = ring.map(([x, z]) => world.heightAt(x, z) + 4.8);
  const edges = edgesOf(ring);
  const longest = edges.reduce((a, b) => (b.len > a.len ? b : a));
  for (const e of edges) {
    const { f, len, i } = e;
    const [y0, y1] = [tops[i], tops[(i + 1) % ring.length]];
    const top = (s) => y0 + ((y1 - y0) * s) / len;
    quad(rubble, f.at(0, base), f.at(len, base), f.at(len, y1), f.at(0, y0), pick(['#bcab8c', '#b3a183', '#c4b497'], i, 2));
    quad(plain, f.at(0, y0 - 0.35, 0.14), f.at(len, y1 - 0.35, 0.14), f.at(len, y1, 0.14), f.at(0, y0, 0.14), '#cfc3a9');
    quad(plain, f.at(0, y0, 0), f.at(len, y1, 0), f.at(len, y1, 0.14), f.at(0, y0, 0.14), '#cfc3a9');
    if (len < 12) continue;
    const big = i === longest.i;
    if (big) {
      const s = len - 4;
      const soil = world.heightAt(...plan(f, s, 0.3));
      arch(plain, f, s, soil + 1.4, 2.5, 3, 0, 0.14, '#c9b999', 12);
      opening(plain, f, s - 2.5, s + 2.5, soil - 0.6, soil + 3.9, 0.06, HOLE, true);
    }
    const n = Math.floor((len - (big ? 8 : 0)) / 3.3);
    for (let k = 0; k < n; k++) {
      const s = 1.8 + k * 3.3;
      const soil = world.heightAt(...plan(f, s, 0.3));
      if (soil + 3.2 > top(s) - 0.4) continue;
      opening(plain, f, s - 0.85, s + 0.85, soil - 0.4, soil + 3.15, 0.04, '#d0c2a4', true);
      opening(plain, f, s - 0.62, s + 0.62, soil - 0.4, soil + 2.9, 0.07, noise(i, k) < 0.5 ? HOLE : '#9c7356', true);
    }
  }
  const faces = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
  for (const [i, j, k] of faces) plain.tri(at(ring[i], tops[i] - 0.05), at(ring[j], tops[j] - 0.05), at(ring[k], tops[k] - 0.05), '#7d8055');
}

// ---------------------------------------------------------------------------------------------------
// Siluetas lejanas. Van en su sitio verdadero, fuera del mapa, sin niebla y con una calima propia. El
// sombreador acerca cada vértice a lo largo de su visual cuando queda más allá del plano lejano de la
// cámara: en pantalla no se mueve nada y no hace falta ampliar camera.far.

export function buildOuter(world) {
  const maps = textures();
  const m = { plain: mesher(1), ashlar: mesher(1.8), rubble: mesher(3) };
  const group = new THREE.Group();
  group.name = 'outer';
  const rings = outerRings(world);
  if (rings.capitania) capitania(world, m, rings.capitania);
  if (rings.gobierno) gobierno(world, m, rings.gobierno, rings.ala);
  if (rings.fulgencio) fulgencio(world, m, rings.fulgencio);
  if (rings.fajardo1) fajardo1(world, m, rings.fajardo1);
  for (const key of ['fajardo2', 'muralla']) {
    const trace = buildingOf(world, key);
    if (trace) fajardo2(world, m, trace.p, key === 'fajardo2' ? FAJARDO2_PITS : []);
  }
  if (buildingOf(world, 'fajardo2')) for (const [p, r] of FAJARDO2_PITS) if (!roadNear(world, p, r + 0.5)) pit(world, m, p, r);
  if (buildingOf(world, 'ruina')) podadera(world, m);
  fajardo3(world, m);
  if (rings.cuartel) cuartel(world, m, buildingOf(world, 'cuartel'));
  if (rings.leandro) leandro(world, m, rings.leandro);
  for (const [key, out] of Object.entries(m)) {
    if (!out.triangles()) continue;
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, map: maps[key] ?? null, side: THREE.DoubleSide });
    group.add(Object.assign(new THREE.Mesh(out.geometry(), material), { name: key }));
  }
  return group;
}
