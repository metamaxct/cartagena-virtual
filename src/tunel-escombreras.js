// Los túneles de la carretera de Cala Cortina al valle de Escombreras (OSM w33837715 y w33837658).
// Llegan desde data/escombreras.json sin cota (y) y por eso no se podían recorrer: el primero, además,
// empezaba en el borde del recuadro (z = 2205) y no en su boca de Cala Cortina (1008,7, 2157,7).
// Aquí se les da la boca real y la cota de la calzada a la salida de cada boca, tomada del relieve.
// Los dos son rectos (el quiebro del primero en OSM se aparta 1 cm de la recta).

export const ESCOMBRERAS_TUNNELS = [
  { n: 'Túnel de Cala Cortina a Escombreras', from: [1008.7, 2157.7], to: [1289.8, 2646.3], find: [1036.1, 2205] },
  { n: 'Túnel corto de Escombreras', from: [1435.6, 2693.1], to: [1581.3, 2700.6], find: [1435.6, 2693.1] },
];

const OUTSIDE = 6; // m fuera de la boca a los que se mide la cota de la calzada

function farHeight(far, x, z) {
  const gx = (x - far.x0) / far.step, gz = (z - far.z0) / far.step;
  const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
  const v = (i, j) => far.h[(iz + j) * far.nx + ix + i] / 10;
  return (v(0, 0) * (1 - fx) + v(1, 0) * fx) * (1 - fz) + (v(0, 1) * (1 - fx) + v(1, 1) * fx) * fz;
}

export function prepareEscombrerasTunnels(map) {
  for (const spec of ESCOMBRERAS_TUNNELS) {
    const road = map.roads.find((r) => r.t && Math.hypot(r.p[0][0] - spec.find[0], r.p[0][1] - spec.find[1]) < 1);
    if (!road || road.y) continue;
    const [a, b] = [spec.from, spec.to];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const level = (p, out) => farHeight(map.far, p[0] + u[0] * out, p[1] + u[1] * out);
    road.p = [a, b];
    road.n = spec.n;
    // La carretera de fuera acaba a unos centímetros de la boca: se le junta el vértice para que el
    // grafo del tráfico las una y los coches entren en el túnel en vez de dar la vuelta.
    for (const mouth of [a, b]) {
      for (const other of map.roads) {
        if (other === road || other.t) continue;
        for (const q of other.p) if (Math.hypot(q[0] - mouth[0], q[1] - mouth[1]) < 1) { q[0] = mouth[0]; q[1] = mouth[1]; }
      }
    }
    road.wing = 12;
    road.y = [level(a, -OUTSIDE), level(b, OUTSIDE)].map((y) => Math.round(y * 10) / 10);
    // Trinchera de acceso en el relieve lejano: celdas de 10 m que, sin ella, suben por la ladera delante de la boca.
    cutApproach(map.far, a, [-u[0], -u[1]], road.y[0], road.w / 2 + 0.3);
    cutApproach(map.far, b, u, road.y[1], road.w / 2 + 0.3);
  }
}

const FLAT = 3; // m de explanada a cada lado de la calzada
const SLOPE = 12; // m en los que la trinchera vuelve al terreno
const REACH = 30; // m de trinchera delante de la boca

function cutApproach(far, mouth, out, floor, half) {
  const { x0, z0, step, nx, nz, h } = far;
  const radius = REACH + SLOPE + half + FLAT;
  for (let iz = Math.floor((mouth[1] - radius - z0) / step); iz <= Math.ceil((mouth[1] + radius - z0) / step); iz++) {
    for (let ix = Math.floor((mouth[0] - radius - x0) / step); ix <= Math.ceil((mouth[0] + radius - x0) / step); ix++) {
      if (ix < 0 || iz < 0 || ix >= nx || iz >= nz) continue;
      const dx = x0 + ix * step - mouth[0], dz = z0 + iz * step - mouth[1];
      const along = dx * out[0] + dz * out[1];
      const side = Math.abs(-dx * out[1] + dz * out[0]);
      if (along < -step / 2) continue;
      const across = Math.max(0, side - half - FLAT) / SLOPE;
      const beyond = Math.max(0, along - REACH) / SLOPE;
      const t = Math.min(1, Math.max(across, beyond));
      if (t >= 1) continue;
      const k = iz * nx + ix;
      if (!h[k]) continue;
      h[k] = Math.round((floor + (h[k] / 10 - floor) * t) * 10);
    }
  }
}
