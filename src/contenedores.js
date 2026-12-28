// Terminal de contenedores del muelle de Santa Lucía: grúas pórtico en el cantil, pilas de contenedores de
// hasta cinco alturas al norte y filas sueltas de una al sur, en la plataforma del muelle (costa-plan.js).
// Disposición vista en la vista aérea (Google Maps, solo mirada); número de pilas, colores de los
// contenedores y medidas de las grúas, aproximados.
import * as THREE from '../vendor/three.module.js';
import { box, frame, mesher, noise, quad } from './landmarks-kit.js';
import { pointInRing } from './world.js';
import { DECKS } from './costa-plan.js';

// Cantil: del extremo norte al sur; el agua queda a la izquierda (t negativo).
const QUAY_A = [831, 410.5];
const QUAY_B = [1002.4, 754.4];
const LEN = Math.hypot(QUAY_B[0] - QUAY_A[0], QUAY_B[1] - QUAY_A[1]);
const ALONG = [(QUAY_B[0] - QUAY_A[0]) / LEN, (QUAY_B[1] - QUAY_A[1]) / LEN];
const INLAND = [ALONG[1], -ALONG[0]];
export const QUAY = frame(QUAY_A, ALONG, INLAND);
export const STS_CRANES = [42, 128, 286];

const COLOURS = ['#b2392e', '#2d5f9a', '#d9d6cf', '#c8752a', '#3f7a4e', '#8a8f94', '#d1a52a', '#7a3b2e', '#1f3f6b', '#c94c3c'];
const STEEL = '#d6d9dc';
const HOUSE = '#2f6fb0';

const deck = () => DECKS.find((p) => /Santa Lucía/.test(p.name) && /Plataforma/.test(p.name));
const platform = () => deck()?.p;
// Suelo de la plataforma: la losa del muelle o el terreno si queda por encima.
const floor = (world, x, z) => Math.max(world.heightAt(x, z), deck()?.y ?? 0);

// Grúa pórtico de muelle: cuatro patas sobre carriles, viga con pluma sobre el agua, caballete y cabina.
function stsCrane(m, world, s, parked = true) {
  const y = floor(world, ...QUAY.at(s, 0, 12).filter((_, i) => i !== 1)) + 0.1;
  const legs = [[s - 8, -3], [s + 8, -3], [s - 8, 19], [s + 8, 19]];
  for (const [ls, lt] of legs) {
    box(m, QUAY, ls - 0.7, ls + 0.7, y, y + 32, lt - 0.7, lt + 0.7, STEEL);
    const [x, , z] = QUAY.at(ls, 0, lt);
    world.addObstacle(x, z, 1.2);
  }
  // Travesaños bajos y altos.
  for (const lt of [-3, 19]) box(m, QUAY, s - 8, s + 8, y + 30, y + 32, lt - 0.7, lt + 0.7, STEEL);
  for (const ls of [s - 8, s + 8]) box(m, QUAY, ls - 0.6, ls + 0.6, y + 14, y + 15, -3, 19, STEEL);
  // Viga y pluma: de la trasera (t 38) a la punta sobre el agua (t -36).
  for (const side of [-3.2, 3.2]) box(m, QUAY, s + side - 0.6, s + side + 0.6, y + 38, y + 40.4, -36, 38, STEEL);
  for (let t = -34; t < 38; t += 4) box(m, QUAY, s - 3.2, s + 3.2, y + 38, y + 38.4, t, t + 0.4, STEEL);
  // Caballete en A y tirantes a la punta.
  for (const side of [-3, 3]) {
    box(m, QUAY, s + side - 0.5, s + side + 0.5, y + 32, y + 56, 13.5, 14.5, STEEL);
  }
  box(m, QUAY, s - 3.5, s + 3.5, y + 55, y + 57, 13, 15, STEEL);
  const tie = (t0, y0, t1, y1) => {
    const n = 14;
    for (let k = 0; k < n; k++) {
      const a = k / n, b = (k + 1) / n;
      box(m, QUAY, s - 0.25, s + 0.25, y0 + (y1 - y0) * a, y0 + (y1 - y0) * b + 0.3, t0 + (t1 - t0) * a - 0.25, t0 + (t1 - t0) * a + 0.25, STEEL);
    }
  };
  tie(14, y + 56, -34, y + 40.4);
  tie(14, y + 56, 36, y + 40.4);
  // Sala de máquinas azul en la trasera y cabina colgada bajo la viga.
  box(m, QUAY, s - 5, s + 5, y + 40.4, y + 45, 26, 37, HOUSE);
  box(m, QUAY, s - 1.5, s + 1.5, y + 34.5, y + 37.8, -2, 1.5, HOUSE);
  box(m, QUAY, s - 1.4, s + 1.4, y + 35.2, y + 37.2, -2.1, -1.9, '#2a3a44');
  // Spreader colgando sobre el cantil (las grúas que trabajan lo llevan aparte, en movimiento).
  if (parked) box(m, QUAY, s - 1.2, s + 1.2, y + 18, y + 18.8, -6.2, 6.2, '#e0b12a');
}

