// Repaso de la orilla de la bahía: donde el relieve de 5 m bajaba en rampa hasta el agua y, con el color de
// tierra por defecto, parecía una playa.
//
// - Explanadas del puerto (Arsenal y Navantia, Espalmador, Museo Naval, Santa Lucía, La Curra): el terreno
//   bajo se pinta de hormigón.
// - Orilla natural (monte del Espalmador, Navidad, La Curra por fuera): roca junto al agua y monte bajo pardo
//   detrás, salvo la Playa del Espalmador, que es una playa de verdad.
// - Losas nuevas, con su relieve por debajo y agua delante: el Espigón de los Pescadores y la explanada de la
//   cabeza de la Curra, y en la marina del Espalmador (junto al Fuerte de Navidad) el muelle de los pantalanes y
//   el espigón de hormigón del oeste.
//
// Trazados de OpenStreetMap: costa w278281478 (espigón de la Curra, puntos 3 a 8), costa w276621543 (espigón de
// la marina) y muelle de la marina (línea pier de 9 puntos). Cotas: las del relieve a su lado. Comprobado con la
// vista aérea de Google Maps, solo mirada.
import { pointInRing } from './world.js';

// Losas para costa-plan.js (van después de las de la bocana: la cabeza circular de la Curra manda sobre la explanada).
const MARINA_PIER = [[-153.3, 1432.9], [-152.8, 1412.2], [-152.3, 1385.6], [-151.8, 1358.8], [-151.6, 1345.3],
  [-165.4, 1316.6], [-176.1, 1296.2], [-183.8, 1282.8], [-207.3, 1241.6]];
// Contorno de una franja de anchura 2·half alrededor de una polilínea.
function band(line, half) {
  const side = (s) => line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [Math.round((p[0] - ((b[1] - a[1]) / len) * half * s) * 10) / 10, Math.round((p[1] + ((b[0] - a[0]) / len) * half * s) * 10) / 10];
  });
  return [...side(1), ...side(-1).reverse()];
}
// Franja de muelle de anchura w a un lado de una polilínea de costa (hacia el punto towards).
function strip(line, w, towards) {
  const inner = line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    if (n[0] * (towards[0] - p[0]) + n[1] * (towards[1] - p[1]) < 0) n = [-n[0], -n[1]];
    return [Math.round((p[0] + n[0] * w) * 10) / 10, Math.round((p[1] + n[1] * w) * 10) / 10];
  });
  return [...line, ...inner.reverse()];
}
// Muelle entre el Arsenal y la explanada del Museo Naval (costa de OSM): cantil vertical, no rampa.
const NAVAL_WEST = [[-335.2, 295.3], [-297.6, 288.3], [-294.5, 287.8], [-291.9, 287.2], [-281.1, 284.8], [-274, 283.2],
  [-265.7, 281.2], [-265, 284.2], [-241.5, 278.4], [-240.4, 282.7], [-227.2, 279.6], [-229, 272.7]];
export const BAHIA_DECKS = [
  { name: 'Muelle entre el Arsenal y el Museo Naval', y: 1.3, color: '#aaa69c', p: strip(NAVAL_WEST, 6, [-280, 200]) },
  { name: 'Espigón de los Pescadores y explanada de la cabeza de la Curra', y: 2.0, color: '#b0aa9e', p: [
    [144, 1197.1], [151.8, 1182.4], [203.6, 1162], [205.8, 1167.1], [156.1, 1187.1], [161.7, 1204.2], [224.8, 1205.7],
    [250, 1206.5], [250, 1226.1], [152.8, 1225.4], [137, 1221],
  ] },
  { name: 'Espigón de la marina del Espalmador', y: 2.0, color: '#aea89c', p: [
    [-249.5, 1448.2], [-254.4, 1442.5], [-252.5, 1429.7], [-253.9, 1415.8], [-251.8, 1401.4], [-256.1, 1396.2],
    [-259.8, 1396.6], [-268.9, 1405.4], [-296, 1450.1], [-273, 1460],
  ] },
  { name: 'Muelle de los pantalanes de la marina del Espalmador', y: 1.3, color: '#b7b0a2', p: band(MARINA_PIER, 2.1) },
];

// Explanadas de hormigón: dentro de estas cajas, el terreno por debajo de la cota top que no es parque.
const APRONS = [
  { name: 'Arsenal, Navantia y Espalmador', box: [-1320, -140, -40, 1060], top: 6.5 },
  { name: 'Museo Naval, Puerto Deportivo y Batel', box: [-140, 700, 150, 520], top: 6 },
  { name: 'Santa Lucía y terminal', box: [690, 1300, 60, 800], top: 6 },
  { name: 'Muelle y dique de la Curra', box: [120, 900, 1140, 1320], top: 6.5 },
  { name: 'Club de la marina del Espalmador', box: [-215, -110, 1425, 1500], top: 5 },
];
// Orilla natural de la bahía (todo lo que no es explanada), con la playa verdadera fuera.
const BAY = [-1320, 1300, -150, 1800];
const BEACHES = [[[-398, 1232], [-332, 1232], [-332, 1352], [-398, 1352]]]; // Playa del Espalmador

