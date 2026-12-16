// Señales de orientación de la A-30 y de los accesos a Cartagena (CT-32, CT-33, CT-34): pórticos antes
// de cada salida y banderola de «Salida» en la nariz del ramal. Números de salida (junction:ref) y destinos de las salidas (destination, destination:ref) son
// los de OpenStreetMap; lo que sigue de frente sale del destino de la calzada en OSM cuando lo tiene y, si no,
// del sentido de la autovía (Cartagena hacia el sur; Murcia y Alicante hacia el norte). El estilo es el de las autovías españolas
// (fondo azul, letra blanca). Las cajas de carretera: azul las autovías, roja la N-332a y blanca la
// RM-F55. Distancias a la salida y tamaños de las placas, aproximados.
import * as THREE from '../vendor/three.module.js';
import { beam, box, frame, mesher } from './landmarks-kit.js';
import { ROAD_LIFT } from './markings.js';

// gore: punto de OSM donde la salida se separa de la calzada principal (o, sin salida, donde va la placa).
// through: lo que sigue de frente; exit: lo que sale. ahead: metros antes de la salida del pórtico.
export const MOTORWAY_SIGNS = [
  { gore: [2566, -1705], name: 'A-30 norte, salida 191', ahead: 280,
    through: { refs: ['A-30', 'CT-32'], places: ['Murcia', 'Alicante'] },
    exit: { number: '191', refs: ['RM-F55'], places: ['Polígono Industrial', 'Torreciega', 'Centros Comerciales'] } },
  { gore: [3275, -2327], name: 'A-30 norte, salida 190', ahead: 300,
    through: { refs: ['A-30'], places: ['Murcia', 'Aeropuerto'] },
    exit: { number: '190', refs: ['CT-32', 'CT-34'], places: ['Alicante', 'La Manga', 'La Unión', 'Escombreras'] } },
  { gore: [3111, -3243], name: 'A-30 sur, salida 189', ahead: 50,
    through: { refs: ['A-30'], places: ['Cartagena'] },
    exit: { number: '189', refs: ['CT-34', 'CT-32'], places: ['Escombreras', 'La Unión', 'La Manga', 'Alicante'] } },
  { gore: [2892, -1987], name: 'A-30 sur, salida 191', ahead: 300,
    through: { refs: ['A-30'], places: ['Cartagena'] },
    exit: { number: '191', refs: ['RM-F55'], places: ['Polígono Industrial', 'Torreciega', 'Centros Comerciales'] } },
  { gore: [2268, -1419], name: 'A-30 sur, salida 192', ahead: 280,
    exit: { number: '192', refs: ['CT-33'], places: ['Cartagena', 'Sta. Lucía', 'Puerto', 'UPCT Campus Muralla'] } },
  { gore: [2029, -1056], name: 'CT-33 sur, salida a Cartagena', ahead: 220,
    through: { refs: [], places: ['Santa Lucía', 'Puerto'] },
    exit: { refs: [], places: ['Cartagena', 'Centro ciudad', 'UPCT Campus la Muralla'] } },
  // Saliendo de la ciudad por el acceso de la dársena hacia la autovía.
  { gore: [2070, -780], name: 'CT-33 norte hacia la A-30', ahead: 25, confirm: true,
    through: { refs: ['A-30'], places: ['Murcia', 'Alicante'] } },
];

const BLUE = '#1d4f9c';
const CLEAR = 5.6; // m libres bajo las placas del pórtico
const MAIN = /^(motorway|trunk)$/;

