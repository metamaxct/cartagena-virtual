// Construye las mallas de la ciudad, agrupadas por cuadros (tiles.js).
import { beaza } from './beaza.js';
import {coveredGeometry} from './accesos-cubiertos.js';
import {beam} from './landmarks-kit.js';
import {drawReference,hasReference,referenceFront,flatBatch} from './frentes-revisados.js';
import {passageGeometry} from './pasos-urbanos.js';
import {cascoFront,balconada} from './casco-balcones.js';
import { indexFaces } from './index-faces.js';
import {roadJoin} from './road-junctions.js';
import {roadCaps} from './centro-vial.js';
import * as THREE from '../vendor/three.module.js';
import { vertexData } from './vertex-data.js';
import { pointInRing, SEA_LIMIT, TUNNEL_HEIGHT, tunnelFrame, tunnelFloor } from './world.js';
import { byTile, tileKey, TILE } from './tiles.js';
import { prioritaria } from './zonas.js';
import { roofGeometry, FLAT } from './roofs.js';
import { shellEdge, shellRoof } from './axis-shells.js';
import { addStreetDetail } from './texturas-calles.js';
import { allowsPrefetch } from './resources.js';

const WALLS = ['#d9b98c', '#e8d9bd', '#c98f6b', '#e0c27a', '#cfd3cf', '#b9735a', '#f0e6d2', '#d6a99a'];
// Color propio de algunos edificios: el de su fachada de verdad, para los lados que no llevan foto.
const TINTS = { 14: '#e6e3da', 401: '#efe7d2' };
// Santa Lucía: casas de dos y tres plantas de enlucido claro (crema, arena, ocre suave, salmón pálido, blanco)
// con cornisa, balcones de hierro y azoteas claras, según Street View (plaza de Molina y alrededores, solo
// mirado). El recuadro del barrio es aproximado.
const SANTA_LUCIA = [880, 1620, -260, 560];
const SL_WALLS = ['#efe3c8', '#e9d3a8', '#f3ede1', '#e8caa4', '#ddb995', '#f1dcb2', '#e9e3d6', '#e3c7b4'];
const inSantaLucia = ([x, z]) => x >= SANTA_LUCIA[0] && x <= SANTA_LUCIA[1] && z >= SANTA_LUCIA[2] && z <= SANTA_LUCIA[3];
const ROOFS = ['#a5573c', '#8f4a35', '#9c9a93', '#b4b0a6'];
const WHITE = new THREE.Color('#ffffff');
const EAVE_SAMPLES = [0.15, 0.5, 0.85];
const EAVE_OFFSETS = [0.2, 0.7];

// Color de tejado desde la ortofoto (data/roofs.json). La foto sale lavada bajo la luz de la escena (hemisferio 1,7 más sol 1,7):
// se le da algo más de color y se oscurece un poco, y cada edificio varía unos puntos para que no sea una mancha plana.
function roofColor(hex, n) {
  const c = new THREE.Color(hex);
  const hsl = {};
  c.getHSL(hsl);
  return c.setHSL(hsl.h, Math.min(1, hsl.s * 1.7), hsl.l * 0.88 * (0.95 + ((n * 53) % 10) / 100));
}

// Qué aristas de la huella pueden llevar alero: las que no tocan otro edificio (las medianeras no vuelan sobre el vecino).
function freeEdges(world, building) {
  const ring = building.p;
  return ring.map(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.05) return false;
    let ox = (bz - az) / len;
    let oz = -(bx - ax) / len;
    if (pointInRing((ax + bx) / 2 + ox * 0.15, (az + bz) / 2 + oz * 0.15, ring)) {
      ox = -ox;
      oz = -oz;
    }
    for (const t of EAVE_SAMPLES) {
      for (const d of EAVE_OFFSETS) {
        const other = world.buildingAt(ax + (bx - ax) * t + ox * d, az + (bz - az) * t + oz * d);
        if (other && other !== building) return false;
      }
    }
    return true;
  });
}
const ROAD_STYLE = {
  pedestrian: ['#b9ad98', 0.14],
  footway: ['#c3b9a6', 0.10],
  path: ['#a99a7c', 0.08],
  steps: ['#8d8577', 0.12],
  cycleway: ['#9a6a58', 0.12],
};

function collector(textured = true) {
  const position = vertexData(3);
  const color = vertexData(3);
  const uv = textured ? vertexData(2) : null;
  return {
    get count() { return position.length / 3; },
    vertex(x, y, z, c, u = 0, v = 0) {
      position.push(x, y, z);
      color.push(c.r, c.g, c.b);
      uv?.push(u, v);
    },
    mesh(material) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', position.attribute());
      geometry.setAttribute('color', color.attribute());
      if (uv) geometry.setAttribute('uv', uv.attribute());
      geometry.computeVertexNormals();
      return new THREE.Mesh(geometry, material);
    },
  };
}

function terrainShading(areas, fine) {
  const patches = (kind) => areas.filter((a) => a.k === kind).map((a) => {
    const xs = a.p.map((p) => p[0]);
    const zs = a.p.map((p) => p[1]);
    return { ring: a.p, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] };
  });
  const parks = patches('park');
  const beaches = patches('beach');
  const tones = ['#1d3b45', '#e6d29c', '#6f8f4e', '#9a8e63', '#bfae8e'].map((hex) => new THREE.Color(hex));
  // Rambla de Benipila (ajustes-terreno.js): taludes de hormigón y fondo de grava con matojos.
  // Bahía (bahia.js): 3 hormigón de las explanadas del puerto, 4 roca de la orilla natural, 5 monte bajo.
  const LINING = [null, new THREE.Color('#bcbdba'), new THREE.Color('#8a8470'), new THREE.Color('#a5a39b'), new THREE.Color('#7f776b'), new THREE.Color('#8e8a69')];
  const liningAt = (x, z) => {
    if (!fine?.lining) return 0;
    const ix = Math.round((x - fine.x0) / fine.step), iz = Math.round((z - fine.z0) / fine.step);
    if (ix < 0 || iz < 0 || ix >= fine.nx || iz >= fine.nz || Math.abs(fine.x0 + ix * fine.step - x) > 0.01) return 0;
    return fine.lining[iz * fine.nx + ix];
  };
  const c = new THREE.Color();
  return (z, iz) => {
    // Los límites en z son los mismos para todos los vértices de esta fila.
    const intersectsRow = ({ box }) => z >= box[2] && z <= box[3];
    const rowBeaches = beaches.filter(intersectsRow);
    const rowParks = parks.filter(intersectsRow);
    const covers = (list, x) => list.some(({ box, ring }) => x >= box[0] && x <= box[1] && pointInRing(x, z, ring));
    return (x, y, ix) => {
      const lined = liningAt(x, z);
      if (lined) c.copy(LINING[lined]);
      // Al oeste del Arsenal, fuera de la rejilla fina (relieve lejano): monte bajo pardo, no el tono arena.
      else if (x < -1250 && x > -2600 && z > -200 && z < 1400 && y >= SEA_LIMIT && y <= 28 && !covers(rowBeaches, x) && !covers(rowParks, x)) c.copy(LINING[5]);
      else c.copy(tones[y < SEA_LIMIT ? 0 : covers(rowBeaches, x) ? 1 : covers(rowParks, x) ? 2 : y > 28 ? 3 : 4]);
      // Motas suaves: las explanadas de un solo color parecen plástico.
      if (y >= SEA_LIMIT) c.multiplyScalar(0.94 + (((ix * 73 + iz * 151 + ((ix * iz) % 17) * 29) % 23) / 22) * 0.1);
      return c;
    };
  };
}

