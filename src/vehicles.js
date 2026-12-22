// Los vehículos que se pueden conducir: cómo se mueven, cuánto ocupan y cómo se ven.
// Formas propias, sin logotipos. Todos miran hacia +z.
import * as THREE from '../vendor/three.module.js';
import { CAR } from './world.js';
import { mesher, quad } from './landmarks-kit.js';
import { mergeParts } from './traffic.js';

export const VEHICLES = {
  coche: { name: 'Descapotable', ...CAR },
  tuktuk: { name: 'Tuk-tuk', top: 12.5, reverse: 4, accel: 4.5, back: 3, brake: 14, turn: 2.3, grip: 8, half: [0.75, 1.45], camera: [7.5, 3.6], lean: 0 },
  // Moto de reparto: ágil y rápida (unos 100 km/h), con la caja trasera en la cola.
  moto: { name: 'Moto de reparto', top: 27, reverse: 2, accel: 12, back: 2.5, brake: 24, turn: 2.6, grip: 12, half: [0.42, 1.08], camera: [5.8, 2.9], lean: 0.05 },
  tesla: { name: 'Tesla', top: 50, reverse: 9, accel: 17, back: 7, brake: 28, turn: 1.9, grip: 11, half: [1, 2.35], camera: [9.5, 4], lean: 0, drift: true },
  // Bicicleta eléctrica: velocidad de juego igual a la del tuk-tuk.
  bici: { name: 'Bici eléctrica', bike: true, top: 12.5, reverse: 1.2, accel: 2.8, back: 1.2, brake: 9, turn: 2.6, grip: 12, half: [0.32, 0.9], camera: [4.8, 2.6], lean: 0.07 },
  // Dron: no usa la calzada. Velocidad horizontal máxima 36 m/s, sube a 12 m/s y baja a 10 m/s, entre
  // 1,5 m sobre lo que tenga debajo y 150 m. Lo mueve stepDrone (drone.js).
  dron: { name: 'Dron', fly: true, top: 36, reverse: 18, accel: 9, back: 9, brake: 9, turn: 2, grip: 3, half: [0.65, 0.65], climb: 12, sink: 10, ceiling: 150, floor: 1.5, camera: [10, 3.8], lean: 0 },
  lancha: { name: 'Lancha', water: true, top: 120 / 3.6, reverse: 4.5, accel: 9.5, brake: 11, turn: 1.45, half: [1.22, 3.1], camera: [10.5, 4] },
};

// El turbo de pruebas conserva sus velocidades originales.
export const TURBO_DRONE = { ...VEHICLES.dron, id: 'dron-turbo', name: 'Dron turbo', top: 300 / 3.6, reverse: 9, climb: 12, sink: 10 };

export function createVehicleShortcuts(choose) {
  const ids = Object.keys(VEHICLES);
  let pending;
  function cancel() {
    clearTimeout(pending);
    pending = undefined;
  }
  return {
    cancel,
    keydown({ code, repeat }) {
      if (repeat) return;
      const number = /^(?:Digit|Numpad)([1-9])$/.exec(code)?.[1];
      const id = ids[Number(number) - 1];
      if (!id) return;
      if (id !== 'tuktuk' || pending !== undefined) {
        cancel();
        choose(id === 'tuktuk' ? TURBO_DRONE.id : id);
        return;
      }
      // Espera al segundo 2 para que el dron pueda cambiar de modo sin aterrizar.
      pending = setTimeout(() => {
        pending = undefined;
        choose(id);
      }, 450);
    },
  };
}

// Lo que había guardado en localStorage puede ser de una versión anterior (la Vespa pasó a ser la moto).
const RENAMED = { vespa: 'moto' };
export function pickVehicle(saved) {
  const id = Object.hasOwn(RENAMED, saved) ? RENAMED[saved] : saved;
  return typeof id === 'string' && Object.hasOwn(VEHICLES, id) ? id : 'coche';
}

const paint = (color, extra) => new THREE.MeshLambertMaterial({ color, ...extra });

function lens(mesh, front) {
  mesh.userData.lens = front ? 'front' : 'rear';
  mesh.material.emissive.copy(mesh.material.color);
  mesh.material.emissiveIntensity = 0;
}

function kit() {
  const group = new THREE.Group();
  const add = (geometry, color, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, paint(color));
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  return {
    group,
    add,
    box: (w, h, d, color, x, y, z) => add(new THREE.BoxGeometry(w, h, d), color, x, y, z),
    ball: (r, color, x, y, z, sx = 1, sy = 1, sz = 1) => add(new THREE.SphereGeometry(r, 16, 12).scale(sx, sy, sz), color, x, y, z),
    // Barra entre dos puntos.
    rod(from, to, r, color) {
      const a = new THREE.Vector3(...from);
      const b = new THREE.Vector3(...to);
      const mesh = add(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), color);
      mesh.position.copy(a).lerp(b, 0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
    },
    wheel(r, width, x, z) {
      const tyre = add(new THREE.CylinderGeometry(r, r, width, 20).rotateZ(Math.PI / 2), '#17181a');
      // Llanta de cinco radios por cada cara: sin dibujo, una rueda que gira parece parada.
      const rim = [[new THREE.CylinderGeometry(r * 0.66, r * 0.66, width + 0.012, 18).rotateZ(Math.PI / 2), '#33373b']];
      for (const s of [-1, 1]) {
        for (let k = 0; k < 5; k++) rim.push([new THREE.BoxGeometry(0.02, r * 0.62, r * 0.19).translate(s * (width / 2 + 0.01), r * 0.31, 0).rotateX((k / 5) * Math.PI * 2), '#c3c8cd']);
        rim.push([new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.03, 10).rotateZ(Math.PI / 2).translate(s * (width / 2 + 0.012), 0, 0), '#d4d8db']);
      }
      const hub = new THREE.Mesh(mergeParts(rim), new THREE.MeshLambertMaterial({ vertexColors: true }));
      const axle = new THREE.Group();
      axle.position.set(x, r, z);
      axle.userData.radius = r;
      axle.rotation.order = 'YXZ';
      axle.add(tyre, hub);
      group.add(axle);
    },
    // Perfil lateral [z, y] extruido a lo ancho.
    side(points, width, color, round = 0.08) {
      const shape = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: width - round * 2, bevelThickness: round, bevelSize: round, bevelOffset: -round, bevelSegments: 2 });
      geometry.translate(0, 0, -(width - round * 2) / 2).rotateY(-Math.PI / 2);
      return add(geometry, color);
    },
  };
}

