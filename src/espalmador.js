// La orilla oeste del puerto entre la carpa de Navantia y el Faro de Navidad.
//
// Astillero (parte sur de Navantia). La nave grande de cubierta en dientes de sierra no está en OpenStreetMap.
// Su situación y tamaño (unos 108 × 99 m) están medidos sobre la vista aérea de Google Maps, solo mirada y
// calibrada con la nave blanca w167216586 de OSM; el error es de unos 10 m. La ortofoto del IGN tiene la zona
// difuminada. También salen de esa vista las vías de traslado que entran en la nave, los dos pórticos, la sección
// de casco de submarino sobre las vías y las dos grúas de muelle (estas las dibuja arsenal.js con NAVANTIA_CRANES).
// Las alturas son aproximadas.
//
// Túneles de submarinos del Espalmador Grande (OSM w362605632, «Túneles de Submarinos»). Son refugios contra
// bombardeos excavados en la roca desde 1945 y paralizados en los años cincuenta. Se hicieron dos túneles paralelos
// para dos diques de unos 147 × 16 m, con 9,5 m de gálibo; la entrada desde el mar se cegó y se terraplenó en los
// setenta. Fuentes: Herencia Cartagena, blog «Análisis militares» (charly015), Murcia Plaza. Las bocas se dibujan
// cerradas con portones de chapa: hoy son almacén de la Armada y se preparan para museo. El aspecto de la boca
// (muro de hormigón con dos arcos) es aproximado: ninguna fuente lo describe.
import * as THREE from '../vendor/three.module.js';
import { mesher, quad, frame, box, slab } from './landmarks-kit.js';
import { pointInRing } from './world.js';

// Ejes de la explanada del astillero: u a lo largo de las vías (hacia el sureste), v hacia el monte.
const N = [-352, 607];
const U = [0.832, 0.555];
const V = [-0.555, 0.832];
const yard = (u, v) => [N[0] + U[0] * u + V[0] * v, N[1] + U[1] * u + V[1] * v];
export const NAVE = { u0: 0, u1: 108, v0: 5, v1: 104, height: 15 };
export const SHED_ID = 'w167216586';
const SHED_HEIGHT = 24;
const TRACKS = [14, 25, 36, 47, 58, 69, 80, 92];
const GANTRIES = [{ u: -72, v0: 10, v1: 60 }, { u: -122, v0: 44, v1: 98 }];
const HULL = { u0: -190, u1: -156, v: 76, r: 3.6 };

// Túneles: la boca va 4 m dentro del borde norte de la huella de OSM; s a lo largo del muro, t hacia el monte.
const MOUTH = [-312.1, 1509.8];
const S = [0.943, 0.336];
const T = [-0.337, 0.941];
const FLOOR = 3;
const BLOCK = { s: 26, depth: 14, top: 16 };
const BORES = [-11, 11];
const BORE = { half: 8, wall: 1.5 };
const local = (x, z) => {
  const dx = x - MOUTH[0], dz = z - MOUTH[1];
  return [dx * S[0] + dz * S[1], dx * T[0] + dz * T[1]];
};
const mouthAt = (s, t) => [MOUTH[0] + S[0] * s + T[0] * t, MOUTH[1] + S[1] * s + T[1] * t];

// Cantil del muelle de la explanada: la línea de costa de OSM (w1067733012), recta. En la rejilla de 5 m el agua
// entraba en dientes de sierra. Ahora el relieve baja al fondo a ambos lados de la línea, hasta 8 m tierra adentro.
// Encima va un muro vertical con una franja de hormigón de 16 m a la cota del muelle, que también pisan los coches
// (espalmadorGround).
export const QUAY = [[-385, 436], [-371, 456], [-135, 782], [-152, 795], [-161, 820], [-161, 846], [-163, 1046]];
export const QUAY_LEVEL = 2.45;
const QUAY_DECK = 16;
const QUAY_SEA = 8;
// Distancia con signo a la línea del muelle (positiva hacia tierra) y si cae frente a algún tramo.
function quaySide(x, z) {
  let best = null;
  for (let i = 1; i < QUAY.length; i++) {
    const [ax, az] = QUAY[i - 1], [bx, bz] = QUAY[i];
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    const along = (x - ax) * ux + (z - az) * uz;
    if (along < -1 || along > len + 1) continue;
    const d = ux * (z - az) - uz * (x - ax);
    if (!best || Math.abs(d) < Math.abs(best)) best = d;
  }
  return best;
}
// Cota fina para vehículos y peatones sobre la franja del muelle.
export function espalmadorGround(x, z, ground) {
  if (x < -400 || x > -120 || z < 420 || z > 1060) return ground;
  const d = quaySide(x, z);
  return d !== null && d >= 0 && d <= QUAY_DECK ? Math.max(ground, QUAY_LEVEL) : ground;
}