// Agua delante de las losas nuevas: cuenca del espigón de la Curra y la marina (los bajos que dejaba el MDT
// bajo los pantalanes eran «arena» a flor de agua).
const CURRA_BASIN = [[161.7, 1204.2], [156.1, 1187.1], [205.8, 1167.1], [224.3, 1157], [224.3, 1205.6]];
const MARINA_WATER = [-262, -140, 1236, 1440];
// Delante del muelle del Museo Naval: agua honda hasta el cantil.
const NAVAL_WATER = [...NAVAL_WEST, [-229, 300], [-335, 318]];

const inBox = ([x0, x1, z0, z1], x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const inDeck = (x, z, pad = 0) => BAHIA_DECKS.some(({ p }) => pointInRing(x, z, p) || (pad && [[pad, 0], [-pad, 0], [0, pad], [0, -pad]].some(([dx, dz]) => pointInRing(x + dx, z + dz, p))));

export function prepareBahia(map) {
  const { x0, z0, step, nx, nz, h } = map.terrain;
  const lining = map.terrain.lining ??= new Uint8Array(nx * nz);
  const grid = (xa, xb, za, zb, fn) => {
    for (let iz = Math.max(0, Math.ceil((za - z0) / step)); iz <= Math.min(nz - 1, Math.floor((zb - z0) / step)); iz++) {
      for (let ix = Math.max(0, Math.ceil((xa - x0) / step)); ix <= Math.min(nx - 1, Math.floor((xb - x0) / step)); ix++) {
        fn(iz * nx + ix, x0 + ix * step, z0 + iz * step, ix, iz);
      }
    }
  };
  // Losas: el relieve por debajo de su cota.
  for (const deck of BAHIA_DECKS) {
    const xs = deck.p.map((p) => p[0]), zs = deck.p.map((p) => p[1]);
    grid(Math.min(...xs) - 3, Math.max(...xs) + 3, Math.min(...zs) - 3, Math.max(...zs) + 3, (i, x, z) => {
      if (pointInRing(x, z, deck.p)) h[i] = Math.min(h[i], Math.round((deck.y - 0.3) * 10));
    });
  }
  // Agua: la cuenca del espigón y la marina, fuera de las losas.
  grid(150, 224, 1150, 1208, (i, x, z) => {
    if (pointInRing(x, z, CURRA_BASIN) && !inDeck(x, z)) h[i] = Math.min(h[i], -30);
  });
  grid(...MARINA_WATER, (i, x, z) => {
    if (h[i] < 12 && !inDeck(x, z)) h[i] = Math.min(h[i], -30);
  });
  grid(-336, -228, 270, 320, (i, x, z) => {
    if (pointInRing(x, z, NAVAL_WATER) && !inDeck(x, z)) h[i] = Math.min(h[i], -30);
  });
  // Al norte del espigón, mar abierto hasta su cara.
  grid(125, 224, 1135, 1200, (i, x, z) => {
    if (!inDeck(x, z) && !pointInRing(x, z, CURRA_BASIN) && Math.hypot(x - 142, z - 1213) > 13) h[i] = Math.min(h[i], -30);
  });

  // Colores: hormigón en las explanadas, roca en la orilla natural.
  const parks = map.areas.filter((a) => (a.k === 'park' || a.k === 'beach' || a.k === 'grass') && a.p.some(([x, z]) => inBox(BAY, x, z)));
  const green = (x, z) => parks.some((a) => pointInRing(x, z, a.p));
  const wet = (ix, iz, r) => {
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      const jx = ix + dx, jz = iz + dz;
      if (jx >= 0 && jz >= 0 && jx < nx && jz < nz && h[jz * nx + jx] < 3) return true;
    }
    return false;
  };
  grid(BAY[0], BAY[1], BAY[2], BAY[3], (i, x, z, ix, iz) => {
    if (lining[i]) return;
    const y = h[i] / 10;
    if (y < 0.3) return;
    const apron = APRONS.find(({ box, top }) => inBox(box, x, z) && y < top);
    if (apron) {
      if (!green(x, z)) lining[i] = 3;
      return;
    }
    if (y > 28 || BEACHES.some((b) => pointInRing(x, z, b)) || green(x, z)) return;
    // Junto al agua, roca; tierra adentro, monte bajo pardo en vez del tono arena por defecto.
    // (El monte bajo, solo fuera de la ciudad: al sur del puerto y al oeste del Arsenal.)
    if (y < 14 && wet(ix, iz, 3)) lining[i] = 4;
    else if (z > 450 || x < -140) lining[i] = 5;
  });
}

// Lista para las pruebas y el panel: qué se ha hecho.
export const BAHIA = { aprons: APRONS.map((a) => a.name), beaches: BEACHES, marinaPier: MARINA_PIER, curraBasin: CURRA_BASIN };
