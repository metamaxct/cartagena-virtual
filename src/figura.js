// La figura de toda la gente de la calle: cuerpos redondeados, peinados, faldas, bolsos y chaquetas con una sola geometría por pieza.
// La variedad sale del sombreador: cada persona trae sus colores y qué piezas lleva, sin más llamadas de dibujo.
import * as THREE from '../vendor/three.module.js';
import { instances } from './traffic.js';
import { umbrellasOpen } from './paraguas.js';

export const CADERA = 0.85, HOMBRO = 1.41;
const { PI, sin, cos } = Math;
// Qué color toma cada vértice: el de la instancia (camisa, piel de la cabeza o pantalón), otro de la persona o el suyo propio.
const PROPIO = 0, INSTANCIA = 1, PIEL = 2, PANTALON = 3, PELO = 4;
// En qué personas se ve: 0, en todas.
const NUCA = 9, CASCO = 10, FALDA = 1, MOCHILA = 2, BOLSO = 3, CHAQUETA = 4, CORTO = 11, MELENA = 12, MONO = 13, GORRA = 14, CANAS = 15;

// ---------- geometría ----------
class Pieza {
  constructor() { this.p = []; this.i = []; this.c = []; this.m = []; this.k = new THREE.Color(); }
  /** Tubo de anillos elípticos a lo largo de puntos [x, y, z, radio en x, radio en el otro eje] */
  tubo(puntos, seg, { color = '#ffffff', tinte = PROPIO, si = 0, brazo = 0, tapa = true } = {}) {
    const base = this.p.length / 3, n = puntos.length; this.k.set(color);
    puntos.forEach(([x, y, z, rx, rz = rx], j) => {
      const a = puntos[Math.max(0, j - 1)], b = puntos[Math.min(n - 1, j + 1)], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dy, dz) || 1;
      for (let s = 0; s < seg; s++) { const g = (s / seg) * 2 * PI, u = cos(g) * rx, v = sin(g) * rz; this.punto(x + u, y - (dz / l) * v * Math.sign(dy || 1), z + (Math.abs(dy) / l) * v, tinte, si, brazo); }
    });
    const abajo = puntos[n - 1][1] < puntos[0][1];
    for (let j = 0; j + 1 < n; j++) for (let s = 0; s < seg; s++) { const a = base + j * seg + s, b = base + j * seg + ((s + 1) % seg), c = a + seg, d = b + seg; this.i.push(...(abajo ? [a, b, c, b, d, c] : [a, c, b, b, c, d])); }
    if (tapa) for (const j of [0, n - 1]) { const [x, y, z] = puntos[j], m = this.p.length / 3; this.punto(x, y, z, tinte, si, brazo); for (let s = 0; s < seg; s++) { const a = base + j * seg + s, b = base + j * seg + ((s + 1) % seg); this.i.push(...((j === 0) === abajo ? [m, b, a] : [m, a, b])); } }
    return this;
  }
  punto(x, y, z, tinte, si, brazo) { this.p.push(x, y, z); this.c.push(this.k.r, this.k.g, this.k.b); this.m.push(tinte, si, brazo); }
  bulto(x, y, z, rx, ry, rz, op, seg = 7, alto = 4) { const P = []; for (let j = 0; j <= alto; j++) { const a = (j / alto) * PI, r = Math.max(0.02, sin(a)); P.push([x, y + cos(a) * ry, z, rx * r, rz * r]); } return this.tubo(P, seg, op); }
  geometria() {
    const g = new THREE.BufferGeometry(); g.setIndex(this.i); const at = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    at('position', this.p, 3); at('color', this.c, 3); at('marca', this.m, 3); g.computeVertexNormals(); return g;
  }
}
// Del hombro a la mano, con el codo un poco doblado. Cada gesto: codo [y, z] y mano [y, z, x].
const GESTOS = {
  andar: [[1.14, -0.025], [0.87, 0.055, 0.212]], sentado: [[1.16, -0.02], [0.985, 0.24, 0.17]],
  delante: [[1.17, 0.05], [1.2, 0.33, 0.212]], foto: [[1.2, 0.16], [1.42, 0.36, 0.1]],
};
function brazo(P, s, gesto = 'andar') {
  const [codo, mano] = GESTOS[gesto === 'caña' ? (s > 0 ? 'delante' : 'andar') : gesto], x = s * 0.212, o = { brazo: s };
  const m = (a, b, k) => a + (b - a) * k, en = (k, rx, rz) => [m(x, s * mano[2], k), m(codo[0], mano[0], k), m(codo[1], mano[1], k), rx, rz];
  P.tubo([[s * 0.16, 1.44, -0.004, 0.02, 0.05], [s * 0.185, 1.412, -0.002, 0.04, 0.058], [s * 0.207, 1.365, 0, 0.048, 0.058], [x, 1.29, -0.006, 0.05, 0.055], [x, codo[0], codo[1], 0.043, 0.047], en(0.25, 0.043, 0.045)], 7, { ...o, tinte: INSTANCIA });
  P.tubo([en(0.16, 0.036, 0.038), en(0.85, 0.026, 0.028)], 6, { ...o, tinte: PIEL, tapa: false });
  P.tubo([en(0.82, 0.024, 0.026), en(1, 0.027, 0.042), en(1.26, 0.016, 0.026)], 6, { ...o, tinte: PIEL });
}
export function torsoGeo(gesto) {
  const P = new Pieza();
  P.tubo([[0, 1.475, -0.012, 0.062, 0.06], [0, 1.44, -0.01, 0.13, 0.082], [0, 1.4, -0.006, 0.182, 0.1], [0, 1.27, 0.004, 0.18, 0.116], [0, 1.12, 0.004, 0.158, 0.106], [0, 1.0, 0, 0.158, 0.106], [0, 0.88, -0.004, 0.174, 0.12], [0, 0.8, -0.004, 0.172, 0.118]], 10, { tinte: INSTANCIA });
  brazo(P, 1, gesto); brazo(P, -1, gesto);
  // falda por la rodilla; en quien va sentado cae sobre los muslos
  if (gesto === 'sentado') P.tubo([[0, 0.98, 0, 0.166, 0.115], [0, 0.86, 0.03, 0.2, 0.16], [0, 0.755, 0.12, 0.215, 0.24]], 10, { tinte: PANTALON, si: FALDA, tapa: false });
  else P.tubo([[0, 1.0, 0, 0.164, 0.112], [0, 0.88, -0.002, 0.19, 0.136], [0, 0.7, 0, 0.215, 0.18], [0, 0.5, 0, 0.235, 0.215]], 10, { tinte: PANTALON, si: FALDA });
  P.tubo([[0, 1.445, -0.012, 0.142, 0.094], [0, 1.39, -0.008, 0.194, 0.114], [0, 1.25, 0, 0.193, 0.13], [0, 1.08, 0, 0.174, 0.12], [0, 0.9, -0.004, 0.19, 0.134], [0, 0.765, -0.004, 0.193, 0.138]], 10, { tinte: INSTANCIA, si: CHAQUETA, tapa: false });
  P.tubo([[0, 1.45, 0.076, 0.062, 0.02], [0, 1.38, 0.1, 0.05, 0.018], [0, 1.22, 0.122, 0.018, 0.012], [0, 1.1, 0.114, 0.006, 0.008]], 7, { color: '#e8e2d6', si: CHAQUETA });
  P.tubo([[0, 1.42, -0.15, 0.09, 0.05], [0, 1.36, -0.175, 0.135, 0.08], [0, 1.14, -0.185, 0.14, 0.09], [0, 1.03, -0.17, 0.12, 0.065]], 8, { color: '#5c4a3a', si: MOCHILA });
  for (const s of [-1, 1]) P.tubo([[s * 0.115, 1.45, -0.09, 0.018, 0.012], [s * 0.12, 1.452, 0.055, 0.018, 0.012], [s * 0.118, 1.2, 0.122, 0.018, 0.01], [s * 0.125, 1.08, 0.08, 0.016, 0.01]], 4, { color: '#4a3b2e', si: MOCHILA });
  P.tubo([[-0.305, 1.02, 0, 0.02, 0.07], [-0.315, 0.97, 0, 0.042, 0.125], [-0.315, 0.8, 0, 0.045, 0.14], [-0.31, 0.77, 0, 0.03, 0.12]], 8, { color: '#6e3f2a', si: BOLSO });
  P.tubo([[-0.2, 1.462, 0, 0.01, 0.02], [-0.276, 1.4, 0, 0.01, 0.02], [-0.3, 1.0, 0, 0.01, 0.02]], 4, { color: '#5a3322', si: BOLSO, tapa: false });
  return P.geometria();
}
export function cabezaGeo() {
  const P = new Pieza(), piel = { tinte: INSTANCIA }, pelo = (si) => ({ tinte: PELO, si });
  P.tubo([[0, 1.53, 0.004, 0.047, 0.05], [0, 1.44, -0.008, 0.055, 0.058]], 7, { ...piel, tapa: false });
  P.tubo([[0, 1.742, -0.005, 0.02, 0.025], [0, 1.722, -0.004, 0.056, 0.068], [0, 1.675, 0, 0.074, 0.092], [0, 1.615, 0.003, 0.074, 0.094], [0, 1.555, 0.012, 0.06, 0.08], [0, 1.515, 0.03, 0.032, 0.045]], 10, piel);
  P.tubo([[0, 1.632, 0.088, 0.009, 0.01], [0, 1.592, 0.106, 0.015, 0.014], [0, 1.583, 0.092, 0.012, 0.01]], 5, piel);
  for (const s of [-1, 1]) {
    P.bulto(s * 0.075, 1.612, -0.006, 0.012, 0.026, 0.017, piel, 5, 3);
    P.bulto(s * 0.03, 1.627, 0.083, 0.0125, 0.0075, 0.009, { color: '#f0ebe4' }, 5, 2); P.bulto(s * 0.03, 1.627, 0.0885, 0.0065, 0.0072, 0.006, { color: '#2a2220' }, 5, 2);
    P.bulto(s * 0.031, 1.646, 0.085, 0.017, 0.0042, 0.008, { tinte: PELO }, 5, 2);
  }
  P.bulto(0, 1.556, 0.086, 0.021, 0.0055, 0.01, { color: '#a4564b' }, 6, 2);
  // el casquete vale para todos los peinados; la gorra trae el suyo
  P.tubo([[0, 1.768, -0.014, 0.022, 0.03], [0, 1.748, -0.014, 0.064, 0.078], [0, 1.7, -0.018, 0.085, 0.098], [0, 1.655, -0.032, 0.0845, 0.086]], 10, pelo(CASCO));
  P.tubo([[0, 1.68, -0.036, 0.082, 0.072], [0, 1.6, -0.043, 0.071, 0.058], [0, 1.55, -0.04, 0.052, 0.04]], 9, pelo(NUCA));
  P.tubo([[0, 1.68, -0.04, 0.086, 0.074], [0, 1.58, -0.055, 0.09, 0.062], [0, 1.47, -0.075, 0.092, 0.044], [0, 1.375, -0.112, 0.08, 0.022]], 9, pelo(MELENA));
  P.bulto(0, 1.735, -0.105, 0.045, 0.042, 0.04, pelo(MONO), 7, 4);
  P.tubo([[0, 1.77, -0.01, 0.03, 0.035], [0, 1.755, -0.01, 0.068, 0.082], [0, 1.69, -0.008, 0.086, 0.103], [0, 1.672, -0.006, 0.086, 0.103]], 10, { tinte: PANTALON, si: GORRA });
  P.tubo([[0, 1.69, 0.085, 0.066, 0.02], [0, 1.678, 0.135, 0.058, 0.012], [0, 1.67, 0.168, 0.034, 0.008]], 7, { tinte: PANTALON, si: GORRA });
  P.tubo([[0, 1.67, -0.036, 0.08, 0.07], [0, 1.6, -0.043, 0.07, 0.056], [0, 1.56, -0.04, 0.052, 0.04]], 9, pelo(GORRA));
  return P.geometria();
}
// Colgada de la cadera (y = 0) para girar desde ahí; la rodilla se dobla en el sombreador.
export function piernaGeo() {
  const P = new Pieza();
  P.tubo([[0, 0.03, 0, 0.06, 0.075], [0, -0.06, 0, 0.082, 0.096], [0, -0.24, 0.004, 0.072, 0.084], [0, -0.41, 0.006, 0.055, 0.062], [0, -0.54, -0.006, 0.053, 0.06], [0, -0.7, -0.004, 0.043, 0.047], [0, -0.79, 0, 0.044, 0.048]], 8, { tinte: INSTANCIA });
  P.tubo([[0, -0.755, -0.012, 0.036, 0.04], [0, -0.79, 0.008, 0.044, 0.078], [0, -0.825, 0.045, 0.05, 0.122], [0, -0.85, 0.045, 0.05, 0.126]], 9, { color: '#3b3634' });
  return P.geometria();
}
export function sentadoGeo() {
  const P = new Pieza();
  for (const s of [-1, 1]) {
    P.tubo([[s * 0.09, 0.59, -0.07, 0.08, 0.07], [s * 0.095, 0.59, 0.05, 0.08, 0.078], [s * 0.1, 0.58, 0.3, 0.062, 0.066], [s * 0.1, 0.55, 0.405, 0.054, 0.058]], 8, { tinte: INSTANCIA });
    P.tubo([[s * 0.1, 0.585, 0.4, 0.05, 0.05], [s * 0.1, 0.49, 0.425, 0.053, 0.057], [s * 0.1, 0.2, 0.42, 0.044, 0.048], [s * 0.1, 0.075, 0.42, 0.043, 0.047]], 8, { tinte: INSTANCIA });
    P.tubo([[s * 0.1, 0.1, 0.408, 0.036, 0.04], [s * 0.1, 0.06, 0.43, 0.044, 0.08], [s * 0.1, 0.025, 0.465, 0.05, 0.12], [s * 0.1, 0, 0.465, 0.05, 0.124]], 9, { color: '#3b3634' });
  }
  return P.geometria();
}

