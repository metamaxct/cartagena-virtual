// Castillos de la Atalaya y de San Julián sobre el relieve real (MDT05 del IGN), con las trazas de OpenStreetMap:
// la escarpa de cada recinto abaluartado, los muros exteriores del camino cubierto y, dentro, los cuarteles,
// el aljibe redondo de la Atalaya y la torre redonda de origen inglés de San Julián con las antenas de
// Telefónica y Radio Nacional. Antes eran dos siluetas lejanas (outer.js); la Atalaya ya estaba dentro del
// mapa (recuadro oeste) y San Julián entra con la ampliación de Escombreras (data/escombreras.json).
// Formas comparadas con la vista aérea; las alturas de muros, el número de antenas y las aberturas son aproximados.
import * as THREE from '../vendor/three.module.js';
import { box, cap, edgesOf, frame, lathe, mesher, noise, quad } from './landmarks-kit.js';
import { pointInRing } from './world.js';

const STONE = {
  atalaya: ['#b9a47e', '#ae9873', '#c2ad88', '#a99470'],
  sanJulian: ['#c9b38a', '#bfa87f', '#d0bb93', '#b8a178'],
};
const COPING = '#d9ccb0';
const HOLE = '#2a241e';

// Trazas de OSM proyectadas como el resto del mapa (x este, z sur, metros).
export const ATALAYA = {
  centre: [-2096.4, -285.1],
  // Explanada: el punto más alto del monte dentro del recinto (248 m en el MDT05) más un poco.
  terrace: 248.3,
  // w40031925: escarpa del recinto con sus baluartes.
  enceinte: [[-2155, -308], [-2145.8, -289.1], [-2136.2, -289.3], [-2134.7, -280.2], [-2132, -264.6], [-2139, -262], [-2141.7, -240.8], [-2112.2, -248.3], [-2111.8, -254.3], [-2108.6, -255.6], [-2095.1, -261.4], [-2094.1, -259.9], [-2092.4, -257.5], [-2082.8, -259.4], [-2076.9, -266.4], [-2078.6, -270.2], [-2062.1, -280.4], [-2057.2, -278.6], [-2035.2, -298.8], [-2054.7, -308.9], [-2059.9, -303.6], [-2079.2, -321], [-2074.3, -327], [-2084.9, -345.9], [-2101.1, -331.4], [-2097.9, -323.7], [-2127.6, -307.8], [-2133.1, -314.2]],
  // w167316151 y w1351590909: muro del camino cubierto, al otro lado del foso.
  covered: [
    [[-2028.5, -303.8], [-2029.6, -302.6], [-2061.1, -320.3], [-2080.2, -350.8], [-2082.2, -352.3], [-2084.5, -352.9], [-2086.7, -352.3], [-2118.7, -324.5], [-2155.1, -313.2], [-2158.6, -312.2], [-2160.1, -310.5], [-2160.5, -308.4], [-2159, -304.8], [-2145.5, -275.7], [-2147.7, -239.9], [-2146.3, -236.8], [-2143.3, -235.3], [-2139.5, -235.6], [-2080.6, -253.6], [-2051.7, -274.5], [-2009.4, -317], [-2007.9, -320], [-2007.6, -323.9], [-2016.2, -349]],
    [[-2020.5, -348.9], [-2012, -323], [-2012.9, -318.6], [-2026, -306.5]],
  ],
  // w1562270276-282: muretes de los flancos.
  low: [[[-2112.2, -248.3], [-2107.5, -249.6], [-2108, -252.1]], [[-2095.1, -261.4], [-2087.6, -265], [-2086.7, -263.5], [-2094.1, -259.9]], [[-2078.6, -270.2], [-2084.4, -266.9]], [[-2134.7, -280.2], [-2131.3, -280.7], [-2130.4, -275.2]]],
  // w167316150: el cuartel abovedado en U alrededor del patio.
  barracks: [[-2127.8, -295.4], [-2088.9, -316.4], [-2071, -282.7], [-2082.1, -275.5], [-2093.2, -295], [-2107.8, -287.5], [-2096.3, -267.3], [-2109.8, -262.5]],
  cistern: [-2088, -292, 4.2],
};

