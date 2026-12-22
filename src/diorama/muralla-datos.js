// Muralla púnica de Qart Hadasht, tramo entre las colinas de San José y Despeñaperros, hacia el año 210 a. C. Metros.
// +Z es el este (fuera, el istmo); −Z, la ciudad; +X, el norte (sube hacia San José); −X, el sur.
// [M] C. Marín Baño, excavación de 1997-98. [A] cuaderno del Museo Arqueológico Municipal. [P] Puerto de Culturas. [T] Tito Livio, XXVI. [H] hipótesis de la maqueta.
const { abs, max, min, hypot, ceil, sin, cos, PI } = Math;
export const medidas = {
  hilada: 0.6, bloque: 1.25, // [M] sillares de 1,20–1,30 × 0,60 × 0,70–0,80 m
  cara: 0.75, luz: 5.8, // [M] grueso de cada cara y casi 6 m entre las dos; [A] da 5 m
  fuera: 3.65, dentro: -3.65, zi: 2.9, // planos de las dos caras
  piso1: 3.6, ronda: 7.2, pretil: 8.4, almena: 9.6, // [P] dos alturas de casamatas y paseo de ronda, unos 10 m; [H] cota de cada una
  techo: 3.0, puerta: { w: 1.4, h: 2.4 }, tabique: 0.6, medianera: 0.7, paso: 1.25, // [A] planta: puerta al cubículo central y pasos junto a la cara de la ciudad; [H] medidas menudas
  almenas: { w: 1.25, hueco: 0.85 },
};
const M = medidas;
// Terrazas: cada tramo baja 1,2 m (dos hiladas) hacia el sur. [M] la muralla se escalona con la ladera; [H] el salto y el largo de cada tramo.
export const tramos = {
  a: { x0: -29, x1: -13, y: 0, puerta: -21 },
  b: { x0: -13, x1: 3, y: 1.2, puerta: -5 },
  g: { x0: 3, x1: 17, y: 2.4 },
  c: { x0: 17, x1: 33, y: 3.6, puerta: 25 },
};
export const celdas = (t) => [0, 1, 2].map((i) => { const p = (t.x1 - t.x0) / 3; return { x0: t.x0 + i * p + (i ? M.tabique / 2 : M.medianera / 2), x1: t.x0 + (i + 1) * p - (i < 2 ? M.tabique / 2 : M.medianera / 2), xc: t.x0 + (i + 0.5) * p }; });
// Puerta del istmo: consta que la hubo; todo lo demás es [H].
export const torre = { x0: 3.6, x1: 13.4, z0: -4.6, z1: 6.2, y: 2.4, alto: 13.2, almena: 15.6, paso: { x: 8.5, w: 3.8, imposta: 3.3, alto: 6 } };
export const escalera = { x0: 14, x1: 22.4, z0: -5.05, z1: -3.65, y0: 2.4, y1: 10.8, pasos: 28, meseta: 23.5 };
export const obra = { x0: -36.2, hiladas: [15, 13, 11, 8, 6, 3] }; // tajo en construcción: hiladas de cada escalón de la cara exterior
export const contorno = [[-40, 24], [36, 24], [36, -22], [-40, -22]];
export const dentro = (x, z) => x > -40 && x < 36 && z > -22 && z < 24;
const paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const terraza = (x) => 1.2 * (paso(-15, -11, x) + paso(1, 4.6, x) + paso(13.2, 18.6, x)) + 0.9 * paso(33, 36, x);
export const suelo = (x, z) => terraza(x) - 0.03 * max(0, z - M.fuera) + 0.012 * max(0, -8 - z);
export const tramoDe = (x) => Object.keys(tramos).find((k) => x >= tramos[k].x0 && x < tramos[k].x1);
// Suelo pisable en cada planta: 0 la calle o la casamata baja, 1 la alta, 2 la ronda.
export function piso(x, z, planta = 0) {
  const k = tramoDe(x), t = tramos[k];
  if (t && z > M.dentro && z < M.fuera) { if (k === 'g') { if (planta === 2) return t.y + M.ronda; return t.y; } return t.y + [0, M.piso1, M.ronda][planta]; }
  return suelo(x, z);
}
// Altura de lo construido bajo la cámara. abierta: tramo → 0 cerrado, 1 sin ronda, 2 sin piso alto
export function macizo(x, z, abierta = {}) {
  if (!dentro(x, z)) return -4;
  const T = torre, k = tramoDe(x), t = tramos[k];
  if (x > T.x0 - 0.3 && x < T.x1 + 0.3 && z > T.z0 - 0.3 && z < T.z1 + 0.3) return T.y + T.alto;
  if (t && z > M.dentro - 0.3 && z < M.fuera + 0.3) { if (z > M.zi) return t.y + M.almena; const n = abierta[k] || 0; return t.y + (n === 2 ? M.techo : n === 1 ? M.ronda - 0.6 : M.ronda + (z < -M.zi ? 0.8 : 0)); }
  if (x > obra.x0 && x < tramos.a.x0 && z > M.zi && z < M.fuera + 0.3) return obra.hiladas[min(5, Math.floor((tramos.a.x0 - x) / 1.25))] * M.hilada;
  if (x > escalera.x0 && x < escalera.meseta && z > escalera.z0 && z < 0) return escalera.y0 + (escalera.y1 - escalera.y0) * min(1, (x - escalera.x0) / (escalera.x1 - escalera.x0));
  for (const c of casas) if (abs(x - c.x) < c.w / 2 + 0.2 && abs(z - c.z) < c.d / 2 + 0.2) return suelo(c.x, c.z) + c.h + 0.7;
  return suelo(x, z);
}
export const casas = [{ x: -18.6, z: -17.6, w: 8, d: 6.4, h: 3.4, alta: 1 }, { x: -8.8, z: -17.9, w: 7.6, d: 6, h: 3.2 }, { x: 0.6, z: -17.4, w: 7.4, d: 6.6, h: 3.5, alta: 1 }, { x: 16.8, z: -17.5, w: 8, d: 6.4, h: 3.3 }, { x: 27, z: -17.6, w: 9, d: 6.4, h: 3.5, alta: 1 }];
const sala = (t, y0, y1) => ({ min: [t.x0 + 0.4, t.y + y0, -M.zi], max: [t.x1 - 0.4, t.y + y1, M.zi], d: 0 }); // d = 0: la cámara mira desde fuera, sin ronda ni piso que tapen
export const salas = { a: sala(tramos.a, 0.6, 2.2), b: sala(tramos.b, 0.6, 2.2), c: sala(tramos.c, M.piso1 + 0.8, M.piso1 + 2.2) };
export const descubre = { a: 2, b: 2, c: 1 }; // cuánto se levanta al abrir cada tramo
export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.6, b: 0.38, d: 90, t: [-2.6, 2.4, 1.6], vertical: { a: -0.95, b: 0.62, d: 150, t: [-1, 3, 0] } },
  ciudad: { texto: 'Desde la ciudad', a: 2.72, b: 0.36, d: 44, max: 62, t: [-5, 5.6, -5] },
  corte: { texto: 'La muralla por dentro', a: -1.95, b: 0.16, d: 17, ancho: 1.5, t: [-28.4, 4.7, -0.3] },
  cuartel: { texto: 'Cuartel', a: 2.95, b: 0.82, d: 14.5, ancho: 1.8, t: [-5, 2.2, 0] },
  armeria: { texto: 'Almacén y armas', a: 3.3, b: 0.8, d: 14, ancho: 1.8, t: [-20.6, 1.0, 0] },
  dormitorio: { texto: 'Piso alto', a: 3.3, b: 0.78, d: 14.5, ancho: 1.8, t: [25, 8.6, 0] },
  ronda: { texto: 'Paseo de ronda', a: -1.32, b: 0.24, d: 9.6, ancho: 1.3, t: [-6.4, 9.6, 0.9] },
  puerta: { texto: 'La puerta', a: -0.42, b: 0.12, d: 24, ancho: 1.5, t: [8.5, 7.4, 6] },
  elefante: { texto: 'El elefante', a: 0.55, b: 0.2, d: 19, ancho: 1.6, t: [23, 4.6, 13] },
  grua: { texto: 'La grúa', a: -1.5, b: 0.12, d: 20, ancho: 1.4, t: [-33, 4.7, 6.2] },
  honderos: { texto: 'Honderos', a: 0.55, b: 0.2, d: 13.5, ancho: 1.6, t: [-12, 1.6, 13.4] },
  adobes: { texto: 'Los adobes', a: 2.7, b: 0.34, d: 12, ancho: 1.5, t: [-32, 0.6, -10.4] },
  rancho: { texto: 'El rancho', a: 2.62, b: 0.62, d: 7.6, ancho: 1.4, t: [-11.6, 1.4, -9.2] },
};
export const luz = {
  sol: [0xffeed2, 3.35], relleno: [0xcfd8e8, 0xd2a878, 0.8], rebote: [0xffe2b8, 1.05], entorno: 0.45,
  cielo: { tonos: [[0.72, 0.8, 0.86], [0.24, 0.52, 0.86], [0.05, 0.22, 0.6], [1.05, 1.03, 0.98], [0.66, 0.74, 0.86]] },
};