// Perro de paseo mirando a +z, con el collar en (0, 0.56, 0.2). Las patas las mueve quien lo usa.
export function perroGeo() {
  const P = new Pieza(), pelo = { color: '#96623b' }, o = { color: '#6d4327' };
  P.tubo([[0, 0.4, -0.3, 0.06, 0.07], [0, 0.4, -0.24, 0.1, 0.11], [0, 0.4, -0.08, 0.1, 0.105], [0, 0.4, 0.12, 0.115, 0.13], [0, 0.43, 0.22, 0.085, 0.1], [0, 0.52, 0.27, 0.06, 0.07], [0, 0.59, 0.31, 0.062, 0.066]], 9, pelo);
  P.bulto(0, 0.625, 0.34, 0.072, 0.07, 0.09, pelo, 9, 5); P.tubo([[0, 0.61, 0.38, 0.045, 0.045], [0, 0.598, 0.47, 0.034, 0.034], [0, 0.6, 0.5, 0.02, 0.02]], 7, pelo); P.bulto(0, 0.612, 0.5, 0.018, 0.015, 0.014, { color: '#1d1716' }, 6, 3);
  for (const s of [-1, 1]) { P.tubo([[s * 0.05, 0.685, 0.33, 0.026, 0.012], [s * 0.078, 0.64, 0.325, 0.03, 0.013], [s * 0.084, 0.58, 0.33, 0.014, 0.01]], 5, o); P.bulto(s * 0.04, 0.645, 0.405, 0.01, 0.01, 0.008, { color: '#1d1716' }, 5, 2); }
  P.tubo([[0, 0.45, -0.28, 0.028, 0.028], [0, 0.55, -0.38, 0.022, 0.022], [0, 0.66, -0.41, 0.01, 0.01]], 6, pelo);
  P.tubo([[0, 0.5, 0.275, 0.072, 0.03], [0, 0.545, 0.29, 0.068, 0.03]], 9, { color: '#7a2d2d', tapa: false });
  return P.geometria();
}

