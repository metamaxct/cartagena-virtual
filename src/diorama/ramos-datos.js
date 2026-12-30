// La procesión de los niños: Domingo de Ramos de 2026. El trono de la Entrada en Jerusalén sale de Santa María de Gracia y tuerce por la calle del Aire detrás de los niños. Metros.
// La iglesia, la calle y la casa son las de la maqueta de la Resurrección (resucitado-datos.js): mismo origen, en el centro de la fachada. La procesión va hacia +X, camino de la calle del Cañón. Y = 0 es el enlosado.
// [D] consta en la prensa o en la web de la cofradía. [V] visto en fotografías. [C] calculado. [H] hipótesis de la maqueta.
import { X0, X1, Z0, Z1, contorno, dentro, iglesia, jardineras, macizo as obra } from './resucitado-datos.js';
export { X0, X1, Z0, Z1, contorno, dentro };
const { abs, max, min, hypot, PI, sin, cos } = Math, H = PI / 2, suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const EJE = 6.2;

// ---------- el tiempo ----------
export const PASO_T = 1.2, COMPAS_T = 2.4, CICLO = 48 * COMPAS_T; // cien pasos por minuto; 115,2 s
export const SALE = [2.4, 19.2], TUERCE = [72, 96]; // primero sale y se para ante la puerta; luego tuerce y sigue
export const RUTA = { z0: -1.7, z1: 3.0, r: 3.2, sigue: 2.2 }, TRAMO = [RUTA.z1 - RUTA.z0, RUTA.r * H + RUTA.sigue];
export const hora = (t) => ((t % CICLO) + CICLO) % CICLO;
// Rampa con arranque y frenada de un segundo y medio; entre medias, velocidad constante
const rampa = (u, T, q = 1.5) => { if (u <= 0) return 0; if (u >= T) return 1; const v = 1 / (T - q); return u < q ? (v * u * u) / (2 * q) : u > T - q ? 1 - (v * (T - u) ** 2) / (2 * q) : v * (u - q / 2); };
export const anda = (t) => { const u = hora(t); return TRAMO[0] * rampa(u - SALE[0], SALE[1] - SALE[0]) + TRAMO[1] * rampa(u - TUERCE[0], TUERCE[1] - TUERCE[0]); }; // metros andados
export const marcha = (t) => { const u = hora(t), k = ([a, b]) => max(0, min(1, (u - a) / 1.5, (b - u) / 1.5)); return max(k(SALE), k(TUERCE)); };
export const camino = (d) => { const { z0, z1, r } = RUTA, l = TRAMO[0]; if (d <= l) return [0, z0 + d, 0]; const a = (d - l) / r; return a < H ? [r - r * cos(a), z1 + r * sin(a), a] : [r + (d - l - r * H), z1 + r, H]; };
export const fila = (t) => anda(t) - TRAMO[0]; // desplazamiento de los niños; 0, con el trono parado ante la puerta
export const velo = (t) => { const u = hora(t); return u > CICLO - 2.6 ? suave(CICLO - 2.4, CICLO - 0.3, u) : 1 - suave(0.1, 1.9, u); };