function riderPivot(group, first, y, z) {
  const pivot = new THREE.Object3D();
  pivot.position.set(0, y, z);
  for (const piece of group.children.slice(first)) {
    piece.position.sub(pivot.position);
    pivot.add(piece);
  }
  group.add(pivot);
  group.userData.rider = pivot;
}

// Pareja del descapotable, guiño a los juegos de carreras de los ochenta: él conduce, moreno y con gafas de sol; ella,
// rubia, con la melena al viento. Lo que no se mueve va en una sola malla; el pelo y los brazos de él, aparte.
function couple(group, add) {
  const parts = [];
  const ball = (r, color, x, y, z, sx = 1, sy = 1, sz = 1) => parts.push([new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z), color]);
  const limb = (a, b, r0, r1, color) => {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
    const g = new THREE.CylinderGeometry(r1, r0, from.distanceTo(to), 9);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
    parts.push([g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), color]);
  };
  const slab = (w, h, d, color, x, y, z) => parts.push([new THREE.BoxGeometry(w, h, d).translate(x, y, z), color]);
  const face = (x, skin, lips, brow) => {
    limb([x, 1.5, -0.5], [x, 1.62, -0.49], 0.05, 0.046, skin);
    ball(0.105, skin, x, 1.71, -0.475, 0.9, 1.16, 1);
    ball(0.018, skin, x, 1.7, -0.368, 0.8, 1.2, 1);
    slab(0.045, 0.012, 0.012, lips, x, 1.652, -0.378);
    for (const s of [-1, 1]) slab(0.045, 0.011, 0.012, brow, x + s * 0.042, 1.762, -0.379);
  };
  const legs = (x, color) => {
    for (const s of [-0.09, 0.09]) limb([x + s, 1.09, -0.5], [x + s * 1.1, 1.1, 0.02], 0.082, 0.062, color);
  };
  const HIM = 0.38, HER = -0.38;
  const tan = '#d19a70', fair = '#ecbb98', dark = '#2a1a12', blond = '#f4cf58', shirt = '#f3f3ee', red = '#d92f4a';

  // Él: camisa blanca abierta sobre camiseta azul.
  legs(HIM, '#35507c');
  ball(0.2, shirt, HIM, 1.2, -0.535, 0.82, 1.15, 0.64);
  ball(0.2, shirt, HIM, 1.36, -0.545, 1.02, 0.78, 0.66);
  slab(0.09, 0.2, 0.02, '#3a86c8', HIM, 1.4, -0.424);
  face(HIM, tan, '#a8644e', dark);
  slab(0.17, 0.042, 0.02, '#101216', HIM, 1.727, -0.372);
  for (const s of [-1, 1]) slab(0.01, 0.018, 0.1, '#101216', HIM + s * 0.092, 1.733, -0.42);
  ball(0.112, dark, HIM, 1.765, -0.505, 0.98, 0.86, 1.02);
  ball(0.05, dark, HIM + 0.02, 1.835, -0.41, 1.5, 0.62, 0.9);

  // Ella: camiseta roja sin mangas, un brazo en la puerta y el otro sobre el regazo.
  legs(HER, '#e9e4d6');
  limb([HER, 1.05, -0.52], [HER, 1.3, -0.54], 0.125, 0.14, red);
  ball(0.16, red, HER, 1.37, -0.53, 1, 0.78, 0.74);
  for (const s of [-0.062, 0.062]) ball(0.066, red, HER + s, 1.355, -0.44);
  ball(0.1, fair, HER, 1.475, -0.52, 1.25, 0.5, 0.75);
  face(HER, fair, '#c8324a', '#a67b2c');
  for (const s of [-1, 1]) ball(0.013, '#2f5f9e', HER + s * 0.041, 1.733, -0.377, 1.1, 1.1, 0.6);
  limb([HER - 0.17, 1.44, -0.52], [HER - 0.3, 1.2, -0.4], 0.043, 0.037, fair);
  limb([HER - 0.3, 1.2, -0.4], [HER - 0.42, 1.1, -0.16], 0.037, 0.028, fair);
  ball(0.036, fair, HER - 0.43, 1.1, -0.13);
  limb([HER + 0.17, 1.44, -0.52], [HER + 0.19, 1.2, -0.38], 0.043, 0.037, fair);
  limb([HER + 0.19, 1.2, -0.38], [HER + 0.05, 1.18, -0.19], 0.037, 0.028, fair);
  ball(0.036, fair, HER + 0.03, 1.18, -0.17);
  // Casquete de pelo con flequillo; la melena cuelga de la nuca.
  ball(0.122, blond, HER, 1.765, -0.51, 1, 0.92, 1.04);
  ball(0.05, blond, HER - 0.045, 1.815, -0.4, 1.3, 0.72, 0.8);
  for (const s of [-1, 1]) ball(0.045, blond, HER + s * 0.092, 1.69, -0.485, 0.62, 2, 0.95);
  const mesh = new THREE.Mesh(mergeParts(parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.name = 'Pareja';
  group.add(mesh);

  // Brazos del conductor: siguen el volante.
  const wheel = new THREE.Vector3(HIM, 1.2, 0);
  const arms = [-1, 1].map((s) => {
    const shoulder = new THREE.Vector3(HIM + s * 0.19, 1.43, -0.53), elbow = new THREE.Vector3();
    const hand = add(new THREE.SphereGeometry(0.04, 10, 8), tan).position;
    const sleeve = link(add, 0.052, shirt), forearm = link(add, 0.035, tan);
    return (angle) => {
      hand.set(wheel.x + s * 0.155 * Math.cos(angle), wheel.y + s * 0.155 * Math.sin(angle), wheel.z - 0.02);
      elbow.copy(shoulder).lerp(hand, 0.5);
      elbow.y -= 0.12;
      elbow.x += s * 0.07;
      sleeve(shoulder, elbow);
      forearm(elbow, hand);
    };
  });
  // Melena: mechones de tres tramos que cuelgan en parado y se tienden hacia atrás con la velocidad.
  const locks = [-0.085, -0.045, 0, 0.045, 0.085].map((x, i) => {
    const pieces = [0.047, 0.041, 0.03].map((r) => link(add, r, i % 2 ? '#e6bb44' : blond));
    const points = Array.from({ length: 4 }, () => new THREE.Vector3());
    return (time, wind, sway) => {
      points[0].set(HER + x, 1.75 - Math.abs(x) * 0.5, -0.585 + Math.abs(x) * 0.5);
      for (let k = 1; k < 4; k++) {
        const wave = Math.sin(time * (5 + 7 * wind) + i * 1.3 - k * 1.1) * (0.12 + 0.3 * wind);
        const lift = wind * 1.32 + wave * 0.45 * wind;
        points[k].copy(points[k - 1]);
        points[k].y -= 0.125 * Math.cos(lift);
        points[k].z -= 0.03 + 0.125 * Math.sin(lift);
        points[k].x += 0.035 * wave * (0.3 + wind) + sway * 0.03 * k + x * 0.18 * wind;
      }
      pieces.forEach((piece, k) => piece(points[k], points[k + 1]));
    };
  });
  let time = 0, wind = 0, steer = 0;
  group.animate = (dt, speed, turning = 0) => {
    time += dt;
    wind += (Math.min(1, Math.abs(speed) / 17) - wind) * (1 - Math.exp(-3 * dt));
    steer += (THREE.MathUtils.clamp(turning, -2, 2) - steer) * (1 - Math.exp(-8 * dt));
    for (const arm of arms) arm(-steer * 0.55);
    for (const lock of locks) lock(time, wind, steer);
  };
  group.animate(0, 0);
}

// Descapotable deportivo de dos plazas: morro largo y bajo, tomas de aire en los costados, habitáculo
// abierto con parabrisas, dos asientos, volante y arcos tras los reposacabezas. Forma propia, sin marcas.
function coche() {
  const { group, add, box, ball, rod, wheel, side } = kit();
  const red = '#c4161c';
  const dark = '#1d2024';
  const leather = '#2a1d17';
  // Carrocería: perfil de cuña con pasos de rueda marcados.
  side([[-2.1, 0.36], [2.12, 0.36], [2.2, 0.52], [2.06, 0.7], [1.2, 0.86], [0.42, 0.92], [-0.95, 0.94], [-1.85, 0.98], [-2.14, 0.84]], 1.94, red, 0.18);
  // Aletas traseras anchas.
  for (const x of [-0.86, 0.86]) side([[-2.0, 0.6], [-0.9, 0.6], [-1.05, 1.0], [-1.85, 1.02]], 0.28, red, 0.08).position.x = x;
  // Hueco del habitáculo: suelo y paneles oscuros.
  box(1.5, 0.08, 1.45, leather, 0, 0.86, -0.38);
  // Dos asientos con reposacabezas.
  for (const x of [-0.38, 0.38]) {
    box(0.5, 0.14, 0.52, leather, x, 0.98, -0.32);
    box(0.5, 0.56, 0.14, leather, x, 1.22, -0.64).rotation.x = -0.18;
    box(0.3, 0.2, 0.12, leather, x, 1.56, -0.72);
    // Arcos de seguridad tras cada asiento.
    rod([x - 0.2, 0.98, -0.86], [x - 0.16, 1.42, -0.86], 0.035, '#c9ced3');
    rod([x + 0.2, 0.98, -0.86], [x + 0.16, 1.42, -0.86], 0.035, '#c9ced3');
    rod([x - 0.16, 1.42, -0.86], [x + 0.16, 1.42, -0.86], 0.035, '#c9ced3');
  }
  // Tapa del motor trasero con rejilla y joroba tras los arcos.
  side([[-1.95, 0.96], [-0.95, 0.96], [-1.05, 1.12], [-1.8, 1.08]], 1.2, red, 0.06);
  for (let z = -1.75; z < -1.1; z += 0.16) box(0.9, 0.02, 0.05, dark, 0, 1.12, z);
  // Salpicadero, volante y parabrisas tendido con su marco.
  box(1.6, 0.16, 0.3, dark, 0, 1.0, 0.25);
  rod([0.38, 1.08, 0.12], [0.38, 1.18, 0.02], 0.025, dark);
  const steering = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 16), paint(dark));
  steering.position.set(0.38, 1.2, 0.0);
  steering.rotation.x = -0.35;
  group.add(steering);
  const glass = box(1.56, 0.42, 0.03, '#9fc0cf', 0, 1.16, 0.46);
  glass.rotation.x = -0.75;
  glass.material.transparent = true;
  glass.material.opacity = 0.55;
  for (const x of [-0.8, 0.8]) rod([x, 0.96, 0.6], [x * 0.98, 1.34, 0.3], 0.03, dark);
  rod([-0.79, 1.34, 0.3], [0.79, 1.34, 0.3], 0.03, dark);
  // Retrovisores.
  for (const x of [-1, 1]) box(0.16, 0.09, 0.18, red, x, 1.02, 0.42);
  // Tomas de aire laterales y estribo oscuro.
  for (const x of [-0.98, 0.98]) {
    box(0.04, 0.2, 0.55, dark, x, 0.66, -0.75);
    box(0.06, 0.08, 2.4, dark, x * 0.99, 0.4, 0.05);
  }
  // Morro: calandra ancha, faros rasgados y paragolpes.
  box(1.0, 0.12, 0.06, dark, 0, 0.5, 2.18);
  box(1.86, 0.1, 0.14, dark, 0, 0.36, 2.12);
  for (const x of [-0.62, 0.62]) lens(box(0.44, 0.08, 0.1, '#fff4c2', x, 0.68, 2.0), true);
  // Trasera: cuatro pilotos redondos, difusor y doble escape.
  box(1.86, 0.14, 0.12, dark, 0, 0.42, -2.12);
  for (const x of [-0.72, -0.48, 0.48, 0.72]) {
    const light = ball(0.08, '#ff2a20', x, 0.78, -2.13, 1, 1, 0.4);
    lens(light, false);
  }
  for (const x of [-0.16, 0.16]) rod([x, 0.42, -2.1], [x, 0.42, -2.24], 0.05, '#9aa0a6');
  box(0.52, 0.11, 0.02, '#f4f4f0', 0, 0.56, -2.15); // matrícula
  box(0.52, 0.11, 0.02, '#f4f4f0', 0, 0.42, 2.2);
  // Ruedas grandes y bajas.
  for (const x of [-0.88, 0.88]) {
    wheel(0.36, 0.3, x, 1.3);
    wheel(0.37, 0.34, x, -1.32);
  }
  couple(group, add);
  return group;
}

