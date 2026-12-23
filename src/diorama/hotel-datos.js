// El Gran Hotel en 1916. Metros; el origen es el centro de la rotonda y +Z mira a la plazuela, por la bisectriz del chaflán.
// [P] medido en la planta del mapa del juego (OpenStreetMap): fachadas de 29,5 y 13,5 m, que forman 67°, y esquina redonda de unos 3,5 m de radio.
// [F] proporciones leídas en fotografías; ninguna altura está acotada. [H] hipótesis de la maqueta.
const { abs, max, min, hypot, PI, sin, cos, atan2 } = Math, H = PI / 2;
export const R = 3.5, L1 = 29.5, L2 = 13.5, GIRO = 56.6 * PI / 180; // [P] GIRO: de la bisectriz a la normal de cada fachada
export const pisos = [0.3, 5.2, 8.8, 12.5, 16.1, 19.4], CORNISA = 22.4, TERRADO = 22.7, PRETIL = 23.9, TAMBOR = 26.6, CUPULA = 31.2, PUNTA = 37.2; // [F]
export const FONDO = 5; // [H] fondo de las habitaciones que enseña el corte
// Punto de una fachada: s metros desde la rotonda, a «sale» metros de la pared. lado −1: la larga; 1: la corta
export const enFachada = (lado, s, sale = 0) => { const g = lado * GIRO, x = lado * s, z = R + sale; return [x * cos(g) + z * sin(g), -x * sin(g) + z * cos(g)]; };
export const enRotonda = (a, sale = 0) => [(R + sale) * sin(a), (R + sale) * cos(a)];
export const P1 = enFachada(-1, L1), P3 = enFachada(1, L2), P2 = [-6.2, -25.95]; // [P] esquinas del solar
export const ANCHO = hypot(P3[0] - P2[0], P3[1] - P2[1]); // la medianera por la que se corta el edificio
const M = [(P2[0] + P3[0]) / 2, (P2[1] + P3[1]) / 2], G = (() => { const nx = -(P3[1] - P2[1]) / ANCHO, nz = (P3[0] - P2[0]) / ANCHO, s = nx * -M[0] + nz * (-12 - M[1]) > 0 ? -1 : 1; return atan2(s * nx, s * nz); })();
export const corte = { x: M[0], z: M[1], giro: G }; // sistema del corte: x a lo largo, z hacia quien mira; las habitaciones ocupan z = −FONDO…0
export const enCorte = (x, z) => [M[0] + x * cos(G) + z * sin(G), M[1] - x * sin(G) + z * cos(G)];
export const delCorte = (X, Z) => { const a = X - M[0], b = Z - M[1]; return [a * cos(G) - b * sin(G), a * sin(G) + b * cos(G)]; };
export const planta = [...Array.from({ length: 13 }, (_, i) => enRotonda(-GIRO + (i * 2 * GIRO) / 12)), P3, P2, P1];
export const contorno = [[-27, 17], [21, 17], [21, -31.5], [-27, -31.5]];
export const dentro = (x, z, m = 0) => x > -27 + m && x < 21 - m && z > -31.5 + m && z < 17 - m;
// Distancia con signo al edificio: negativa dentro
export const alEdificio = (x, z) => { let d = 99, d1 = false; for (let i = 0, j = planta.length - 1; i < planta.length; j = i++) { const [a, b] = planta[i], [c, e] = planta[j]; if (b > z !== e > z && x < ((c - a) * (z - b)) / (e - b) + a) d1 = !d1; d = min(d, seg(x, z, planta[i], planta[j])); } return d1 ? -d : d; };
const seg = (x, z, [a, b], [c, d]) => { const L = (c - a) ** 2 + (d - b) ** 2 || 1, k = max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / L)); return hypot(x - a - k * (c - a), z - b - k * (d - b)); };
export const distancia = (x, z, r, cerrada = false) => { let d = 99; for (let i = 1; i < r.length; i++) d = min(d, seg(x, z, r[i - 1], r[i])); return cerrada ? min(d, seg(x, z, r.at(-1), r[0])) : d; };
export const ACERA = 1.9, suelo = (x, z) => { const d = alEdificio(x, z); return d < ACERA && delCorte(x, z)[1] < 0.02 ? 0.14 : 0; };
// Volumen que la cámara no puede atravesar; con la medianera quitada se puede entrar en las habitaciones
export function macizo(x, z, cerrado = false) { if (!dentro(x, z)) return -4; if (hypot(x, z) < R + 0.8) return PUNTA + 0.5; const d = alEdificio(x, z), q = delCorte(x, z)[1]; if (d > 0.9) return 0; if (!cerrado && q > -FONDO + 0.4) return 0.3; return q > 0 ? 0 : d > 0.1 ? CORNISA + 1.6 : PRETIL + 1; }
export const detras = (p) => delCorte(p.x, p.z)[1] > -FONDO; // la cámara está del lado del corte, o ya dentro de una habitación
export const luz = {
  sol: [0xffc685, 3.3], relleno: [0xa9b6e6, 0xc58a62, 0.85], rebote: [0xffc890, 0.95], entorno: 0.52,
  cielo: { tonos: [[1.0, 0.6, 0.36], [0.42, 0.44, 0.66], [0.08, 0.17, 0.46], [1.05, 0.62, 0.42], [0.62, 0.46, 0.5]] },
};
// ---------- habitaciones del corte [H] ---------- [piso, x0, x1]
const m = ANCHO / 2 - 0.25, ASC = m - 1.9; // hueco del ascensor, en el extremo derecho
export const HUECO = { x0: ASC, x1: m };
export const cuartos = {
  cocina: [0, -m, -5.4], comedor: [0, -5.4, 4.6], vestibulo: [0, 4.6, ASC], musica: [1, -m, 1.2], lectura: [1, 1.2, ASC], novios: [2, -m, -4.6], doncella: [2, -4.6, 2.4], bano: [2, 2.4, 5.2], pasillo2: [2, 5.2, ASC],
  viajante: [3, -m, -4.6], tocador: [3, -4.6, 2.4], bano3: [3, 2.4, 5.2], pasillo3: [3, 5.2, ASC], pintor: [4, -m, -4.6], familia: [4, -4.6, 5.2], pasillo4: [4, 5.2, ASC], plancha: [5, -m, -2.6], servicio: [5, -2.6, 5.2], pasillo5: [5, 5.2, ASC],
};
export const techo = (p) => (p === 5 ? CORNISA - 0.1 : pisos[p + 1] - 0.42);
export const cuartoEn = (x, z, p) => (z < 0 && z > -FONDO ? Object.entries(cuartos).find(([, [q, a, b]]) => q === p && x > a && x < b)?.[0] : null);
export const ASIENTO = 0.47, SILLA = 0.8;
export const mesas = [[-3.6, -1.5], [-0.4, -1.5], [2.8, -1.5], [-2.0, -3.55], [1.2, -3.55]].map(([x, z], i) => ({ x, z, n: i % 2 ? 3 : 2, g: [H, 0, H, PI, H][i] })); // comedor
export const silla = (q, i) => { const a = q.g + (i * 2 * PI) / q.n; return [q.x + SILLA * sin(a), q.z + SILLA * cos(a), a + PI]; };
export const RECEPCION = { x: 6.0, z: -2.5, w: 2.2 }, PIANO = { x: -10.6, z: -3.9 }, COCINA = { x: -8.6, z: -4.35 };
// Gente quieta dentro: [talla, x, z, piso, giro respecto al corte, alto del asiento]
export const huespedes = [
  ...[[0, 0, 'h_comensal'], [0, 1, 'h_comensala'], [1, 0, 'h_comensala'], [1, 1, 'h_comensal'], [1, 2, 'h_comensala'], [2, 0, 'h_comensala'], [2, 1, 'h_comensal'], [3, 0, 'h_comensal'], [3, 2, 'h_comensala'], [4, 0, 'h_comensala'], [4, 1, 'h_comensal']].map(([q, i, k]) => { const [x, z, g] = silla(mesas[q], i); return [k, x, z, 0, g, ASIENTO]; }),
  ['y_abanico', -5.6, -1.4, 1, -1.35, ASIENTO], ['y_taza', -4.2, -2.6, 1, -1.2, ASIENTO], ['h_comensala', -5.4, -3.4, 1, -1.2, ASIENTO], ['y_taza', -2.4, -1.5, 1, -1.35, ASIENTO], ['y_abanico', -1.6, -3.3, 1, -1.2, ASIENTO],
  ['y_lee', 2.6, -3.2, 1, 0.5, ASIENTO], ['y_lee', 5.6, -1.6, 1, -0.7, ASIENTO], ['y_abanico', 7.6, -3.3, 1, -0.5, ASIENTO],
  ['v_senor', 6.1, -1.45, 0, PI, 0], ['y_dama', 6.95, -1.4, 0, 3.4, 0], ['y_dama', -6.6, -2.2, 2, 0.6, 0], ['v_canotier', -5.7, -1.7, 2, -0.5, 0], ['y_dama2', 1.2, -1.5, 4, -0.6, 0], ['v_nino', 0.2, -1.2, 4, 0.9, 0], ['v_mujer', 3.4, -2.4, 5, -0.3, 0], ['v_bombin', 7.0, -2.6, 3, 0.2, 0],
];
// Personajes con esqueleto: [x, z, piso, giro, alto]
export const oficios = {
  recepcion: [RECEPCION.x, -3.3, 0, 0, 0], cocinero: [COCINA.x + 0.2, COCINA.z + 0.86, 0, PI, 0], pinche: [-6.9, -1.7, 0, 0.4, 0], piano: [PIANO.x + 0.62, PIANO.z + 0.02, 1, -H, 0.55], violin: [-8.0, -2.6, 1, 0.75, 0], chelo: [-9.2, -1.4, 1, 0.9, ASIENTO], viajante: [-9.0, -2.7, 3, PI - 0.5, ASIENTO], tocador: [-1.2, -3.1, 3, PI, ASIENTO], pintor: [-8.2, -2.3, 4, 0.9, 0], plancha: [-7.6, -2.9, 5, 0, 0],
};
export const rondas = { // paseos cortos de ida y vuelta: [piso, puntos en el corte]
  camarero: [0, [[4.1, -2.5], [-4.7, -2.5]]], doncella: [2, [[-3.2, -1.1], [1.4, -1.1]]], planta: [3, [[5.9, -1.4], [8.6, -1.4]]],
};
export const asomados = [ // en los balcones: [talla, lado, s, piso]
  ['v_senor', -1, 10.3, 3], ['y_dama2', -1, 13.4, 3], ['y_dama', 1, 6.7, 2], ['v_canotier', 1, 9.4, 3], ['y_charla', -1, 19.2, 2], ['v_bombin', -1, 4.4, 2],
];
export const BALCON = 0.55; // a cuánto de la pared se pone quien se asoma
// ---------- la plazuela ----------
const TAU = 2 * PI;
export const calzada = Array.from({ length: 72 }, (_, i) => { const a = (i * TAU) / 72, c = cos(a), s = sin(a), e = 0.62; return [-3 + 17.6 * Math.sign(s) * abs(s) ** e, 10.05 + 2.65 * Math.sign(c) * abs(c) ** e]; }).reverse(); // óvalo aplastado
export const CALZADA = [6.05, 14.15]; // bordes del adoquinado
export const PUERTA = 36; // índice del óvalo más cercano a la puerta, donde paran los coches
export const kiosco = [-15.2, 1.0], florista = [6.6, 5.1], farolas = [[-9.6, 5.5], [4.4, 4.9], [-19.6, 5.5], [15.4, 5.4], [-22.6, -13.5], [15.6, -8.6]];
const alargada = (a, b, sep, n = 5) => { const g = atan2(b[0] - a[0], b[1] - a[1]), o = [], arco = (c, d) => { for (let i = 0; i <= n; i++) { const t = d + (i * PI) / n; o.push([c[0] + sep * sin(t), c[1] + sep * cos(t)]); } }, L = hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(L / 1.6); arco(b, g - H); for (let i = 1; i < k; i++) o.push([b[0] + sep * sin(g + H) + ((a[0] - b[0]) * i) / k, b[1] + sep * cos(g + H) + ((a[1] - b[1]) * i) / k]); arco(a, g + H); for (let i = 1; i < k; i++) o.push([a[0] + sep * sin(g - H) + ((b[0] - a[0]) * i) / k, a[1] + sep * cos(g - H) + ((b[1] - a[1]) * i) / k]); return o; };
export const rutas = { izquierda: alargada(enFachada(-1, 26, 4.6), enFachada(-1, 5.5, 4.4), 0.75), derecha: alargada(enFachada(1, 11, 4.2), enFachada(1, 3.4, 4.2), 0.7), borde: alargada([-24.5, 15.2], [18.5, 15.2], 0.62) };
export const corros = [ // [talla, x, z, hacia dónde mira]
  ['v_senor', -5.6, 5.0, [-4.7, 5.1]], ['y_dama', -4.7, 5.1, [-5.6, 5.0]], ['v_canotier', -13.4, 2.6, [-14.6, 1.4]], ['y_dama2', -12.6, 1.9, [-14.6, 1.4]], ['v_mujer', 7.7, 5.8, [6.6, 5.1]], ['v_nino', 8.3, 5.2, [6.6, 5.1]],
  ['v_obrero', -21.8, 2.4, [-20.9, 2.7]], ['v_marino', -20.9, 2.7, [-21.8, 2.4]], ['v_senor', 13.2, 3.4, [12.4, 3.0]], ['y_charla', 12.4, 3.0, [13.2, 3.4]], ['v_canotier', 3.2, 5.6, [0, 24]], ['v_bombin', 17.2, -3.4, [16.4, -3.0]], ['y_dama', 16.4, -3.0, [17.2, -3.4]],
];
const objetos = [[...kiosco, 1.5], [florista[0], florista[1], 0.75], ...farolas.map(([x, z]) => [x, z, 0.3])];
export const libre = (x, z) => dentro(x, z) && (alEdificio(x, z) > 0.3 || (() => { const [a, b] = delCorte(x, z); return b > -FONDO && !!cuartoEn(a, b, 0); })()) && !objetos.some(([a, b, r]) => hypot(x - a, z - b) < r);
const lejana = [900, 900, 900]; // sólo el botón pone la medianera
export const salas = { medianera: { min: lejana, max: [901, 901, 901], d: 0 } };
const c3 = (x, y, z) => { const [a, b] = enCorte(x, z); return [a, y, b]; }, gc = G; // las vistas del corte miran de frente
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.12, b: 0.3, d: 92, t: [-3, 12, -7], vertical: { a: 0.12, b: 0.36, d: 150, t: [-3, 13, -7] } },
  esquina: { texto: 'La esquina', a: 0.1, b: 0.02, d: 42, t: [-1, 14.5, 0], ancho: 22, vertical: { b: 0.06, ancho: 16 } },
  cupula: { texto: 'La cúpula', a: 0.35, b: 0.12, d: 23, t: [0, 29.6, 0], ancho: 11 },
  puerta: { texto: 'La marquesina', a: -0.3, b: 0.12, d: 13, t: [0, 2.7, 3.6], ancho: 8, vertical: { ancho: 6.5 } },
  balcones: { texto: 'Los balcones', a: -0.75, b: 0.06, d: 17, t: [-6.8, 11.6, -0.6], ancho: 12 },
  corte: { texto: 'Hotel por dentro', a: gc, b: 0.13, d: 42, t: c3(0, 11.4, -2), ancho: 25, vertical: { b: 0.16, d: 62 } },
  comedor: { texto: 'Comedor', a: gc - 0.2, b: 0.2, d: 14, t: c3(-0.4, 1.7, -2), ancho: 10 },
  cocina: { texto: 'Cocina', a: gc + 0.15, b: 0.16, d: 10, t: c3(-8.4, 1.8, -2), ancho: 6.5 },
  vestibulo: { texto: 'Recepción', a: gc + 0.1, b: 0.14, d: 10, t: c3(8.0, 1.9, -2), ancho: 7 },
  musica: { texto: 'Salón de música', a: gc + 0.1, b: 0.12, d: 13.5, t: c3(-5.4, 6.6, -2), ancho: 11.5 },
  habitaciones: { texto: 'Habitaciones', a: gc - 0.12, b: 0.08, d: 17, t: c3(-3.6, 12.6, -2), ancho: 14 },
  azotea: { texto: 'La azotea', a: gc + 0.7, b: 0.5, d: 25, t: [-5.5, 23.4, -13], ancho: 17 },
};