// ---------- sombreador ----------
// WebGL garantiza 16 atributos y las instancias gastan ya nueve: aquí van empaquetados en cuatro.
// tonos: piel, pantalón y pelo como enteros RGB; lleva.w: a partir de qué lluvia abre el paraguas.
const CABEZA = `attribute vec3 marca, tonos; attribute vec4 lleva; attribute vec2 gesto; uniform float rainOpen;
#define tinte marca.x
#define si marca.y
#define brazo marca.z
#define reluctance lleva.w
vec3 cvTono(float n){ return pow(vec3(floor(n/65536.), mod(floor(n/256.),256.), mod(n,256.))/255., vec3(2.2)); }
bool puesta(float q){ if (q > 8.5 && q < 10.5) return lleva.z > 10.5 && abs(lleva.z-14.) > .5 && (q > 9.5 || abs(lleva.z-12.) > .5); return q < .5 || abs(q-lleva.x) < .5 || abs(q-lleva.y) < .5 || abs(q-lleva.z) < .5; }
float abierto(){ return min(1., smoothstep(reluctance, reluctance + .2, rainOpen) * 3.); }\n`;
const COLOR = `#include <color_vertex>
#ifdef USE_INSTANCING_COLOR
  vColor.xyz = tinte < .5 ? color : tinte < 1.5 ? instanceColor.xyz : cvTono(tinte < 2.5 ? tonos.x : tinte < 3.5 ? tonos.y : tonos.z);
#endif`;
const GIRA = `mat2 cvGira(float a){ return mat2(cos(a), sin(a), -sin(a), cos(a)); }\n`;
const lluvia = { get value() { return umbrellasOpen(); } };
function viste(mesh, clase) {
  const n = mesh.instanceMatrix.count, g = mesh.geometry, at = (k, t) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * t), t); g.setAttribute(k, a); return a; };
  const A = { tonos: at('tonos', 3), lleva: at('lleva', 4), gesto: at('gesto', 2) };
  for (let i = 0; i < n; i++) A.lleva.setW(i, 9); A.gesto.setUsage(THREE.DynamicDrawUsage);
  const giro = clase === 'torso' ? `if (brazo != 0.) { float a = brazo * gesto.x * .82; NOMBRE; if (brazo > 0.) LLUVIA; } else if (abs(si-1.) < .5 && position.y < .9) { ESTIRA }`
    : clase === 'pierna' ? `if (position.y < -.41) { NOMBRE }` : '';
  mesh.material.onBeforeCompile = (s) => {
    s.uniforms.rainOpen = lluvia;
    const pos = giro.replace('float a = brazo * gesto.x * .82; NOMBRE', `transformed.yz = vec2(${HOMBRO}, 0.) + cvGira(brazo * gesto.x * .82) * (transformed.yz - vec2(${HOMBRO}, 0.))`).replace('LLUVIA', `transformed = mix(transformed, vec3(.2, 1.39, 0.), abierto())`).replace('ESTIRA', 'transformed.z *= 1. + abs(gesto.x) * .75 * (.9 - position.y);').replace('NOMBRE', 'transformed.yz = vec2(-.41, 0.) + cvGira(gesto.y) * (transformed.yz - vec2(-.41, 0.));');
    const nor = clase === 'torso' ? 'if (brazo != 0.) objectNormal.yz = cvGira(brazo * gesto.x * .82) * objectNormal.yz;' : clase === 'pierna' ? 'if (position.y < -.41) objectNormal.yz = cvGira(gesto.y) * objectNormal.yz;' : '';
    s.vertexShader = CABEZA + GIRA + s.vertexShader.replace('#include <color_vertex>', COLOR).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${nor}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${pos}\nif (!puesta(si)) transformed = vec3(0., 1.3, 0.);`);
  };
  mesh.material.customProgramCacheKey = () => 'figura-' + clase;
  return A;
}

// ---------- personas ----------
const CAMISAS = ['#c8463c', '#2f6f9f', '#d8ae45', '#3d8b5f', '#eeeae0', '#6f5486', '#cf7a3a', '#445064', '#c9778a', '#6aa3a3', '#dfe3e6', '#27323f', '#8c9a74', '#b9a58a', '#f4f1ea', '#7d2f36'];
const ABRIGOS = ['#2e3a4a', '#4a3f38', '#59635a', '#6e2f33', '#8c7a62', '#2f4a3f', '#3b3b42'];
const PIELES = ['#f2cfac', '#e6bb93', '#d9a77c', '#b57c58', '#8e593c', '#603d2e'];
const ROPA = ['#364153', '#6f6250', '#292d34', '#5e6b60', '#51586a', '#8a6d54', '#3f5a7d', '#23262b', '#a2977f'];
const PELOS = ['#2a201b', '#3d2a1f', '#5b3d28', '#7a5533', '#1d1918', '#b08a55', '#8a4a2c'];
const azar = (n, k) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const elige = (lista, n, k) => lista[Math.floor(azar(n, k) * lista.length)];
/** Ropa, pelo y accesorios de la persona n. Siempre igual para el mismo número. */
export function persona(n) {
  const m = azar(n, 1), pelo = m < 0.5 ? (azar(n, 2) < 0.68 ? CORTO : azar(n, 2) < 0.8 ? GORRA : azar(n, 2) < 0.94 ? CANAS : 0) : azar(n, 2) < 0.62 ? MELENA : azar(n, 2) < 0.9 ? MONO : CANAS;
  const falda = m >= 0.5 && azar(n, 3) < 0.4, carga = azar(n, 4), chaqueta = !falda && azar(n, 5) < 0.3;
  return { camisa: elige(chaqueta ? ABRIGOS : CAMISAS, n, 6), piel: PIELES[Math.floor(azar(n, 7) ** 1.5 * PIELES.length)], pantalon: elige(ROPA, n, 8), pelo: pelo === CANAS ? '#b9b4ac' : elige(PELOS, n, 9), lleva: [falda ? FALDA : chaqueta ? CHAQUETA : 0, carga < 0.2 ? MOCHILA : carga < 0.45 && m >= 0.5 ? BOLSO : 0, pelo], falda, alto: 0.93 + azar(n, 10) * 0.12 - (m >= 0.5 ? 0.04 : 0), ancho: 0.94 + azar(n, 11) * 0.16 };
}
const K = new THREE.Color();
const entero = (c) => K.set(c).getHex();
/** Desde qué lluvia recoge cada persona el brazo del paraguas (createUmbrellas().reluctance). */
export function mojadas(datos, r) { for (let i = 0; i < datos.lleva.count; i++) datos.lleva.setW(i, r[i]); datos.lleva.needsUpdate = true; }

/** Las tres mallas de un grupo de gente (tronco, cabeza y piernas) con sus datos por persona. */
export function crearFiguras(cuantas, { gesto, pose = true } = {}) {
  const torso = instances(torsoGeo(gesto), cuantas), cabeza = instances(cabezaGeo(), cuantas), piernas = instances(piernaGeo(), cuantas * 2);
  if (pose) cabeza.instanceMatrix = torso.instanceMatrix; // misma pose, colores distintos
  const T = viste(torso, 'torso'), C = viste(cabeza, 'cabeza'), P = viste(piernas, 'pierna');
  return {
    torso, cabeza, piernas,
    viste(i, q) { visteUna(torso, T, i, q); visteUna(cabeza, C, i, q, q.piel); for (const k of [0, 1]) visteUna(piernas, P, i * 2 + k, q, q.falda ? q.piel : q.pantalon); },
    /** ciclo: fase del paso; amplio: 0 parado … 0,55 andando, más si corre. Devuelve el giro de la pierna izquierda. */
    paso(i, ciclo, amplio) {
      const a = sin(ciclo) * amplio, d = cos(ciclo); T.gesto.setX(i, a); T.gesto.needsUpdate = true;
      P.gesto.setY(i * 2, Math.max(0, -d) * amplio * 1.5); P.gesto.setY(i * 2 + 1, Math.max(0, d) * amplio * 1.5); P.gesto.needsUpdate = true; return a;
    },
    mojadas(r) { mojadas(T, r); },
  };
}
function visteUna(mesh, A, i, q, propio = q.camisa) { mesh.setColorAt(i, K.set(propio)); mesh.instanceColor.needsUpdate = true; A.tonos.setXYZ(i, entero(q.piel), entero(q.pantalon), entero(q.pelo)); A.tonos.needsUpdate = true; A.lleva.setXYZ(i, ...q.lleva); A.lleva.needsUpdate = true; }
/** Una malla suelta (sentados, clientes): mismas ropas, sin andar. */
export function mallaVestida(geometria, cuantas, clase) {
  const mesh = instances(geometria, cuantas), A = viste(mesh, clase);
  return Object.assign(mesh, { viste: (i, q) => visteUna(mesh, A, i, q, clase === 'torso' ? q.camisa : clase === 'cabeza' ? q.piel : q.falda ? q.piel : q.pantalon), datos: A });
}
/** Figura de una pieza con los colores ya puestos, para mergeParts: [[geometría, color]…]. */
export function figuraFija(q, gesto) {
  const partes = [];
  for (const [g, propio] of [[torsoGeo(gesto), q.camisa], [cabezaGeo(), q.piel]]) {
    const { position: p, color: c, marca: t } = g.attributes, idx = [...g.index.array], ve = (v) => { const s = t.getY(v), z = q.lleva[2]; return s === CASCO ? z && z !== GORRA : s === NUCA ? z && z !== GORRA && z !== MELENA : s === 0 || q.lleva.includes(s); }, grupos = new Map();
    for (let k = 0; k < idx.length; k += 3) { const v = idx[k]; if (!ve(v)) continue; const tono = [null, propio, q.piel, q.pantalon, q.pelo][t.getX(v)] ?? '#' + K.setRGB(c.getX(v), c.getY(v), c.getZ(v)).getHexString(); if (!grupos.has(tono)) grupos.set(tono, []); grupos.get(tono).push(idx[k], idx[k + 1], idx[k + 2]); }
    for (const [tono, l] of grupos) {
      const nuevo = new Map(), pos = [], nor = [], o = l.map((v) => { if (!nuevo.has(v)) { nuevo.set(v, nuevo.size); pos.push(p.getX(v), p.getY(v), p.getZ(v)); const m = g.attributes.normal; nor.push(m.getX(v), m.getY(v), m.getZ(v)); } return nuevo.get(v); });
      const h = new THREE.BufferGeometry(); h.setIndex(o); h.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); partes.push([h, tono]);
    }
  }
  return partes;
}
export const LLEVA = { FALDA, MOCHILA, BOLSO, CHAQUETA, CORTO, MELENA, MONO, GORRA, CANAS };