// Triciclo turístico: morro redondo, capota sobre cuatro barras, banco trasero y conductor.
function tuktuk() {
  const { group, box, ball, rod, wheel, side } = kit();
  const body = '#1f8a5f';
  const cream = '#f2e6c4';
  side([[0.55, 0.45], [1.35, 0.5], [1.4, 0.95], [1.05, 1.35], [0.75, 1.35]], 1.0, body);
  box(1.35, 0.18, 1.9, body, 0, 0.45, -0.35);
  box(1.4, 0.75, 0.2, body, 0, 0.95, -1.28);
  for (const s of [-0.68, 0.68]) box(0.12, 0.4, 1.1, body, s, 0.75, -0.75);
  box(1.2, 0.18, 0.5, '#7a3b2a', 0, 0.85, -0.95);
  box(1.2, 0.55, 0.14, '#7a3b2a', 0, 1.2, -1.15);
  for (const s of [-0.62, 0.62]) {
    rod([s, 0.5, -1.25], [s, 2.05, -1.2], 0.035, '#d5d9dd');
    rod([s * 0.75, 1.3, 0.85], [s, 2.05, 0.65], 0.035, '#d5d9dd');
  }
  side([[-1.4, 2.0], [0.85, 2.0], [0.75, 2.14], [-0.4, 2.22], [-1.35, 2.12]], 1.45, cream);
  box(1.1, 0.5, 0.04, '#9fc3cf', 0, 1.62, 0.86).rotation.x = -0.35;
  lens(ball(0.1, '#fff4c2', 0, 0.95, 1.4), true);
  for (const s of [-0.55, 0.55]) lens(box(0.2, 0.14, 0.06, '#ff3b30', s, 0.75, -1.4), false);
  rod([-0.32, 1.28, 0.62], [0.32, 1.28, 0.62], 0.025, '#2c3033');
  // Conductor.
  box(0.3, 0.12, 0.32, '#2c3033', 0, 0.88, 0.05);
  box(0.4, 0.6, 0.26, '#3b6ea5', 0, 1.25, 0.1);
  ball(0.16, '#d9a77c', 0, 1.74, 0.12);
  for (const s of [-0.2, 0.2]) rod([s, 1.45, 0.15], [s, 1.28, 0.6], 0.05, '#3b6ea5');
  wheel(0.3, 0.16, 0, 1.2);
  for (const s of [-0.66, 0.66]) wheel(0.32, 0.18, s, -0.85);
  return group;
}

