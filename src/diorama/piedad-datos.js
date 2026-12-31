// La procesión de las promesas: la Virgen de la Piedad se para ante la basílica de la Caridad, Lunes Santo de 2026, hacia las doce menos cinco de la noche. Metros.
// La calle, la basílica y las casas son las de la maqueta del Socorro (socorro-datos.js): mismo origen, en el eje de la fachada. La procesión va hacia −X. Y = 0 es la calle.
// [D] consta en la prensa o en la web de la agrupación. [V] visto en fotografías. [H] hipótesis de la maqueta.
import { enPoligono, distancia } from './encuentro-datos.js';
import { X0, X1, Z0, Z1, caridad, vecina, serreta, contorno, dentro, EJE, Y, CUPULA, farolas } from './socorro-datos.js';
export { X0, X1, Z0, Z1, contorno, dentro, EJE };
const { abs, max, min, hypot, PI, floor } = Math, H = PI / 2, suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- el tiempo ----------
export const PASO_T = 1.75, COMPAS_T = 3.5, CICLO = 126; // dos pasos cada 1,75 s: marcha lenta, a unos setenta pasos por minuto; treinta y seis compases
export const LLEGA = 31.5, SALE = 94.5, ENTRADA = 6.4, SALIDA = 6.0; // nueve compases para llegar, dieciocho parados, nueve para irse
export const hora = (t) => ((t % CICLO) + CICLO) % CICLO;
const V0 = ENTRADA / (LLEGA - 1.2), V1 = SALIDA / (CICLO - SALE - 1.2); // velocidad de crucero; arranca y frena en algo más de dos segundos
export const lugar = (t) => { const u = hora(t), T = 2.4; if (u < LLEGA) { const q = LLEGA - u; return V0 * (q < T ? (q * q) / (2 * T) : q - T / 2); } if (u < SALE) return 0; const q = u - SALE; return -V1 * (q < T ? (q * q) / (2 * T) : q - T / 2); };
export const andando = (t) => { const u = hora(t); return u < LLEGA ? min(1, (LLEGA - u) / 2.4) : u < SALE ? 0 : min(1, (u - SALE) / 2.4); };
export const velo = (t) => { const u = hora(t); return u > CICLO - 3 ? suave(CICLO - 2.8, CICLO - 0.4, u) : 1 - suave(0.1, 2.2, u); };
// Las flores: cuatro personas esperan en la acera, delante del público y a la derecha de la puerta. Con el trono ya parado van en fila hasta el umbral, se vuelven hacia dentro y se quedan
export const OFRENDA = { ini: 42, dura: 10.5, paso: 0.62, carril: 2.62 };

