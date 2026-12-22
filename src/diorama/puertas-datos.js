// Puertas del Muelle hacia 1899: la puerta, su muralla, el muelle, la dársena de botes y un trozo de plaza. Metros.
// +Z es el mar (sur); +X, el este. Y = 0 es el piso del muelle y de la plaza.
// [F] sale de la fotografía de la puerta anterior a 1900 (Wikimedia Commons): medidas por comparación con las personas, con un 10-15 % de error. [V] de la vista del puerto con pie «1902». [H] hipótesis de la maqueta.
const { abs, max, min, hypot, ceil, floor, sin, cos, PI } = Math;
export const AGUA = -1.3, FONDO = -4.2, CANTIL = 13; // [H] agua 1,3 m bajo el muelle
export const darsena = { x0: -40, x1: -13, z0: 5, peldano: 0.3, alza: 0.21, n: 8 }; // [V] dársena de botes escalonada, al oeste de la puerta; el tamaño es [H]
export const muro = { frente: -4, dorso: -11, adarve: 5.6, pretil: 6.9, grueso: 0.95, corte: 3, corteZ: -5.2 }; // [F] cordón bajo el pretil; el grueso es [H]
// [F] dos arcos iguales, cuatro pilastras, garita en el machón, cornisa, ático con lápida y garita alta con escudo
export const puerta = { w: 11.2, eje: 3.1, luz: 2.7, arranque: 3, cornisa: 5.2, atico: 5.86, alto: 7.6, z: -3.82, pilastras: [-5.07, -1.12, 1.12, 5.07], garita: 0.74, torre: { r: 1.08, y0: 7.5, y1: 9.3, cima: 10.6 } };
export const guardia = { x0: 6.3, x1: 12.3, z0: -10.3, z1: -5.7, puerta: 9.3 }; // [H] cuerpo de guardia
export const escalera = { x0: 14, x1: 22.4, z0: -12.7, z1: -11, n: 28 }; // [H] subida al adarve
export const contorno = [[-44, 28], [-40.001, 28], [-39.999, 28], [44, 28], [44, 13.001], [44, 12.999], [44, -30], [-44, -30]];
export const dentro = (x, z) => x > -44 && x < 44 && z > -30 && z < 28;
export const enDarsena = (x, z) => x > darsena.x0 && x < darsena.x1 && z > darsena.z0;
export const enAgua = (x, z) => enDarsena(x, z) || (x >= darsena.x1 && z > CANTIL);
export function suelo(x, z) {
  if (enDarsena(x, z)) { const p = min(z - darsena.z0, x - darsena.x0), i = floor(p / darsena.peldano + 1e-6); return i < darsena.n ? -darsena.alza * (i + 1) : FONDO; }
  return enAgua(x, z) ? FONDO : 0;
}
// La muralla forma un ángulo muy abierto: los extremos avanzan hacia el mar [F]
export const frente = (x) => muro.frente + 2.8 * max(0, (abs(x) - 25) / 19);
export const lineaMuro = [[-44, frente(44)], [-25, -4], [25, -4], [44, frente(44)]];

// ---------- edificios ----------
export const edificios = {
  soportal: { x0: -42, x1: -31.2, z0: -3.6, z1: 2, h: 3.1 }, colgadizo: { x0: -31, x1: -26.6, z0: -3.6, z1: -0.6, h: 2.7 }, capitania: { x0: -26.4, x1: -15, z0: -4.2, z1: 0, h: 3.9 }, // [V]
  puesto: { x0: -12.8, x1: -7.6, z0: -4, z1: -1.3, h: 2.6 }, caseta: { x0: 7.3, x1: 9.5, z0: -4, z1: -1.7, h: 2.5 }, pabellon: { x0: 12.6, x1: 20.6, z0: -4, z1: 0.1, h: 3.5 }, // [F]
};
export const quiosco = { x: 29, z: 2.2, r: 2.2, h: 3.1 }; // [V] pabellón ochavado de cubierta en cúpula
// [F] casas de balcones y miradores tras la muralla; alturas, colores y planta son [H]
export const casas = [
  { x0: 27, x1: 44, z0: -22.4, z1: -15.4, pisos: 3, tono: 0, bajo: 4.3, alto: 3.7, mira: 1 }, { x0: 28, x1: 44, z0: -30, z1: -22.4, pisos: 2, tono: 1, bajo: 4, alto: 3.6 },
  { x0: -44, x1: -27.6, z0: -20.6, z1: -15.6, pisos: 2, tono: 2, bajo: 4, alto: 3.6, mira: 1 }, { x0: -44, x1: -27.2, z0: -25.4, z1: -20.6, pisos: 3, tono: 3, bajo: 4.1, alto: 3.5 }, { x0: -44, x1: -28, z0: -30, z1: -25.4, pisos: 2, tono: 4, bajo: 3.9, alto: 3.4 },
];
export const altoCasa = (c) => c.bajo + (c.pisos - 0) * c.alto - 0; // planta baja y los pisos