// La explanada delante de las bocas y el suelo bajo el bloque, a la cota del terraplén; el relieve se funde con el
// de alrededor en 8 m. Debajo del bloque queda oculto.
export function prepareEspalmador(map) {
  const { x0, z0, step, nx, nz, h } = map.terrain;
  for (let iz = 0; iz < nz; iz++) {
    const z = z0 + iz * step;
    if (z < 420 || z > 1060) continue;
    for (let ix = 0; ix < nx; ix++) {
      const x = x0 + ix * step;
      if (x < -400 || x > -120) continue;
      const d = quaySide(x, z);
      if (d !== null && d > -10 && d <= QUAY_SEA) h[iz * nx + ix] = -40;
    }
  }
  const BLEND = 8;
  for (let iz = 0; iz < nz; iz++) {
    const z = z0 + iz * step;
    if (z < 1420 || z > 1580) continue;
    for (let ix = 0; ix < nx; ix++) {
      const x = x0 + ix * step;
      if (x < -400 || x > -220) continue;
      const [s, t] = local(x, z);
      const under = t >= 0 && t <= BLOCK.depth - 2 && Math.abs(s) <= BLOCK.s - 2;
      const apronS = Math.max(0, Math.abs(s) - 34), apronT = Math.max(0, -22 - t);
      if (!under && (t >= 0 || apronS >= BLEND || apronT >= BLEND)) continue;
      const k = iz * nx + ix;
      const w = under ? 0 : Math.max(apronS, apronT) / BLEND;
      h[k] = Math.round((FLOOR + (h[k] / 10 - FLOOR) * w) * 10);
    }
  }
  map.landmarks.push({ n: 'Túneles de submarinos del Espalmador', x: MOUTH[0] + T[0] * 30, z: MOUTH[1] + T[1] * 30 });
}

export function espalmadorBuildings(world) {
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (b.id === SHED_ID) out.add(i); });
  return out;
}

// Ni los coches ni el tuk-tuk entran en la nave, el bloque de las bocas o la sección de casco.
export function solidEspalmador(world) {
  const ring = (points) => points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (let d = 0; d < len; d += 2) world.addObstacle(p[0] + ((q[0] - p[0]) * d) / len, p[1] + ((q[1] - p[1]) * d) / len, 1.3);
  });
  const { u0, u1, v0, v1 } = NAVE;
  ring([yard(u0, v0), yard(u1, v0), yard(u1, v1), yard(u0, v1)]);
  ring([mouthAt(-BLOCK.s, 0), mouthAt(BLOCK.s, 0), mouthAt(BLOCK.s, BLOCK.depth), mouthAt(-BLOCK.s, BLOCK.depth)]);
  for (let u = HULL.u0; u <= HULL.u1; u += 3) world.addObstacle(...yard(u, HULL.v), HULL.r + 0.6);
  const shed = world.data.buildings.find((b) => b.id === SHED_ID);
  // La calle de servicio pasa pegada a la nave blanca: solo es maciza si ninguna calzada la pisa.
  if (shed && !world.data.roads.some((r) => r.p.some(([x, z]) => pointInRing(x, z, shed.p)))) shed.solid = true;
}

const CLAD = '#c6cbc9';
const CLAD_DARK = '#9fa6a8';
const SAW_ROOF = '#9d917f';
const SAW_GLASS = '#5e6d76';
const DOOR = '#4f585e';
const CONCRETE = '#b8b2a4';
const CONCRETE_DARK = '#9a9486';
const STEEL = '#5d6468';
const RAIL = '#3b3a37';
const GIRDER = '#3a3f44';
const LEGS = '#e4e3dd';
const HULL_COLOR = '#2d3236';

