// Mediana de palmeras de la calle Real.
// En OpenStreetMap las dos calzadas de sentido único del bulevar llevan el ancho por defecto (9 m al sur, 5,2 m
// al norte) y sus ejes quedan a solo 5–7 m, así que el asfalto de una pisa el de la otra justo donde están los
// alcorques de las palmeras (extras.trees). separateCalleReal(map, marks) estrecha cada calzada a un ancho más
// creíble y aparta sus vértices del eje de la mediana, con una transición de TAPER metros en los extremos.
// Los nodos compartidos con otras vías (pasos de peatones, enlaces, cruces) y con marks.json se mueven igual
// para no romper la red ni el emparejado de marcas. Anchos y desplazamientos son aproximados, no medidos: se
// suponen dos carriles por sentido al sur y uno al norte (allí OSM marca lanes=1).
import { editorRoadKey } from './map-edits.js';

export const CALLE_REAL_MEDIAN = [
  // Tramo sur (el largo, junto al muro del Arsenal).
  { a: [-593.4, -447.0], b: [-376.2, -281.6], width: 7, shift: [1.3, 1.5] },
  // Tramo norte, más corto.
  { a: [-359.6, -255.2], b: [-322.2, -103.8], width: 4.4, shift: [0.4, 0.9] },
];
const TAPER = 15;
const key = (x, z) => `${x},${z}`;

function frameOf({ a, b }) {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  return { a, len, ux: dx / len, uz: dz / len };
}

// Posición a lo largo del eje (m) y desplazamiento lateral con signo (m).
function local(f, x, z) {
  const rx = x - f.a[0], rz = z - f.a[1];
  return { along: rx * f.ux + rz * f.uz, side: rx * f.uz - rz * f.ux };
}

const weight = (f, along) => along < 0 ? Math.max(0, 1 + along / TAPER)
  : along > f.len ? Math.max(0, 1 - (along - f.len) / TAPER) : 1;

const isCarriageway = (road) => road.n === 'Calle Real' && road.k === 'secondary' && road.o && !road.t;

export function onCalleRealMedian(x, z, margin = 1.6) {
  return CALLE_REAL_MEDIAN.some((median) => {
    const f = frameOf(median);
    const { along, side } = local(f, x, z);
    return along > -0.02 * f.len && along < 1.02 * f.len && Math.abs(side) < margin;
  });
}

export function separateCalleReal(map, marks = null) {
  const moved = new Map();
  const widened = new Map();
  for (const median of CALLE_REAL_MEDIAN) {
    const f = frameOf(median);
    for (const road of map.roads) {
      if (!isCarriageway(road)) continue;
      let inside = true;
      for (const [x, z] of road.p) {
        const { along, side } = local(f, x, z);
        const w = weight(f, along);
        if (Math.abs(side) > 7 || w === 0) { inside = false; continue; }
        if (Math.abs(side) < 1) continue;
        const d = (side < 0 ? -median.shift[0] : median.shift[1]) * w;
        moved.set(key(x, z), [Math.round((x + f.uz * d) * 10) / 10, Math.round((z - f.ux * d) * 10) / 10]);
      }
      if (inside) widened.set(road, median.width);
    }
  }
  let count = 0;
  for (const road of map.roads) {
    if (!road.p.some(([x, z]) => moved.has(key(x, z)))) continue;
    editorRoadKey(road); // fija la clave del editor con la geometría original
    road.p = road.p.map(([x, z]) => moved.get(key(x, z)) ?? [x, z]);
    count++;
  }
  for (const [road, w] of widened) road.w = w;
  const shiftFlat = (p) => {
    for (let i = 0; i + 1 < p.length; i += 2) {
      const to = moved.get(key(p[i], p[i + 1]));
      if (to) [p[i], p[i + 1]] = to;
    }
  };
  for (const way of marks?.ways ?? []) shiftFlat(way.p);
  for (const crossing of marks?.crossings ?? []) shiftFlat(crossing.p);
  for (const node of marks?.nodes ?? []) shiftFlat(node);
  return { vertices: moved.size, roads: count, narrowed: widened.size };
}