// ---------- barcos ----------
export const falucho = { x: 22, z: 15.95, yaw: -PI / 2, L: 16.6, B: 4.3, cub: 0.05, borda: 0.62 }; // [H] velero de cabotaje de dos palos, tipo laúd
export const pasarela = { x: 17.1, w: 1.9, z0: 11.3, z1: 13.95, z2: 15 };
export const botes = [ // [clase, x, z, giro, color]: proa hacia los escalones
  ['laud', -34.6, 13.4, PI + 0.05, 0], ['laud', -30.4, 13.2, PI - 0.05, 1], ['laud', -26.1, 13.5, PI + 0.03, 2], ['laud', -21.9, 13.3, PI - 0.04, 3], ['bote', -18.2, 11.6, PI, 0], ['bote', -15.6, 11.4, PI + 0.08, 1], ['bote', -17.7, 17.2, 0.03, 2], ['laud', -33.4, 23.4, 1.5, 4], ['velero', 36.8, 20.6, 1.25, 0],
];
export const medidaBote = { laud: { L: 8.2, B: 2.5 }, velero: { L: 8.2, B: 2.5 }, bote: { L: 4.9, B: 1.65 } };
export const remando = { x: 2, z: 23.1, rx: 17, rz: 2.1, v: 0.95 };
export const varado = { x: -42.1, z: 13.6, yaw: 0.04 };
export const respecto = (b, x, z) => { const s = sin(b.yaw), c = cos(b.yaw), dx = x - b.x, dz = z - b.z; return [dx * s + dz * c, dx * c - dz * s]; };
export const enMundo = (b, u, v) => [b.x + u * sin(b.yaw) + v * cos(b.yaw), b.z + u * cos(b.yaw) - v * sin(b.yaw)];
export const enBarco = (b, x, z, m = 0) => { const [u, v] = respecto(b, x, z), t = (2 * u) / (b.L + 2 * m); return abs(t) < 1 && abs(v) < (b.B / 2 + m) * (1 - abs(t) ** 2.6) ** 0.8; };
export const flota = botes.map(([k, x, z, yaw]) => ({ x, z, yaw, ...medidaBote[k], borda: AGUA + 0.9, k }));
export const huella = (c, x, z, m = 0) => x > c.x0 - m && x < c.x1 + m && z > c.z0 - m && z < c.z1 + m;
// Por dónde se pisa: suelo, peldaños, pasarela y cubierta del velero
export function piso(x, z) {
  const P = pasarela, bo = falucho.borda + 0.03;
  if (abs(x - P.x) < P.w / 2 + 0.05 && z > P.z0 && z < P.z2 + 0.01) return z < P.z1 ? 0.04 + ((bo - 0.04) * (z - P.z0)) / (P.z1 - P.z0) : bo + ((falucho.cub - bo) * (z - P.z1)) / (P.z2 - P.z1);
  if (enBarco(falucho, x, z)) return falucho.cub;
  if (huella(escalera, x, z)) return muro.adarve * min(1, ceil(((x - escalera.x0) / (escalera.x1 - escalera.x0)) * escalera.n) / escalera.n);
  return suelo(x, z);
}
export const enPaso = (x, z, m = 0) => abs(abs(x) - puerta.eje) < puerta.luz / 2 - m && z > muro.dorso - 0.5 && z < muro.frente + 0.5;
// Altura de lo construido bajo la cámara. Los pasos no cuentan como suelo libre: su piso lo da `piso`.
export function macizo(x, z, abierta = {}) {
  if (!dentro(x, z)) return -4;
  const alza = abierta.pasos || abierta.guardia, q = puerta;
  if (hypot(x, z - (q.z - 0.7)) < 1.5) return q.torre.cima; if (abs(x) < q.w / 2 + 0.6 && z > muro.corteZ && z < q.z + 0.6) return q.alto + 0.3;
  if (z > muro.dorso - 0.25 && z < frente(x) + 0.35) { if (alza && x > -5.6 && x < 13 && z < muro.corteZ) return muro.corte; return z > frente(x) - 1.4 ? muro.pretil : muro.adarve + 0.7; }
  if (huella(escalera, x, z, 0.1)) return piso(x, z) + 1;
  for (const c of casas) if (huella(c, x, z, 1)) return altoCasa(c) + 1;
  for (const [n, e] of Object.entries(edificios)) if (huella(e, x, z, 0.4)) return e.h + (n === 'capitania' ? 1.6 : 1);
  if (hypot(x - quiosco.x, z - quiosco.z) < quiosco.r + 0.5) return quiosco.h + 1.8;
  if (enBarco(falucho, x, z, 0.3)) return falucho.borda + 0.3; for (const b of flota) if (enBarco(b, x, z, 0.2)) return b.borda;
  if (hypot(x - varado.x, z - varado.z) < 1.4) return 1.2;
  return max(AGUA, piso(x, z));
}
export const salas = { pasos: { min: [-4.4, 0.4, -10.6], max: [4.4, 2.8, -5.6], d: 0 }, guardia: { min: [guardia.x0 + 0.4, 0.4, guardia.z0 + 0.4], max: [guardia.x1 - 0.4, 2.8, guardia.z1 - 0.4], d: 0 } };
export const luz = {
  sol: [0xffe2b2, 3.5], relleno: [0xc6d6ea, 0xd2a67c, 0.8], rebote: [0xffdcae, 0.95], entorno: 0.46,
  cielo: { tonos: [[0.84, 0.86, 0.86], [0.3, 0.58, 0.88], [0.06, 0.25, 0.62], [1.1, 1.03, 0.9], [0.72, 0.77, 0.87]] },
};
export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.32, b: 0.46, d: 108, t: [0, 2, -1], vertical: { a: -0.8, b: 0.66, d: 165, t: [0, 2, -1] } },
  puerta: { texto: 'La puerta', a: 0.1, b: 0.12, d: 21, ancho: 1.5, t: [0, 4.3, -3] },
  escudo: { texto: 'El escudo', a: -0.32, b: 0.06, d: 9.6, ancho: 1.3, t: [0, 7.7, -3.8] },
  pasos: { texto: 'Los dos pasos', a: 2.8, b: 0.72, d: 20, ancho: 1.5, t: [0, 1.6, -8.6] },
  guardia: { texto: 'Cuerpo de guardia', a: 2.95, b: 0.86, d: 11.5, ancho: 1.6, t: [9.3, 1, -8] },
  adarve: { texto: 'Sobre la muralla', a: -1.05, b: 0.24, d: 13, ancho: 1.4, t: [-14, 6.6, -6.6] },
  plaza: { texto: 'La plaza por dentro', a: 2.72, b: 0.3, d: 32, ancho: 1.6, t: [0, 2.6, -15.5], vertical: { a: 2.72, b: 0.36, d: 38, t: [0, 1.5, -15] } },
  miradores: { texto: 'Balcones y miradores', a: -0.5, b: 0.1, d: 24, ancho: 1.4, t: [31, 10.6, -16] },
  puesto: { texto: 'El puesto', a: 0.3, b: 0.16, d: 9.4, ancho: 1.4, t: [-9.8, 1.5, -1.8] },
  capitania: { texto: 'Capitanía del Puerto', a: 0.22, b: 0.16, d: 17, ancho: 1.6, t: [-21, 2.4, 0] },
  darsena: { texto: 'La dársena de botes', a: 0.42, b: 0.3, d: 27, ancho: 1.6, t: [-26, 0.6, 10.5] },
  redes: { texto: 'Redes y calafates', a: 0.85, b: 0.3, d: 10.5, ancho: 1.4, t: [-41.8, 0.6, 17], vertical: { t: [-41.6, 0.8, 20], a: 0.75, b: 0.3, d: 12 } },
  espuertas: { texto: 'Espuertas de esparto', a: 0.5, b: 0.34, d: 12, ancho: 1.5, t: [-7.4, 0.6, 9.4] },
  carro: { texto: 'El carro', a: 0.55, b: 0.24, d: 15, ancho: 1.5, t: [3, 1.4, 3.2] },
  falucho: { texto: 'El velero de cabotaje', a: 0.36, b: 0.2, d: 27, ancho: 1.7, t: [21.4, 3.6, 14.5] },
  grua: { texto: 'La grúa de mano', a: -2.45, b: 0.3, d: 14, ancho: 1.4, t: [22.6, 2.2, 11.4] },
  quiosco: { texto: 'El quiosco', a: 0.3, b: 0.03, d: 11.5, ancho: 1.4, t: [28.6, 2.1, 3.6] },
  remos: { texto: 'Desde el agua', a: -0.12, b: 0.1, d: 36, ancho: 1.8, t: [2, 3.6, 4], vertical: { a: -0.12, b: 0.12, d: 44, t: [1, 2.5, 4] } },
};

