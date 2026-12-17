// Hoteles de Cartagena que el mapa solo traía como cajas genéricas.
//
// Plantas de OpenStreetMap (ids en la tabla). El aspecto (colores, número de plantas, huecos, bandas y
// remates) se ha tomado de Street View y de las fotos de Google Maps, solo miradas; ninguna imagen pasa al
// juego. Las alturas son a ojo y sustituyen a las de OSM cuando no casan con lo que se ve (el Carlos III
// figura con 3,6 m y tiene nueve plantas). El Gran Hotel, el Alfonso XIII y Los Habaneros ya tienen modelo
// propio en otros módulos.
import * as THREE from '../vendor/three.module.js';
import { box, cap, inset, mesher } from './landmarks-kit.js';
import { faces, walls } from './bahia-edificios.js';

const CREMA = '#e8dcc3';
const TERRACOTA = '#b0603e';
const BLANCO = '#efede8';
const VIDRIO = '#33414a';
const MARCO = '#f6f3ec';
const HIERRO = '#23262a';
const PIEDRA = '#cbbfa6';

export const HOTELES = {
  // Hotel Cartagena Puerto (antes NH Cartagena), en la esquina de la calle Real con la plaza de los Héroes de
  // Cavite: fachada crema con fajas y pilastras de ladrillo rojizo, bajo de piedra, cinco plantas de
  // ventanas verticales con balconcillos de hierro y una planta ático encima de la cornisa.
  w56061897: { name: 'Hotel Cartagena Puerto', kind: 'clasico', floors: 5, ground: 4.4, storey: 3.2, attic: 2.6 },
  // Sercotel Carlos III (calle Carlos III): torre estrecha y blanca de nueve plantas entre bloques de
  // ladrillo, ventanas en retícula y planta baja de vidrio con marquesina blanca. La fachada a la calle es
  // el lado corto del norte de la planta en L.
  w224968006: { name: 'Hotel Carlos III', kind: 'torre', floors: 9, ground: 4.2, storey: 2.95, street: 7 },
  // NH Campo de Cartagena (calle Ciudadela): bloque blanco de cinco plantas con bandas corridas de ventanas
  // gris oscuro y el rótulo vertical en la esquina.
  w224234386: { name: 'Hotel NH Campo de Cartagena', kind: 'bandas', floors: 5, ground: 3.6, storey: 3, street: 0 },
};

export function hotelesBuildings(world) {
  return world.data.buildings.flatMap((b, i) => (HOTELES[b.id] ? [i] : []));
}

// Una fachada pegada a otro edificio (medianera) no lleva huecos.
function medianera(world, self, f, len) {
  for (const s of [len * 0.3, len * 0.7]) {
    const [x, , z] = f.at(s, 0, 1.2);
    const other = world.buildingAt?.(x, z);
    if (other && other !== self) return true;
  }
  return false;
}

// Ventana con marco claro, saliente unos centímetros del paño.
function ventana(m, f, s0, s1, y0, y1, marco = MARCO) {
  box(m, f, s0 - 0.12, s1 + 0.12, y0 - 0.12, y1 + 0.12, 0, 0.05, marco);
  box(m, f, s0, s1, y0, y1, 0, 0.08, VIDRIO);
}

function balcon(m, f, s0, s1, y) {
  box(m, f, s0 - 0.2, s1 + 0.2, y - 0.12, y, 0, 0.55, PIEDRA);
  box(m, f, s0 - 0.2, s1 + 0.2, y + 0.92, y + 0.98, 0.49, 0.55, HIERRO);
  for (let s = s0 - 0.15; s <= s1 + 0.2; s += 0.22) box(m, f, s, s + 0.03, y, y + 0.92, 0.5, 0.53, HIERRO);
}

function clasico(m, world, b, base, spec) {
  const ring = b.p;
  const top = base + spec.ground + spec.floors * spec.storey;
  walls(m, ring, base, top, CREMA);
  for (const { len, f } of faces(ring)) {
    if (len < 2) continue;
    const party = medianera(world, b, f, len);
    // Bajo de piedra con huecos altos (portales, cafetería) y faja de ladrillo encima.
    box(m, f, 0, len, base, base + spec.ground, 0, 0.12, PIEDRA);
    box(m, f, 0, len, base + spec.ground - 0.35, base + spec.ground, 0, 0.22, TERRACOTA);
    // Pilastras de ladrillo en las esquinas.
    box(m, f, 0, Math.min(0.9, len / 2), base + spec.ground, top, 0, 0.1, TERRACOTA);
    box(m, f, Math.max(len / 2, len - 0.9), len, base + spec.ground, top, 0, 0.1, TERRACOTA);
    if (party) continue;
    const bays = Math.max(1, Math.floor((len - 1.8) / 2.9));
    const step = (len - 1.8) / bays;
    for (let k = 0; k < bays; k++) {
      const c = 0.9 + step * (k + 0.5);
      if (len > 4) box(m, f, c - 0.95, c + 0.95, base + 0.5, base + spec.ground - 0.6, 0, 0.22, VIDRIO);
      // Pilastra rojiza cada dos calles de ventanas.
      if (k % 2 === 1 && k < bays - 1) box(m, f, c + step / 2 - 0.3, c + step / 2 + 0.3, base + spec.ground, top, 0, 0.08, TERRACOTA);
      for (let p = 0; p < spec.floors; p++) {
        const y = base + spec.ground + p * spec.storey;
        ventana(m, f, c - 0.55, c + 0.55, y + 0.35, y + 2.45);
        if (p < 3 && (k + p) % 2 === 0) balcon(m, f, c - 0.55, c + 0.55, y + 0.3);
      }
    }
    // Fajas de forjado y cornisa volada.
    for (let p = 1; p < spec.floors; p++) box(m, f, 0, len, base + spec.ground + p * spec.storey - 0.12, base + spec.ground + p * spec.storey, 0, 0.18, TERRACOTA);
    box(m, f, -0.3, len + 0.3, top - 0.3, top, 0, 0.6, MARCO);
  }
  cap(m, ring, top, '#a9a49a');
  // Pretil y planta ático retranqueada 1,6 m, lisa y con ventanas pequeñas.
  const attic = top + spec.attic;
  for (const { len, f } of faces(ring)) if (len >= 2) box(m, f, 0, len, top, top + 1.1, -0.25, 0, CREMA);
  const inner = inset(ring, 1.6);
  walls(m, inner, top, attic, CREMA);
  for (const { len, f } of faces(inner)) {
    if (len < 4) continue;
    for (let s = 1.4; s + 0.9 < len - 1; s += 2.9) ventana(m, f, s, s + 0.9, top + 0.8, top + 2.1);
  }
  cap(m, inner, attic, '#9d978c');
  return attic;
}

