// Las rutas a las baterías de costa (data/rutas.json, scripts/rutas.mjs): Cartagena, La Unión, Portmán y Cenizas al
// este; Cartagena, las Cuestas del Cedacero, La Azohía y Castillitos al oeste. El generador deja el eje de cada ruta
// cada 4 m con su rasante (MDT05 suavizado, puentes rectos) y su peralte; aquí, antes de createWorld:
//  - toda calzada del mapa que vaya por el eje (sea de la ampliación de rutas o de la costa) toma esa rasante y ese
//    peralte en road.e y road.bank (los mismos puntos que world.js);
//  - el terreno de la rejilla lejana se explana hasta la calzada: plataforma a la cota de la rasante, desmonte 1:1 y
//    terraplén 3:2 hasta encontrar el terreno.
const SPACING = 4; // el de world.js
const ON_AXIS = 3; // m
const BUCKET = 20;
const CUT = 1, FILL = 1.5;
const DRIVABLE = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|track|road)(_link)?$/;

function sampleDistances(p) {
  const out = [0];
  let from = 0;
  for (let i = 1; i < p.length; i++) {
    const length = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const parts = Math.max(1, Math.ceil(length / SPACING));
    for (let k = 1; k <= parts; k++) out.push(from + (length * k) / parts);
    from += length;
  }
  return out;
}
function pointAt(p, s) {
  let walked = 0;
  for (let i = 1; i < p.length; i++) {
    const len = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (walked + len >= s - 1e-9 || i === p.length - 1) {
      const t = len ? Math.min(1, Math.max(0, (s - walked) / len)) : 0;
      return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t, (p[i][0] - p[i - 1][0]) / (len || 1), (p[i][1] - p[i - 1][1]) / (len || 1)];
    }
    walked += len;
  }
  return [...p.at(-1), 1, 0];
}

// Índice del eje: cada punto { x, z, y, bank, half, ux, uz } (u: sentido de avance).
export function axisOf(rutas, keep = () => true, given = null) {
  const points = given ? given.filter(keep) : [];
  if (!given) for (const ruta of rutas?.rutas ?? []) {
    const p = ruta.p;
    p.forEach(([x, z, y, bank, half, bridge], i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      points.push({ x, z, y, bank, half, bridge: Boolean(bridge), ux: (b[0] - a[0]) / len, uz: (b[1] - a[1]) / len });
    });
  }
  const grid = new Map();
  for (const q of points) {
    const k = Math.floor(q.x / BUCKET) + ',' + Math.floor(q.z / BUCKET);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(q);
  }
  const nearest = (x, z, reach) => {
    let best = null, bd = reach;
    const r = Math.ceil(reach / BUCKET), bx = Math.floor(x / BUCKET), bz = Math.floor(z / BUCKET);
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const q of grid.get(bx + i + ',' + (bz + j)) ?? []) {
      const d = Math.hypot(q.x - x, q.z - z);
      if (d < bd) { bd = d; best = q; }
    }
    return best && { q: best, d: bd };
  };
  return { points, nearest };
}

// Altura de la rejilla lejana en (x, z) (bilineal; null sin dato).
function farHeight(far, x, z) {
  const gx = (x - far.x0) / far.step, gz = (z - far.z0) / far.step;
  const i = Math.floor(gx), j = Math.floor(gz);
  if (i < 0 || j < 0 || i >= far.nx - 1 || j >= far.nz - 1) return null;
  const v = (a, b) => far.h[(j + b) * far.nx + i + a];
  if ([v(0, 0), v(1, 0), v(0, 1), v(1, 1)].some((h) => h === 0)) return null;
  const tx = gx - i, tz = gz - j;
  return ((v(0, 0) * (1 - tx) + v(1, 0) * tx) * (1 - tz) + (v(0, 1) * (1 - tx) + v(1, 1) * tx) * tz) / 10;
}