export const SAN_JULIAN = {
  centre: [1690, 2056],
  terrace: 292.3,
  // w33837648: el recinto principal.
  enceinte: [[1639.9, 2064.4], [1665.4, 2068.3], [1669.9, 2061.3], [1714.1, 2079.1], [1711.9, 2089], [1733.5, 2101.9], [1737.5, 2074.3], [1739.8, 2074.2], [1742.6, 2073.8], [1745.3, 2072.6], [1746, 2070.1], [1744.6, 2068.1], [1742.1, 2065.6], [1763, 2045], [1739.6, 2031], [1732.3, 2037.2], [1692.6, 2002.1], [1698.3, 1992.2], [1681.5, 1972.5], [1671.2, 1993.3], [1677.2, 2001.2], [1655.9, 2025.6], [1647.4, 2021.3], [1630.2, 2032.8], [1650.2, 2044.4]],
  // Muros exteriores (frente atenazado, caponera y contraescarpa).
  outer: [
    [[1743.9, 2077.7], [1747.2, 2076.4], [1750.1, 2073.5], [1751.2, 2069.9], [1750.2, 2065.4], [1767.5, 2048.1], [1768.9, 2045.9], [1769.5, 2042.5], [1767.2, 2038.9], [1721.2, 2010.2], [1685.8, 1969.2], [1683.1, 1967.3], [1679.2, 1967.7], [1677.1, 1968.8], [1675.7, 1970.8], [1674.3, 1973.5]],
    [[1652.8, 2008.8], [1630.3, 2025.3], [1627.5, 2026.9], [1625, 2028.7], [1625.1, 2031.6], [1626.2, 2033.7], [1644.7, 2044.5], [1643, 2047.5], [1635.3, 2061.5], [1635, 2062.1], [1634.3, 2063.7], [1634.6, 2066.6], [1637, 2069], [1643.9, 2070.6]],
    [[1726.7, 2104.4], [1733, 2107.6], [1737.2, 2106.9], [1739.7, 2105.3], [1740.7, 2102.7], [1743.3, 2081.7]],
    [[1732.3, 2037.2], [1727.1, 2041.5], [1689, 2007.6], [1692.6, 2002.1]],
    [[1671.5, 1976.3], [1664.8, 1989.6]],
    [[1662.4, 1995.3], [1658, 2004.9]],
    [[1708.9, 1949.7], [1690.9, 1949.5], [1681.9, 1950.5], [1673.9, 1952.2], [1665.3, 1959.5], [1661.1, 1970.3]],
  ],
  // w1122729572-575: muros de contención de la subida.
  retaining: [
    [[1604.4, 2043.2], [1599.3, 2043.1], [1596.5, 2044.6], [1594.5, 2047.2], [1593.9, 2050.3], [1594.5, 2052.8], [1596.9, 2055.4], [1624.6, 2075]],
    [[1607.2, 2053.7], [1635.3, 2061.5]],
    [[1626.2, 2033.7], [1622.6, 2032.9], [1619.3, 2033.6], [1617.7, 2034.7], [1616.7, 2036.9], [1616.3, 2038.6], [1616.2, 2039.8], [1632, 2052.2], [1633.1, 2053.3], [1632.7, 2054.8], [1632, 2055.6]],
    [[1621.7, 2039.6], [1622.1, 2038.7], [1622.9, 2037.9], [1625.2, 2038.1], [1643, 2047.5]],
  ],
  // Cuarteles y almacenes (w1122729577-579, w146852480).
  buildings: [
    [[1656.3, 2026.1], [1678.9, 2000.6], [1683.3, 2004.5], [1660.7, 2030]],
    [[1684, 2013.8], [1702.7, 2031.5], [1698.8, 2035.6], [1680.1, 2017.8]],
    [[1652.4, 2038.3], [1649.8, 2036], [1654.2, 2031], [1656.9, 2033.2]],
    [[1648.7, 2015.3], [1651.7, 2013.2], [1650.3, 2011.3], [1647.4, 2013.4]],
  ],
  tower: [1663, 2041.9, 5.9],
  // Mástiles de telecomunicaciones: [x, z, altura].
  masts: [[1712, 2052, 42], [1726, 2062, 30], [1700, 2040, 24]],
};

// Dentro de cada recinto se rueda y se camina sobre la explanada, no sobre el monte que tapa.
export function castlesGround(x, z, ground) {
  for (const F of [ATALAYA, SAN_JULIAN]) {
    if (Math.abs(x - F.centre[0]) < 110 && Math.abs(z - F.centre[1]) < 110 && pointInRing(x, z, F.enceinte)) return F.terrace;
  }
  return ground;
}

// Ids de OSM de lo que se dibuja aquí: city.js no debe levantarlos como bloques.
export const CASTLE_IDS = ['w167316150', 'w146852480', 'w146852482', 'w1122729577', 'w1122729578', 'w1122729579'];
export function castleBuildings(world) {
  const ids = new Set(CASTLE_IDS);
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (ids.has(b.id)) out.add(i); });
  return out;
}

const onMap = (world, [x, z]) => (world.data.limits ?? []).some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);

