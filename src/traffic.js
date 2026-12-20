// Tráfico ligero: unas decenas de coches que circulan por las calles alrededor del jugador.
// Van por la derecha, respetan el sentido único (road.o), frenan tras otros coches, peatones y el
// jugador, y se reciclan al quedar lejos. La lógica no necesita navegador (three solo para las mallas).
import * as THREE from '../vendor/three.module.js';
import { carBlocked, SEA_LIMIT, segmentDistance } from './world.js';
import { driveOffset, laneLayout, travelLanes } from './markings.js';
import { BUS_ROUTES, OSM_SIGNALS } from './transport-data.js';
import { ICUE_ROUTES } from './transit-data.js';
import { busInService, DEFAULT_TRAFFIC_HOUR, trafficDensity } from './transit.js';

// Medio ancho y medio largo de los coches de la IA.
export const AI_HALF = [0.85, 1.9];
const CRUISE = { motorway: 15, trunk: 14, primary: 11, secondary: 11, tertiary: 10, residential: 8, unclassified: 8, living_street: 4.5 };
const CELL = 40;
const LIFT = 0.22; // lo que city.js levanta la calzada pintada
const COLOURS = ['#d8d8d6', '#f4f4f2', '#2e3338', '#8c9196', '#1f4e8c', '#9b1c1f', '#1e6b4f', '#d9a31a', '#6d3b8f', '#c75b2a', '#4f8fb0'];

// Los túneles con perfil propio (road.y) también son calles para el tráfico: sin ellos los coches daban la
// vuelta en la boca. Su suelo es el del túnel, no el del monte de encima (tunnelOf).
const carRoad = (road) => (!road.t || Boolean(road.y)) && !road.access && road.w >= 3.5 && Object.hasOwn(CRUISE, road.k.replace(/_link$/, ''));
const tunnelIndex = new WeakMap();
export function tunnelOf(world, road) {
  if (!road?.t || !road.y) return null;
  if (!tunnelIndex.has(world)) tunnelIndex.set(world, new Map(world.tunnels.map((tunnel) => [tunnel.a, tunnel])));
  return tunnelIndex.get(world).get(road.p[0]) ?? null;
}

// ---------- grafo de calles (lo comparte pedestrians.js) ----------

const pointKey = ([x, z]) => (Math.round(x * 10) + 200000) * 1000000 + Math.round(z * 10) + 200000;

function makeEdge(id, road, pts, a, b) {
  const n = pts.length;
  const cum = new Float64Array(n);
  const dirs = [];
  for (let i = 1; i < n; i++) {
    const dx = pts[i][0] - pts[i - 1][0];
    const dz = pts[i][1] - pts[i - 1][1];
    const len = Math.hypot(dx, dz) || 1e-6;
    cum[i] = cum[i - 1] + len;
    dirs.push([dx / len, dz / len]);
  }
  // Normal «a la derecha» en cada vértice, a inglete para que la línea desplazada sea continua.
  const normals = new Float64Array(n * 2);
  for (let i = 0; i < n; i++) {
    const [ax, az] = dirs[Math.max(0, i - 1)];
    const [bx, bz] = dirs[Math.min(n - 2, i)];
    const scale = 1 / Math.max(0.7, 1 + ax * bx + az * bz);
    normals[i * 2] = -(az + bz) * scale;
    normals[i * 2 + 1] = (ax + bx) * scale;
  }
  return { id, road, pts, cum, normals, len: cum[n - 1], a, b, oneway: Boolean(road.o), first: dirs[0], last: dirs[n - 2] };
}

// Las calles comparten puntos en los cruces: se parten ahí y cada nudo anota por dónde se sale.
export function buildGraph(roads, accepts) {
  const list = roads.filter((r) => accepts(r) && r.p.length > 1);
  const count = new Map();
  for (const road of list) for (const p of road.p) count.set(pointKey(p), (count.get(pointKey(p)) ?? 0) + 1);
  const ids = new Map();
  const exits = [];
  const node = (p) => {
    const k = pointKey(p);
    if (!ids.has(k)) {
      ids.set(k, exits.length);
      exits.push([]);
    }
    return ids.get(k);
  };
  const edges = [];
  for (const road of list) {
    let from = 0;
    for (let i = 1; i < road.p.length; i++) {
      if (i < road.p.length - 1 && count.get(pointKey(road.p[i])) < 2) continue;
      const edge = makeEdge(edges.length, road, road.p.slice(from, i + 1), node(road.p[from]), node(road.p[i]));
      from = i;
      if (edge.len < 0.05) continue;
      edges.push(edge);
      exits[edge.a].push({ edge, dir: 1 });
      exits[edge.b].push({ edge, dir: -1 });
    }
  }
  // Rejilla de tramos para buscar dónde aparecer sin recorrer todas las calles.
  const grid = new Map();
  for (const edge of edges) {
    for (let i = 1; i < edge.pts.length; i++) {
      const [ax, az] = edge.pts[i - 1];
      const [bx, bz] = edge.pts[i];
      const steps = Math.ceil((edge.cum[i] - edge.cum[i - 1]) / (CELL / 2)) || 1;
      let previous;
      for (let k = 0; k <= steps; k++) {
        const key = cellKey(ax + ((bx - ax) * k) / steps, az + ((bz - az) * k) / steps);
        if (key === previous) continue;
        previous = key;
        if (!grid.has(key)) grid.set(key, []);
        grid.get(key).push(edge, i);
      }
    }
  }
  return { edges, exits, grid };
}

const cellKey = (x, z) => Math.floor(x / CELL) * 100000 + Math.floor(z / CELL);

// Un punto de calle al azar entre near y far metros de (x, z), o null si ese intento no acierta.
export function pickNear(graph, random, x, z, near, far, out) {
  const angle = random() * Math.PI * 2;
  const radius = near + random() * (far - near);
  const list = graph.grid.get(cellKey(x + Math.cos(angle) * radius, z + Math.sin(angle) * radius));
  if (!list) return null;
  const k = Math.floor(random() * (list.length / 2)) * 2;
  const edge = list[k];
  const i = list[k + 1];
  out.edge = edge;
  out.s = edge.cum[i - 1] + random() * (edge.cum[i] - edge.cum[i - 1]);
  return out;
}

// El punto a s metros del principio del recorrido (dir 1 de a hacia b), off metros a la derecha.
export function lanePoint(edge, dir, s, off, out) {
  const { pts, cum, normals, len } = edge;
  const d = Math.max(0, Math.min(len, dir > 0 ? s : len - s));
  let low = 1;
  let high = pts.length - 1;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (cum[mid] < d) low = mid + 1;
    else high = mid;
  }
  const i = low;
  const t = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
  const a = pts[i - 1];
  const b = pts[i];
  const j = (i - 1) * 2;
  const side = off * dir;
  out.x = a[0] + (b[0] - a[0]) * t + (normals[j] + (normals[j + 2] - normals[j]) * t) * side;
  out.z = a[1] + (b[1] - a[1]) * t + (normals[j + 1] + (normals[j + 3] - normals[j + 1]) * t) * side;
  return out;
}

// ---------- cajas orientadas ----------

// Solape de dos cajas {x, z, fx, fz, hw, hl}: 0 si no se tocan. Deja el eje de menor penetración en hit.
const hit = { x: 0, z: 0, reach: 0 };
export function overlap(a, b) {
  let best = Infinity;
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  for (let k = 0; k < 4; k++) {
    const box = k < 2 ? a : b;
    const ux = k % 2 ? box.fz : box.fx;
    const uz = k % 2 ? -box.fx : box.fz;
    const reach = a.hl * Math.abs(a.fx * ux + a.fz * uz) + a.hw * Math.abs(a.fz * ux - a.fx * uz)
      + b.hl * Math.abs(b.fx * ux + b.fz * uz) + b.hw * Math.abs(b.fz * ux - b.fx * uz);
    const pen = reach - Math.abs(dx * ux + dz * uz);
    if (pen <= 0) return 0;
    if (pen < best) {
      best = pen;
      hit.x = ux;
      hit.z = uz;
      hit.reach = reach;
    }
  }
  return best;
}

// ---------- mallas (también para pedestrians.js) ----------

// Une varias piezas [geometría, color] en una sola con color por vértice.
export function mergeParts(parts) {
  const position = [];
  const normal = [];
  const color = [];
  const index = [];
  const c = new THREE.Color();
  for (const [part, tone] of parts) {
    const base = position.length / 3;
    const vertices = part.attributes.position.count;
    position.push(...part.attributes.position.array);
    normal.push(...part.attributes.normal.array);
    c.set(tone);
    for (let i = 0; i < vertices; i++) color.push(c.r, c.g, c.b);
    if (part.index) {
      for (const i of part.index.array) index.push(base + i);
    } else {
      for (let i = 0; i < vertices; i++) index.push(base + i);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  return geometry;
}

export const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

export function instances(geometry, count) {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }), count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // Las instancias se mueven: unos límites calculados al principio las harían desaparecer.
  mesh.frustumCulled = false;
  const white = new THREE.Color('#ffffff');
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i, HIDDEN);
    mesh.setColorAt(i, white);
  }
  return mesh;
}