function terrainMesh(world) {
  const { data } = world;
  const { x0, z0, step, nx, nz, h } = data.terrain;
  const position = new Float32Array(nx * nz * 3);
  const color = new Float32Array(nx * nz * 3);
  const shadeRow = terrainShading(data.areas, data.terrain);
  for (let iz = 0; iz < nz; iz++) {
    const z = z0 + iz * step;
    const shade = shadeRow(z, iz);
    for (let ix = 0; ix < nx; ix++) {
      const i = iz * nx + ix;
      const x = x0 + ix * step;
      const y = h[i] / 10;
      const offset = i * 3;
      position[offset] = x;
      position[offset + 1] = y;
      position[offset + 2] = z;
      const c = shade(x, y, ix);
      color[offset] = c.r;
      color[offset + 1] = c.g;
      color[offset + 2] = c.b;
    }
  }
  const whole = new THREE.BufferGeometry();
  whole.setAttribute('position', new THREE.BufferAttribute(position, 3));
  whole.setAttribute('color', new THREE.BufferAttribute(color, 3));
  // Fuera los triángulos que se meterían dentro de un túnel.
  // Con pocas muestras se cuelan cuñas: se recorre el triángulo cada sexto de lado.
  const WEIGHTS = [];
  for (let i = 0; i <= 6; i++) for (let j = 0; i + j <= 6; j++) WEIGHTS.push([i / 6, j / 6, (6 - i - j) / 6]);
  const near = world.tunnels.map((tunnel) => ({ tunnel, x: tunnel.a[0] + (tunnel.u[0] * tunnel.length) / 2, z: tunnel.a[1] + (tunnel.u[1] * tunnel.length) / 2, r: tunnel.length / 2 + tunnel.half + 2 * step }));
  const intrudes = (a, b, d) => {
    const p = a * 3, q = b * 3, r = d * 3;
    for (const n of near) {
      const dx = position[p] - n.x, dz = position[p + 2] - n.z;
      if (Math.abs(dx) >= n.r || Math.abs(dz) >= n.r || !(Math.hypot(dx, dz) < n.r)) continue;
      const { tunnel } = n;
      for (const [i, j, k] of WEIGHTS) {
        const x = position[p] * i + position[q] * j + position[r] * k;
        const z = position[p + 2] * i + position[q + 2] * j + position[r + 2] * k;
        const { s, side } = tunnelFrame(tunnel, x, z);
        if (!(s > 0.3 && s < tunnel.length - 0.3 && Math.abs(side) < tunnel.half + 0.2)) continue;
        const y = position[p + 1] * i + position[q + 1] * j + position[r + 1] * k;
        const floor = tunnelFloor(tunnel, s);
        if (y > floor - 0.6 && y < floor + TUNNEL_HEIGHT + 0.4) return true;
      }
    }
    return false;
  };
  const tiles = byTile(() => ({ index: [], box: new THREE.Box3() }));
  const corner = new THREE.Vector3();
  // Con relieve lejano (data.far), la primera fila y columna las dibuja él: la zona fina empieza en la segunda.
  const first = data.far ? 1 : 0;
  const IndexArray = nx * nz <= 65535 ? Uint16Array : Uint32Array;
  const all = new IndexArray(Math.max(0, nx - 1 - first) * Math.max(0, nz - 1 - first) * 6);
  let count = 0;
  function triangle(tile, a, b, d) {
    if (intrudes(a, b, d)) return;
    tile.index.push(a, b, d);
    all[count++] = a;
    all[count++] = b;
    all[count++] = d;
  }
  const terrainCuts = [world.terrainPatch, world.forumTerrainPatch].filter(Boolean);
  for (let iz = first; iz < nz - 1; iz++) {
    const cuts = terrainCuts.filter(p => iz >= p.iz0 && iz < p.iz1);
    for (let ix = first; ix < nx - 1; ix++) {
      if (cuts.length && cuts.some(p => ix >= p.ix0 && ix < p.ix1)) continue;
      if (data.terrain.rambla?.holes.has(iz * nx + ix)) continue; // rambla.js las rellena
      const a = iz * nx + ix;
      const b = a + 1;
      const d = a + nx;
      const e = d + 1;
      const tile = tiles.at(x0 + ix * step, z0 + iz * step);
      triangle(tile, a, d, b);
      triangle(tile, b, d, e);
      tile.box.expandByPoint(corner.fromArray(position, a * 3));
      tile.box.expandByPoint(corner.fromArray(position, b * 3));
      tile.box.expandByPoint(corner.fromArray(position, d * 3));
      tile.box.expandByPoint(corner.fromArray(position, e * 3));
    }
  }
  // Las normales se calculan sobre la malla entera para que no se noten las juntas.
  whole.setIndex(new THREE.BufferAttribute(all.subarray(0, count), 1));
  whole.computeVertexNormals();
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  // La niebla del suelo depende de la distancia horizontal, igual que la carga
  // de sus cuadros. En los extremos de una vista panorámica también llega al 100 %.
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <fog_vertex>',
      '#ifdef USE_FOG\n vFogDepth = length(position.xz - cameraPosition.xz);\n#endif');
  };
  material.userData.terrain = true;
  // Terrizos, alcorques y jardines de las cuatro calles con detalle (texturas-calles.js).
  addStreetDetail(material, { wall: 0.5, floor: 0.8 });
  const meshesOf = (shared, list) => list.map(({ index, box }) => {
    const geometry = new THREE.BufferGeometry();
    for (const name of ['position', 'color', 'normal']) geometry.setAttribute(name, shared.getAttribute(name));
    geometry.setIndex(index);
    // Con atributos compartidos hay que dar los límites a mano, o abarcarían todo el mapa.
    geometry.boundingBox = box;
    geometry.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const mesh = new THREE.Mesh(geometry, material);
    mesh.cityBounds = box.clone().expandByScalar(.1);
    return mesh;
  });
  return { meshes: meshesOf(whole, tiles.values()), far: data.far ? farTerrain(world, shadeRow, material) : null };
}

