// Mobiliario fuera del centro (data/mobiliario.json, de OSM; ver scripts/mobiliario.mjs):
//  - paradas de autobús: marquesina de vidrio con banco donde OSM dice shelter=yes, poste con placa en las demás;
//  - puntos de reciclaje: contenedor amarillo, azul e iglú verde en fila;
//  - en las carreteras sin casas (las rutas a las baterías, la costa): hitos de arista cada 50 m y bionda donde
//    el terreno cae a un lado.
// Todo a la orilla de la calzada más cercana, nunca encima. Medidas de catálogo, aproximadas.
import * as THREE from '../vendor/three.module.js';
import { box, frame, lathe, mesher } from './landmarks-kit.js';
import { byTile } from './tiles.js';
import { isDrivable, segmentDistance, SEA_LIMIT } from './world.js';
import { urbanIndex } from './urbano.js';
import { prioritaria } from './zonas.js';

const VEHICLE = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service)(_link)?$/;
const RURAL = /^(primary|secondary|tertiary|unclassified)(_link)?$/;

// Calzadas de coches por cuadros de 25 m, para buscar la más cercana a un punto.
function carriageways(world) {
  const size = 25;
  const grid = byTile(() => [], size);
  for (const road of world.data.roads) {
    if (!isDrivable(road) || road.span || road.t || !VEHICLE.test(road.k ?? '')) continue;
    for (let i = 1; i < road.p.length; i++) {
      const a = road.p[i - 1], b = road.p[i];
      for (let x = Math.floor(Math.min(a[0], b[0]) / size) - 1; x <= Math.floor(Math.max(a[0], b[0]) / size) + 1; x++) {
        for (let z = Math.floor(Math.min(a[1], b[1]) / size) - 1; z <= Math.floor(Math.max(a[1], b[1]) / size) + 1; z++) {
          const cell = grid.at(x * size, z * size);
          if (!cell.includes(road)) cell.push(road);
        }
      }
    }
  }
  return (x, z, reach = 25) => {
    let best = null;
    for (const road of grid.at(x, z)) {
      for (let i = 1; i < road.p.length; i++) {
        const hit = segmentDistance(x, z, road.p[i - 1], road.p[i]);
        if (hit.d < reach && (!best || hit.d < best.d)) best = { ...hit, road, a: road.p[i - 1], b: road.p[i] };
      }
    }
    return best;
  };
}

// Marco en la orilla: s a lo largo de la calle, t hacia fuera de la calzada (del lado del punto).
function kerbFrame(world, hit, x, z, off) {
  const len = Math.hypot(hit.b[0] - hit.a[0], hit.b[1] - hit.a[1]) || 1;
  const u = [(hit.b[0] - hit.a[0]) / len, (hit.b[1] - hit.a[1]) / len];
  let n = [-u[1], u[0]];
  const cross = (x - hit.x) * n[0] + (z - hit.z) * n[1];
  if (cross < 0 || (Math.abs(cross) < 0.5 && world.buildingAt(hit.x - n[0] * 8, hit.z - n[1] * 8))) n = [-n[0], -n[1]];
  const half = (hit.road.w ?? 6) / 2;
  const origin = [hit.x + n[0] * (half + off), hit.z + n[1] * (half + off)];
  return { f: frame(origin, u, n), origin };
}

const fits = (world, x, z) => world.heightAt(x, z) > SEA_LIMIT + 0.2 && !world.buildingAt(x, z) && !world.onRoad(x, z);

function shelter(m, f, y) {
  const FRAME = '#59636a', GLASS = '#9fb8c4';
  for (const s of [-2, 2]) for (const t of [-0.55, 0.75]) box(m, f, s - 0.05, s + 0.05, y, y + 2.45, t - 0.05, t + 0.05, FRAME);
  box(m, f, -2.15, 2.15, y + 2.45, y + 2.6, -0.8, 0.95, '#e8e8e4');
  // Trasera y costados de vidrio, con un panel de anuncio claro en un costado.
  box(m, f, -2, 2, y + 0.15, y + 2.3, 0.72, 0.76, GLASS);
  box(m, f, -2.02, -1.98, y + 0.15, y + 2.3, -0.5, 0.72, '#e9e6d8');
  box(m, f, 1.98, 2.02, y + 0.15, y + 2.3, -0.1, 0.72, GLASS);
  // Banco corrido.
  box(m, f, -1.5, 1.2, y + 0.45, y + 0.52, 0.3, 0.66, '#7d868c');
  for (const s of [-1.3, 1]) box(m, f, s - 0.04, s + 0.04, y, y + 0.45, 0.45, 0.55, FRAME);
  // Placa de la parada en el poste delantero.
  box(m, f, 2.1, 2.16, y + 1.9, y + 2.4, -0.7, -0.15, '#1f5fa8');
}