// ---------- el trono ----------
export const trono = { base: 1.46, vara: 12.5, y: 1.53, sep: 0.52, hombro: 0.153, fondo: 0.665, w: 2.36, l: 4.1 };
export const BARRAS = [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((i) => i * trono.sep); // [H] ocho varas; las cuatro de fuera corren junto al trono
export const filasT = 6;
export const portan = () => { const o = [], { l, fondo, hombro } = trono, fuera = (x) => x + Math.sign(x) * hombro; for (const s of [1, -1]) for (let j = 0; j < filasT; j++) for (const x of BARRAS) o.push([fuera(x), s * (l / 2 + 0.42 + j * fondo)]); const n = 6; for (const x of BARRAS.filter((v) => abs(v) > 1.2)) for (let j = 0; j < n; j++) o.push([fuera(x), (j - (n - 1) / 2) * fondo]); return o; };
// ---------- el cortejo: posiciones con el trono parado en x = 0. [x, z, giro] ----------
const W = -H, N = EJE - 2.45, S = EJE + 2.45, fila = (x0, x1, n, z) => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), z, W]);
export const tercio = {
  capirotes: [...fila(-9.0, -19.6, 9, N), ...fila(-9.0, -19.6, 9, S)], estandarte: [-12.9, EJE, W], borlas: [1, -1].map((s) => [-12.65, EJE + s * 1.1, W]), banderines: [-20.6, -18.9, -17.2, -15.5].map((x) => [x, EJE, W]), cruz: [-8.2, EJE, W],
  cabo: [-0.62, 6.72], // delante de las varas, en el sistema del trono
};
// Las promesas: gente de la calle, con su ropa y una vela, detrás del trono. Van sueltas, no en filas
export function promesas(rnd, tope) { const o = []; for (let i = 0; i < 9000 && o.length < tope; i++) { const x = 7.7 + 12.4 * rnd() ** 1.15, z = EJE + (rnd() - 0.5) * 5.3; if (o.every(([a, b]) => hypot(a - x, (b - z) * 1.12) > 0.74)) o.push([x, z, W + (rnd() - 0.5) * 0.22]); } return o; }
// [H] quién lleva las flores no consta. sale: dónde espera; llega: sitio final, ante el umbral; t: cuándo echa a andar
export const ramos = [[3.0, -0.6, 2.2, 0], [3.72, -0.68, 3.02, 1.0], [4.44, 0.56, 2.25, 2.1], [5.16, 0.7, 3.05, 3.1]].map(([sale, x, z, t]) => {
  const c = OFRENDA.carril, B = [[sale, c], [x + 1.3, c], [x + 0.25, c + (z > c ? 0.1 : 0.06)], [x, z]], P = Array.from({ length: 41 }, (_, i) => { const u = i / 40, v = 1 - u; return [0, 1].map((e) => v ** 3 * B[0][e] + 3 * v * v * u * B[1][e] + 3 * v * u * u * B[2][e] + u ** 3 * B[3][e]); }), S = [0]; for (let i = 1; i < 41; i++) S.push(S[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, S, L: S[40], t0: OFRENDA.ini + t, llega: [x, z] };
});
// Dónde está cada cual en el segundo t: [x, z, giro, velocidad 0..1]. Se vuelve al salir y al llegar sin dejar de pisar
export function lleva(i, t) {
  const { P, S, L, t0 } = ramos[i], T = 0.9, V = OFRENDA.paso, q = max(0, hora(t) - t0), D = L / V + T, d = q >= D ? L : q < T ? (V * q * q) / (2 * T) : q > D - T ? L - (V * (D - q) ** 2) / (2 * T) : V * (q - T / 2), k = q <= 0 || q >= D ? 0 : min(1, q / T, (D - q) / T); let j = 0; while (j < 39 && S[j + 1] < d) j++;
  const u = min(1, max(0, (d - S[j]) / (S[j + 1] - S[j] || 1))), A = P[j], B = P[j + 1], rumbo = Math.atan2(B[0] - A[0], B[1] - A[1]), r = rumbo > 0 ? rumbo - 2 * PI : rumbo, g0 = suave(0, 0.55, d), g1 = suave(L - 0.75, L - 0.02, d); return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, (r * (1 - g1) - PI * g1) * g0 + 0.12 * (1 - g0), k];
}
export const barrido = (x, z, m = 0) => z > EJE - 2.75 - m && z < EJE + 2.75 + m;
export const zonas = [
  [[-27.7, 0.7], [-2.2, 0.7], [-2.2, 2.35], [-27.7, 2.35]], [[2.2, 0.7], [15, 0.7], [15, 2.35], [2.2, 2.35]], [[-27.7, 8.9], [26.6, 8.9], [26.6, 10.75], [-27.7, 10.75]],
  [[13.2, -11], [17.2, -11], [16.6, 0], [26.6, 0], [26.6, 2.4], [13, 2.4]],
];
export function gentio(rnd, tope, junto = 1) {
  const o = [], ok = (x, z) => dentro(x, z) && !barrido(x, z, 0.12) && !(x > 1.9 && x < 6.1 && z > 1.95 && z < 3) && !farolas.some(([a, b]) => hypot(a - x, b - z) < 0.5) && ![caridad, vecina, serreta].some((p) => enPoligono(x, z, p) || distancia(x, z, p, true) < 0.5);
  for (const p of zonas) { const xs = p.map((v) => v[0]), zs = p.map((v) => v[1]), x0 = min(...xs), x1 = max(...xs), z0 = min(...zs), z1 = max(...zs), n = Math.round((x1 - x0) * (z1 - z0) * 110); for (let i = 0; i < n; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (!enPoligono(x, z, p) || !ok(x, z)) continue; const r = min(0.8, 0.46 + 0.007 * max(0, hypot(x, z - 3) - 9)) * junto * rnd(1, 1.15); if (o.every(([a, b]) => hypot(a - x, b - z) > r)) o.push([x, z]); } }
  return o.sort((a, b) => hypot(...a) - hypot(...b)).slice(0, tope);
}
// ---------- cámara ----------
const cerca = (p, x, z, m) => enPoligono(x, z, p) || distancia(x, z, p, true) < m;
export function macizo(x, z, techada = true, s = 0) {
  if (!techada && abs(x) < 1.15 && z > -6 && z < 1.4) return 0; // por el vano de la puerta se puede mirar desde dentro
  if (hypot(x - CUPULA.x, z - CUPULA.z) < CUPULA.r + 0.5) return Y.remate; if (cerca(caridad, x, z, 0.7)) return Y.timpano + 0.4; if (cerca(vecina, x, z, 0.8) && dentro(x, z)) return 11.4; if (cerca(serreta, x, z, 0.8) && dentro(x, z)) return 11.4;
  const u = abs(z - EJE), v = abs(x - s); if (u < trono.w / 2 + 0.25 && v < trono.l / 2 + 0.2) return hypot(u, v) < 0.95 ? 4.9 : u > 0.3 && v > 0.85 ? 4.6 : 3.5; if (u < 2.25 && v < trono.vara / 2) return 1.85;
  return 0;
}
export const luz = { sol: [0x6f82b8, 0.1], relleno: [0x3c4668, 0x3a3028, 0.4], rebote: [0x6f86c8, 0.04], entorno: 1, acabado: { exposicion: 2.75 } };
export const focosDe = { alta: 26, media: 17, ligera: 10 };
const P = 'cortejo', Q = [40, CICLO, 14]; // con el trono parado
export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.42, b: 0.36, d: 72, t: [-1, 9.5, -4], momento: [34, CICLO, 50], vertical: { a: -0.42, b: 0.46, d: 118, t: [0, 9, -5] } },
  parada: { texto: 'La parada', a: -0.46, b: 0.16, d: 19, ancho: 1.8, t: [-0.6, 3.7, 4.2], momento: Q, vertical: { a: -0.5, b: 0.2, d: 30, t: [-0.4, 4.2, 4] } },
  trono: { ancla: P, texto: 'El trono', a: -0.86, b: 0.13, d: 9.8, ancho: 1.4, t: [0, 3.3, EJE] },
  piedad: { ancla: P, texto: 'La Virgen de la Piedad', a: -1.57, b: 0.04, d: 4.3, ancho: 1.25, t: [-0.1, 3.95, EJE] },
  rostro: { ancla: P, texto: 'La Virgen, de cerca', a: -1.15, b: 0.02, d: 1.5, ancho: 1.3, t: [-0.12, 4.42, EJE], vertical: { a: -1.4, b: 0.08, d: 2.1, t: [-0.12, 4.3, EJE] } },
  hijo: { ancla: P, texto: 'El Hijo en el regazo', a: -1.38, b: 0.16, d: 2.8, ancho: 1.4, t: [-0.3, 3.98, EJE] },
  torres: { ancla: P, texto: 'Torres de flor', a: -0.52, b: 0.08, d: 4.3, ancho: 1.3, t: [-1.3, 3.5, EJE + 0.7] },
  cera: { ancla: P, texto: 'El campo de velas', a: -1.35, b: 0.2, d: 3.2, ancho: 1.4, t: [-1.35, 2.95, EJE] },
  caoba: { ancla: P, texto: 'Caoba y plata', a: -0.1, b: 0.12, d: 3.6, ancho: 1.4, t: [0, 2.15, EJE + 1.0] },
  portapasos: { ancla: P, texto: 'Los portapasos', a: -1.18, b: 0.2, d: 5.4, ancho: 1.4, t: [-4.7, 1.55, EJE] },
  hombro: { ancla: P, texto: 'El hombro', a: -1.0, b: 0.1, d: 1.9, ancho: 1.2, t: [-5.9, 1.55, EJE + 0.7] },
  tercio: { ancla: P, texto: 'El tercio', a: -1.0, b: 0.16, d: 10.5, ancho: 1.5, t: [-15.5, 1.7, EJE] },
  capirote: { ancla: P, texto: 'El hábito', a: -0.8, b: 0.03, d: 2.7, ancho: 1.2, t: [-14.3, 1.45, N] },
  banderines: { ancla: P, texto: 'Los banderines', a: -1.05, b: 0.15, d: 4.1, ancho: 1.4, t: [-17.6, 1.1, EJE] },
  estandarte: { ancla: P, texto: 'El estandarte', a: -1.2, b: 0.06, d: 4.6, ancho: 1.2, t: [-12.9, 2.3, EJE] },
  promesas: { ancla: P, texto: 'Las promesas', a: -0.62, b: 0.3, d: 8.6, ancho: 1.5, t: [12.4, 1.1, EJE] },
  vela: { ancla: P, texto: 'Una vela', a: -1.57, b: 0.24, d: 3.7, ancho: 1.3, t: [9.6, 1.35, 5.6] },
  acera: { texto: 'Llegan las flores', a: -1.73, b: 0.12, d: 5.0, ancho: 1.3, t: [2.5, 1.35, 2.6], momento: [OFRENDA.ini + 0.5, CICLO, 6], abre: true },
  flores: { texto: 'Las flores', a: PI - 0.08, b: -0.02, d: 6.0, ancho: 1.3, t: [0, 2.62, 2.9], momento: [OFRENDA.ini + 6, CICLO, 9], abre: true },
  puerta: { texto: 'La Caridad abierta', a: -0.62, b: 0.03, d: 6.4, ancho: 1.4, t: [0, 3.1, 0], momento: Q },
  patrona: { texto: 'La Patrona, dentro', a: 0.0, b: 0.02, d: 4.2, ancho: 1.2, t: [0, 3.2, -1.2] },
  fachada: { texto: 'La fachada', a: -0.2, b: 0.09, d: 29, ancho: 1.5, t: [0, 8.6, 0] },
  publico: { texto: 'Entre el público', a: PI - 0.12, b: 0.1, d: 4.3, ancho: 1.2, t: [-7.3, 1.6, 9.7], momento: Q },
};
void floor; void S;