// El relieve de 10 m de fuera del centro (la ampliación): solo las celdas de los recuadros nuevos, por cuadros que
// se levantan al acercarse (la mayor parte de la rejilla guarda 0 porque no se usa). Las normales salen de la
// rejilla, no de los triángulos de cada cuadro: así no se notan las juntas entre cuadros.
function farTerrain(world, shadeRow, material) {
  const { far, limits } = world.data;
  const { x0, z0, step, nx, nz, h, fine } = far;
  const inside = (x, z, [a, b, c, d]) => x >= a && x <= b && z >= c && z <= d;
  // Fuera los triángulos que tapan la boca de un túnel (los de Escombreras quedan en el relieve lejano).
  const bores = world.tunnels.map((tunnel) => ({ tunnel, x: tunnel.a[0] + (tunnel.u[0] * tunnel.length) / 2, z: tunnel.a[1] + (tunnel.u[1] * tunnel.length) / 2, r: tunnel.length / 2 + tunnel.half + 2 * step }))
    .filter((n) => !inside(n.x, n.z, fine));
  const WEIGHTS = [];
  for (let i = 0; i <= 6; i++) for (let j = 0; i + j <= 6; j++) WEIGHTS.push([i / 6, j / 6, (6 - i - j) / 6]);
  const shades = new Array(nz);
  const tiles = new Map();
  for (const [a, b, c, d] of limits) {
    for (let tx = Math.floor(a / TILE); tx <= Math.floor(b / TILE); tx++) {
      for (let tz = Math.floor(c / TILE); tz <= Math.floor(d / TILE); tz++) {
        const key = `${tx},${tz}`;
        if (tiles.has(key)) continue;
        const ix0 = Math.max(0, Math.ceil((tx * TILE - x0) / step)), ix1 = Math.min(nx - 2, Math.ceil(((tx + 1) * TILE - x0) / step) - 1);
        const iz0 = Math.max(0, Math.ceil((tz * TILE - z0) / step)), iz1 = Math.min(nz - 2, Math.ceil(((tz + 1) * TILE - z0) / step) - 1);
        if (ix0 <= ix1 && iz0 <= iz1) tiles.set(key, { ix0, ix1, iz0, iz1, box: [tx * TILE, (tx + 1) * TILE, tz * TILE, (tz + 1) * TILE] });
      }
    }
  }
  const at = (ix, iz) => (ix >= 0 && ix < nx && iz >= 0 && iz < nz && h[iz * nx + ix] ? h[iz * nx + ix] / 10 : null);
  function slope(ix, iz, dx, dz) {
    const here = at(ix, iz), ahead = at(ix + dx, iz + dz), back = at(ix - dx, iz - dz);
    if (ahead !== null && back !== null) return (ahead - back) / (2 * step);
    if (ahead !== null) return (ahead - here) / step;
    if (back !== null) return (here - back) / step;
    return 0;
  }
  function build({ ix0, ix1, iz0, iz1, box: [bx0, bx1, bz0, bz1] }) {
    const boxes = limits.filter(([a, b, c, d]) => b >= bx0 - step && a <= bx1 + step && d >= bz0 - step && c <= bz1 + step);
    const near = bores.filter((n) => n.x + n.r > bx0 && n.x - n.r < bx1 && n.z + n.r > bz0 && n.z - n.r < bz1);
    const remap = new Map();
    const positions = [], colors = [], normals = [], index = [];
    const vertex = (ix, iz) => {
      const i = iz * nx + ix;
      let v = remap.get(i);
      if (v === undefined) {
        const x = x0 + ix * step, z = z0 + iz * step, y = h[i] / 10;
        v = positions.length / 3;
        remap.set(i, v);
        positions.push(x, y, z);
        const shade = shades[iz] ??= shadeRow(z, iz);
        const c = shade(x, y, ix);
        colors.push(c.r, c.g, c.b);
        const sx = slope(ix, iz, 1, 0), sz = slope(ix, iz, 0, 1), k = 1 / Math.hypot(sx, 1, sz);
        normals.push(-sx * k, k, -sz * k);
      }
      return v;
    };
    const intrudes = (triangle) => {
      const p = triangle.map((v) => [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]]);
      for (const n of near) {
        if (!(Math.hypot(p[0][0] - n.x, p[0][2] - n.z) < n.r)) continue;
        for (const [i, j, k] of WEIGHTS) {
          const x = p[0][0] * i + p[1][0] * j + p[2][0] * k, z = p[0][2] * i + p[1][2] * j + p[2][2] * k;
          const { s, side } = tunnelFrame(n.tunnel, x, z);
          if (!(s > -step && s < n.tunnel.length + step && Math.abs(side) < n.tunnel.half + 0.5)) continue;
          const y = p[0][1] * i + p[1][1] * j + p[2][1] * k;
          const floor = tunnelFloor(n.tunnel, Math.max(0, Math.min(n.tunnel.length, s)));
          if (y > floor - 0.6 && y < floor + TUNNEL_HEIGHT + 0.4) return n;
        }
      }
      return null;
    };
    // El triángulo quitado no deja un agujero (por él se veía el mar): se repone rebajado a medio metro bajo la
    // calzada del túnel, con vértices propios para no tocar a los vecinos.
    // Solo bajan los vértices que caen sobre la franja del paso; los demás quedan a su altura y el triángulo
    // hace talud (bajarlo entero dejaba un escalón por el que se veía el cielo).
    const lowered = (triangle, n) => triangle.map((v) => {
      const [x, y, z] = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]];
      const { s, side } = tunnelFrame(n.tunnel, x, z);
      const floor = tunnelFloor(n.tunnel, Math.max(0, Math.min(n.tunnel.length, s)));
      positions.push(x, Math.abs(side) < n.tunnel.half + 8 ? Math.min(y, floor - 0.5) : y, z);
      colors.push(colors[v * 3], colors[v * 3 + 1], colors[v * 3 + 2]);
      normals.push(normals[v * 3], normals[v * 3 + 1], normals[v * 3 + 2]);
      return positions.length / 3 - 1;
    });
    for (let iz = iz0; iz <= iz1; iz++) {
      for (let ix = ix0; ix <= ix1; ix++) {
        const a = iz * nx + ix;
        const d = a + nx;
        if (!h[a] || !h[a + 1] || !h[d] || !h[d + 1]) continue;
        const cx = x0 + (ix + 0.5) * step;
        const cz = z0 + (iz + 0.5) * step;
        if (inside(cx, cz, fine) || !boxes.some((box) => inside(cx, cz, box))) continue;
        const [va, vb, vd, ve] = [vertex(ix, iz), vertex(ix + 1, iz), vertex(ix, iz + 1), vertex(ix + 1, iz + 1)];
        for (const triangle of [[va, vd, vb], [vb, vd, ve]]) {
          const bore = near.length ? intrudes(triangle) : null;
          index.push(...(bore ? lowered(triangle, bore) : triangle));
        }
      }
    }
    if (!index.length) return [];
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setIndex(index);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.cityBounds = geometry.boundingBox.clone().expandByScalar(.1);
    mesh.groundTile = true;
    return [mesh];
  }
  return { tiles, build };
}

// Altura a la que se pinta la calzada: la que se prolonga por la boca de un túnel no trepa por el monte.
function pavement(world, x, z, tunnels) {
  const y = world.heightAt(x, z);
  for (const tunnel of tunnels) {
    const { s, side } = tunnelFrame(tunnel, x, z);
    if (s <= 0 || s >= tunnel.length || Math.abs(side) > tunnel.half + 1) continue;
    const floor = tunnelFloor(tunnel, s);
    if (y > floor && y < floor + TUNNEL_HEIGHT) return floor;
  }
  return Math.max(y, SEA_LIMIT);
}

// Un trozo de calzada colgado entre la calle de arriba y la de abajo cruzaría el hueco de un túnel.
function hangsInTunnel(tunnels, [p, q, r]) {
  return tunnels.some((tunnel) => {
    const { s } = tunnelFrame(tunnel, p[0], p[2]);
    if (s < -8 || s > tunnel.length + 8) return false;
    return [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.34, 0.33, 0.33]].some(([i, j, k]) => {
      const [x, y, z] = [0, 1, 2].map((n) => p[n] * i + q[n] * j + r[n] * k);
      const at = tunnelFrame(tunnel, x, z);
      const up = y - tunnelFloor(tunnel, at.s);
      return at.s > 0.3 && at.s < tunnel.length - 0.3 && Math.abs(at.side) < tunnel.half - 0.1 && up > 0.8 && up < TUNNEL_HEIGHT + 0.4;
    });
  });
}

