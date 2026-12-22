// Puerto púnico de Qart Hadasht hacia el año 215 a. C. Metros. La maqueta no sigue ninguna planta excavada.
// +Z es el agua (más o menos el suroeste); −Z, la ciudad; −X, la playa del varadero; +X, el embarcadero de madera.
// [L] Tito Livio, XXVI. [A] cuaderno del Museo Arqueológico Municipal. [S] nave púnica de Marsala. [Z] barco Mazarrón 2. [H] hipótesis de la maqueta.
const { abs, max, min, hypot, sin, cos, PI } = Math;
export const AGUA = 0.6, MUELLE = 2.0, FONDO = -0.9;
export const muelle = { x0: -12, hilada: 0.47, bloque: 1.2, zona: -6 }; // [H] sillares y ancho del cantil
export const pasarela = { x: 2.2, w: 1.7, z0: -0.45, z1: 1.05, z2: 2.3 }; // del cantil a la borda y de la borda a la cubierta
export const embarcadero = { x0: 36.2, x1: 39.6, z1: 21, y: 1.78 };
export const naves = { a: { x0: -7, x1: 5, puerta: -1 }, b: { x0: 5, x1: 17, puerta: 11 }, c: { x0: 17, x1: 29, puerta: 23 } }; // [H] tres almacenes en fila
export const almacen = { z0: -15, z1: -6, g: 0.55, corte: 2.35, alto: 4.5, pretil: 5.05, puerta: { w: 3.3, h: 3.05 } };
// Barcos: centro, giro (0 = proa a +Z), eslora, manga. cub: cota de la cubierta. [S] 35 × 4,8 m; [Z] 8,2 × 2,2 m; el resto, [H]
export const barcos = {
  mercante: { x: 8, z: 3.75, yaw: PI / 2, L: 19, B: 5.6, cub: 2.05, borda: 2.45 },
  cabotaje: { x: 33.9, z: 11.4, yaw: 0, L: 12.4, B: 3.6, cub: 1.35, borda: 1.8 },
  mazarron: { x: 41.1, z: 8.2, yaw: 0, L: 8.2, B: 2.2, cub: 0.75, borda: 1.2 },
  guerra: { x: -19.2, z: 21.4, yaw: -PI / 2, L: 33, B: 4.8, cub: 2.5, borda: 2.75 },
  pesca: { x: 28.4, z: 25.8, yaw: -1.2, L: 6.4, B: 1.9, cub: 0.72, borda: 1.15 },
};
export const varados = { grada: { x: -27.5, z: -7.6, yaw: 0, L: 16, B: 4.9 }, caballo: { x: -39.4, z: -2.2, yaw: 0.22, L: 6.6, B: 1.9 }, barca: { x: -16.4, z: -2.0, yaw: -0.25, L: 5.6, B: 1.7 } };
export const bote = { x: 16, z: 17, rx: 10.3, rz: 4.4, v: 0.95, L: 6.4, B: 1.7 };
export const contorno = [[-46, 30], [46, 30], [46, 0.01], [46, -0.01], [46, -26], [-46, -26]];
export const dentro = (x, z) => x > -46 && x < 46 && z > -26 && z < 30;
const paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const orilla = (x) => 1 + 0.9 * sin(x * 0.23 + 1) + 0.35 * sin(x * 0.61); // dónde moja la playa
export const cerro = (x, z) => 5.6 * paso(-17.4, -26, z) * paso(1, -13, x) + 0.05 * max(0, -17.5 - z);
export function suelo(x, z) {
  if (x >= muelle.x0) return z <= 0 ? MUELLE + cerro(x, z) : FONDO;
  const o = orilla(x), d = z - (o - 12); // la arena cae 1,4 m en 12 m
  return max(FONDO, MUELLE - (d > 0 ? 1.4 * (d / 12) ** 1.12 : 0) + cerro(x, z));
}
const enPasarela = (x, z) => abs(x - pasarela.x) < pasarela.w / 2 + 0.05 && z > pasarela.z0 && z < pasarela.z2 + 0.01;
export const enEmbarcadero = (x, z) => x > embarcadero.x0 && x < embarcadero.x1 && z > -0.2 && z < embarcadero.z1;
// Coordenadas de un punto respecto a un barco: a lo largo (proa +) y de costado
export const respecto = (b, x, z) => { const s = sin(b.yaw), c = cos(b.yaw), dx = x - b.x, dz = z - b.z; return [dx * s + dz * c, dx * c - dz * s]; };
export const enBarco = (b, x, z, m = 0) => { const [u, v] = respecto(b, x, z), t = (2 * u) / (b.L + 2 * m); return abs(t) < 1 && abs(v) < (b.B / 2 + m) * (1 - abs(t) ** 2.6) ** 0.8; };
// Suelo pisable: cantil, playa, pasarela, embarcadero y cubiertas
export function piso(x, z) {
  const P = pasarela, bo = barcos.mercante.borda + 0.03, cu = barcos.mercante.cub;
  if (enPasarela(x, z)) return z < P.z1 ? MUELLE + 0.05 + ((bo - MUELLE - 0.05) * (z - P.z0)) / (P.z1 - P.z0) : bo + ((cu - bo) * (z - P.z1)) / (P.z2 - P.z1);
  if (enEmbarcadero(x, z)) return embarcadero.y + (z < 1 ? (MUELLE - embarcadero.y) * (1 - max(0, z)) : 0);
  for (const b of Object.values(barcos)) if (enBarco(b, x, z)) return b.cub;
  return suelo(x, z);
}
export const casas = [
  { x: 6.4, z: -22.4, w: 8, d: 5.6, h: 3.3, alta: 1 }, { x: 16.4, z: -22.5, w: 7.6, d: 5.4, h: 3.1 }, { x: 25.8, z: -22.3, w: 7.8, d: 5.8, h: 3.5, alta: 1 }, { x: 41, z: -22, w: 7.6, d: 5.8, h: 3.3 },
  { x: -7.4, z: -21.8, w: 7, d: 5.4, h: 3.2, alta: 1 }, { x: -17.6, z: -22.8, w: 7.4, d: 5, h: 3.1 }, { x: -28, z: -22.6, w: 8, d: 5.2, h: 3.3, alta: 1 }, { x: -39.2, z: -22.2, w: 8, d: 5.6, h: 3.1 },
];
export const cobertizo = { x: 40.4, z: -11, w: 8, d: 5.4, h: 2.9 }; // cuadra y esparto
export function macizo(x, z, abierta = {}) {
  if (!dentro(x, z)) return -4;
  const A = almacen;
  for (const [k, n] of Object.entries(naves)) if (x > n.x0 - (k === 'a' ? 0.3 : 0) && x <= n.x1 + (k === 'c' ? 0.3 : 0) && z > A.z0 - 0.3 && z < A.z1 + 0.3) return MUELLE + (abierta[k] ? A.corte : A.pretil);
  for (const c of casas) if (abs(x - c.x) < c.w / 2 + 0.2 && abs(z - c.z) < c.d / 2 + 0.2) return suelo(c.x, c.z) + c.h + 0.6;
  if (abs(x - cobertizo.x) < cobertizo.w / 2 + 0.3 && abs(z - cobertizo.z) < cobertizo.d / 2 + 0.3) return MUELLE + cobertizo.h + 0.4;
  for (const b of Object.values(barcos)) if (enBarco(b, x, z, 0.3)) return b.borda;
  for (const [k, b] of Object.entries(varados)) if (enBarco(b, x, z, 0.3)) return suelo(b.x, b.z) + (k === 'grada' ? 2.8 : 1.1);
  return max(AGUA, piso(x, z));
}
const sala = (n) => ({ min: [n.x0 + 0.5, MUELLE + 0.5, almacen.z0 + 0.5], max: [n.x1 - 0.5, MUELLE + 2.2, almacen.z1 - 0.5], d: 0 });
export const salas = { a: sala(naves.a), b: sala(naves.b), c: sala(naves.c) };
export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.42, b: 0.42, d: 116, t: [1, 1.5, 1.5], vertical: { a: -0.8, b: 0.66, d: 170, t: [0, 2, 1] } },
  mercante: { texto: 'El mercante', a: 0.62, b: 0.26, d: 25, ancho: 1.6, t: [8, 4.4, 3] },
  grua: { texto: 'La grúa', a: -0.75, b: 0.22, d: 14.5, ancho: 1.4, t: [8.2, 4, -0.6] },
  pasarela: { texto: 'Descarga de ánforas', a: -1.25, b: 0.3, d: 11, ancho: 1.4, t: [1.6, 3, -0.2] },
  anforas: { texto: 'Almacén de ánforas', a: 0.12, b: 0.86, d: 15, ancho: 1.7, t: [-1, 2.9, -10.2] },
  metales: { texto: 'Plata y plomo', a: -0.14, b: 0.84, d: 14.5, ancho: 1.7, t: [11, 2.9, -10.2] },
  velas: { texto: 'Velas y cabos', a: 0.12, b: 0.86, d: 15, ancho: 1.7, t: [23, 2.9, -10.2] },
  grada: { texto: 'Un casco en construcción', a: 0.72, b: 0.36, d: 21, ancho: 1.5, t: [-27.3, 3.2, -7] },
  brea: { texto: 'Brea y plomo', a: 0.95, b: 0.24, d: 9.5, ancho: 1.4, t: [-22.8, 2.6, -8] },
  redes: { texto: 'Redes y pescadores', a: 0.98, b: 0.3, d: 9.5, ancho: 1.4, t: [-41.9, 2.5, -8.7] },
  guerra: { texto: 'La nave de guerra', a: -0.5, b: 0.22, d: 31, ancho: 1.8, t: [-19.5, 2.4, 21] },
  remos: { texto: 'El banco de los remos', a: 0.6, b: 0.34, d: 12, ancho: 1.5, t: [-14, 2.2, 22.6] },
  embarcadero: { texto: 'El embarcadero', a: -0.62, b: 0.3, d: 22, ancho: 1.5, t: [36.6, 3, 9.4] },
  bote: { texto: 'Desde el agua', a: 0.1, b: 0.13, d: 34, ancho: 1.7, t: [13, 3.4, 6] },
};
export const luz = {
  sol: [0xffe8c4, 3.4], relleno: [0xc9d8ec, 0xcfa87c, 0.8], rebote: [0xffdfb0, 1.0], entorno: 0.46,
  cielo: { tonos: [[0.78, 0.84, 0.88], [0.26, 0.55, 0.88], [0.05, 0.22, 0.6], [1.06, 1.02, 0.95], [0.68, 0.76, 0.88]] },
};

