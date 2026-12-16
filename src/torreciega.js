// El paso elevado de Torreciega (RM-F35, entre Torreciega y la avenida del Pintor Portela) cruza por encima de
// las vías de Escombreras. En los datos el tablero quedaba a unos 5 m del carril de una vía y a 3,5 m de la
// otra: más bajo que un tren. Un paso superior sobre ferrocarril deja unos 5,5-7 m de gálibo más el tablero,
// así que se sube el tablero RAISE m y las rampas de acceso se ajustan en los RAMP m anteriores y posteriores.
// Cifra aproximada: no hay medida publicada del gálibo de este puente.
const BRIDGE = [[1216, -1444], [1250, -1518], [1275, -1578]];
const RAISE = 4.2;
const RAMP = 130;
const SPACING = 4;

const near = (a, b, tol = 2) => Math.hypot(a[0] - b[0], a[1] - b[1]) < tol;
// Distancia desde el inicio de cada punto de road.e, con el mismo reparto que world.js (piecesOf).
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
const lengthOf = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);

export function prepareTorreciegaOverpass(map) {
  const roads = map.roads.filter((r) => (r.e || r.span) && !r.t);
  // El puente de la calzada y la acera-puente que lo acompaña (footway con b), con extremos a menos de 6 m.
  const deck = roads.filter((r) => r.b && [r.p[0], r.p.at(-1)].every((p) => BRIDGE.some((q) => near(p, q, r.k === 'footway' ? 6 : 2))));
  if (!deck.length) return 0;
  const lift = (road, f) => {
    const ds = sampleDistances(road.p);
    if (road.e) road.e = road.e.map((y, i) => Math.round((y + RAISE * f(ds[Math.min(i, ds.length - 1)])) * 100) / 100);
    if (road.span) road.span = [road.span[0] + RAISE * f(0), road.span[1] + RAISE * f(lengthOf(road.p))];
  };
  for (const road of deck) lift(road, () => 1);
  // Extremos libres de cada tablero (los que no tocan otro tramo del mismo puente y clase).
  const ends = [];
  for (const road of deck) for (const p of [road.p[0], road.p.at(-1)]) {
    if (!deck.some((o) => o !== road && o.k === road.k && (near(o.p[0], p) || near(o.p.at(-1), p)))) ends.push({ at: p, k: road.k });
  }
  let ramps = 0;
  const seen = new Set(deck);
  // Rampas: tramos de la misma clase que salen de un extremo libre, encadenados hasta RAMP m.
  for (const end of ends) {
    let frontier = [{ at: end.at, from: 0 }];
    while (frontier.length) {
      const next = [];
      for (const { at, from } of frontier) {
        for (const road of roads) {
          if (seen.has(road) || road.k !== end.k) continue;
          const startHere = near(road.p[0], at), endHere = near(road.p.at(-1), at);
          if (!startHere && !endHere) continue;
          seen.add(road);
          const len = lengthOf(road.p);
          const fade = (d) => { const t = Math.min(1, d / RAMP); return 1 - t * t * (3 - 2 * t); };
          lift(road, (s2) => fade(from + (startHere ? s2 : len - s2)));
          ramps++;
          if (from + len < RAMP) next.push({ at: startHere ? road.p.at(-1) : road.p[0], from: from + len });
        }
      }
      frontier = next;
    }
  }
  digUnder(map);
  return deck.length + ramps;
}

// Bajo el tablero el terreno seguía relleno hasta la cota vieja de la calzada: se vacía entre estribos hasta
// la cota de las vías (10,9 m donde cruza la de Escombreras y 12,9 m donde cruza la otra), con taludes 1:1.
const UNDER = { a: BRIDGE[0], b: BRIDGE[1], ya: 10.9, yb: 12.9, abut: 5, half: 9 };
function digUnder(map) {
  const grid = map.terrain;
  if (!grid) return;
  const { a, b, ya, yb, abut, half } = UNDER;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  for (let j = 0; j < grid.nz; j++) {
    const z = grid.z0 + j * grid.step;
    if (z < Math.min(a[1], b[1]) - 30 || z > Math.max(a[1], b[1]) + 30) continue;
    for (let i = 0; i < grid.nx; i++) {
      const x = grid.x0 + i * grid.step;
      if (x < Math.min(a[0], b[0]) - 30 || x > Math.max(a[0], b[0]) + 30) continue;
      const s = (x - a[0]) * u[0] + (z - a[1]) * u[1];
      const t = Math.abs((x - a[0]) * -u[1] + (z - a[1]) * u[0]);
      const inS = Math.min(s - abut, len - abut - s);
      const out = Math.max(t - half, -inS, 0);
      const target = ya + ((yb - ya) * Math.max(0, Math.min(len, s))) / len + out;
      const k = j * grid.nx + i;
      if (grid.h[k] / 10 > target) grid.h[k] = Math.round(target * 10);
    }
  }
}