// Tipos de coche del tráfico. Todos caben en la misma huella (AI_HALF: 1,7 × 3,8 m) para que las colisiones no
// cambien. Cada uno sale de su silueta lateral extruida (capó, parabrisas, techo y portón con su inclinación),
// con el invernadero de cristal aparte, ruedas redondas con tapacubos, retrovisores, parrilla y paragolpes:
// las formas de los coches que más se ven por Cartagena (utilitario de portón, berlina, SUV compacto,
// furgoneta de reparto, pick-up y el taxi blanco), sin marcas ni logotipos. El blanco toma el color de cada coche.
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const GLASS = '#26333f';
const TYRE = '#151618';
const TRIM = '#2a2c2e';
const CHROME = '#b9bcbf';

// Extruye un perfil [[z, y], ...] (z hacia el morro) a lo ancho, centrado en x, con cantos achaflanados.
function side(profile, width, bevel = 0.05) {
  const shape = new THREE.Shape(profile.map(([z, y]) => new THREE.Vector2(z, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 1 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  g.rotateY(-Math.PI / 2);
  return g;
}
function wheel(x, z, r) {
  const tyre = new THREE.CylinderGeometry(r, r, 0.22, 10).rotateZ(Math.PI / 2).translate(x, r, z);
  const hub = new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.24, 8, 1, true).rotateZ(Math.PI / 2).translate(x, r, z);
  return [[tyre, TYRE], [hub, CHROME]];
}
// Coche a partir de sus perfiles: carrocería hasta la línea de cintura, cristales y techo.
function profileCar({ body, glass, roof, width = 1.72, glassWidth = 1.5, wheelbase, wheelR = 0.31, front, rear, mirrorZ, extras = [] }) {
  const parts = [[side(body, width), '#ffffff'], [side(glass, glassWidth, 0), GLASS]];
  if (roof) parts.push([side(roof, glassWidth + 0.06, 0), '#ffffff']);
  for (const z of [wheelbase / 2, -wheelbase / 2]) for (const x of [-0.8, 0.8]) parts.push(...wheel(x, z, wheelR));
  // Paragolpes y parrilla oscuros, retrovisores del color de la carrocería con el espejo negro.
  parts.push([box(1.66, 0.2, 0.1, 0, 0.42, front - 0.02), TRIM], [box(1.66, 0.2, 0.1, 0, 0.42, rear + 0.02), TRIM]);
  parts.push([box(0.9, 0.16, 0.05, 0, 0.66, front - 0.01), TRIM]);
  for (const x of [-0.93, 0.93]) parts.push([box(0.16, 0.12, 0.2, x, 1.05, mirrorZ), '#ffffff']);
  return [...parts, ...extras];
}
export const CAR_TYPES = {
  // Berlina: tres volúmenes, maletero marcado.
  turismo: () => profileCar({
    body: [[-1.9, 0.3], [1.9, 0.3], [1.92, 0.6], [1.85, 0.78], [0.95, 0.92], [0.7, 0.98], [-1.35, 0.98], [-1.85, 0.9], [-1.92, 0.6]],
    glass: [[0.72, 0.96], [0.05, 1.4], [-0.85, 1.4], [-1.38, 0.96]],
    roof: [[0.08, 1.38], [-0.88, 1.38], [-0.84, 1.45], [0.06, 1.45]],
    wheelbase: 2.65, front: 1.92, rear: -1.92, mirrorZ: 0.62,
  }),
  // Utilitario de portón: morro corto, techo largo y trasera casi vertical.
  compacto: () => profileCar({
    body: [[-1.78, 0.3], [1.78, 0.3], [1.8, 0.6], [1.72, 0.76], [1.05, 0.9], [0.75, 0.97], [-1.62, 0.97], [-1.78, 0.75]],
    glass: [[0.77, 0.95], [0.1, 1.42], [-1.45, 1.42], [-1.66, 0.95]],
    roof: [[0.12, 1.4], [-1.48, 1.4], [-1.46, 1.47], [0.1, 1.47]],
    wheelbase: 2.5, wheelR: 0.3, front: 1.8, rear: -1.78, mirrorZ: 0.65,
  }),
  // SUV compacto: más alto, cintura alta, protecciones negras en los pasos de rueda y barras de techo.
  todoterreno: () => profileCar({
    body: [[-1.88, 0.36], [1.88, 0.36], [1.9, 0.75], [1.82, 0.95], [1.0, 1.1], [0.72, 1.16], [-1.6, 1.16], [-1.88, 0.95]],
    glass: [[0.74, 1.14], [0.12, 1.62], [-1.42, 1.62], [-1.68, 1.14]],
    roof: [[0.14, 1.6], [-1.45, 1.6], [-1.43, 1.68], [0.12, 1.68]],
    width: 1.76, glassWidth: 1.56, wheelbase: 2.6, wheelR: 0.37, front: 1.9, rear: -1.88, mirrorZ: 0.66,
    extras: [
      [box(1.78, 0.16, 3.7, 0, 0.45, 0), TRIM],
      [box(0.06, 0.06, 1.5, -0.68, 1.74, -0.65), TRIM], [box(0.06, 0.06, 1.5, 0.68, 1.74, -0.65), TRIM],
    ],
  }),
  // Furgoneta de reparto: capó corto inclinado y caja alta hasta atrás, ventanas solo en la cabina.
  furgoneta: () => profileCar({
    body: [[-1.9, 0.32], [1.9, 0.32], [1.92, 0.68], [1.8, 0.9], [1.35, 1.02], [1.1, 1.05], [-1.9, 1.05]],
    glass: [[1.12, 1.03], [0.6, 1.55], [0.1, 1.55], [0.1, 1.03]],
    roof: [[0.6, 1.53], [-1.9, 1.53], [-1.9, 1.86], [0.2, 1.86], [0.55, 1.6]],
    width: 1.78, glassWidth: 1.6, wheelbase: 2.7, wheelR: 0.32, front: 1.92, rear: -1.9, mirrorZ: 0.95,
    extras: [[box(1.8, 0.82, 1.98, 0, 1.45, -0.9), '#ffffff'], [box(0.04, 0.7, 0.02, 0, 1.4, -1.91), TRIM]],
  }),
  // Pick-up: cabina doble delante y caja abierta detrás.
  pickup: () => profileCar({
    body: [[-1.9, 0.38], [1.9, 0.38], [1.92, 0.78], [1.84, 1.0], [1.05, 1.1], [0.85, 1.14], [-1.9, 1.14]],
    glass: [[0.87, 1.12], [0.35, 1.6], [-0.7, 1.6], [-0.75, 1.12]],
    roof: [[0.37, 1.58], [-0.72, 1.58], [-0.72, 1.66], [0.35, 1.66]],
    width: 1.76, glassWidth: 1.56, wheelbase: 2.9, wheelR: 0.38, front: 1.92, rear: -1.9, mirrorZ: 0.72,
    extras: [
      [box(1.6, 0.05, 1.05, 0, 1.15, -1.3), '#3a3c3e'],
      [box(1.4, 0.06, 0.06, 0, 1.75, -0.4), TRIM],
    ],
  }),
  // Taxi de Cartagena: berlina blanca con el módulo luminoso verde en el techo (el color lo fija paintFor).
  taxi: () => profileCar({
    body: [[-1.9, 0.3], [1.9, 0.3], [1.92, 0.6], [1.85, 0.78], [0.95, 0.92], [0.7, 0.98], [-1.35, 0.98], [-1.85, 0.9], [-1.92, 0.6]],
    glass: [[0.72, 0.96], [0.05, 1.4], [-0.85, 1.4], [-1.38, 0.96]],
    roof: [[0.08, 1.38], [-0.88, 1.38], [-0.84, 1.45], [0.06, 1.45]],
    wheelbase: 2.65, front: 1.92, rear: -1.92, mirrorZ: 0.62,
    extras: [[box(0.5, 0.16, 0.22, 0, 1.53, -0.4), '#2f9e44']],
  }),
};
// Altura de los faros de cada tipo (los pilotos van a lo ancho del morro y de la trasera).
const LAMP_Y = { turismo: 0.7, compacto: 0.72, todoterreno: 0.86, furgoneta: 0.8, pickup: 0.88, taxi: 0.7 };
export const CAR_TYPE_IDS = Object.keys(CAR_TYPES);

function carGeometry(type = 'turismo') {
  const body = CAR_TYPES[type]();
  const lights = [
    [box(0.34, 0.12, 0.04, -0.6, LAMP_Y[type], 1.94), '#fff4c2'], [box(0.34, 0.12, 0.04, 0.6, LAMP_Y[type], 1.94), '#fff4c2'],
    [box(0.3, 0.14, 0.04, -0.62, LAMP_Y[type], -1.94), '#ff2a20'], [box(0.3, 0.14, 0.04, 0.62, LAMP_Y[type], -1.94), '#ff2a20'],
  ];
  const geometry = mergeParts([...body, ...lights]);
  const lightStart = body.reduce((n, [part]) => n + part.attributes.position.count, 0);
  const emissive = new Float32Array(geometry.attributes.color.array.length);
  emissive.set(geometry.attributes.color.array.subarray(lightStart * 3), lightStart * 3);
  geometry.setAttribute('lampEmission', new THREE.BufferAttribute(emissive, 3));
  const rear = new Float32Array(geometry.attributes.position.count);
  rear.fill(1, lightStart + lights[0][0].attributes.position.count * 2);
  geometry.setAttribute('rearLamp', new THREE.BufferAttribute(rear, 1));
  return geometry;
}

// Varias mallas instanciadas, una por tipo, que se usan como una sola: el coche i va en la del tipo
// i % tipos, en su hueco floor(i / tipos). Comparten material.
export const typeOf = (i) => CAR_TYPE_IDS[i % CAR_TYPE_IDS.length];
function fleet(geometryOf, count) {
  const n = CAR_TYPE_IDS.length;
  const meshes = CAR_TYPE_IDS.map((type) => {
    const capacity = Math.max(1, Math.ceil(count / n));
    const m = instances(geometryOf(type), capacity);
    m.geometry.setAttribute('brakeLamp', new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1).setUsage(THREE.DynamicDrawUsage));
    m.name = `tráfico: ${type}`;
    return m;
  });
  for (const m of meshes) m.material = meshes[0].material;
  // Cada tipo conserva sus índices. Si cambia un coche, sólo se sube su lote.
  const dirty = new Uint8Array(n);
  const visible = new Uint8Array(count);
  for (const m of meshes) m.count = 0;
  return {
    meshes,
    material: meshes[0].material,
    flush() {
      for (let k = 0; k < n; k++) if (dirty[k]) {
        meshes[k].instanceMatrix.needsUpdate = true;
        dirty[k] = 0;
      }
    },
    setMatrixAt(i, matrix) {
      const k = i % n, m = meshes[k], slot = Math.floor(i / n);
      m.setMatrixAt(slot, matrix);
      visible[i] = matrix !== HIDDEN;
      if (visible[i]) m.count = Math.max(m.count, slot + 1);
      else while (m.count && !visible[(m.count - 1) * n + k]) m.count--;
      dirty[k] = 1;
    },
    getMatrixAt: (i, matrix) => meshes[i % n].getMatrixAt(Math.floor(i / n), matrix),
    setBrakeAt(i, braking) {
      const brake = meshes[i % n].geometry.attributes.brakeLamp;
      const slot = Math.floor(i / n);
      if (brake.getX(slot) === braking) return;
      brake.setX(slot, braking);
      brake.needsUpdate = true;
    },
    setColorAt(i, colour) {
      const m = meshes[i % n];
      m.setColorAt(Math.floor(i / n), colour);
      m.instanceColor.needsUpdate = true;
    },
  };
}
const TAXI = '#f4f4f2';
const paintFor = (i, colour) => (typeOf(i) === 'taxi' ? TAXI : colour);

function signalControls(world, graph, marks, group) {
  const locations = [
    ...OSM_SIGNALS.map((p) => ({ p })),
    ...(marks?.nodes ?? []).filter((p) => p[2] === 's').map((p) => ({ p })),
    ...(marks?.crossings ?? []).filter((c) => c.t === 's').map(({ p }) => ({
      p: [(p[0] + p.at(-2)) / 2, (p[1] + p.at(-1)) / 2],
      across: [p.at(-2) - p[0], p.at(-1) - p[1]],
    })),
  ];
  const perEdge = new Map();
  const all = [];
  const pole = new THREE.CylinderGeometry(0.055, 0.075, 2.85, 7).translate(0, 1.425, 0);
  const housing = new THREE.BoxGeometry(0.31, 0.73, 0.2).translate(0, 2.82, 0);
  const lamp = new THREE.SphereGeometry(0.082, 9, 6);
  const batches = new Map();
  const metal = new THREE.MeshLambertMaterial({ vertexColors: true });
  const glass = new THREE.MeshBasicMaterial({ vertexColors: true });
  const dark = new THREE.Color('#202725');
  const lit = ['#fa232a', '#ffb500', '#13ed63'].map(color => new THREE.Color(color));
  const transform = new THREE.Object3D();
  const drawAt = {};
  const next = {};
  const junctions = [];

  for (const { p: [x, z], across } of locations) {
    let best;
    for (const edge of graph.edges) {
      if (edge.road.y || edge.road.span || edge.road.b) continue;
      for (let i = 1; i < edge.pts.length; i++) {
        const [a, b] = [edge.pts[i - 1], edge.pts[i]];
        if (x + 14 < Math.min(a[0], b[0]) || x - 14 > Math.max(a[0], b[0])
          || z + 14 < Math.min(a[1], b[1]) || z - 14 > Math.max(a[1], b[1])) continue;
        const len = edge.cum[i] - edge.cum[i - 1];
        if (len < 0.05) continue;
        const dx = (b[0] - a[0]) / len;
        const dz = (b[1] - a[1]) / len;
        const pos = Math.max(0, Math.min(len, (x - a[0]) * dx + (z - a[1]) * dz));
        const d = Math.hypot(x - a[0] - dx * pos, z - a[1] - dz * pos);
        const alignment = across ? Math.abs(dx * across[0] + dz * across[1]) / (Math.hypot(...across) || 1) : 0;
        const score = d + alignment * 12;
        if (d < 12 && (!best || score < best.score)) best = { edge, s: edge.cum[i - 1] + pos, dx, dz, score };
      }
    }
    if (!best) continue;
    const { edge, s, dx, dz } = best;
    // Los cruces peatonales del mismo cruce comparten el reloj de las dos fases.
    let junction = junctions.find(j => (j.x - x) ** 2 + (j.z - z) ** 2 < 24 ** 2);
    if (!junction) {
      junction = { x, z, offset: (Math.floor(x / 160) * 7 + Math.floor(z / 160) * 11) % 46 };
      junctions.push(junction);
    }
    for (const dir of edge.oneway ? [1] : [1, -1]) {
      const progress = dir > 0 ? s : edge.len - s;
      // Coloca la línea unos metros antes del paso o del nudo semaforizado.
      const stopAt = progress - 3;
      if (stopAt < 1) continue;
      let list = perEdge.get(edge);
      if (!list) perEdge.set(edge, list = []);
      if (list.some((item) => item.dir === dir && Math.abs(item.stopAt - stopAt) < 10)) continue;
      lanePoint(edge, dir, stopAt, edge.road.w / 2 + 0.45, drawAt);
      lanePoint(edge, dir, stopAt + 1, edge.road.w / 2 + 0.45, next);
      // Dos mallas por zona en lugar de cinco por semáforo. Se conservan
      // las normales y los tres focos cambian de color de forma independiente.
      const key = Math.floor(drawAt.x / 400) + ',' + Math.floor(drawAt.z / 400);
      if (!batches.has(key)) batches.set(key, { bodies: [], bulbs: [], controls: [] });
      const batch = batches.get(key);
      transform.position.set(drawAt.x, world.groundAt(drawAt.x, drawAt.z), drawAt.z);
      transform.rotation.y = Math.atan2(next.x - drawAt.x, next.z - drawAt.z);
      transform.updateMatrix();
      for (const part of [pole, housing]) {
        batch.bodies.push([part.clone().applyMatrix4(transform.matrix), '#303936']);
      }
      const first = batch.bulbs.length * lamp.attributes.position.count;
      for (let i = 0; i < 3; i++) {
        const part = lamp.clone().translate(0, 3.06 - i * 0.24, -0.104);
        batch.bulbs.push([part.applyMatrix4(transform.matrix), dark]);
      }
      const axis = Math.abs(dx) >= Math.abs(dz) ? 0 : 1;
      const offset = junction.offset + axis * 23;
      const carLine = lanePoint(edge, dir, stopAt, 0, {});
      const control = { edge, dir, stopAt, x: carLine.x, z: carLine.z, dx: dx * dir, dz: dz * dir, offset, first, state: -1 };
      batch.controls.push(control);
      all.push(control);
      list.push(control);
    }
  }
  for (const batch of batches.values()) {
    const body = new THREE.Mesh(mergeParts(batch.bodies), metal);
    const lights = new THREE.Mesh(mergeParts(batch.bulbs), glass);
    body.name = 'Soportes de semáforos';
    lights.name = 'Luces de semáforos';
    body.matrixAutoUpdate = lights.matrixAutoUpdate = false;
    group.add(body, lights);
    const colors = lights.geometry.attributes.color.setUsage(THREE.DynamicDrawUsage);
    for (const control of batch.controls) control.colors = colors;
  }
  batches.clear();
  let previousSecond = -1;
  return {
    all, perEdge,
    update(clock) {
      // Los desfases y las duraciones de las tres fases son segundos enteros.
      const second = Math.floor(clock);
      if (second === previousSecond) return;
      previousSecond = second;
      for (const control of all) {
        const phase = ((clock + control.offset) % 46 + 46) % 46;
        const state = phase < 18 ? 2 : phase < 21 ? 1 : 0;
        if (control.state === state) continue;
        control.state = state;
        const { colors, first } = control;
        const count = lamp.attributes.position.count;
        for (let i = 0; i < 3; i++) {
          const color = i === state ? lit[i] : dark;
          for (let j = 0; j < count; j++) color.toArray(colors.array, (first + i * count + j) * 3);
        }
        colors.needsUpdate = true;
      }
    },
  };
}

// Busca calzada y sentido en la rejilla que usan los coches. Se hace al preparar
// el recorrido, pues algunos ejes de OSM difieren levemente de las calles dibujadas.
function transitLane(grids, x, z, fx, fz) {
  let score = Infinity;
  let best = null;
  for (const grid of grids) for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) {
    const list = grid.get(cellKey(x + ix * CELL, z + iz * CELL)) ?? [];
    for (let k = 0; k < list.length; k += 2) {
      const edge = list[k];
      const i = list[k + 1];
      const a = edge.pts[i - 1];
      const b = edge.pts[i];
      const length = edge.cum[i] - edge.cum[i - 1];
      const dot = ((b[0] - a[0]) * fx + (b[1] - a[1]) * fz) / length;
      if (Math.abs(dot) < 0.72 || (edge.oneway && dot < 0)) continue;
      const hit = segmentDistance(x, z, a, b);
      if (hit.d > 5) continue;
      const rank = hit.d + 4 * (1 - Math.abs(dot));
      if (rank >= score) continue;
      score = rank;
      const dir = dot > 0 ? 1 : -1;
      const off = travelLanes(edge.road, dir)[0];
      best = { road: edge.road, off: off + (hit.z - z) * fx - (hit.x - x) * fz };
    }
  }
  return best;
}