// Muro sobre el terreno: el pie siempre por debajo del suelo y la coronación a una cota fija (top) o a una
// altura sobre el suelo (rise). Cara exterior, cara interior y albardilla, en tramos de unos 3 m.
function wall(m, world, line, { top, rise, thick, tones, closed = false, block = false }) {
  const pts = closed ? [...line, line[0]] : line;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.05) continue;
    const f = frame(a, [(b[0] - a[0]) / len, (b[1] - a[1]) / len], [(b[1] - a[1]) / len, -(b[0] - a[0]) / len]);
    const n = Math.max(1, Math.ceil(len / 3));
    const ground = (s) => { const p = f.at(s, 0, 0); return world.heightAt(p[0], p[2]); };
    for (let k = 0; k < n; k++) {
      const s0 = (len * k) / n, s1 = (len * (k + 1)) / n;
      // Donde llega una calzada (la pista de San Julián a su puerta), el muro se abre.
      if (nearRoad(world, f, [s0, (s0 + s1) / 2, s1], thick / 2 + 0.8)) continue;
      const g0 = ground(s0), g1 = ground(s1);
      // Pie por debajo del suelo y coronación que sigue la ladera (o una cota fija en las escarpas).
      const [b0, b1] = [g0 - 1.2, g1 - 1.2];
      const [y0, y1] = top === undefined ? [g0 + rise, g1 + rise] : [Math.max(top, g0 + 0.4), Math.max(top, g1 + 0.4)];
      const tone = tones[Math.floor(noise(a[0] + s0, a[1]) * tones.length)];
      const h = thick / 2;
      for (const t of [-h, h]) quad(m, f.at(s0, b0, t), f.at(s1, b1, t), f.at(s1, y1, t), f.at(s0, y0, t), tone);
      const c = h + 0.12;
      quad(m, f.at(s0, y0 + 0.25, -c), f.at(s1, y1 + 0.25, -c), f.at(s1, y1 + 0.25, c), f.at(s0, y0 + 0.25, c), COPING);
      for (const t of [-c, c]) quad(m, f.at(s0, y0, t), f.at(s1, y1, t), f.at(s1, y1 + 0.25, t), f.at(s0, y0 + 0.25, t), COPING);
      if (block && k % 2 === 0) {
        const [x, , z] = f.at((s0 + s1) / 2, 0, 0);
        if (!world.onRoad(x, z)) world.addObstacle(x, z, Math.max(0.7, thick / 2));
      }
    }
  }
}

// Si alguno de los puntos del tramo queda a menos de `gap` del borde de una calzada (la pista de San
// Julián llega a su puerta del este), el muro se abre ahí.
function nearRoad(world, f, stations, gap) {
  return stations.some((s) => {
    const [x, , z] = f.at(s, 0, 0);
    const road = world.nearestRoad?.(x, z, 1);
    return road && road.d < (road.road.w ?? 6) / 2 + gap;
  });
}

// Parapeto con troneras sobre la escarpa de un recinto cerrado.
function parapet(m, world, ring, y, tones, every = 7) {
  for (const e of edgesOf(ring)) {
    for (let s = 0; s < e.len; s += every) {
      const s1 = Math.min(e.len, s + every);
      if (nearRoad(world, e.f, [s, (s + s1) / 2, s1], 1.2)) continue;
      const gap = Math.min(1.1, (s1 - s) * 0.18);
      box(m, e.f, s, s1 - gap, y, y + 1.3, -0.1, 0.9, tones[(Math.floor(s) + 1) % tones.length]);
      box(m, e.f, s1 - gap, s1, y, y + 0.45, -0.1, 0.9, tones[0]);
    }
  }
}

// Cuerpo de cubierta plana con azotea, puertas en arco al patio y ventanas.
function block(m, ring, base, height, wallTone, roofTone, doors = true) {
  for (const e of edgesOf(ring)) {
    box(m, e.f, 0, e.len, base - 1.5, base + height, 0, 0.35, wallTone);
    for (let s = 2.2; s < e.len - 1.6; s += 4.2) {
      if (doors) box(m, e.f, s, s + 1.4, base, base + 2.4, -0.03, 0, HOLE);
      else box(m, e.f, s, s + 0.9, base + 1.4, base + 2.6, -0.03, 0, HOLE);
    }
    box(m, e.f, 0, e.len, base + height, base + height + 0.6, -0.12, 0.35, COPING);
  }
  cap(m, ring, base + height, roofTone);
}