function stopPole(m, f, y) {
  box(m, f, -0.04, 0.04, y, y + 2.7, -0.04, 0.04, '#59636a');
  box(m, f, -0.03, 0.03, y + 2.05, y + 2.6, -0.32, 0.32, '#1f5fa8');
  box(m, f, -0.035, 0.035, y + 2.42, y + 2.58, -0.3, 0.3, '#f2f2ee');
}

function recyclingRow(m, f, y) {
  // Carga lateral: amarillo de envases, azul de papel y el iglú verde del vidrio.
  for (const [s, col] of [[-2.3, '#e3c02a'], [-0.6, '#2d66b0']]) {
    box(m, f, s - 0.8, s + 0.8, y, y + 1.55, -0.85, 0.85, col);
    box(m, f, s - 0.82, s + 0.82, y + 1.55, y + 1.68, -0.87, 0.87, col);
    box(m, f, s - 0.5, s + 0.5, y + 1.2, y + 1.36, -0.88, -0.86, '#2a2c2d');
  }
  const [x, , z] = f.at(1.5, 0, 0);
  lathe(m, x, z, [[0.8, y], [0.82, y + 0.9], [0.62, y + 1.45], [0.25, y + 1.62], [0, y + 1.64]], 10, '#3f8a46');
}

// Hito de arista: poste blanco con franja negra y captafaro (ámbar a la derecha, blanco a la izquierda).
function delineator(m, f, y, right) {
  box(m, f, -0.06, 0.06, y, y + 1.05, -0.09, 0.09, '#f1f1ec');
  // La franja negra lleva el captafaro: ámbar a la derecha; a la izquierda queda negra a esta distancia.
  box(m, f, -0.061, 0.061, y + 0.7, y + 0.95, -0.091, 0.091, right ? '#6a4a1a' : '#1d1d1d');
}

// Bionda: postes cada 4 m y la banda de acero a media altura, siguiendo la rasante.
function guardrail(m, f, s0, s1, y0, y1) {
  box(m, f, s0 - 0.04, s0 + 0.04, y0 - 0.2, y0 + 0.7, -0.05, 0.05, '#8d9295');
  const steps = Math.max(1, Math.round((s1 - s0) / 2));
  for (let k = 0; k < steps; k++) {
    const a = s0 + (s1 - s0) * k / steps, b = s0 + (s1 - s0) * (k + 1) / steps;
    const ya = y0 + (y1 - y0) * k / steps;
    box(m, f, a, b, ya + 0.45, ya + 0.75 + (y1 - y0) / steps, -0.12, -0.06, '#b8bdc0');
  }
}