function torre(m, world, b, base, spec) {
  const ring = b.p;
  const top = base + spec.ground + spec.floors * spec.storey;
  walls(m, ring, base, top, BLANCO);
  faces(ring).forEach(({ len, f }, i) => {
    if (len < 2) return;
    if (medianera(world, b, f, len)) return;
    const street = i === spec.street;
    if (street) {
      // Planta baja de vidrio con montantes negros y marquesina blanca con el rótulo.
      box(m, f, 0.6, len - 0.6, base, base + spec.ground - 0.8, 0, 0.1, VIDRIO);
      for (let s = 0.6; s <= len - 0.6; s += 1.6) box(m, f, s, s + 0.08, base, base + spec.ground - 0.8, 0, 0.14, HIERRO);
      box(m, f, 0, len, base + spec.ground - 0.8, base + spec.ground - 0.2, 0, 1.5, BLANCO);
    } else {
      box(m, f, 0, len, base, base + 1, 0, 0.08, '#b9b5ad');
    }
    const bays = Math.max(1, Math.floor(len / 2.6));
    const step = len / bays;
    for (let k = 0; k < bays; k++) {
      const c = step * (k + 0.5);
      for (let p = 0; p < spec.floors; p++) {
        const y = base + spec.ground + p * spec.storey;
        ventana(m, f, c - 0.6, c + 0.6, y + 0.5, y + 2.3, '#d9d6cf');
      }
    }
    // Remate: pretil algo saliente.
    box(m, f, -0.15, len + 0.15, top - 0.5, top + 0.9, 0, 0.15, BLANCO);
  });
  cap(m, ring, top, '#b8b3a8');
  return top;
}

function bandas(m, world, b, base, spec, signs) {
  const ring = b.p;
  const top = base + spec.ground + spec.floors * spec.storey - spec.storey;
  walls(m, ring, base, top, BLANCO);
  faces(ring).forEach(({ len, f }, i) => {
    if (len < 2.5) return;
    if (medianera(world, b, f, len)) return;
    box(m, f, 0, len, base, base + 0.5, 0, 0.06, '#8f8c86');
    // Planta baja: grandes paños de vidrio gris.
    box(m, f, 0.8, len - 0.8, base + 0.5, base + spec.ground - 0.5, 0, 0.08, VIDRIO);
    // Bandas corridas de ventanas, interrumpidas por montantes finos.
    for (let p = 1; p < spec.floors; p++) {
      const y = base + spec.ground + (p - 1) * spec.storey;
      box(m, f, 0.9, len - 0.9, y + 0.9, y + 2.4, 0, 0.07, '#5b666d');
      for (let s = 0.9; s < len - 0.9; s += 1.8) box(m, f, s, s + 0.1, y + 0.9, y + 2.4, 0, 0.1, '#d5d3cd');
    }
    box(m, f, 0, len, top - 0.1, top + 0.6, 0, 0.12, BLANCO);
    if (i === spec.street) {
      // Rótulo vertical en la esquina: panel oscuro de lado a lado (sin letras).
      box(m, f, 0.2, 1.4, base + spec.ground, top - 0.6, 0.12, 0.6, '#2b2f33');
      box(signs, f, 0.35, 1.25, base + spec.ground + 1, top - 1.6, 0.61, 0.62, '#e9edf0');
    }
  });
  cap(m, ring, top, '#b6b2aa');
  return top;
}

export function buildHoteles(world) {
  const m = mesher(2);
  const signs = mesher(2);
  let count = 0;
  for (const b of world.data.buildings) {
    const spec = HOTELES[b.id];
    if (!spec) continue;
    count++;
    const base = Math.min(...b.p.map(([x, z]) => world.heightAt(x, z))) - 0.3;
    ({ clasico, torre, bandas })[spec.kind](m, world, b, base, spec, signs);
  }
  const mesh = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Hoteles';
  mesh.userData.count = count;
  const group = new THREE.Group();
  group.name = 'Hoteles';
  group.add(mesh);
  const lit = new THREE.Mesh(signs.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true }));
  lit.name = 'Rótulos de los hoteles';
  group.add(lit);
  return group;
}