function transitRun(grids, route, pts) {
  const edge = makeEdge(0, { o: 1 }, pts, 0, 0);
  const loop = pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1];
  const stops = [];
  for (const stop of route.stops) {
    let best = 30;
    let progress;
    for (let i = 1; i < edge.pts.length; i++) {
      const [a, b] = [edge.pts[i - 1], edge.pts[i]];
      const { d, x, z } = segmentDistance(...stop.p, a, b);
      if (d >= best) continue;
      best = d;
      progress = edge.cum[i - 1] + Math.hypot(x - a[0], z - a[1]);
    }
    if (progress !== undefined) stops.push(progress);
  }
  const count = Math.ceil(edge.len / 6);
  const spacing = edge.len / count;
  const at = {};
  const to = {};
  const from = {};
  const samples = Array.from({ length: count + 1 }, (_, i) => {
    const s = i * spacing;
    lanePoint(edge, 1, s, 0, at);
    lanePoint(edge, 1, s + 1, 0, to);
    lanePoint(edge, 1, s - 1, 0, from);
    const len = Math.hypot(to.x - from.x, to.z - from.z);
    return transitLane(grids, at.x, at.z, (to.x - from.x) / len, (to.z - from.z) / len);
  });
  if (loop) samples[count] = samples[0];
  return { route, edge, stops: stops.sort((a, b) => a - b), spacing, samples, loop };
}

