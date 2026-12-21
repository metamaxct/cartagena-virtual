import * as T from '../vendor/three.module.js';
import { THEATRE } from './theatre.js';
import { mayor } from './epocas-mayor.js';

export function sectors(data) {
  const [a, b] = [data.cervantes[10], data.cervantes[0]];
  const [c, d] = [data.centro[2], data.centro[1]];
  const wallYaw = Math.atan2(d[0] - c[0], d[1] - c[1]);
  return {
    punica: {
      title: 'Qart Hadasht · Muralla del istmo',
      x: 559,
      z: -453,
      yaw: wallYaw + Math.PI,
      span: 21,
      view: [0.99, 0.51, 43, 4],
      detail: [1.19, 0.25, 13, 5],
      make: wall,
      note: 'Se conservan 30 m de muralla. Los dos niveles de cámaras y la ronda superior son una restitución. El corte abierto permite ver el interior. Orientación provisional según el centro de interpretación.',
      url: 'https://puertodeculturas.cartagena.es/ficha_muralla_punica.asp',
    },
    romana: {
      title: 'Carthago Nova · Teatro',
      x: THEATRE.x,
      z: THEATRE.z,
      yaw: THEATRE.facing,
      span: 52,
      view: [0.49, 0.77, 108, 5],
      detail: [0.13, 0.37, 33, 7],
      make: theatre,
      note: 'El graderío tiene 87 m de diámetro. Su eje procede del contorno actual. La distribución en tres sectores está documentada. Fachada escénica y alturas de las gradas son interpretaciones.',
      url: 'https://teatroromano.cartagena.es/gestion/documentos/actividades/22891.pdf#page=22',
    },
    medieval: {
      title: 'Medina · Barrio sobre el teatro',
      x: THEATRE.x,
      z: THEATRE.z,
      yaw: THEATRE.facing,
      span: 39,
      view: [0.32, 0.68, 75, 3],
      detail: [0.025, 0.1, 18, 1.4],
      make: medina,
      note: 'Las excavaciones documentan dos manzanas con patios separadas por una calle. Este ensayo ocupa el sector del teatro. Quedan por registrar el parcelario y las cotas exactas.',
      url: 'https://www.museosregiondemurcia.es/documents/1806272/1815005/jornadas99.pdf/e9ef41d4-f86f-4ba0-a106-19c63ac8d059#page=23',
    },
    1899: {
      title: 'Calle Mayor · Casa Cervantes',
      x: (a[0] + b[0]) / 2,
      z: (a[1] + b[1]) / 2,
      yaw: Math.atan2(a[1] - b[1], b[0] - a[0]),
      span: 74,
      street: true,
      offset: [-4, 3.54],
      view: [1.586, -0.115, 18, 4.2],
      detail: [-0.73, -0.33, 6.1, 6.6],
      make: (kit) => {
        cervantes(kit);
        if (!kit.site.isolated) mayor(kit);
      },
      note: 'Casa de Víctor Beltrí de 1897. La huella y la calle proceden del mapa actual. Ensayo de miradores blancos, piedra y ladrillo pendiente de contraste con el parcelario de 1887 y las fotos de época.',
      url: 'https://www.cartagena.es/gestion/documentos/23057.pdf#page=3',
    },
  };
}
const stone = 0xdec59c,
  light = 0xffeed1,
  wood = 0x714431,
  iron = 0x273b3a,
  dark = 0x392c2b,
  red = 0xa44930;
// Aggregate repeated pieces by primitive. All dimensions in local metres.
export function buildModel(site, data, ground) {
  const group = new T.Group(),
    batches = new Map(),
    dummy = new T.Object3D();
  const cube = new T.BoxGeometry(),
    round = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    sphere = new T.SphereGeometry(0.5, 12, 8);
  function add(geo, x, y, z, w, h, d, color, yaw = 0, tilt = 0) {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, yaw, tilt, 'YXZ');
    dummy.updateMatrix();
    if (!batches.has(geo)) batches.set(geo, []);
    batches.get(geo).push([dummy.matrix.clone(), new T.Color(color)]);
  }
  const box = (...args) => add(cube, ...args),
    cyl = (...args) => add(round, ...args),
    ball = (...args) => add(sphere, ...args);
  site.make({ box, cyl, ball, add, data, site, ground });
  const mat = new T.MeshStandardMaterial({ roughness: 0.88 });
  for (const [geo, items] of batches) {
    const mesh = new T.InstancedMesh(geo, mat, items.length);
    items.forEach(([matrix, col], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, col);
    });
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  group.rotation.y = site.yaw;
  return group;
}

