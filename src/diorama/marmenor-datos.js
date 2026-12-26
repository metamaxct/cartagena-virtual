// El Mar Menor tradicional, a primeros de septiembre hacia 1955: balnearios de madera, molino salinero, salinas, vela latina y encañizada.
// Metros; x hacia el este, z hacia el sur; y = 0 en el agua de la laguna.
// [D] consta en una fuente; [F] leído en fotografías; [C] calculado; [H] hipótesis para la maqueta. Es una orilla compuesta: reúne lo que estaba repartido por toda la laguna.
const { sin, cos, PI, max, min, hypot, abs, atan2 } = Math;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const CICLO = 84;
export const X = 66, Z = 42, BASE = -6;
export const contorno = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]];
export const SOL = [-0.5, 0.52, 0.69]; // [H] media mañana avanzada
export const VIENTO = 1.1; // sureste. Rumbo de donde sopla: 0 = sur (+z), H = levante (+x). Lo comparten el molino, las velas y los trapos
export const MOTA = { x0: 26, x1: 33, y: 1.2 }; // [D] la mota separa la laguna de las charcas; [H] medidas
export const ORILLA = -40;
// ---------- el molino ----------
// [D] torre troncocónica de unos 10 m, caperuza cónica de madera y dos ruedas; aspas de 10 a 14 m, entendidas como vuelo total [H]; [F] ocho palos
export const MOLINO = { x: 32, z: 8, y: MOTA.y, r0: 3.15, r1: 2.15, alto: 10, cap: 2.5, palos: 8, L: 5.6, eje: 9.9 + 0.95, sale: 3.5, vuelta: 14, rueda: { x: 4.5, r: 2.35, y: 0.85, an: 0.95 } };
export const LLANO = { x0: 24.5, x1: 40, z0: -11, z1: 17 }; // ensanche de la mota bajo el molino y la casilla
export const CASILLA = { x: 32, z: -5.4, w: 5.2, l: 7.4, h: 3 }; // [F] casas bajas y blancas con teja junto al molino
export const CANAL = { x: 38.2, z0: 1.6, z1: 13.6, y: 1.26, an: 0.9 }; // recoge lo que suben las dos ruedas
export const FOSOS = [[24, 28.6, 5.6, 10.4], [35.3, 37.4, 5.6, 14.6], [24, 37.4, 13, 14.6]]; // agua de la laguna bajo cada rueda: x0, x1, z0, z1
// ---------- las charcas: [x0, x1, z0, z1, nivel, clase] ----------
// [D] calentadores y cristalizadores; se cosecha entre septiembre y noviembre
export const CHARCAS = [
  [42, 52.6, -38, -13.5, 0.5, 'verde'], [54.4, 65, -38, -13.5, 0.46, 'ocre'],
  [42, 52.6, -11.7, 14, 0.44, 'rosa'], [54.4, 65, -11.7, 14, 0.42, 'cuaja'],
  [35, 49, 18.8, 41, 0.4, 'cuaja'], [50.8, 65, 15.8, 41, 0.38, 'seca'],
];
export const NIVEL_MOTA = 0.95;
// ---------- balnearios: z de la pasarela, tipo, colores ----------
// [D] pasarela de 25 a 40 m por 1 de ancho y plataforma con casetas al final; [H] tamaño de las plataformas y colores
export const CUB = 0.95; // cubierta sobre el agua
export const BANOS = [
  { id: 'casa', z: 25, x0: ORILLA - 0.6, x1: -13.6, px: 8.4, pz: 9, color: 0x1f7a55, claro: 0xf4f1e6 },
  { id: 'pagoda', z: 3, x0: ORILLA - 0.6, x1: -14.6, px: 11, pz: 11, color: 0xb5342a, claro: 0xf6f0e2 },
  { id: 'cabina', z: -17, x0: ORILLA - 0.6, x1: -13, px: 8.6, pz: 8, color: 0x1e5c9a, claro: 0xf3f3ec },
];
// ---------- la barra y la encañizada ----------
export const BARRA = { z: -36.5, gola: [-3, 12] }; // La Manga, traída al borde
export const ENCANA = { z: -30, y1: 1.05, paranzas: [[-1.5, -28.4], [4.6, -26.6], [10.8, -28.4]], lado: 3 }; // [D] cañas de dos metros de alto y corral cuadrado
export const CHOZA = [-15, -38.6];
// ---------- terreno ----------
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.17 + 0.7) + 0.3 * sin(x * 0.63 - z * 0.47 + 2) + 0.2 * sin(z * 1.1 + x * 0.8 + 1);
const caja = (x, z, [x0, x1, z0, z1]) => min(x - x0, x1 - x, z - z0, z1 - z); // positivo dentro
export function altura(x, z) {
  const s = x - ORILLA - 0.8 * sin(z * 0.13) * suave(3, 0, abs(x - ORILLA) / 4); let y;
  if (s < 0) y = 0.05 + 1.25 * suave(0, -11, s) + 0.06 * N(x, z) * suave(-1, -5, s); else y = -0.62 * suave(0, 7, s) - 0.42 * suave(4, 28, s) - 1.5 * suave(26, 46, s) + 0.9 * suave(56, 67, s) + 0.05 * N(x, z) * suave(0, 4, s) + 0.04; // [D] pendiente muy leve; el máximo de la laguna es de unos 7 u 8 m
  { const d = BARRA.z - z + 0.9 * N(x * 0.6, 3), [g0, g1] = BARRA.gola, g = max(suave(1.5, -2.5, x - g0), suave(-1.5, 2.5, x - g1)); if (x > ORILLA && x < 40) { const a = -0.1 + 1.6 * suave(-0.5, 4, d) + 0.35 * N(x * 0.8, z * 0.9) * suave(0.5, 3, d), k = suave(-5, 0.4, d) * g; y = y * (1 - k) + a * k; } }
  if (x > 20) { const b = min(x - MOTA.x0, 41 - x < 0 || z > LLANO.z1 || z < LLANO.z0 ? MOTA.x1 - x : 99); const m = min(x - MOTA.x0, 99), en = MOTA.y * suave(-1.3, 0.2, m); if (m > -1.6) y = max(y, y * (1 - suave(-1.6, -1.1, m)) + en); void b;
    let c = -9; for (const q of CHARCAS) c = max(c, caja(x, z, q)); if (x > 33.2) { const l = caja(x, z, [LLANO.x0, LLANO.x1, LLANO.z0, LLANO.z1]); const plano = l > 0 ? MOTA.y : NIVEL_MOTA + (MOTA.y - NIVEL_MOTA) * suave(3, 0, -l); y = plano; } if (c > -0.75) y = y + (-0.1 - y) * suave(-0.75, 0.15, c); for (const f of FOSOS) { const d = caja(x, z, f); if (d > -0.35) y = y + (-1.1 - y) * suave(-0.35, 0.05, d); } }
  return y;
}
export const PASO = 0.75, NX = Math.round((2 * X) / PASO), NZ = Math.round((2 * Z) / PASO), nudo = (i, j) => altura(-X + i * PASO, -Z + j * PASO);
export function suelo(x, z) { const u = max(0, min(NX - 0.001, (x + X) / PASO)), v = max(0, min(NZ - 0.001, (z + Z) / PASO)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (nudo(i, j) * (1 - a) + nudo(i + 1, j) * a) * (1 - b) + (nudo(i, j + 1) * (1 - a) + nudo(i + 1, j + 1) * a) * b; }
// ---------- casas de la orilla: [x, z, fondo, ancho, alto, color] ----------
export const CASAS = [[-60, -31, 9, 12, 3.7, 0], [-60, -17.5, 9, 11, 3.5, 1], [-60, -3, 9, 14, 3.9, 2], [-60, 13, 9, 12, 3.6, 3], [-60, 29, 9, 13, 3.8, 0]];
// ---------- barcos ----------
// Dos laúdes dan bordadas en ocho: suben ciñendo por el centro y viran siempre con el viento a favor
export const OCHO = { x: 11.5, z: 8, ax: 5.2, az: 17.5, giro: -0.23, T: 84 };
export function bordada(t, f = 0) { const s = (t * 2 * PI) / OCHO.T + f, c = cos(OCHO.giro), n = sin(OCHO.giro), u = OCHO.ax * sin(2 * s), w = OCHO.az * sin(s), du = 2 * OCHO.ax * cos(2 * s), dw = OCHO.az * cos(s), x = OCHO.x + u * c + w * n, z = OCHO.z - u * n + w * c, dx = du * c + dw * n, dz = dw * c - du * n, g = atan2(dx, dz); return { x, z, g, v: (hypot(dx, dz) * 2 * PI) / OCHO.T, de: sin(VIENTO - g), cine: cos(VIENTO - g) }; }
export const LAUD = { L: 8.8, B: 2.6 }, BOTE = { L: 4.4, B: 1.6 }; // [D] esloras; [H] mangas
export const FASES = [0.35, 0.35 + PI * 0.62];
export const REDES = { x: 8.4, z: -19.6, g: -1.04 }; // laúd fondeado que cobra la red
export const BARCA_PUNTAL = [23.2, 27, 0.06]; // amarrado a la mota con la vela aferrada
export const PLANCHA = { x: 15.6, z: -26.4, g: -1.9 }; // plancha de la encañizada
export const VARADOS = [[-43.4, 14.6, 1.75], [-43.8, -8.6, 1.4], [-43, 34.6, 1.6]];
// ---------- gente: [talla, x, z, rumbo] ----------
export const LAMINA = 0; // el agua
// de pie dentro del agua, junto a las plataformas
export const EN_REMOJO = [['l_banista', -17.4, 32.4, 0.6], ['l_banista_moja', -15.7, 31.6, -1.6], ['l_hombre_moja', -20.6, 28.8, 1.2], ['l_banista', -21.4, -4.6, -0.9], ['l_hombre_moja', -23, -5.8, 0.8], ['l_banista_moja', -20.2, -7.4, 0.2], ['l_banista', -19.4, -22.6, 2.4]];
export const PLAYA = [['w_g_senora_mayor', -47.6, 6.4, 1.4], ['l_verano', -46.8, 3.8, 1.2], ['l_nina', -44.8, 7.2, 1.9], ['l_nino', -43.6, 8, -1.8], ['l_verano', -46.0, 22.2, 1.6], ['l_paja', -46.6, 21.0, 1.2], ['l_paja', -43.2, -14.6, 1.5], ['l_nina', -46.2, 27.6, 1.5], ['w_g_viejo', -45.4, -2, 1.5], ['w_g_pescador', -44.2, -5.6, 2.6]];
// asiento: altura del asiento de la talla; los de verano lo llevan a 0,85
export const SENTADOS = [['l_sentada', -52.4, 14.6, 1.5, 0.44], ['w_g_viejo_banco', -53.2, -16.2, 1.4, 0.44], ['q_senora_teje', -53.1, -18.4, 1.8, 0.42], ['q_redero', -45.9, -26.9, 0.9, 0.42], ['l_sentado', -53.3, 12.1, 1.2, 0.44]];
export const SALINEROS = [['l_pico', 54.4, 34.4, 2.6], ['l_pico', 57, 36.4, 2.2], ['l_pala', 55.2, 30.6, -1.2], ['l_pala', 60.4, 33.6, 1.7], ['l_pala', 61.4, 24.4, -2.2], ['l_paja', 52.8, 24.2, 1.1]];
export const MONTONES = [[53.4, 28.6, 0.9], [57.4, 28.2, 1.05], [61.8, 28.4, 0.95], [62.8, 34.2, 0.85], [53.6, 21.4, 1], [58, 21, 1.1], [62.6, 20.8, 0.9]]; // x, z, alto
export const CAPACHOS = [[60, 31.6], [57.6, 24.6], [50.4, 24.6], [50.4, 14.9], [40.6, 14.9], [40.6, 17.9], [49.2, 17.9], [49.2, 32]]; // ida y vuelta de quien carga con la sal
export const ACOPIO = [37.2, 21.6];
// ---------- focos, luz y vistas ----------
export const focosDe = { alta: 5, media: 4, ligera: 3 };
export const luz = { sol: [0xffe6c0, 5.0], relleno: [0xbcd0e4, 0x8a7a5e, 0.75], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 1.42, halo: 0.04, bruma: [0.55, 0.62, 0.68], densidad: 0.0003 } };
const dentro = (x, z) => abs(x) < X && abs(z) < Z;
export function macizo(x, z, entero = true) {
  if (!dentro(x, z)) return BASE - 3; const M = MOLINO, r = hypot(x - M.x, z - M.z);
  if (r < 3.4 && (entero || z < M.z)) return M.y + M.alto + M.cap + 0.5; if (abs(z - M.z) < 2.6 && abs(abs(x - M.x) - M.rueda.x) < 0.9) return M.y + M.rueda.y + M.rueda.r;
  if (abs(x - CASILLA.x) < CASILLA.w / 2 + 0.4 && abs(z - CASILLA.z) < CASILLA.l / 2 + 0.4) return CASILLA.h + 3; for (const [a, b, w, l, h] of CASAS) if (abs(x - a) < w / 2 + 0.4 && abs(z - b) < l / 2 + 0.4) return h + 3.4;
  for (const b of BANOS) if (x > b.x1 - 0.3 && x < b.x1 + b.px + 0.3 && abs(z - b.z) < b.pz / 2 + 0.3) return entero || z < b.z ? CUB + (b.id === 'pagoda' ? 5.6 : 4) : CUB; return max(0, altura(x, z));
}
export const vistas = {
  conjunto: { texto: 'La orilla entera', a: 0.42, b: 0.42, d: 168, t: [0, 1, 0], vertical: { a: 0.36, b: 0.56, d: 345, t: [0, 0, 0] } },
  balnearios: { texto: 'Los balnearios', a: 0.75, b: 0.2, d: 50, ancho: 1.3, t: [-18, 1.6, 6] },
  pagoda: { texto: 'La pagoda', a: 0.95, b: 0.16, d: 21, ancho: 1.35, t: [-9.6, 2.6, 3] },
  puerta: { texto: 'La puerta y la pasarela', a: -1.15, b: 0.16, d: 11, ancho: 1.35, t: [-38, 1.9, 25] },
  casetas: { texto: 'Las casetas por dentro', a: 0.2, b: 0.82, d: 13, ancho: 1.35, t: [-9.5, 1.4, -0.6], abre: true },
  cabina: { texto: 'La cabina del barco', a: 0.7, b: 0.18, d: 17, ancho: 1.35, t: [-9.2, 2, -17] },
  velas: { texto: 'Los laúdes', a: -0.12, b: 0.13, d: 46, ancho: 1.2, t: [10.5, 3.4, 5] },
  redes: { texto: 'La red', a: 0.75, b: 0.24, d: 13, ancho: 1.35, t: [8.8, 0.9, -19] },
  encanizada: { texto: 'La encañizada', a: 0.55, b: 0.42, d: 24, ancho: 1.35, t: [5, 0.4, -29] },
  molino: { texto: 'El molino', a: 0.8, b: 0.14, d: 33, ancho: 1.25, t: [32, 7, 8] },
  velamen: { texto: 'Las ocho velas', a: 1.2, b: 0.05, d: 20, ancho: 1.3, t: [33.5, 11.8, 9] },
  dentro: { texto: 'El molino por dentro', a: 0.05, b: 0.12, d: 21, ancho: 1.3, t: [32, 6.2, 7.4], abre: true },
  ruedas: { texto: 'Las ruedas de agua', a: 0.62, b: 0.22, d: 13, ancho: 1.3, t: [35.6, 2.4, 8.6] },
  salinas: { texto: 'Las charcas', a: 0.5, b: 0.5, d: 52, ancho: 1.3, t: [52, 0, 8] },
  cosecha: { texto: 'La cosecha de sal', a: 0.35, b: 0.24, d: 19, ancho: 1.35, t: [57.6, 1, 29.6] },
}
// Donde se pisa en las salinas: la costra de sal queda algo por debajo del nivel que tuvo el agua
export function piso(x, z) { const q = CHARCAS.find((c) => x > c[0] - 0.4 && x < c[1] + 0.4 && z > c[2] - 0.4 && z < c[3] + 0.4); return q ? max(suelo(x, z), q[4] - 0.13) : suelo(x, z); }
