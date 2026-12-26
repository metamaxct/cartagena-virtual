// Alcazaba de Qartayannat al-Halfa, en la cumbre del cerro de la Concepción, hacia el año 1200. Metros.
// +X es el este; +Z, el sur. Y = 8 es la explanada de la cumbre; Y = 0, el borde bajo de la peana.
// [C] consta en Cartagena. [M] paralelo murciano medido. [L] trazado de la lámina TRC 1.2 (M. G. Martínez, catálogo Rey Lobo, p. 96), ya usado en el juego: es una hipótesis. [H] hipótesis de la maqueta.
const { abs, max, min, hypot, ceil, sin, cos, PI, atan2 } = Math, H = PI / 2;
export const medidas = {
  hilada: 0.8, // [M] altura entre líneas de mechinales en el Castillejo de Monteagudo y su entorno
  explanada: 8, pie: 4.8, ronda: 11.4, pretil: 12.3, almena: 13.2, // [H] el muro sujeta el relleno: 8,4 m por fuera y 5,2 por dentro
  grueso: 2.1, bajo: 1.65, // [H] las mismas cotas del recinto que ya hay en el juego
  torre: 5.8, terraza: 14.8, merlon: { w: 0.86, hueco: 0.56, g: 0.46, h: 0.9 }, // [H]
  vano: 1.9, // [M] 1,20 m en la puerta de Alhama; [H] ensanchado para que pase la recua cargada
};
const M = medidas;
// [L] recinto alto, siete lados
export const recinto = [[-36.4, -0.9], [-21.5, -17.7], [3.7, -29.9], [26.1, -22.4], [24.3, 17.7], [1.9, 14.9], [-16.8, 24.3]];
const N = recinto.length;
// Marco de un segmento: origen en el centro, +Z hacia fuera y +X hacia atrás (de B a A).
export const marco = (A, B) => { const L = hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; return { x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, L, yaw: atan2(d[1], -d[0]) }; };
export const fuera = (f, u, v) => [f.x + u * cos(f.yaw) + v * sin(f.yaw), f.z - u * sin(f.yaw) + v * cos(f.yaw)];
export const dentroDe = (f, x, z) => { const a = x - f.x, b = z - f.z; return [a * cos(f.yaw) - b * sin(f.yaw), a * sin(f.yaw) + b * cos(f.yaw)]; };
export const lados = recinto.map((A, i) => marco(A, recinto[(i + 1) % N]));
export const PUERTA = 6; // lado que mira al suroeste, hacia el recinto bajo
const enVertice = (i, w = M.torre, terraza = M.terraza) => { const a = lados[(i + N - 1) % N].yaw, b = lados[i].yaw, x = sin(a) + sin(b), z = cos(a) + cos(b), q = hypot(x, z), P = recinto[i]; return { x: P[0] + (x / q) * 0.5, z: P[1] + (z / q) * 0.5, yaw: atan2(x, z), w, d: w, terraza }; };
const [ex, ez] = fuera(lados[3], 0, 0.7);
// Siete torres, como en Pliego [M]; el sitio de cada una es [H]. La de la linterna mira al mar.
export const torres = { oeste: enVertice(0), noroeste: enVertice(1), norte: enVertice(2, 6.2), noreste: enVertice(3), este: { x: ex, z: ez, yaw: lados[3].yaw, w: 5.4, d: 5.4, terraza: M.terraza }, linterna: enVertice(4, 6.4, 17.2), sur: enVertice(6) };
// Torre de la puerta, en recodo: se entra por el costado y se gira 90 grados para salir a la explanada.
export const puerta = { ...lados[PUERTA], w: 8.4, n0: -M.grueso, n1: 6.2, piso: 7.7, techo: 11.1, terraza: 14.8, camara: { u0: -2.5, u1: 2.5, n0: 1.1, n1: 4.7 }, entrada: 2.9, muro: 1.7 };
const P = (u, v, y) => [...fuera(puerta, u, v), y];
// ---------- recinto bajo: sólo los dos arranques ----------
export const dir1 = [-0.722, 0.692], dir2 = [-0.81, 0.586];
export const cercaBaja = { a: recinto[0], b: [recinto[0][0] + dir1[0] * 15.5, recinto[0][1] + dir1[1] * 15.5] };
export const tajo = (s, p = 0) => [recinto[6][0] + dir2[0] * s - dir2[1] * p, recinto[6][1] + dir2[1] * s + dir2[0] * p]; // s: a lo largo del muro en obras; p: hacia el recinto bajo
export const obra = { largo: 18.6, escalones: [[1.5, 5.6, 8.8], [5.6, 7.3, 7.2], [7.3, 9.1, 5.6], [9.1, 11.7, 4.8], [11.7, 13.5, 4.8], [13.5, 15.3, 4]], encofrado: { s0: 9.1, s1: 11.7, y: 4.8 }, balsa: tajo(13.4, 4.3), cal: tajo(16.2, 2.6), tierra: tajo(16.6, 5.6), garrucha: tajo(12.4, 1.7), ciclo: 16 };
export const contorno = [[-37, 38], [8, 38], [36, 29], [38, -31], [17, -42.5], [-13, -41], [-45, -20], [-53, 13]];
const lado = (x, z, A, B) => (B[0] - A[0]) * (z - A[1]) - (B[1] - A[1]) * (x - A[0]);
export const dentro = (x, z, m = 0) => contorno.every((A, i) => { const B = contorno[(i + 1) % contorno.length]; return -lado(x, z, A, B) / hypot(B[0] - A[0], B[1] - A[1]) > m; });
const paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mez = (a, b, t) => a + (b - a) * t;
const seg = (x, z, a, b) => { const L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = min(1, max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (L || 1))); return [hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1])), t]; };
export const distancia = (x, z, r) => { let d = 99; for (let i = 1; i < r.length; i++) d = min(d, seg(x, z, r[i - 1], r[i])[0]); return d; };
// Distancia a la cara exterior de la muralla: negativa dentro del recinto.
export function borde(x, z) { let d = 99, en = false; for (let i = 0; i < N; i++) { const a = recinto[i], b = recinto[(i + 1) % N]; d = min(d, seg(x, z, a, b)[0]); if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) en = !en; } return en ? -d : d; }
// Subida de herradura hasta el costado de la torre, y el recodo por dentro.
export const rampa = [[-51.6, 13.2, 1.1], [...fuera(puerta, -5, 18.4), 2.1], [...fuera(puerta, 3, 14.6), 3.7], P(9.4, 8.6, 5.6), P(9.0, 4.4, 6.7), P(6.6, 2.95, 7.4), P(4.3, puerta.entrada, 7.7), P(0, puerta.entrada, 7.7), P(0, -0.6, 7.7), P(0, -3.4, 8)];
function subida(x, z) { let d = 99, y = 0; for (let i = 1; i < rampa.length; i++) { const [e, t] = seg(x, z, rampa[i - 1], rampa[i]); if (e < d) { d = e; y = mez(rampa[i - 1][2], rampa[i][2], t); } } return [d, y]; }
export const caja = { aljibe: { x0: -10.4, x1: -1, z0: 1, z1: 5.2 }, residencia: { x0: 6.4, x1: 19.6, z0: -20, z1: -8, h: 3.6 }, cuartel: { x0: -17, x1: -6.6, z0: -15.6, z1: -11, h: 3.1 }, cuadra: { x0: -17.4, x1: -7, z0: 10.2, z1: 14.8, h: 3.1 } };
// Aljibe: nave única medio enterrada. [C] se aprovecharon cisternas antiguas del cerro; el sitio y el tamaño son [H].
export const aljibe = { x0: -9.9, x1: -1.5, z0: 1.5, z1: 4.7, fondo: 4.4, agua: 5.7, arranque: 6.9, tapa: 8.7, brocal: [-5.7, 3.1] };
export function suelo(x, z) {
  const s = borde(x, z), t = recinto[6], w2 = -(x - t[0]) * dir2[1] + (z - t[1]) * dir2[0], w1 = (x - recinto[0][0]) * dir1[1] - (z - recinto[0][1]) * dir1[0], q = paso(-1.6, 0.6, w2) * paso(-1.6, 0.6, w1);
  const onda = 0.35 * sin(x * 0.31 + z * 0.17) + 0.28 * sin(z * 0.43 - x * 0.12), cae = M.pie - mez(0.4, 0.2, q) * max(0, s) + onda * paso(0.5, 5, s) * mez(1, 0.35, q), bajo = cae < 1 ? 0.35 + 0.65 * Math.exp((cae - 1) / 0.65) : cae;
  const base = mez(M.explanada, bajo, paso(-1.9, -0.4, s)), [d, y] = subida(x, z);
  const [ox, oz] = tajo(14, 4.9), llano = 1 - paso(2, 3.6, hypot(x - ox, z - oz)); // rellano de trabajo junto al muro en obras
  return mez(mez(base, y, 1 - paso(1.45, 4.6, d)), 2.05, llano * paso(2.2, 3.4, d));
}
export const huella = (c, x, z, m = 0) => x > c.x0 - m && x < c.x1 + m && z > c.z0 - m && z < c.z1 + m;
export const enTorre = (T, x, z, m = 0) => { const [u, v] = dentroDe(T, x, z); return abs(u) < T.w / 2 + m && abs(v) < T.d / 2 + m; };
export const enPuerta = (x, z, m = 0) => { const [u, v] = dentroDe(puerta, x, z); return abs(u) < puerta.w / 2 + m && v > puerta.n0 - m && v < puerta.n1 + m; };
export const altoObra = (s) => obra.escalones.find(([a, b]) => s >= a && s < b)?.[2];
// Altura de lo construido bajo la cámara. abierta: sala → 1 si se le ha quitado la cubierta
export function macizo(x, z, abierta = {}) {
  if (!dentro(x, z)) return -4;
  for (const [n, T] of Object.entries(torres)) if (enTorre(T, x, z, 0.3)) return n === 'sur' && abierta.torre ? M.ronda + 1.4 : T.terraza + 1.8 + (n === 'linterna' ? 3.4 : 0);
  if (enPuerta(x, z, 0.3)) return abierta.puerta ? puerta.techo : puerta.terraza + 1.8;
  const s = borde(x, z); if (s > -M.grueso - 0.2 && s < 0.3) return s > -0.7 ? M.almena : M.ronda + 0.4;
  { const [d, t] = seg(x, z, cercaBaja.a, cercaBaja.b); if (d < M.bajo / 2 + 0.3) return altoBajo(t * 15.5) + 1.8; }
  { const rx = x - recinto[6][0], rz = z - recinto[6][1], a = rx * dir2[0] + rz * dir2[1], p = -rx * dir2[1] + rz * dir2[0]; if (abs(p) < M.bajo / 2 + 0.3 && altoObra(a)) return altoObra(a) + 0.8; }
  if (huella(caja.aljibe, x, z)) return abierta.aljibe ? 8.2 : 9.6;
  for (const n of ['residencia', 'cuartel', 'cuadra']) if (huella(caja[n], x, z, 0.2)) return 8 + caja[n].h + (abierta[n] ? 0 : 0.7);
  return suelo(x, z);
}
export const altoBajo = (s) => 8.8 - 0.8 * Math.floor(max(0, s - 1.5) / 3.6); // el muro baja en escalones de una hilada
const sala = (c, y0, y1, m = 0.4) => ({ min: [c.x0 + m, y0, c.z0 + m], max: [c.x1 - m, y1, c.z1 - m], d: 0 });
const alrededor = ([x, z], r, y0, y1) => ({ min: [x - r, y0, z - r], max: [x + r, y1, z + r], d: 0 });
export const salas = { residencia: sala(caja.residencia, 8.2, 10.6), cuartel: sala(caja.cuartel, 8.2, 10), cuadra: sala(caja.cuadra, 8.2, 10), aljibe: sala(caja.aljibe, 5.4, 8.4), puerta: alrededor(fuera(puerta, 0.4, 2.4), 1.8, 7.9, 10), torre: alrededor([torres.sur.x, torres.sur.z], 1.4, 11.6, 13.4) };
export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.66, b: 0.44, d: 108, t: [-7, 5, -1], vertical: { a: -0.8, b: 0.66, d: 170, t: [-7, 5, -1] } },
  subida: { texto: 'La subida', a: -0.72, b: 0.2, d: 34, max: 44, t: [-29, 8.4, 14] },
  puerta: { texto: 'La puerta en recodo', a: 0.1, b: 0.86, d: 17, ancho: 1.5, t: [...entre(0.5, 2.6, 8.6)] },
  tapial: { texto: 'El tapial', a: -0.98, b: 0.2, d: 13, ancho: 1.6, t: [-26, 4.7, 30] },
  residencia: { texto: 'La residencia', a: 0.06, b: 0.72, d: 20, ancho: 1.7, t: [13, 9, -14.2] },
  patio: { texto: 'El patio', a: 0.16, b: 0.4, d: 8.6, ancho: 1.5, t: [13, 9.3, -14.4] },
  aljibe: { texto: 'El aljibe', a: 0.12, b: 0.92, d: 13.5, ancho: 1.6, t: [-5.7, 7.6, 3.1] },
  cuartel: { texto: 'El cuartel', a: 0.12, b: 0.78, d: 14, ancho: 1.8, t: [-11.8, 9, -13.2] },
  arqueros: { texto: 'Arqueros', a: -0.5, b: 0.24, d: 14, ancho: 1.6, t: [16, 9.4, 3] },
  fragua: { texto: 'La fragua', a: -0.35, b: 0.24, d: 9.6, ancho: 1.5, t: [-1.2, 9.3, -19] },
  esparto: { texto: 'El esparto', a: 0.35, b: 0.3, d: 9, ancho: 1.5, t: [-1.4, 8.9, -7.4] },
  huerto: { texto: 'El huerto', a: 2.9, b: 0.62, d: 10.5, ancho: 1.6, t: [-1.9, 8.8, 9.8] },
  pabellon: { texto: 'El pabellón', a: 0.62, b: 0.3, d: 9.5, ancho: 1.4, t: [-15, 9.7, 0.6] },
  horno: { texto: 'El horno', a: 2.8, b: 0.32, d: 9.4, ancho: 1.5, t: [8.4, 9.1, 9.6] },
  cuadra: { texto: 'La cuadra', a: 3.05, b: 0.74, d: 14, ancho: 1.8, t: [-12.2, 9, 12.5] },
  torre: { texto: 'La torre del sur', a: -0.3, b: 0.86, d: 11, ancho: 1.3, t: [torres.sur.x, 12.2, torres.sur.z] },
  ronda: { texto: 'Paseo de ronda', a: 2.2, b: 0.3, d: 12, ancho: 1.3, t: [...fuera(lados[5], 0, -1), 12.4] },
  linterna: { texto: 'La linterna', a: -0.5, b: 0.4, d: 15, ancho: 1.3, t: [24.6, 17.4, 17.6] },
};
function entre(u, v, y) { const [x, z] = fuera(puerta, u, v); return [x, y, z]; }
{ const r = vistas.ronda, [x, z] = fuera(lados[5], 0, -1.1); r.t = [x, 12.4, z]; }
export const luz = {
  sol: [0xffe3b4, 3.6], relleno: [0xc6d6ea, 0xd2a070, 0.76], rebote: [0xffdcae, 1], entorno: 0.46,
  cielo: { tonos: [[0.86, 0.84, 0.78], [0.3, 0.62, 0.86], [0.07, 0.3, 0.62], [1.1, 1.02, 0.88], [0.72, 0.76, 0.84]] },
};

