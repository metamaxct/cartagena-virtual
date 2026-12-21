import * as T from '../vendor/three.module.js';

// Clip the existing block outlines to a 110 m study strip in Casa Cervantes coordinates.
export function fronts(data, site) {
  const c = Math.cos(site.yaw),
    s = Math.sin(site.yaw);
  const local = ([x, z]) => [(x - site.x) * c - (z - site.z) * s, (x - site.x) * s + (z - site.z) * c];
  const road = data.mayor.map(local);
  function clip(p, k, limit, sign) {
    const out = [];
    p.forEach((v, i) => {
      const u = p[(i + p.length - 1) % p.length];
      const inside = (q) => sign * (q[k] - limit) <= 0;
      if (inside(u) !== inside(v)) {
        const t = (limit - u[k]) / (v[k] - u[k]);
        out.push(u.map((a, j) => a + (v[j] - a) * t));
      }
      if (inside(v)) out.push(v);
    });
    return out;
  }
  function roadZ(x) {
    const i = road.findIndex(([u]) => u <= x);
    const [a, b] = road[i - 1],
      [u, v] = road[i];
    return b + ((x - a) * (v - b)) / (u - a);
  }
  return data.vecinos.flatMap(({ p, id }) => {
    let ring = p.map(local);
    for (const args of [
      [0, 55, 1],
      [0, -55, -1],
      [1, 31, 1],
      [1, -25, -1],
    ])
      ring = clip(ring, ...args);
    if (ring.length < 3) return [];
    const edges = [];
    ring.forEach(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length],
        dx = u - x,
        dz = v - z;
      const mid = (x + u) / 2,
        offset = roadZ(mid) - (z + v) / 2;
      if (Math.abs(dx) < 1.9 || Math.abs(dz / dx) > 0.55 || Math.abs(offset) > 7.8) return;
      edges.push({ x, z, dx, dz, side: Math.sign(offset), len: Math.hypot(dx, dz) });
    });
    return edges.length ? [{ id, ring, edges }] : [];
  });
}