function urbanBuses(world, graph, group) {
  const vehicles = [];
  const routes = [...BUS_ROUTES, ...ICUE_ROUTES];
  const onMap = (x, z) => !world.data.limits || world.data.limits.some(([west, east, north, south]) => (
    x >= west && x <= east && z >= north && z <= south
  ));
  const tunnelGraph = buildGraph(world.data.roads, (road) => road.t && road.y);
  const grids = [graph.grid, tunnelGraph.grid];
  const tunnels = new Map(world.tunnels.map((tunnel) => [tunnel.a, tunnel]));
  const runs = routes.flatMap((route) => route.runs.map((pts) => transitRun(grids, route, pts)));
  const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const body = mergeParts([
    [box(2.42, 2.45, 10.1, 0, 1.65, 0), '#fff4e2'],
    [box(2.46, 0.64, 10.14, 0, 0.98, 0), '#a62839'],
    [box(2.48, 0.96, 9.4, 0, 2.26, 0), '#263e51'],
    [box(2.28, 1.04, 0.08, 0, 2.25, 5.08), '#293743'],
    [box(2.12, 0.34, 0.09, 0, 2.92, 5.09), '#191e23'],
    [box(0.055, 1.94, 1.31, -1.24, 1.63, 3.8), '#253747'],
    [box(0.065, 1.94, 0.035, -1.27, 1.63, 3.8), '#48575b'],
    ...[-1, 1].flatMap((side) => [
      [box(0.36, 0.14, 0.06, 0.9 * side, 0.84, 5.08), '#fff2c9'],
      [box(0.18, 0.30, 0.06, 0.96 * side, 0.93, -5.08), '#e62932'],
      ...[-3.1, -1.4, 0.4, 2.1].map((z) => [box(0.035, 0.95, 0.04, 1.244 * side, 2.26, z), '#c3c4bd']),
    ]),
    ...[-3.14, 3.14].map((z) => [new THREE.CylinderGeometry(0.52, 0.52, 2.5, 10).rotateZ(Math.PI / 2).translate(0, 0.55, z), '#212426']),
  ]);
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  const labels = new Map();
  for (const line of new Set(routes.map((route) => route.line))) {
    const canvas = globalThis.document?.createElement('canvas');
    if (!canvas) continue;
    canvas.width = 160;
    canvas.height = 36;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.fillStyle = '#191e23';
    ctx.fillRect(0, 0, 160, 36);
    ctx.fillStyle = '#f9ba48';
    ctx.font = 'bold 29px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(line.slice(1), 80, 28);
    labels.set(line, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) }));
  }
  const labelGeometry = new THREE.PlaneGeometry(1.95, 0.31).translate(0, 2.92, 5.145);
  for (const run of runs) {
    const icue = run.loop;
    const fractions = icue ? [0.09, 0.42, 0.75] : run.route.line === 'L12' ? [0.29] : [0.14, 0.62];
    for (const f of fractions) {
      const mesh = new THREE.Mesh(body, material);
      if (labels.has(run.route.line)) mesh.add(new THREE.Mesh(labelGeometry, labels.get(run.route.line)));
      mesh.name = run.route.name;
      if (icue) mesh.scale.set(0.94, 0.93, 0.75);
      mesh.visible = false;
      group.add(mesh);
      const s = run.edge.len * f;
      const nextStop = run.stops.findIndex((at) => at >= s);
      vehicles.push({ ...run, mesh, s, wait: 0, v: 7, stop: nextStop < 0 ? run.stops.length : nextStop,
        active: false, transit: true, hw: 1.21 * mesh.scale.x, hl: 5.05 * mesh.scale.z });
    }
  }
  const stands = new Set();
  const post = new THREE.CylinderGeometry(0.045, 0.06, 2.2, 6).translate(0, 1.1, 0);
  const panel = new THREE.BoxGeometry(0.42, 0.52, 0.1).translate(0, 2.15, 0);
  const inset = new THREE.BoxGeometry(0.27, 0.17, 0.12).translate(0, 2.17, 0);
  const sign = mergeParts([[post, '#6d7575'], [panel, '#215d9f'], [inset, '#f2f4ef']]);
  const signMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (const route of routes) for (const stop of route.stops) {
    if (stands.has(stop.id)) continue;
    stands.add(stop.id);
    const [x, z] = stop.p;
    if (!onMap(x, z)) continue;
    const mesh = new THREE.Mesh(sign, signMaterial);
    mesh.name = stop.name;
    mesh.position.set(x, world.groundAt(x, z), z);
    mesh.updateMatrix();
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
  }
  const p = {};
  const q = {};
  const tail = {};
  function atLane(bus, s, out) {
    const { edge, loop, samples, spacing } = bus;
    const distance = loop ? ((s % edge.len) + edge.len) % edge.len : Math.max(0, Math.min(edge.len, s));
    const t = distance / spacing;
    const i = Math.min(samples.length - 2, Math.floor(t));
    const a = samples[i];
    const b = samples[i + 1];
    const off = a && b ? a.off + (b.off - a.off) * (t - i) : (a ?? b)?.off ?? 1.5;
    lanePoint(edge, 1, distance, off, out);
    return (t - i < 0.5 ? a : b)?.road;
  }

  function position(bus) {
    const road = atLane(bus, bus.s, p);
    atLane(bus, bus.s + 2.5, q);
    atLane(bus, bus.s - 2.5, tail);
    const length = Math.hypot(q.x - tail.x, q.z - tail.z) || 1;
    bus.x = p.x;
    bus.z = p.z;
    bus.fx = (q.x - tail.x) / length;
    bus.fz = (q.z - tail.z) / length;
    return road;
  }

  function busGround(bus, road) {
    return world.groundAt(bus.x, bus.z, tunnels.get(road.p[0]), world.decks.own(road, bus.x, bus.z));
  }

  function update(dt, player, cars, signals, walkers, parked, hour) {
    for (const bus of vehicles) {
      if (!busInService(bus.route, hour)) {
        bus.active = bus.mesh.visible = false;
        continue;
      }
      const progress = bus.s;
      const road = position(bus);
      const near = Math.hypot(bus.x - player.x, bus.z - player.z) < 480;
      if (near && road) bus.y = busGround(bus, road);
      const stopAt = bus.stops[bus.stop];
      if (bus.wait > 0) bus.wait = Math.max(0, bus.wait - dt);
      else {
        const obstructs = (other) => {
          const dx = other.x - bus.x;
          const dz = other.z - bus.z;
          const height = other.level ?? other.y ?? 0;
          if (Math.abs(height - bus.y) >= 2.5 || Math.abs(dx) > 23 || Math.abs(dz) > 23) return false;
          const front = dx * bus.fx + dz * bus.fz;
          const otherHalf = other.hl ?? 0.5;
          if (front < 0 || Math.abs(dx * bus.fz - dz * bus.fx) >= bus.hw + (other.hw ?? 0.5)) return false;
          target = Math.min(target, Math.sqrt(7 * Math.max(0, front - bus.hl - otherHalf - 1.4)));
          return target < 0.05;
        };
        let target = 9;
        if (near && road) {
          obstructs(player);
          cars.some((other) => other.active && obstructs(other));
          parked.some(obstructs);
          walkers?.some((other) => other.active && obstructs(other));
          vehicles.some((other) => other !== bus && other.active && obstructs(other));
        }
        if (near) {
          for (const signal of signals) {
            if (signal.state !== 0 || signal.dx * bus.fx + signal.dz * bus.fz < 0.7) continue;
            const dx = signal.x - bus.x;
            const dz = signal.z - bus.z;
            const front = dx * bus.fx + dz * bus.fz;
            if (front < 1 || front > 29 || Math.abs(dx * bus.fz - dz * bus.fx) > signal.edge.road.w / 2) continue;
            target = Math.min(target, Math.sqrt(7 * Math.max(0, front - bus.hl - 0.3)));
          }
        }
        if (stopAt !== undefined) target = Math.min(target, Math.sqrt(5 * Math.max(0, stopAt - bus.s)) + 0.2);
        atLane(bus, bus.s + 10, q);
        const dx = q.x - bus.x;
        const dz = q.z - bus.z;
        if (dx * bus.fx + dz * bus.fz < 0.88 * Math.hypot(dx, dz)) target = Math.min(target, 4);
        bus.v = bus.v > target ? Math.max(target, bus.v - 7 * dt) : Math.min(target, bus.v + 1.4 * dt);
        bus.s += bus.v * dt;
        if (stopAt !== undefined && stopAt <= bus.s) {
          bus.s = stopAt;
          bus.stop++;
          bus.wait = 7;
          bus.v = 0;
        }
      }
      if (bus.s > bus.edge.len) {
        bus.s -= bus.edge.len;
        bus.stop = 0;
        if (!bus.loop) {
          bus.active = bus.mesh.visible = false;
          continue;
        }
      }
      const moved = bus.s !== progress;
      const surface = moved ? position(bus) : road;
      if (!near || !surface || !onMap(bus.x, bus.z)) {
        bus.active = bus.mesh.visible = false;
        continue;
      }
      if (moved) bus.y = busGround(bus, surface);
      if (bus.y < SEA_LIMIT || (!bus.active && Math.abs(bus.y - player.y) < 2.5 && overlap(bus, player))) {
        bus.active = bus.mesh.visible = false;
        continue;
      }
      bus.active = bus.mesh.visible = true;
      bus.mesh.position.set(bus.x, bus.y + LIFT, bus.z);
      bus.mesh.rotation.y = Math.atan2(bus.fx, bus.fz);
    }
  }
  return { vehicles, update };
}

