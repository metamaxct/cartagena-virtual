// Cabo de Palos hoy, una tarde de verano: el faro arriba y la reserva marina abajo. Metros; x hacia el este (mar abierto), z hacia el sur; y = 0 en el agua.
// [D] consta en una fuente; [F] leído en fotografías; [C] calculado; [H] hipótesis para la maqueta.
const { sin, cos, PI, max, min, hypot, abs, atan2, floor } = Math;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const CICLO = 90, DESTELLO = 10; // [D] dos destellos blancos cada diez segundos
export const X = 88, Z = 51.2, FONDO = -30, BASE = -35; // [H] el fondo real de los bajos y del pecio pasa de 40 m; aquí está subido a 30
export const contorno = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]];
export const SOL = [0.52, 0.6, 0.61]; // [H] tarde clara
// ---------- el promontorio y el faro ----------
export const CABO = { x: -48, z: -19, r: 37, alto: 31 }; // [D] una elevación rocosa de unos 30 m; [H] recortada
export const FARO = { x: -48, z: -19, y: 31, lado: 20, alto: 11.6, corona: 43, torre: 50.3, base: 3.75, cima: 2.95, hex: 4.15, hueco: 2.45, pesa: 0.42 }; // [D] 20 m de lado, 11,60 de alto, capitel a 43 y torre de 50,34; [C] radios
export const EXPLANADA = 19.5; // radio llano alrededor del edificio
const N = (x, z) => 0.5 * sin(x * 0.21 + z * 0.13 + 0.7) + 0.28 * sin(x * 0.47 - z * 0.39 + 2) + 0.17 * sin(z * 0.93 + x * 0.61 + 1) + 0.09 * sin(x * 1.7 - z * 1.3);
export const BAJO = { x: 38, z: -16, r: 29, cima: -3.2 }; // [D] los bajos suben desde más de 50 m hasta 3 de la superficie
// ---------- el pecio ----------
// [D] El Naranjito (Isla Gomera), 51 m, sobre arena, algo tumbado a estribor; [H] colocación, y proa hacia poniente
export const PECIO = { x: 30, z: 33, y: FONDO - 0.5, yaw: -PI / 2 + 0.06, escora: 0.1, cabeceo: -0.012, L: 51, B: 8, H: 6.2 };
function monte(x, z) {
  const dx0 = x - CABO.x, dx = dx0 < 0 ? dx0 * 0.72 : dx0, dz = (z - CABO.z) / 1.04, a = atan2(dz, dx), r = hypot(dx, dz), sur = suave(10, 46, z) * suave(-8, -52, x), R = CABO.r + 2.6 * sin(3 * a + 0.4) + 1.8 * sin(7 * a + 2) + 0.9 * sin(13 * a) + 10 * sur, q = r / R;
  if (q >= 1) { const d = r - R, n = N(x, z); return 0.3 - 2.6 * suave(0, 1.6, d) - 0.34 * d - 17 * suave(15, 36 + 10 * sur, d) - 6 * suave(30, 60, d) + 0.9 * n * suave(0, 4, d) + 1.6 * max(0, sin(x * 0.42 + 2 * n) * sin(z * 0.38 + 1)) * suave(26, 14, d); }
  const sube = 1 - q, cresta = abs(sin(a * 7.5 + 0.8 * N(x * 0.6, z * 0.6))); let y = 5.2 * suave(0, 0.06, sube) + 38 * sube ** 1.12 + (2.3 * N(x, z) - 3.2 * (1 - cresta) ** 2) * suave(0.02, 0.2, sube) * suave(0.98, 0.7, sube); y = min(y, CABO.alto + 0.6);
  return y + (FARO.y - y) * suave(EXPLANADA + 4.5, EXPLANADA, hypot(x - FARO.x, z - FARO.z));
}
function bajo(x, z) { // pináculo alargado, con escalones y grietas
  const dx = (x - BAJO.x) / 1.3, dz = z - BAJO.z, a = atan2(dz, dx), n = N(x * 1.4, z * 1.4), r = hypot(dx, dz) * (1 + 0.13 * sin(3 * a + 1) + 0.09 * sin(5 * a + 2.4)) + 1.3 * n, q = r / BAJO.r; if (q > 1.4) return -99;
  const y = BAJO.cima - 5 * q - 24 * suave(0.22, 0.92, q + 0.06 * sin(9 * a + 2 * n)) - 9 * max(0, q - 0.9), e = 4.4, k = y / e, f = k - floor(k); return y * 0.45 + 0.55 * e * (floor(k) + suave(0.35, 0.95, f)) + 2 * N(x * 2.1, z * 2.1) * suave(0.03, 0.25, q) + 1.1 * N(x * 4.3 + 5, z * 4.3) * suave(0.1, 0.4, q);
}
export const altura = (x, z) => max(FONDO + 0.35 * N(x * 0.4, z * 0.4), monte(x, z), bajo(x, z));
export const PASO = 1.6, NX = 110, NZ = 64, nudo = (i, j) => altura(-X + i * PASO, -Z + j * PASO);
export function suelo(x, z) { const u = max(0, min(NX - 0.001, (x + X) / PASO)), v = max(0, min(NZ - 0.001, (z + Z) / PASO)), i = floor(u), j = floor(v), a = u - i, b = v - j; return (nudo(i, j) * (1 - a) + nudo(i + 1, j) * a) * (1 - b) + (nudo(i, j + 1) * (1 - a) + nudo(i + 1, j + 1) * a) * b; }
export const pendiente = (x, z, e = 0.8) => hypot(suelo(x + e, z) - suelo(x - e, z), suelo(x, z + e) - suelo(x, z - e)) / (2 * e);
export const SENDA = [[-88, 6], [-80, 12], [-70, 14.5], [-60, 13.5], [-51, 10], [-48, 5], [-48, -0.4]]; // [F] sube desde poniente y rodea el cerro; [H] trazado
// ---------- barcas ----------
export const BARCO = [29, -5, 2.4], BOYA = [37, -14], PESCA = [68, 20, -0.6]; // la de buceo amarrada a la boya del bajo; la de pesca, lejos de ella
// ---------- quien bucea: [talla, x, y, z, rumbo, cabeceo, vaivén, linterna] ----------
const T = 1.32; // tumbado
export const BUZOS = [
  ['g_buzo_luz', 29.2, -15.6, 2.8, -0.35 + PI, T, 0.5, 1], ['g_foto', 34.2, -14.2, 3.4, PI + 0.15, T - 0.25, 0.4, 0], ['g_buzo', 44.6, -10.6, 4.4, PI - 0.6, T, 0.6, 0],
  ['g_buza', 14.6, -21.6, 27.2, 1.25, T, 0.5, 1], ['g_buzo', 10.8, -20.2, 24.4, 1.15, T, 0.6, 0], ['g_buza', 49.6, -13.4, 7.2, -2.5, T, 0.5, 1],
  ['g_buzo_luz', -22, -7.4, 30.4, 2.1, T, 0.5, 0], ['g_buza', -18.4, -7.9, 33, 1.9, T, 0.5, 0],
];
export const BAJADA = { x: 36.4, z: -10.5, y0: -1.4, y1: -6.2 }; // dos que suben y bajan por el cabo de la boya
// ---------- gente en el cerro: [talla, x, z, rumbo] ----------
export const gente = [['v_foto', 14.4, 4.6, 1.3], ['v_apunta', 15.6, 1.2, 1.5], ['w_vestido', 15.3, -0.4, 1.9], ['w_nina', 14.4, 0.4, 1.5], ['v_guia', 3.2, 15.4, PI + 0.4], ['w_camiseta', 1.6, 13.9, 0.6], ['w_blusa', 4.6, 13.8, -0.7], ['v_plano', 5.4, 15.2, -1.6], ['w_abuela', 2.9, 17.2, PI], ['v_foto2', -7.4, 15.2, PI + 0.5], ['w_mochila', -14.8, 6, -1.3], ['w_brazos', -14.6, -7, -1.7], ['w_ella_movil', 13.8, -8.4, 1.2]].map(([k, x, z, g]) => [k, FARO.x + x, FARO.z + z, g]);
export const RONDA = [[12.3, 3], [12.3, -12.3], [-12.3, -12.3], [-12.3, 12.3], [12.3, 12.3]].map(([x, z]) => [FARO.x + x, FARO.z + z]); // paseo alrededor del edificio
// ---------- peces ----------
// Cada banco da vueltas en su óvalo: [talla, cuántos, centro, radios, vueltas por minuto, grosor, alto, tamaño]
export const BANCOS = [
  ['g_barracuda', 58, [54, -8.5, 7], [7.5, 6], 1.5, 3.2, 3.4, [0.85, 1.15]], ['g_lecha', 22, [37, -5.6, -12], [26, 24], 0.85, 3, 1.8, [0.85, 1.2]], ['g_denton', 9, [44, -9, -16], [29, 31], 0.4, 3, 3, [0.9, 1.25]],
  ['g_mojarra', 110, [24, -11, 2], [5.5, 2.6], 0.9, 1.7, 1.9, [0.8, 1.25]], ['g_mojarra', 90, [-21, -6.9, 34], [4.4, 2], 0.8, 1.6, 0.9, [0.7, 1.1]], ['g_mojarra', 90, [40, -21.6, 27], [5.5, 1.6], 0.7, 1.3, 1.5, [0.8, 1.2]],
  ['g_corva', 16, [25, -23, 7], [3.4, 1.4], 0.35, 1.1, 1.3, [0.9, 1.25]], ['g_denton', 5, [22, -20.4, 24.6], [15, 1.8], 0.45, 1.6, 1.6, [0.9, 1.2]], ['g_luna', 2, [12, -13, 26], [7, 4], 0.3, 1.5, 2.5, [0.95, 1.1]],
];
// Meros sueltos, cada uno en su sitio: x, y, z, rumbo, tamaño
export const MEROS = [[45.6, -15.6, 2.6, -1.9, 1.15], [43.2, -14.1, 2, -1.5, 0.95], [47.4, -17.1, 2.4, -2.2, 1.3], [41.4, -16.2, 2.6, 1.5, 1], [30.6, -18.8, 3.8, 1.2, 1.1], [57.6, -17.4, -1.6, 2.6, 1.05], [24, -23.4, 26.5, 1.7, 1.2]];
export function banco([, n, c, r, w, g, h, e], i, t) { // punto y rumbo del pez i
  const az = (k) => { const v = sin(i * 12.9898 + k * 78.233 + n) * 43758.5453; return v - floor(v); }, corro = r[0] > 12 ? 1.1 : 2 * PI, a = az(1) * corro + (t * w * 2 * PI) / 60, d = (az(2) - 0.5) * g, s = 0.25 * sin(t * 0.5 + az(5) * 6), u = (r[0] + d) * cos(a), v = (r[1] + d) * sin(a);
  return [c[0] + u, c[1] + (az(3) - 0.5) * h + s, c[2] + v, atan2(-(r[0] + d) * sin(a), (r[1] + d) * cos(a)), e[0] + (e[1] - e[0]) * az(4)];
}
export const focosDe = { alta: 7, media: 6, ligera: 4 };
export const luz = { sol: [0xffe2b8, 5.0], relleno: [0xb8cbe0, 0x7a6a52, 0.75], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 1.48, halo: 0.04, bruma: [0.42, 0.50, 0.58], densidad: 0.00025 } };
const dentro = (x, z) => abs(x) < X && abs(z) < Z;
export const enPecio = (x, z) => { const s = sin(PECIO.yaw), c = cos(PECIO.yaw), dx = x - PECIO.x, dz = z - PECIO.z; return [dx * c - dz * s, dx * s + dz * c]; }; // costado y eslora
// Altura maciza bajo la cámara. Bajo el agua se puede mirar: solo cuentan el fondo y el casco
export function macizo(x, z, entero = true) {
  if (!dentro(x, z)) return -34; const dx = x - FARO.x, dz = z - FARO.z, r = hypot(dx, dz), m = FARO.lado / 2;
  if (r < 5.2 && (entero || dz < 0)) return FARO.y + FARO.torre + 1; if (abs(dx) < m + 0.6 && dz > -m - 0.6 && dz < (entero ? m + 0.6 : 0)) return FARO.y + FARO.alto + 1.2;
  const [a, b] = enPecio(x, z); if (abs(a) < PECIO.B / 2 + 0.4 && abs(b) < PECIO.L / 2 + 0.5) return PECIO.y + PECIO.H + 2.2; return altura(x, z);
}
export const vistas = {
  conjunto: { texto: 'El cabo entero', a: 0.42, b: 0.24, d: 250, t: [-2, 14, 0], vertical: { a: 0.36, b: 0.4, d: 390, t: [-6, 8, 0] } },
  faro: { texto: 'El faro', a: 0.55, b: 0.08, d: 92, ancho: 1.3, t: [-46, 54, -19] },
  linterna: { texto: 'La linterna', a: 0.7, b: 0.2, d: 15, ancho: 1.3, t: [-48, 78, -19] },
  capitel: { texto: 'El capitel', a: 0.3, b: -0.12, d: 20, ancho: 1.3, t: [-48, 72, -19] },
  explanada: { texto: 'La explanada', a: 0.75, b: 0.3, d: 20, ancho: 1.35, t: [-46, 33.4, -5] },
  interior: { texto: 'El faro por dentro', a: 0.16, b: 0.2, d: 27, ancho: 1.35, t: [-48, 39, -21], abre: true },
  escalera: { texto: 'La escalera', a: 0.12, b: 0.06, d: 24, ancho: 1.2, t: [-48, 62, -20], abre: true },
  pradera: { texto: 'La pradera', a: 0.5, b: 0.2, d: 14, ancho: 1.35, t: [-20, -9, 31.4] },
  barco: { texto: 'El barco de buceo', a: 0.35, b: 0.3, d: 17, ancho: 1.35, t: [29, 1.2, -5] },
  bajo: { texto: 'El bajo', a: 0.1, b: 0.05, d: 46, ancho: 1.35, t: [36, -14.5, -6] },
  gorgonias: { texto: 'Las gorgonias', a: 0.35, b: 0.06, d: 9.5, ancho: 1.3, t: [30.6, -16.4, 0.6] },
  meros: { texto: 'Los meros', a: -0.3, b: 0.12, d: 7.5, ancho: 1.3, t: [44.6, -15.6, 1.4] },
  barracudas: { texto: 'Las barracudas', a: 0.5, b: -0.04, d: 24, ancho: 1.35, t: [51, -8, 2] },
  pecio: { texto: 'El Naranjito', a: 0.22, b: 0.14, d: 52, ancho: 1.35, t: [30, -25.5, 33] },
  proa: { texto: 'La proa', a: -0.72, b: 0.1, d: 15, ancho: 1.3, t: [6.4, -25, 34.4] },
  maquinas: { texto: 'La sala de máquinas', a: 0.5, b: 0.95, d: 14, ancho: 1.3, t: [46.2, -26, 33.4] },
  pesca: { texto: 'La barca de pesca', a: -0.6, b: 0.26, d: 14, ancho: 1.35, t: [68, 1.2, 20] },
}; void T;