// Nave de vías: muros de chapa con zócalo oscuro, tres portones a las vías y cubierta en dientes de sierra.
function nave(m, world, ground) {
  const { u0, u1, v0, v1, height } = NAVE;
  const f = frame(yard(0, 0), U, V);
  const top = ground + height;
  const base = ground - 1;
  const faces = [[[u0, v0], [u1, v0]], [[u1, v0], [u1, v1]], [[u1, v1], [u0, v1]], [[u0, v1], [u0, v0]]];
  for (const [[ua, va], [ub, vb]] of faces) {
    const a = f.at(ua, 0, va), b = f.at(ub, 0, vb);
    const at = (p, y) => [p[0], y, p[2]];
    quad(m, at(a, base), at(b, base), at(b, ground + 2.5), at(a, ground + 2.5), CLAD_DARK);
    quad(m, at(a, ground + 2.5), at(b, ground + 2.5), at(b, top), at(a, top), CLAD);
    quad(m, at(a, top - 1.2), at(b, top - 1.2), at(b, top), at(a, top), '#d7dbd9');
  }
  // Portones de la fachada de las vías (u = 0), algo salidos para que no titilen.
  for (const [va, vb] of [[18, 40], [44, 66], [70, 92]]) box(m, f, -0.25, 0.05, ground, ground + 11, va, vb, DOOR);
  // Dientes de sierra: crestas a lo largo de u, cara vertical acristalada mirando a v0.
  const TOOTH = 6.6;
  for (let v = v0; v < v1 - 0.1; v += TOOTH) {
    const w = Math.min(TOOTH, v1 - v);
    const low = (u, vv) => f.at(u, top, vv), high = (u, vv) => f.at(u, top + 2.6, vv);
    quad(m, low(u0, v), high(u0, v), high(u1, v), low(u1, v), SAW_GLASS);
    quad(m, high(u0, v), low(u0, v + w), low(u1, v + w), high(u1, v), SAW_ROOF);
    m.tri(low(u0, v), low(u0, v + w), high(u0, v), CLAD);
    m.tri(low(u1, v), high(u1, v), low(u1, v + w), CLAD);
  }
}

// Nave blanca alta (w167216586): muros lisos claros, cubierta a dos aguas muy tendida.
function shed(m, world, building) {
  const ring = building.p;
  const ground = Math.min(...ring.map(([x, z]) => world.heightAt(x, z)));
  const top = ground + SHED_HEIGHT;
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    quad(m, [p[0], ground - 1, p[1]], [q[0], ground - 1, q[1]], [q[0], ground + 3, q[1]], [p[0], ground + 3, p[1]], '#cfcbc0');
    quad(m, [p[0], ground + 3, p[1]], [q[0], ground + 3, q[1]], [q[0], top, q[1]], [p[0], top, p[1]], '#e9e5da');
  });
  // Cumbrera a lo largo del lado largo, de punto medio a punto medio de los lados cortos.
  const [a, b, c, d] = ring;
  const long = Math.hypot(c[0] - b[0], c[1] - b[1]) > Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [p0, p1, p2, p3] = long ? [a, b, c, d] : [b, c, d, a];
  const mid = (p, q) => [(p[0] + q[0]) / 2, top + 2.4, (p[1] + q[1]) / 2];
  const r0 = mid(p0, p1), r1 = mid(p2, p3);
  const at = (p) => [p[0], top, p[1]];
  quad(m, at(p1), at(p2), r1, r0, '#f1f0ea');
  quad(m, at(p3), at(p0), r0, r1, '#e7e6df');
  m.tri(at(p0), at(p1), r0, '#e9e5da');
  m.tri(at(p2), at(p3), r1, '#e9e5da');
}