// Portacontenedores atracado frente a las dos primeras grúas: casco azul oscuro con la obra viva roja,
// proa afilada, puente blanco a popa y contenedores en cubierta. Genérico, sin nombre.
export const SHIP = { s0: 22, s1: 152, t0: -34, t1: -12, deck: 7.5 };
function ship(m) {
  const { s0, s1, t0, t1, deck: top } = SHIP;
  const tm = (t0 + t1) / 2, half = (t1 - t0) / 2;
  const bow = s1 - 16;
  box(m, QUAY, s0, bow, -2, 1.2, t0, t1, '#9b2f2a');
  box(m, QUAY, s0, bow, 1.2, top, t0, t1, '#1f3550');
  // Proa en cuña.
  for (const [y0, y1, col] of [[-2, 1.2, '#9b2f2a'], [1.2, top, '#1f3550']]) {
    const a = QUAY.at(bow, y0, t0), b = QUAY.at(bow, y0, t1), c = QUAY.at(s1, y0, tm);
    const a1 = QUAY.at(bow, y1, t0), b1 = QUAY.at(bow, y1, t1), c1 = QUAY.at(s1, y1 + 1.5, tm);
    quad(m, a, c, c1, a1, col);
    quad(m, c, b, b1, c1, col);
  }
  // Puente de gobierno a popa y chimenea.
  box(m, QUAY, s0 + 2, s0 + 14, top, top + 13, t0 + 2, t1 - 2, '#f1f1ee');
  box(m, QUAY, s0 + 2.5, s0 + 13.5, top + 10.5, top + 11.8, t0 + 1.9, t1 - 1.9, '#26323b');
  box(m, QUAY, s0 + 3, s0 + 7, top + 13, top + 18, tm - 1.8, tm + 1.8, '#2a2a2a');
  // Contenedores en cubierta, en bahías de 13 m.
  for (let bs = s0 + 18; bs < bow - 8; bs += 13.2) {
    for (let k = 0; k < 7; k++) {
      const t = t0 + 2.2 + k * 2.6;
      const high = 1 + Math.floor(noise(bs * 0.3, k * 1.7) * 4);
      for (let h = 0; h < high; h++) {
        const col = COLOURS[Math.floor(noise(bs + h * 5, k * 2.3) * COLOURS.length) % COLOURS.length];
        box(m, QUAY, bs, bs + 12.2, top + h * 2.6, top + h * 2.6 + 2.5, t - 1.2, t + 1.2, col);
      }
    }
  }
}