export function prepareRutas(map, rutas) {
  const axis = axisOf(rutas);
  if (!axis.points.length) return { roads: 0, cells: 0 };
  // 1. Calzadas por el eje.
  let roads = 0;
  for (const road of map.roads) {
    if (road.t || road.e || road.span || !DRIVABLE.test(road.k)) continue;
    const xs = road.p.map((p) => p[0]), zs = road.p.map((p) => p[1]);
    if (!axis.nearest((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2, Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) / 2 + ON_AXIS)) continue;
    const e = [], bank = [], hits = [];
    let on = 0;
    const samples = sampleDistances(road.p);
    for (const s of samples) {
      const [x, z, ux, uz] = pointAt(road.p, s);
      const hit = axis.nearest(x, z, ON_AXIS);
      const along = hit ? ux * hit.q.ux + uz * hit.q.uz : 0;
      if (hit && Math.abs(along) > 0.8) {
        on++;
        hits.push(hit.q);
        e.push(hit.q.y);
        bank.push(road.b ? 0 : hit.q.bank * Math.sign(along));
      } else {
        e.push(null);
        bank.push(0);
      }
    }
    if (on < 3 || on < samples.length * 0.3) continue;
    // Fuera del eje (el resto de la vía), el terreno; en el paso, una rampa de 20 m.
    const ground = samples.map((s) => { const [x, z] = pointAt(road.p, s); return farHeight(map.far, x, z) ?? 0; });
    const known = e.map((v, i) => (v === null ? null : i));
    for (let i = 0; i < e.length; i++) {
      if (e[i] !== null) continue;
      let best = null;
      for (const k of known) if (k !== null && (best === null || Math.abs(k - i) < Math.abs(best - i))) best = k;
      const w = Math.max(0, 1 - (Math.abs(best - i) * SPACING) / 20);
      e[i] = ground[i] + (e[best] - ground[i]) * w;
    }
    road.e = e.map((v) => Math.round(v * 100) / 100);
    if (bank.some((b) => b !== 0)) road.bank = bank.map((b) => Math.round(b * 1000) / 1000);
    road.ruta = 1;
    for (const q of hits) q.used = true;
    roads++;
  }
  // 2. Explanación del terreno lejano, solo junto a los puntos del eje que alguna calzada ha tomado: donde la calle
  //    ya traía su perfil (el mapa base), el terreno no se toca.
  const used = axisOf(rutas, (q) => q.used, axis.points);
  const keep = rutas.keep ?? [];
  const far = map.far;
  let cells = 0;
  const done = new Set();
  for (const q of used.points) {
    const reach = q.half + 60;
    const ia = Math.floor((q.x - reach - far.x0) / far.step), ib = Math.ceil((q.x + reach - far.x0) / far.step);
    const ja = Math.floor((q.z - reach - far.z0) / far.step), jb = Math.ceil((q.z + reach - far.z0) / far.step);
    for (let j = Math.max(0, ja); j <= Math.min(far.nz - 1, jb); j++) for (let i = Math.max(0, ia); i <= Math.min(far.nx - 1, ib); i++) {
      const k = j * far.nx + i;
      if (done.has(k)) continue;
      done.add(k);
      const v = far.h[k];
      if (v === 0 || v <= -40) continue;
      const x = far.x0 + i * far.step, z = far.z0 + j * far.step;
      if (keep.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d)) continue;
      const hit = used.nearest(x, z, q.half + 60);
      if (!hit) continue;
      const p = hit.q;
      if (p.bridge) continue; // bajo los puentes, el valle sigue como está
      // Lado (positivo a la derecha del avance) y cota de la rasante con su peralte, 35 cm por debajo.
      const side = Math.sign(p.ux * (z - p.z) - p.uz * (x - p.x));
      const flat = p.half + far.step;
      const grade = p.y + p.bank * side * Math.min(hit.d, p.half) - 0.35;
      const y = v / 10;
      const target = hit.d <= flat ? grade : y > grade ? Math.min(y, grade + (hit.d - flat) / CUT) : Math.max(y, grade - (hit.d - flat) / FILL);
      const next = Math.max(8, Math.round(target * 10));
      if (next !== v) { far.h[k] = next; cells++; }
    }
  }
  return { roads, cells, axis: used.points.length };
}
