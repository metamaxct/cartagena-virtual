// Campos de fútbol de OpenStreetMap en todo el mapa (data/parques-campos.json, scripts/parques-campos.mjs).
//  - prepareCampos(map, data): allana el relieve bajo cada campo (rejilla fina y lejana) a la altura mediana de su
//    huella, con un talud suave alrededor; va antes de createWorld.
//  - buildCampos(world, data): césped a franjas (o tierra), líneas con las medidas del reglamento escaladas al tamaño
//    del campo (fútbol 11, fútbol 7 o pista de fútbol sala), porterías con red, valla y, en los grandes, torres de luz.
// Las medidas de las áreas son las del reglamento; el color del suelo sale de la etiqueta surface de OSM cuando la
// hay (césped artificial, hierba, tierra, hormigón). Los detalles (valla, focos) son genéricos.
import * as THREE from '../vendor/three.module.js';
import { pointInRing } from './world.js';
import { orient } from './sports.js';

export const CAMPOS = { margin: 3, blend: 14, line: 0.12, big: 80, seven: 50 };

const centre = (ring) => [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
const boxOf = (ring) => {
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
};
// Distancia de (x, z) al anillo (0 dentro).
function distanceOut(x, z, ring) {
  if (pointInRing(x, z, ring)) return 0;
  let best = Infinity;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  });
  return best;
}

// ---------- relieve ----------
function flatten(grid, ring, level, { margin, blend }) {
  if (!grid?.h) return 0;
  const [x0, x1, z0, z1] = boxOf(ring);
  const reach = margin + blend;
  const ia = Math.max(0, Math.floor((x0 - reach - grid.x0) / grid.step)), ib = Math.min(grid.nx - 1, Math.ceil((x1 + reach - grid.x0) / grid.step));
  const ja = Math.max(0, Math.floor((z0 - reach - grid.z0) / grid.step)), jb = Math.min(grid.nz - 1, Math.ceil((z1 + reach - grid.z0) / grid.step));
  let changed = 0;
  for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) {
    const k = j * grid.nx + i;
    const v = grid.h[k];
    if (v === 0 || v <= -40) continue; // sin dato o mar
    const d = distanceOut(grid.x0 + i * grid.step, grid.z0 + j * grid.step, ring);
    if (d > reach) continue;
    const w = d <= margin ? 1 : 1 - (d - margin) / blend;
    const s = w * w * (3 - 2 * w);
    const next = Math.round(v + (level * 10 - v) * s);
    if (next !== v) { grid.h[k] = next; changed++; }
  }
  return changed;
}

function levelOf(map, ring) {
  const values = [];
  for (const grid of [map.terrain, map.far]) {
    if (!grid?.h) continue;
    const [x0, x1, z0, z1] = boxOf(ring);
    for (let z = z0; z <= z1; z += grid.step) for (let x = x0; x <= x1; x += grid.step) {
      if (!pointInRing(x, z, ring)) continue;
      const i = Math.round((x - grid.x0) / grid.step), j = Math.round((z - grid.z0) / grid.step);
      if (i < 0 || j < 0 || i >= grid.nx || j >= grid.nz) continue;
      const v = grid.h[j * grid.nx + i];
      if (v > 0) values.push(v / 10);
    }
    if (values.length >= 3) break; // la fina manda donde la hay
  }
  if (!values.length) return null;
  values.sort((a, b) => a - b);
  return values[values.length >> 1];
}

export function prepareCampos(map, data) {
  let changed = 0;
  // Las pistas de atletismo, igual: llanas a su cota mediana.
  for (const pista of data?.pistas ?? []) {
    const level = levelOf(map, pista.p);
    if (level === null) continue;
    pista.level = level;
    changed += flatten(map.terrain, pista.p, level, CAMPOS) + flatten(map.far, pista.p, level, CAMPOS);
  }
  for (const campo of data?.campos ?? []) {
    const level = levelOf(map, campo.p);
    if (level === null) continue;
    campo.level = level;
    changed += flatten(map.terrain, campo.p, level, CAMPOS) + flatten(map.far, campo.p, level, CAMPOS);
  }
  return changed;
}