// Carro, cables, spreader y contenedor de una grúa que trabaja: tres piezas que se mueven por la pluma.
const WORK = { ship: -23, quay: 4, high: 30, period: 64 };
function workingParts(world, s, colour) {
  const [x0, , z0] = QUAY.at(s, 0, 0);
  const y = floor(world, x0, z0);
  const local = frame([0, 0], ALONG, INLAND);
  const make = (draw) => { const m = mesher(1); draw(m); const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, userData: { smooth: true } })); return mesh; };
  const trolley = make((m) => box(m, local, -2.6, 2.6, 0, 1.6, -2.2, 2.2, '#5e6368'));
  const cable = make((m) => { for (const d of [-0.9, 0.9]) box(m, local, d - 0.05, d + 0.05, -1, 0, -0.05, 0.05, '#2b2b2b'); });
  const spreader = make((m) => box(m, local, -1.2, 1.2, 0, 0.8, -6.2, 6.2, '#e0b12a'));
  const load = make((m) => box(m, local, -1.2, 1.2, -2.6, -0.02, -6.05, 6.05, colour));
  spreader.add(load);
  const parts = { trolley, cable, load: spreader };
  // Fases: va al barco alto, baja, sube con carga, viene al muelle, baja, suelta y sube.
  const keys = [[0, WORK.quay, WORK.high, false], [10, WORK.ship, WORK.high, false], [16, WORK.ship, SHIP.deck + 13, false], [22, WORK.ship, WORK.high, true],
    [32, WORK.quay, WORK.high, true], [38, WORK.quay, 0.6, true], [44, WORK.quay, WORK.high, false], [WORK.period, WORK.quay, WORK.high, false]];
  const pose = (time) => {
    const u = ((time % WORK.period) + WORK.period) % WORK.period;
    let i = 0;
    while (i < keys.length - 2 && keys[i + 1][0] <= u) i++;
    const [ta, sa, ha, carry] = keys[i], [tb, sb, hb] = keys[i + 1];
    const k = Math.min(1, (u - ta) / (tb - ta));
    const e = k * k * (3 - 2 * k);
    return { t: sa + (sb - sa) * e, h: ha + (hb - ha) * e, carry };
  };
  const place = (time) => {
    const { t, h, carry } = pose(time);
    const ox = INLAND[0] * t, oz = INLAND[1] * t;
    trolley.position.set(x0 + ox, y + 36.4, z0 + oz);
    spreader.position.set(x0 + ox, y + h + 2.6, z0 + oz);
    cable.position.set(x0 + ox, y + 36.4, z0 + oz);
    cable.scale.y = Math.max(0.1, 36.4 - h - 3.4);
    load.visible = carry;
  };
  return { parts, place, pose };
}


// Un contenedor de 40 pies con las puertas oscuras en un extremo.
function container(m, f, s, t, y, colour, lift = 2.6) {
  box(m, f, s - 1.2, s + 1.2, y, y + lift, t - 6.05, t + 6.05, colour);
  // Franja oscura arriba, que separa las alturas de la pila.
  // (Sobresale 3 cm por arriba y por los lados: a ras del techo del contenedor parpadeaba.)
  box(m, f, s - 1.23, s + 1.23, y + lift - 0.12, y + lift + 0.03, t - 6.09, t + 6.09, '#3a3b3c');
  box(m, f, s - 1.18, s + 1.18, y + 0.08, y + lift - 0.14, t + 6.06, t + 6.11, '#3d3f41');
}

// Cantil de hormigón hasta el agua: losa, paramento vertical, defensas y bolardos.
function quayWall(m, world) {
  const top = (deck()?.y ?? 2.3) + 0.02;
  box(m, QUAY, 0, LEN, top - 0.3, top, -7, 0.5, '#a9a79f');
  box(m, QUAY, 0, LEN, -4.5, top, -7.4, -7, '#8f8c84');
  for (let s = 6; s < LEN - 4; s += 14) {
    box(m, QUAY, s - 0.9, s + 0.9, top - 2.4, top - 0.4, -7.75, -7.4, '#1f2224');
    box(m, QUAY, s + 6.5, s + 7.1, top, top + 0.6, -6.6, -6.0, '#3a3c3e');
  }
}

