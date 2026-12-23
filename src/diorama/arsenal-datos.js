// El Arsenal de Cartagena, una mañana de octubre de 1775. Metros; x hacia el este, z hacia el sur; y = 0 en el agua de la dársena.
// [D] consta en una fuente; [P] leído en el plano de 1799; [C] calculado; [H] hipótesis para la maqueta. Pie de Burgos: 0,2786 m.
const { sin, cos, PI, max, min, abs, hypot } = Math;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const PIE = 0.2786, CICLO = 90;
export const MUELLE = 1.25, FONDO = -8.2, BASE = -13; // altura del muelle, fondo de la dársena y corte del tablero [H]
export const X0 = -52, X1 = 96, Z0 = -113, Z1 = 40, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
export const SOL = [-0.5, 0.62, 0.6]; // [C] media mañana de octubre: sol al sureste, girado para alumbrar las bocas de los diques [H]
// ---------- diques secos ----------
// [D] vaso del grande: 225 × 45 pies en el plan y 256 × 78 arriba, cinco gradas por lado y boca de 52 pies; hojas de 30 × 24 pies cerradas a 135°
export const DIQUE = { suelo: -6.4, w0: 45 * PIE / 2, w1: 78 * PIE / 2, gradas: 5, boca: 52 * PIE / 2, entra: -16, sale: 4, cabeza: 14, gozne: -6, largo: 225 * PIE };
export const HUELLA = (DIQUE.w1 - DIQUE.w0) / (DIQUE.gradas - 1), PELDANO = (MUELLE - DIQUE.suelo) / DIQUE.gradas, ALARGA = (256 - 225) * PIE / (DIQUE.gradas - 1);
export const diques = { grande: { x: 0, largo: DIQUE.largo }, chico: { x: X0, largo: DIQUE.largo - 10.3 } }; // [D] 91,36 y 81,02 m con la entrada; el pequeño lo corta el tablero por su eje
export const ancho = (k) => DIQUE.w0 + k * HUELLA, centro = (d) => DIQUE.entra - d.largo + DIQUE.cabeza, cabo = (d, k) => centro(d) - DIQUE.cabeza - k * ALARGA;
// Media anchura del escalón k en z
export function media(d, k, z) { const c = centro(d), h = DIQUE.cabeza + k * ALARGA; if (z > DIQUE.entra) return DIQUE.boca; if (z >= c) return ancho(k); const u = (c - z) / h; return u >= 1 ? 0 : ancho(k) * (1 - u * u) ** 0.56; }
export const PUERTA = { largo: DIQUE.boca / cos(PI / 8), alto: 24 * PIE, angulo: PI / 8 }; // [C] cada hoja se aparta 22,5° de la línea recta
// Vuelta de noventa segundos del dique pequeño: se cierra, se achica, queda en seco, se llena y se abre
export function agua(t) { const u = ((t % CICLO) + CICLO) % CICLO; return { u, nivel: u < 9 ? 0 : u < 64 ? -6.2 * suave(9, 64, u) : u < 71 ? -6.2 : -6.2 * (1 - suave(71, 82, u)), abre: u < 45 ? 1 - suave(0, 7, u) : suave(83, 90, u), achica: suave(8, 11, u) * (1 - suave(62, 65, u)), llena: suave(70, 72, u) * (1 - suave(80, 82.5, u)) }; }
// ---------- poza de bombas ----------
// [D] entre los dos diques, cuatro pies más honda, con dos pisos de bombas de rosario; [P] planta de unos 11 × 30 m
export const POZA = { x0: -31.6, x1: -20.4, z0: -43, z1: -13, suelo: DIQUE.suelo - 4 * PIE, bajo: -4.5, alto: -0.7, corredor: 3.5, zm: -30.4, muros: 4.4 };
export const bombas = []; for (const piso of [1, 0]) for (const k of [-1, 1]) for (let i = 0; i < 8; i++) bombas.push({ x: (POZA.x0 + POZA.x1) / 2 + k * ((POZA.x1 - POZA.x0) / 2 - 1.75), y: piso ? POZA.alto : POZA.bajo, z: POZA.z1 - 1.5 - i * 1.98, k, piso, activa: piso ? [0, 1, 3, 4, 6].includes((i + (k > 0 ? 1 : 0)) % 8) && i < 7 : [1, 4].includes(i) });
export const VUELTA = 2.25, GOLPE = 5; // segundos por vuelta de manivela [H] y por golpe de la máquina: doce por minuto [D]
// Dos máquinas de fuego: una trabaja y otra queda de retén [D]
export const maquinas = [{ x: -28.7, anda: true }, { x: -23.3, anda: false }].map((m) => ({ ...m, cil: -39.4, eje: -35.2, pozo: -31, balancin: MUELLE + 7.4 }));
export const balanceo = (t) => { const u = ((t / GOLPE) % 1 + 1) % 1; return u < 0.42 ? -1 + 2 * suave(0, 0.42, u) : u < 0.5 ? 1 : 1 - 2 * suave(0.5, 0.96, u); }; // baja el émbolo con fuerza y vuelve por su peso
// ---------- navíos de 70 cañones ----------
// [D] el San Justo, de 70, medía 190 pies de eslora; [C] manga de unos 51 pies
export const NAVIO = { L: 190 * PIE, B: 51 * PIE, yb: 6.1 };
export const casamata = (t) => 10.5 + 2.1 * suave(0.42, 0.4, t) + 1.5 * suave(0.12, 0.1, t) + 1.5 * suave(0.79, 0.81, t) + 1.5 * (abs(t - 0.52) * 2) ** 2.2; // borda, contada desde la quilla
export function forro(t, y) { // t: 0 popa … 1 proa; y: altura desde la quilla. Devuelve media manga y z
  const { L, B, yb } = NAVIO, popa = suave(0, 0.3, t), proa = 1 - suave(0.66, 0.985, t), U = min(1, max(0, y / yb)), W = (B / 2) * (t < 0.4 ? 0.7 + 0.3 * sin((t / 0.4) * PI / 2) : t > 0.68 ? max(0, 1 - ((t - 0.68) / 0.32) ** 2.5) ** 0.62 : 1), e = popa * proa, lleno = (1 - (1 - U) ** 2.9) ** 0.66, fino = U ** (1.5 + 2.6 * (1 - popa));
  let w = W * (fino + (lleno - fino) * e ** 0.8); if (y > yb) w *= 1 - 0.16 * ((y - yb) / 5) ** 1.25;
  const z = (t - 0.5) * L - 5.2 * (1 - min(1, y / 7.4)) ** 2 * suave(0.84, 1, t) + 1.4 * (1 - min(1, y / 7)) * (1 - suave(0, 0.09, t)) - 0.42 * max(0, y - 7.6) * (1 - suave(0, 0.07, t)) + 0.16 * max(0, y - 7.4) * suave(0.93, 1, t);
  return [max(0.16, w), z];
}
export const CARENA = { x: 0, y: DIQUE.suelo + 3 * PIE + 0.35, z: -47.5 }; // [D] picaderos de tres pies
// ---------- grada ----------
export const GRADA = { x: 72, w: 6.6, z0: -86, z1: 15, pend: 0.055, y0: -1.1 }; // [P] unos 84 m, 72 al este del dique grande; [H] pendiente
export const rampa = (z) => GRADA.y0 - GRADA.pend * z;
export const OBRA = { x: GRADA.x, z: -43, alza: 1.75 }; // el navío en grada, con la popa al agua [H]
// ---------- lo demás ----------
export const TINGLADO = { x0: -48, x1: 58, z0: -110, z1: -97, h: 4.8 }; // [D] tinglado al norte para la maestranza y los aserradores
export const FRAGUA = { x0: 25, x1: 40, z0: -52, z1: -39, h: 4.2 }; // [D] había fraguas; [H] sitio y forma
export const GALERA = { x: 38, z: 5.4, L: 45, B: 6.6 }; // [D] los penados dormían en galeras viejas; [H] amarre
export const CABRIA = [56, -30], RANCHO = [27, -9.5], CANONES = { x0: 15, z: -20, n: 13 };
export const rutaLancha = [[-40, 15], [-20, 26], [18, 29], [58, 24], [84, 27], [84, 34], [30, 35.5], [-30, 34], [-45, 27]];
export const enPoza = (x, z, m = 0) => x > POZA.x0 - m && x < POZA.x1 + m && z > POZA.z0 - m && z < POZA.z1 + m;
// Altura del suelo en cualquier punto del tablero, para los pies y para el corte
export function suelo(x, z) {
  for (const d of Object.values(diques)) { const a = abs(x - d.x); if (z > DIQUE.entra && z < DIQUE.sale && a < DIQUE.boca) return DIQUE.suelo; if (z <= DIQUE.entra) for (let k = 0; k < DIQUE.gradas; k++) if (a < media(d, k, z)) return DIQUE.suelo + k * PELDANO; }
  if (z > 0) return FONDO; if (enPoza(x, z)) return POZA.suelo; if (abs(x - GRADA.x) < GRADA.w && z > GRADA.z0) return rampa(z); return MUELLE;
}
export const focosDe = { alta: 8, media: 6, ligera: 4 };
export const luz = { sol: [0xffe6c2, 5.0], relleno: [0xcfcac0, 0x9a8468, 1.5], rebote: [0xffffff, 0], entorno: 0.62, acabado: { exposicion: 1.5, halo: 0.04, bruma: [0.46, 0.50, 0.53], densidad: 0.0003 } };
export function macizo(x, z, techada = true) {
  if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 1) return -12; const nave = (c, a) => { const t = (z - c.z) / a + 0.5; return t > 0 && t < 1 && abs(x - c.x) < forro(t, 6)[0] + 0.7; };
  if (nave(CARENA, -NAVIO.L)) return CARENA.y + casamata(0.5 - (z - CARENA.z) / NAVIO.L) + 0.6; if (nave(OBRA, -NAVIO.L)) return rampa(z) + 12.5;
  if (enPoza(x, z, 0.6)) return techada ? MUELLE + (z < POZA.zm ? 11.5 : 7) : z < POZA.zm ? MUELLE + 0.5 : POZA.alto + 1.9; if (techada && x > TINGLADO.x0 && x < TINGLADO.x1 && z > TINGLADO.z0 && z < TINGLADO.z1) return MUELLE + 8; if (techada && x > FRAGUA.x0 && x < FRAGUA.x1 && z > FRAGUA.z0 && z < FRAGUA.z1) return MUELLE + 7.5;
  if (abs(z - GALERA.z) < GALERA.B / 2 && abs(x - GALERA.x) < GALERA.L / 2) return 3.4; return max(0, suelo(x, z));
}
export const vistas = {
  conjunto: { texto: 'El Arsenal', a: -0.5, b: 0.5, d: 236, t: [20, 0, -34], vertical: { a: -0.5, b: 0.72, d: 350, t: [16, 0, -36] } },
  dique: { texto: 'El dique grande', a: -0.42, b: 0.42, d: 62, ancho: 1.4, t: [0, 0, -40] },
  carena: { texto: 'La carena', a: -0.3, b: 0.06, d: 13, ancho: 1.4, t: [-4.6, -2.2, -36] },
  popa: { texto: 'La popa del navío', a: 0.2, b: 0.16, d: 27, ancho: 1.4, t: [0, 1.6, -19] },
  chico: { texto: 'El dique pequeño', a: -1.42, b: 0.2, d: 78, ancho: 1.4, t: [-50, -3.4, -34] },
  compuerta: { texto: 'La compuerta', a: -1.05, b: 0.24, d: 26, ancho: 1.4, t: [-49, -1.6, -4] },
  bombas: { texto: 'Las bombas de achique', a: -0.6, b: 0.86, d: 21, ancho: 1.4, t: [-26, -1, -22], abre: true },
  bajas: { texto: 'Los hombres de las bombas', a: -0.5, b: 0.6, d: 7.6, ancho: 1.3, t: [-28.4, 0.2, -19.6], abre: true },
  maquina: { texto: 'La máquina de fuego', a: -1.1, b: 0.2, d: 20, ancho: 1.4, t: [-27, 5.2, -36.4], abre: true },
  grada: { texto: 'El navío en grada', a: 0.55, b: 0.26, d: 64, ancho: 1.4, t: [71, 6, -42] },
  cuadernas: { texto: 'Las cuadernas', a: 0.8, b: 0.3, d: 27, ancho: 1.4, t: [75.5, 7.4, -40] },
  sierra: { texto: 'Los aserradores', a: 0.05, b: 0.06, d: 8.4, ancho: 1.3, t: [2.2, 3.1, -102.4] },
  fragua: { texto: 'La fragua', a: 0, b: 0.4, d: 11.5, ancho: 1.4, t: [32.5, 2.0, -47.8], abre: true },
  rancho: { texto: 'El rancho', a: 0.4, b: 0.2, d: 14, ancho: 1.4, t: [27, 2.2, -10] },
  galera: { texto: 'La galera dormitorio', a: 0.35, b: 0.26, d: 38, ancho: 1.4, t: [38, 2, 4] },
  lancha: { texto: 'La lancha', ancla: 'lancha', a: 0.7, b: 0.3, d: 15, ancho: 1.3, t: [0, 1, 0] },
}; void hypot;