// Moto de reparto: escúter con escudo y plataforma, caja trasera naranja con un rótulo genérico,
// mochila térmica y piloto con casco. Sin marcas.
function moto() {
  const { group, box, ball, rod, wheel, side } = kit();
  const body = '#2b3a55';
  const orange = '#f28c1c';
  ball(0.3, body, 0, 0.62, -0.42, 0.78, 0.8, 1.5);
  box(0.36, 0.07, 0.8, body, 0, 0.34, 0.22);
  side([[0.5, 0.34], [0.68, 0.34], [0.8, 1.0], [0.64, 1.02]], 0.44, body, 0.1);
  ball(0.17, body, 0, 0.55, 0.72, 0.8, 0.7, 1.35);
  rod([0, 0.3, 0.7], [0, 1.1, 0.66], 0.042, '#b8bec4');
  rod([-0.34, 1.13, 0.64], [0.34, 1.13, 0.64], 0.025, '#2c3033');
  ball(0.1, body, 0, 1.13, 0.68, 1.2, 1, 1);
  lens(ball(0.065, '#fff4c2', 0, 1.13, 0.78), true);
  side([[-0.62, 0.86], [0.05, 0.86], [0.1, 0.95], [-0.6, 0.99]], 0.3, '#1d2026', 0.05);
  rod([0.16, 0.34, -0.5], [0.2, 0.3, -1.0], 0.04, '#6f757b');
  // Parrilla y caja trasera, con tapa, cinta blanca y rótulo en los lados.
  box(0.34, 0.04, 0.5, '#2c3033', 0, 1.0, -0.88);
  box(0.46, 0.34, 0.5, orange, 0, 1.2, -0.88);
  box(0.48, 0.05, 0.52, '#d97a14', 0, 1.39, -0.88);
  for (const s of [-1, 1]) {
    box(0.02, 0.1, 0.4, '#f4f1ea', s * 0.235, 1.22, -0.88);
    box(0.02, 0.1, 0.1, '#2b3a55', s * 0.237, 1.22, -0.88);
  }
  lens(box(0.4, 0.06, 0.02, '#ff3b30', 0, 1.09, -1.14), false);
  box(0.12, 0.05, 0.02, '#f4f4f0', 0, 0.9, -1.07);
  // Piloto con mochila térmica.
  for (const s of [-0.12, 0.12]) {
    rod([s, 0.98, -0.2], [s * 1.3, 0.95, 0.26], 0.085, '#34405a');
    rod([s * 1.3, 0.95, 0.26], [s * 1.3, 0.42, 0.38], 0.07, '#34405a');
  }
  const riderStart = group.children.length;
  rod([0, 0.98, -0.2], [0, 1.5, -0.08], 0.17, '#e8e8e4');
  box(0.38, 0.4, 0.22, orange, 0, 1.42, -0.3);
  for (const s of [-0.2, 0.2]) rod([s, 1.43, -0.08], [s * 1.5, 1.14, 0.6], 0.055, '#e8e8e4');
  ball(0.17, '#f1f1f1', 0, 1.68, -0.02);
  box(0.24, 0.08, 0.06, '#2b3844', 0, 1.68, 0.14);
  riderPivot(group, riderStart, 0.98, -0.2);
  for (const z of [-0.66, 0.72]) wheel(0.27, 0.13, 0, z);
  return group;
}


