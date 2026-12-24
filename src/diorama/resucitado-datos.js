// La carrera de la Virgen: Domingo de Resurrección de 2026 ante la iglesia de Santa María de Gracia. La Virgen del Amor Hermoso llega y el Resucitado la recibe. Metros.
// Origen en el centro de la fachada; la calle va por X y se abre hacia +Z. La Virgen llega desde +X. Y = 0 es el enlosado.
// [P] planos y huellas del Ayuntamiento y OpenStreetMap. [D] consta en la web de la cofradía o en la prensa. [V] visto en fotografías. [H] hipótesis de la maqueta.
const { abs, max, min, hypot, PI, floor, sin } = Math, H = PI / 2;
export const X0 = -25, X1 = 26, Z0 = -11, Z1 = 12.4, EJE = 6.2; // [P] la calle mide aquí entre 10 y 16 m de lado a lado
export const contorno = [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]];
export const dentro = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1;
// ---------- fachada ---------- [P] unos 33 m sobre la calle del Aire; a la derecha no hay casas: la iglesia hace esquina con la calle San Miguel
// [V] siete calles entre pilastras dobles, ático con la Virgen y cruz, torre a la izquierda; alturas [H]
export const iglesia = { x: 16.5, centro: 4.9, calles: [8.77, 12.63], alero: 11.2, atico: 14.5, alto: 15.6, puerta: { w: 3.9, b: 6.5 }, lateral: { x: 10.7, w: 1.9, a: 0.45, b: 3.95 }, torre: { x: -14.55, z: -2.55, w: 3.7, y: 12.7, alto: 18.2 } };
export const NAVE = { w: 8.6, z0: -10.4, z1: -0.9, alto: 9.6 };
export const faroles = [[-8.77, 4.7], [8.77, 4.7]];
export const jardineras = [[18.3, -1.6], [18.3, -4.6], [18.3, -7.6], [24.9, -1.6], [24.9, -4.6], [24.9, -7.6]];
// Perfil del remate: ático central recto con un pedestal curvo en medio; a los lados, media caña que baja al ático de las calles laterales
export const remate = (x) => { const a = abs(x), { x: L, centro: c, alero: A, atico: K, alto: T } = iglesia, s = (u) => u * u * (3 - 2 * u); if (a > L - 1.54) return A + 1.5; if (a > c) return A + 1.15 + (K - A - 1.15) * (1 - Math.sqrt(max(0, 1 - max(0, 1 - (a - c) / 3.0) ** 2))); return a > 1.75 ? K : K + (T - K) * s(min(1, (1.75 - a) / 1.15)); };