// Las calles se reparten por cuadros (por el punto de arranque de cada tramo); build dibuja las de un cuadro.
function roadMeshes(world, replacesRoad, halfLane) {
  // El asfalto usa color de vértice, sin mapas de textura.
  const material = addStreetDetail(new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, specular: 0x000000 }), { wall: 0.5, floor: 0.7, finish:'road' });
  const tiles = new Map();
  const theatre = world.data.extras?.theatre;
  for (const road of world.data.roads) {
    if ((road.areaBoundary && road.k!=='pedestrian') || road.t || (replacesRoad && world.decks.flights?.has(road))) continue;
    const customized = replacesRoad && (['footway', 'pedestrian', 'path', 'living_street', 'service', 'unclassified'].includes(road.k)
      || (road.k === 'tertiary' && road.n === 'Calle del Duque') || (road.k === 'residential' && road.n === 'Calle Serreta'));
    // Los senderos del interior del Teatro Romano quedan bajo el graderío.
    if (theatre && (road.k === 'footway' || road.k === 'steps') && road.p.every(([x, z]) => pointInRing(x, z, theatre))) continue;
    // La senda de bici del Roldán es de tierra compactada, no de asfalto rojo como los carriles de la ciudad.
    const [tone, lift] = road.bike ? ['#b79a68', 0.14] : ROAD_STYLE[road.k] ?? ['#4a4c4f', 0.22];
    const style = { road, customized, lift, c: new THREE.Color(tone), half: halfLane(road) };
    for (let i = 1; i < road.p.length; i++) {
      const [ax, az] = road.p[i - 1];
      const key = tileKey(ax, az);
      if (!tiles.has(key)) tiles.set(key, []);
      tiles.get(key).push(style, i);
    }
  }
  // Los tramos sobre ladera necesitan un terraplén hasta el terreno real.
  // Se integra en el mismo lote de la carretera y no añade llamadas de dibujo.
  const earth = new THREE.Color('#96846e');
  function build(segments) {
    const out = collector(false);
    for (let n = 0; n < segments.length; n += 2) {
      const { road, customized, lift, c, half } = segments[n], i = segments[n + 1];
      const [ax, az] = road.p[i - 1];
      const [bx, bz] = road.p[i];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.05) continue;
      const ux = (bx - ax) / len;
      const uz = (bz - az) / len;
      const [before,after]=roadCaps(road,i,half,ux,uz);
      const startJoin=roadJoin(road,i-1,half);
      const endJoin=roadJoin(road,i,half);
      const from = startJoin?0:-before;
      const to = endJoin?len:len+after;
      // La calzada va por su perfil; las sendas siguen el terreno y suben a la calle que tocan.
      // Los extremos proyectados acotan todo el tramo. El margen abarca el
      // medio ancho lateral y la prolongación en ambos extremos, incluso en curva.
      const tunnels = world.tunnels.filter(t => {
        const a = tunnelFrame(t,ax,az), b = tunnelFrame(t,bx,bz);
        const margin = 1.5*half + 1;
        return Math.max(a.s,b.s) >= -margin && Math.min(a.s,b.s) <= t.length+margin &&
          Math.max(a.side,b.side) >= -t.half-margin && Math.min(a.side,b.side) <= t.half+margin;
      });
      const height = (s, o) => {
        const x = ax + ux * s - uz * o;
        const z = az + uz * s + ux * o;
        const y = pavement(world, x, z, tunnels);
        const own = world.decks.own(road, x, z);
        const deck = world.decks.at(x, z, own);
        return deck && (own !== undefined || y > deck.y - 1.5) ? Math.max(y, deck.y) : y;
      };
      // Donde el terreno se quiebra bajo la calzada (taludes) se dibuja más fino, o asomaría.
      // El primer perfil se usa tanto para detectar taludes como para dibujar.
      const first = [height(from,-half), height(from,0), height(from,half)];
      let broken = height(from,-half*.5)-(first[1]+first[0])*.5 > .12 ||
        height(from,half*.5)-(first[1]+first[2])*.5 > .12;
      for (let s = from+1.25; !broken && s <= to; s += 1.25) {
        const middle = height(s, 0);
        broken = height(s,-half*.5)-(middle+height(s,-half))*.5 > .12 ||
          height(s,half*.5)-(middle+height(s,half))*.5 > .12;
      }
      const across = broken ? [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1] : [-1, 0, 1];
      const parts = Math.ceil((to - from) / (broken ? 1 : 2.5));
      const row = s => across.map(side => {
        const join=s===from?startJoin:s===to?endJoin:null;
        if(join){
          const x=join.x+side*join.nx,z=join.z+side*join.nz;
          const own=world.decks.own(road,x,z);
          const y=Math.max(pavement(world,x,z,tunnels),world.decks.at(x,z,own)?.y??own??SEA_LIMIT);
          return [x,y+lift,z];
        }
        const y = s === from && Number.isInteger(side) ? first[side+1] : height(s,half*side);
        return [ax + ux*s - uz*half*side, y+lift, az + uz*s + ux*half*side];
      });
      // Las caras adyacentes comparten los mismos vértices. Calcular una
      // sola vez si otra superficie ya cubre ese punto de la calle.
      const covered = v => v[3] ??= !!replacesRoad(road, v[0], v[2]);
      const support = road.graded && !tunnels.length && !customized;
      function verge(v,sign){
        if(!road.shoulder)return v;
        const x=v[0]-uz*sign*road.shoulder,z=v[2]+ux*sign*road.shoulder;
        return world.onRoad(x,z)||world.buildingAt(x,z)?v:[x,v[1]-.06,z];
      }
      function foot(v,sign){
        const ground=world.heightAt(v[0],v[2]);
        const drop=v[1]-ground;
        // Talud corto en terreno libre y contención vertical junto a otra vía.
        const reach=Math.min(1.6,Math.max(0,drop-.25)*.75);
        const x=v[0]-uz*sign*reach,z=v[2]+ux*sign*reach;
        if(!reach||world.onRoad(x,z)||world.buildingAt(x,z))return [v[0],ground-.1,v[2]];
        return [x,Math.min(ground,world.heightAt(x,z))-.12,z];
      }
      function flank(a,b,c,d){
        if(a[1]-c[1]<.48 && b[1]-d[1]<.48)return;
        for(const v of [a,b,c,b,d,c])out.vertex(v[0],v[1]-.025,v[2],earth);
      }
      let prev = row(from);
      let left=support&&verge(prev[0],-1),right=support&&verge(prev.at(-1),1);
      let lowLeft=support&&foot(left,-1),lowRight=support&&foot(right,1);
      for (let p = 1; p <= parts; p++) {
        const next = row(p===parts?to:from + ((to - from) * p) / parts);
        for (let k = 0; k < across.length - 1; k++) {
          for (const triangle of [[prev[k], prev[k + 1], next[k]], [next[k], prev[k + 1], next[k + 1]]]) {
            if (customized && triangle.every(covered)) continue;
            if (!tunnels.length || !hangsInTunnel(tunnels, triangle)) for (const v of triangle) out.vertex(v[0], v[1], v[2], c);
          }
        }
        if(support){
          const l=verge(next[0],-1),r=verge(next.at(-1),1);
          if(road.shoulder){
            for(const v of [prev[0],next[0],left,next[0],l,left,next.at(-1),prev.at(-1),r,prev.at(-1),right,r])
              out.vertex(v[0],v[1],v[2],earth);
          }
          const ll=foot(l,-1),rr=foot(r,1);
          flank(left,l,lowLeft,ll);
          flank(r,right,rr,lowRight);
          left=l;right=r;lowLeft=ll;lowRight=rr;
        }
        prev = next;
      }
    }
    if (!out.count) return [];
    const mesh = out.mesh(material);
    // El material de asfalto usa un shader propio y no pasa por clipStaticMeshes.
    indexFaces(mesh.geometry);
    mesh.groundTile = true;
    return [mesh];
  }
  return { material, tiles, build };
}

const GROUND_FLOOR = 3.4;
const FLOOR = 3.1;
const BAY = 3.2;

// Tira de cuatro vanos distintos, para que la fachada no repita siempre el mismo.
function stripTexture(draw) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 512, 128);
  for (let bay = 0; bay < 4; bay++) {
    g.save();
    g.translate(bay * 128, 0);
    draw(g, bay);
    g.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const rect = (g, color, x, y, w, h) => {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
};

// Sombras de contacto precalculadas en los cuatro vanos compartidos.
function recess(g,x,y,w,h,opacity=.3,reverse=false) {
  if (!g.createLinearGradient) return;
  const shade=g.createLinearGradient(x,y,x,y+h);
  shade.addColorStop(reverse?1:0,'rgba(39,29,25,'+opacity+')');
  shade.addColorStop(reverse?0:1,'rgba(39,29,25,0)');
  rect(g,shade,x,y,w,h);
}

function patina(g,bay) {
  let seed=119+bay;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let n=0;n<150;n++){
    rect(g,'rgba(97,75,47,.055)',Math.floor(random()*126),random()*126,1+random(),random()*3);
  }
  recess(g,0,0,128,15,.19);
}