// ---------- gente: puestos [x, z] y rutas ----------
export const hoguera = [-11.6, -9.2], grua = { x: -33.4, z: 7.6, carga: 4.65, punta: 10.6, torno: [-33.4, 13.2], ciclo: 26, sube: 5.4 }, blancos = [[-24.4, 12.4], [-24.4, 15.4]], honderos = [[-8.6, 12.4], [-8.2, 15.4]];
export const elefante = { x: 23.4, z: 13.4, rx: 6.4, rz: 4.6 };
export const fila = Array.from({ length: 10 }, (_, i) => [25.2 + (i % 5) * 1.35, -9.2 - Math.floor(i / 5) * 1.5]);
export const estorbos = [
  [...hoguera, 2.3], [grua.x, grua.z, 2.6], [...grua.torno, 2.9], [-34, -9, 1.9], ...blancos.map((p) => [...p, 0.8]), ...honderos.map((p) => [...p, 1.1]), ...fila.map((p) => [...p, 0.45]), [28, -6.9, 0.6],
];
export const rutas = {
  recua: [[8.5, 23], [8.5, 8], [8.5, -7], [6, -9.6], [0, -10.6], [-7, -11.6], [-13, -12.4], [-20, -10.6], [-24, -8.6]],
  carga: [[-30.4, -7.4], [-26, -6], [-21, -5.4]],
  camino: [[9.8, 22.6], [9.4, 9], [9.2, -8], [12.5, -11.4], [22, -12.6], [33, -12.8]],
  aguadora: [[-1, -12.6], [-5, -7], [-5, -4.9]],
  calle: [[-24, -12.9], [-3, -12.9], [5, -12.4], [14, -12.6]],
  fuera: [[-22, 7.2], [-4, 7.4], [6.8, 9.6], [6.9, 22]],
  perro: [[11.8, -7], [15, -6], [19.4, -6.2], [19.4, -7.4], [12.6, -7.6], [11.8, -7]],
  guardia: [[-1, 9.2], [2, 9.4], [7.4, 8.2], [7.4, -6.6]],
};
// Separación lateral de quienes comparten ruta: la usan muralla.js y las pruebas.
export const desvios = { camino: [0, 0.3], recua: [0, 0.95, -0.8] };
// Quien está de pie: [figura, x, z, mira hacia x, z]. Los corros llevan centro y figuras alrededor.
export const mirones = [
  ['u_ibero', -6.6, 10.6, ...honderos[0]], ['u_lancero', -5.7, 13.9, ...honderos[1]], ['p_obrero', -6.2, 17.2, ...honderos[1]], ['u_ibero', 15.6, 9.0, elefante.x, elefante.z], ['p_palio', 15.4, 11.6, elefante.x, elefante.z], ['p_senora', 14.7, 12.6, elefante.x, elefante.z], ['p_obrero', 15.2, 15.2, elefante.x, elefante.z], ['p_viejo', 25.6, 20.2, elefante.x, elefante.z], ['u_peon', -29.6, 6.8, grua.x, 4], ['u_peon', -36.4, 6.4, grua.x, 4],
];
export const guardias = [[5.4, 7.0, 0], [11.4, 7.1, 0], [5.6, -5.5, PI], [11.4, -5.5, PI]]; // x, z, giro
export const corros = [[-2.4, -8.0, ['u_ibero', 'u_lancero', 'p_obrero']], [15.6, -9.4, ['p_palio', 'mercader', 'u_ibero']], [20.8, -10.2, ['p_senora', 'p_cantaro']], [-17.6, -8.9, ['u_peon', 'p_obrero']], [2.6, 6.0, ['u_ibero', 'u_ibero', 'u_lancero']]];
export const vendedor = [5.4, -13.9];
export const distancia = (x, z, r) => { let d = 99; for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, e] = r[i], L = (c - a) ** 2 + (e - b) ** 2, t = min(1, max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / (L || 1))); d = min(d, hypot(x - a - t * (c - a), z - b - t * (e - b))); } return d; };
export const rondas = [['a', -28, -13.6], ['b', -12.4, 2.4], ['c', 24.5, 32.4], ['g', 13.9, 16.6]]; // tramo, desde, hasta: los centinelas no cruzan escalones
export const libre = (x, z) => dentro(x, z) && !estorbos.some(([a, b, r]) => hypot(x - a, z - b) < r) && macizo(x, z) < suelo(x, z) + 0.1;
export const ida = (r, s = 0.1) => { const out = []; for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / s); for (let k = 0; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); } return out; };
export const vuelta = (n = 28) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * PI) / n, x = elefante.x + elefante.rx * sin(a), z = elefante.z + elefante.rz * cos(a); return [x, suelo(x, z), z]; });

