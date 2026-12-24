// La primera de España: el Cristo del Socorro y la Soledad del Consuelo ante la basílica de la Caridad, Viernes de Dolores de 2026, hacia las seis y veinte. Metros.
// Origen en el eje de la fachada de la Caridad; la calle queda en +Z y la plaza de la Serreta en +X. Y = 0 es la calle.
// [P] huella de OpenStreetMap. [V] visto en la retransmisión de 2026 o en fotografías. [A] altura estimada. [H] hipótesis de la maqueta.
import { enPoligono, distancia } from './encuentro-datos.js';
const { abs, max, min, hypot, sin, cos, PI, atan2 } = Math, H = PI / 2;
export const X0 = -28, X1 = 27, Z0 = -31.5, Z1 = 11;
export const contorno = [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]];
export const dentro = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1;
export const caridad = [[12.4, 0], [16.7, -27.9], [-7.6, -30.5], [-7.7, -25.7], [-11.5, -26], [-12.6, -5.9], [-12.4, 0]]; // [P]
export const vecina = [[-28, -31.5], [-28, 0.1], [-12.4, 0], [-12.6, -5.9], [-11.5, -26], [-7.7, -25.7], [-7.6, -30.5], [-7.7, -31.5]]; // [P] recortada
export const serreta = [[27, -23.6], [20.7, -24.4], [17.4, -0.7], [27, -0.7]]; // [P] recortada
export const enfrente = [[-16.3, 11.2], [10.7, 11.6], [7.7, 27.7], [-18.8, 41.7]]; // [P] solo se ve desde dentro
export const ACERA = { n: 2.4, s: 8.8 }; // [A] bordillos
export const EJE = 5.6; // por dónde van los tronos
export const Y = { zocalo: 2.1, fuste: 10.4, arquitrabe: 10.4, cornisa: 12.1, pretil: 13.3, timpano: 16.2, tambor: 17.2, cupula: 26.8, remate: 33.6 }; // [A]
export const PUERTA = { w: 2.7, a: 0.32, b: 5.0 }, UMBRAL = 0.42, COLUMNAS = [-3.95, 3.95], CUPULA = { x: 0.2, z: -16.3, r: 9.6 }; // [V] una columna redonda y una pilastra a cada lado; la cúpula ocupa casi todo el fondo, según la imagen aérea
export const NAVE = { w: 9.6, z1: -1.0, z0: -18.2, alto: 10.2, altar: -16.6 }; // [H] el interior se reduce a lo que se ve por la puerta
export const farolas = [[-11.2, 1.2], [13.9, 2.6], [23.6, 3.2]], brazos = [[-20.5, 0.1], [-8.3, 0.0], [8.3, 0.0]]; // [H] sitio exacto
export const flores = [-9.7, 9.7]; // [V] jardineras rosas en el zócalo