// Planta alta: hueco con recerco, carpintería y, según el vano, contraventanas o persiana.
function upperFloor(g, bay) {
  patina(g,bay);
  recess(g,19,10,90,18,.18);
  rect(g, '#e4ddd2', 0, 120, 128, 8);
  rect(g, '#f7f3ea', 34, 14, 60, 100);
  rect(g, '#d8cfc0', 30, 10, 68, 7);
  rect(g, '#43545f', 40, 22, 48, 90);
  rect(g,'rgba(167,196,210,.25)',40,22,48,31);
  recess(g,40,22,48,30,.6);
  rect(g,'rgba(20,25,31,.38)',40,22,4,90);
  rect(g, '#c9d0d3', 62, 22, 4, 90);
  rect(g, '#8a989f', 40, 52, 48, 3);
  if (bay === 1) {
    rect(g, '#6f8571', 20, 20, 20, 92);
    rect(g, '#6f8571', 88, 20, 20, 92);
    for (let y = 26; y < 110; y += 9) {
      rect(g, '#566a59', 20, y, 20, 2);
      rect(g, '#566a59', 88, y, 20, 2);
    }
  }
  if (bay === 2) {
    rect(g, '#b8a58a', 40, 22, 48, 38);
    for (let y = 28; y < 60; y += 7) rect(g, '#9c8a70', 40, y, 48, 2);
  }
  if (bay === 3) rect(g, '#efe9dd', 44, 26, 16, 82);
}

// Planta baja: escaparates con toldo, portal y persiana de local.
function groundFloor(g, bay) {
  patina(g,bay);
  rect(g, '#9d9488', 0, 112, 128, 16);
  rect(g, '#d9d2c4', 0, 0, 128, 9);
  if (bay === 0 || bay === 2) {
    rect(g, '#3a3f44', 12, 34, 104, 80);
    rect(g, '#7f9aa6', 18, 42, 44, 66);
    rect(g, '#7f9aa6', 68, 42, 42, 66);
    recess(g,12,46,104,34,.55);
    rect(g,'rgba(236,245,248,.18)',24,51,7,55);
    rect(g,'rgba(236,245,248,.18)',72,51,4,55);
    const awning = bay === 0 ? '#8f3b36' : '#2f5d50';
    rect(g, awning, 8, 24, 112, 22);
    for (let x = 8; x < 120; x += 16) rect(g, 'rgba(255,255,255,.35)', x, 24, 8, 22);
    rect(g, '#2b2f33', 24, 11, 80, 11);
  } else if (bay === 1) {
    rect(g, '#cfc6b4', 28, 18, 72, 96);
    rect(g, '#4a3526', 36, 28, 56, 86);
    recess(g,36,28,56,52,.65);
    rect(g, '#2e2118', 63, 28, 3, 86);
    rect(g, '#d8b45a', 56, 72, 4, 4);
    rect(g, '#d8b45a', 70, 72, 4, 4);
  } else {
    rect(g, '#8d9094', 16, 30, 96, 84);
    for (let y = 36; y < 112; y += 7) rect(g, '#6f7276', 16, y, 96, 2);
  }
  recess(g,0,9,128,13,.22);
  recess(g,0,100,128,28,.39,true);
}

// Balcón con losa y barandilla; mira hacia +z.
function balconyGeometry() {
  const parts = [new THREE.BoxGeometry(1.7, 0.12, 0.55).translate(0, 0, 0.27)];
  parts.push(new THREE.BoxGeometry(1.7, 0.06, 0.06).translate(0, 1.0, 0.52));
  // Pocos barrotes: hay miles de balcones y cada uno cuenta.
  for (let x = -0.82; x <= 0.83; x += 0.41) parts.push(new THREE.BoxGeometry(0.04, 0.95, 0.04).translate(x, 0.52, 0.52));
  const position = [];
  const normal = [];
  const indices = [];
  for (const part of parts) {
    const offset=position.length/3;
    for(const i of part.index.array)indices.push(offset+i);
    position.push(...part.attributes.position.array);
    normal.push(...part.attributes.normal.array);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setIndex(indices);
  return geometry;
}

export function buildingSpan(world, building) {
  const ground = building.p.map(([x, z]) => Math.max(world.heightAt(x, z), SEA_LIMIT));
  const low = Math.min(...ground);
  if (building.cave) return { low, base: low - 0.5, top: low + building.h };
  let base = low - 0.5;
  let high = Math.max(...ground);
  // El relieve triangular puede cambiar de pendiente entre dos vértices de la huella.
  // Se comprueban también los patios, pero se conserva la referencia de la planta baja.
  for (const ring of [building.p, ...(building.holes ?? [])]) {
    for (const [i, [ax, az]] of ring.entries()) {
      const [bx, bz] = ring[(i + 1) % ring.length];
      const steps = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5);
      for (let j = 0; j < steps; j++) {
        const s = j / steps;
        const y = world.heightAt(ax + (bx - ax) * s, az + (bz - az) * s);
        base = Math.min(base, y - 0.5);
        high = Math.max(high, y);
      }
    }
  }
  const top = Math.max(ground.reduce((a, b) => a + b, 0) / ground.length + building.h, high + 2.5);
  return { low, base, top };
}

// Las chimeneas vienen en el mapa como edificios: sin esto salen como un bloque de pisos altísimo.
const isChimney = (building) => /^Chimenea/.test(building.n ?? '');

function chimneys(world) {
  const brick = new THREE.MeshLambertMaterial({ color: '#9c5a41' });
  const band = new THREE.MeshLambertMaterial({ color: '#6f3d2c' });
  return world.data.buildings.filter(isChimney).flatMap((building) => {
    const { base, top } = buildingSpan(world, building);
    const x = building.p.reduce((sum, p) => sum + p[0], 0) / building.p.length;
    const z = building.p.reduce((sum, p) => sum + p[1], 0) / building.p.length;
    const radius = Math.max(...building.p.map((p) => Math.hypot(p[0] - x, p[1] - z))) * 0.9;
    const high = top - base;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.55, radius, high, 16), brick);
    shaft.position.set(x, base + high / 2, z);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.68, radius * 0.62, 1.6, 16), band);
    crown.position.set(x, top - 0.8, z);
    return [shaft, crown];
  });
}

