// La Atalaya, el Jardín Botánico y el sitio de 1823, por turno sobre el mismo tablero. Metros. Los tres sitios estaban separados: el jardín junto a Santa Lucía; el castillo, en su cerro; el campamento, en el llano.
// [D] consta en una fuente; [F] medido o visto en fotografías; [H] hipótesis. La planta del castillo sale de la ortofoto del PNOA (IGN), girada para que el patio mire a +z.
import { suave, dia } from './aire.js';
import { poli, distancia, desplaza } from './fortaleza.js';
import { dentro } from './plaza-kit.js';
const { sin, abs, max, min, hypot } = Math;
export const B = [-88, 88, -68, 66], BASE = -15, LLANO = -3.4, SOL = [-0.5, 0.56, 0.66], CICLO = 240;
export const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(...B);
const N = (x, z) => 0.5 * sin(x * 0.23 + z * 0.17 + 0.6) + 0.3 * sin(x * 0.51 - z * 0.43 + 1) + 0.2 * sin(z * 1.07 + x * 0.7);
// ---------- el castillo ---------- [F] vértices
export const FUERTE = poli([[-39.3, -42.9], [-17.3, -37.6], [-16.4, -29.3], [17.6, -30], [18.8, -38], [40.2, -42.8], [40.6, -22], [33, -18.5], [41, 6.1], [49.6, 4.3], [62.3, 22], [32, 28.8], [29.4, 24.5], [9.7, 25.5], [11.8, 32], [2.7, 34.9], [-8, 31.6], [-8.2, 27.6], [-28.1, 24.1], [-30, 26.9], [-60.4, 22.7], [-48.3, 4.3], [-39.9, 5.1], [-31.4, -17.6], [-39.9, -21.8]]);
export const CONTRA = poli([[-43.1, -49.5], [-13, -41.8], [15.7, -40.8], [41.3, -49.4], [45.9, -45.4], [47.1, -8.5], [67.4, 22.6], [31.2, 34.6], [18.4, 35.4], [2, 41.6], [-8.6, 38.8], [-34.6, 33.5], [-63.7, 28.4], [-67.2, 23.4], [-46.9, -8]]);
export const U = { x0: -20.6, x1: 23, z0: -18.3, z1: 20, px0: -7.4, px1: 9.2, pz: -2.2 }, FOSO = -4.5, PLAZA = 2.4, ALTO = 9.2, ADARVE = 3.7;
export const planta = poli([[U.x0, U.z0], [U.x1, U.z0], [U.x1, U.z1], [U.px1, U.z1], [U.px1, U.pz], [U.px0, U.pz], [U.px0, U.z1], [U.x0, U.z1]]);
const fuera = desplaza(CONTRA, 2.4);
export const cerro = (x, z) => { const d = distancia(CONTRA, x, z); return 0.15 - max(0, d - 2.4) * 0.27 - 0.004 * max(0, d - 2.4) ** 1.5 + 0.35 * N(x, z) * suave(2.6, 9, d); };
export const PASO = { x0: 11, x1: 18.5, z: 29.4 };
export const sueloCastillo = (x, z) => { if (dentro(x, z, planta)) return ALTO; if (dentro(x, z, FUERTE)) return PLAZA; if (dentro(x, z, CONTRA)) return x > 11 && x < 21.6 && abs(z - PASO.z) < 1.7 ? 0.12 : FOSO; if (dentro(x, z, fuera)) return 0.22; return cerro(x, z); };
// ---------- el jardín ---------- [D] trapecio; [H] medidas y trazado
export const TAPIA = poli([[-60, -46], [54, -54], [66, 40], [-46, 48]]), EJE = 4, CRUCE = -1, ESTANQUE = { x: 4, z: -1, r: 5.2 }, ESCUELA = { x0: -14, x1: 14, z0: -47, z1: -38 }, INVERNA = { x0: 27, x1: 47, z0: -44.5, z1: -38 }, NORIA = { x: -41, z: -33 }, PUERTAJ = { x: 5, z: 44.2 };
export const sueloJardin = (x, z) => 0.012 * (x - 20) * suave(-88, 60, x) + 0.05 * N(x, z) * (distancia(TAPIA, x, z) > 1 ? 1.6 : 0.3) - 0.004 * z;
export const CUADROS = []; for (const [cx, cz] of [[-26, -21], [32, -21], [-22, 21], [33, 19]]) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) CUADROS.push({ x: cx + (i - 1.5) * 9.6, z: cz + (j - 1) * 9.2, w: 7.6, d: 6.8, k: [0, 3, 1, 4, 2, 5, 1, 0, 4, 2, 3][(CUADROS.length * 7) % 11], no: CUADROS.length === 0 });
// ---------- el campo ----------
export const MURO = { x: 60, z0: B[2], z1: B[3], puerta: 14, alto: 7.6 }, BATERIA = { x: -8, z0: -20, z1: 14 }, CAMINO = (x) => 14 + 9 * suave(20, -70, x) * sin((x + 70) * 0.03);
export const sueloCampo = (x, z) => { const c = abs(z - CAMINO(x)); return 0.25 * N(x, z) * suave(2, 7, c) * suave(58, 40, abs(x)) + 0.9 * suave(-30, -80, x) * suave(-10, -60, z) - 1.5 * suave(MURO.x - 9.5, MURO.x - 8, x) * suave(MURO.x - 1.4, MURO.x - 2.6, x) * suave(3.2, 4.4, c); };
export const TIENDAS = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) TIENDAS.push([-76 + i * 8.6, -44 + j * 6.4, 1.5708]);
export const CASAS = [[8, -50, 9, 6, 0], [22, -56, 8, 6, 1], [30, -44, 7, 6, 0], [16, -36, 7.4, 5.4, 1]], ERMITA = { x: 2, z: -60 };
// ---------- el tiempo ----------
export const FASES = [['jardin', 0, 45], ['saqueo', 45, 78], ['castillo', 78, 118], ['sitio', 118, 152], ['entrega', 152, 188], ['hoy', 188, 240]], HORA = { jardin: 4, saqueo: 50, castillo: 82, sitio: 122, entrega: 156, hoy: 192 };
export const fase = (t) => { const u = ((t % CICLO) + CICLO) % CICLO; return FASES.find((f) => u < f[2])[0]; }, sitioDe = (f) => (f === 'jardin' || f === 'saqueo' ? 'jardin' : f === 'castillo' || f === 'hoy' ? 'castillo' : 'campo');
// La columna francesa: recta hasta la puerta y dentro por la calle
export const PASOC = 0.8, columna = (atras, lado) => ({ L: CICLO * PASOC, en: (s, d) => { const L = CICLO * PASOC, x = ((((s - atras) % L) + L) % L) - 77.6, z = (u) => (u > 50 ? 14 : CAMINO(u)) + lado; d.set(x, sueloCampo(x, z(x)) + 0.05, z(x)); return Math.atan2(1, z(x + 0.5) - z(x - 0.5)); } });
export const dato = { t: 0, cerrada: true };
export const pisa = sueloCastillo;
export function macizo(x, z) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const s = sitioDe(fase(dato.t));
  if (s === 'castillo') { if (dentro(x, z, planta)) return dato.cerrada ? ALTO + 1.6 : PLAZA + 0.3; const d = distancia(FUERTE, x, z); if (d < 0.5 && d > -1.6) return ADARVE + 0.4; return sueloCastillo(x, z) + 0.35; }
  if (s === 'jardin') { for (const [e, h] of [[ESCUELA, 6.4], [INVERNA, 4.4]]) if (x > e.x0 - 0.7 && x < e.x1 + 0.7 && z > e.z0 - 0.7 && z < e.z1 + 0.7) return dato.cerrada ? h : 0.8; if (abs(distancia(TAPIA, x, z)) < 0.6 && abs(x - PUERTAJ.x) > 2.4) return 3.4; if (hypot(x - NORIA.x, z - NORIA.z) < 3.4) return 3; return sueloJardin(x, z) + 0.7; }
  if (abs(x - MURO.x) < 2 && abs(z - MURO.puerta) > 2) return 9.6; for (const [a, b, w, d] of CASAS) if (abs(x - a) < w / 2 + 0.6 && abs(z - b) < d / 2 + 0.6) return 5.6; if (abs(x - ERMITA.x) < 3.6 && abs(z - ERMITA.z) < 5) return 9; for (const [a, b] of TIENDAS) if (abs(x - a) < 2.6 && abs(z - b) < 2) return 2.7; if (x > 68 && abs(z - CAMINO(x)) > 5) return 9; if (abs(x - BATERIA.x - 2.4) < 1.2 && z > BATERIA.z0 && z < BATERIA.z1) return 1.6; return sueloCampo(x, z) + 0.3;
}
const m = (n, seg = 0) => [HORA[n], CICLO, seg];
export const vistas = {
  conjunto: { texto: 'El castillo de la Atalaya', a: 0.42, b: 0.56, d: 150, t: [2, 0, -2], momento: m('castillo', 30), vertical: { a: 0.42, b: 0.62, d: 300, t: [2, 0, -2] } },
  jardin: { texto: 'El Jardín Botánico', a: 0.3, b: 0.52, d: 150, t: [3, 0, -2], momento: m('jardin', 36), vertical: { a: 0.3, b: 0.6, d: 290, t: [3, 0, -2] } },
  cuadros: { texto: 'Los cuadros de plantas', a: 0.55, b: 0.26, d: 17, ancho: 1.3, t: [-10, 1, 16], momento: m('jardin', 36) },
  papeletas: { texto: 'Cada planta, con su nombre', a: 0.25, b: 0.3, d: 9, ancho: 1.3, t: [-17.2, 0.6, 26], momento: m('jardin', 36) },
  estanque: { texto: 'El estanque', a: 0.3, b: 0.3, d: 24, ancho: 1.3, t: [4, 0.8, -1], momento: m('jardin', 36) },
  noria: { texto: 'El agua', a: 0.7, b: 0.28, d: 15, ancho: 1.3, t: [-41, 1, -32], momento: m('jardin', 36) },
  escuela: { texto: 'La escuela y la biblioteca', a: 0.1, b: 1.0, d: 25, ancho: 1.3, t: [0, 1, -42.2], abre: true, momento: m('jardin', 36) },
  cajas: { texto: 'Llegan plantas de América', a: 0.42, b: 0.24, d: 16, ancho: 1.3, t: [5, 1.1, 51], momento: m('jardin', 36) },
  saqueo: { texto: 'Marzo de 1808', a: -0.3, b: 0.36, d: 38, ancho: 1.3, t: [2, 0.8, 14], momento: m('saqueo', 26) },
  destrozo: { texto: 'Lo que quedó', a: 0.5, b: 0.28, d: 15, ancho: 1.3, t: [-8, 0.7, 14], momento: m('saqueo', 26) },
  puente: { texto: 'La entrada en codo', a: 0.75, b: 0.3, d: 30, ancho: 1.3, t: [12, 0.6, 29.5], momento: m('castillo', 34) },
  baluarte: { texto: 'Un baluarte y su foso', a: 0.85, b: 0.24, d: 52, ancho: 1.3, t: [50, 0.5, 14], momento: m('castillo', 34) },
  patio: { texto: 'El patio', a: 0.1, b: 0.44, d: 34, ancho: 1.3, t: [1, 3.4, 8], momento: m('castillo', 34) },
  azotea: { texto: 'Los cañones de arriba', a: 2.6, b: 0.32, d: 30, ancho: 1.3, t: [6, 9.6, -11], momento: m('castillo', 34) },
  cuartel: { texto: 'Dentro del cuartel', a: 0.16, b: 0.78, d: 50, ancho: 1.3, t: [1, 3, -4], abre: true, momento: m('castillo', 34) },
  campamento: { texto: 'El campamento francés', a: 0.62, b: 0.3, d: 44, ancho: 1.3, t: [-56, 1.4, -26], momento: m('sitio', 28) },
  bateria: { texto: 'La batería', a: -0.95, b: 0.28, d: 25, ancho: 1.3, t: [-8, 1.0, -2], momento: m('sitio', 28) },
  sanantonio: { texto: 'Las casas de San Antonio Abad', a: 0.35, b: 0.3, d: 44, ancho: 1.3, t: [16, 2, -48], momento: m('sitio', 28) },
  sitio: { texto: 'La ciudad, sitiada', a: 0.5, b: 0.48, d: 150, t: [0, 0, -4], momento: m('sitio', 28), vertical: { a: 0.5, b: 0.58, d: 290, t: [0, 0, -4] } },
  llaves: { texto: 'Las llaves', a: -0.75, b: 0.2, d: 13, ancho: 1.3, t: [46.4, 1.3, 9.4], momento: m('entrega', 28) },
  columna: { texto: 'Entran los franceses', a: 0.75, b: 0.3, d: 40, ancho: 1.3, t: [30, 1.2, 14], momento: m('entrega', 28) },
  hoy: { texto: 'La Atalaya hoy', a: 0.46, b: 0.5, d: 150, t: [2, 0, -2], momento: m('hoy', 44), vertical: { a: 0.46, b: 0.6, d: 300, t: [2, 0, -2] } },
  ruina: { texto: 'El patio, vacío', a: -0.2, b: 0.3, d: 32, ancho: 1.3, t: [1, 3.6, 10], momento: m('hoy', 44) },
};
export const luz = { ...dia({ sol: 4.0, exposicion: 1.2 }) };
export const silueta = rect(...B).flatMap(([x, z]) => [[x, BASE - 1, z], [x, 8, z]]);