// Carretilla portacontenedores (reach stacker): chasis amarillo, cabina retrasada, contrapeso atrás y pluma
// telescópica inclinada hacia delante con el spreader y un contenedor. Así se mueve la carga en el patio
// (vista aérea: no hay grúas de patio sobre carriles). Medidas aproximadas. f: marco con s hacia delante.
function reachStacker(m, f, y, colour) {
  const Y = '#e2b322', DARK = '#2b2d2f';
  box(m, f, -5.5, 4.5, y + 0.9, y + 2.2, -1.9, 1.9, Y);
  box(m, f, -6.2, -4.2, y + 0.9, y + 3.2, -1.8, 1.8, '#c79a1d');
  for (const s of [-3.6, 2.8]) for (const t of [-1.95, 1.95]) box(m, f, s - 0.85, s + 0.85, y, y + 1.7, t - 0.45, t + 0.45, DARK);
  // Cabina a un lado, con cristales oscuros.
  box(m, f, -2.4, 0.2, y + 2.2, y + 4.6, 0.3, 1.9, Y);
  box(m, f, -2.42, 0.22, y + 3.3, y + 4.4, 0.28, 1.92, '#33424c');
  // Pluma: tramos que suben de la trasera a la punta.
  const n = 10, s0 = -4.5, h0 = y + 2.6, s1 = 5.2, h1 = y + 11;
  for (let k = 0; k < n; k++) {
    const a = s0 + (s1 - s0) * k / n, b = s0 + (s1 - s0) * (k + 1) / n;
    const ha = h0 + (h1 - h0) * k / n;
    box(m, f, a, b, ha - 0.5, ha + (h1 - h0) / n + 0.5, -0.55, 0.55, Y);
  }
  // Spreader y contenedor colgando delante de la punta.
  box(m, f, s1 - 1.2, s1 + 1.2, h1 - 1.3, h1 - 0.6, -6.1, 6.1, Y);
  box(m, f, s1 - 1.2, s1 + 1.2, h1 - 3.9, h1 - 1.3, -6.05, 6.05, colour);
}

// Cabeza tractora de terminal con plataforma y un contenedor: va y viene del cantil al patio.
function terminalTractor(m, f, y, colour) {
  box(m, f, 4.6, 7.6, y + 0.6, y + 3.4, -1.25, 1.25, '#d8d8d4');
  box(m, f, 4.62, 7.62, y + 2.2, y + 3.1, -1.27, 1.27, '#33424c');
  box(m, f, -7.2, 4.4, y + 1.0, y + 1.4, -1.2, 1.2, '#3c3f42');
  for (const s of [-6, -4.8, 5.8]) for (const t of [-1.1, 1.1]) box(m, f, s - 0.5, s + 0.5, y, y + 1.0, t - 0.3, t + 0.3, '#1f2122');
  box(m, f, -7.1, 4.3, y + 1.4, y + 4.0, -1.2, 1.2, colour);
}

// Torre de alumbrado del patio: mástil de unos 30 m con corona de focos.
function lightMast(m, world, x, z) {
  const y = floor(world, x, z);
  const f = frame([x, z], [1, 0], [0, 1]);
  box(m, f, -1.1, 1.1, y, y + 0.6, -1.1, 1.1, '#9c9a93');
  for (let k = 0; k < 6; k++) {
    const r = 0.55 - k * 0.05;
    box(m, f, -r, r, y + 0.6 + k * 5, y + 0.6 + (k + 1) * 5, -r, r, '#b9bcbe');
  }
  box(m, f, -2.4, 2.4, y + 30.6, y + 31, -2.4, 2.4, '#6f7376');
  for (const [s, t] of [[-1.6, -2.3], [0, -2.3], [1.6, -2.3], [-1.6, 2.3], [0, 2.3], [1.6, 2.3]]) {
    box(m, f, s - 0.6, s + 0.6, y + 31, y + 31.9, t - 0.25, t + 0.25, '#e8e4cf');
  }
  world.addObstacle(x, z, 1.4);
}