function buildingMeshes(world, group) {
  const size = 240;
  const tiles = byTile(() => ({ ids: [] }), size);
  const roofTable = world.roofs?.table ?? new Map((world.roofs?.roofs ?? []).map((e) => [e[0], e]));
  world.data.buildings.forEach((building, n) => {
    // Las naves del Arsenal las dibuja arsenal.js, sin tiendas ni balcones.
    if (world.industrial?.has(n) || building.gone || isChimney(building)) return;
    const [x,z] = building.p[0];
    const tile = tiles.at(x,z);
    tile.x = (Math.floor(x/size)+0.5)*size;
    tile.z = (Math.floor(z/size)+0.5)*size;
    tile.ids.push(n);
    tile.pinned = prioritaria(tile.x - size / 2, tile.z - size / 2, size);
  });
  function append(n, shops, walls, roofs, balconies, screens, signs) {
    const building = world.data.buildings[n];
    const { low, base, top } = buildingSpan(world, building);
    const site=world.roofs?.industry?.get(n);
    if(site && site[1]===building.id && !building.openRoof && !building.covered && !building.passage)
      return beaza(building,site,{base,low,top},roofs,signs,world);
    const passage=building.passage && passageGeometry(building,world,base,top,roofs);
    const covered=building.covered && coveredGeometry(building,world,base,top,roofs);
    const split = covered?.level ?? passage?.level ?? Math.min(low + GROUND_FLOOR, top);
    const shell = world.axisShells?.get(n);
    const reference=hasReference(building.id) && !building.editorColor && !shell;
    const barrio = inSantaLucia(building.p[0]);
    const palette = barrio ? SL_WALLS : WALLS;
    const wall = new THREE.Color(building.editorColor ?? TINTS[n] ?? palette[(n * 7 + building.p.length) % palette.length]);
    // Un poco más claro o más oscuro de uno a otro, para que no se repitan tanto.
    if (!building.editorColor && !TINTS[n]) wall.multiplyScalar(barrio ? 0.95 + (((n * 37) % 11) / 10) * 0.07 : 0.9 + (((n * 37) % 11) / 10) * 0.17);
    const trim = wall.clone().lerp(WHITE, 0.55);
    const real = roofTable.get(n);
    // Las azoteas de Santa Lucía son claras (baldosa y pintura impermeable).
    const roof = real && !(barrio && real[1] === FLAT) ? roofColor(real[2], n) : new THREE.Color(barrio ? ['#d6d1c6', '#cbc4b6', '#dcd8cf'][n % 3] : ROOFS[(n * 3) % ROOFS.length]);
    if(building.openRoof)return canopyGeometry(building,world,roofs,roof);
    const central = Math.hypot(building.p[0][0], building.p[0][1]) < 550 || barrio;
    for (const ring of [building.p, ...(building.holes ?? [])]) {
      const outer = ring === building.p;
      // El desplazamiento entero conserva la textura repetida y distingue portales.
      let u = (n % 127) + n % 4 / 4;
      for (let i = 0; i < ring.length; i++) {
        const [ax, az] = ring[i];
        const [bx, bz] = ring[(i + 1) % ring.length];
        const len = Math.hypot(bx - ax, bz - az);
        if (len < 0.05) continue;
        const ux = (bx - ax) / len;
        const uz = (bz - az) / len;
        if(outer && reference && referenceFront(building.id,i) &&
           !world.modelledEdges?.has(`${n}:${i}`) && !world.photoEdges?.has(`${n}:${i}`)){
          drawReference(flatBatch(roofs),building,i,base,low,top);
          continue;
        }
        const edgeKey = outer && (central || cascoFront(building.id,i)) ? `${n}:${i}` : null;
        const free=edgeKey!==null && !world.photoEdges?.has(edgeKey) && !world.modelledEdges?.has(edgeKey);
        const style=free && !shell && !building.editorColor && cascoFront(building.id,i);
        const bays=style && style.bays.reduce((a,b)=>a+b);
        // Los portales de Portería se escalonan con los tres descansillos.
        // Bajo cada uno queda zócalo de fábrica en vez de escaparates repetidos.
        const flights=style?.stepped && world.decks.flights?.size===2
          ? [...world.decks.flights.values()].sort((a,b)=>a.a.y-b.a.y) : null;
        const landings=flights && [flights[0].a.y,flights[0].b.y,flights[1].b.y];
        const parcels=style && style.bays.map((_,k)=>{
          const floor=Math.min(top,Math.max(low,landings?.[k]??low));
          const split=Math.min(top,floor+GROUND_FLOOR);
          const levels=Math.max(1,Math.round((top-split-.35)/FLOOR));
          return {floor,split,levels,step:(top-split)/levels};
        });
        if(style)u=0;
        const next = u + (style?bays:len/BAY)/4;
        const quad = (out, y0, y1, color, v0, v1, lo, hi) => {
          const x0 = ax + (bx - ax) * lo, z0 = az + (bz - az) * lo, u0 = u + (next - u) * lo;
          const x1 = ax + (bx - ax) * hi, z1 = az + (bz - az) * hi, u1 = u + (next - u) * hi;
          out.vertex(x0, y0, z0, color, u0, v0);
          out.vertex(x1, y0, z1, color, u1, v0);
          out.vertex(x0, y1, z0, color, u0, v1);
          out.vertex(x0, y1, z0, color, u0, v1);
          out.vertex(x1, y0, z1, color, u1, v0);
          out.vertex(x1, y1, z1, color, u1, v1);
        };
        const lengths = shell ? shellEdge(shell, ring[i], ring[(i + 1) % ring.length]) : [{ lo: 0, hi: 1, top }];
        for (const { lo, hi, top: height } of lengths) {
          const sill = Math.min(split, height);
          // Solo usamos como pantallas tramos que realmente se construyen, sin
          // prolongar la fachada sobre huecos, patios o cambios de altura.
          if (outer && !covered && !passage?.cuts.has(i) && len*(hi-lo)>5 && height-base>3) {
            screens.push([ax+(bx-ax)*lo,az+(bz-az)*lo,ax+(bx-ax)*hi,az+(bz-az)*hi,base,height]);
          }
          if(style){
            let start=0;
            style.bays.forEach((count,k)=>{
              const tone=new THREE.Color(style.tones[k]);
              const end=start+count;
              const {floor,split:sill,levels}=parcels[k];
              if(floor>low)quad(roofs,base,floor,trim,0,0,start/bays,end/bays);
              quad(shops,floor>low?floor:base,sill,tone,floor>low?0:(base-low)/GROUND_FLOOR,(sill-floor)/GROUND_FLOOR,start/bays,end/bays);
              if(height>sill)quad(walls,sill,height,tone,0,levels,start/bays,end/bays);
              start=end;
            });
            continue;
          }
          const cut=outer && passage?.cuts.get(i);
          const pieces=covered?.outside.get(ring)[i];
          if(pieces){
            for(const [a,b] of pieces)quad(shops,base,sill,wall,(base-low)/GROUND_FLOOR,(sill-low)/GROUND_FLOOR,a,b);
          }else quad(shops, base, sill, wall, (base - low) / GROUND_FLOOR, (sill - low) / GROUND_FLOOR, cut?cut[0]:lo, cut?cut[1]:hi);
          if (height > sill) quad(walls, sill, height, wall, 0, (height - sill) / FLOOR, lo, hi);
        }
        if (free) {
          // La cornisa y los balcones se orientan hacia fuera de la fachada.
          let ox = uz;
          let oz = -ux;
          if (pointInRing((ax + bx) / 2 + ox * 0.15, (az + bz) / 2 + oz * 0.15, building.p)) {
            ox = -ox;
            oz = -oz;
          }
          const angle = Math.atan2(ox, oz);
          for (const { lo, hi, top: height } of lengths) {
            if (height - base < 2.0) continue;
            const x0 = ax + ux * len * lo, z0 = az + uz * len * lo;
            const x1 = ax + ux * len * hi, z1 = az + uz * len * hi;
            // Cornisa saliente bajo la azotea de cada parcela.
            const c = [[x0, z0], [x1, z1], [x0 + ox * 0.3, z0 + oz * 0.3], [x1 + ox * 0.3, z1 + oz * 0.3]];
            const a = height - 0.35, b = height + 0.25;
            for (const [k, y] of [[2, a], [3, a], [2, b], [2, b], [3, a], [3, b]]) roofs.vertex(c[k][0], y, c[k][1], trim);
            for (const y of [a, b]) for (const k of [0, 1, 2, 2, 1, 3]) roofs.vertex(c[k][0], y, c[k][1], trim);
            if(style){
              balconada(style,roofs,balconies,ax,az,ux,uz,ox,oz,len,split,height,parcels[0].step,parcels);
              continue;
            }
            const span = len * (hi - lo);
            if (!(BAY / 2 < span - 1 && split + FLOOR <= height)) continue;
            const street = world.nearestRoad((x0 + x1) / 2 + ox * 4, (z0 + z1) / 2 + oz * 4, 1);
            if (street && street.d < 7) {
              // Un balcón centrado en cada vano alterno, a la altura de cada forjado.
              for (let along = BAY / 2; along < span - 1; along += BAY * 2) {
                const x = x0 + ux * along, z = z0 + uz * along;
                for (let floor = 0; floor < 5 && split + (floor + 1) * FLOOR <= height; floor++) {
                  balconies.push({ x, y: split + floor * FLOOR + 0.1, z, angle });
                }
              }
            }
          }
        }
        u = next;
      }
    }
    // Tejado inclinado (dos o cuatro aguas) sobre la cornisa: la altura de la huella no cambia, la cumbrera sube encima de ella.
    // Sin patios ni cuevas; si la geometría no sale limpia, queda la azotea plana de siempre.
    const pitched = real && !shell && real[1] !== FLAT && !building.holes && !building.cave
      ? roofGeometry(building.p, real[1], (real[4] * Math.PI) / 180, real[5], freeEdges(world, building))
      : null;
    if (pitched) {
      for (let k = 0; k < pitched.roof.length; k += 3) roofs.vertex(pitched.roof[k], top + pitched.roof[k + 1], pitched.roof[k + 2], roof);
      for (let k = 0; k < pitched.skirt.length; k += 3) roofs.vertex(pitched.skirt[k], top + pitched.skirt[k + 1], pitched.skirt[k + 2], wall);
      building.roofRise = pitched.rise;
      return;
    }
    const outline = building.p.map(([x, z]) => new THREE.Vector2(x, z));
    const holes = (building.holes ?? []).map((ring) => ring.map(([x, z]) => new THREE.Vector2(x, z)));
    const all = [...outline, ...holes.flat()];
    for (const face of THREE.ShapeUtils.triangulateShape(outline, holes)) {
      if (shell) shellRoof(roofs, shell, face.map((i) => [all[i].x, all[i].y]), roof, wall);
      else for (const i of face) roofs.vertex(all[i].x, top, all[i].y, roof);
    }
  }

  const rail = balconyGeometry();
  const iron = new THREE.MeshLambertMaterial({ color: '#2c3033' });
  const facade = (map) => new THREE.MeshLambertMaterial({ vertexColors: true, map, side: THREE.DoubleSide });
  // Los escaparates y las ventanas pintadas llevan el detalle más suave que un muro liso.
  const ground = addStreetDetail(facade(stripTexture(groundFloor)), { wall: 0.55, floor: 0.6 });
  const upper = addStreetDetail(facade(stripTexture(upperFloor)), { wall: 0.8, floor: 0.6 });
  ground.emissive.set('#ffda9d');
  ground.emissiveIntensity=0;
  ground.emissiveMap=stripTexture((g,bay)=>{
    rect(g,'#000',0,0,128,128);
    if(bay!==0 && bay!==2)return;
    for(const x of [18,68]){
      const gradient=g.createLinearGradient(0,44,0,108);
      gradient.addColorStop(0,'#ffecbf');
      gradient.addColorStop(1,bay===0?'#874936':'#365366');
      rect(g,gradient,x,46,42,62);
      for(const y of [74,95]){
        rect(g,'#462c26',x,y,42,2);
        for(let i=0;i<4;i++){
          const h=5+((i*3+x+y)%9);
          rect(g,i%2?'#724333':'#392f36',x+3+10*i,y-h,6,h);
        }
      }
      rect(g,'#fffada',x+6,47,30,2);
    }
  });
  upper.emissive.set('#ffbb65');
  upper.emissiveIntensity = 0;
  upper.emissiveMap = stripTexture((g, bay) => {
    rect(g, '#000', 0, 0, 128, 128);
    // El canal verde dibuja la profundidad de la estancia y sus muebles.
    for (const x of [40,66]) {
      const curtain = bay === 3 && x === 40;
      const lit = bay === 0 || bay === 2;
      if (curtain) continue;
      if (bay !== 2) rect(g,'#f00',x,22,22,30);
      const top = bay === 2 ? 61 : 55;
      rect(g,lit ? '#ffb500' : '#f00',x,top,22,112-top);
      if (!lit) continue;
      rect(g,'#ffec00',x+3,top+3,18,32);
      rect(g,'#ff6700',x,97,22,15);
      if (x === 40) {
        rect(g,'#ff3400',43,91,16,13);
        rect(g,'#ff4900',48,81,2,10);
        rect(g,'#fffd00',44,76,10,7);
      } else {
        rect(g,'#ff5500',80,top,8,57);
        rect(g,'#ff8000',77,top,3,57);
      }
    }
  });
  upper.userData.windows = true;
  const flat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const dummy = new THREE.Object3D();
  function build(ids) {
    const shops = collector(), walls = collector(), roofs = collector(false), balconies = [];
    const signs=[],screens=[], ends=[[],[],[]];
    for (const n of ids) {
      append(n, shops, walls, roofs, balconies, screens, signs);
      ends[0].push(shops.count);
      ends[1].push(walls.count);
      ends[2].push(roofs.count);
    }
    const meshes = [shops.mesh(ground), walls.mesh(upper), roofs.mesh(flat)];
    const sector={screens,ends,meshes:meshes.slice()};
    // Los muros opacos escriben profundidad antes de sombrear el suelo
    // y los detalles de la calle que quedan detrás de ellos.
    meshes.forEach((mesh,i)=>{
      mesh.citySector=sector;
      mesh.cityLayer=i;
      mesh.renderOrder=-1;
      mesh.geometry.computeBoundingBox();
      mesh.cityBounds=mesh.geometry.boundingBox.clone().expandByScalar(.1);
    });
    meshes.push(...signs);
    if (!balconies.length) return meshes;
    const rails = new THREE.InstancedMesh(rail, iron, balconies.length);
    balconies.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.y = b.angle;
      dummy.updateMatrix();
      rails.setMatrixAt(i, dummy.matrix);
    });
    rails.computeBoundingBox();
    rails.cityBounds=rails.boundingBox.clone().expandByScalar(.1);
    return [...meshes, rails];
  }
  group.userData.windows = upper;
  group.userData.shopfronts = ground;
  const stream = streamBlocks(tiles.values(), build, group);
  stream.update(world.data.start, 320, Infinity);
  group.userData.blocks = stream;
}