// Dron cuadricóptero: cuerpo blanco con cúpula oscura, cuatro brazos con hélices que giran
// (model.userData.rotors), cámara bajo el morro y patines. Mira hacia +z.
function dron() {
  const { group, box, ball, rod, add } = kit();
  const dark = '#2b3038';
  const white = '#e9ecef';
  box(0.34, 0.12, 0.5, white, 0, 0.2, 0);
  ball(0.19, dark, 0, 0.27, 0.02, 1, 0.5, 1.4);
  ball(0.075, '#14171b', 0, 0.1, 0.27);
  ball(0.03, '#4d6a8a', 0, 0.1, 0.33);
  const rotors = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const px = x * 0.36;
    const pz = z * 0.36;
    rod([0, 0.2, 0], [px, 0.2, pz], 0.02, dark);
    add(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 10), dark, px, 0.2, pz);
    box(0.04, 0.025, 0.04, z > 0 ? '#f4f4f0' : '#ff3030', px, 0.15, pz);
    const spinner = new THREE.Group();
    spinner.position.set(px, 0.26, pz);
    spinner.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.008, 0.04), paint('#1b1d20')));
    spinner.userData.dir = x * z > 0 ? 1 : -1;
    group.add(spinner);
    rotors.push(spinner);
    // El borrón de la hélice en movimiento.
    const blur = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.004, 20), new THREE.MeshBasicMaterial({ color: '#cfd6dd', transparent: true, opacity: 0.18, depthWrite: false }));
    blur.position.set(px, 0.265, pz);
    group.add(blur);
  }
  for (const s of [-1, 1]) {
    rod([s * 0.2, 0.03, -0.3], [s * 0.2, 0.03, 0.3], 0.015, dark);
    for (const z of [-1, 1]) rod([s * 0.12, 0.15, z * 0.14], [s * 0.2, 0.03, z * 0.18], 0.012, dark);
  }
  group.userData.rotors = rotors;
  // Más grande que uno real para que se vea desde la cámara de persecución.
  group.scale.setScalar(1.35);
  return group;
}

// Hace girar las hélices de un modelo que las tenga.
export function spinRotors(model, dt, rate = 70) {
  for (const rotor of model.userData.rotors ?? []) rotor.rotation.y += rotor.userData.dir * rate * dt;
}

// Mancha oscura que se pone en el suelo bajo el dron (la escena no usa mapas de sombras).
export function airShadow() {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
  );
  mesh.visible = false;
  mesh.renderOrder = 2;
  return mesh;
}

// Berlina eléctrica: perfil bajo y continuo, techo de cristal y piloto trasero corrido.
function tesla() {
  const { group, box, wheel, side } = kit();
  const white = '#e9ecef';
  side([[-2.35, 0.42], [2.2, 0.36], [2.38, 0.62], [2.05, 0.84], [1.1, 0.99], [-1.55, 1.06], [-2.3, 0.98], [-2.4, 0.7]], 1.95, white, 0.16);
  side([[-1.75, 1.0], [-0.85, 1.43], [0.0, 1.5], [0.55, 1.42], [1.35, 0.96]], 1.66, '#1b232b', 0.14);
  side([[-0.8, 1.44], [0.0, 1.51], [0.35, 1.47], [0.35, 1.5], [0.0, 1.55], [-0.8, 1.48]], 1.4, white, 0.02);
  lens(box(1.75, 0.07, 0.05, '#ff2d20', 0, 0.9, -2.4), false);
  for (const x of [-0.68, 0.68]) lens(box(0.42, 0.08, 0.1, '#eaf6ff', x, 0.72, 2.28), true);
  for (const x of [-1.03, 1.03]) box(0.18, 0.12, 0.24, white, x, 1.08, 0.95);
  box(1.9, 0.16, 4.1, '#20262c', 0, 0.36, 0);
  for (const x of [-0.92, 0.92]) for (const z of [-1.5, 1.48]) wheel(0.39, 0.28, x, z);
  return group;
}