// Valla de malla del recinto por los lados de tierra: postes cada 2,5 m, barras y alambres. Se abre donde la
// cruza una calle (la entrada de camiones). Devuelve los huecos para poner allí la caseta de control.
function perimeterFence(m, world, ring, sides) {
  const gates = [];
  for (const i of sides) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const f = frame(a, [(b[0] - a[0]) / len, (b[1] - a[1]) / len], [-(b[1] - a[1]) / len, (b[0] - a[0]) / len]);
    const free = (s) => ![-4, 0, 4].some((d) => world.onRoad(...xzAt(f, s + d)));
    const wall = (s) => world.buildingAt(...xzAt(f, s));
    let gate = null;
    for (let s = 0; s < len; s += 2.5) {
      const e = Math.min(len, s + 2.5);
      if (!free(s) || !free(e)) { gate = gate ?? [s, s]; gate[1] = e; continue; }
      // Donde el lindero es la fachada de una nave, la valla se interrumpe sin hacer de entrada.
      if (wall(s) || wall(e)) continue;
      if (gate) { gates.push({ f, s: (gate[0] + gate[1]) / 2, width: gate[1] - gate[0] }); gate = null; }
      const [x, , z] = f.at(s, 0, 0);
      const y = floor(world, x, z) - 0.05;
      const [x1, , z1] = f.at(e, 0, 0);
      const y1 = floor(world, x1, z1) - 0.05;
      const yb = Math.min(y, y1);
      box(m, f, s - 0.05, s + 0.05, y, y + 2.5, -0.05, 0.05, '#5d6a62');
      box(m, f, s, e, yb + 2.38, yb + 2.46, -0.04, 0.04, '#5d6a62');
      box(m, f, s, e, yb + 0.05, yb + 0.12, -0.04, 0.04, '#5d6a62');
      for (let k = 1; k < 7; k++) box(m, f, s, e, yb + k * 0.33, yb + k * 0.33 + 0.025, -0.012, 0.012, '#8d9993');
      world.addObstacle(x, z, 0.7);
      world.addObstacle(...xzAt(f, s + 1.25), 0.7);
    }
    if (gate) gates.push({ f, s: (gate[0] + gate[1]) / 2, width: gate[1] - gate[0] });
  }
  return gates;
}
const xzAt = (f, s, t = 0) => { const [x, , z] = f.at(s, 0, t); return [x, z]; };

// Caseta de control a un lado de la entrada, con marquesina sobre el carril.
function gatehouse(m, world, { f, s, width }) {
  const ring = platform();
  const t = pointInRing(...xzAt(f, s, 9), ring) ? 9 : -9;
  const [x, , z] = f.at(s, 0, t);
  const y = floor(world, x, z);
  let half = Math.max(4, width / 2);
  // Ampliar el vano, manteniendo ambos apoyos fuera de los ramales de acceso.
  if(world.clearance)for(let extra=0;extra<=3;extra+=.25){
    if([-1,1].every(side=>world.clearance.distance(...xzAt(f,s+side*(half+.6+extra),t))>.56)){
      half+=extra;break;
    }
  }
  box(m, f, s + half + 1, s + half + 6, y, y + 3.2, t - 2.5, t + 2.5, '#e6e2d8');
  box(m, f, s + half + 0.98, s + half + 6.02, y + 1.3, y + 2.4, t - 2.52, t + 2.52, '#33424c');
  box(m, f, s + half + 0.6, s + half + 6.4, y + 3.2, y + 3.5, t - 2.9, t + 2.9, '#2f6fb0');
  // Marquesina alta, por encima de los camiones.
  for (const ds of [-half - 0.6, half + 0.6]) box(m, f, s + ds - 0.25, s + ds + 0.25, y, y + 6, t - 0.25, t + 0.25, '#d6d9dc');
  box(m, f, s - half - 1, s + half + 1, y + 6, y + 6.6, t - 4, t + 4, '#d6d9dc');
  box(m, f, s - half - 1, s + half + 1, y + 6.6, y + 7.3, t - 4.05, t - 3.95, '#2f6fb0');
  world.addObstacle(...xzAt(f, s + half + 3.5, t), 3);
  for (const ds of [-half - 0.6, half + 0.6]) world.addObstacle(...xzAt(f, s + ds, t), 0.5);
}