function wall({ box, cyl, ball, site }) {
  box(0, -0.2, 0, 13, 0.4, 34, 0xbc905c);
  // Exterior curtain in courses, three metre surviving band and reconstructed upper parts.
  for (let row = 0; row < 17; row++) {
    let start = -15;
    for (let i = 0; start < 14.99; i++) {
      const len = Math.min(15 - start, !i && row % 2 ? 0.625 : 1.25);
      box(
        -2.8,
        ((row + 0.5) * 10) / 17,
        start + len / 2,
        0.8,
        10 / 17 - 0.009,
        len - 0.014,
        row < 5 && !site.closed ? [0xd1a375, 0xe1b781, 0xc79969][(row + i) % 3] : light,
      );
      start += len;
    }
  }
  for (const level of [0, 4.35]) {
    for (let i = -3; i <= 3; i++) {
      const z = i * 4.85;
      box(0, level + 2.06, z, 4.84, 4.12, 0.52, stone);
      box(2.62, level + 2.06, z, 0.75, 4.12, 0.94, 0xcca47c);
      if (i == 3) continue;
      for (let j = 0; j < 6; j++) box(0.1, level + 4.14, z + 0.4 + j * 0.79, 5.6, 0.24, 0.21, wood);
      box(0, level + 4.33, z + 2.43, 5.9, 0.16, 4.85, 0xb9976c);
      if (i < 0 || site.closed) {
        box(2.6, level + 3.28, z + 2.43, 0.68, 1.65, 4.05, stone);
        for (const side of [-1, 1]) box(2.6, level + 1.23, z + 2.43 + side * 1.35, 0.68, 2.46, 1.35, stone);
        box(2.6, level + 2.46, z + 2.43, 0.78, 0.2, 1.87, wood);
        if (level > 0) box(2.6, level + 1.2, z + 2.43, 0.24, 2.4, 1.36, wood);
      } else
        for (let j = 0; j < 3; j++) {
          const x = -1.38 + j * 0.78;
          ball(x, level + 0.58, z + 1, 0.58, 1.12, 0.58, red);
          cyl(x, level + 1.12, z + 1, 0.22, 0.35, 0.22, red);
          cyl(x, level + 1.31, z + 1, 0.29, 0.07, 0.29, wood);
        }
    }
  }
  for (let i = -7; i <= 7; i++) box(-2.81, 10.43, i * 2, 0.8, 0.88, 1.06, light);
  if (site.closed) {
    for (let i = 0; i < 36; i++) {
      const h = (i + 1) * 0.243;
      box(3.83, h / 2 - 0.05, 12 - i * 0.48, 1.4, h - 0.1, 0.48, stone);
      box(3.83, h - 0.05, 12 - i * 0.48, 1.48, 0.1, 0.48, 0xc99c64);
    }
    box(3.83, 4.27, -6.2, 1.4, 8.54, 2.33, stone);
    box(3.83, 8.63, -6.2, 1.52, 0.24, 2.55, wood);
  }
  if (site.closed) {
    box(2.52, 9.12, -11.2, 0.7, 0.84, 7.6, stone);
    box(2.52, 9.12, 5, 0.7, 0.84, 20, stone);
  } else box(2.52, 9.12, 0, 0.7, 0.84, 30, stone);
}

