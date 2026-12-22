// Termas del Puerto (barrio del foro, Molinete), Carthago Nova, hacia el año 90. Metros; +Z hacia el puerto (sur), +X hacia el este.
// x = 0 es el eje de la entrada, de las dos columnas de travertino rojo y de la estatua.
// [B] planta regularizada de S. Pérez Cuadrado, cuaderno didáctico «Barrio del Foro Romano». [V] medidas de Madrid, Noguera y Velasco 2011, a través de un resumen.
// [S] Pavía Page, Spal 27.1, 2018. [H] hipótesis del diorama.
const { abs, max, min, hypot, ceil } = Math;
// Escala de la planta: los 33,18 m del peristilo [V] son la distancia entre las dos calles (1114 píxeles del dibujo).
export const K = 33.18 / 1114;
const X = (u) => +((u - 1575) * K).toFixed(2), Z = (v) => +((v - 675) * K).toFixed(2), sala = (u0, u1, v0, v1) => ({ x0: X(u0), x1: X(u1), z0: Z(v0), z1: Z(v1) });
export const medidas = {
  bloque: { x0: X(597), x1: X(1889), z0: Z(118), z1: Z(1232), sur: Z(1093), oeste: X(613) }, // [B] 38,5 × 33,2 m
  corte: 2.6, // [H] altura a la que se separan los muros al levantar los tejados
  frigidarium: { ...sala(613, 1033, 147, 485), arranque: 3.7, clave: 7.1, y: 0 }, // [B] planta; [H] alzados
  tepidarium: { ...sala(625, 1020, 520, 769), arranque: 3.5, clave: 6.2, y: 0 },
  caldarium: { ...sala(621, 1010, 811, 1093), arranque: 3.6, clave: 6.7, y: 0 },
  tepidarium2: { ...sala(1050, 1300, 411, 589), arranque: 3.2, clave: 4.9, y: 0 },
  sudatio: { ...sala(1050, 1291, 619, 889), arranque: 3.1, clave: 4.9, y: 0 },
  pasillo: sala(1050, 1323, 147, 240),
  piscina: { ...sala(1050, 1213, 240, 392), vaso: sala(1078, 1184, 263, 383), agua: -0.12, fondo: -1.0 }, // [B] tres escalones
  pila: { ...sala(613, 720, 377, 482), h: 0.85 }, pileta: { ...sala(648, 730, 485, 538), h: 0.95 }, // [B]
  alveus: { ...sala(621, 787, 811, 1093), h: 0.62 }, // [B]
  cancel: { x0: X(840), x1: X(1033), z: Z(397), h: 1.15 },
  horno: { x0: X(610), x1: X(1291), z0: Z(1117), z1: Z(1202), xe: X(1050), ze: Z(918), y: -1.15, boca: -21.35 }, // [B] corredor y almacén; [H] boca y caldera
  hipocausto: { y: -1.05, x1: -23.4, z0: -2.5, pila: 0.2, paso: 0.58 }, // [H] rincón sin suelo para ver la cámara de calor
  puertas: { // [B] eje, ancho; nunca enfrentadas
    entrada: [Z(147), Z(227)], oeste: [Z(293), Z(347)], ft: [X(896), X(949)], tc: [X(810), X(891)], f2: [Z(425), Z(470)], t2: [Z(533), Z(575)], ts: [X(1062), X(1121)], calle: [X(769), X(822)], tiendas: [[X(1394), X(1444)], [X(1727), X(1778)]], zaguan: [X(1535), X(1622)], patio: [Z(935), Z(1012)] },
  peristilo: { x0: X(1323), x1: X(1868), z0: Z(147), z1: Z(1076), patio: sala(1411, 1745, 344, 950), sur: -0.56 }, // [V] 33,18 × 17,51 m con muros
  columnas: { // [B] posición; [V] alturas 3,74 y 4,30 m
    lado: [440, 544, 648, 752, 855].map(Z), xo: X(1401), xe: X(1754), zs: Z(959), sur: [1403, 1521, 1637, 1754].map(X), zn: Z(333), norte: [1400, 1516, 1632, 1749].map(X), zi: Z(246), dentro: [1326, 1460, 1573, 1690, 1806].map(X), d: 0.52, h: 3.74, hs: 4.3, hn: 4.55 }, // [H] diámetro y alto del norte
  piso2: { y: 5.35, alero: 8.25, cumbre: 10.05 }, // [V] pórtico norte de dos pisos; [H] alturas
};
const M = medidas, B = M.bloque, P = M.peristilo, F = M.frigidarium, H = M.horno, Cc = M.columnas, step = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const contorno = [[-34.4, 21.6], [12.9, 21.6], [12.9, -25.6], [-34.4, -25.6]];
export const dentro = (x, z) => x > -34.4 && x < 12.9 && z > -25.6 && z < 21.6;
// Terreno: la calle de arriba queda más alta que las termas y la de abajo, algo más baja.
export const suelo = (x, z) => (z < B.z0 ? 1.1 + 1.5 * step(-19.6, -22.4, z) : -0.7 * step(3, 15.5, z));
export const caldas = ['frigidarium', 'tepidarium', 'caldarium', 'tepidarium2', 'sudatio'];
const en = (r, x, z, a = 0) => x > r.x0 + a && x < r.x1 - a && z > r.z0 + a && z < r.z1 - a;
export const patioY = (z) => -0.5 * min(1, max(0, (z - P.patio.z0) / (P.patio.z1 - P.patio.z0)));
export function piso(x, z) {
  if (en(M.piscina.vaso, x, z)) return M.piscina.fondo;
  if (z < B.z1 && z > H.z0 - 0.3 && x > B.x0 && x < H.x1) return H.y; if (x > H.xe && x < H.x1 && z > H.ze && z < B.z1) return H.y;
  if (x > P.x0 && x < B.x1 && z > B.z0 && z < B.z1) { if (en(P.patio, x, z)) return patioY(z); return P.sur * step(6.4, 7.9, z); }
  if (x > B.x0 && x < P.x0 && z > B.z0 && z < B.z1) return 0;
  return suelo(x, z);
}
// Altura de lo construido, para que la cámara no entre en los muros.
export function macizo(x, z, abierto = false) {
  if (!dentro(x, z)) return -4;
  if (x > B.x0 - 0.3 && x < P.x0 + 0.1 && z > B.z0 - 0.3 && z < B.z1 + 0.3) {
    if (!abierto) return z > H.z0 - 0.3 || (x > H.xe && z > H.ze) ? 5 : x < X(1050) ? 8.8 : 6.9;
    return caldas.some((k) => en(M[k], x, z, 0.1)) || en({ x0: H.x0, x1: H.x1, z0: H.z0, z1: H.z1 }, x, z, 0.1) || en({ x0: H.xe, x1: H.x1, z0: H.ze, z1: H.z1 }, x, z, 0.1) || en(M.pasillo, x, z, 0.1) ? piso(x, z) : M.corte;
  }
  if (x > P.x0 && x < B.x1 + 0.3 && z > B.z0 - 0.3 && z < B.z1 + 0.3) {
    if (z < Cc.zn + 0.5) return abierto ? 0 : 10.2; if (z > Cc.zs - 0.6 || x < Cc.xo + 0.5 || x > Cc.xe - 0.5) return 5.5; return patioY(z);
  }
  if (z < -20.2) return suelo(x, z) + 6.2;
  return suelo(x, z);
}
const caja = (r, y1, d) => ({ min: [r.x0 + 0.4, 0.2, r.z0 + 0.4], max: [r.x1 - 0.4, min(y1, r.arranque + 0.15), r.z1 - 0.4], d });
export const salas = {
  frigidarium: caja(F, 5.6, 12.6), tepidarium: caja(M.tepidarium, 5, 9.4), caldarium: caja(M.caldarium, 5.4, 11.4), tepidarium2: caja(M.tepidarium2, 3.9, 7.4), sudatio: caja(M.sudatio, 3.9, 9.2),
  horno: { min: [H.x0 + 0.3, H.y + 0.4, H.z0 + 0.3], max: [H.x1 - 0.3, 2.6, H.z1 - 0.3], d: 5.4 },
  porticoN: { min: [P.x0 + 0.3, 0.4, P.z0 + 0.3], max: [P.x1 - 0.3, 4.4, Cc.zn + 3.2], d: 15 }, // se mira la estatua sin quitar el piso alto
  resto: { min: [B.x0 + 0.6, 0.2, B.z0 + 0.6], max: [P.x0 - 0.5, 4, H.z1], d: 0 }, // piscina, pasillo y muros: siempre a cielo abierto
};
const V = Math.PI;
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.42, b: 0.6, d: 74, t: [-10.6, -1.6, -1.4], vertical: { a: 0.3, b: 0.8, d: 112, t: [-10.8, -1.6, -1.6] } },
  patio: { texto: 'Peristilo', a: 0.14, b: 0.44, d: 18.5, max: 25, t: [0, 1.4, -5.6] },
  pelota: { texto: 'Juego de pelota', a: 2.95, b: 0.2, d: 6.4, ancho: 1.4, t: [-0.7, 0.95, 1.5] },
  diosa: { texto: 'La diosa', a: 0.36, b: 0.03, d: 4.9, ancho: 1.2, t: [0, 2.05, -11.4] },
  frigidarium: { texto: 'Sala fría', a: -0.98, b: 0.12, d: 10.4, ancho: 1.15, t: [-16.6, 1.7, -10.9] },
  hipocausto: { texto: 'Hipocausto', a: 2.42, b: 0.62, d: 9.8, ancho: 1.4, t: [-25.2, -0.1, 0.4] },
  caldarium: { texto: 'Sala caliente', a: 1.02, b: 0.14, d: 9.4, ancho: 1.15, t: [-25.6, 1.7, 7.6] },
  sudatio: { texto: 'Sauna', a: 0.42, b: 0.1, d: 7.4, ancho: 1.15, t: [-12.4, 1.35, 0.2] },
  masaje: { texto: 'Masaje', a: -0.42, b: 0.34, d: 4.6, ancho: 1.25, t: [-12.3, 0.95, -5.5] },
  horno: { texto: 'Los hornos', a: 0.5, b: 0.62, d: 7.6, ancho: 1.4, t: [-20.9, -0.35, 14.2] },
  calle: { texto: 'Entrada', a: 0.42, b: 0.16, d: 13.5, ancho: 1.6, t: [-1.2, 1.5, 16.2] },
};
export const ficha = {
  titulo: 'Termas del Puerto', lugar: 'Carthago Nova, ladera del Molinete · hacia el año 90',
  documentado: [
    'La planta: peristilo al este; sala fría, sala templada y sala caliente en línea de norte a sur; segunda sala templada y sauna al lado; hornos junto a la calle.',
    'Las puertas entre salas no están enfrentadas, para que no se escape el calor.',
    'Peristilo con patio de ladrillo en espina de pez y columnas de ladrillo estucado con capiteles jónicos de arenisca pintados de blanco, rojo y negro. Se han publicado alturas de 3,74 m en los lados y de 4,30 m en el sur.',
    'Pórtico norte de dos pisos y doble fila de columnas. Las dos centrales tenían fuste de travertino rojo y basa y capitel de mármol blanco.',
    'Sala fría con suelo de placas de mármol y piscina de tres escalones entre dos columnitas. La publicación no asegura que ese suelo sea de la primera fase.',
    'Suelo levantado sobre pilares de ladrillo, pasos de calor abovedados y paredes huecas para el aire caliente.',
    'Fragmentos de una estatua femenina de mármol con el cuerno de la abundancia y de discos de mármol labrado; restos de rejas de bronce y de yeso traslúcido de ventana.',
  ],
  interpretado: [
    'La maqueta muestra la primera fase. Más tarde se cerró el pórtico norte, se abrió una taberna, se pintó allí un cazador y la sauna recibió un segundo horno; nada de eso aparece.',
    'Las medidas se han tomado sobre la planta regularizada del cuaderno didáctico, ajustada a los 33,18 m publicados para el peristilo. El bloque sale de 38,5 × 33,2 m.',
    'La planta da cinco columnas en la fila interior del pórtico norte; otro estudio cuenta cuatro. Aquí hay cinco.',
    'La sala fría pudo servir también de vestuario, y la segunda sala templada tiene más de una lectura.',
    'La pila central de la sala caliente es sólo probable, y la sala está casi entera bajo la calle Honda.',
    'La estatua: del original se conoce poco más que el cuerno. No se sabe a quién representaba; su figura y su sitio exacto son una propuesta.',
    'Bóvedas, ventanas al oeste, alturas de las salas, piso alto del pórtico y tiendas de la entrada, que la planta dibuja con trazo discontinuo.',
    'Caldera, depósito y carbonera: se conocen los hornos, no la forma de cada pieza.',
  ],
  imaginado: [
    'Bañistas, jugadores, sirvientes y vendedores. Es una hora de hombres inventada; van con paño o túnica.',
    'El juego de pelota a tres, las pesas, el masaje y las voces siguen el ambiente de unos baños de Roma que describe Séneca, no un hallazgo de Cartagena.',
    'Pinturas, colores de las salas, bóvedas decoradas, bancos, estantes, ropa, objetos y la fuente del patio.',
    'Los rótulos de la puerta y del pedestal, escritos con fórmulas latinas corrientes.',
    'El friso del pórtico sur combinaba cubos y esvásticas, un motivo geométrico antiguo. Aquí sólo se han puesto los cubos, con una greca.',
    'Falta un rincón del suelo de la sala templada: es un corte de la maqueta para enseñar la cámara de calor.',
    'Las casas, la vegetación, el terreno y los restos cortados del edificio vecino. Al oeste no se ha puesto la posible piscina al aire libre.',
    'Los sonidos: síntesis nueva, sin grabaciones.',
  ],
  fuentes: [
    ['Cuaderno didáctico Barrio del Foro Romano, Puerto de Culturas', 'https://puertodeculturas.cartagena.es/gestion/documentos/actividades/25492.pdf'],
    ['M. Pavía Page, Spal 27.1 (2018)', 'https://doi.org/10.12795/spal.2018i27.09'],
    ['Resumen del estudio de Madrid, Noguera y Velasco (2011)', 'http://vidacotidianadelosromanos.blogspot.com/2014/12/tal-como-vimos-en-el-post-anterior-son.html'],
    ['Barrio del Foro Romano, Puerto de Culturas', 'https://puertodeculturas.cartagena.es/ficha_barrio_foro.asp'],
    ['Séneca, carta 56 a Lucilio (en inglés)', 'https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_56'],
  ],
};
// Lo que rodean los paseantes del patio [x, z, medio ancho, medio fondo].
export const jugadores = [0, 1, 2].map((i) => [-0.7 + 2.25 * Math.sin(0.5 + (i * 2 * V) / 3), 1.5 + 2.25 * Math.cos(0.5 + (i * 2 * V) / 3)]);
export const corros = [[-3.6, 6.4], [3.4, -1.9], [-3.4, -7.4]], pesas = [2.7, 4.4];
export const estorbos = [[-0.7, 1.5, 3.1, 3], [3.1, -5.6, 1.1, 1.1], [3.2, 6.1, 1, 1], [...pesas, 0.8, 0.8], ...corros.map(([x, z]) => [x, z, 1.1, 1.1])];
export const libre = (x, z) => x > P.patio.x0 + 0.5 && x < P.patio.x1 - 0.5 && z > P.patio.z0 + 0.6 && z < P.patio.z1 - 0.5 && !estorbos.some(([a, b, w, d]) => abs(x - a) < w && abs(z - b) < d);
export function paseos(rnd, n) {
  const out = [], pasa = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]), m = ceil(l / 0.1); for (let i = 0; i <= m; i++) if (!libre(a[0] + ((b[0] - a[0]) * i) / m, a[1] + ((b[1] - a[1]) * i) / m)) return false; return l > 2.2; };
  const punto = () => { for (;;) { const x = rnd(P.patio.x0, P.patio.x1), z = rnd(P.patio.z0, P.patio.z1); if (libre(x, z)) return [x, z]; } };
  while (out.length < n) { const r = [punto()]; for (let k = 0; k < 500 && r.length < 5; k++) { const p = punto(); if (pasa(r.at(-1), p)) r.push(p); } if (r.length > 2 && pasa(r.at(-1), r[0])) out.push(r.map(([x, z]) => [x, patioY(z), z])); }
  return out;
}
// Puestos fijos [x, z] y rutas a mano. Una prueba comprueba que nadie pasa por encima de nadie.
const D = M.puertas, mitad = ([a, b]) => (a + b) / 2, xf = mitad([F.x1, M.piscina.vaso.x0]);
export const puestos = {
  corroN: [3.2, -12.1], corroO: [-5.2, -12.2], estrigilo: [-21.8, -9.7], ropero: [-18.3, -13.7], cubo: [-13.05, 0.35], vendedor: [2.7, 17.4], escriba: [1.85, 12.35], fogonero: [H.boca - 0.2, 15.2],
  sala: [['b_pie', -20.2, -11.6, 0.9, [-18.6, -10.4]], ['b_toalla', -19.0, -10.7, -1.9, [-20.2, -11.6]], ['b_viejo', -24.4, -9.6, 2.2], ['b_pie', -25.2, -8.6, 0.6], ['b_toalla', -23.6, -13.9, V + 0.2], ['b_viejo', -20.9, -3.3, 2.6], ['b_toalla', -20.2, 9.8, -2.7, [-20.6, 8.3]]],
  calle: [['p_palio', -4.0, 17.72, V - 0.3], ['p_senora', -2.6, 17.75, V + 0.4], ['p_obrero', 6.3, 17.72, V + 0.2], ['p_viejo', 7.3, 17.75, V - 0.3], ['p_senora', 9.3, 17.45, 1.3], ['p_palio', 10.2, 17.7, 1.3 + V]],
};
export const rutas = {
  entrada: [[0.4, -0.7, 18.9], [0.3, P.sur, 13], [0.35, P.sur, 9.4], [5.95, P.sur, 9.6], [6.2, 0, 6.2], [6.35, 0, -11.3], [5.9, 0, -14.1], [1.9, 0, -14.4], [-9, 0, -14.6], [xf, 0, -14.5], [-17.6, 0, -14.6]],
  bano: [[-22.4, 0, -12.6], [-23.0, 0, -10.6], [-22.7, 0, -8.7], [mitad(D.ft), 0, -6.6], [mitad(D.ft), 0, -3.7], [-20.4, 0, -1.4], [mitad(D.tc), 0, 1.6], [mitad(D.tc), 0, 5.2], [-21.95, 0, 6.6], [-21.95, 0, 10.6]],
  sauna: [[-16.8, 0, mitad(D.f2)], [-14.9, 0, mitad(D.f2)], [-14.3, 0, -4.0], [mitad(D.ts), 0, -3.0], [mitad(D.ts), 0, -0.6], [-14.1, 0, -0.3]],
  recua: [[-32.5, -0.7, 19.4], [11.6, -0.7, 19.4]], dama: [[-31, -0.7, 18.65], [10, -0.7, 18.65]], perro: [[-9, -0.7, 18.7], [-14, -0.7, 19.9], [-6, -0.7, 20.0], [1.2, -0.7, 18.8]],
  paseante: [[-6.35, 0, -9.6], [-6.35, 0, 6.2], [-5.6, P.sur, 9.9], [4.9, P.sur, 9.9]],
};
export const calles = [[18.8, -33.4, 12, -0.7, 6, 0.14], [20.05, 12, -33.4, -0.7, 5, 0.15], [-18.6, -33.4, 12, 1.1, 5, 0.35]]; // eje, desde, hasta, altura, gente, holgura