// Relieve: la explanada de la terminal es llana y asfaltada. El MDT05 sube hasta casi 4 m hacia tierra y tapaba
// la losa con arena; se baja por debajo de ella, y la franja de 5 m alrededor, a su cota, para que la
// interpolación de la rejilla no asome por el borde.
export function prepareTerminal(map) {
  const ring = platform();
  if (!ring) return;
  const y = deck().y;
  const { x0, z0, step, nx, nz, h } = map.terrain;
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const near = (x, z) => ring.some((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k) < step + 0.5;
  });
  for (let iz = Math.max(0, Math.ceil((Math.min(...zs) - 6 - z0) / step)); iz <= Math.min(nz - 1, Math.floor((Math.max(...zs) + 6 - z0) / step)); iz++) {
    for (let ix = Math.max(0, Math.ceil((Math.min(...xs) - 6 - x0) / step)); ix <= Math.min(nx - 1, Math.floor((Math.max(...xs) + 6 - x0) / step)); ix++) {
      const x = x0 + ix * step, z = z0 + iz * step, i = iz * nx + ix;
      if (h[i] / 10 < 0.5) continue;
      if (pointInRing(x, z, ring)) h[i] = Math.min(h[i], Math.round((y - 0.3) * 10));
      else if (near(x, z)) h[i] = Math.min(h[i], Math.round(y * 10));
    }
  }
}

// Lados del recinto que dan a tierra (los demás son cantil o dan al agua).
export const FENCE_SIDES = [9, 10, 11, 12, 13, 14, 15];

