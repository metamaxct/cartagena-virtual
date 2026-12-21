// Secondary sectors. Reference geometry and dimensions in docs/sectores-epocas.md.
export const bathSite = {
  title: 'Molinete · Termas del Puerto',
  x: -82,
  z: -220,
  yaw: 0.4,
  span: 36,
  view: [0.35, 0.96, 68, 1.8],
  detail: [-0.25, 0.29, 21, 1.8],
  detailOffset: [9, 0],
  note: 'Planta regularizada de la ínsula I. El patio porticado da paso a las salas fría, templada y caliente. Se omiten las cubiertas para poder seguir el recorrido del baño. Alturas y posición aproximadas.',
  url: 'https://puertodeculturas.cartagena.es/gestion/documentos/actividades/25492.pdf#page=38',
  make: baths,
};
export const fortressSite = {
  title: 'La Concepción · Alcazaba',
  x: 261.4,
  z: -15.8,
  yaw: 0,
  span: 0,
  view: [-0.76, 0.75, 231, -6],
  detail: [-0.48, 0.41, 80, 4],
  offset: [-39, 6],
  note: 'Hipótesis de los tres recintos sobre la Concepción según la lámina TRC 1.2. Trazado aproximado sobre el relieve moderno. Las torres menores y las almenas son interpretativas. Se excluye la torre del homenaje posterior.',
  url: 'https://museosregiondemurcia.carm.es/documents/443248/519499/Rey%20Lobo%20-%20El%20legado%20de%20Ibn%20Mardanis/8e98ef78-b3cb-8363-99be-54dc1e17e96e?t=1751612134313#page=96',
  make: fortress,
};

function baths({ box, cyl }) {
  const k = 33 / 620,
    X = (u) => (u - 672) * k,
    Z = (v) => (v - 382) * k;
  const cream = 0xefe1c3,
    red = 0xa8442c,
    black = 0x382d2b;
  function slab(a, b, c, d, base, h, color) {
    box(X((a + c) / 2), base + h / 2, Z((b + d) / 2), (c - a) * k, h, (d - b) * k, color);
  }
  slab(307, 65, 1038, 699, -0.3, 0.31, 0xc69e79);
  for (const z of [0, 698])
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 3; j++) {
        box(
          X(302 + i * 24 + 12 * (j % 2)),
          0,
          Z(z + 10 + j * 21),
          1.25,
          0.12,
          1.09,
          (i + j) % 3 ? 0xa69783 : 0xbcae9c,
        );
      }
  const walls = [
    [311, 71, 1035, 88],
    [1022, 88, 1035, 691],
    [312, 88, 329, 624],
    [328, 278, 480, 295],
    [511, 278, 566, 295],
    [550, 295, 566, 304],
    [550, 327, 566, 628],
    [328, 436, 431, 458],
    [478, 436, 552, 458],
    [329, 616, 558, 631],
    [557, 138, 567, 241],
    [556, 266, 567, 282],
    [562, 139, 658, 151],
    [645, 147, 658, 226],
    [562, 223, 716, 236],
    [703, 230, 719, 690],
    [564, 335, 572, 351],
    [605, 335, 704, 351],
    [561, 503, 704, 519],
    [291, 676, 410, 692],
    [438, 676, 758, 692],
    [787, 676, 836, 692],
    [888, 676, 945, 692],
    [973, 676, 1027, 692],
    [714, 607, 837, 617],
    [826, 617, 837, 683],
    [886, 607, 1023, 617],
    [886, 617, 897, 683],
  ];
  for (const [a, b, c, d] of walls) {
    const h = b >= 600 ? 1.35 : 2.55;
    slab(a, b, c, d, 0, 0.49, 0x90412e);
    slab(a, b, c, d, 0.49, h - 0.49, 0xdbc29c);
    slab(a, b, c, d, h, 0.1, cream);
  }
  for (const [a, b, c, d] of [
    [333, 464, 411, 611],
    [576, 153, 642, 221],
    [330, 218, 382, 274],
  ]) {
    slab(a, b, c, d, 0.02, 0.28, cream);
    slab(a + 4, b + 4, c - 4, d - 4, 0.3, 0.015, 0x458d93);
  }
  // Cutaway revealing pilae beneath the heated floor.
  for (let x = 580; x < 685; x += 17)
    for (let z = 365; z < 496; z += 17) {
      box(X(x), 0.41, Z(z), 0.36, 0.81, 0.36, 0xa65c41);
      box(X(x), 0.83, Z(z), 0.45, 0.09, 0.45, cream);
    }
  slab(567, 351, 701, 414, 0.89, 0.16, 0xcd8862);
  for (let row = 0; row < 36; row++)
    for (let j = 0; j < 18; j++) {
      const angle = j % 2 ? 0.785 : -0.785;
      box(
        X(768 + j * 10.6),
        0.037,
        Z(198 + row * 9.5),
        0.64,
        0.045,
        0.093,
        (row + j) % 3 ? 0xba6a46 : 0xd3885e,
        angle,
      );
    }
  function column(u, v, base = 0) {
    const x = X(u),
      z = Z(v);
    box(x, base + 0.14, z, 0.83, 0.28, 0.83, cream);
    cyl(x, base + 1.86, z, 0.5, 3.2, 0.5, red);
    for (const [y, w, col] of [
      [0.33, 0.68, cream],
      [3.41, 0.63, black],
      [3.56, 0.74, cream],
    ]) {
      cyl(x, y + base, z, w, 0.135, w, col);
    }
    box(x, base + 3.71, z, 0.91, 0.16, 0.91, cream);
  }
  for (const x of [762, 959]) for (let j = 0; j < 7; j++) column(x, 192 + j * 58.3);
  for (const z of [192, 542]) for (const x of [827, 892]) column(x, z);
  for (const x of [720, 795, 859, 924, 989]) {
    column(x, 143);
    column(x, 143, 4.05);
  }
  for (const x of [762, 959]) box(X(x), 3.93, Z(367), 0.73, 0.32, 19.5, cream);
  for (const z of [192, 542]) box(X(860), 3.94, Z(z), 10.4, 0.33, 0.74, cream);
  for (const y of [3.93, 7.99]) box(X(855), y, Z(143), 15.25, 0.32, 0.82, cream);
}

