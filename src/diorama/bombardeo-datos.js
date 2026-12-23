// Plaza del Risueño, Cartagena, noche del 25 de noviembre de 1936. Metros; x a lo largo de la plaza, hacia la calle Gisbert; z hacia la fila de casas del oeste.
// [D] consta en una fuente; [F] leído en fotografías de la época; [M] medido en el plano de la ciudad; [H] hipótesis para la maqueta.
const { sin, cos, PI, max, min, hypot, abs, exp } = Math;
// Una vuelta: calma entre oleadas, sirena, oleada y silencio. [D] las oleadas duraron unas cuatro horas y volvían cada veinte minutos; [H] el tiempo, muy resumido
export const CICLO = 90, SIRENA = [24, 36], OLEADA = [38, 74], FIN = 76;
export const contorno = [[-31, -24.5], [31, -24.5], [31, 22.5], [-31, 22.5]];
export const FRENTE_N = -13, FRENTE_S = 11, FRENTE_E = 22, CORTE = 0.95; // plaza de unos 45 × 25 m [M]
export const casa = (x0, x1, tono, bajo, alto, pisos) => ({ x0, x1, tono, bajo, alto, pisos });
export const alto = (c) => c.bajo + c.pisos * c.alto + 0.35;
export const norte = [casa(-20, -12.4, 1, 3.9, 3.35, 2), casa(-1.2, 9.8, 0, 4, 3.3, 3), casa(9.8, FRENTE_E, 3, 3.9, 3.3, 2)], SPORT = { x0: -12.4, x1: -1.2, h: 10.4 }; // [F] fila de balcones con el cine Sport; [H] su reparto
export const este = { tiendas: { z0: FRENTE_N, z1: -5, tono: 4, bajo: 3.9, alto: 3.3, pisos: 2 }, racional: { z0: -5, z1: 1.5, h: 13.6 } }; // [F] casa con tiendas y esquina blanca de ventanas corridas
export const sur = [casa(-20, -9, 2, 3.9, 3.3, 3), casa(-9, 3, 4, 3.9, 3.3, 2), casa(3, 13, 1, 4, 3.35, 3), casa(13, FRENTE_E, 0, 3.9, 3.3, 2)]; // [H] cortadas a la altura de una mesa
export const SOTANO = { x0: -8, x1: 0, z0: 12, z1: 21, y: -3, escalera: { x0: 0, x1: 2, z0: 12, z1: 17.4 } }; // [H] el sótano de una casa, de los que sirvieron de refugio aquella noche
export const RUINA = { x0: -30.8, x1: -21, z0: -24, z1: FRENTE_N }; // [D] una casa hundida cerca, en el arco de la Caridad; [H] traída al borde de la plaza
export const CRATER = { x: -9, z: -4, r: 3.7, hondo: 1.75, marco: [-16, -2, -11, 3] }; // [D] «un gran socavón» frente al cine Sport; [H] medida
export const FUENTE = [6.4, -0.5, 1.75], JARDIN = { x0: -2.2, x1: 16, z0: -5, z1: 4 };
export const arboles = [[1.2, 2.7, 4.3], [11.4, 2.7, 4.1], [14.8, -0.6, 4.4], [11.2, -3.8, 4], [1.4, -3.9, 4.2]], CAIDO = [-3.6, 4.6, 0.5];
export const farolas = [[-3, 7.6], [8, 7.6], [18.4, 4.2], [8.4, -8.6], [18.4, -7.4]], TORCIDA = [-16.6, 1.8];
export const CAMION = [25.6, 5.4], INCENDIARIA = [13.4, 6.1], MOVIL = [-13.2, 5.4]; // MOVIL: la bicicleta retorcida
const ruido = (x, z) => 0.5 * sin(x * 2.1 + z * 1.3) + 0.3 * sin(x * 4.7 - z * 3.1) + 0.2 * sin(z * 6.3 + x);
export function altura(x, z) {
  const r = hypot(x - CRATER.x, z - CRATER.z), q = r + 0.22 * ruido(x, z); let y = 0; if (q < CRATER.r) y = -CRATER.hondo * (1 - (q / CRATER.r) ** 2.2) + 0.1 * ruido(x * 1.7, z * 1.7); y += 0.5 * exp(-(((q - CRATER.r - 0.45) / 0.72) ** 2)); if (r > 6.2) y = 0;
  const acera = (z < -10.8 && x > -20) || (z > 8.8 && z < 11 && x > -20 && x < FRENTE_E) || (x > 19.8 && z < 1.5 && z > -13) ? 0.12 : 0; return y + (r > 6.2 ? acera : 0);
}
export const cae = (b, x, z, m = 0) => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m;
export function macizo(x, z, techo = false) {
  if (z < FRENTE_N) { for (const c of norte) if (x >= c.x0 && x <= c.x1) return alto(c) + 0.9; if (cae({ ...SPORT, z0: -24, z1: FRENTE_N }, x, z)) return SPORT.h + 0.8; if (x < -21) return x < -28 || z < -22 ? 8.6 : 3.2; if (x > FRENTE_E) return 11; }
  if (x > FRENTE_E) { if (z < -5) return alto(este.tiendas) + 0.9; if (z < 1.5) return este.racional.h + 0.4; }
  if (z > FRENTE_S && x > -20 && x < FRENTE_E) { if (techo) return alto(sur.find((c) => x <= c.x1)) + 0.9; return cae(SOTANO, x, z, -0.3) ? 0.2 : CORTE; }
  if (abs(x - CAMION[0]) < 2.8 && abs(z - CAMION[1]) < 1.2) return 2.5; if (hypot(x - FUENTE[0], z - FUENTE[1]) < FUENTE[2]) return 1.9; return max(0, altura(x, z));
}
// ---------- quién está y a dónde corre ----------
// casa: [x, z, giro] en la calma; puerta: por dónde entra; baja: si termina en el sótano, su sitio. Todos salen con la sirena y vuelven con el silencio [H]
const SOT = (x, z, g) => ({ puerta: [[1, 10.4], [1, 12.1]], baja: [x, z, g] }), N = (x) => ({ puerta: [[x, -11.4], [x, -12.95]] }), RAMPA = [[1, 0, 12.1], [1, -3, 17.2]];
export const gente = [
  { t: 'w_g_farol', en: [-6.2, 1.6, -2.5], ...SOT(-1, 18.6, -2.4), c: [0x5a5046, 0x33353c] },
  { t: 'w_g_pala', en: [-13.4, -2.2, 1.9], gesto: 'cava', ...N(-17.4), c: [0x2f4668, 0x2f4668] },
  { t: 'w_g_mono', en: [-13.2, -6.2, 1.2], ...N(-14.9), c: [0x34507a, 0x34507a] },
  { t: 'w_g_bombero', en: [-24.4, -10.1, 2.9], gesto: 'cava', ...N(-17.5), c: [0x3a3c3a, 0x2a2c34] },
  { t: 'w_g_miliciano', en: [-22.6, -7.6, -2.6], ...N(-14.8), c: [0x5c5238, 0x4a4434] },
  { t: 'w_g_cubo', en: [12.2, 6.5, 1.7], gesto: 'arena', ...N(6.7), c: [0x3d4c5e, 0x3d4c5e] },
  { t: 'w_g_traje', en: [-4.6, 1.3, -2.2], ...N(0.4), c: [0x3a3634, 0x3a3634] },
  { t: 'w_g_senora', en: [-3.8, -0.3, -1.9], ...SOT(-2.4, 18.9, -2.6), c: [0x57463c, 0x2e2f38] },
  { t: 'w_g_nina', en: [-3.2, 0.6, -1.8], ...SOT(-3, 18.2, 3), c: [0x7a6a58, 0x6e2f2c] },
  { t: 'w_g_senora_rebeca', en: [4.4, 9.6, -2.8], ...SOT(-4.2, 19.4, 2.9), c: [0x4c5058, 0x71604e] },
  { t: 'w_g_abrigo', en: [16.4, 8.2, -2.2], ...N(15.6), c: [0x2c2a2c, 0x33302e] },
  { t: 'w_g_enfermera', en: [20.2, 7.4, -1.3], ...N(18.4), c: [0x8d939c, 0x8d939c] },
  { t: 'w_g_senora_abrigo', en: [17.2, -9.6, -1.1], ...N(15.8), c: [0x50404a, 0x4a3b30] },
  { t: 'w_g_marinero', en: [2.4, -9.4, -1.7], ...N(3.6), c: [0x1d2438, 0x1d2438] },
  { t: 'w_g_viejo', en: [6.6, 9.8, -2.9], ...SOT(-5.4, 18.4, 2.2), v: 1.5, c: [0x4a4038, 0x37342f] },
];
// La camilla sale de un portal, donde esperaba el herido, y llega al camión [H]
export const camilla = { camino: [[-17.4, -13], [-17.4, -10], [-18.9, 1.5], [-13.6, 7.7], [18, 7.3], [22.6, 5.5]], v: 1.95, largo: 2.6, entra: 0.4, sale: 31 };
// Faroles y candiles posados en el suelo: se apagan con la sirena
export const luceros = [[-13.1, -0.4], [-5.2, -7.4], [-21.4, -11.6], [11.9, 7.6], [21.6, 3.4]];
const largo = (p) => { const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + hypot(...p[i].map((v, k) => v - p[i - 1][k]))); return l; };
// Recorrido completo de una persona, con la altura del suelo en cada tramo
export function camino(p) {
  const [x, z] = p.en, pts = [[x, altura(x, z), z]], va = (a, b) => { const [u, w] = [pts.at(-1)[0], pts.at(-1)[2]], n = max(1, Math.round(hypot(a - u, b - w) / 0.6)); for (let i = 1; i <= n; i++) { const X = u + ((a - u) * i) / n, Z = w + ((b - w) * i) / n; pts.push([X, Z > FRENTE_S ? 0 : altura(X, Z), Z]); } };
  for (const q of p.vuelta || rodeo(p)) va(...q); for (const q of p.puerta) va(...q); if (p.baja) { pts.push(...RAMPA.slice(1)); pts.push([p.baja[0], SOTANO.y, p.baja[1]]); }
  return { pts, l: largo(pts) };
}
// Rodea el socavón y el jardín en vez de cruzarlos
function rodeo(p) { const [x, z] = p.en, [a] = p.puerta[0], s = p.puerta[0][1] > 0; if (s) return x < -1 ? [[-3.6, 6.6], [-0.4, 9]] : []; if (x < -16) return [[-19.4, -9.6]]; if (x < -10) return [[-14.9, -10.2]]; if (z > 4) return x > 10 ? [[17.4, 5.2], [17.4, -6], [a, -10]] : []; if (x < 0 && z > -5) return [[-1.6, -6.2]]; return []; }
export const donde = (c, s, out) => { const { pts, l } = c, L = l.at(-1); s = max(0, min(L, s)); let i = 1; while (i < l.length - 1 && l[i] < s) i++; const a = pts[i - 1], b = pts[i], t = (s - l[i - 1]) / (l[i] - l[i - 1] || 1); out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; out[2] = a[2] + (b[2] - a[2]) * t; return Math.atan2(b[0] - a[0], b[2] - a[2]); };
// Los del sótano, que ya habían bajado: [talla, x, z, giro, asiento]
export const abajo = [['w_g_senora_banco2', -6.9, 12.75, 0.1, 0.46], ['w_g_senora_mayor_banco', -6.1, 12.75, -0.1, 0.46], ['w_g_nino_banco', -5.35, 12.75, 0.05, 0.46], ['w_g_senora_banco', -4.65, 12.75, 0.15, 0.46], ['w_g_hombre_banco', -3.1, 12.75, -0.1, 0.46], ['w_g_viejo_banco', -2.2, 12.75, 0.1, 0.46], ['w_g_senora_banco', -7.3, 15.2, 1.5, 0.46], ['w_g_nino_banco', -7.3, 16.0, 1.6, 0.46], ['w_g_senora_mayor_banco', -7.3, 16.9, 1.5, 0.46], ['w_g_senora_nino', -6.3, 19.6, 2.4, 0], ['w_g_pana', -1.1, 13.4, -0.8, 0], ['w_g_nino', -4.9, 15.5, 0.3, 0]];
export const LAMPARA = [-3.9, -2.02, 15.6];
export const AVIONES = { y: 58, escala: 0.62, desde: [-150, -128], hasta: [150, -66], entra: 43, sale: 68 }; // [D] volaban a unos 2.000–4.000 m; [H] bajados y reducidos para que se vean
export const reflectores = [[-64, -70, 0.2], [52, -92, 2.1], [-6, -150, 3.7], [104, -40, 5.2]]; // [D] la defensa tenía proyectores y cañones; [H] sitio y número
export const INCENDIO = [-96, 0, -128]; // [D] un almacén de maderas ardió en la calle Ramón y Cajal; [H] aquí, un resplandor tras los tejados
// Estallidos de la defensa: x, y, z y segundo de la vuelta. Siempre altos y a más de medio segundo unos de otros
export const estallidos = Array.from({ length: 34 }, (_, i) => { const q = (k) => { const s = sin(i * 12.99 + k * 78.2) * 43758.5; return s - Math.floor(s); }, t = OLEADA[0] + 2 + i * 0.92 + 0.3 * q(1); return [-95 + 190 * q(2), 46 + 30 * q(3), -135 + 90 * q(4), t]; });
export const LUNA = [0.32, 0.906, 0.27]; // [D, calculado] luna casi llena, a unos 65° de altura hacia las nueve de la noche
export const focosDe = { alta: 14, media: 12, ligera: 8 };
export const luz = { sol: [0xb4c8f4, 1.7], relleno: [0x44527a, 0x2a2425, 0.6], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 2.9, halo: 0.07, bruma: [0.014, 0.017, 0.026], densidad: 0.003 } };
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.42, b: 0.6, d: 84, t: [0, 0, -1], abre: true, vertical: { a: 0.4, b: 0.66, d: 128, t: [0, 0, -1] } },
  socavon: { texto: 'El socavón', a: 0.62, b: 0.3, d: 17, ancho: 1.5, t: [-8.6, 0.7, -4.2], abre: true, vertical: { a: 0.55, b: 0.36, d: 21, t: [-8.4, 0.9, -4.4] } },
  sport: { texto: 'El cine Sport', a: 0.22, b: 0.06, d: 20, ancho: 1.4, t: [-6.8, 4.6, -11], abre: true },
  casa: { texto: 'La casa hundida', a: 0.55, b: 0.2, d: 17, ancho: 1.4, t: [-25.4, 2.4, -16], abre: true },
  plaza: { texto: 'La plaza a oscuras', a: -1.15, b: 0.14, d: 23, ancho: 1.4, t: [6, 1.8, -1.6], abre: true },
  fuente: { texto: 'La fuente', a: -0.55, b: 0.22, d: 8.5, ancho: 1.3, t: [6.4, 0.9, -0.5], abre: true },
  camilla: { texto: 'La camilla', ancla: 'camilla', a: 0.5, b: 0.2, d: 8, ancho: 1.3, t: [0, 1.1, 0], abre: true },
  arena: { texto: 'La bomba incendiaria', a: 0.75, b: 0.2, d: 7, ancho: 1.3, t: [13, 0.9, 6.2], abre: true },
  sotano: { texto: 'El sótano', a: 0.16, b: 0.5, d: 12.4, ancho: 1.4, t: [-3.8, -2.2, 15.4], abre: true, vertical: { a: 0.1, b: 0.62, d: 15, t: [-3.9, -2.2, 15.4] } },
  lampara: { texto: 'Bajo tierra', a: 0.3, b: 0.24, d: 5.6, ancho: 1.3, t: [-4.6, -2.1, 13.9], abre: true },
  cielo: { texto: 'El cielo', a: 0.12, b: -0.3, d: 31, ancho: 1, max: 31, t: [-2, 17, -8], abre: true, vertical: { a: 0.3, b: -0.24, d: 26, t: [-2, 13, -6] } },
  gisbert: { texto: 'Hacia la calle Gisbert', a: -PI / 2 + 0.28, b: 0.1, d: 22, ancho: 1.4, t: [21.6, 3.2, 1.6], abre: true },
  casas: { texto: 'La plaza entera', a: 2.5, b: 0.3, d: 22, ancho: 1.4, t: [-1, 4.2, 7] },
}; void cos;