// ---------- geometría ----------
const soup = () => ({ pos: [], col: [] });
const tri = (s, a, b, c, k) => { for (const p of [a, b, c]) { s.pos.push(p[0], p[1], p[2]); s.col.push(k.r, k.g, k.b); } };
const quad = (s, a, b, c, d, k) => { tri(s, a, b, c, k); tri(s, a, c, d, k); };
function meshOf(s, material) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(s.col, 3));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return new THREE.Mesh(g, material);
}
const COLORS = {
  turf: ['#3f8f3a', '#4b9c43'], grass: ['#5d8f3e', '#679a46'], dirt: ['#b99c6b', '#b99c6b'], court: ['#3f7d63', '#3f7d63'],
  line: '#f3f3ec', post: '#fbfbf7', net: '#d9ded9', fence: '#2f5a3c', mast: '#8d9396', lamp: '#f2efd8', edge: '#8a8f93',
};
const C = Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => new THREE.Color(x)) : new THREE.Color(v)]));
const surfaceOf = ({ surface }) => surface === 'grass' ? 'grass' : ['dirt', 'compacted', 'sand', 'gravel', 'earth', 'ground'].includes(surface) ? 'dirt'
  : ['concrete', 'asphalt', 'paved', 'acrylic', 'tartan'].includes(surface) ? 'court' : 'turf';

// Un campo en su marco local: (s a lo largo, t de través) -> mundo.
function frameOf(o, top) {
  const at = (s, t, y = 0) => [o.c[0] + o.u[0] * s + o.v[0] * t, top + y, o.c[1] + o.u[1] * s + o.v[1] * t];
  // Rectángulo [s0,s1]×[t0,t1] a la altura y.
  const rect = (out, s0, s1, t0, t1, y, k) => quad(out, at(s0, t0, y), at(s0, t1, y), at(s1, t1, y), at(s1, t0, y), k);
  // Caja [s0,s1]×[t0,t1]×[y0,y1].
  const box = (out, s0, s1, t0, t1, y0, y1, k) => {
    const p = (s, t, y) => at(s, t, y);
    quad(out, p(s0, t0, y1), p(s0, t1, y1), p(s1, t1, y1), p(s1, t0, y1), k);
    quad(out, p(s0, t0, y0), p(s1, t0, y0), p(s1, t0, y1), p(s0, t0, y1), k);
    quad(out, p(s1, t1, y0), p(s0, t1, y0), p(s0, t1, y1), p(s1, t1, y1), k);
    quad(out, p(s0, t1, y0), p(s0, t0, y0), p(s0, t0, y1), p(s0, t1, y1), k);
    quad(out, p(s1, t0, y0), p(s1, t1, y0), p(s1, t1, y1), p(s1, t0, y1), k);
  };
  return { at, rect, box };
}

function lines(out, f, L, W, kind) {
  const w = CAMPOS.line / 2, y = 0.03, k = C.line;
  const seg = (s0, t0, s1, t1) => {
    const len = Math.hypot(s1 - s0, t1 - t0) || 1;
    const ns = -(t1 - t0) / len * w, nt = (s1 - s0) / len * w;
    quad(out, f.at(s0 + ns, t0 + nt, y), f.at(s1 + ns, t1 + nt, y), f.at(s1 - ns, t1 - nt, y), f.at(s0 - ns, t0 - nt, y), k);
  };
  const arc = (cs, ct, r, a0, a1, n = 28) => {
    for (let i = 0; i < n; i++) {
      const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n;
      seg(cs + Math.cos(p) * r, ct + Math.sin(p) * r, cs + Math.cos(q) * r, ct + Math.sin(q) * r);
    }
  };
  const spot = (s, t) => f.rect(out, s - 0.15, s + 0.15, t - 0.15, t + 0.15, y, k);
  // Contorno y medio campo.
  seg(-L, -W, L, -W); seg(-L, W, L, W); seg(-L, -W, -L, W); seg(L, -W, L, W); seg(0, -W, 0, W);
  spot(0, 0);
  if (kind === 'sala') {
    // Fútbol sala: área de 6 m en cuarto de círculo y punto de penalti a 6 m.
    const r = Math.min(6, W * 0.6);
    arc(0, 0, Math.min(3, W * 0.3), 0, Math.PI * 2);
    for (const side of [-1, 1]) {
      const g = side * L;
      arc(g, -1.58, r, side > 0 ? Math.PI : -Math.PI / 2, side > 0 ? Math.PI * 1.5 : 0, 10);
      arc(g, 1.58, r, side > 0 ? Math.PI / 2 : 0, side > 0 ? Math.PI : Math.PI / 2, 10);
      seg(g - side * r, -1.58, g - side * r, 1.58);
      spot(g - side * Math.min(6, L * 0.3), 0);
    }
    return;
  }
  // Fútbol 11 (y 7, escalado al largo): área grande 16,5 × 40,32, pequeña 5,5 × 18,32, círculo 9,15, penalti a 11.
  const s = Math.min(1, (L * 2) / 105);
  const sw = Math.min(1, (W * 2) / 68);
  const big = [16.5 * s, Math.min(20.16 * sw, W - 1)], small = [5.5 * s, Math.min(9.16 * sw, W - 2)], r = 9.15 * Math.min(s, sw), pen = 11 * s;
  arc(0, 0, r, 0, Math.PI * 2, 40);
  for (const side of [-1, 1]) {
    const g = side * L;
    for (const [d, h] of [big, small]) { seg(g, -h, g - side * d, -h); seg(g, h, g - side * d, h); seg(g - side * d, -h, g - side * d, h); }
    spot(g - side * pen, 0);
    // Semicírculo del área: la parte del círculo de 9,15 alrededor del punto de penalti que queda fuera del área.
    const a = Math.acos(Math.min(1, (big[0] - pen) / r));
    if (side > 0) arc(g - pen, 0, r, Math.PI - a, Math.PI + a, 12);
    else arc(g + pen, 0, r, -a, a, 12);
    // Córners.
    for (const t of [-W, W]) arc(g, t, 1 * s, side > 0 ? (t > 0 ? Math.PI : Math.PI / 2) : (t > 0 ? -Math.PI / 2 : 0), side > 0 ? (t > 0 ? Math.PI * 1.5 : Math.PI) : (t > 0 ? 0 : Math.PI / 2), 6);
  }
}