function fortress({ box, site, ground }) {
  const origin = ground(site.x, site.z);
  const pos = ([u, v]) => [((u - 656) * 250) / 268, ((v - 452) * 250) / 268];
  const elevation = (x, z) => ground(site.x + x, site.z + z) - origin;
  const ramparts = [
    [
      [617, 451],
      [633, 433],
      [660, 420],
      [684, 428],
      [682, 471],
      [658, 468],
      [638, 478],
      [617, 451],
    ],
    [
      [617, 451],
      [594, 473],
      [558, 495],
      [575, 521],
      [606, 501],
      [638, 478],
    ],
    [
      [558, 495],
      [542, 472],
      [575, 461],
      [593, 412],
      [633, 371],
      [653, 399],
      [658, 420],
    ],
  ];
  for (const [tier, ring] of ramparts.entries()) {
    const h = [7.8, 5.4, 4.6][tier],
      w = tier ? 1.65 : 2.1;
    for (let i = 1; i < ring.length; i++) {
      const [x, z] = pos(ring[i - 1]),
        [u, v] = pos(ring[i]),
        dx = u - x,
        dz = v - z;
      const yaw = Math.atan2(-dz, dx),
        len = Math.hypot(dx, dz),
        steps = Math.ceil(len / 2.1);
      for (let j = 0; j < steps; j++) {
        const t = (j + 0.5) / steps,
          px = x + dx * t,
          pz = z + dz * t;
        const top = Math.round(elevation(px, pz) * 2) * 0.5 + h;
        const part = (y, depth, length, width, color) =>
          box(px, top + y, pz, length, depth, width, color, yaw);
        part(-(h + 3) / 2, h + 3, len / steps + 0.06, w, 0xc59865);
        part(-0.19, 0.39, len / steps + 0.08, w + 0.18, 0xedc993);
        part(0.46, 0.93, 1.04, w * 0.85, 0xdfb57b);
      }
      if (i === 2 || i === 4 || i === 6) {
        const base = elevation(u, v),
          size = tier ? 5 : 6.4;
        box(u, base + (h - 2) / 2, v, size, h + 6, size, 0xb8895b, yaw);
        box(u, base + h + 2, v, size + 0.3, 0.36, size + 0.3, 0xe9c394, yaw);
        for (const s of [-1, 1])
          for (const t of [-1, 1]) {
            const a = s * (size / 2 - 0.6),
              b = t * (size / 2 - 0.6);
            box(
              u + a * Math.cos(yaw) + b * Math.sin(yaw),
              base + h + 2.6,
              v - a * Math.sin(yaw) + b * Math.cos(yaw),
              1.2,
              0.95,
              1.2,
              0xdfb57b,
              yaw,
            );
          }
      }
    }
  }
}
