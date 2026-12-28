// Textura de detalle para las fachadas y aceras del paseo de Alfonso XIII, la Alameda de San Antón,
// la avenida Reina Victoria Eugenia y la calle Real. Los muros del juego son colores por vértice sin
// coordenadas de textura, así que el detalle se lee en coordenadas del mundo: grano del enlucido,
// manchas de humedad y chorreones de lluvia en los paramentos, y desgaste del pavimento en el suelo.
// En el centro, el frente portuario y esas cuatro calles: una máscara de 4 m por texel, calculada una vez al cargar,
// guarda la distancia a sus ejes y el efecto se apaga entre 40 y 58 m. El sombreador no recorre tramos.
import {physicalSurface} from './materiales-pbr.js';
import {baked,indirectLight} from './baked-light.js';
import * as THREE from '../vendor/three.module.js';

export const DETAIL_STREETS = [
  { name: 'Paseo de Alfonso XIII' },
  { name: 'Alameda de San Antón' },
  { name: 'Avenida Reina Victoria Eugenia' },
  // Solo el tramo del centro: en los barrios y pedanías hay otras calles Real.
  { name: 'Calle Real', bounds: [-700, -660, -20, 180] },
];
const NEAR = 40, FAR = 58, CELL = 4;

const uniforms = {
  uDetailMap: { value: null },
  uDetailMask: { value: null },
  // x0, z0, ancho y fondo de la máscara en metros.
  uDetailArea: { value: new THREE.Vector4(0, 0, 1, 1) },
};

// Ruido de valor periódico (se repite cada 128 texeles sin costura). Cada canal tiene su escala:
// r grano fino, g manchas grandes, b columnas para los chorreones, a moteado.
function periodicNoise(size, cells, seed) {
  const lattice = new Float32Array(cells * cells);
  let s = seed;
  for (let i = 0; i < lattice.length; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    lattice[i] = s / 4294967296;
  }
  const at = (i, j) => lattice[((j % cells + cells) % cells) * cells + ((i % cells + cells) % cells)];
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const fx = x * cells / size, fy = y * cells / size;
      const i = Math.floor(fx), j = Math.floor(fy);
      const u = fx - i, v = fy - j;
      const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
      const top = at(i, j) * (1 - su) + at(i + 1, j) * su;
      const bottom = at(i, j + 1) * (1 - su) + at(i + 1, j + 1) * su;
      out[y * size + x] = top * (1 - sv) + bottom * sv;
    }
  }
  return out;
}

export function detailTexture() {
  if (uniforms.uDetailMap.value) return uniforms.uDetailMap.value;
  const size = 128;
  const octaves = (list) => {
    const sum = new Float32Array(size * size);
    let total = 0;
    for (const [cells, weight, seed] of list) {
      const layer = periodicNoise(size, cells, seed);
      for (let i = 0; i < sum.length; i++) sum[i] += layer[i] * weight;
      total += weight;
    }
    return sum.map((v) => v / total);
  };
  const fine = octaves([[64, 1, 11], [32, 0.6, 12], [16, 0.3, 13]]);
  const blot = octaves([[4, 1, 21], [8, 0.55, 22], [16, 0.25, 23]]);
  const streak = octaves([[32, 1, 31], [64, 0.4, 32]]);
  const speck = periodicNoise(size, 128, 41);
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    pixels[i * 4] = Math.round(fine[i] * 255);
    pixels[i * 4 + 1] = Math.round(blot[i] * 255);
    pixels[i * 4 + 2] = Math.round(streak[i] * 255);
    pixels[i * 4 + 3] = Math.round(speck[i] * 255);
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  uniforms.uDetailMap.value = texture;
  return texture;
}

export function detailSegments(data) {
  const segments = [];
  for (const { name, bounds } of DETAIL_STREETS) {
    for (const road of data.roads) {
      if (road.n !== name || road.k === 'cycleway' || road.k === 'footway') continue;
      if (bounds && !road.p.every(([x, z]) => x > bounds[0] && x < bounds[2] && z > bounds[1] && z < bounds[3])) continue;
      for (let i = 1; i < road.p.length; i++) segments.push([...road.p[i - 1], ...road.p[i]]);
    }
  }
  return segments;
}