// Cilindro articulado. Reutiliza geometría y vectores durante toda la marcha.
function link(add, radius, color) {
  const mesh = add(new THREE.CylinderGeometry(radius, radius, 1, 9), color);
  const axis = new THREE.Vector3(0,1,0), delta = new THREE.Vector3();
  return (a,b) => {
    mesh.position.copy(a).lerp(b,.5);
    mesh.scale.y = delta.subVectors(b,a).length();
    mesh.quaternion.setFromUnitVectors(axis,delta.normalize());
  };
}

// Bicicleta de paseo con motor en el pedalier, batería en el cuadro, transportín y ciclista.
function bici() {
  const { group, box, ball, rod, add } = kit();
  const frame = '#e0a31c';
  const dark = '#2c3033';
  const wheels = [];
  for (const z of [-0.56, 0.56]) {
    const start = group.children.length;
    add(new THREE.TorusGeometry(0.305, 0.035, 8, 28).rotateY(Math.PI / 2), '#17181a', 0, 0.34, z);
    add(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 10).rotateZ(Math.PI / 2), '#b8bec4', 0, 0.34, z);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      const dy = Math.cos(a) * 0.29;
      const dz = Math.sin(a) * 0.29;
      rod([0, 0.34 - dy, z - dz], [0, 0.34 + dy, z + dz], 0.006, '#b8bec4');
    }
    box(.036,.024,.065,'#f6a836',0,.34,z+.23);
    const wheel = new THREE.Group();
    wheel.position.set(0,.34,z);
    wheel.userData.radius = .34;
    group.add(wheel);
    for (const piece of group.children.slice(start,-1)) wheel.attach(piece);
    wheels.push(wheel);
  }
  // Cuadro: pedalier, sillín y dirección.
  const crank = [0, 0.33, -0.06];
  const seat = [0, 0.82, -0.22];
  const head = [0, 0.84, 0.34];
  rod(crank, seat, 0.026, frame);
  rod(crank, head, 0.032, frame);
  rod(seat, head, 0.024, frame);
  rod(crank, [0, 0.34, -0.56], 0.02, frame);
  rod(seat, [0, 0.34, -0.56], 0.018, frame);
  rod([0, 1.04, 0.3], [0, 0.34, 0.56], 0.024, frame);
  box(0.09, 0.14, 0.3, dark, 0, 0.55, 0.12).rotation.x = -0.9; // batería
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.13, 14).rotateZ(Math.PI / 2), dark, 0, 0.33, -0.06); // motor
  box(0.11, 0.045, 0.28, '#6b3d28', 0, 0.89, -0.25);
  rod([-0.27, 1.06, 0.29], [0.27, 1.06, 0.29], 0.018, dark);
  lens(box(0.08, 0.07, 0.06, '#fff4c2', 0, 0.9, 0.4), true);
  box(0.24, 0.025, 0.34, dark, 0, 0.72, -0.6);
  lens(box(0.07, 0.05, 0.03, '#ff3b30', 0, 0.68, -0.78), false);
  const legs = [-1,1].map(side => {
    const hip = new THREE.Vector3(side*.1,.96,-.24);
    const hub = new THREE.Vector3(side*.103,.33,-.06);
    const knee = ball(.067,'#34405a',0,0,0).position;
    const foot = box(.105,.075,.22,'#f5f0d7',0,0,0).position;
    const pedal = box(.11,.025,.09,dark,0,0,0).position;
    const thigh = link(add,.073,'#34405a'), shin = link(add,.052,'#34405a');
    const arm = link(add,.018,'#b8bec4');
    return angle => {
      pedal.set(side*.14,.33-side*.155*Math.cos(angle),-.06+side*.155*Math.sin(angle));
      foot.copy(pedal); foot.y+=.05; foot.z-=.036;
      // Intersección de dos segmentos de 40 cm, con la rodilla hacia delante.
      const dy = hip.y-foot.y, dz = foot.z-hip.z, d2 = dy*dy+dz*dz;
      const bend = Math.sqrt(Math.max(0,.16/d2-.25));
      knee.copy(hip).lerp(foot,.5);
      knee.y+=dz*bend; knee.z+=dy*bend;
      arm(hub,pedal); thigh(hip,knee); shin(knee,foot);
    };
  });
  let distance = 0;
  group.userData.ownWheels = true; // giran con los pedales
  group.animate = (dt,speed) => {
    distance += speed*dt;
    for (const wheel of wheels) wheel.rotation.x = distance/.34;
    for (const leg of legs) leg(distance/1.26);
  };
  group.animate(0,0);
  const riderStart = group.children.length;
  rod([0, 0.96, -0.24], [0, 1.46, -0.02], 0.14, '#2f8f5b');
  for (const s of [-0.17, 0.17]) rod([s, 1.39, -0.03], [s * 1.35, 1.08, 0.28], 0.045, '#2f8f5b');
  ball(0.13, '#d9a77c', 0, 1.65, 0.05);
  ball(0.15, '#f1f1f1', 0, 1.72, 0.04, 1, 0.65, 1.2);
  riderPivot(group, riderStart, 0.96, -0.24);
  return group;
}