function theatre({ box, cyl, add }) {
  const pi = Math.PI;
  box(0, -0.18, 10, 89, 0.35, 69, stone);
  cyl(0, 0.01, 0, 25, 0.05, 25, light);
  // Three continuous banks with radial stairways. Outer radius exactly 43.5.
  let r = 12,
    h = 0;
  for (let band = 0; band < 3; band++) {
    const n = band ? 9 : 5;
    for (let j = 0; j < 11; j++) {
      const dr = j === 10 ? 1.5 : 0.9;
      h += 0.43;
      const shape = new T.Shape();
      shape.absarc(0, 0, r + dr, 0, -pi, true);
      shape.absarc(0, 0, r, -pi, 0, false);
      shape.closePath();
      const geo = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 56 }).rotateX(
        -pi / 2,
      );
      add(geo, 0, 0, 0, 1, 1, 1, [0xe6ccaa, 0xe0c29e, 0xecd5b4][j % 3]);
      r += dr;
    }
    for (let k = 0; k < n; k++) {
      const angle = ((k + 0.5) / n - 0.5) * pi;
      for (let j = 0; j < 22; j++) {
        const rad = 12 + band * 10.5 + (j < 20 ? j * 0.45 + 0.225 : 9 + (j - 20) * 0.75 + 0.375);
        box(
          Math.sin(angle) * rad,
          band * 4.73 + Math.floor(j / 2) * 0.43 + 0.46 + (j % 2) * 0.11,
          Math.cos(angle) * rad,
          1.05,
          0.12,
          j < 20 ? 0.46 : 0.76,
          0xb58d6d,
          angle,
        );
      }
    }
  }
  box(0, 0.52, -8, 64, 1.1, 12, wood);
  box(0, 8, -15, 64, 16, 2, 0xc8956e);
  for (const x of [-21, 0, 21]) {
    box(x, 4, -13.95, 4, 7, 0.25, dark);
    for (const s of [-1, 1]) box(x + s * 2.15, 4, -13.75, 0.3, 7, 0.45, light);
    box(x, 7.64, -13.65, 5, 0.36, 0.78, light);
  }
  for (const y of [1.1, 8.52]) {
    for (const x of [-30, -27, -24, -18, -15, -12, -8, -4, 4, 8, 12, 15, 18, 24, 27, 30]) {
      const z = Math.abs(x) % 6 === 0 ? -10.7 : -11.6;
      box(x, y + 0.48, z, 1.42, 0.96, 1.42, light);
      cyl(x, y + 3.68, z, 0.9, 5.55, 0.9, red);
      for (const [dy, w] of [
        [1, 1.13],
        [6.36, 1.1],
        [6.59, 1.36],
        [6.84, 1.6],
      ])
        cyl(x, y + dy, z, w, 0.24, w, light);
    }
    box(0, y + 7.13, -12.5, 65, 0.56, 6, light);
    box(0, y + 7.43, -12.5, 65.4, 0.15, 6.4, red);
  }
  for (const s of [-1, 1]) box(s * 34, 6.5, -8, 5, 13, 16, stone);
}

function medina({ box, cyl, ball }) {
  box(0, -0.24, 0, 39, 0.48, 47, 0xc9a374);
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const z = (i - 1) * 14,
        x = side * 10,
        h = 4.2 + ((i + side + 1) % 3) * 0.52;
      const plaster = [0xe9c392, 0xffedc9, 0xc59b70][(i + side + 1) % 3];
      for (const s of [-1, 1]) {
        for (const [a, b, w, d] of [
          [x + s * 5.25, z, 4.5, 13.8],
          [x, z + s * 5.15, 6, 3.5],
        ]) {
          box(a, h / 2, b, w, h, d, plaster);
          box(a, h, b, w + 0.1, 0.16, d + 0.1, light);
          box(a, h + 0.22, b + d / 2 - 0.1, w, 0.35, 0.2, stone);
          box(a - w / 2 + 0.1, h + 0.22, b, 0.2, 0.35, d, stone);
        }
        for (const k of [-1, 0, 1]) {
          box(x - side * 7.52, h - 0.98, z + k * 3.9, 0.12, 0.87, 0.57, wood);
          for (let j = -1; j <= 1; j++)
            box(x - side * 7.6, h - 0.98, z + k * 3.9 + j * 0.15, 0.06, 0.87, 0.05, stone);
        }
        box(x + s * 2.99, 1.05, z, 0.11, 2.1, 1.25, wood);
        for (let j = -1; j <= 1; j++) cyl(x + s * 2.08, 1.47, z + j * 2.68, 0.22, 2.94, 0.22, light);
        box(x + s * 2.59, 3, z, 1.52, 0.23, 6.8, wood);
      }
      box(x, 0.04, z, 6, 0.08, 6.8, 0xb87e59);
      cyl(x, 0.4, z, 1.37, 0.8, 1.37, stone);
      cyl(x, 0.81, z, 1.1, 0.03, 1.1, 0x33797b);
      box(side * 2.47, 1.22, z - 2, 0.12, 2.45, 1.5, wood);
      box(side * 2.31, 2.54, z - 2, 0.61, 0.18, 2, wood);
      for (let j = 0; j < 2 + side * (i - 1); j++) {
        const px = side * (1.96 + 0.09 * j),
          pz = z + 1 + j * 0.68;
        const size = 0.68 + 0.16 * ((j + i) % 3);
        ball(px, 0.4 * size, pz, 0.54, 0.82 * size, 0.54, 0xad5534);
        cyl(px, 0.79 * size, pz, 0.23, 0.18 * size, 0.23, 0xad5534);
        cyl(px, 0.88 * size, pz, 0.29, 0.06, 0.29, 0xd38153);
        cyl(px, 0.88 * size + 0.032, pz, 0.2, 0.01, 0.2, dark);
      }
      for (let j = 0; j < 7; j++)
        box(side * 2.39, 1.22, z - 2.6 + j * 0.2, 0.07, 2.38, 0.19, j % 2 ? 0x73442e : 0x895034);
      for (const y of [0.35, 1.95]) box(side * 2.34, y, z - 2, 0.07, 0.07, 1.35, iron);
      for (let j = 0; j < 12; j++) box(x - side * 7.77, h - 0.21, z - 6 + j * 1.1, 0.65, 0.13, 0.14, wood);
    }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 8; j++)
      box(0, 3.65, 14 * i - 17 + j * 0.48, 5.2, 0.06, 0.49, j % 2 ? light : 0xb16c47);
}