// ---------- los tronos ----------
export const PASO_T = 2.6, CICLO = 62.4; // segundos: un paso completo del portapasos y la vuelta del tambor
export const trono = { base: 1.46, vara: 7.4, sep: 0.47, fondo: 0.62 };
export const AVANCE = { ini: 3, dura: 24, largo: 5.2 };
export const falta = (t) => { const u = min(1, max(0, (t - AVANCE.ini) / AVANCE.dura)); return AVANCE.largo * (1 - (u < 0.8 ? u * 1.111 : 0.8888 + 0.1112 * (1 - ((1 - u) / 0.2) ** 2))); };
export const andando = (t) => max(0, min(1, (falta(t - 0.05) - falta(t + 0.05)) / 0.1 / ((AVANCE.largo * 1.111) / AVANCE.dura)));
export const tronos = {
  soledad: { w: 2.1, l: 3.3, giro: -H, en: () => [-6.9, EJE] }, // la Virgen ya espera ante la puerta [V: llegan de lado]
  cristo: { w: 2.2, l: 3.7, giro: -H, en: (s) => [6.5 + s, EJE] },
};
export const portan = ({ w, l }) => { const o = [], { sep, fondo } = trono; for (const s of [1, -1]) for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) o.push([(i - 2.5) * sep, s * (l / 2 + 0.42 + j * 0.74)]); const n = Math.floor((l - 0.5) / fondo); for (const s of [1, -1]) for (let j = 0; j < n; j++) o.push([s * (w / 2 + 0.26), (j - (n - 1) / 2) * fondo]); return o; }; // [H] el número
// Filas de penitentes: [x, z, giro]
const W = -H, fila = (x0, x1, n, z, g = W) => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), z, g]);
export const cortejo = {
  virgen: [...fila(-12.6, -26.4, 7, 3.0), ...fila(-13.5, -27.2, 7, 8.2)], // luces de la Virgen
  cristo: [...fila(-2.0, 17.2, 0 + 9, 2.95), ...fila(-1.0, 18.2, 9, 8.3)], // luces del Cristo, a los lados de la calle
  sudario: [-24.6, EJE, W], tambor: [-12.2, EJE + 0.1, W], tosca: [-0.6, EJE - 1.0, W], ruega: [[-14.4, 4.9, W], [-14.6, 6.4, W], [-17.2, 5.6, W], [1.0, 6.9, W], [0.7, 4.0, W], [-19.6, 4.8, W], [-19.9, 6.5, W], [18.9, 4.9, W], [19.2, 6.3, W], [20.6, 5.6, W]],
  capataz: [['soledad', 0.55, 4.05], ['cristo', -0.55, 4.25]], bomberos: [[4.0, 3.55, W], [5.0, 7.7, W], [11.8, 3.5, W], [11.8, 7.75, W]], // [V] la escolta; el sitio es [H]
};
export const barrido = (x, z, m = 0) => z > EJE - 1.75 - m && z < EJE + 1.75 + m && x > -12.6 - m && x < 17.6 + m;
const fijos = [...cortejo.virgen, ...cortejo.cristo, cortejo.sudario, cortejo.tambor, cortejo.tosca, ...cortejo.ruega, ...cortejo.bomberos];
export const zonas = [
  [[-27.7, 0.7], [-2.7, 0.7], [-2.7, 2.25], [-27.7, 2.25]], [[2.7, 0.7], [15, 0.7], [15, 2.25], [2.7, 2.25]], [[-27.7, 9.05], [26.6, 9.05], [26.6, 10.7], [-27.7, 10.7]],
  [[13.2, -11], [17.2, -11], [16.6, 0], [26.6, 0], [26.6, 2.4], [13, 2.4]], [[21.6, 2.4], [26.6, 2.4], [26.6, 9], [21.6, 9]], // Francisco Irsino y la Serreta
];
export function gentio(rnd, tope, junto = 1) {
  const o = [], ok = (x, z) => dentro(x, z) && !barrido(x, z, 0.3) && !fijos.some(([a, b]) => hypot(a - x, b - z) < 0.72) && !farolas.some(([a, b]) => hypot(a - x, b - z) < 0.5) && ![caridad, vecina, serreta].some((p) => enPoligono(x, z, p) || distancia(x, z, p, true) < 0.5);
  for (const p of zonas) { const xs = p.map((v) => v[0]), zs = p.map((v) => v[1]), x0 = min(...xs), x1 = max(...xs), z0 = min(...zs), z1 = max(...zs), n = Math.round((x1 - x0) * (z1 - z0) * 110); for (let i = 0; i < n; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (!enPoligono(x, z, p) || !ok(x, z)) continue; const r = min(0.8, 0.46 + 0.007 * max(0, hypot(x, z - 3) - 9)) * junto * rnd(1, 1.15); if (o.every(([a, b]) => hypot(a - x, b - z) > r)) o.push([x, z]); } }
  return o.sort((a, b) => hypot(...a) - hypot(...b)).slice(0, tope);
}
// ---------- cámara ----------
const cerca = (p, x, z, m) => enPoligono(x, z, p) || distancia(x, z, p, true) < m;
export function macizo(x, z, _techada = true, s = 0) {
  if (hypot(x - CUPULA.x, z - CUPULA.z) < CUPULA.r + 0.5) return Y.remate; if (cerca(caridad, x, z, 0.7)) return Y.timpano + 0.4; if (cerca(vecina, x, z, 0.8) && dentro(x, z)) return 11.4; if (cerca(serreta, x, z, 0.8) && dentro(x, z)) return 11.4;
  for (const [n, T] of Object.entries(tronos)) { const [a, b] = T.en(s), u = abs(z - b), v = abs(x - a); if (u < T.w / 2 + 0.25 && v < T.l / 2 + 0.2) return n === 'cristo' ? (hypot(u, v) < 1.1 ? 4.6 : 3.5) : (hypot(u, v) < 0.7 ? 4.4 : 3.6); if (u < T.w / 2 + 0.6 && v < trono.vara / 2) return 1.8; }
  return 0;
}
// Hacia las 6:20 el sol está unos 8° bajo el horizonte, al este (azimut 78°): en la maqueta, por detrás de quien mira la fachada. La luna ya se ha puesto.
export const ALBA = [-0.5, 0.0, 0.866];
export const luz = { sol: [0x7f95d0, 0.16], relleno: [0x5b6c9c, 0x40352c, 0.42], rebote: [0x6f86c8, 0.05], entorno: 1, acabado: { exposicion: 2.7 } };
export const focosDe = { alta: 26, media: 16, ligera: 9 };
const C = tronos.cristo.en(0), V = tronos.soledad.en(0);
export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.42, b: 0.36, d: 72, t: [-1, 9.5, -4], vertical: { a: -0.42, b: 0.46, d: 118, t: [0, 9, -5] } },
  llegada: { texto: 'Los dos tronos', a: -0.5, b: 0.14, d: 21, ancho: 1.8, t: [-0.8, 3.4, 4.6], vertical: { a: -0.5, b: 0.2, d: 30, t: [-0.6, 4, 4] } },
  cristo: { ancla: 'cristo', texto: 'Cristo del Socorro', a: -0.98, b: 0.16, d: 8.4, ancho: 1.4, t: [C[0], 3.0, C[1]] },
  rostro: { ancla: 'cristo', texto: 'El rostro', a: -1.0, b: 0.2, d: 1.75, ancho: 1.3, t: [C[0] - 0.1, 3.86, C[1]] },
  talla: { ancla: 'cristo', texto: 'La talla', a: -1.45, b: 0.42, d: 3.3, ancho: 1.3, t: [C[0], 3.35, C[1]] },
  soga: { ancla: 'cristo', texto: 'Las sogas', a: -0.55, b: 0.14, d: 5.2, ancho: 1.4, t: [C[0] - 1.2, 2.8, C[1] + 0.4] },
  faroles: { ancla: 'cristo', texto: 'Faroles de forja', a: -0.35, b: 0.06, d: 3.1, ancho: 1.3, t: [C[0] - 1.35, 2.95, C[1] + 0.8] },
  soledad: { ancla: 'soledad', texto: 'Soledad del Consuelo', a: -0.95, b: 0.12, d: 7.6, ancho: 1.4, t: [V[0], 3.1, V[1]] },
  virgen: { ancla: 'soledad', texto: 'La Virgen, de cerca', a: -1.12, b: 0.04, d: 1.95, ancho: 1.3, t: [V[0] - 0.1, 3.93, V[1]] },
  guardabrisas: { ancla: 'soledad', texto: 'Guardabrisas y flor', a: -0.3, b: 0.12, d: 3.4, ancho: 1.3, t: [V[0] - 0.9, 3.0, V[1] + 0.8] },
  portapasos: { ancla: 'cristo', texto: 'Los portapasos', a: -0.95, b: 0.13, d: 3.9, ancho: 1.2, t: [C[0] - 2.5, 1.6, C[1] + 0.5] },
  tambor: { texto: 'El tambor', a: -0.72, b: 0.08, d: 4.4, ancho: 1.3, t: [-12.2, 1.35, EJE] },
  luces: { texto: 'Filas de luces', a: -0.95, b: 0.13, d: 11, ancho: 1.5, t: [-18.2, 1.8, 5.4] },
  tosca: { texto: 'La cruz tosca', a: -0.75, b: 0.08, d: 5.0, ancho: 1.3, t: [-0.6, 1.9, 4.6] },
  puerta: { texto: 'La Caridad abierta', a: 0.02, b: 0.03, d: 9.4, ancho: 1.4, t: [0, 3.3, 0.2] },
  patrona: { texto: 'La Patrona al fondo', a: 0.0, b: 0.02, d: 4.2, ancho: 1.2, t: [0, 3.2, -1.2] },
  fachada: { texto: 'La fachada', a: -0.2, b: 0.09, d: 29, ancho: 1.5, t: [0, 8.6, 0] },
  capitel: { texto: 'Columnas y capiteles', a: -0.35, b: -0.12, d: 8.5, ancho: 1.3, t: [-4.6, 9.9, 0.8] },
  cupula: { texto: 'La cúpula', a: -0.3, b: 0.12, d: 31, ancho: 1.4, t: [0.2, 23.4, -16.3] },
  publico: { texto: 'Entre el público', a: 2.75, b: 0.09, d: 5.4, ancho: 1.2, t: [-1.5, 1.75, 9.4] },
  enfrente: { texto: 'La casa de enfrente', a: 2.95, b: 0.02, d: 7.6, ancho: 1.3, t: [-3.2, 5.4, 10.2] },
};