// Fueraborda: capó redondeado con una franja, cola, aleta y hélice de tres palas. El eje de giro queda en z = 0.
function outboardGeometry() {
  const parts = [];
  const put = (g, color, x, y, z) => parts.push([g.translate(x, y, z), color]);
  put(new THREE.BoxGeometry(0.2, 0.42, 0.12), '#59636a', 0, 0.42, 0.02);
  put(new THREE.SphereGeometry(0.22, 14, 10).scale(1, 1.15, 1.02), '#1c2226', 0, 0.98, -0.17);
  put(new THREE.CylinderGeometry(0.215, 0.17, 0.36, 14).scale(1, 1, 1.02), '#1c2226', 0, 0.8, -0.17);
  put(new THREE.CylinderGeometry(0.222, 0.222, 0.05, 14).scale(1, 1, 1.02), '#e8ece9', 0, 0.93, -0.17);
  put(new THREE.CylinderGeometry(0.223, 0.221, 0.03, 14).scale(1, 1, 1.02), '#d7392f', 0, 0.88, -0.17);
  put(new THREE.BoxGeometry(0.13, 0.95, 0.2), '#2a3237', 0, 0.2, -0.17);
  put(new THREE.BoxGeometry(0.3, 0.025, 0.36), '#2a3237', 0, -0.12, -0.19);
  put(new THREE.SphereGeometry(0.075, 10, 8).scale(1, 1, 2.3), '#2a3237', 0, -0.32, -0.15);
  put(new THREE.BoxGeometry(0.025, 0.2, 0.15), '#2a3237', 0, -0.45, -0.13);
  for (let k = 0; k < 3; k++) put(new THREE.BoxGeometry(0.075, 0.17, 0.014).rotateY(0.6).translate(0, 0.1, 0).rotateZ((k * Math.PI * 2) / 3), '#b9c1c5', 0, -0.32, -0.335);
  return mergeParts(parts);
}