// ---------- gente: puestos [x, z] y rutas ----------
export const grua = { x: 6.6, z: -1.4, pluma: 5.1, alto: 6.2, tierra: 1.95, ciclo: 28, torno: [9.5, -1.4] }; // tierra: giro de la pluma al dejar la carga
export const suelta = [grua.x + grua.pluma * sin(grua.tierra), grua.z + grua.pluma * cos(grua.tierra)]; // dónde posa la red
export const caldera = [-20.4, -10.2], altar = [-9.4, -2.2], sierra = { x: -36.2, z: -11.6 }, balanza = [11, -9.2];
export const estorbos = [[...caldera, 0.8], [...altar, 0.7], [sierra.x, sierra.z, 1.4], [...suelta, 0.85], [grua.x, grua.z, 0.9], [...grua.torno, 0.6], [-15.1, -8.9, 0.6], [-13.5, -8.9, 0.6], [-18.6, -11.3, 0.7], [-21.7, -11.95, 0.5], [-41.9, -8.95, 1.0], [-33.4, -4.9, 0.9]];
// Lazos cerrados: van cargados por un lado y vuelven de vacío por el otro. carga: tramo del recorrido (0-1) con peso al hombro.
export const lazos = {
  anforas: { p: [[1.98, 3.0], [1.98, -3.2], [-1.6, -5], [-1.6, -10.6], [-0.5, -10.6], [-0.5, -4.7], [2.85, -2.8], [2.85, 3.0]], n: 4, v: 0.72 },
  esparto: { p: [[23.6, -7.3], [23.6, -4.7], [38.7, -4.7], [38.7, 12.2], [37.1, 12.2], [37.1, -3.5], [22.4, -3.5], [22.4, -7.3]], n: 7, v: 0.8 },
};
export const rutas = {
  recua: [[33, -25.2], [33, -15], [32.4, -8], [31.9, -6.4]],
  calle: [[-13, -16.4], [2, -17], [16, -17.2], [31, -17.2]],
  playa: [[-12.8, -13.2], [-19, -16.4], [-34, -16.6], [-40.4, -15.6]],
  cantil: [[-11, -4.8], [-3, -4.88], [16.5, -4.88], [20.6, -4.88]],
  orilla: [[-19.6, -3.4], [-17.9, -9.4], [-17.2, -13.4]],
  perro: [[-31.8, -1.2], [-34.2, -3.4], [-34.4, -7.6], [-32.8, -7.2], [-31.8, -1.2]],
  ronda: [[43.6, -2], [43.6, -6.4]],
};
export const desvios = { recua: [0, 0.95, -0.85] };
// Quien está de pie: [figura, x, z, mira hacia x, z]
export const mirones = [
  ['mercader', 4.6, -3.7, 1.7, 0], ['p_senora', -4.9, -3.2, 0, 1], ['p_viejo', -4.1, -2.1, 2, 2], ['p_obrero', -7.6, -3.4, altar[0], altar[1]], ['p_senora', -11, -3.5, altar[0], altar[1]],
  ['n_marinero', 13.6, -1.9, suelta[0], suelta[1]], ['p_palio', 17.6, -2.4, 9, 3], ['p_obrero', 28.9, -1.8, 33.9, 9], ['p_cantaro', 30.2, -2.2, 28.9, -1.8], ['n_marinero', 36.9, 19.4, 28, 25], ['p_palio', 38.2, 18.8, 30, 24],
  ['u_lancero', 8.6, -5.6, 9, 0], ['u_lancero', 13.4, -5.6, 13, 0], ['p_viejo', -31.6, -12.6, -27, -8], ['p_obrero', -21.8, -14.2, -26, -9], ['p_senora', -15.6, -7.2, -14.3, -9.2], ['p_cantaro', -13.0, -7.0, -14.3, -9.2],
  ['p_obrero', 35.6, -8.2, 33, -8], ['p_palio', 29.8, -13.8, 31, -10],
];
// Oficios con gesto propio: [x, z, giro]. Los que se sientan van aparte, con su banqueta.
export const puestos = {
  patron: [5.5, -4.1, -1.15], ofrenda: [altar[0], altar[1] - 1.25, 0], azuela: [-33.12, -4.0, PI + 0.3], brea: [-24.35, -7.7, -PI / 2], plomo: [-21.7, -11.3, PI], cocina: [caldera[0], caldera[1] - 1.0, 0], sierra: [sierra.x, sierra.z - 0.6, PI],
  pescadero: [-14.3, -10.2, 0], escribaA: [2.9, -10.35, 0], escribaB: [14.6, -10.55, 0], lingote: [10.1, -7.9, 2.55], pesador: [11.2, -10.6, 0], cordelero: [27.85, -8.25, -PI / 2], tornoA: [grua.torno[0] - 1.02, grua.torno[1], PI / 2], tornoB: [grua.torno[0] + 1.02, grua.torno[1], -PI / 2],
};
export const asientos = [['n_redero', -41.9, -7.55, PI], ['n_redero', -43.3, -8.7, 1.45], ['n_redero', -40.4, -9.5, -1.3], ['n_costura', 22.2, -9.55, PI], ['n_costura', 23.9, -9.55, PI]];
// A bordo: [barco, figura, a lo largo (proa +), de costado]
export const tripulacion = [
  ['mercante', 'n_marinero', -1.4, 1.95], ['mercante', 'n_marinero', 1.3, -1.95], ['mercante', 'n_marinero', -5.0, -1.1], ['mercante', 'n_marinero', 6.3, 0.9], ['cabotaje', 'n_marinero', 4.1, -0.5], ['cabotaje', 'n_marinero', -0.6, -1.3],
  ['guerra', 'u_lancero', 9.6, 1.6], ['guerra', 'u_lancero', 9.6, -1.6], ['guerra', 'u_lancero', -8.8, 1.7], ['guerra', 'u_lancero', -8.8, -1.7], ['guerra', 'n_marinero', 3.9, 1.3], ['guerra', 'n_marinero', -3.0, -1.5], ['guerra', 'u_ibero', 0.4, 1.6],
];
export const enMundo = (b, u, v) => [b.x + u * sin(b.yaw) + v * cos(b.yaw), b.z + u * cos(b.yaw) - v * sin(b.yaw)];
export const distancia = (x, z, r) => { let d = 99; for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, e] = r[i], L = (c - a) ** 2 + (e - b) ** 2, t = min(1, max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / (L || 1))); d = min(d, hypot(x - a - t * (c - a), z - b - t * (e - b))); } return d; };
export const libre = (x, z) => dentro(x, z) && !estorbos.some(([a, b, r]) => hypot(x - a, z - b) < r) && macizo(x, z) < piso(x, z) + 0.1;
export const rumbo = (n = 40) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * PI) / n; return [bote.x + bote.rx * sin(a), AGUA, bote.z + bote.rz * cos(a)]; });