// Las colisiones se consultan en world, incluso antes de dibujar cada barrio.
// Conservamos los materiales y la barandilla compartida al liberar las mallas.
// La zona prioritaria permanece en memoria en escritorio. En móvil se
// conserva una corona extra durante el regreso, sin fijar toda la ciudad.
export function streamBlocks(blocks, build, group, { prefetch = allowsPrefetch,
    compact = (globalThis.navigator?.deviceMemory??8)<=4 || globalThis.matchMedia?.('(pointer:coarse)').matches } = {}) {
  const queue = [];
  let lastX = Infinity, lastZ = Infinity, lastRadius, lastPrefetch;
  let dirX=0,dirZ=0;
  function release(block){
    for(const mesh of block.meshes){
      group.remove(mesh);
      if(mesh.isInstancedMesh)mesh.dispose();
      else mesh.geometry.dispose();
      if(mesh.userData?.beazaSign){mesh.material.map.dispose();mesh.material.dispose();}
    }
    block.meshes=null;
    dirty.delete(block);
  }
  const dirty=new Set();
  function invalidate(ids){
    for(const block of blocks)if(block.meshes && block.ids.some(n=>ids.has(n)))dirty.add(block);
  }
  function load(block) {
    if(block.meshes)release(block);
    dirty.delete(block);
    block.meshes = build(block.ids);
    for (const mesh of block.meshes) {
      mesh.castShadow = mesh.receiveShadow = true;
      if(mesh.citySector || mesh.isInstancedMesh || mesh.groundTile){
        mesh.updateMatrix();
        mesh.matrixAutoUpdate=false;
      }
    }
    group.userData.prepareBlock?.(block.meshes);
    if (block.meshes.length) group.add(...block.meshes);
  }
  // budget: bloques como máximo; ms: deja de levantar al pasar ese tiempo (siempre levanta uno si hay cola).
  // Los que quedan a menos de near (m) de la cámara se levantan aunque se pase el tiempo: tras un salto de la
  // cámara no se ve el mar por un hueco del suelo.
  function update(pos, radius, budget = 1, ms = Infinity, near = 0, speed = 0) {
    const anticipate = prefetch();
    const deltaX=pos.x-lastX,deltaZ=pos.z-lastZ;
    const moved=deltaX*deltaX+deltaZ*deltaZ;
    const turning=anticipate && moved>10**2 && deltaX*dirX+deltaZ*dirZ<.5*Math.sqrt(moved);
    if (lastRadius !== radius || lastPrefetch !== anticipate || turning || moved > 32**2) {
      // Tras un salto no hay trayectoria fiable. Se mantiene la prioridad
      // de todo el radio visible y se anticipan de 110 a 250 m fuera de él.
      const dx=pos.x-lastX, dz=pos.z-lastZ, travel=Math.hypot(dx,dz);
      const predict=anticipate && travel>0 && travel<150;
      const lead=110+Math.min(140,Math.abs(speed)*1.7);
      dirX=predict?dx/travel:0;
      dirZ=predict?dz/travel:0;
      const aheadX=pos.x+lead*dirX,aheadZ=pos.z+lead*dirZ;
      lastRadius = radius;
      lastPrefetch = anticipate;
      lastX = pos.x;
      lastZ = pos.z;
      queue.length = 0;
      // Mantener histéresis por delante y liberar antes las teselas ya rebasadas.
      const unloadDistance = (radius + (compact?350:460)) ** 2;
      const rearDistance = (radius + (compact?285:460)) ** 2;
      const loadDistance = (radius + 200) ** 2;
      for (const block of blocks) {
        block.distance = (block.x-pos.x)**2 + (block.z-pos.z)**2;
        const along=(block.x-pos.x)*dirX+(block.z-pos.z)*dirZ;
        const keep = block.pinned && (!compact || block.distance < (radius+520)**2);
        if (block.meshes && !keep && block.distance > (along<0?rearDistance:unloadDistance)) {
          release(block);
        }
        if (block.meshes) continue;
        if (block.distance < loadDistance) {
          const close=Math.max(near,200);
          block.order=block.distance;
          if(along>0 && block.distance>close*close)
            block.order=Math.max(close*close,block.distance-along*lead);
          queue.push(block);
        }
        else if (predict && (block.x-aheadX)**2+(block.z-aheadZ)**2 < loadDistance) {
          block.order=loadDistance+((block.x-aheadX)**2+(block.z-aheadZ)**2)*.25;
          queue.push(block);
        }
        else if (block.pinned && (!compact || block.distance < (radius+345)**2)) { block.order = loadDistance + block.distance; queue.push(block); }
      }
      queue.sort((a,b) => b.order-a.order);
    }
    if(!queue.length && budget>0 && dirty.size){
      for(const b of dirty)if(b.distance<(radius+220)**2)queue.push(b);
      queue.sort((a,b)=>b.distance-a.distance);
    }
    const start = performance.now();
    while (queue.length && budget-- > 0) {
      load(queue.pop());
      if (performance.now() - start > ms && !(queue.at(-1)?.order < near * near)) break;
    }
  }
  // Levanta ya todos los bloques fijos (para las pruebas y para medir).
  function loadPinned() {
    for (const block of blocks) if (block.pinned && !block.meshes) load(block);
    lastRadius = undefined;
  }
  return { invalidate, update, loadPinned, get pending() { return queue.length; }, get resident() { return blocks.reduce((count, block) => count + Number(Boolean(block.meshes)), 0); } };
}