// ---------- tráfico ----------

// options: random, max, near/far (anillo donde aparecen), drop (a qué distancia se reciclan),
// spawn: false para colocar los coches a mano (pruebas).
export function createTraffic(world, options = {}) {
  // Menos coches que antes (36): el centro se veía atascado.
  const { random = Math.random, max = 24, near = 60, far = 300, drop = 350, spawn = true, marks } = options;
  const graph = buildGraph(world.data.roads, carRoad);
  const usableCache = new Int8Array(graph.edges.length);
  const [halfW, halfL] = AI_HALF;

  const turnState = () => ({ ax: 0, az: 0, cx: 0, cz: 0, bx: 0, bz: 0 });
  const cars = Array.from({ length: max }, (_, id) => ({
    id, active: false, x: 0, z: 0, y: 0, level: 0, heading: 0, pitch: 0, v: 0, cruise: 0, stuck: 0, patience: 0, back: 0, blocker: null, yieldTo: null, holds: -1,
    fx: 0, fz: 1, hw: halfW, hl: halfL,
    edge: null, dir: 1, s: 0, off: 0,
    next: { edge: null, dir: 1, off: 0 }, r: 0, corner: 99, turn: turnState(),
    prevEdge: null, prevR: 0, prevCorner: 99, prevTurn: turnState(),
  }));

  const group = new THREE.Group();
  group.name = 'trafico';
  const signals = signalControls(world, graph, marks, group);
  const buses = spawn ? urbanBuses(world, graph, group) : null;
  // Sin coches aparcados en las calles (lo pidió el usuario); la lista queda vacía para las colisiones.
  const parked = [];
  let roadside = [...(buses?.vehicles ?? [])];
  let bodies = [...cars, ...roadside];
  let density = 1;
  let hour = DEFAULT_TRAFFIC_HOUR;
  let hourlyDensity = 1;
  let nextRetirement = 0;
  let clock = 0;
  const mesh = fleet(carGeometry, max);
  const lamps = { value: 0 };
  mesh.material.onBeforeCompile = (shader) => {
    shader.uniforms.nightLamps = lamps;
    shader.vertexShader = 'attribute vec3 lampEmission; attribute float rearLamp; attribute float brakeLamp; varying vec3 vLampEmission; varying float vBrake;\n' +
      shader.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvLampEmission = lampEmission; vBrake = brakeLamp * rearLamp;');
    shader.fragmentShader = 'uniform float nightLamps; varying vec3 vLampEmission; varying float vBrake;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += (nightLamps + 1.65 * vBrake) * vLampEmission;');
  };
  group.add(...mesh.meshes);
  const dummy = new THREE.Object3D();
  dummy.rotation.order = 'YXZ';
  const drawn = cars.map(() => ({ x: NaN, y: 0, z: 0, pitch: 0, heading: 0 }));

  // Por el centro de su carril, el mismo que pinta markings.js: a la derecha del eje en doble sentido y, en sentido
  // único, el carril del medio o el de la derecha (así no se rozan los ramales que se abren en horquilla).
  const laneOffset = (edge, dir = 1) => edge.oneway ? driveOffset(edge.road) : travelLanes(edge.road, dir)[0];

  // Una calle sirve si el coche cabe a lo largo de sus carriles; se comprueba la primera vez.
  function usable(edge) {
    if (!usableCache[edge.id]) {
      const at = { x: 0, z: 0 };
      const to = { x: 0, z: 0 };
      let ok = true;
      for (const dir of edge.oneway ? [1] : [1, -1]) {
        const off = laneOffset(edge, dir);
        for (let s = 0; ok && s <= edge.len; s += 3) {
          lanePoint(edge, dir, s, off, at);
          lanePoint(edge, dir, s + 1, off, to);
          if (to.x === at.x && to.z === at.z) continue;
          const tunnel = tunnelOf(world, edge.road);
          const level = tunnel ? world.groundAt(at.x, at.z, tunnel) : world.decks.own(edge.road, at.x, at.z) ?? world.heightAt(at.x, at.z);
          ok = !carBlocked(world, at.x, at.z, Math.atan2(to.x - at.x, to.z - at.z), AI_HALF, tunnel, level);
        }
      }
      usableCache[edge.id] = ok ? 1 : -1;
    }
    return usableCache[edge.id] === 1;
  }

  const allowed = (exit) => !(exit.edge.oneway && exit.dir < 0) && usable(exit.edge);
  const candidates = [];

  // La continuación al final del recorrido: al azar, sin media vuelta salvo en los fondos de saco.
  function chooseExit(edge, dir) {
    const end = dir > 0 ? edge.b : edge.a;
    const inx = dir > 0 ? edge.last[0] : -edge.first[0];
    const inz = dir > 0 ? edge.last[1] : -edge.first[1];
    candidates.length = 0;
    let sharp = null;
    let blind = null;
    for (const exit of graph.exits[end]) {
      if (exit.edge === edge && exit.dir === -dir) continue;
      if (!allowed(exit)) continue;
      const t = exit.dir > 0 ? exit.edge.first : exit.edge.last;
      if ((t[0] * inx + t[1] * inz) * exit.dir < -0.85) { sharp = exit; continue; }
      const after = exit.dir > 0 ? exit.edge.b : exit.edge.a;
      // Un sentido único sin salida (el borde del mapa) solo si no hay otra cosa.
      if (exit.edge.oneway && graph.exits[after].length < 2) { blind = exit; continue; }
      candidates.push(exit);
    }
    if (candidates.length) return candidates[Math.floor(random() * candidates.length)];
    if (blind || sharp) return blind ?? sharp;
    return edge.oneway ? null : { edge, dir: -dir };
  }

  // Elige la salida y prepara la curva (Bézier) que une los dos carriles en el cruce.
  function plan(car) {
    const exit = chooseExit(car.edge, car.dir);
    const { next, turn, edge, dir } = car;
    next.edge = exit?.edge ?? null;
    car.r = 0;
    car.corner = 99;
    car.turnSide = 0;
    car.pass = null;
    car.changeFrom = car.changeTo = car.off;
    if (!exit) return;
    next.dir = exit.dir;
    next.off = laneOffset(exit.edge, exit.dir);
    const r = Math.min(5, edge.len / 2, exit.edge.len / 2);
    car.r = r;
    lanePoint(next.edge, next.dir, r, next.off, turn);
    turn.bx = turn.x;
    turn.bz = turn.z;
    const node = dir > 0 ? edge.pts[edge.pts.length - 1] : edge.pts[0];
    const ix = dir > 0 ? edge.last[0] : -edge.first[0];
    const iz = dir > 0 ? edge.last[1] : -edge.first[1];
    const ox = next.dir > 0 ? next.edge.first[0] : -next.edge.last[0];
    const oz = next.dir > 0 ? next.edge.first[1] : -next.edge.last[1];
    const dot = ix * ox + iz * oz;
    const cross = ix * oz - iz * ox;
    car.turnSide = Math.abs(cross) > 0.3 ? Math.sign(cross) : 0;
    const lanes = travelLanes(edge.road, dir);
    const wanted = car.turnSide < 0 ? lanes.at(-1) : car.turnSide > 0 ? lanes[0] : car.off;
    const start = Math.max(car.s + 4, edge.len - r - 28, car.prevR + 2);
    if (lanes.length > 1 && wanted !== car.off && laneLayout(edge.road).width >= 2.45
      && edge.len - r - start >= 14 && !cars.some((other) => other !== car && other.active
        && other.edge === edge && other.dir === dir && Math.abs(other.s - car.s) < 30)) {
      car.changeTo = wanted;
      car.changeStart = start;
      car.changeLength = edge.len - r - start;
    }
    lanePoint(edge, dir, edge.len - r, car.changeTo, turn);
    turn.ax = turn.x;
    turn.az = turn.z;
    // Esquina: donde se cortan las líneas de los dos carriles.
    const q1x = node[0] - iz * car.changeTo;
    const q1z = node[1] + ix * car.changeTo;
    const q2x = node[0] - oz * next.off;
    const q2z = node[1] + ox * next.off;
    if (Math.abs(cross) > 0.25) {
      const t = Math.max(-5, Math.min(5, ((q2x - q1x) * oz - (q2z - q1z) * ox) / cross));
      turn.cx = q1x + ix * t;
      turn.cz = q1z + iz * t;
    } else if (dot > 0) {
      turn.cx = (q1x + q2x) / 2;
      turn.cz = (q1z + q2z) / 2;
    } else {
      turn.cx = node[0] + ix * r * 0.6;
      turn.cz = node[1] + iz * r * 0.6;
    }
    const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
    car.corner = angle < 0.35 ? 99 : Math.max(2.5, 7 - angle * 2.2);
  }

  const bezier = (t, u, out) => {
    const k = Math.max(0, Math.min(1, u));
    const a = (1 - k) * (1 - k);
    const b = 2 * k * (1 - k);
    const c = k * k;
    out.x = a * t.ax + b * t.cx + c * t.bx;
    out.z = a * t.az + b * t.cz + c * t.bz;
    return out;
  };

  // Dónde estará el coche cuando haya recorrido hasta s en su tramo actual.
  function path(car, s, out) {
    const { edge } = car;
    if (car.prevEdge && s < car.prevR) return bezier(car.prevTurn, (s + car.prevR) / (2 * car.prevR || 1), out);
    if (car.next.edge && s > edge.len - car.r) {
      if (s <= edge.len + car.r) return bezier(car.turn, (s - edge.len + car.r) / (2 * car.r || 1), out);
      return lanePoint(car.next.edge, car.next.dir, s - edge.len, car.next.off, out);
    }
    if (car.pass) {
      const t = Math.max(0, Math.min(1, (s-car.pass.start)/18, (car.pass.end-s)/18));
      return lanePoint(edge, car.dir, s, car.off + (car.pass.left-car.off)*t*t*(3-2*t), out);
    }
    const f = car.changeFrom === car.changeTo ? 0 : Math.max(0, Math.min(1, (s - car.changeStart) / car.changeLength));
    const off = car.changeFrom + (car.changeTo - car.changeFrom) * f * f * (3 - 2 * f);
    return lanePoint(edge, car.dir, s, off, out);
  }

  const p = { x: 0, z: 0 };
  const q = { x: 0, z: 0 };
  const pose = { x: 0, z: 0, fx: 0, fz: 1, heading: 0, hw: halfW, hl: halfL };

  function poseAt(car, s) {
    path(car, s, p);
    pose.x = p.x;
    pose.z = p.z;
    path(car, s + 1.2, q);
    const ax = q.x;
    const az = q.z;
    path(car, s - 1.2, q);
    const d = Math.hypot(ax - q.x, az - q.z);
    if (d > 1e-3) {
      pose.fx = (ax - q.x) / d;
      pose.fz = (az - q.z) / d;
    } else {
      pose.fx = car.fx;
      pose.fz = car.fz;
    }
    pose.heading = Math.atan2(pose.fx, pose.fz);
    return pose;
  }

  // Pone un coche en un tramo, a s metros en su sentido de marcha.
  function place(edge, dir, s, car = cars.find((c) => !c.active)) {
    if (!car) return null;
    Object.assign(car, { active: true, edge, dir, s, off: laneOffset(edge, dir), prevEdge: null, prevR: 0, prevCorner: 99, stuck: 0, patience: 0, back: 0, blocker: null, yieldTo: null, holds: -1, pitch: 0 });
    car.cruise = CRUISE[edge.road.k.replace(/_link$/, '')] * (0.85 + random() * 0.25);
    // En avenidas amplias también hay conductores que circulan despacio.
    if (car.id % 7 === 4 && edge.len > 110 && travelLanes(edge.road,dir).length > 1) car.cruise *= .62;
    plan(car);
    poseAt(car, s);
    Object.assign(car, { x: pose.x, z: pose.z, fx: pose.fx, fz: pose.fz, heading: pose.heading });
    const own = world.decks.own(edge.road, car.x, car.z) ?? world.heightAt(car.x, car.z);
    car.level = car.y = world.groundAt(car.x, car.z, tunnelOf(world, edge.road), own);
    car.v = car.cruise * 0.6;
    mesh.setColorAt(car.id, new THREE.Color(paintFor(car.id, COLOURS[Math.floor(random() * COLOURS.length)])));
    return car;
  }

  function remove(car) {
    car.active = false;
    clearIndicator(car.id);
    mesh.setBrakeAt(car.id, 0);
    // Quien esperaba detrás vuelve a tener paciencia: si no, la cola entera se esfumaría con él.
    for (const other of cars) {
      if (other.blocker !== car) continue;
      other.blocker = null;
      other.stuck = 0;
    }
    mesh.setMatrixAt(car.id, HIDDEN);
    mesh.flush();
    drawn[car.id].x = NaN;
  }

  const spot = { edge: null, s: 0 };
  const where = { x: 0, z: 0 };

  function trySpawn(player, free, first) {
    if (!pickNear(graph, random, player.x, player.z, first ? 20 : near, far, spot)) return false;
    const { edge } = spot;
    if (!usable(edge)) return false;
    const dir = edge.oneway || random() < 0.5 ? 1 : -1;
    const s = dir > 0 ? spot.s : edge.len - spot.s;
    // Ni recién llegado al final de un sentido único sin salida.
    if (edge.oneway && s > edge.len - 8 && graph.exits[edge.b].length < 2) return false;
    lanePoint(edge, dir, s, laneOffset(edge, dir), where);
    const dx = where.x - player.x;
    const dz = where.z - player.z;
    const d = Math.hypot(dx, dz);
    if (d < (first ? 20 : near) || d > far) return false;
    // Fuera de la vista inmediata: no delante y cerca.
    if (!first && d < 150 && dx * Math.sin(player.heading) + dz * Math.cos(player.heading) > d * 0.55) return false;
    for (const other of bodies) {
      if (other.active && Math.abs(other.x - where.x) < 10 && Math.abs(other.z - where.z) < 10) return false;
    }
    place(edge, dir, s, free);
    return true;
  }

  // ---------- el jugador no atraviesa a nadie ----------

  const me = { x: 0, z: 0, fx: 0, fz: 1, hw: 0, hl: 0, y: 0, vx: 0, vz: 0 };
  const last = { x: 0, z: 0, heading: 0, set: false };

  function readPlayer(player) {
    me.x = player.x;
    me.z = player.z;
    me.fx = Math.sin(player.heading);
    me.fz = Math.cos(player.heading);
    me.hw = player.spec?.half[0] ?? 0.9;
    me.hl = player.spec?.half[1] ?? 2.1;
    me.y = player.level ?? world.heightAt(player.x, player.z);
  }

  // Tras stepCar: si el jugador se ha metido en un coche, lo saca y le quita la velocidad hacia él.
  function collide(player) {
    let touched = false;
    const jumped = !last.set || Math.hypot(player.x - last.x, player.z - last.z) > 8;
    readPlayer(player);
    for (const car of bodies) {
      if ((!car.active && !car.parked) || Math.abs(car.x - me.x) > 8 || Math.abs(car.z - me.z) > 8 || Math.abs(car.y - me.y) > 2.5) continue;
      if (!overlap(car, me)) continue;
      // Recolocado encima de un coche (tecla R): se quita el coche.
      if (jumped) { if (!car.parked && !car.transit) remove(car); continue; }
      touched = true;
      let ux = hit.x;
      let uz = hit.z;
      const reach = hit.reach;
      // Hacia el lado por el que venía, aunque ya haya pasado de la mitad.
      if ((last.x - car.x) * ux + (last.z - car.z) * uz < 0) { ux = -ux; uz = -uz; }
      const push = reach - ((me.x - car.x) * ux + (me.z - car.z) * uz) + 0.01;
      const x = player.x + ux * push;
      const z = player.z + uz * push;
      if (!carBlocked(world, x, z, player.heading, player.spec?.half, player.tunnel, player.level)) {
        player.x = x;
        player.z = z;
      } else {
        player.x = last.x;
        player.z = last.z;
        player.heading = last.heading;
      }
      readPlayer(player);
      if (overlap(car, me) && !car.parked && !car.transit) remove(car);
      const into = player.vx * ux + player.vz * uz;
      if (into < 0) {
        player.vx = (player.vx - ux * into * 1.15) * 0.92;
        player.vz = (player.vz - uz * into * 1.15) * 0.92;
      }
      player.speed = player.vx * Math.sin(player.heading) + player.vz * Math.cos(player.heading);
    }
    Object.assign(last, { x: player.x, z: player.z, heading: player.heading, set: true });
    return touched;
  }

  // ---------- conducción ----------

  const PLAYER = { player: true };
  const obstacles = []; // [x, z, radio, dueño] repetidos
  let used = 0;
  function addCircle(x, z, r, owner) {
    obstacles[used++] = x;
    obstacles[used++] = z;
    obstacles[used++] = r;
    obstacles[used++] = owner;
  }
  function addBody(body, owner) {
    const k = body.hl - body.hw;
    addCircle(body.x, body.z, body.hw, owner);
    addCircle(body.x + body.fx * k, body.z + body.fz * k, body.hw, owner);
    addCircle(body.x - body.fx * k, body.z - body.fz * k, body.hw, owner);
  }

  // Distancia libre por delante del morro, mirando por donde de verdad va a pasar (curvas incluidas).
  function clearAhead(car, look, walkers) {
    used = 0;
    const range = look + halfL + 3;
    const relevant = (x, z, y) => Math.abs(x - car.x) < range && Math.abs(z - car.z) < range && Math.abs(y - car.y) < 2.5
      && (x - car.x) * car.fx + (z - car.z) * car.fz > -2.5;
    for (const other of cars) {
      if (other === car || !other.active || !relevant(other.x, other.z, other.y)) continue;
      // Si los dos se esperan, pasa el de número menor.
      if (other.blocker === car && car.id < other.id) continue;
      addBody(other, other);
    }
    for (const other of roadside) if ((other.active || other.parked) && relevant(other.x, other.z, other.y)) addBody(other, other);
    if (me.hw && relevant(me.x, me.z, me.y)) addBody(me, PLAYER);
    if (walkers) for (const w of walkers) if (w.active && w !== car.yieldTo && relevant(w.x, w.z, w.y)) addCircle(w.x, w.z, 0.3, w);
    car.blocker = null;
    if (!used) return Infinity;
    for (let d = 0.4; d <= look; d += 0.9) {
      path(car, car.s + halfL + d - halfW, p);
      for (let i = 0; i < used; i += 4) {
        const reach = halfW + obstacles[i + 2] + 0.12;
        if ((obstacles[i] - p.x) ** 2 + (obstacles[i + 1] - p.z) ** 2 < reach * reach) {
          car.blocker = obstacles[i + 3];
          return d;
        }
      }
    }
    return Infinity;
  }

  let people = null; // los peatones del paso en curso

  // Tampoco se avanza encima de un peatón (sí se puede dejar atrás al que está al lado).
  function walkerAt(car) {
    if (!people) return null;
    for (const w of people) {
      if (!w.active || w === car.yieldTo || Math.abs(w.x - pose.x) > 4 || Math.abs(w.z - pose.z) > 4 || Math.abs(w.y - car.y) > 2.5) continue;
      const dx = w.x - pose.x;
      const dz = w.z - pose.z;
      if (Math.abs(dx * pose.fx + dz * pose.fz) > halfL + 0.4 || Math.abs(dx * pose.fz - dz * pose.fx) > halfW + 0.4) continue;
      if (dx * dx + dz * dz < (w.x - car.x) ** 2 + (w.z - car.z) ** 2) return w;
    }
    return null;
  }

  function collides(car) {
    for (const other of cars) {
      if (other === car || !other.active || Math.abs(other.x - pose.x) > 6 || Math.abs(other.z - pose.z) > 6 || Math.abs(other.y - car.y) > 2.5) continue;
      if (overlap(pose, other)) return other;
    }
    for (const other of roadside) {
      if ((other.active || other.parked) && Math.abs(other.x - pose.x) < 8 && Math.abs(other.z - pose.z) < 8
        && Math.abs(other.y - car.y) < 2.5 && overlap(pose, other)) return other;
    }
    if (me.hw && Math.abs(me.x - pose.x) < 8 && Math.abs(me.z - pose.z) < 8 && Math.abs(me.y - car.y) < 2.5 && overlap(pose, me)) return PLAYER;
    return null;
  }

  // Puesto en la cola del jugador (1 = justo detrás); 0 si no está parado por su culpa.
  function queuedBehindPlayer(car) {
    let b = car.blocker;
    for (let i = 1; i <= max && b; i++) {
      if (b === PLAYER) return i;
      b = b.blocker;
    }
    return 0;
  }

  function moveTo(car, s) {
    const step = s - car.s;
    poseAt(car, s);
    const other = collides(car) ?? walkerAt(car);
    if (other) {
      car.v = 0;
      if (step > 0) car.blocker = other;
      return;
    }
    const level = world.groundAt(pose.x, pose.z, tunnelOf(world, car.edge.road), car.level);
    const slope = Math.max(-0.2, Math.min(0.2, (level - car.level) / (step || 1)));
    car.pitch += (Math.atan(slope) - car.pitch) * Math.min(1, Math.abs(step) / 2);
    car.x = pose.x;
    car.z = pose.z;
    car.fx = pose.fx;
    car.fz = pose.fz;
    car.heading = pose.heading;
    car.level = car.y = level;
    car.s = s;
  }

  // Cruces y confluencias de uno en uno: quien llega primero se lo queda hasta haberlo dejado atrás.
  const owners = new Array(graph.exits.length).fill(null);
  const roadPriority = ['living_street', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'];
  const priority = (road) => road.r ? 8 : roadPriority.indexOf(road.k.replace('_link', '')) - (road.k.endsWith('_link') ? 0.5 : 0);
  const destination = (car) => car.dir > 0 ? car.edge.b : car.edge.a;

  function signalLimit(car) {
    car.redWait = false;
    let limit = Infinity;
    for (const control of signals.perEdge.get(car.edge) ?? []) {
      const gap = control.stopAt - car.s - halfL;
      if (control.dir !== car.dir || control.state === 2 || gap < -0.3 || gap > 30) continue;
      if (control.state === 1 && car.v ** 2 / 10 > gap) continue;
      car.redWait = true;
      limit = Math.min(limit, Math.sqrt(6 * Math.max(0, gap)));
    }
    return limit;
  }

  // Velocidad máxima para no meterse en un cruce ocupado.
  function giveWay(car) {
    if (car.holds >= 0 && car.s > car.prevR + 4 && car.holds !== (car.dir > 0 ? car.edge.b : car.edge.a)) car.holds = -1;
    const node = car.dir > 0 ? car.edge.b : car.edge.a;
    const dist = car.edge.len - car.s;
    if (car.redWait || car.holds === node || dist > 14 || graph.exits[node].length < 3) return Infinity;
    const owner = owners[node];
    // Un dueño que ya no está, o que se ha quedado parado, no cuenta.
    if (!owner || owner === car || !owner.active || owner.holds !== node || owner.stuck > 4) {
      const preference = priority(car.edge.road);
      const higher = cars.find((other) => other !== car && other.active && other.edge !== car.edge && !other.redWait
        && destination(other) === node && other.edge.len - other.s < 13 && other.stuck < 3
        && (priority(other.edge.road) > preference
          || (priority(other.edge.road) === preference && (other.x - car.x) * -car.fz + (other.z - car.z) * car.fx > 1)));
      if (higher && dist >= halfL + 3) {
        car.blocker ??= higher;
        return Math.sqrt(6 * Math.max(0, dist - halfL - 4.5));
      }
      owners[node] = car;
      car.holds = node;
      return Infinity;
    }
    // Ya metido: no se frena en mitad.
    if (dist < halfL + 3) return Infinity;
    car.blocker ??= owner;
    return Math.sqrt(6 * Math.max(0, dist - halfL - 5));
  }

  // Solo adelantar en rectas largas con carril contiguo del mismo sentido.
  // El regreso también forma parte de path(), para que el radar frene al incorporarse.
  function passSlowVehicle(car) {
    const slow = car.blocker;
    if (!slow || slow.edge !== car.edge || slow.dir !== car.dir || slow.pass || slow.v < 1 ||
        slow.v > car.cruise*.66 || slow.cruise > car.cruise*.70 || slow.s-car.s < 11 ||
        car.edge.road.r || car.s < car.prevR+8 || car.changeTo !== car.off ||
        car.edge.len-car.s < 110 || car.pass || car.v < 6) return;
    const lanes = travelLanes(car.edge.road,car.dir);
    const i = lanes.indexOf(car.off);
    if (i<0 || i+1>=lanes.length || car.off-lanes[i+1]<2.7) return;
    if (cars.some(other=>other.active && other!==car && other!==slow &&
        other.edge===car.edge && other.dir===car.dir && other.s-car.s>-35 && other.s-car.s<100)) return;
    const end = car.s + 90;
    lanePoint(car.edge,car.dir,end,car.off,q);
    if (Math.hypot(q.x-car.x,q.z-car.z)<89.5) return;
    car.pass={start:car.s+2,end,left:lanes[i+1]};
  }

  function drive(car, dt, walkers) {
    // Dos que se cierran el paso: uno recula unos metros, espera y deja pasar al otro.
    if (car.back > 0) {
      car.back -= dt;
      car.v = 0;
      const low = car.prevEdge ? -car.prevR * 0.9 : 0;
      if (car.back > 2 && car.s > low) moveTo(car, Math.max(low, car.s - 2 * dt));
      return;
    }
    const look = Math.min(40, 4 + (car.v * car.v) / 7 + car.v * 0.5);
    if (car.pass && car.s > car.pass.end)car.pass=null;
    const gap = clearAhead(car, look, walkers);
    if (gap < 18) passSlowVehicle(car);
    // Reducir antes de entrar en una glorieta incluso si el enlace es tangencial.
    let target = car.edge.road.r ? Math.min(car.cruise,6.5) : car.cruise;
    if (car.next.edge?.road.r) target = Math.min(target,Math.sqrt(6.5**2 + 5*Math.max(0,car.edge.len-car.s-car.r)));
    const toTurn = Math.max(0, car.edge.len - car.r - car.s);
    target = Math.min(target, Math.sqrt(car.corner ** 2 + 5 * toTurn));
    if (car.s < car.prevR) target = Math.min(target, car.prevCorner);
    if (!car.next.edge) target = Math.min(target, Math.sqrt(5 * Math.max(0, car.edge.len - 0.5 - car.s)));
    if (gap !== Infinity) target = Math.min(target, Math.sqrt(8 * Math.max(0, gap - 1.3)));
    target = Math.min(target, car.signalTarget);
    target = Math.min(target, giveWay(car));
    // Pasando junto a un peatón que no se quitaba: al paso.
    if (car.patience > 0) target = Math.min(target, 1.5);
    car.v = target > car.v ? Math.min(target, car.v + 2.5 * dt) : Math.max(target, car.v - 9 * dt);

    if (car.v * dt > 1e-4) moveTo(car, car.s + car.v * dt);

    if (car.next.edge && car.s >= car.edge.len) {
      car.s -= car.edge.len;
      car.prevEdge = car.edge;
      car.prevR = car.r;
      car.prevCorner = car.corner;
      const spare = car.prevTurn;
      car.prevTurn = car.turn;
      car.turn = spare;
      car.edge = car.next.edge;
      car.dir = car.next.dir;
      car.off = car.next.off;
      plan(car);
    }
  }

  // A la vista: muy cerca, o por delante del jugador sin estar lejos. Ahí no desaparece ningún coche.
  const seen = (car, player) => {
    const dx = car.x - player.x;
    const dz = car.z - player.z;
    const d = Math.hypot(dx, dz);
    return d < 35 || (d < 150 && dx * Math.sin(player.heading) + dz * Math.cos(player.heading) > d * 0.4);
  };

  let first = true;
  const lampBoxes = [-1, 1].map((side) => mergeParts([1.92, -1.92].map((z) => [
    new THREE.BoxGeometry(0.17, 0.09, 0.06).translate(-side * 0.72, 0.73, z), '#ffad14',
  ])));
  const indicators = lampBoxes.map((geometry) => {
    const light = instances(geometry, max);
    light.material = new THREE.MeshBasicMaterial({ vertexColors: true });
    light.visible = false;
    group.add(light);
    return light;
  });
  const indicatorState = new Int8Array(max);
  const indicatorCount = [0, 0];
  const indicatorDirty = [false, false];
  const indicatorMatrix = new THREE.Matrix4();
  function clearIndicator(id) {
    if (!indicatorState[id]) return;
    const side = indicatorState[id] > 0 ? 1 : 0;
    indicators[side].setMatrixAt(id, HIDDEN);
    indicators[side].visible = --indicatorCount[side] > 0;
    indicatorDirty[side] = true;
    indicatorState[id] = 0;
  }
  let lastSignalPosition = null;
  function redViolation(player) {
    const prev = lastSignalPosition;
    lastSignalPosition = { x: player.x, z: player.z };
    if (!prev || player.air || player.spec?.water || player.tunnel) return false;
    const dx = player.x - prev.x, dz = player.z - prev.z;
    const length = Math.hypot(dx, dz);
    if (length === 0 || length > 8) return false;
    return signals.all.some((s) => s.state === 0 && Math.abs(player.x - s.x) < 10 && Math.abs(player.z - s.z) < 10
      && dx * s.dx + dz * s.dz > length * 0.62
      && (player.x - s.x) * s.dx + (player.z - s.z) * s.dz >= 0
      && (prev.x - s.x) * s.dx + (prev.z - s.z) * s.dz < 0
      && Math.abs((player.x - s.x) * -s.dz + (player.z - s.z) * s.dx) <= s.edge.road.w / 2);
  }
  // walkers (opcional): people.walkers, para no pasar por encima de quien cruza.
  function update(dt, player, walkers) {
    clock += dt;
    signals.update(clock);
    people = walkers ?? null;
    collide(player);
    readPlayer(player);
    buses?.update(dt, me, cars, signals.all, walkers, parked, hour);
    const targetCount = Math.round(max * density * hourlyDensity);
    if (spawn) {
      let activeCount = 0;
      for (const car of cars) if (car.active) activeCount++;
      if (first) {
        let n = 0;
        for (let i = 0; i < max * 60 && n < targetCount; i++) {
          const free = cars.find((c) => !c.active);
          if (!free) break;
          if (trySpawn(player, free, true)) n++;
        }
      } else if (activeCount < targetCount) {
        for (let i = 0; i < max; i++) {
          if (cars[i].active) continue;
          for (let k = 0; k < 4; k++) if (trySpawn(player, cars[i], false)) break;
          break;
        }
      } else if (activeCount > targetCount && clock >= nextRetirement) {
        const car = cars.find((car) => car.active && Math.hypot(car.x - player.x, car.z - player.z) > 100 && !seen(car, player));
        if (car) {
          remove(car);
          nextRetirement = clock + 1;
        }
      }
    }
    first = false;
    let matrixDirty = false;
    const blink = Math.floor(clock * 2.8) % 2 === 0;
    for (const car of cars) if (car.active) car.signalTarget = signalLimit(car);
    for (const car of cars) {
      if (!car.active) continue;
      const away = Math.hypot(car.x - player.x, car.z - player.z);
      if (away > drop) { remove(car); continue; }
      const previousSpeed = car.v;
      drive(car, dt, walkers);
      if (!car.active) continue;
      mesh.setBrakeAt(car.id, Number(previousSpeed - car.v > dt * 1.4
        || (car.v < 0.3 && (car.redWait || Boolean(car.blocker)))));
      car.stuck = car.v < 0.3 ? car.stuck + dt : 0;
      // Un peatón que no se quita: tras unos segundos arranca despacio y él se aparta (pedestrians.js).
      car.patience -= dt;
      if (car.stuck > 7 && car.blocker && car.blocker.v === undefined && car.blocker !== PLAYER && !car.blocker.parked) {
        car.patience = 3;
        car.yieldTo = car.blocker;
      } else if (car.patience <= 0) car.yieldTo = null;
      if (car.stuck > 2 && car.back <= 0 && car.blocker?.blocker === car && car.id > car.blocker.id) car.back = 4;
      // Atascos que no se deshacen solos: fuera. La cola del jugador se respeta, pero solo los primeros,
      // o con el coche aparcado en mitad de la calle acabaría allí todo el tráfico.
      // Igual con quien llega al final de un sentido único sin salida (el borde del mapa).
      const ended = !car.next.edge && car.s >= car.edge.len - 1.5;
      const queued = car.stuck > 8 ? queuedBehindPlayer(car) : 0;
      const spent = !car.redWait && (ended || (car.stuck > 12 && !queued) || queued > 3);
      // Un nudo que lleva tres cuartos de minuto cerrado, o la cola ya muy larga, se deshace a la vista.
      const knot = car.stuck > 45 && !queued && !ended;
      const tail = queued > 6 && car.stuck > 20 && away > 50;
      if (spent && (!seen(car, player) || knot || tail)) { remove(car); continue; }
      const y = Math.max(car.y, SEA_LIMIT) + LIFT;
      const lastDraw = drawn[car.id];
      const moved = lastDraw.x !== car.x || lastDraw.y !== y || lastDraw.z !== car.z
        || lastDraw.pitch !== car.pitch || lastDraw.heading !== car.heading;
      if (moved) {
        dummy.position.set(car.x, y, car.z);
        dummy.rotation.set(-car.pitch, car.heading, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(car.id, dummy.matrix);
        lastDraw.x = car.x;
        lastDraw.y = y;
        lastDraw.z = car.z;
        lastDraw.pitch = car.pitch;
        lastDraw.heading = car.heading;
        matrixDirty = true;
      }
      const changing = car.s >= car.changeStart - 7 && car.s < car.changeStart + car.changeLength
        && car.changeTo !== car.changeFrom;
      const direction = car.pass ? (car.s < car.pass.start+18 ? -1 : car.s > car.pass.end-25 ? 1 : 0)
        : changing ? Math.sign(car.changeTo - car.changeFrom)
        : car.edge.len - car.s < 23 ? car.turnSide : 0;
      const visible = direction && blink ? direction : 0;
      const changed = indicatorState[car.id] !== visible;
      if (changed) clearIndicator(car.id);
      if (visible && (changed || moved)) {
        const side = visible > 0 ? 1 : 0;
        if (changed) {
          indicatorCount[side]++;
          indicators[side].visible = true;
        }
        if (!moved) mesh.getMatrixAt(car.id, indicatorMatrix);
        indicators[side].setMatrixAt(car.id, moved ? dummy.matrix : indicatorMatrix);
        indicatorDirty[side] = true;
        indicatorState[car.id] = visible;
      }
    }
    if (matrixDirty) mesh.flush();
    for (let i = 0; i < indicators.length; i++) {
      if (indicatorDirty[i]) indicators[i].instanceMatrix.needsUpdate = true;
      indicatorDirty[i] = false;
    }
  }

  return {
    group, update, collide, cars, graph, usable, place, remove, parked, buses: buses?.vehicles ?? [],
    signals: signals.all, redViolation,
    setDensity(fraction) { density = Math.max(0, Math.min(1, fraction)); },
    setHour(value) {
      hour = value;
      hourlyDensity = trafficDensity(hour);
    },
    setNight(level) { lamps.value = level * 1.25; },
  };
}