function yardGear(m, world, ground) {
  const f = frame(yard(0, 0), U, V);
  // Vías: carriles de ancho ibérico desde la explanada hasta los portones.
  for (const v of TRACKS) for (const side of [-0.84, 0.84]) {
    box(m, f, -205, 0, ground + 0.02, ground + 0.16, v + side - 0.07, v + side + 0.07, RAIL);
  }
  // Pórticos de traslado: dos patas a cada lado de las vías y una viga cajón oscura arriba.
  for (const { u, v0, v1 } of GANTRIES) {
    for (const v of [v0, v1]) {
      for (const du of [-4, 4]) box(m, f, u + du - 0.6, u + du + 0.6, ground, ground + 20, v - 0.6, v + 0.6, LEGS);
      box(m, f, u - 5, u + 5, ground + 0.2, ground + 1.4, v - 1, v + 1, '#c9a43a');
      box(m, f, u - 4.5, u + 4.5, ground + 18.5, ground + 19.5, v - 0.7, v + 0.7, LEGS);
    }
    box(m, f, u - 1.6, u + 1.6, ground + 20, ground + 23, v0 - 2, v1 + 2, GIRDER);
    box(m, f, u - 2.2, u + 2.2, ground + 23, ground + 25.5, (v0 + v1) / 2 - 3, (v0 + v1) / 2 + 3, '#d8c88a');
  }
  // Sección de casco de submarino sobre dos cunas.
  const { u0, u1, v, r } = HULL;
  const y0 = ground + 1.2 + r;
  const SEG = 20;
  const ring = (u, k, rr = r) => {
    const a = (k / SEG) * Math.PI * 2;
    return f.at(u, y0 + Math.sin(a) * rr, v + Math.cos(a) * rr);
  };
  for (let k = 0; k < SEG; k++) {
    quad(m, ring(u0, k), ring(u1, k), ring(u1, k + 1), ring(u0, k + 1), HULL_COLOR);
    // Boca de la sección: anillo de chapa y el interior oscuro.
    for (const u of [u0, u1]) quad(m, ring(u, k), ring(u, k + 1), ring(u, k + 1, r - 0.4), ring(u, k, r - 0.4), '#6b6f72');
    quad(m, ring(u0 + 0.5, k, r - 0.4), ring(u1 - 0.5, k, r - 0.4), ring(u1 - 0.5, k + 1, r - 0.4), ring(u0 + 0.5, k + 1, r - 0.4), '#1b1d1f');
  }
  for (const u of [u0 + 6, u1 - 6]) box(m, f, u - 1.2, u + 1.2, ground, ground + 2.2, v - r * 0.8, v + r * 0.8, '#b58b3a');
}

// Boca de los túneles: bloque de hormigón metido en el monte con dos arcos de 16 m y portones de chapa.
function tunnels(m, world) {
  const f = frame(MOUTH, S, T);
  const { s: half, depth, top } = BLOCK;
  // Silueta del muro de cabeza con los dos huecos de medio punto.
  const bore = (sc, inset = 0) => {
    const pts = [[sc - BORE.half + inset, FLOOR], [sc + BORE.half - inset, FLOOR]];
    const spring = FLOOR + BORE.wall, r = BORE.half - inset;
    for (let k = 0; k <= 16; k++) {
      const a = (k / 16) * Math.PI;
      pts.push([sc + Math.cos(a) * r, spring + Math.sin(a) * r]);
    }
    return pts;
  };
  const outline = [[-half, FLOOR - 1], [half, FLOOR - 1], [half, top], [-half, top]];
  slab(m, f, outline, -0.6, 0, CONCRETE, BORES.map((sc) => bore(sc).reverse()));
  // Rosca de los arcos, un poco más clara y saliente.
  for (const sc of BORES) {
    const outer = bore(sc, -1.1), inner = bore(sc);
    for (let k = 2; k < inner.length - 1; k++) {
      quad(m, f.at(...outer[k], -0.9), f.at(...outer[k + 1], -0.9), f.at(...inner[k + 1], -0.9), f.at(...inner[k], -0.9), '#c9c3b5');
      quad(m, f.at(...inner[k], -0.9), f.at(...inner[k + 1], -0.9), f.at(...inner[k + 1], -0.6), f.at(...inner[k], -0.6), '#c9c3b5');
    }
    // Intradós hasta el portón, oscuro, y el portón de chapa con sus paños.
    const back = bore(sc);
    for (let k = 0; k < back.length; k++) {
      const p = back[k], q = back[(k + 1) % back.length];
      quad(m, f.at(...p, 0), f.at(...q, 0), f.at(...q, 2.5), f.at(...p, 2.5), '#6e6a62');
    }
    slab(m, f, back, 2.5, 2.7, STEEL);
    for (let s = sc - BORE.half + 2; s < sc + BORE.half - 1; s += 2) box(m, f, s - 0.08, s + 0.08, FLOOR, FLOOR + BORE.wall + BORE.half * 0.9, 2.35, 2.5, '#4a5054');
    box(m, f, sc - 2, sc + 2, FLOOR, FLOOR + 4.5, 2.3, 2.5, '#454b4f');
  }
  // Laterales, coronación y una banda de manchas de humedad bajo la cornisa.
  box(m, f, -half, -half + 0.6, FLOOR - 1, top, 0, depth, CONCRETE_DARK);
  box(m, f, half - 0.6, half, FLOOR - 1, top, 0, depth, CONCRETE_DARK);
  box(m, f, -half - 0.3, half + 0.3, top, top + 0.8, -1, depth, CONCRETE);
  box(m, f, -half, half, top - 2.2, top - 1.6, -0.7, -0.6, CONCRETE_DARK);
  // Explanada del terraplén delante de las bocas.
  const apron = (s, t) => { const [x, z] = mouthAt(s, t); return [x, FLOOR + 0.06, z]; };
  for (let s = -30; s < 30; s += 6) for (let t = -18; t < 0; t += 6) {
    quad(m, apron(s, t), apron(s, t + 6), apron(s + 6, t + 6), apron(s + 6, t), (s / 6 + t / 6) % 2 ? '#aaa597' : '#a39e90');
  }
}

