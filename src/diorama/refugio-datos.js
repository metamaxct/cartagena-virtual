// Refugio antiaéreo de la calle Gisbert, Cartagena: una alarma de día, en 1938. Metros; x a lo largo de la calle, z hacia quien mira, y = 0 en el piso de las galerías.
// [D] consta en una fuente; [I] interpretado a partir de los refugios de la ciudad; [H] hipótesis para la maqueta. El trazado es una síntesis, no el plano del refugio.
const { sin, cos, PI, max, min, abs, hypot } = Math, H = PI / 2;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// Una vuelta: calle tranquila, sirena, entrada, espera, fin de la alarma y salida [H]. Lo que se anda al entrar se desanda al salir
export const CICLO = 90, SIRENA = [13, 27], GOLPES = [46, 63], FIN = [66, 74], MITAD = 51.2;
export const X0 = -31, X1 = 31, Z0 = -26, Z1 = 16.5, ZF = 4.6, ZC = -17, YC = 2.05, BASE = -1.4, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
export const ACERA = 7.2, ACERA2 = 14.4, MURO = 3.3;
export const suelo = (x, z) => (z > ACERA && z < ACERA2 ? -0.12 : 0);
export const TORRE = { x: 7, z: -21.8, w: 5.2, h: 5.4 }; // [D] la sirena de la torre del castillo de la Concepción; [H] forma, y el cerro muy rebajado
export function monte(x, z) {
  const u = max(0, ZF - z), n = 0.5 * sin(x * 0.31 + z * 0.17 + 1.7) + 0.3 * sin(x * 0.67 - z * 0.53) + 0.2 * sin(z * 1.13 + x * 0.81 + 2), llano = suave(3.6, 6.4, hypot(max(0, abs(x - TORRE.x) - 1), z - TORRE.z));
  const y = MURO + 0.1 + 0.36 * u + 1.3 * suave(3, 16, u) - 1.9 * (x / 31) ** 2 * suave(0, 12, u) + 0.95 * n * suave(0.4, 4, u); return 12.1 + (y - 12.1) * llano;
}
// ---------- galerías ----------
// [D] galerías excavadas en la ladera y veinte bocas a la calle; [I] dos accesos, recodos y bancos corridos. Aquí, cuatro bocas y dos galerías unidas
export const BOCAS = [-21, -7, 7, 21], G1 = { z: -1.5, w: 1.75 }, G2 = { z: -10.5, w: 1.5 }, PASOS = [-16, -3, 10, 21];
export const TAJO = { x: -12, z: -15.7 }, PARADA = { x: 3, z: -15.2 }, CORTA = { x: 15, z: -14 };
export const BOTIQUIN = { x: 15.5, z: -6.2, a: 2.8, b: 1.9 }, AGUA = { x: -9.5, z: -6, a: 2.4, b: 1.7 }, MONTON = { x: -23.2, z: -10.6, r: 2 };
export const tramos = [ // [x, z, x, z, medio ancho, alto]
  [-25, G1.z, 25, G1.z, G1.w, 2.75], [-22.4, G2.z, 21, G2.z, G2.w, 2.6], ...PASOS.map((x) => [x, G1.z, x, G2.z, 1, 2.35]), ...BOCAS.map((x) => [x, ZF + 1, x, G1.z, 0.92, 2.3]),
  [TAJO.x, G2.z, TAJO.x, TAJO.z + 1.1, 1.15, 2.3], [PARADA.x, G2.z, PARADA.x, PARADA.z + 1, 1.05, 2.3], [CORTA.x, G2.z, CORTA.x, CORTA.z + 0.9, 0.95, 2.2], [BOTIQUIN.x, G1.z, BOTIQUIN.x, BOTIQUIN.z, 0.85, 2.25], [AGUA.x, G1.z, AGUA.x, AGUA.z, 0.85, 2.25], [MONTON.x, MONTON.z, MONTON.x + 0.01, MONTON.z, MONTON.r, 2.6],
  ...[TAJO.x - 1.3, MONTON.x + 2.4].map((x) => [x, G2.z - 0.5, x + 0.01, G2.z - 0.5, 1.85, 2.6]), // donde da la vuelta la carretilla
];
const salas = [BOTIQUIN, AGUA];
const alSegmento = (x, z, [a, b, c, d]) => { const u = c - a, v = d - b, t = min(1, max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return hypot(x - a - u * t, z - b - v * t); };
// Distancia en planta a la pared más cercana: negativa dentro de una galería
export function planta(x, z) { let d = 99; for (const t of tramos) d = min(d, alSegmento(x, z, t) - t[4]); for (const s of salas) { const qx = abs(x - s.x) - s.a + 0.5, qz = abs(z - s.z) - s.b + 0.5; d = min(d, hypot(max(qx, 0), max(qz, 0)) + min(0, max(qx, qz)) - 0.5); } return d; }
const rug = (x, y, z) => 0.075 * sin(x * 1.9 + 2 * sin(y * 1.3 + z)) + 0.06 * sin(y * 2.7 + z * 2.1 + x * 0.6) + 0.045 * sin(z * 4.3 - x * 3.1 + y * 2);
const boveda = (q, y, h, r = 0.75) => { const v = y - h; return max(q, v, hypot(max(q + r, 0), max(v + r, 0)) - r); };
export function hueco(x, y, z) {
  let d = 99; for (const t of tramos) { const q = alSegmento(x, z, t) - t[4]; if (q < d) d = min(d, boveda(q, y, t[5])); }
  for (const s of salas) { const qx = abs(x - s.x) - s.a + 0.5, qz = abs(z - s.z) - s.b + 0.5; d = min(d, boveda(hypot(max(qx, 0), max(qz, 0)) + min(0, max(qx, qz)) - 0.5, y, 2.5)); }
  const obra = suave(ZF - 2.6, ZF - 1.9, z), tosco = 1 + 1.5 * suave(1.5, 4, G2.z - G2.w - z + 1.5) * (z < G2.z - 1 ? 1 : 0); return max(d + rug(x, y, z) * suave(0.1, 0.9, y) * (1 - obra) * tosco, -y);
}
// ---------- bancos ---------- [I] corridos, a los dos lados: [x0, x1, z de la pared, sentido]
export const bancos = [
  ...[[-25, -22.4], [-19.6, -8.4], [-5.6, 5.6], [8.4, 19.6], [22.4, 25]].map(([a, b]) => [a, b, G1.z + G1.w, -1]), ...[[-25, -17.6], [-14.4, -10.9], [-8.1, -4.6], [-1.4, 8.4], [11.6, 14.1], [16.9, 19.4], [22.6, 25]].map(([a, b]) => [a, b, G1.z - G1.w, 1]),
  ...[[-1.4, 8.4], [11.6, 19.4]].map(([a, b]) => [a, b, G2.z + G2.w, -1]), [5.4, 13, G2.z - G2.w, 1],
];
export const ASIENTO = 0.46, FONDO = 0.3, sienta = (x, lado) => { const b = bancos.find((q) => x > q[0] && x < q[1] && lado === (q[2] > -5 ? (q[3] < 0 ? 'a' : 'b') : q[3] < 0 ? 'c' : 'd')); return [x, b[2] + b[3] * FONDO, b[3] > 0 ? 0 : PI]; };
// ---------- la gente ----------
// Los que ya estaban dentro [D: había quien pasaba allí muchas horas]: [talla, x, lado del banco o [z, giro], quehacer]
export const dentro = [
  ['w_g_viejo_banco', -24.2, 'b'], ['w_r_senora_punto', -20.6, 'b', 'punto'], ['w_g_senora_banco', -18.6, 'b'], ['w_r_naipes', -13.8, 'a', 'naipes'], ['w_r_naipes2', -13.6, 'b', 'naipes'], ['w_g_hombre_banco', -11.7, 'b'], ['w_r_senora_libro', -6.4, 'b', 'libro'], ['w_r_nina_banco', -5.4, 'b'], ['w_g_nino_banco', -3.6, 'a'], ['w_g_senora_mayor_banco', 1.2, 'b'], ['w_g_manta_banco', 5.6, 'b'], ['w_r_senora_punto', 12.6, 'a', 'punto'], ['w_g_hombre_banco', 17.8, 'b'], ['w_g_senora_banco2', 23.6, 'b'],
  ['w_g_manta_banco', 0.2, 'c'], ['w_g_senora_mayor_banco', 1.4, 'c'], ['w_g_hombre_banco', 7.4, 'd'], ['w_r_senora_libro', 4.6, 'c', 'libro'], ['w_r_nina_banco', 5.6, 'c'], ['w_g_viejo_banco', 13, 'c'], ['w_g_senora_banco', 14.2, 'c'], ['w_g_soldado_banco', 18.2, 'c'],
];
export const enPie = [ // los que trabajan bajo tierra: [talla, x, z, giro, quehacer]
  ['w_r_pico', TAJO.x - 0.35, TAJO.z + 1.15, PI, 'pica'], ['w_r_pico2', TAJO.x + 0.45, TAJO.z + 2.5, PI - 0.35, 'pica2'], ['w_g_pala', TAJO.x - 0.4, TAJO.z + 3.5, 0.5, 'cava'], ['w_r_espuerta', TAJO.x + 1.0, G2.z - 0.35, -0.6, 'mira'],
  ['w_r_medico', BOTIQUIN.x - 0.55, BOTIQUIN.z + 0.3, PI - 0.35, 'cura'], ['w_g_enfermera', BOTIQUIN.x + 1.9, BOTIQUIN.z + 0.2, -1.9, 'mira'], ['w_g_cubo', AGUA.x + 1.4, AGUA.z + 0.9, -2.3, 'mira'], ['w_g_senora_mayor', AGUA.x - 1.3, AGUA.z + 0.7, 2.3, 'mira'], ['w_r_senora_espuerta', PARADA.x + 0.45, G2.z - 1.9, PI - 0.3, 'mira'], ['w_g_miliciano', PASOS[1] - 0.45, -5.6, 0.2, 'mira'],
];
// Los que están en la calle cuando suena la sirena. en: sitio y giro; b: boca; fin: banco [x, lado] con la talla sentada, o [x, z, giro] de pie. v en m/s: deprisa, sin correr
export const PASO = 1.9;
export const calle = [
  { t: 'w_g_senora_nino', en: [-17.6, 6.3, 0.9], b: 0, fin: [-23.2, 'a'], s: 'w_g_senora_banco2', c: [0x57463c, 0x3d4a58] }, { t: 'w_g_nino', en: [-16.9, 6.9, -2.2], b: 0, fin: [-22.9, 'b'], s: 'w_g_nino_banco', c: [0x5a4a3a, 0x39424e] }, { t: 'w_g_viejo', en: [-24.6, 6.2, 0.4], b: 0, fin: [-18.8, 'a'], s: 'w_g_viejo_banco', c: [0x4a4038, 0x37342f] }, { t: 'w_g_senora', en: [-14.2, 12.4, -2.4], b: 0, fin: [-15.7, -4.6, 0.3], c: [0x57463c, 0x2e2f38] }, { t: 'w_g_abrigo', en: [-19.4, 13.2, 1.8], b: 0, fin: [-16.4, -7.2, 0.2], c: [0x2c2a2c, 0x33302e] },
  { t: 'w_g_senora_mayor', en: [-9.4, 6.1, 1.2], b: 1, fin: [-9.9, 'a'], s: 'w_g_senora_mayor_banco', c: [0x2d2b30, 0x2d2b30] }, { t: 'w_g_nina', en: [-8.8, 7.6, -2.6], b: 1, fin: [-9.0, 'a'], s: 'w_r_nina_banco', c: [0x6e2f2c, 0x7a6a58] }, { t: 'w_g_pana', en: [-1.6, 11.6, -1.2], b: 1, fin: [-4.7, 'a'], s: 'w_g_hombre_banco', c: [0x6a5038, 0x3b3a36] }, { t: 'w_g_senora_rebeca', en: [-11.6, 12.9, 0.7], b: 1, fin: [-2.4, 'a'], s: 'w_g_senora_banco', c: [0x4c5058, 0x71604e] }, { t: 'w_g_marinero', en: [-4.8, 15.4, 2.6], b: 1, fin: [-2.6, -7.4, 0.2], c: [0x1d2438, 0x1d2438] },
  { t: 'w_g_senora_abrigo', en: [3.4, 6.4, 1.5], b: 2, fin: [2.6, 'a'], s: 'w_g_senora_banco', c: [0x50404a, 0x4a3b30] }, { t: 'w_g_traje', en: [5.2, 12.2, 2.2], b: 2, fin: [4.4, 'a'], s: 'w_g_hombre_banco', c: [0x4a4642, 0x3a3634] }, { t: 'w_g_senora_nino', en: [11.8, 11.2, -2.2], b: 2, fin: [10.2, 'a'], s: 'w_g_senora_banco2', c: [0x5b3f3a, 0x44505e] }, { t: 'w_g_nino', en: [12.6, 11.9, -2.0], b: 2, fin: [11.3, 'a'], s: 'w_g_nino_banco', c: [0x3f4a44, 0x4a3b30] }, { t: 'w_g_mono', en: [9.8, 15.3, -2.7], b: 2, fin: [10.45, -5.2, 0], c: [0x34507a, 0x34507a] },
  { t: 'w_g_camilla', en: [18.2, 6.5, 1.1], b: 3, fin: [20.6, -4.8, 0.1], c: [0x4c5058, 0x3a3f48] }, { t: 'w_g_senora', en: [24.8, 6.3, -0.8], b: 3, fin: [23.2, 'a'], s: 'w_g_senora_banco', c: [0x3a4250, 0x5a4a3c] }, { t: 'w_g_viejo', en: [16.2, 12.6, 0.9], b: 3, fin: [18.6, 'a'], s: 'w_g_viejo_banco', c: [0x3f3a36, 0x2f2f33] }, { t: 'w_g_senora_mayor', en: [23.4, 12.8, -2.5], b: 3, fin: [24.4, 'a'], s: 'w_g_senora_mayor_banco', c: [0x35303a, 0x35303a] }, { t: 'w_g_soldado2', en: [20.6, 15.4, 2.9], b: 3, fin: [21.4, -7.6, 0], c: [0x5c5238, 0x4a4434] },
];
// Más gente que espera, sin quehacer propio: [talla, x, lado]
const TIPOS = ['w_g_senora_banco', 'w_g_hombre_banco', 'w_g_senora_mayor_banco', 'w_g_manta_banco', 'w_g_viejo_banco', 'w_g_nino_banco', 'w_g_senora_banco2'];
export const apretados = (() => { const l = [], ocupa = () => [...dentro.map(([, x, b]) => [x, b]), ...calle.filter((p) => p.s).map((p) => p.fin), ...l.map(([, x, b]) => [x, b])]; let n = 0; for (const [a, b, z, s] of bancos) { const lado = z > -5 ? (s < 0 ? 'a' : 'b') : s < 0 ? 'c' : 'd'; for (let x = a + 0.4; x < b - 0.3; x += 0.71) { n++; if (n % 7 === 3 || n % 7 === 6 || (Math.abs(x - 9.2) < 0.7 && lado === 'c')) continue; if (ocupa().every(([u, q]) => q !== lado || abs(u - x) > 0.7)) l.push([TIPOS[(n * 5) % 7], x, lado]); } } return l; })();
export const GUIA = { t: 'w_r_guia', x: BOCAS[1] + 1.75, z: 7.5, g: 0.35 }; // [H] señala la boca y no se mueve de ella
// Camino con sus metros; tm: segundo en que cruza la boca, de uno en uno
const turno = [0, 0, 0, 0];
export const caminos = calle.map((p) => {
  const bx = BOCAS[p.b], f = typeof p.fin[1] === 'string' ? sienta(...p.fin) : p.fin, L = [[p.en[0], p.en[1]], [bx, 6.1], [bx, G1.z + 0.6]]; 
  if (f[1] > -3.4) L.push([f[0], G1.z], [f[0], f[1]]); else L.push([f[0], G1.z], [f[0], f[1]]);
  const pts = [], fila = [0]; for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / 0.3)); for (let j = i ? 1 : 0; j <= n; j++) pts.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); } for (let i = 1; i < pts.length; i++) fila.push(fila[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const alBorde = hypot(p.en[0] - bx, p.en[1] - 6.1); return { p, f, pts, l: fila, L: fila.at(-1), alBorde };
});
for (let b = 0; b < 4; b++) { let t = SIRENA[0] + 2; for (const c of caminos.filter((q) => q.p.b === b).sort((u, v) => u.alBorde - v.alBorde)) { t = max(t + 1.25, SIRENA[0] + 0.8 + turno[b]++ * 0.2 + c.alBorde / PASO); c.tm = t; c.sale = t - c.alBorde / PASO; c.llega = c.sale + c.L / PASO; } }
// Dónde está cada uno en el segundo u: metros andados y sentido. El tiempo de ida se refleja en la vuelta
export const lugar = (c, u) => { const w = u < MITAD ? u : 2 * MITAD - u; return { s: min(c.L, max(0, (w - c.sale) * PASO)), vuelve: u >= MITAD }; };
export function donde(c, s, out) { const { pts, l } = c; let i = 1; while (i < l.length - 1 && l[i] < s) i++; const a = pts[i - 1], b = pts[i], t = min(1, max(0, (s - l[i - 1]) / (l[i] - l[i - 1] || 1))); out[0] = a[0] + (b[0] - a[0]) * t; out[2] = a[1] + (b[1] - a[1]) * t; const q = out[2]; out[1] = -0.12 * suave(ACERA - 0.15, ACERA + 0.15, q) * (1 - suave(ACERA2 - 0.15, ACERA2 + 0.15, q)); return Math.atan2(b[0] - a[0], b[1] - a[1]); }
// Carretilla del escombro: del tajo al montón y vuelta, cuatro veces por ciclo
export const VIAJE = 22.5, IDA = [TAJO.x - 1.3, MONTON.x + 2.4];
export function carretilla(t) {
  const u = ((t % VIAJE) + VIAJE) % VIAJE, a = suave(3, 10.2, u) - suave(14.4, 21.8, u), g = u < 6 ? H + PI * suave(0.2, 2.6, u) : -H - PI * suave(11.2, 13.8, u); // gira siempre hacia el fondo, donde la galería se ensancha
  return { x: IDA[0] + (IDA[1] - IDA[0]) * a, z: G2.z - 0.1, g, llena: u > 1.4 && u < 12.5, va: (u > 3 && u < 10.2) || (u > 14.4 && u < 21.8) };
}
// ---------- luces ----------
// [I] luz propia y faroles: van en la pared, por debajo del corte. [x, z, sentido]
export const faroles = [[-24.4, 0.1, -1], [-17.5, 0.1, -1], [-12.3, 0.1, -1], [-3.9, -3.1, 1], [0, 0.1, -1], [6, -3.1, 1], [13, 0.1, -1], [19.4, -3.1, 1], [-18.6, -9.15, -1], [-7, -9.15, -1], [3.2, -9.15, -1], [12.4, -9.15, -1], [19, -11.85, 1], [BOTIQUIN.x, BOTIQUIN.z - BOTIQUIN.b + 0.14, 1], [AGUA.x, AGUA.z - AGUA.b + 0.14, 1], [TAJO.x, -13.2, 0], [PARADA.x, -13, 0]], ALTO = 1.62;
export const focosDe = { alta: 14, media: 10, ligera: 6 };
export const SOL = [-0.5, 0.66, 0.56]; // [H] media mañana
export const luz = { sol: [0xffeed2, 4.1], relleno: [0xc9d4e0, 0x8d7c66, 1.05], rebote: [0xffffff, 0], entorno: 0.5, acabado: { exposicion: 1.3, halo: 0.07, bruma: [0.6, 0.64, 0.67], densidad: 0.0005 } };
// ---------- cámara ----------
export function macizo(x, z, techada) {
  if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 1) return -40; if (abs(x - TORRE.x) < TORRE.w / 2 + 0.6 && abs(z - TORRE.z) < TORRE.w / 2 + 0.6) return 12.1 + TORRE.h + 2.4;
  if (z >= ZF + 0.55) return 0.1; if (z < ZC) return monte(x, z) + 0.4; if (techada) return max(MURO + 0.3, monte(x, min(z, ZF)) + 0.4); return planta(x, z) < -0.3 ? 0.1 : YC + 0.1;
}
export const vistas = {
  conjunto: { texto: 'El refugio', a: -0.42, b: 0.42, d: 84, t: [0, 1, -4], vertical: { a: -0.4, b: 0.55, d: 172, t: [0, 1, -4] } },
  red: { texto: 'La red de galerías', a: -0.12, b: 0.98, d: 62, ancho: 1.4, t: [0, 0, -4], abre: true, vertical: { a: -0.1, b: 1.05, d: 128, t: [0, 0, -4] } },
  calle: { texto: 'La calle Gisbert', a: -0.55, b: 0.2, d: 24, ancho: 1.4, t: [-9, 1.4, 8] },
  boca: { texto: 'Una boca', a: 0.42, b: 0.12, d: 9.5, ancho: 1.3, t: [-6.6, 1.4, 5.4] },
  galeria: { texto: 'La galería principal', a: -H + 0.22, b: 0.26, d: 10.5, ancho: 1.2, t: [0.4, 0.95, -1.6], abre: true },
  bancos: { texto: 'Los bancos', a: 0.3, b: 0.86, d: 8.6, ancho: 1.3, t: [-12.8, 0.6, -2.2], abre: true },
  esperar: { texto: 'Esperar', a: 2.75, b: 0.8, d: 8.2, ancho: 1.3, t: [2.6, 0.6, -0.8], abre: true },
  botiquin: { texto: 'El botiquín', a: -0.3, b: 0.72, d: 9, ancho: 1.3, t: [15.5, 0.7, -6.2], abre: true },
  agua: { texto: 'Agua y mantas', a: 0.3, b: 0.72, d: 8.4, ancho: 1.3, t: [-9.5, 0.7, -6], abre: true },
  tajo: { texto: 'El tajo', a: 0.38, b: 0.62, d: 9.5, ancho: 1.3, t: [TAJO.x, 0.8, -13.6], abre: true },
  escombro: { texto: 'El escombro', a: 0.12, b: 1.0, d: 13, ancho: 1.4, t: [-18.4, 0.4, -10.8], abre: true },
  parada: { texto: 'La galería sin terminar', a: -0.28, b: 0.66, d: 9.5, ancho: 1.3, t: [PARADA.x, 0.7, -13.4], abre: true },
  sirena: { texto: 'La sirena', a: -0.5, b: 0.16, d: 14, ancho: 1.3, t: [TORRE.x, 12.1 + TORRE.h, TORRE.z] },
  cerro: { texto: 'Bajo el cerro', a: 0.6, b: 0.24, d: 46, ancho: 1.4, t: [4, 4, -6] },
}; void cos;