// ---------- trabajo en el muelle ----------
export const grua = { x: 23, z: 11, pluma: 4.95, alto: 5.7, tierra: 2.3, ciclo: 28, torno: [20.1, 11.1] };
export const suelta = [grua.x + grua.pluma * sin(grua.tierra), grua.z + grua.pluma * cos(grua.tierra)];
export const sacos = [12.2, 8.9], plomo = [32.4, 8.6], barriles = [37.4, 9.2], fardos = [29.6, 8.9], espuertas = { x0: -11.6, x1: -3.4, z0: 8, z1: 10.9 };
export const farolas = [[-13.6, 2.2], [8.6, 9.6], [11.2, 0.6], [23.4, 1], [37.5, 3]], farolasPlaza = [[-12, -15], [12, -15], [0, -21.4]], arboles = [[-17.5, -21, 5.4], [-17.5, -27, 5], [17.5, -20.6, 5.2], [17.5, -26.6, 5.6]], bancos = [[-14.9, -23.8, PI / 2], [14.9, -23.4, -PI / 2], [35.2, 1.6, 0]];
export const norays = [-11, -4, 4, 10.6, 14.4, 30.2, 34.6, 41], bandera = [-13.7, 0.2];
// El carro sale por el arco del oeste, da la vuelta en el muelle y vuelve a la plaza por el del este
export const vuelta = [[-3.1, -14], [-3.1, -11], [-3.1, -7.5], [-3.1, -4], [-3.1, -1.4], [-2.1, 2.2], [0.8, 4.7], [4.4, 5.3], [7.6, 5], [9.4, 3.2], [8.4, 1.3], [5.8, 0.6], [3.9, -0.6], [3.1, -3], [3.1, -7], [3.1, -11], [3.1, -14], [4.6, -17.6], [7.4, -20.4], [8, -23.8], [5.4, -26.8], [0, -27.7], [-5.4, -26.8], [-8, -23.8], [-7.4, -20.4], [-4.6, -17.6]];
export const curvaCerrada = (p, n = 5) => { const o = [], N = p.length; for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [-1, 0, 1, 2].map((q) => p[(i + q + N) % N]); o.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); } return o; };
export const via = curvaCerrada(vuelta), PASO = 0.85; // todo lo que va por la vía lleva la misma velocidad: nadie alcanza a nadie
export const enVia = [['carro', 0], ['burro', 0.5]], aPie = [['v_mujer', 0.13, 0.45], ['v_obrero', 0.17, -0.5], ['v_dama', 0.24, 0.4], ['v_senor', 0.24, -0.4], ['v_marino', 0.31, 0.35], ['v_marino', 0.31, -0.45], ['q_senora_pescado', 0.38, 0], ['v_bombin', 0.64, 0.4], ['v_dama2', 0.71, -0.3], ['v_obrero', 0.77, 0.4], ['v_mujer', 0.83, -0.4], ['v_canotier', 0.9, 0.2]];
export const lazo = { p: [[13.9, 8.2], [16.65, 10], [16.65, 15.2], [17.6, 15.2], [17.6, 9.2], [15, 6.9], [13.6, 7.1]], n: 5, v: 0.72 };
export const rutas = {
  oeste: [[-41.4, 3.6], [-30, 3.7], [-14.8, 3.6], [-9.4, 2.4]], este: [[12.6, 2.4], [21.6, 2.6], [25.4, 5.9], [42.4, 6.1]], cantil: [[-1.6, 11.1], [9.6, 11.1]], sur: [[-11.6, 5.6], [-2, 6.2], [9.8, 7.1]], punta: [[32.6, 11.2], [42.6, 11.2]],
  calleO: [[-42.5, -13.2], [-26, -13.2], [-6.4, -13.3]], calleE: [[6.4, -13.8], [13, -14], [24, -14], [42.5, -14]], plazaO: [[-24.6, -17.2], [-11.6, -17.6], [-11.4, -28.4], [-24.4, -28.6], [-24.6, -17.2]], plazaE: [[11.6, -17.4], [24.6, -17.2], [24.8, -28.4], [11.4, -28.4], [11.6, -17.4]], perro: [[-12, 12.4], [-12, 7.2]],
};
export const rondas = [[[-41, -6.6], [-8, -6.8]], [[15, -6.8], [41, -6.6]]];
export const estorbos = [[...grua.torno, 0.8], [grua.x, grua.z, 0.6], [...suelta, 0.9], [...sacos, 1.5], [...plomo, 1.4], [...barriles, 1.3], [...fardos, 1.2], [...bandera, 0.3], ...[...farolas, ...farolasPlaza].map(([x, z]) => [x, z, 0.35]), ...arboles.map(([x, z]) => [x, z, 0.6]), ...bancos.map(([x, z]) => [x, z, 0.9]), ...norays.map((x) => [x, 12.55, 0.32])];
// Quien está de pie: [figura, x, z, mira hacia x, z]
export const mirones = [
  ['v_mujer', -10.9, -0.2, -10.6, -2], ['v_obrero', -8.2, 0.1, -9, -2], ['v_senor', -19.4, 1.5, -20.6, 1.9], ['v_bombin', -20.8, 2.1, -19.4, 1.5], ['v_marino', -24.6, 1.4, -25, 6], ['v_obrero', -33.6, 2.9, -34, 8], ['v_obrero', -29.2, 1.1, -28.6, 4], ['v_nino', -16.2, 4.4, -16, 9],
  ['v_senor', 25.6, 1.3, 28, 2], ['v_dama', 26.6, 3.7, 28.6, 2.4], ['v_canotier', 32, 4, 30, 2.6], ['v_dama2', 18.4, 1.3, 16, 4], ['v_bombin', 15.4, 5, 17, 11], ['v_obrero', 27.6, 11.5, 22, 15], ['v_senor', 33.8, 6.9, 32.4, 8.6], ['v_marino', 39.6, 12.3, 37, 20], ['v_marino', 40.6, 12.2, 37, 20], ['v_nino', 7.4, 12.2, 5, 20], ['v_dama2', 6.4, 12.1, 5, 20],
  ['v_dama', -20.4, -20.4, -19, -21.6], ['v_dama2', -19.2, -21.9, -20.4, -20.4], ['v_senor', 20.8, -23.2, 22, -24], ['v_bombin', 22.1, -23.9, 20.8, -23.2], ['v_mujer', -15, -13.9, -16, -20], ['v_obrero', 25.2, -15.6, 20, -20], ['v_nino', -21.4, -24.4, -19, -23], ['v_mujer', 9.4, -14.9, 5, -20],
];
// Oficios con gesto propio: [x, z, giro]
export const puestos = {
  centinela: [-0.95, -2.62, 0.1], carabinero: [6.35, -1.5, -0.5], tendero: [-9.5, -2.6, 0.1], tornoA: [grua.torno[0] - 0.6, grua.torno[1] + 0.68, PI / 2], tornoB: [grua.torno[0] + 0.6, grua.torno[1] - 0.68, -PI / 2], capataz: [14.9, 11.9, -0.7], escribiente: [34.4, 5.2, 0], calafate: [-40.75, 13.9, -PI / 2],
  prensa: [13.4, -15.4, 0.3], florista: [-13.4, -15.6, 0.2], acordeon: [10.9, 12.2, 2.9], quiosquero: [quiosco.x, quiosco.z - 0.2, 0.1], pesador: [-4.4, 11.4, 2.6], cana: [2, 12.98, 0],
};
export const asientos = [['q_redero', -42.2, 18.9, 1.2, 0.42], ['q_redero', -41.2, 20.7, 2.6, 0.42], ['q_senora_teje', -42.6, 21.9, 1.2, 0.42], ['q_senora_teje', -5.6, 7.3, 2.9, 0.4], ['q_redero', -28.4, 5.45, 0, -0.21]];
export const distancia = (x, z, r) => { let d = 99; for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, e] = r[i], L = (c - a) ** 2 + (e - b) ** 2, t = min(1, max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / (L || 1))); d = min(d, hypot(x - a - t * (c - a), z - b - t * (e - b))); } return d; };
export const libre = (x, z) => dentro(x, z) && !enAgua(x, z) && !estorbos.some(([a, b, r]) => hypot(x - a, z - b) < r) && macizo(x, z) < piso(x, z) + 0.1;
export const aro = { x: 0, z: -24, rx: 4.6, rz: 1.7, v: 1.7 }; // niño que corre con el aro en medio de la plaza
export const guardiaDentro = [['q_soldado', 9.5, -6.45, 10.3, -7.6], ['q_soldado', 11.4, -6.6, 10.3, -7.6]];
export const rumbo = (n = 60) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * PI) / n; return [remando.x + remando.rx * sin(a), remando.z + remando.rz * cos(a)]; });
