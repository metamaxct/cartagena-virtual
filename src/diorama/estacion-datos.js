// La estación de Cartagena recién terminada, una mañana hacia 1908. Metros; x a lo largo de la fachada, z hacia la plaza, y = 0 en los andenes y el vestíbulo.
// [D] consta en una fuente; [F] medido o proporcionado a partir de fotografías y de la huella del edificio; [H] hipótesis para la maqueta.
const { sin, cos, PI, max, min, abs, hypot } = Math, H = PI / 2;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const X0 = -34, X1 = 34, Z0 = -60, Z1 = 18, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
export const CICLO = 90, CALLE = -0.14, VIA = -0.62; // altura de la calle y de la plataforma de vías
// ---------- edificio ---------- [F] cuerpo central de 36,7 m por 12, con dos alas de una planta en U
export const W = 18.35, FONDO = -12, ALA = 29.4, BRAZO = -48.7, Z_ALA = -1; // brazos de unos 36 m: en la realidad uno es algo más largo [H]
export const Y = { imposta: 6.2, piso: 6.9, techo: 11.3, cornisa: 13.2, azotea: 14.2, peto: 15.7, ala: 7.0, petoAla: 8.4 }; // [F] y [D] cámara de aire de unos 2,5 m sobre las viviendas
export const PORTICO = 6.35, ARCOS = [-3.2, 0, 3.2], PASO = 4.08; // [F] nueve huecos en la fachada a las vías
export const huecosFrente = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => s * (PORTICO + 0.35 + (i + 0.5) * 3.55)));
export const huecosAla = [0, 1, 2].map((i) => W + 0.6 + (i + 0.5) * 3.4), huecosVia = Array.from({ length: 9 }, (_, i) => (i - 4) * PASO), huecosBrazo = Array.from({ length: 9 }, (_, i) => FONDO - (i + 0.5) * PASO);
// Interior: vestíbulo al centro, equipajes a un lado y sala de espera al otro [H]; techo artesonado y mueble de taquillas [D]
export const TABIQUES = [-10.2, 10.2], TAQUILLA = { x: -5.9, z: -10.9, w: 5.6 };
// ---------- vías ---------- [D] cuatro vías, topes y tres andenes; [D] marquesinas en los andenes laterales y en el de cabeza
export const VIAS = [-9.9, -6.0, 6.0, 9.9], TOPE = -20.6, ANDEN = 11.6, CENTRO = 4.1;
export const MARQ = { alto: 5.75, pilar: 4.75, vuela: 5.35, a: 4.9, b: 2.3 }; // [D] cerchas de unos 4,9 m apoyadas en el muro y 2,3 m en voladizo
export const PILARES = Array.from({ length: 5 }, (_, i) => -20.9 - i * 6.6);
export const FAROLES = [-27, -36, -45, -54];
// ---------- trenes ---------- [H] tipos y colores; el material de 1908 en esta línea no está documentado
export const TREN = { x: VIAS[3], z: -28.5, coche: -18.0, furgon: -27.35 }; // z: centro de la locomotora
// Maniobra: una locomotora pequeña arrastra dos vagones, se aleja y vuelve. Todo cabe en la maqueta
export const VAGA = { x: VIAS[1], cerca: -26.6, lejos: -39.6, vagones: [-7.95, -15.25], largo: 6.4 };
export function maniobra(t) { const u = ((t % CICLO) + CICLO) % CICLO, a = 14, b = 34, c = 54, d = 76, s = (p, q) => { const w = min(1, max(0, (u - p) / (q - p))); return w * w * w * (w * (6 * w - 15) + 10); }, k = s(a, b) - s(c, d); return { z: VAGA.cerca + (VAGA.lejos - VAGA.cerca) * k, va: (u > a && u < b) || (u > c && u < d), atras: u < 44 }; }
export const suelo = (x, z) => (z > 5.4 ? CALLE : z < TOPE + 0.4 && ((abs(x) > CENTRO && abs(x) < ANDEN) || z < Z0) ? VIA : 0);
// ---------- luces ----------
export const SOL = [-0.6, 0.7, 0.4], focosDe = { alta: 12, media: 8, ligera: 5 };
export const luz = { sol: [0xffe9c8, 4.0], relleno: [0xcfd8e2, 0xa08a6c, 1.5], rebote: [0xffffff, 0], entorno: 0.55, acabado: { exposicion: 1.42, halo: 0.08, bruma: [0.62, 0.66, 0.7], densidad: 0.0004 } };
// ---------- cámara ----------
export function macizo(x, z, techada) {
  if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 1) return -40;
  if (abs(x) < W + 0.4 && z > FONDO - 0.4 && z < 0.8) return techada || z < -11.4 ? Y.peto + 0.3 : z > -0.5 ? 0.1 : abs(x) < 9.8 ? 0.1 : 0.1; // sin la fachada se entra por delante
  if (abs(x) < PORTICO + 0.6 && z > 0 && z < 5) return techada ? 7.4 : 0.1;
  if (abs(x) < ALA + 0.4 && abs(x) > W - 0.3 && z > BRAZO - 0.4 && z < Z_ALA + 0.5) return Y.petoAla + 0.2;
  if (abs(x) > ANDEN - 0.6 && abs(x) < W && z > BRAZO && z < FONDO) return 0.1; if (z > -19.4 && z < FONDO && abs(x) < W) return 0.1;
  if (abs(x - TREN.x) < 1.9 && z < TOPE) return 4.4; if (abs(x - VAGA.x) < 1.9 && z < TOPE) return 3.9; return 0.1;
}
export const vistas = {
  conjunto: { texto: 'La estación', a: -0.6, b: 0.7, d: 112, t: [0, 0, -20], vertical: { a: -0.5, b: 0.72, d: 205, t: [0, 1, -21] } },
  fachada: { texto: 'La fachada', a: -0.16, b: 0.09, d: 44, ancho: 1.5, t: [0, 7, 0], vertical: { a: -0.1, b: 0.14, d: 100, t: [0, 6, 0] } },
  marquesina: { texto: 'La entrada', a: -0.42, b: 0.06, d: 17, t: [0, 4.2, 2], vertical: { a: -0.3, b: 0.06, d: 26, t: [0, 4.6, 2] } },
  reloj: { texto: 'El reloj y la cerámica', a: 0.22, b: 0.02, d: 19, t: [0, 13.6, 0.4], vertical: { a: 0.18, b: 0.02, d: 30, t: [0, 13.4, 0.4] } },
  seccion: { texto: 'Abierta por la mitad', a: 0, b: 0.1, d: 41, ancho: 1.5, t: [0, 6.9, -3], abre: true, vertical: { a: 0, b: 0.14, d: 92, t: [0, 6.6, -3] } },
  vestibulo: { texto: 'El vestíbulo', a: 0.34, b: 0.09, d: 16.5, t: [-1.6, 2.4, -7.6], abre: true, vertical: { a: 0.3, b: 0.09, d: 24, t: [-1.6, 2.6, -7.6] } },
  taquilla: { texto: 'La taquilla', a: 0.42, b: 0.1, d: 7.2, t: [-5.7, 1.75, -10.0], abre: true, vertical: { a: 0.36, b: 0.1, d: 11, t: [-5.7, 1.8, -10] } },
  espera: { texto: 'La sala de espera', a: -0.2, b: 0.1, d: 11, t: [14.2, 1.7, -7.4], abre: true, vertical: { a: -0.12, b: 0.1, d: 17, t: [14.2, 1.8, -7.4] } },
  viviendas: { texto: 'Las viviendas de arriba', a: 0.12, b: 0.13, d: 19, t: [0, 9.2, -6.5], abre: true, vertical: { a: 0.1, b: 0.13, d: 36, t: [0, 9.2, -6.5] } },
  anden: { texto: 'El andén', a: 3.1, b: 0.035, d: 22, t: [13.6, 1.9, -33], vertical: { a: 3.1, b: 0.03, d: 24, t: [13.8, 2, -33] } },
  locomotora: { texto: 'La locomotora', a: -1.22, b: 0.1, d: 11.8, ancho: 1.2, t: [9.4, 1.5, -28.6], vertical: { a: -0.95, b: 0.1, d: 15, t: [9.4, 1.9, -27.4] } },
  coche: { texto: 'Subir al tren', a: 2.3, b: 0.1, d: 6.4, ancho: 1.25, t: [11.5, 1.55, -44.4], vertical: { a: 2.72, b: 0.08, d: 9.5, t: [11.9, 1.6, -44.4] } },
  maniobras: { texto: 'La máquina de maniobras', a: 2.35, b: 0.2, d: 20, t: [-5.6, 1.3, -38], vertical: { a: 2.75, b: 0.24, d: 32, t: [-5.6, 1.4, -38] } },
  plaza: { texto: 'La plaza', a: 0.72, b: 0.13, d: 21, t: [1, 1.8, 7], vertical: { a: 0.6, b: 0.15, d: 33, t: [1, 2, 7] } },
  vias: { texto: 'La fachada a las vías', a: 3.06, b: 0.27, d: 47, ancho: 1.4, t: [0, 6, -16], vertical: { a: 2.95, b: 0.26, d: 104, t: [0, 5, -18] } },
};
// ---------- quién hay y dónde ---------- [talla, x, z, giro, qué hace?]  Todo inventado
export const BANCOS = [[17.55, -5.0, -H, 2.6], [17.55, -9.0, -H, 2.6], [14.1, -7.0, 0, 2.6], [14.1, -7.75, PI, 2.6], [-0.0, -24.5, H, 2.4], [0.0, -40.5, -H, 2.4], [17.3, -24.2, -H, 2.4], [17.3, -40.4, -H, 2.4], [-17.3, -28.4, H, 2.4]];
export const asiento = ([x, z, g], u) => [x + u * cos(g), z - u * sin(g), g]; // u: a lo largo del banco
export const sentados = [['j_espera', 0, 0.7], ['j_abuelo', 0, -0.6], ['j_lee', 1, 0.4], ['j_espera', 2, -0.8], ['j_lee', 2, 0.1], ['j_espera', 3, 0.5], ['j_abuelo', 4, 0.5], ['j_lee', 5, -0.4], ['j_espera', 6, 0.6], ['j_abuelo', 6, -0.5], ['j_espera', 7, 0.2], ['j_abuelo', 8, 0.0]];
export const quietos = [
  // vestíbulo: la cola y quien consulta
  ['j_viajero2', -5.9, -9.15, PI, 'compra'], ['j_viajera', -5.5, -8.1, PI + 0.1], ['v_nino', -4.85, -7.85, PI - 0.5], ['j_huertana', -5.95, -6.95, PI], ['v_obrero', -5.6, -5.85, PI + 0.2], ['v_dama2', 6.9, -4.6, -0.7, 'charla'], ['v_senor', 6.2, -3.7, 2.4, 'charla'], ['j_guarda', 2.05, -10.4, 0.2], ['v_canotier', 8.6, -9.6, 2.6],
  // equipajes y sala de espera
  ['j_mozo_baul', -14.2, -4.4, 0.6], ['v_bombin', -12.7, -5.0, -1.6, 'charla'], ['v_dama', 12.1, -3.2, 0.9],
  // andén del tren
  ['j_jefe', 12.55, -34.4, -2.5, 'jefe'], ['j_despide', 12.7, -42.6, -H, 'adios'], ['j_nino', 13.5, -43.3, -H - 0.2, 'adios'], ['v_dama', 14.15, -46.45, -1.5, 'charla'], ['v_senor', 13.35, -46.4, 1.7, 'charla'], ['j_mozo_baul', 12.75, -49.8, -H], ['j_viajera2', 13.0, -38.6, -2.0], ['v_canotier', 13.8, -38.9, -1.1, 'charla'], ['j_guarda', 12.5, -53.6, 0.4], ['j_huertana', 15.525, -29.45, 3.0], ['v_mujer', 15.525, -30.2, 0.1, 'charla'], ['v_obrero', 13.0, -25.6, -1.9],
  // andén central y cabecera
  ['v_nino', 3.2, -28.4, 1.3, 'adios'], ['v_senor', 2.4, -28.0, 1.4], ['v_dama2', 2.3, -33.6, 1.7, 'charla'], ['v_bombin', 3.2, -34.0, 0.2, 'charla'], ['j_guarda', -3.1, -38.6, -1.4], ['v_marino', -2.9, -31.5, -1.2, 'charla'], ['v_marino', -3.3, -30.6, 2.8, 'charla'], ['v_vendedor_periodicos', 8.4, -17.4, 0.4, 'adios'], ['v_mujer', -10.4, -15.25, 1.1, 'charla'], ['j_viajero', -9.4, -15.25, -2.0, 'charla'],
  // andén de mercancías
  ['v_obrero', -13.0, -33.6, 1.4, 'charla'], ['v_obrero', -12.6, -32.6, 2.9, 'charla'], ['j_mozo_baul', -13.4, -41.5, 1.2],
  // plaza
  ['v_guardia', -8.6, 4.6, 0.3], ['v_dama', 9.2, 4.4, -0.5, 'charla'], ['v_canotier', 9.9, 3.5, -1.0, 'charla'], ['j_viajera2', -13.6, 3.6, 0.9], ['v_florista', 15.4, 3.9, 0.2], ['v_mujer', 16.6, 4.9, -2.3, 'charla'], ['v_obrero', -22.6, 3.4, 0.6],
];
// Vecinos de las viviendas de arriba: el último número es la altura del asiento, si lo hay
export const vecinos = [['v_mujer', -10.9, -10.0, PI + 0.4, 'charla', 0], ['j_nino', -9.0, -4.0, PI, 'adios', 0], ['j_espera', -9.3, -6.1, 0, '', 0.46], ['j_lee', 1.3, -5.6, -H, '', 0.46], ['v_dama2', -1.6, -3.9, 1.0, 'charla', 0], ['v_senor', 9.2, -8.7, PI, '', 0], ['v_mujer', 15.2, -8.6, 2.3, 'charla', 0], ['v_nino', -14.6, -6.0, 0.3, '', 0]];
// Vueltas de los que andan: puntos, cuántas vueltas da en un ciclo y quién va
export const rutas = [
  { p: [[-3.2, 4.3], [-3.2, -3.4], [-0.35, -8.2], [-0.35, -18.4], [4.4, -18.4], [4.4, -8.2], [3.2, -3.4], [3.2, 4.3]], van: [['j_viajero', 0], ['j_viajera', 11.5], ['v_senor', 22], ['v_dama', 33], ['j_viajero2', 42]] },
  { p: [[16.1, -20.9], [16.1, -52.6], [14.5, -52.6], [14.5, -49.0], [14.95, -44.6], [14.95, -20.9]], van: [['j_mozo_carro', 0], ['v_bombin', 21], ['v_dama2', 39]] },
  { p: [[1.6, -22.4], [1.6, -56.0], [-1.7, -56.0], [-1.7, -22.4]], van: [['v_canotier', 0], ['v_mujer', 17], ['v_marino', 40]] },
  { p: [[-14.6, -14.3], [13.4, -14.3], [13.4, -16.2], [-14.6, -16.2]], van: [['v_obrero', 0], ['j_huertana', 26]] },
  { p: [[-15.9, -22.0], [-15.9, -50.0], [-14.6, -50.0], [-14.6, -22.0]], van: [['v_obrero', 8], ['j_mozo_carro', 34]] },
  { p: [[-30.5, 1.2], [30.5, 1.2], [30.5, 2.4], [-30.5, 2.4]], v: 1, van: [['v_senor', 3], ['j_viajera', 30], ['v_dama2', 66], ['v_bombin', 95]] },
];
// Coche de caballos: da la vuelta por la plaza y espera ante la entrada
export const PARADA = [2.4, 7.5], plaza = [[27, 7.5], [27, 15.2], [-27, 15.2], [-27, 7.5]];