function goal(out, f, L, side, width, height) {
  const g = side * L, d = side * 1.6, p = 0.06;
  // Postes y larguero.
  for (const t of [-width / 2, width / 2]) f.box(out, g - p, g + p, t - p, t + p, 0, height, C.post);
  f.box(out, g - p, g + p, -width / 2 - p, width / 2 + p, height - p * 2, height, C.post);
  // Red: fondo, techo y laterales (cajas finas grises).
  const [s0, s1] = side > 0 ? [g + d - 0.02, g + d] : [g + d, g + d + 0.02];
  f.box(out, s0, s1, -width / 2, width / 2, 0, height * 0.75, C.net);
  const [r0, r1] = side > 0 ? [g, g + d] : [g + d, g];
  f.box(out, r0, r1, -width / 2, width / 2, height - 0.02, height, C.net);
  for (const t of [-width / 2, width / 2]) f.box(out, r0, r1, t - 0.01, t + 0.01, 0, height, C.net);
}

export function buildCampos(world, data) {
  const group = new THREE.Group();
  group.name = 'campos de fútbol';
  const campos = data?.campos ?? [];
  const pistas = data?.pistas ?? [];
  if (!campos.length && !pistas.length) return group;
  const solid = soup(), fence = soup();
  for (const pista of pistas) pistaInto(solid, world, pista);
  for (const campo of campos) {
    const o = orient(campo.p);
    if (o.a < 8 || o.b < 5) continue;
    const ground = campo.level ?? world.heightAt(...centre(campo.p));
    const top = ground + 0.08;
    const f = frameOf(o, top);
    const kind = o.a * 2 < CAMPOS.seven ? 'sala' : o.a * 2 < CAMPOS.big ? 'siete' : 'once';
    const surface = kind === 'sala' && !campo.surface ? 'court' : surfaceOf(campo);
    // Suelo: franjas de segado a lo largo del campo y un zócalo hasta el terreno.
    const [k0, k1] = C[surface];
    const bands = surface === 'turf' || surface === 'grass' ? Math.max(6, Math.round(o.a / 5) * 2) : 1;
    for (let i = 0; i < bands; i++) f.rect(solid, -o.a + (2 * o.a * i) / bands, -o.a + (2 * o.a * (i + 1)) / bands, -o.b, o.b, 0, i % 2 ? k1 : k0);
    for (const [s0, t0, s1, t1] of [[-o.a, -o.b, o.a, -o.b], [o.a, -o.b, o.a, o.b], [o.a, o.b, -o.a, o.b], [-o.a, o.b, -o.a, -o.b]])
      quad(solid, f.at(s0, t0, -1.2), f.at(s1, t1, -1.2), f.at(s1, t1, 0), f.at(s0, t0, 0), C.edge);
    // Líneas a 1,5 m del borde (bandas) y porterías.
    const m = Math.min(2, o.b * 0.08);
    const L = o.a - m, W = o.b - m;
    lines(solid, f, L, W, kind);
    const [gw, gh] = kind === 'sala' ? [3, 2] : kind === 'siete' ? [6, 2] : [7.32, 2.44];
    for (const side of [-1, 1]) goal(solid, f, L, side, gw, gh);
    // Valla: postes cada 3 m, barandilla arriba y malla translúcida; 6 m tras las porterías, 3 m en las bandas.
    const edges = [[-o.a, -o.b, o.a, -o.b, 3], [o.a, -o.b, o.a, o.b, 6], [o.a, o.b, -o.a, o.b, 3], [-o.a, o.b, -o.a, -o.b, 6]];
    for (const [s0, t0, s1, t1, h] of edges) {
      const len = Math.hypot(s1 - s0, t1 - t0), n = Math.max(1, Math.round(len / 3));
      for (let i = 0; i <= n; i++) {
        const s = s0 + ((s1 - s0) * i) / n, t = t0 + ((t1 - t0) * i) / n;
        f.box(solid, s - 0.04, s + 0.04, t - 0.04, t + 0.04, 0, h, C.fence);
      }
      quad(fence, f.at(s0, t0, 0), f.at(s1, t1, 0), f.at(s1, t1, h), f.at(s0, t0, h), C.fence);
    }
    // Torres de luz en las esquinas de los campos grandes.
    if (kind !== 'sala') {
      const mast = kind === 'once' ? 18 : 12;
      for (const ss of [-1, 1]) for (const tt of [-1, 1]) {
        const s = ss * o.a * 0.55, t = tt * (o.b + 1.5);
        f.box(solid, s - 0.25, s + 0.25, t - 0.25, t + 0.25, 0, mast, C.mast);
        f.box(solid, s - 1.4, s + 1.4, t - 0.3, t + 0.3, mast, mast + 1.1, C.lamp);
      }
    }
  }
  group.add(meshOf(solid, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  const mesh = meshOf(fence, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.28, depthWrite: false }));
  mesh.renderOrder = 2;
  group.add(mesh);
  group.userData.campos = campos.length;
  group.userData.pistas = pistas.length;
  return group;
}