export function mayor({ box, add, data, site }) {
  const ivory = 0xffeed3,
    iron = 0x284041;
  const blocks = fronts(data, site);
  // Paving follows the measured road centreline, including the bend to the south.
  const c = Math.cos(site.yaw),
    s = Math.sin(site.yaw);
  const road = data.mayor.map(([x, z]) => [
    (x - site.x) * c - (z - site.z) * s,
    (x - site.x) * s + (z - site.z) * c,
  ]);
  const center = (x) => {
    const i = road.findIndex(([u]) => u <= x);
    const [a, b] = road[i - 1],
      [u, v] = road[i];
    return b + ((x - a) * (v - b)) / (u - a);
  };
  for (let row = 0; row < 14; row++) {
    const offset = (row - 6.5) * 0.436;
    for (let i = 0; i < 136; i++) {
      const x = -54 + i * 0.8 + 0.4 * (row % 2);
      const z = center(x) + offset;
      const col = [0xc9bca5, 0xd7c9b0, 0xb7aa99, 0xcac1b2][(i * 7 + row * 11 + i * row) % 4];
      box(
        x,
        0.004,
        z,
        0.792,
        0.042,
        0.426,
        row === 2 || row === 11 ? 0x988875 : col,
        Math.atan2(center(x - 0.4) - center(x + 0.4), 0.8),
      );
    }
  }
  // Two spoked wheels, axle, shafts and an open wooden delivery cart.
  const wheel = new T.TorusGeometry(0.54, 0.054, 6, 24);
  const cartX = -26,
    cartZ = center(cartX) + 1.62;
  for (const side of [-1, 1]) {
    const z = cartZ + side * 0.77;
    add(wheel, cartX, 0.62, z, 1, 1, 1, iron);
    for (let i = 0; i < 6; i++) box(cartX, 0.62, z, 1.05, 0.05, 0.05, 0x95623c, 0, (i * Math.PI) / 6);
    box(cartX + 1.79, 0.63, cartZ + side * 0.48, 2.52, 0.11, 0.11, 0x62402d, 0, -0.17);
    for (let j = 0; j < 3; j++) box(cartX, 1 + j * 0.16, cartZ + side * 0.61, 2.4, 0.14, 0.08, 0xb17942);
  }
  box(cartX, 0.62, cartZ, 0.17, 0.17, 1.76, iron);
  box(cartX, 0.8, cartZ, 2.42, 0.19, 1.32, 0x72482c);
  for (let j = 0; j < 3; j++) box(cartX - 1.17, 1 + j * 0.16, cartZ, 0.08, 0.14, 1.25, 0xbb8349);
  for (const dx of [-0.61, 0.14]) box(cartX + dx, 1.27, cartZ, 0.7, 0.76, 0.93, 0xbb905d);
  for (const { id, ring, edges } of blocks) {
    const seed = Number(id.slice(1)),
      floors = (seed % 2) + 2,
      height = 4.4 + floors * 3.48;
    const shape = new T.Shape(ring.map(([x, z]) => new T.Vector2(x, -z)));
    const color = [0xe8c39b, 0xb78064, 0xd3c2a4, 0xe4c690, 0xd6ac91][seed % 5];
    add(
      new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }).rotateX(-Math.PI / 2),
      0,
      -0.08,
      0,
      1,
      1,
      1,
      color,
    );
    for (const { x, z, dx, dz, side, len } of edges) {
      const yaw = Math.atan2(-dz, dx),
        dir = side * Math.sign(dx);
      function part(t, y, out, w, h, d, col) {
        box(x + (dx * t - dz * dir * out) / len, y, z + (dz * t + dx * dir * out) / len, w, h, d, col, yaw);
      }
      const bays = Math.max(1, Math.round(len / 3.3)),
        pitch = len / bays;
      part(len / 2, 2, 0.025, len, 4, 0.09, 0xd0b698);
      part(len / 2, height - 0.14, 0.13, len, 0.28, 0.48, ivory);
      part(len / 2, height + 0.08, 0.14, len, 0.16, 0.58, 0xb18761);
      for (let j = 0; j < bays; j++) {
        const a = (j + 0.5) * pitch,
          w = Math.min(pitch - 0.3, 2.4),
          wood = [0x674338, 0x275955, 0x803e31][(seed + Math.floor(j / 4)) % 3];
        part(a, 1.68, 0.105, w, 3.35, 0.13, wood);
        for (const s of [-1, 1]) {
          part(a + s * w * 0.23, 1.78, 0.18, w * 0.39, 2.33, 0.06, 0x2a424c);
          part(a + s * w * 0.23, 2.48, 0.23, w * 0.39, 0.08, 0.08, wood);
        }
        part(a, 3.55, 0.16, w + 0.14, 0.45, 0.2, wood);
        part(a, 3.85, 0.19, w + 0.24, 0.12, 0.43, ivory);
        if ((j + seed) % 4 === 1) {
          for (let q = 0; q < 11; q++) {
            const t = a + ((q + 0.5) / 11 - 0.5) * w,
              col = q % 2 ? ivory : wood;
            for (let r = 0; r < 5; r++) part(t, 3.4 - 0.09 * r, 0.37 + r * 0.23, w / 11, 0.1, 0.25, col);
            part(t, 2.93, 1.41, w / 11, 0.25, 0.055, col);
          }
        } else if (j % 3 === 0) {
          part(a, 3.61, 0.62, 0.06, 0.085, 1.12, iron);
          part(a, 3.27, 1.12, 0.28, 0.46, 0.28, 0xffdb91);
          for (const y of [3.52, 3.02]) part(a, y, 1.12, 0.4, 0.075, 0.4, iron);
          for (const q of [-1, 1]) part(a + q * 0.14, 3.27, 1.26, 0.025, 0.5, 0.025, iron);
        }
        for (let k = 0; k < floors; k++) {
          const y = 4.1 + k * 3.48;
          part(a, y + 1.32, 0.06, 1.56, 2.64, 0.15, ivory);
          part(a, y + 1.26, 0.14, 1.29, 2.52, 0.07, iron);
          part(a, y + 1.26, 0.19, 0.075, 2.52, 0.06, ivory);
          part(a, y + 2.05, 0.19, 1.28, 0.07, 0.07, ivory);
          part(a, y + 2.72, 0.16, 1.78, 0.16, 0.32, ivory);
          if ((seed + j + k) % 3 === 1 && pitch > 2.65) {
            for (const q of [-1, 1]) {
              part(a + q * 1.03, y + 1.38, 0.13, 0.48, 2.36, 0.1, wood);
              for (let r = 0; r < 8; r++)
                part(a + q * 1.03, y + 0.32 + r * 0.29, 0.195, 0.44, 0.038, 0.06, iron);
            }
          }
          const depth = k === 0 ? 0.68 : 0.39;
          part(a, y, 0.32, 1.91, 0.14, depth + 0.26, ivory);
          part(a, y + 0.92, depth, 1.72, 0.065, 0.065, iron);
          for (let q = -5; q <= 5; q++) part(a + q * 0.17, y + 0.48, depth, 0.032, 0.88, 0.032, iron);
          for (const s of [-1, 1]) part(a + s * 0.85, y + 0.92, depth / 2, 0.055, 0.065, depth, iron);
        }
      }
    }
  }
}