// ---------- quién forma ---------- [x, z] con el trono parado ante la puerta; todos miran a +X
export const trono = { w: 2.3, l: 4.4 };
const filas = (x0, n, paso, zs) => Array.from({ length: n }, (_, i) => zs.map((z, j) => [x0 + i * paso + (abs(j - (zs.length - 1) / 2) < 1 && zs.length > 3 ? 0.35 : 0), z])).flat();
export const EJN = EJE + 0.45, CUATRO = [-1.45, -0.48, 0.48, 1.45].map((d) => EJN + d); // los niños van algo apartados de la farola de la acera
export const ninos = {
  sanjuan: filas(4.4, 4, 1.25, CUATRO), sudario: [[9.75, EJN]], juicio: filas(10.75, 2, 1.15, CUATRO),
  personajes: [['ra_moises', 13.05, EJN - 1.2], ['ra_david', 13.4, EJN], ['ra_sacerdote', 13.05, EJN + 1.2]], romanos: filas(14.45, 2, 1.1, [EJN - 1.15, EJN, EJN + 1.15]), santiago: filas(16.65, 1, 1, CUATRO),
};
export const cuidan = [[9.0, 3.98], [12.5, EJN + 2.0], [15.0, 3.98]]; // nazarenos junto a los niños
export const escolta = [[0.72, 3.0], [-0.72, 3.0], [0.72, -2.85], [-0.72, -2.85]]; // y delante y detrás del trono, en su sistema
export const todos = () => [...ninos.sanjuan, ...ninos.sudario, ...ninos.juicio, ...ninos.personajes.map((p) => p.slice(1)), ...ninos.romanos, ...ninos.santiago, ...cuidan];
export const barrido = (x, z, m = 0) => (x > -1.9 - m && z > EJE - 2.75 - m && z < EJE + 2.75 + m) || (abs(x) < 2.35 + m && z < EJE);
// Sillas de la primera fila, a los dos lados
export const sillas = [...Array.from({ length: 36 }, (_, i) => [-1.7 + i * 0.72, 9.38]).filter(([x]) => x < 24.8), ...Array.from({ length: 22 }, (_, i) => [3.1 + i * 0.72, 3.0]).filter(([x]) => x < 17.2)];
export const zonas = [[-24.4, 25.4, 9.95, 11.95], [-24.4, 25.4, 0.75, 2.35], [17.4, 25.6, -3.6, 2.6], [-24.2, -3.0, 2.3, 10.1]];
export function gentio(rnd, tope, junto = 1) {
  const o = [], ok = (x, z) => dentro(x, z) && !barrido(x, z, 0.12) && !(z < 2.1 && abs(abs(x) - iglesia.lateral.x) < 1.9) && (z > 0.7 || x > iglesia.x + 0.6) && !jardineras.some(([a, b]) => hypot(a - x, b - z) < 0.85) && !sillas.some(([a, b]) => hypot(a - x, (b - z) * 0.9) < 0.62);
  for (const [x0, x1, z0, z1] of zonas) { const n = Math.round((x1 - x0) * (z1 - z0) * 90); for (let i = 0; i < n; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (!ok(x, z)) continue; const r = min(0.85, 0.48 + 0.012 * max(0, abs(x) - 8)) * junto * rnd(1, 1.15); if (o.every(([a, b]) => hypot(a - x, b - z) > r)) o.push([x, z]); } }
  return o.sort((a, b) => hypot(...a) - hypot(...b)).slice(0, tope);
}
// ---------- cámara ----------
export function macizo(x, z, techada = true, d = TRAMO[0]) {
  if (!techada && abs(x) < 1.6 && z > -9 && z < 2) return 0; // por el vano de la puerta se puede mirar desde dentro
  const [a, b, g] = camino(d), u = (x - a) * cos(g) - (z - b) * sin(g), v = (x - a) * sin(g) + (z - b) * cos(g), t = abs(u) < trono.w / 2 + 0.3 && abs(v) < trono.l / 2 + 0.25 ? (hypot(u, v - 0.3) < 0.95 ? 4.9 : abs(u) > 0.5 && abs(v) > 1.2 ? 4.2 : 3.5) : 0;
  return max(t, z < 1.7 ? obra(x, z, true, 99) : 0);
}
// 29 de marzo de 2026, hacia las 17:30 (hora oficial): sol a unos 33° de altura, al oeste-suroeste; da casi de frente en la fachada [C]
export const SOL = [-0.2916, 0.5417, 0.7884];
export const luz = { sol: [0xffdfb4, 4.9], relleno: [0xb4c8e6, 0x94785a, 0.6], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 1.16, halo: 0.05, bruma: [0.62, 0.64, 0.68], densidad: 0.0002 } };
export const focosDe = { alta: 6, media: 5, ligera: 3 };
const P = 'trono', N = 'ninos', Q = [24, CICLO, 40]; // con el trono parado ante la puerta
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.36, b: 0.46, d: 58, t: [1.5, 4, -0.5], momento: [22, CICLO, 60], vertical: { a: 0.3, b: 0.58, d: 108, t: [0.5, 4.5, -0.5] } },
  salida: { texto: 'La salida', a: 0.3, b: 0.12, d: 14.5, ancho: 1.6, t: [0.8, 3.0, 2.8], momento: Q },
  trono: { ancla: P, texto: 'El trono', a: 0.62, b: 0.12, d: 9.2, ancho: 1.4, t: [0, 2.7, 3.0], momento: Q },
  jesus: { ancla: P, texto: 'Jesús en la burra', a: 0.12, b: 0.02, d: 4.5, ancho: 1.2, t: [0, 3.55, 3.3], momento: Q },
  rostro: { ancla: P, texto: 'El rostro', a: 0.14, b: 0.0, d: 1.35, ancho: 1.3, t: [0, 4.25, 3.35], momento: Q },
  burra: { ancla: P, texto: 'La burra y el pollino', a: 1.26, b: 0.05, d: 4.9, ancho: 1.3, t: [0.1, 3.2, 3.3], momento: Q },
  hebreos: { ancla: P, texto: 'Los que lo reciben', a: -1.24, b: 0.08, d: 4.9, ancho: 1.3, t: [-0.1, 3.2, 3.2], momento: Q },
  tulipas: { ancla: P, texto: 'Los brazos de luz', a: 0.78, b: 0.06, d: 3.3, ancho: 1.3, t: [0.95, 3.0, 4.7], momento: Q },
  talla: { ancla: P, texto: 'La talla dorada', a: 1.12, b: 0.1, d: 3.6, ancho: 1.4, t: [1.05, 1.35, 3.9], momento: Q },
  sanjuan: { ancla: N, texto: 'Los niños de San Juan', a: 0.95, b: 0.14, d: 6.0, ancho: 1.4, t: [6.4, 1.2, EJN], momento: Q },
  palma: { ancla: N, texto: 'Una palma', a: 1.05, b: 0.05, d: 2.4, ancho: 1.15, t: [8.15, 1.35, EJN + 1.45], momento: Q },
  sudario: { ancla: N, texto: 'El sudario', a: 1.3, b: 0.05, d: 3.0, ancho: 1.15, t: [9.75, 1.6, EJN], momento: Q },
  olivo: { ancla: N, texto: 'Ramas de olivo', a: 1.0, b: 0.36, d: 3.7, ancho: 1.3, t: [11.5, 0.95, EJN], momento: Q },
  personajes: { ancla: N, texto: 'Moisés, David y el sacerdote', a: 1.4, b: 0.36, d: 3.6, ancho: 1.4, t: [13.2, 0.95, EJN], momento: Q },
  romanos: { ancla: N, texto: 'Los romanos pequeños', a: 1.2, b: 0.3, d: 3.9, ancho: 1.4, t: [15.1, 0.9, EJN], momento: Q },
  nazareno: { ancla: P, texto: 'Los californios', a: 0.35, b: 0.04, d: 3.0, ancho: 1.2, t: [0.4, 1.35, 6.0], momento: Q },
  fila: { ancla: N, texto: 'Toda la fila', a: 1.45, b: 0.2, d: 15, ancho: 1.5, t: [9.5, 1.2, EJN], momento: Q },
  vuelta: { texto: 'La vuelta', a: 0.62, b: 0.2, d: 14, ancho: 1.6, t: [3.4, 2.4, 5.6], momento: [87, CICLO, 20] },
  dentro: { texto: 'Desde la iglesia', a: PI + 0.06, b: 0.03, d: 7.0, ancho: 1.25, t: [0, 2.3, 1.2], momento: [20, CICLO, 48], abre: true },
  sillas: { texto: 'En primera fila', a: -0.9, b: 0.1, d: 3.6, ancho: 1.4, t: [5.8, 1.0, 3.0], momento: Q },
  fachada: { texto: 'Santa María de Gracia', a: 0.14, b: 0.13, d: 34, ancho: 1.7, t: [0.4, 8.4, 0] },
  publico: { texto: 'Entre el público', a: -0.55, b: 0.08, d: 4.6, ancho: 1.2, t: [-3.4, 1.7, 8.6], momento: Q },
};