export const ficha = {
  titulo: 'Puerto púnico', lugar: 'Qart Hadasht, a orillas de la bahía · hacia el año 215 a. C.',
  documentado: [
    'La bahía se abre hacia el suroeste, con una isla en la boca que frena el oleaje. El mar rodeaba la ciudad por el sur y el este, y una laguna por el oeste. Así la describe Tito Livio.',
    'El Museo Arqueológico la llama puerto natural excepcional: salían plata, plomo, salazones, esparto y cereal, y allí se resguardaba la flota de Cartago.',
    'La ciudad tenía arsenales y talleres. Livio cuenta que los romanos hallaron en ella unos dos mil artesanos.',
    'En el 209 a. C. los romanos apresaron en el puerto 63 barcos de carga. Llevaban trigo, armas, bronce, hierro, velas y esparto. Sobre las naves de guerra, las fuentes dan cifras distintas.',
    'Los cascos se hacían empezando por el forro: tablas unidas canto con canto con espigas de madera, y después las cuadernas. Se ve en la nave púnica de Marsala, en Sicilia.',
    'La nave de Marsala medía unos 35 × 4,8 m, llevaba láminas de plomo bajo la línea de agua y letras púnicas pintadas como guía de montaje.',
    'El barco abierto junto al embarcadero tiene las medidas del Mazarrón 2: 8,20 × 2,20 m. Aquel era del siglo VII a. C. y llevaba 2,8 toneladas de litargirio, un óxido de plomo, en tortas.',
  ],
  interpretado: [
    'La maqueta no sigue ninguna planta excavada. No conocemos los muelles púnicos de Cartagena; la orilla, el cantil de sillares y el embarcadero son una propuesta.',
    'El mercante, el barco de cabotaje y las velas recogidas siguen lo que se sabe de la navegación antigua, no un pecio concreto.',
    'La nave de guerra parte del tamaño de la de Marsala. Los 17 remos por banda, la cubierta, los escudos y el espolón son una hipótesis.',
    'Los ojos y la cabeza de caballo de las proas aparecen en imágenes de barcos fenicios y púnicos. No consta que los hubiera aquí.',
    'Las ánforas alargadas, de asas pequeñas, siguen el tipo púnico en general. No copian una pieza.',
    'La mezcla de sillar, pilares con mampostería, adobe y cal se toma de la muralla púnica y de otras construcciones de la época.',
  ],
  imaginado: [
    'La planta de los tres almacenes, lo que guarda cada uno, la grúa, el torno y el puesto de pescado.',
    'El lugar del varadero, el casco a medio hacer y el reparto de los oficios.',
    'El altar, los colores, las casas, la vegetación y el relieve.',
    'Todos los personajes, su ropa y el ensayo de los remeros con la nave fondeada.',
    'Los sonidos: síntesis nueva, sin grabaciones.',
  ],
  fuentes: [
    ['Tito Livio, libro XXVI, capítulos 42 a 51 (en inglés)', 'https://en.wikisource.org/wiki/From_the_Founding_of_the_City/Book_26'],
    ['Cuaderno del Museo Arqueológico Municipal de Cartagena', 'https://museoarqueologico.cartagena.es/gestion/documentos/26579.pdf'],
    ['Nave púnica de Marsala (en inglés)', 'https://en.wikipedia.org/wiki/Marsala_Ship'],
    ['Barco fenicio Mazarrón 2, Patrimonio Cultural de la Región de Murcia', 'https://patrimoniocultural.carm.es/documents/1806272/1815092/10+barco+fenicio.pdf/8fa2ca75-30fe-4fb4-8165-f2a2c53ab92f'],
    ['La navegación fenicia, Museo Metropolitano de Nueva York (en inglés)', 'https://www.metmuseum.org/exhibitions/listings/2014/assyria-to-iberia/blog/posts/phoenician-sailing'],
  ],
};