// Muro del cantil del fondo a la cota del muelle, albardilla, bolardos cada 15 m y la franja de hormigón.
function quay(m, world) {
  for (let i = 1; i < QUAY.length; i++) {
    const a = QUAY[i - 1], b = QUAY[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    // t hacia tierra: la izquierda del avance en x-z (z al sur).
    const f = frame(a, u, [-u[1], u[0]]);
    box(m, f, -0.5, len + 0.5, -4.5, QUAY_LEVEL - 0.3, -0.2, 0.6, '#8d8578');
    box(m, f, -0.5, len + 0.5, QUAY_LEVEL - 0.3, QUAY_LEVEL + 0.08, -0.35, 0.8, '#c4bdae');
    for (let s = 6; s < len - 3; s += 15) {
      box(m, f, s - 0.3, s + 0.3, QUAY_LEVEL, QUAY_LEVEL + 0.55, 0.3, 0.9, '#2e3134');
      box(m, f, s - 0.18, s + 0.18, -1.5, QUAY_LEVEL - 0.4, -0.45, -0.2, '#26282a');
    }
    for (let s = 0; s < len; s += 8) {
      const s1 = Math.min(len, s + 8);
      quad(m, f.at(s, QUAY_LEVEL + 0.02, 0.8), f.at(s1, QUAY_LEVEL + 0.02, 0.8), f.at(s1, QUAY_LEVEL + 0.02, QUAY_DECK), f.at(s, QUAY_LEVEL + 0.02, QUAY_DECK), Math.floor(s / 8) % 2 ? '#a9a497' : '#a39f92');
    }
    // Faldón del borde de tierra, por si el relieve de dentro queda algo más bajo.
    quad(m, f.at(0, 0, QUAY_DECK), f.at(len, 0, QUAY_DECK), f.at(len, QUAY_LEVEL + 0.02, QUAY_DECK), f.at(0, QUAY_LEVEL + 0.02, QUAY_DECK), '#9d988b');
  }
}

export function buildEspalmador(world) {
  const group = new THREE.Group();
  group.name = 'Astillero sur y túneles del Espalmador';
  const m = mesher(2);
  const ground = Math.max(2, Math.min(...[yard(0, 0), yard(-60, 50), yard(0, 104)].map(([x, z]) => world.heightAt(x, z))));
  nave(m, world, ground);
  yardGear(m, world, ground);
  const building = world.data.buildings.find((b) => b.id === SHED_ID);
  if (building) shed(m, world, building);
  tunnels(m, world);
  quay(m, world);
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), { name: 'astillero y túneles' }));
  return group;
}