// La calzada principal que llega a la divergencia y el punto a d metros antes, con el rumbo de la marcha.
function upstream(world, gore, d) {
  const roads = world.data.roads.filter((r) => MAIN.test(r.k) && r.o);
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 2;
  let road = roads.find((r) => r.p.some((q, i) => i > 0 && near(q, gore)));
  if (!road) return null;
  let i = road.p.findIndex((q, k) => k > 0 && near(q, gore));
  let left = d;
  let at = road.p[i];
  for (let guard = 0; guard < 50; guard++) {
    const prev = road.p[i - 1];
    const len = Math.hypot(at[0] - prev[0], at[1] - prev[1]);
    const u = [(at[0] - prev[0]) / (len || 1), (at[1] - prev[1]) / (len || 1)];
    if (left <= len) return { p: [at[0] - u[0] * left, at[1] - u[1] * left], u, road };
    left -= len;
    at = prev;
    i -= 1;
    if (i === 0) {
      const before = roads.find((r) => r !== road && r.n === road.n && near(r.p.at(-1), road.p[0]));
      if (!before) return { p: at, u, road };
      road = before;
      i = road.p.length - 1;
      at = road.p[i];
    }
  }
  return null;
}

// Dibujo de una placa: líneas de destinos, cajas de carretera y número de salida.
function drawPanel(g, W, H, { refs = [], places = [], number, arrow, flag }) {
  g.fillStyle = BLUE;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 10;
  g.strokeRect(14, 14, W - 28, H - 28);
  if (flag) {
    // Banderola de la nariz: «SALIDA» y el número, grandes y centrados.
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${Math.round(H * (flag.number ? 0.3 : 0.45))}px system-ui, sans-serif`;
    g.fillText('SALIDA', W / 2, flag.number ? H * 0.33 : H / 2);
    if (flag.number) {
      g.font = `700 ${Math.round(H * 0.36)}px system-ui, sans-serif`;
      g.fillText(flag.number, W / 2, H * 0.7);
    }
    return;
  }
  const row = (H - 60) / Math.max(3, places.length + (refs.length ? 1 : 0));
  let y = 40;
  if (refs.length) {
    let x = 50;
    g.font = `700 ${Math.round(row * 0.62)}px system-ui, sans-serif`;
    for (const ref of refs) {
      const w = g.measureText(ref).width + 40;
      g.fillStyle = /^N-/.test(ref) ? '#c4161c' : /^RM-/.test(ref) ? '#ffffff' : BLUE;
      g.fillRect(x, y + 6, w, row - 12);
      g.strokeStyle = /^RM-/.test(ref) ? '#111111' : '#ffffff';
      g.lineWidth = 5;
      g.strokeRect(x, y + 6, w, row - 12);
      g.fillStyle = /^RM-/.test(ref) ? '#111111' : '#ffffff';
      g.textBaseline = 'middle';
      g.fillText(ref, x + 20, y + row / 2 + 2);
      x += w + 24;
    }
    y += row;
  }
  g.fillStyle = '#ffffff';
  g.textBaseline = 'middle';
  g.font = `600 ${Math.round(row * 0.66)}px system-ui, sans-serif`;
  for (const place of places) {
    g.fillText(place, 50, y + row / 2, W - (arrow ? 260 : 100));
    y += row;
  }
  if (number) {
    g.font = `700 ${Math.round(H * 0.16)}px system-ui, sans-serif`;
    const w = g.measureText(number).width + 50;
    g.fillStyle = '#ffffff';
    g.fillRect(W - w - 40, 34, w, H * 0.2);
    g.fillStyle = BLUE;
    g.fillText(number, W - w - 15, 34 + H * 0.1);
  }
  if (arrow) {
    g.save();
    g.translate(W - 130, H - 120);
    g.rotate(arrow === 'diagonal' ? Math.PI / 4 : 0);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(0, -80); g.lineTo(50, -20); g.lineTo(16, -20); g.lineTo(16, 70); g.lineTo(-16, 70); g.lineTo(-16, -20); g.lineTo(-50, -20);
    g.closePath();
    g.fill();
    g.restore();
  }
}

function panelMesh(width, height, content) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = Math.round((1024 * height) / width);
  drawPanel(canvas.getContext('2d'), canvas.width, canvas.height, content);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshLambertMaterial({ map: texture }));
}

const panelHeight = (content) => 0.62 * Math.max(3, (content.places?.length ?? 0) + (content.refs?.length ? 1 : 0)) + 0.5;

export function buildMotorwaySigns(world) {
  const group = new THREE.Group();
  group.name = 'Señales de la autovía';
  const m = mesher(1);
  const browser = typeof document !== 'undefined';
  const faces = [];
  const place = (f, s, y, t, width, height, content) => {
    // Placa con dorso gris; la cara mira a quien llega (hacia atrás de la marcha).
    box(m, f, s - width / 2, s + width / 2, y, y + height, t - 0.2, t - 0.03, '#8d9093');
    if (browser) {
      const mesh = panelMesh(width, height, content);
      const p = f.at(s, y + height / 2, t);
      mesh.position.set(...p);
      mesh.rotation.y = Math.atan2(f.out[0], f.out[1]);
      faces.push(mesh);
    }
  };
  for (const sign of MOTORWAY_SIGNS) {
    const spot = upstream(world, sign.gore, sign.ahead);
    if (!spot) continue;
    const { p, u, road } = spot;
    const right = [-u[1], u[0]];
    // Sistema del pórtico: s a lo ancho (hacia la derecha), t hacia atrás de la marcha (hacia quien llega).
    const f = frame(p, right, [-u[0], -u[1]]);
    const half = road.w / 2;
    const level = world.groundAt(p[0], p[1], null) + ROAD_LIFT;
    const panels = [];
    if (sign.through) panels.push({ ...sign.through, arrow: sign.confirm ? null : 'down' });
    if (sign.exit) panels.push({ ...sign.exit, arrow: 'diagonal' });
    const widths = panels.map((c) => Math.min(7.5, 3.8 + Math.max(...c.places.map((t) => t.length)) * 0.2));
    const heights = panels.map(panelHeight);
    const beamY = level + CLEAR + Math.max(...heights) + 0.3;
    // Postes de celosía a los dos lados, fuera de toda calzada (la otra calzada o un ramal pueden ir pegados),
    // y viga doble encima.
    const clear = (side) => [-0.9, 0, 0.9].every((dt) => [-0.9, 0, 0.9].every((ds) => { const q = f.at(side + ds, 0, dt); return !world.onRoad(q[0], q[2]); }));
    const post = (sign) => { let side = sign * (half + 1.8); while (!clear(side) && Math.abs(side) < half + 30) side += sign * 0.5; return side; };
    const sides = [post(-1), post(1)];
    if (!sides.every(clear)) continue; // sin sitio libre para un poste: mejor sin pórtico que un poste en un carril
    for (const side of sides) {
      const base = f.at(side, 0, 0);
      const g = world.heightAt(base[0], base[2]);
      for (const dt of [-0.4, 0.4]) beam(m, [base[0] + f.out[0] * dt, g - 0.5, base[2] + f.out[1] * dt], [base[0] + f.out[0] * dt, beamY + 0.4, base[2] + f.out[1] * dt], 0.12, '#9a9da0');
      world.addObstacle(base[0], base[2], 0.8);
    }
    for (const dy of [0, 0.7]) beam(m, f.at(sides[0] - 0.3, beamY + dy, -0.3), f.at(sides[1] + 0.3, beamY + dy, -0.3), 0.1, '#9a9da0');
    // Placas: lo de frente sobre los carriles de la izquierda y la salida sobre el de la derecha.
    let s = panels.length === 1 && sign.exit ? half - widths[0] / 2 : -half + widths[0] / 2 + 0.2;
    panels.forEach((content, k) => {
      if (k) s = Math.max(s + widths[k - 1] / 2 + widths[k] / 2 + 0.3, half - widths[k] / 2 + 1);
      place(f, s, beamY + 0.7 - heights[k] + 0.2 - 0.2, -0.05, widths[k], heights[k], content);
    });
  }
  const flags = { tried: 0, placed: 0 };
  // Banderola de «Salida NNN» en la nariz donde se separa el ramal, entre la calzada y el ramal y fuera de ambos.
  for (const sign of MOTORWAY_SIGNS) {
    if (!sign.exit || sign.confirm) continue;
    const near = (q, r) => Math.hypot(q[0] - r[0], q[1] - r[1]) < 2;
    // De las calzadas que salen de la divergencia, el ramal es la que tuerce a la derecha; la otra sigue de frente.
    const incoming = world.data.roads.find((r) => MAIN.test(r.k) && near(r.p.at(-1), sign.gore));
    const leaving = world.data.roads.filter((r) => r !== incoming && near(r.p[0], sign.gore) && r.p.length > 1);
    if (!incoming || leaving.length < 2) continue;
    const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const uin = dir(incoming.p.at(-2), incoming.p.at(-1));
    const rightness = (r) => { const d = dir(r.p[0], r.p[Math.min(2, r.p.length - 1)]); return d[0] * -uin[1] + d[1] * uin[0]; };
    leaving.sort((a, b) => rightness(b) - rightness(a));
    const [link, through] = leaving;
    flags.tried++;
    // El ramal puede venir troceado (en la 191 sur el primer trozo mide 2 m): se sigue por los que empalman.
    const path = [...link.p];
    const used = new Set([link]);
    while (path.length < 400) {
      const end = path.at(-1);
      const next = world.data.roads.find((r) => !used.has(r) && r.k === link.k && near(r.p[0], end));
      if (!next) break;
      used.add(next);
      path.push(...next.p.slice(1));
    }
    const along = (d) => {
      let left = d;
      for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1], path[i]];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (left <= len) return [a[0] + ((b[0] - a[0]) * left) / len, a[1] + ((b[1] - a[1]) * left) / len];
        left -= len;
      }
      return null;
    };
    const mainAt = (q) => {
      let best = null;
      for (const r of world.data.roads) {
        if (used.has(r) || r.k !== through.k || r.n !== through.n) continue;
        for (let i = 1; i < r.p.length; i++) {
          const [a, b] = [r.p[i - 1], r.p[i]];
          const dx = b[0] - a[0], dz = b[1] - a[1];
          const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
          const c = [a[0] + dx * t, a[1] + dz * t];
          const d = Math.hypot(c[0] - q[0], c[1] - q[1]);
          if (!best || d < best.d) best = { d, c };
        }
      }
      return best;
    };
    // La nariz: el primer punto del ramal donde, a medio camino de la calzada, ya cabe un poste sin pisar nada.
    let spot = null;
    for (let d = 10; d <= 220 && !spot; d += 2) {
      const q = along(d);
      const main = q && mainAt(q);
      if (!main || main.d > 45) continue;
      const c = [(q[0] + main.c[0]) / 2, (q[1] + main.c[1]) / 2];
      // La placa (2,6 m) va de través: hace falta sitio libre a lo ancho, entre las dos calzadas.
      const across = [(q[0] - main.c[0]) / main.d, (q[1] - main.c[1]) / main.d];
      const free = [-1.8, -0.9, 0, 0.9, 1.8].every((k) => [-0.6, 0.6].every((j) => !world.onRoad(c[0] + across[0] * k - across[1] * j, c[1] + across[1] * k + across[0] * j)));
      if (free) spot = { c, q, d };
    }
    if (!spot) continue;
    const ahead = along(spot.d + 2) ?? spot.q;
    const u = [ahead[0] - spot.q[0], ahead[1] - spot.q[1]];
    const ul = Math.hypot(...u) || 1;
    const f = frame(spot.c, [-u[1] / ul, u[0] / ul], [-u[0] / ul, -u[1] / ul]);
    const gy = world.heightAt(...spot.c);
    beam(m, [spot.c[0], gy - 0.4, spot.c[1]], [spot.c[0], gy + 3.7, spot.c[1]], 0.08, '#9a9da0');
    world.addObstacle(spot.c[0], spot.c[1], 0.4);
    place(f, 0, gy + 2.2, 0.25, 2.2, 1.5, { places: [], flag: { number: sign.exit.number } });
    flags.placed++;
  }
  group.userData.flags = flags;
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), { name: 'pórticos' }));
  for (const face of faces) group.add(face);
  return group;
}