function label(text) {
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d');
  const font = '600 44px system-ui, sans-serif';
  g.font = font;
  canvas.width = Math.ceil(g.measureText(text).width) + 40;
  canvas.height = 70;
  g.font = font;
  g.fillStyle = 'rgba(12,22,32,.82)';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#ffd966';
  g.textBaseline = 'middle';
  g.fillText(text, 20, 37);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  sprite.scale.set(canvas.width / 14, canvas.height / 14, 1);
  return sprite;
}

// Las carreteras conservan su presupuesto por fotograma. El relieve, mucho
// más ligero, debe cubrir la vista completa antes de dibujar, incluso tras un salto.
export function streamGround(roads, far, group) {
  function tiles(source) {
    if (!source) return [];
    return Array.from(source.tiles, ([key, ids]) => {
      const [tx, tz] = key.split(',').map(Number);
      return { x: (tx+.5)*TILE, z: (tz+.5)*TILE, pinned: prioritaria(tx*TILE,tz*TILE,TILE), ids };
    });
  }
  const streets = streamBlocks(tiles(roads), roads.build, group);
  const relief = streamBlocks(tiles(far), ids => far.build(ids), group);
  return {
    update(pos, radius, budget, ms, near, speed) {
      // 200 m de precarga del gestor + 200 m adicionales cubren la semidiagonal
      // del cuadro (283 m) y el umbral de desplazamiento de 32 m.
      relief.update(pos, radius + TILE/2, Infinity);
      streets.update(pos, radius, budget, ms, near, speed);
    },
    loadPinned() { relief.loadPinned(); streets.loadPinned(); },
    get pending() { return relief.pending + streets.pending; },
    get resident() { return relief.resident + streets.resident; },
    get reliefPending() { return relief.pending; },
    get reliefResident() { return relief.resident; },
  };
}

export function buildCity(world, replacesRoad, halfLane = (road) => road.w / 2, initialView) {
  const group = new THREE.Group();
  const roads = roadMeshes(world, replacesRoad, halfLane);
  buildingMeshes(world, group);
  group.userData.roads = roads.material;
  const terrain = terrainMesh(world);
  group.add(...terrain.meshes, ...chimneys(world));
  const stream = streamGround(roads, terrain.far, group);
  if (initialView) stream.update(initialView, 800, Infinity, 4, 500);
  else stream.loadPinned();
  group.userData.ground = stream;
  for (const mesh of group.children) mesh.receiveShadow = true;
  for (const mark of world.data.landmarks) {
    if (mark.label === false) continue;
    const sprite = label(mark.n);
    const ground = Math.max(world.heightAt(mark.x, mark.z), 0);
    sprite.position.set(mark.x, ground + 26, mark.z);
    group.add(sprite);
  }
  return group;
}

export function canopyGeometry(b,world,out,roof){
  const rings=[b.p,...(b.holes??[])];
  const level=Math.max(...rings.flat().map(([x,z])=>world.groundAt(x,z)))+4.7;
  const m=flatBatch(out),metal='#666e73';
  const [outline,...holes]=rings.map(r=>r.map(([x,z])=>new THREE.Vector2(x,z)));
  const faces=THREE.ShapeUtils.triangulateShape(outline,holes);
  const all=[...outline,...holes.flat()];
  for(const face of faces){
    for(const i of face)out.vertex(all[i].x,level,all[i].y,roof);
    for(const i of face.reverse())out.vertex(all[i].x,level-.32,all[i].y,roof);
  }
  for(const ring of rings){
    const posts=[];
    for(const [i,[x,z]] of ring.entries()){
      const [u,v]=ring[(i+1)%ring.length];
      m.tri([x,level,z],[u,level,v],[x,level-.32,z],metal);
      m.tri([u,level,v],[u,level-.32,v],[x,level-.32,z],metal);
      if(world.onRoad(x,z)||posts.some(([a,c])=>Math.hypot(x-a,z-c)<3))continue;
      posts.push([x,z]);
      beam(m,[x,world.groundAt(x,z)-.2,z],[x,level-.32,z],.14,metal);
    }
  }
}