// ---------- pistas de atletismo ----------
// Tartán rojo entre el anillo exterior y el interior de OSM, césped dentro y las calles de 1,22 m pintadas en blanco
// desde el borde interior (las que quepan, hasta ocho). Sin anillo interior (pistas de forma libre), solo el tartán
// con su borde. Las medidas de las calles son las del reglamento; la forma, la de OSM.
const TARTAN = new THREE.Color('#b4553f'), FIELD = new THREE.Color('#4f9440');
const LANE = 1.22;
const signedArea = (r) => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
function fill(out, ring, holes, y, k) {
  const shape = (r) => r.map(([x, z]) => new THREE.Vector2(x, z));
  const all = [...ring, ...holes.flat()];
  for (const [i, j, l] of THREE.ShapeUtils.triangulateShape(shape(ring), holes.map(shape))) {
    tri(out, [all[i][0], y, all[i][1]], [all[j][0], y, all[j][1]], [all[l][0], y, all[l][1]], k);
  }
}
// Anillo desplazado d m hacia fuera (normal media en cada vértice).
function offsetRing(ring, d) {
  const sign = signedArea(ring) > 0 ? 1 : -1;
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length];
    const n1 = [p[1] - a[1], -(p[0] - a[0])], n2 = [b[1] - p[1], -(b[0] - p[0])];
    const l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1;
    const n = [n1[0] / l1 + n2[0] / l2, n1[1] / l1 + n2[1] / l2];
    const ln = Math.hypot(...n) || 1;
    return [p[0] + (sign * n[0] * d) / ln, p[1] + (sign * n[1] * d) / ln];
  });
}
function ringLine(out, ring, y, half, k) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / len) * half, nz = ((b[0] - a[0]) / len) * half;
    quad(out, [a[0] + nx, y, a[1] + nz], [b[0] + nx, y, b[1] + nz], [b[0] - nx, y, b[1] - nz], [a[0] - nx, y, a[1] - nz], k);
  });
}
function pistaInto(out, world, pista) {
  const ground = pista.level ?? world.heightAt(...centre(pista.p));
  const top = ground + 0.08;
  const inner = pista.inner?.[0];
  const outer = pista.p;
  fill(out, outer, inner ? [inner] : [], top, TARTAN);
  ringLine(out, outer, top + 0.02, CAMPOS.line / 2, C.line);
  outer.forEach((a, i) => {
    const b = outer[(i + 1) % outer.length];
    quad(out, [a[0], top - 1.2, a[1]], [b[0], top - 1.2, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], C.edge);
  });
  if (!inner) return;
  fill(out, inner, [], top + 0.01, FIELD);
  // Anchura de la pista: distancia media del borde interior al exterior.
  const width = inner.reduce((sum, [x, z]) => sum + Math.min(...outer.map(([a, b]) => Math.hypot(a - x, b - z))), 0) / inner.length;
  const lanes = Math.min(8, Math.floor(width / LANE));
  for (let k = 0; k <= lanes; k++) ringLine(out, offsetRing(inner, k * LANE), top + 0.03, 0.025, C.line);
}

export { distanceOut };