export const ficha = {
  titulo: 'Muralla púnica', lugar: 'Qart Hadasht, entre San José y Despeñaperros · hacia el año 210 a. C.',
  documentado: [
    'Dos muros paralelos de sillares de arenisca, orientados de norte a sur, con casi 6 m entre ellos según la excavación. El museo da 5 m.',
    'Sillares de 1,20 a 1,30 m de largo y 0,60 m de alto, conservados hasta cinco hiladas: unos 3,20 m.',
    'Entre los muros, casamatas separadas por paredes de pilares de piedra rellenos de mampostería. Cada una se dividía en tres y se entraba desde la ciudad por la del centro.',
    'Se excavaron tres casamatas, con umbrales a distancias iguales. Uno conserva el agujero donde giraba la puerta.',
    'La cara de la ciudad era de adobe en su parte alta. Quedan restos de enlucido blanco.',
    'Aparecieron vigas de madera caídas, suelos de tierra batida, un hogar, conchas, monedas y cerámica ibérica y púnica.',
    'La muralla se adaptaba a la cuesta y bajaba escalonada por la ladera.',
    'Tito Livio cuenta que los romanos tomaron en la ciudad centenares de catapultas y balistas en el 209 a. C., y que las escalas se quedaban cortas ante la altura del muro.',
  ],
  interpretado: [
    'La altura: unos 10 m, con dos pisos de casamatas y un paseo de ronda, como propone Puerto de Culturas. No se conserva entera.',
    'La forma de las almenas, el pretil, las ventanas y las escaleras de mano. El enlucido se ha dejado gastado para que se vean los sillares.',
    'La puerta: los textos dicen que la hubo hacia el istmo. No se conoce su sitio exacto, su ancho ni si tenía torre; esta es inventada.',
    'El largo de cada tramo y los saltos de 1,2 m se han fijado para la maqueta.',
    'El uso de cada cuarto. Se cree que alojaban tropa y guardaban víveres y armas; no se sabe qué había en cada uno.',
    'Lanceros, iberos y honderos: tipos de tropa de los ejércitos de Cartago. No consta qué unidades vivían aquí ni cómo vestían.',
  ],
  imaginado: [
    'El extremo sur en obras, con la grúa, los canteros y los adoberos: sirve para enseñar la muralla por dentro.',
    'El elefante con su cornaca. Cartago los usó en la guerra; no hay prueba de uno en este lugar.',
    'La escalera de piedra, los colores y las enseñas de la torre, los muebles, los víveres, las armas y su reparto.',
    'Las casas, la calle, la vegetación, el terreno y todos los personajes. La laguna quedaba al norte de la ciudad y no se ve desde este tramo.',
    'Los sonidos: síntesis nueva, sin grabaciones.',
  ],
  fuentes: [
    ['C. Marín Baño, Un modelo estratigráfico de la Cartagena púnica: la muralla de Quart-Hadast (Anales de Prehistoria y Arqueología 13-14, 1997-98)', 'https://dialnet.unirioja.es/descarga/articulo/112653.pdf'],
    ['Cuaderno del Museo Arqueológico Municipal de Cartagena', 'https://museoarqueologico.cartagena.es/gestion/documentos/26579.pdf'],
    ['Muralla Púnica, Puerto de Culturas', 'https://puertodeculturas.cartagena.es/ficha_muralla_punica.asp'],
    ['Tito Livio, libro XXVI (en inglés)', 'https://en.wikisource.org/wiki/From_the_Founding_of_the_City/Book_26'],
  ],
};