function cervantes({ box, add, cyl, site, data }) {
  const c = Math.cos(site.yaw),
    s = Math.sin(site.yaw);
  const local = ([x, z]) => [(x - site.x) * c - (z - site.z) * s, (x - site.x) * s + (z - site.z) * c];
  const shape = new T.Shape(
    data.cervantes.map((p) => {
      const [u, v] = local(p);
      return new T.Vector2(u, -v);
    }),
  );
  add(
    new T.ExtrudeGeometry(shape, { depth: 16.5, bevelEnabled: false }).rotateX(-Math.PI / 2),
    0,
    0,
    0,
    1,
    1,
    1,
    0xba7350,
  );
  for (let i = 1; i < data.mayor.length; i++) {
    const [x, z] = local(data.mayor[i - 1]),
      [u, v] = local(data.mayor[i]);
    if (Math.hypot(u, v) > 67 || Math.hypot(x, z) > 67) continue;
    const l = Math.hypot(u - x, v - z);
    box((u + x) / 2, -0.12, (v + z) / 2, l, 0.24, 7, 0xb9a68d, Math.atan2(z - v, u - x));
  }
  box(0, 2.29, 0.01, 15.95, 4.58, 0.45, stone);
  for (let i = -2; i <= 2; i++) {
    const x = i * 3.16,
      bay = Math.abs(i) === 2;
    box(x, 1.99, 0.28, 2.18, 3.98, 0.24, wood);
    for (let j = -1; j <= 1; j++) box(x + j * 0.61, 2.42, 0.42, 0.55, 2.37, 0.08, iron);
    for (let f = 0; f < 3; f++) {
      const y = 4.65 + f * 3.87;
      box(x, y, 0.49, 3.16, 0.22, 1.4, light);
      box(x, y + 1.6, 0.15, 1.87, 3.14, 0.36, light);
      box(x, y + 1.58, 0.37, 1.59, 2.87, 0.15, iron);
      box(x, y + 1.58, 0.46, 0.075, 2.87, 0.08, light);
      box(x, y + 3.1, 0.34, 2.13, 0.19, 0.53, stone);
      if (bay) {
        box(x, y + 1.91, 0.73, 2.95, 3.76, 1.38, light);
        for (let k = -2; k <= 2; k++)
          for (const [dy, h] of [
            [1.63, 1.95],
            [2.99, 0.63],
          ])
            box(x + k * 0.55, y + dy, 1.45, 0.46, h, 0.08, 0x446068);
        for (const k of [-1, 1]) box(x + k * 1.49, y + 1.88, 0.8, 0.06, 2.53, 1.03, iron);
        box(x, y + 0.35, 1.43, 3, 0.12, 0.17, stone);
      } else {
        for (let k = -8; k <= 8; k++) cyl(x + k * 0.155, y + 0.57, 1.1, 0.047, 0.97, 0.047, iron);
        box(x, y + 1.09, 1.1, 2.6, 0.08, 0.08, iron);
      }
    }
  }
  for (const y of [4.42, 16.33, 16.74]) box(0, y, 0.31, 16.3, 0.24, 1.47, light);
  for (let j = -12; j <= 12; j++) box(j * 0.64, 16.03, 0.47, 0.24, 0.42, 0.55, stone);
  for (const x of [-6.31, 6.31]) box(x, 16.92, 0.68, 3.21, 0.34, 1.93, iron);
}