// ---------- gente: puestos [x, z] y rutas ----------
export const blanco = [21.6, 2.6], arqueros = [[11.2, 1.5], [11.4, 3.8]], fragua = [-1.2, -19.6], yunque = [-0.2, -17.6], horno = [9.2, 11.4], esparto = [-1.4, -7.6];
export const palmeras = [[3.4, -4.2, 6.4], [21.4, -5.4, 7.2], [-21.4, -8.6, 5.6]], higuera = [3.2, 6.6];
export const bancosEsparto = [[-2.9, -7.0, 1.1], [-2.3, -8.5, 0.5], [0.4, -7.2, -1.4]];
export const huerto = { x0: -5.6, x1: 1.8, z0: 7.9, z1: 11.7 }, pabellon = [-15.4, 0.1, 2.1], ajedrez = [2.6, -16.4], acopios = [[20.2, 11.2], [16, 12]], tinajasObra = [tajo(14.9, 6.5), tajo(14.2, 6.75), tajo(13.5, 6.6)];
export const estorbos = [[...pabellon.slice(0, 2), 3.4], [...ajedrez, 1.3], ...acopios.map((p) => [...p, 1.5]), ...[0, 1, 2, 3].map((i) => [-4.7 + i * 1.9, 9.8, 2.1]), [...blanco, 1.3], ...arqueros.map((p) => [...p, 0.9]), [...fragua, 1.5], [...yunque, 0.9], [...horno, 1.75], ...palmeras.map(([x, z]) => [x, z, 0.5]), [...higuera, 0.7], ...bancosEsparto.map(([x, z]) => [x, z, 0.75]), [...obra.balsa, 1.5], [...obra.cal, 1], [...obra.tierra, 1.4], [...obra.garrucha, 0.7]];
const R2 = rampa.map(([x, z]) => [x, z]);
export const rutas = {
  recua: [...R2, [-20.4, 6.6], [-15.2, 6.4], [-12.6, 3.4]],
  gente: [...R2, [-21.2, 3], [-18.6, -4], [-12, -8.6], [-6.4, -9.4]],
  aguadora: [[5.2, -9.4], [3.0, -8.2], [1.4, -2], [0.4, 2.2]],
  explanada: [[-20.6, -3.5], [-10, -4], [-4, -3.4], [5.4, -1.6], [8.8, -3.6], [22, -2.6]],
  levante: [[8.6, 6.8], [4.8, 1.6], [6.4, -5.6], [20.2, -6.6]],
  capazos: [[...tajo(14.2, 2.4)], [...tajo(13.2, 1.9)]],
  perro: [[-3.4, -4.6], [1.6, -5.6], [5.8, 1.2], [1.6, 5.4], [0.6, 0], [-3.4, -4.6]],
  ronda: [[-20.4, -5.4], [-19.2, -10.4], [-5, -10.2], [2.6, -13]],
};
export const desvios = { gente: [0, 0.32], recua: [0, 0.6] };
export const mirones = [
  ['a_guardia', 8.9, 0.2, ...blanco], ['a_hombre', 9.0, 5.0, ...blanco], ['a_viejo', 8.0, 4.2, ...blanco], ['a_guardia', 13.6, 6.1, ...blanco],
  ['a_peon', ...tajo(8.2, 3.4), ...tajo(10.4, 0)], ['a_hombre', ...tajo(10.6, 4.4), ...tajo(10.4, 0)], ['a_senora', 6.9, 9.6, ...horno], ['a_senora', 11.8, 9.2, ...horno], ['a_hombre', -3.4, -17.4, ...yunque],
];
export const guardias = [[...fuera(puerta, 6.0, 5.2), puerta.yaw + 1.2], [...fuera(puerta, -2.0, -3.4), puerta.yaw + PI], [...fuera(puerta, 2.0, -3.4), puerta.yaw + PI]]; // x, z, giro
export const corros = [[-23.4, -1.6, ['a_guardia', 'a_guardia', 'a_hombre']], [14.6, -4.65, ['a_senora', 'a_senora']], [-10.4, -6.2, ['a_hombre', 'a_viejo', 'a_hombre']], [18, 9.6, ['a_guardia', 'a_peon']], [4.8, -17, ['a_senora', 'a_cantaro']]];
export const vigias = [['oeste', -1.4, 1.2, 0.2], ['noroeste', 1.2, 1.2, 0.4], ['norte', -1.2, 1.4, -0.2], ['noreste', 1.3, 1.1, 0.5], ['este', -1, 1.2, 0], ['linterna', -2.3, -1.2, -1.57]]; // torre, u, v, giro sobre la terraza
// Centinelas: cada uno en su lado, de torre a torre. [lado, desde, hasta] en el eje del muro
export const rondas = [[0, -7, 7], [1, -9.6, 9.6], [2, -7.4, 7.4], [3, 4, 15.6], [3, -15.4, -4], [4, -9.4, 7], [5, -6.4, 8.6]];
export const libre = (x, z) => dentro(x, z) && !estorbos.some(([a, b, r]) => hypot(x - a, z - b) < r) && macizo(x, z) < suelo(x, z) + 0.1;
export const ida = (r, s = 0.1) => { const out = []; for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / s); for (let k = 0; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); } return out; };
// Altura que se pisa: el terreno y, en la puerta en recodo, las losas de la cámara, el umbral y sus tres peldaños
export function pisa(x, z) {
  const y = suelo(x, z), { w, n0, piso: p, camara: c, entrada: e } = puerta, [u, n] = dentroDe(puerta, x, z), U = w / 2, v = medidas.vano / 2;
  if ((u > c.u0 && u < U && n > c.n0 && n < c.n1) || (abs(u) < v && n > n0 && n <= c.n0)) return max(y, p + 0.04);
  if (abs(n - e) < 1.64 && u >= U && u < U + 3.6) return max(y, p + 0.04 - 0.07 * max(0, min(2, Math.floor((u - U - 1.09) / 0.82))));
  return y;
}