function atalaya(world, m) {
  const A = ATALAYA;
  const tones = STONE.atalaya;
  // Escarpa hasta la explanada y parapeto con troneras; el terraplén cubre el monte dentro del recinto.
  wall(m, world, A.enceinte, { top: A.terrace, thick: 2.2, tones, closed: true, block: true });
  parapet(m, world, A.enceinte, A.terrace, tones);
  cap(m, A.enceinte, A.terrace - 0.05, '#a89a7a');
  for (const line of A.covered) wall(m, world, line, { rise: 1.8, thick: 1, tones });
  for (const line of A.low) wall(m, world, line, { rise: 2.2, thick: 0.8, tones });
  // El cuartel en U, de una planta abovedada con azotea; las puertas dan al patio.
  block(m, A.barracks, A.terrace, 5.2, '#c8b48c', '#9c8f72');
  // Aljibe redondo en el patio, con brocal.
  const [cx, cz, r] = A.cistern;
  lathe(m, cx, cz, [[r, A.terrace - 0.2], [r, A.terrace + 0.9], [r - 0.5, A.terrace + 0.9], [0.01, A.terrace + 0.6]], 18, '#b8a47e');
  world.addObstacle(cx, cz, r);
}

function sanJulian(world, m) {
  const S = SAN_JULIAN;
  const tones = STONE.sanJulian;
  wall(m, world, S.enceinte, { top: S.terrace, thick: 2.4, tones, closed: true, block: true });
  parapet(m, world, S.enceinte, S.terrace, tones);
  cap(m, S.enceinte, S.terrace - 0.05, '#aa9c7c');
  for (const line of S.outer) wall(m, world, line, { rise: 3, thick: 1.4, tones, block: true });
  for (const line of S.retaining) wall(m, world, line, { rise: 1.4, thick: 0.8, tones });
  // Cuarteles encalados y almacenes.
  S.buildings.forEach((ring, i) => block(m, ring, S.terrace, i < 2 ? 4.6 : 3.2, '#e4dcc8', '#b9b2a2', i < 2));
  // Torre cilíndrica (1706) con su cordón y almenas.
  const [tx, tz, r] = S.tower;
  const y = S.terrace;
  lathe(m, tx, tz, [[r + 0.6, y - 6], [r + 0.4, y], [r, y + 7.5], [r + 0.35, y + 7.6], [r + 0.35, y + 8.1], [r, y + 8.1], [r, y + 9.2]], 22, tones[0]);
  for (let k = 0; k < 12; k += 2) {
    const a0 = (k / 12) * Math.PI * 2, a1 = ((k + 1) / 12) * Math.PI * 2;
    const p = (a, rr, yy) => [tx + Math.cos(a) * rr, yy, tz + Math.sin(a) * rr];
    quad(m, p(a0, r + 0.01, y + 9.2), p(a1, r + 0.01, y + 9.2), p(a1, r + 0.01, y + 10.2), p(a0, r + 0.01, y + 10.2), tones[1]);
  }
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.4;
    const f = frame([tx + Math.cos(a) * r, tz + Math.sin(a) * r], [-Math.sin(a), Math.cos(a)], [Math.cos(a), Math.sin(a)]);
    box(m, f, -0.45, 0.45, y + 3, y + 4.6, 0, 0.05, HOLE);
  }
  cap(m, Array.from({ length: 16 }, (_, k) => [tx + Math.cos((k / 16) * Math.PI * 2) * r, tz + Math.sin((k / 16) * Math.PI * 2) * r]), y + 9.15, '#9f9478');
  world.addObstacle(tx, tz, r + 0.4);
  // Mástiles de celosía con plataformas y antenas.
  for (const [x, z, h] of S.masts) {
    const f = frame([x, z], [1, 0], [0, 1]);
    for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]]) box(m, f, dx - 0.09, dx + 0.09, y, y + h, dz - 0.09, dz + 0.09, '#8d8f90');
    for (let k = 3; k < h; k += 3) box(m, f, -0.75, 0.75, y + k, y + k + 0.08, -0.75, 0.75, '#9a9c9d');
    for (const level of [h * 0.6, h * 0.9]) {
      box(m, f, -1.4, 1.4, y + level, y + level + 0.15, -1.4, 1.4, '#7e8081');
      for (const [dx, dz] of [[-1.2, 0], [1.2, 0], [0, -1.2], [0, 1.2]]) box(m, f, dx - 0.25, dx + 0.25, y + level + 0.15, y + level + 2.2, dz - 0.25, dz + 0.25, '#e9e9e4');
    }
    box(m, f, -0.12, 0.12, y + h, y + h + 4, -0.12, 0.12, '#c8392d');
    world.addObstacle(x, z, 1.1);
  }
}

export function buildCastillos(world) {
  const group = new THREE.Group();
  group.name = 'Castillos de la Atalaya y San Julián';
  const m = mesher(3);
  if (onMap(world, ATALAYA.centre)) atalaya(world, m);
  if (onMap(world, SAN_JULIAN.centre)) sanJulian(world, m);
  if (!m.triangles()) return group;
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), { name: 'castillos' }));
  return group;
}