export function buildMobiliario(world, data) {
  const group = new THREE.Group();
  group.name = 'Paradas, reciclaje y orillas de carretera';
  const counts = { shelters: 0, poles: 0, recycling: 0, delineators: 0, guardrail: 0 };
  group.userData = { counts, placed: [], stopFrames:new Map() };
  if (!data) return group;
  const tiles = byTile(() => mesher(1));
  const nearest = carriageways(world);

  for (const [x, z, roofed] of data.stops ?? []) {
    const hit = nearest(x, z);
    if (!hit) continue;
    let placed = false;
    for (const [off, kind] of roofed ? [[1.4, 'shelter'], [0.9, 'shelter'], [0.5, 'pole']] : [[0.5, 'pole']]) {
      const { f, origin } = kerbFrame(world, hit, x, z, off);
      const probe = kind === 'shelter' ? [[-2, 0.8], [2, 0.8], [0, 0.8], [-2, -0.6], [2, -0.6]] : [[0, 0]];
      if (!probe.every(([s, t]) => fits(world, ...xzOf(f, s, t)))) continue;
      if(world.clearance && (kind==='pole'?world.clearance.distance(...origin)<.26:
        [-1.8,0,1.8].some(s=>world.clearance.distance(...xzOf(f,s,.5))<.66)))continue;
      const y = world.groundAt(...origin);
      if (kind === 'shelter') {
        shelter(tiles.at(...origin), f, y);
        for (const s of [-1.8, 0, 1.8]) world.addObstacle(...xzOf(f, s, 0.5), 0.6);
        counts.shelters++;
      } else {
        stopPole(tiles.at(...origin), f, y);
        world.addObstacle(...origin, 0.2);
        counts.poles++;
      }
      group.userData.stopFrames.set(x+","+z,{f,y,kind});
      group.userData.placed.push({ kind, x: origin[0], z: origin[1] });
      placed = true;
      break;
    }
    if (!placed) continue;
  }

  for (const [x, z] of data.recycling ?? []) {
    const hit = nearest(x, z);
    if (!hit) continue;
    const { f, origin } = kerbFrame(world, hit, x, z, 1.1);
    if (![[-3, 0], [0, 0], [2.3, 0]].every(([s, t]) => fits(world, ...xzOf(f, s, t)))) continue;
    if(world.clearance && [-2.3,-.6,1.5].some(s=>world.clearance.distance(...xzOf(f,s,0))<.96))continue;
    recyclingRow(tiles.at(...origin), f, world.groundAt(...origin));
    for (const s of [-2.3, -0.6, 1.5]) world.addObstacle(...xzOf(f, s, 0), 0.9);
    group.userData.placed.push({ kind: 'recycling', x: origin[0], z: origin[1] });
    counts.recycling++;
  }

  // Orillas de las carreteras sin casas, fuera del puerto y el centro.
  const dense = urbanIndex(world.data.buildings);
  // Con manzanas grandes el índice cuenta pocos edificios: también es ciudad si hay uno a menos de 30 m.
  const RING = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
  const urban = (x, z) => dense(x, z) || [12, 30].some((r) => RING.some(([c, d]) => world.buildingAt(x + c * r, z + d * r)));
  for (const road of world.data.roads) {
    if (!isDrivable(road) || road.span || road.t || !RURAL.test(road.k ?? '')) continue;
    const half = (road.w ?? 6) / 2;
    let carry = 25;
    for (let i = 1; i < road.p.length; i++) {
      const a = road.p[i - 1], b = road.p[i];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.5) continue;
      const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      for (const side of [1, -1]) {
        const n = [-u[1] * side, u[0] * side];
        const f = frame([a[0] + n[0] * (half + 0.7), a[1] + n[1] * (half + 0.7)], u, n);
        // Bionda por tramos de 4 m donde a 4 m de la orilla el terreno queda 2,5 m por debajo de la calzada.
        for (let s = 0; s + 4 <= len; s += 4) {
          const [cx, cz] = [a[0] + u[0] * (s + 2), a[1] + u[1] * (s + 2)];
          if (urban(cx, cz) || prioritaria(cx, cz)) continue;
          const road0 = road.shoulder ? world.groundAt(cx,cz) : world.heightAt(cx, cz);
          const [ox, oz] = xzOf(f, s + 2, 4);
          if (world.heightAt(ox, oz) > road0 - 2.5 || world.heightAt(ox, oz) < SEA_LIMIT) continue;
          const [px, pz] = xzOf(f, s, 0), [qx, qz] = xzOf(f, s + 4, 0);
          if (world.onRoad(px, pz) || world.onRoad(qx, qz)) continue;
          if(world.clearance && [0,1,2,3,4].some(d=>world.clearance.distance(...xzOf(f,s+d,0))<.46))continue;
          // A la cota de la calzada, no del talud de la orilla.
          const level = (k) => {
            const x=a[0]+u[0]*k,z=a[1]+u[1]*k;
            return road.shoulder ? world.groundAt(x,z)+.16 : world.heightAt(x,z);
          };
          guardrail(tiles.at(px, pz), f, s, s + 4, level(s), level(s + 4));
          world.addObstacle(px, pz, 0.4);
          world.addObstacle(...xzOf(f, s + 2, 0), 0.4);
          counts.guardrail += 4;
        }
      }
      for (; carry < len; carry += 50) {
        const [cx, cz] = [a[0] + u[0] * carry, a[1] + u[1] * carry];
        if (urban(cx, cz) || prioritaria(cx, cz)) continue;
        for (const side of [1, -1]) {
          const n = [-u[1] * side, u[0] * side];
          const x = cx + n[0] * (half + 0.9), z = cz + n[1] * (half + 0.9);
          if (!fits(world, x, z)) continue;
          delineator(tiles.at(x, z), frame([x, z], u, n), road.shoulder ? world.groundAt(cx,cz)+.14 : world.heightAt(x, z), side > 0);
          counts.delineators++;
        }
      }
      carry -= len;
    }
  }

  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (const m of tiles.values()) {
    if (!m.triangles()) continue;
    const mesh = new THREE.Mesh(m.geometry(), material);
    mesh.name = 'Paradas, reciclaje, hitos y biondas';
    group.add(mesh);
  }
  return group;
}

const xzOf = (f, s, t) => { const [x, , z] = f.at(s, 0, t); return [x, z]; };