function lancha() {
  const { group, box, rod, add, ball } = kit();
  const hull = mesher();
  const white = '#ebeee8', teal = '#176879', trim = '#204050';
  const stations = [
    [-2.84, 0.99, 0.53, -0.33], [-1.52, 1.17, 0.64, -0.43],
    [0.5, 1.16, 0.69, -0.48], [1.65, 0.95, 0.80, -0.34],
    [2.44, 0.55, 0.93, -0.16], [3.05, 0.03, 1.02, 0.18],
  ];
  const rim = ([z, w, top], side) => [side * w, top, z];
  const seam = ([z, w, top], side) => [side * w * 0.91, top - 0.18, z];
  const chine = ([z, w, , bottom], side) => [side * w * 0.70, bottom * 0.55, z];
  const keel = ([z, , , bottom]) => [0, bottom, z];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], b = stations[i];
    for (const side of [-1, 1]) {
      quad(hull, rim(a,side), rim(b,side), seam(b,side), seam(a,side), white);
      quad(hull, seam(a,side), seam(b,side), chine(b,side), chine(a,side), teal);
      quad(hull, chine(a,side), chine(b,side), keel(b), keel(a), trim);
    }
    if (i >= 3) quad(hull, rim(a,-1), rim(b,-1), rim(b,1), rim(a,1), white);
  }
  const stern = stations[0];
  quad(hull, rim(stern,-1), rim(stern,1), chine(stern,1), chine(stern,-1), teal);
  hull.tri(chine(stern,-1), chine(stern,1), keel(stern), trim);
  group.add(new THREE.Mesh(hull.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  box(1.72, 0.13, 3.34, '#ab9476', 0, 0.45, -1.02);
  for (const side of [-1, 1]) {
    rod([side * 0.97, 0.58, -2.54], [side * 1.10, 0.74, 0.6], 0.045, trim);
    rod([side * 1.01, 0.81, 1.45], [side * 0.15, 1.16, 2.92], 0.031, '#b7c8ce');
    rod([side * 0.9, 0.86, 1.72], [side * 0.9, 0.67, 1.72], 0.025, '#b7c8ce');
    const seat = box(0.52, 0.18, 0.47, white, side * 0.44, 0.74, -0.79);
    box(0.52, 0.48, 0.13, white, seat.position.x, 0.99, -1.02).rotation.x = 0.12;
    lens(box(0.14, 0.09, 0.18, side > 0 ? '#f1423e' : '#3ad27b', side * 0.86, 0.86, 1.71), false);
  }
  box(1.62, 0.29, 0.57, white, 0, 0.65, -2.34);
  box(1.18, 0.55, 0.7, white, 0, 0.84, 0.37);
  box(1.25, 0.47, 0.045, '#587b8c', 0, 1.33, 0.71).rotation.x = -0.31;
  box(0.30, 0.16, 0.27, trim, 0.38, 1.09, 0.04);
  // Tres fueraborda sobre el espejo de popa: giran con el timón, cada uno sobre su eje.
  const outboard = outboardGeometry();
  const metal = new THREE.MeshLambertMaterial({ vertexColors: true });
  const engines = [-0.66, 0, 0.66].map((at) => {
    const engine = new THREE.Mesh(outboard, metal);
    engine.name = 'Motor fueraborda';
    engine.position.set(at, 0, -2.9);
    group.add(engine);
    return engine;
  });
  rod([-0.76, 0.78, -2.36], [-0.76, 1.89, -2.36], 0.025, '#adbfc4');
  lens(box(0.10, 0.09, 0.10, '#fff3d4', -0.76, 1.92, -2.36), false);
  // Patrón sentado a estribor, con chaleco, gorra y ambas manos en el volante.
  const navy='#143149', skin='#c48b63', vest='#f27130', x=.44;
  const helm=add(new THREE.TorusGeometry(.164,.019,7,24),navy,x,1.14,-.17);
  rod([x,1.14,-.17],[.38,1.09,.04],.038,trim);
  for (const sign of [-1,1]) {
    const px=x+sign*.09;
    rod([px,.9,-.76],[px,.91,-.36],.085,navy);
    rod([px,.91,-.36],[px,.58,-.26],.064,navy);
    box(.14,.08,.23,white,px,.56,-.21);
  }
  const start=group.children.length;
  ball(.24,vest,x,1.19,-.7,.89,1.32,.68);
  box(.08,.47,.035,navy,x,1.19,-.853);
  box(.385,.046,.032,white,x,1.26,-.817);
  ball(.137,skin,x,1.59,-.64,1,1.13,1);
  ball(.148,navy,x,1.68,-.645,1,.62,1);
  box(.25,.027,.175,navy,x,1.677,-.512);
  const body=new THREE.Group();
  body.position.set(x,.9,-.76);
  group.add(body);
  for (const piece of group.children.slice(start,-1)) body.attach(piece);
  const arms=[-1,1].map(sign=>{
    const shoulder=new THREE.Vector3(), elbow=new THREE.Vector3();
    const hand=ball(.057,skin,0,0,0).position;
    const sleeve=link(add,.069,white), forearm=link(add,.049,skin);
    const spoke=link(add,.013,trim);
    return angle=>{
      shoulder.set(sign*.185,.45,.08).applyQuaternion(body.quaternion).add(body.position);
      hand.copy(helm.position);
      hand.x+=sign*.164*Math.cos(angle); hand.y+=sign*.164*Math.sin(angle);
      elbow.copy(shoulder).lerp(hand,.48); elbow.y-=.16; elbow.x+=sign*.065;
      sleeve(shoulder,elbow); forearm(elbow,hand); spoke(helm.position,hand);
    };
  });
  let phase=0, steer=0;
  group.animate=(dt,speed,turning=0)=>{
    phase+=dt*(2+Math.abs(speed)*.23);
    steer+=(turning-steer)*(1-Math.exp(-7*dt));
    body.rotation.set(.035+Math.sin(phase)*.029+Math.max(0,speed)*.004,
      .26*steer+.06*Math.sin(phase*.52),-.19*steer);
    for(const arm of arms) arm(steer*.78);
    for(const engine of engines) engine.rotation.y=-.34*THREE.MathUtils.clamp(steer,-1,1);
  };
  group.animate(0,0);
  group.name = 'Lancha';
  return group;
}

const MODELS = { coche, tuktuk, moto, tesla, bici, dron, lancha };

// Posición de los intermitentes en el morro y la zaga de cada carrocería.
const SIGNAL_MOUNTS = {
  coche: [0.83, 0.66, 2.12, 0.75, -2.17],
  tuktuk: [0.55, 0.91, 1.38, 0.75, -1.44],
  moto: [0.31, 1.10, 0.72, 1.03, -1.13],
  tesla: [0.90, 0.72, 2.29, 0.83, -2.42],
  bici: [0.25, 1.06, 0.33, 0.72, -0.77],
};

function indicatorMeshes(model, [width, frontY, frontZ, rearY, rearZ]) {
  const material = new THREE.MeshBasicMaterial({ color: '#ffc34b' });
  const geometry = new THREE.BoxGeometry(width * 0.22, 0.06, 0.028);
  return [-1, 1].map(side => [new THREE.Mesh(geometry, material), new THREE.Mesh(geometry, material)].map((mesh, i) => {
    mesh.position.set(side * width, i ? rearY : frontY, i ? rearZ : frontZ);
    mesh.visible = false;
    model.add(mesh);
    return mesh;
  }));
}

export function vehicleModel(id) {
  const model = MODELS[id]();
  model.rotation.order = 'YXZ';
  const lamps = model.children.filter((mesh) => mesh.userData.lens);
  const front = lamps.filter((mesh) => mesh.userData.lens === 'front');
  if (front.length) {
    const origin = new THREE.Vector3();
    for (const mesh of front) origin.add(mesh.position);
    origin.divideScalar(front.length);
    origin.z += 0.18;
    model.userData.headlights = origin;
  }
  model.userData.lamps = lamps;
  model.userData.wheels = model.children.filter(part => part.userData.radius);
  if (SIGNAL_MOUNTS[id]) model.userData.indicators = indicatorMeshes(model, SIGNAL_MOUNTS[id]);
  return model;
}

export function animateRide(model, pose) {
  for (const wheel of model.userData.wheels) {
    wheel.position.y = wheel.userData.radius - pose.heave
      + wheel.position.z * pose.squat - wheel.position.x * pose.sway;
  }
  const rider = model.userData.rider;
  if (rider) {
    rider.rotation.z = pose.lean * 0.21;
    rider.rotation.x = pose.squat * 0.8;
  }
}

// Ruedas de los vehículos propios: ruedan con la velocidad, las de delante giran con el volante y el freno de mano
// clava las de atrás. El tope por fotograma evita que a mucha velocidad parezca que van al revés.
export function rollWheels(model, speed, dt, steer = 0, locked = false) {
  if (model.userData.ownWheels) return;
  for (const wheel of model.userData.wheels) {
    const front = wheel.position.z > 0;
    if (front || !locked) wheel.rotation.x = (wheel.rotation.x + Math.max(-0.5, Math.min(0.5, (speed * dt) / wheel.userData.radius))) % (Math.PI * 2);
    // Sólo en los coches: en la moto y el tuk-tuk la horquilla es fija.
    if (front && model.userData.wheels.length > 3) wheel.rotation.y += (steer * 0.42 - wheel.rotation.y) * (1 - Math.exp(-12 * dt));
  }
}

export function lightVehicle(model, beam, night, brake = false, direction = 0, blink = false) {
  const source = model.userData.headlights;
  beam.intensity = source ? night * 180 : 0;
  for (const mesh of model.userData.lamps) {
    mesh.material.emissiveIntensity = mesh.userData.lens === 'front' ? night * 1.75 : brake ? 2.1 : night * 0.8;
  }
  const indicators = model.userData.indicators;
  if (indicators) {
    for (const lamp of indicators[0]) lamp.visible = blink && (direction === -1 || direction === 2);
    for (const lamp of indicators[1]) lamp.visible = blink && direction > 0;
  }
  if (source && night > 0) {
    model.localToWorld(beam.position.copy(source));
    beam.target.position.set(source.x, source.y - 0.98, source.z + 17);
    model.localToWorld(beam.target.position);
  }
}