export function buildContainerTerminal(world) {
  const group = new THREE.Group();
  group.name = 'Terminal de contenedores de Santa Lucía';
  const ring = platform();
  if (!ring) return group;
  const m = mesher(1);
  const inside = (s, t) => {
    const [x, , z] = QUAY.at(s, 0, t);
    return pointInRing(x, z, ring) && !world.onRoad(x, z) && !world.buildingAt(x, z);
  };
  quayWall(m, world);
  ship(m);
  const working = STS_CRANES.filter((s) => s > SHIP.s0 && s < SHIP.s1);
  for (const s of STS_CRANES) stsCrane(m, world, s, !working.includes(s));
  const cranes = working.map((s, i) => workingParts(world, s, COLOURS[(i * 3 + 1) % COLOURS.length]));
  for (const c of cranes) group.add(c.parts.trolley, c.parts.cable, c.parts.load);
  // El barco ocupa agua: que no se atraviese con la lancha.
  for (let sx = SHIP.s0 + 4; sx < SHIP.s1; sx += 8) { const [ox, , oz] = QUAY.at(sx, 0, (SHIP.t0 + SHIP.t1) / 2); world.addObstacle(ox, oz, 9); }
  let count = 0;
  const stacks = [];
  // Norte: bloques de pilas de 1 a 5 alturas; cada bloque son 6 filas de contenedores en t.
  const offRoad = (s, t) => !world.onRoad(...xzAt(QUAY, s, t)); // las vías de servicio quedan libres
  for (let blockS = 30; blockS < 200; blockS += 20) {
    for (let blockT = 46; blockT < 190; blockT += 30) {
      for (let lane = 0; lane < 6; lane++) {
        const s = blockS + lane * 2.6;
        const t = blockT;
        if (![[-1.3, -6.2], [1.3, -6.2], [-1.3, 6.2], [1.3, 6.2]].every(([ds, dt]) => inside(s + ds, t + dt) && offRoad(s + ds, t + dt))) continue;
        const [x, , z] = QUAY.at(s, 0, t);
        const y = floor(world, x, z) + 0.02;
        const high = 1 + Math.floor(noise(s * 0.37, t * 0.21) * 5);
        for (let k = 0; k < high; k++) {
          container(m, QUAY, s, t, y + k * 2.6, COLOURS[Math.floor(noise(s + k * 7, t * 3) * COLOURS.length) % COLOURS.length]);
          count++;
        }
        stacks.push([s, t]);
        for (const dt of [-4, 0, 4]) {
          const [ox, , oz] = QUAY.at(s, 0, t + dt);
          world.addObstacle(ox, oz, 1.4);
        }
      }
    }
  }
  // Sur: filas sueltas de una altura, con calles entre medias.
  for (let s = 215; s < 372; s += 9) {
    for (let t = 60; t < 240; t += 16) {
      if (noise(s * 0.5, t * 0.5) < 0.3) continue;
      if (![[-1.3, -6.2], [1.3, -6.2], [-1.3, 6.2], [1.3, 6.2]].every(([ds, dt]) => inside(s + ds, t + dt) && offRoad(s + ds, t + dt))) continue;
      const [x, , z] = QUAY.at(s, 0, t);
      if(world.clearance && [-5,-4,-2,0,2,4,5].some(dt=>world.clearance.distance(...xzAt(QUAY,s,t+dt))<1.46))continue;
      container(m, QUAY, s, t, floor(world, x, z) + 0.02, COLOURS[Math.floor(noise(s, t) * COLOURS.length) % COLOURS.length]);
      count++;
      stacks.push([s, t]);
      for (const dt of [-4, 0, 4]) {
        const [ox, , oz] = QUAY.at(s, 0, t + dt);
        world.addObstacle(ox, oz, 1.4);
      }
    }
  }
  // Patio: carretillas en los pasillos entre bloques, encaradas a una pila; tractoras bajo las grúas que
  // trabajan; torres de luz donde no hay pilas; valla y caseta por el lado de tierra.
  const clearOf = (s, t, r) => inside(s, t) && !stacks.some(([a, b]) => Math.abs(a - s) < r + 1.3 && Math.abs(b - t) < r + 6.1);
  const along = (s, t, dir) => frame(xzAt(QUAY, s, t), dir, [-dir[1], dir[0]]);
  const back = [-INLAND[0], -INLAND[1]];
  let stackers = 0;
  const yard = [];
  for (const [s, t] of stacks) {
    if (stackers >= 7 || noise(s * 0.71, t * 0.53) < 0.8) continue;
    const ts = t + 15.5;
    if (![-2, 0, 2].every((d) => clearOf(s, ts + d * 2, 2.2))) continue;
    if (yard.some(([a, b]) => Math.hypot(a - QUAY.at(s, 0, ts)[0], b - QUAY.at(s, 0, ts)[2]) < 25)) continue;
    const [x, , z] = QUAY.at(s, 0, ts);
    reachStacker(m, along(s, ts, back), floor(world, x, z), COLOURS[stackers * 3 % COLOURS.length]);
    yard.push([x, z]);
    for (const d of [-4, 0, 4]) world.addObstacle(...xzAt(QUAY, s, ts + d), 2.2);
    stackers++;
  }
  let tractors = 0;
  for (const s of [...working.map((c) => c - 14), ...working.map((c) => c + 12), 240, 300]) {
    const t = tractors < working.length * 2 ? 8 : 40;
    if (!inside(s, t)) continue;
    const [x, , z] = QUAY.at(s, 0, t);
    terminalTractor(m, along(s, t, ALONG), floor(world, x, z), COLOURS[(tractors * 5 + 2) % COLOURS.length]);
    for (const d of [-5, 0, 5]) world.addObstacle(...xzAt(QUAY, s + d, t), 1.6);
    tractors++;
  }
  const masts = [];
  for (let s = 20; s < LEN; s += 75) {
    for (const t of [32, 120, 215]) {
      for (const ds of [0, 8, -8, 16]) {
        if (!clearOf(s + ds, t, 2.5)) continue;
        const [x, , z] = QUAY.at(s + ds, 0, t);
        if (world.onRoad(x, z)) continue;
        lightMast(m, world, x, z);
        masts.push([x, z]);
        break;
      }
    }
  }
  const gates = perimeterFence(m, world, ring, FENCE_SIDES);
  // Caseta en la entrada principal, la más ancha.
  const main = gates.reduce((best, g) => (!best || g.width > best.width ? g : best), null);
  if (main) gatehouse(m, world, main);
  let clock = 0;
  const animate = () => cranes.forEach((c, i) => c.place(clock + i * 23));
  animate();
  group.userData = { containers: count, cranes: STS_CRANES.length, working: cranes.length, stackers, tractors, masts, yard, gates: gates.map((g) => ({ at: xzAt(g.f, g.s), width: g.width })), update(dt) { clock += dt; animate(); }, pose: (i, time) => cranes[i].pose(time) };
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, userData: { smooth: true } }));
  mesh.name = 'Grúas pórtico y contenedores';
  group.add(mesh);
  return group;
}