// ---------- los tronos ----------
export const PASO_T = 1.2, COMPAS_T = 2 * PASO_T, CICLO = 24 * COMPAS_T; // cien pasos por minuto
export const trono = { base: 1.46, vara: 7.9, y: 1.53, sep: 0.52, hombro: 0.153, fondo: 0.62 };
export const AVANCE = { ini: 2, dura: 15, largo: 15 };
export const falta = (t) => { const u = min(1, max(0, (t - AVANCE.ini) / AVANCE.dura)); return AVANCE.largo * (1 - (u < 0.8 ? u * 1.111 : 0.8888 + 0.1112 * (1 - ((1 - u) / 0.2) ** 2))); };
export const andando = (t) => max(0, min(1, (falta(t - 0.05) - falta(t + 0.05)) / 0.1 / ((AVANCE.largo * 1.111) / AVANCE.dura)));
// Los dos tronos se inclinan a la vez, una y otra vez, mientras dura la escena
export const SALUDO = { ini: 19.2, dura: 7, cada: CICLO / 2 };
export const saludo = (t) => { if (t < SALUDO.ini) return 0; const u = ((t - SALUDO.ini) % SALUDO.cada) / SALUDO.dura; return u < 1 ? sin(PI * u) ** 2 : 0; };
export const tronos = { resucitado: { w: 2.2, l: 4.0, giro: H, en: (s) => [-4.9 - s * 0.26, EJE] }, amor: { w: 2.2, l: 3.9, giro: -H, en: (s) => [4.9 + s, EJE] } };
// Cada cual va por fuera de su vara, que descansa en el hombro de dentro
export const portan = ({ w, l }) => { const o = [], { sep, fondo, hombro } = trono, fuera = (x) => x + Math.sign(x) * hombro; for (const s of [1, -1]) for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) o.push([fuera((i - 2.5) * sep), s * (l / 2 + 0.46 + j * 0.92)]); const n = floor((l - 0.5) / fondo); for (const s of [1, -1]) for (let j = 0; j < n; j++) o.push([fuera(s * (w / 2 + 0.14)), (j - (n - 1) / 2) * fondo]); return o; };
// ---------- quién forma y dónde: [x, z, giro] ----------
const fila = (x0, x1, n, z, g) => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), z, g]), N = EJE - 2.35, S = EJE + 2.35;
export const formacion = {
  azules: [...fila(9.6, 24.6, 12, N, 0), ...fila(9.6, 24.6, 12, S, PI)], blancos: [...fila(-12.9, -2.6, 9, N, 0), ...fila(-12.9, -2.6, 9, S, PI)],
  romanos: [...fila(-23.9, -16.2, 8, 2.05, 0.3)], oficial: [-14.9, 2.35, 0.1], mayordomos: [[0.05, N + 0.2, 0.2], [1.0, N + 0.25, -0.3], [-1.0, S - 0.2, PI - 0.3], [-0.05, S - 0.25, PI + 0.2]], cabo: [1.98, 3.95], banda: [], director: [-13.7, EJE, -H],
};
{ const F = [['clarinete', 'clarinete', 'clarinete', 'clarinete'], ['clarinete', 'trompeta', 'trompeta', 'clarinete'], ['trompeta', 'trompeta', 'trompeta', 'trompeta'], ['trombon', 'trombon', 'trombon', 'tuba'], ['tuba', 'trombon', 'trombon', 'tuba'], ['caja', 'platos', 'bombo', 'caja']]; F.forEach((f, i) => f.forEach((q, j) => formacion.banda.push(['y_' + q, -15.7 - i * 1.3, EJE - 1.65 + j * 1.1 + 0.02 * i, H]))); }
export const barrido = (x, z, m = 0) => z > EJE - 1.75 - m && z < EJE + 1.75 + m && x > -24 - m;
const F = formacion, fijos = [...F.azules, ...F.blancos, ...F.romanos, F.oficial, ...F.mayordomos, ...F.banda.map((b) => b.slice(1))];
export const zonas = [[-24.4, 25.4, 9.15, 11.95], [-24.4, 25.4, 0.75, 3.25], [17.4, 25.6, -3.6, 0.75]];
export function gentio(rnd, tope, junto = 1) {
  const o = [], ok = (x, z) => dentro(x, z) && !barrido(x, z, 0.45) && !fijos.some(([a, b]) => hypot(a - x, b - z) < 0.72) && !(abs(x) < 2.4 && z < 3) && !(x < -14 && z < 3.3) && !(z < 2.1 && abs(abs(x) - iglesia.lateral.x) < 1.9) && (z > 0.7 || x > iglesia.x + 0.6) && !jardineras.some(([a, b]) => hypot(a - x, b - z) < 0.85); // libre el paso de la puerta y el sitio de los romanos
  for (const [x0, x1, z0, z1] of zonas) { const n = Math.round((x1 - x0) * (z1 - z0) * 90); for (let i = 0; i < n; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (!ok(x, z)) continue; const r = min(0.8, 0.46 + 0.01 * max(0, abs(x) - 9)) * junto * rnd(1, 1.15); if (o.every(([a, b]) => hypot(a - x, b - z) > r)) o.push([x, z]); } }
  return o.sort((a, b) => abs(a[0]) - abs(b[0])).slice(0, tope);
}
// ---------- casa contigua ---------- [V] a la izquierda, una casa clara y estrecha de tres plantas; a la derecha, la calle San Miguel
export const casas = [{ x: X0, L: 8.5, mat: 'cremaR', vanos: 3, plantas: 2, tienda: 1 }];
export const altoCasa = ({ plantas }) => 4.05 + plantas * 3.25;
// ---------- cámara ----------
export function macizo(x, z, _techada = true, s = 0) {
  const L = iglesia.x;
  if (z < 0.6 && z > Z0 - 0.4) { if (x > -L - 0.2 && x < L + 0.35) return x < -12.2 ? iglesia.torre.alto + 2.2 : abs(x) < 5.4 ? iglesia.alto + 2.3 : 14.6; if (x > X0 - 0.4 && x <= -L) return 14; }
  if (z < 1.7 && x > X0 && x < -L) return 12.6;
  for (const T of Object.values(tronos)) { const [a, b] = T.en(s), u = abs(z - b), v = abs(x - a); if (u < T.w / 2 + 0.3 && v < T.l / 2 + 0.2) return T === tronos.amor ? (hypot(u, x - a - 0.42) < 0.55 ? 6.7 : 3.1) : hypot(u, v) < 0.62 ? 6 : v > 0.95 && u > 0.35 ? 4.75 : 3.8; if (u < T.w / 2 + 0.6 && v < trono.vara / 2) return 1.85; }
  return 0;
}
// 5 de abril de 2026, 14:45 (hora oficial): el sol va algo pasado del sur, a unos 57° de altura, y da de frente en la fachada [calculado]
export const SOL = [0.253, 0.839, 0.482];
export const luz = { sol: [0xffecd0, 4.6], relleno: [0xbcd0e8, 0x9a8468, 0.62], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 1.18, halo: 0.05, bruma: [0.6, 0.66, 0.72], densidad: 0.0002 } };
export const focosDe = { alta: 6, media: 5, ligera: 3 };
const R = tronos.resucitado.en(0), V = tronos.amor.en(0);
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.34, b: 0.5, d: 58, t: [0.5, 4, -0.5], vertical: { a: 0.3, b: 0.6, d: 108, t: [0.5, 4.5, -0.5] } },
  encuentro: { texto: 'El encuentro', a: 0.0, b: 0.13, d: 15.5, ancho: 1.7, t: [0, 3.5, EJE - 0.6] },
  carrera: { ancla: 'amor', texto: 'La carrera', a: -1.24, b: 0.13, d: 9.6, ancho: 1.5, t: [V[0] - 0.6, 2.9, V[1]] },
  saludo: { texto: 'La reverencia', a: 0.42, b: 0.3, d: 13, ancho: 1.6, t: [0, 3.2, EJE] },
  resucitado: { ancla: 'resucitado', texto: 'El Resucitado', a: 1.12, b: 0.02, d: 6.8, ancho: 1.12, t: [R[0], 4.75, R[1]] },
  rostro: { ancla: 'resucitado', texto: 'El rostro', a: 1.3, b: 0.0, d: 1.05, ancho: 1.3, t: [R[0] + 0.03, 5.43, R[1]] },
  mano: { ancla: 'resucitado', texto: 'La mano en alto', a: 1.0, b: -0.06, d: 1.3, ancho: 1.3, t: [R[0] + 0.16, 5.56, R[1] + 0.3] },
  tulipas: { ancla: 'resucitado', texto: 'Las tulipas azules', a: 0.55, b: 0.1, d: 3.6, ancho: 1.3, t: [R[0] + 0.9, 3.65, R[1] + 0.7] },
  canastilla: { ancla: 'resucitado', texto: 'La talla dorada', a: 0.1, b: 0.2, d: 3.9, ancho: 1.4, t: [R[0], 3.1, R[1] + 0.5] },
  virgen: { ancla: 'amor', texto: 'La Virgen bajo palio', a: -1.2, b: 0.0, d: 7.8, ancho: 1.12, t: [V[0], 4.6, V[1]] },
  amor: { ancla: 'amor', texto: 'La Virgen del Amor Hermoso', a: -1.36, b: 0.0, d: 1.4, ancho: 1.2, t: [V[0] + 0.3, 4.86, V[1]] },
  corona: { ancla: 'amor', texto: 'La corona', a: -1.05, b: 0.06, d: 1.3, ancho: 1.3, t: [V[0] + 0.34, 5.12, V[1]] },
  palio: { ancla: 'amor', texto: 'El palio', a: -0.4, b: 0.02, d: 5.2, ancho: 1.4, t: [V[0], 5.75, V[1] + 0.6] },
  plata: { ancla: 'amor', texto: 'La plata y las luces', a: -0.75, b: 0.12, d: 3.7, ancho: 1.3, t: [V[0] - 1.0, 3.2, V[1] + 0.6] },
  portapasos: { ancla: 'amor', texto: 'Los portapasos', a: -1.2, b: 0.14, d: 2.6, ancho: 1.2, t: [V[0] - 2.6, 1.55, V[1] + 0.5] },
  fachada: { texto: 'Santa María de Gracia', a: 0.14, b: 0.13, d: 34, ancho: 1.7, t: [0.4, 8.4, 0] },
  hornacina: { texto: 'La Virgen del ático', a: 0.3, b: 0.0, d: 9.5, ancho: 1.4, t: [0, 12.7, 0.2] },
  campanario: { texto: 'El campanario', a: 0.4, b: 0.03, d: 11.5, ancho: 1.3, t: [-14.55, 15.4, -1.5] },
  santos: { texto: 'Los santos de piedra', a: 0.16, b: 0.03, d: 10.5, ancho: 1.7, t: [10.6, 4.4, 0] },
  esquina: { texto: 'La esquina de San Miguel', a: 0.86, b: 0.2, d: 25, ancho: 1.5, t: [13.5, 7.4, -3] },
  puerta: { texto: 'La puerta', a: 0.2, b: 0.1, d: 10.5, ancho: 1.3, t: [0, 3.4, 0] },
  azules: { texto: 'El tercio de la Virgen', a: 0.72, b: 0.12, d: 4.6, ancho: 1.3, t: [13.5, 1.45, N] },
  blancos: { texto: 'Penitentes del Resucitado', a: -0.62, b: 0.1, d: 3.9, ancho: 1.2, t: [-9.6, 1.45, N] },
  romanos: { texto: 'Los soldados romanos', a: 1.08, b: 0.05, d: 4.1, ancho: 1.4, t: [-17.7, 1.35, 2.1] },
  banda: { texto: 'La banda', a: 1.25, b: 0.22, d: 9, ancho: 1.4, t: [-18.4, 1.3, EJE] },
  balcones: { texto: 'Los balcones', a: 0.42, b: 0.02, d: 9.5, ancho: 1.4, t: [-20.7, 6.6, 0.6] },
  publico: { texto: 'Entre el público', a: 0.5, b: 0.06, d: 4.2, ancho: 1.2, t: [-0.2, 1.7, 9.6] },
};