// Máscara: 255 junto a las calles, 0 a partir de FAR metros. Cada tramo solo recorre los texeles de su entorno.
export function detailMask(segments) {
  const xs = segments.flatMap((s) => [s[0], s[2]]), zs = segments.flatMap((s) => [s[1], s[3]]);
  const x0 = Math.floor((Math.min(...xs) - FAR - CELL) / CELL) * CELL;
  const z0 = Math.floor((Math.min(...zs) - FAR - CELL) / CELL) * CELL;
  const nx = Math.ceil((Math.max(...xs) + FAR + CELL - x0) / CELL);
  const nz = Math.ceil((Math.max(...zs) + FAR + CELL - z0) / CELL);
  const distance = new Float32Array(nx * nz).fill(Infinity);
  for (const [ax, az, bx, bz] of segments) {
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-6;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - FAR - x0) / CELL));
    const i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + FAR - x0) / CELL));
    const j0 = Math.max(0, Math.floor((Math.min(az, bz) - FAR - z0) / CELL));
    const j1 = Math.min(nz - 1, Math.ceil((Math.max(az, bz) + FAR - z0) / CELL));
    for (let j = j0; j <= j1; j++) {
      const z = z0 + (j + 0.5) * CELL;
      for (let i = i0; i <= i1; i++) {
        const x = x0 + (i + 0.5) * CELL;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
        const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
        const k = j * nx + i;
        if (d < distance[k]) distance[k] = d;
      }
    }
  }
  const data = new Uint8Array(nx * nz);
  for (let k = 0; k < data.length; k++) {
    const u = Math.min(1, Math.max(0, (distance[k] - NEAR) / (FAR - NEAR)));
    data[k] = Math.round(255 * (1 - u * u * (3 - 2 * u)));
  }
  return { data, x0, z0, nx, nz };
}

export function prepareStreetDetail(data) {
  const segments = detailSegments(data);
  detailTexture();
  if (!segments.length) return null;
  // Bandas contiguas en la misma máscara, sin añadir texturas ni mallas.
  for(const [x0,z0,x1,z1] of [[-360,-655,570,140],[-285,155,720,330],[755,205,1110,460]]){
    for(let z=z0;z<=z1;z+=68)segments.push([x0,z,x1,z]);
    segments.push([x0,z1,x1,z1]);
  }
  const mask = detailMask(segments);
  const texture = new THREE.DataTexture(mask.data, mask.nx, mask.nz, THREE.RedFormat, THREE.UnsignedByteType);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  uniforms.uDetailMask.value?.dispose?.();
  uniforms.uDetailMask.value = texture;
  uniforms.uDetailArea.value.set(mask.x0, mask.z0, mask.nx * CELL, mask.nz * CELL);
  return mask;
}

export const detailAt = (mask, x, z) => {
  const i = Math.floor((x - mask.x0) / CELL), j = Math.floor((z - mask.z0) / CELL);
  if (i < 0 || j < 0 || i >= mask.nx || j >= mask.nz) return 0;
  return mask.data[j * mask.nx + i] / 255;
};

const VERTEX_HEAD = `
varying vec3 vDetailPos;
varying vec3 vDetailN;`;

const VERTEX_BODY = `
  vDetailPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vDetailN = normalize(mat3(modelMatrix) * objectNormal);`;

const FRAGMENT_HEAD = `
uniform sampler2D uBaked;
uniform float uBakedStrength;
uniform sampler2D uDetailMap;
uniform sampler2D uDetailMask;
uniform vec4 uDetailArea;
varying vec3 vDetailPos;
varying vec3 vDetailN;
float streetDetail(float wall, float floorAmount) {
  // Los detalles de unos centímetros se funden antes de llegar al horizonte.
  vec3 eyeDelta = cameraPosition - vDetailPos;
  float fade = 1.0 - smoothstep(22500.0, 90000.0, dot(eyeDelta,eyeDelta));
  if (fade <= 0.0) return 1.0;
  vec2 maskUv = (vDetailPos.xz - uDetailArea.xy) / uDetailArea.zw;
  if (any(lessThan(maskUv, vec2(0.0))) || any(greaterThan(maskUv, vec2(1.0)))) return 1.0;
  float vDetailMask = fade * texture2D(uDetailMask, maskUv).r;
  if (vDetailMask < 0.01) return 1.0;
  vec3 n = abs(vDetailN);
  vec3 p = vDetailPos;
  if (n.y > 0.7) {
    // Suelo: desgaste a manchas, juntas sucias y algún chicle o mancha oscura suelta.
    vec4 a = texture2D(uDetailMap, p.xz * 0.43);
    vec4 b = texture2D(uDetailMap, p.xz * 0.023 + 0.37);
    float spots = smoothstep(0.78, 0.92, texture2D(uDetailMap, p.xz * 0.61).a);
    return 1.0 + vDetailMask * floorAmount * ((a.r - 0.5) * 0.26 + (b.g - 0.5) * 0.34 - spots * 0.16);
  }
  // Paramento: proyección sobre el plano más de frente.
  vec2 uv = n.x > n.z ? p.zy : p.xy;
  vec4 grain = texture2D(uDetailMap, uv * 1.1);
  vec4 blot = texture2D(uDetailMap, uv * vec2(0.027, 0.041) + 0.61);
  float streaks = texture2D(uDetailMap, vec2(uv.x * 0.23, uv.y * 0.013)).b;
  float rain = smoothstep(0.52, 0.84, streaks) * (0.5 + 0.5 * blot.r);
  return 1.0 + vDetailMask * wall * ((grain.r - 0.5) * 0.24 + (grain.a - 0.5) * 0.08 +
    (blot.g - 0.5) * 0.30 - rain * 0.17);
}`;

// wall y floorAmount gradúan el efecto: los escaparates y las persianas de city.js lo llevan más suave.
// El árido queda visible también fuera de la máscara del centro.
const aggregate = `
  vec2 groundUV = vDetailPos.xz;
  vec3 roadDelta = cameraPosition - vDetailPos;
  float roadNear = 1.-smoothstep(400.,6400.,dot(roadDelta,roadDelta));
  if (roadNear > .001 && abs(vDetailN.y) > .7) {
    vec4 chips = texture2D(uDetailMap,groundUV*.92);
    vec4 wear = texture2D(uDetailMap,groundUV*.068+chips.r*.013);
    float tar = smoothstep(.60,.78,wear.g);
    float rough = (chips.a-.5)*.49+(chips.r-.5)*.31+(wear.r-.5)*.18;
    diffuseColor.rgb *= 1.+roadNear*(rough-.12*tar);
  }`;

export function addStreetDetail(material, { wall = 1, floor = 1, finish='' } = {}) {
  detailTexture();
  const previous = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    previous?.call(material, shader, renderer);
    Object.assign(shader.uniforms, uniforms, baked);
    physicalSurface(shader,finish==='road'?'calzada':finish==='stone'?'losa':'revoco');
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>${VERTEX_HEAD}`)
      .replace('#include <project_vertex>', `#include <project_vertex>${VERTEX_BODY}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${FRAGMENT_HEAD}`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n'+indirectLight)
      .replace('#include <color_fragment>',
        `#include <color_fragment>\n  diffuseColor.rgb *= streetDetail(${wall.toFixed(2)}, ${floor.toFixed(2)});\n${finish==="road"?aggregate:""}`);
  };
  const key = material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey = () => `${key ? key() : ''}|detalle-calles-${wall}-${floor}-${finish}`;
  material.userData.streetDetail = { wall, floor };
  return material;
}
