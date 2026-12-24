// San Pedro pide permiso: el trono de San Pedro ante la residencia del Almirante, dentro del Arsenal, Martes Santo de 2026, al anochecer. Metros.
// Origen en la explanada; la residencia queda en −X, la puerta del Arsenal en −Z y la dársena en +X. Y = 0 es el empedrado.
// [D] consta en la web de la agrupación. [V] visto en fotografías. [A] altura estimada. [H] hipótesis de la maqueta: el sitio exacto de cada edificio, entre otras.
import { enPoligono, distancia } from './encuentro-datos.js';
const { abs, max, min, hypot, PI, atan2, floor } = Math, H = PI / 2;
export const X0 = -27, X1 = 33, Z0 = -25, Z1 = 16;
export const contorno = [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]];
export const dentro = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1;
export const EJE = 2; // línea por la que avanza el trono, en el eje de la residencia
// [V] soportales de arcos rebajados, mirador acristalado encima, azotea con baranda y un cuerpo más alto a la derecha; medidas [A]
export const casa = { x: -10, z0: -12, z1: 16, tramo: 4, n: 7, suelo: 0.32, arranque: 2.75, flecha: 0.85, piso: 4.7, mirador: 7.75, cornisa: 8.2, remate: 12.0, galeria: 3.2, altos: 5 };
// [V] tres arcos entre columnas, ático con la cartela y torre fina con escudo, reloj y linterna redonda. Proporciones tomadas a ojo de fotografías; la escala [A] se fija con el trono, que cabe por el arco central
export const puerta = { x: 12, z: -15, fondo: 5, w: 14.8, h: 8.3, vano: 3.9, arranque: 4.15, lado: 4.85, vanoL: 3.1, arranqueL: 3.6, col: 2.6, atico: [5.7, 11.1], torre: 3.06, fuste: 19.0, alto: 24.6 };
export const nave = { x0: -9.6, x1: 0.6, z: -16.4, alero: 5.2, cumbre: 7.8 }; // [V] tinglado de hastial con portones verdes
export const MUELLE = 23, AGUA = -1.7, buque = { x: 28.6, proa: 13.2, manga: 7.6, cubierta: 2.5 }; // [V] un buque gris amarrado; tipo y tamaño [H]
export const palmeras = [[-6.6, 13.2, 7.4], [10.6, 14.2, 8.0], [-7.2, -9.6, 6.6], [2.0, -12.6, 7.8]];
export const farolas = [[-7.9, 8.6], [8.9, 13.0], [8.2, -10.6], [20.9, -7.4], [20.9, 5.6], [-1.6, -12.4]];
export const canones = [[17.4, 13.6, -H - 0.3], [20.6, 13.4, -H - 0.1]], ancla = [18.9, 10.4], cesped = [15.6, 22.2, 8.8, 15.4];

// ---------- el trono ----------
export const PASO_T = 120 / 62, COMPAS_T = 2 * PASO_T, CICLO = 24 * COMPAS_T; // el paso va con la marcha: 62 negras por minuto, dos por paso completo
export const VARAS = [-1.25, -0.75, -0.25, 0.25, 0.75, 1.25]; // [D] seis varas
export const trono = { vara: 9, y: 1.52, sep: 0.5, hombro: 0.13, fondo: 0.62, filas: 14, bajo: 1.8, suelo: 2.14 }; // y: eje de la vara, que descansa en el hombro
export const AVANCE = { ini: 3, dura: 24, largo: 5.6 };
export const falta = (t) => { const u = min(1, max(0, (t - AVANCE.ini) / AVANCE.dura)); return AVANCE.largo * (1 - (u < 0.8 ? u * 1.111 : 0.8888 + 0.1112 * (1 - ((1 - u) / 0.2) ** 2))); };
export const andando = (t) => max(0, min(1, (falta(t - 0.05) - falta(t + 0.05)) / 0.1 / ((AVANCE.largo * 1.111) / AVANCE.dura)));
export const tronos = { pedro: { w: 3.0, l: 4.2, giro: -H, en: (s) => [2.3 + s, EJE] } };
// [D] seis varas y 160 portapasos en 2024; en la maqueta, catorce filas de seis, hombro con hombro y con la vara siempre en el hombro de dentro
export const portan = () => { const o = [], { fondo, filas, hombro } = trono; for (let j = 0; j < filas; j++) for (const x of VARAS) o.push([x + Math.sign(x) * hombro, (j - (filas - 1) / 2) * fondo]); return o; };
// Balanceo del paso: todos caen a la vez hacia el mismo lado, y el trono con ellos. y = altura; quieto cuando el trono se para
export const VAIVEN = 0.021;
export const vaiven = (t) => (0.12 + 0.88 * andando(t)) * VAIVEN * Math.sin((t / PASO_T) * 2 * PI);
// ---------- quién forma y dónde: [x, z, giro] ----------
const W = -H, fila = (x0, x1, n, z, g) => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), z, g]), columna = (z0, z1, n, x, g) => fila(z0, z1, n, x, g).map(([z, a, b]) => [a, z, b]);
export const HACHOTE_SP = { x: 0.262, z: 0.285, y0: 1.458, y1: 1.665 }; // hachote del tercio: eje, y dónde empieza y acaba el tubo de luz
export const formacion = {
  ayudante: [-5.7, EJE, W], almirante: [casa.x + 0.62, casa.suelo, EJE, H], atril: [casa.x + 1.14, casa.suelo, EJE],
  mayordomos: [[-4.6, EJE - 1.15, W], [-4.6, EJE + 1.15, W], [-3.2, EJE - 2.5, W], [-4.2, EJE - 2.5, W]], cabo: ['pedro', 0, 5.25],
  oficiales: [[-6.6, -1.3, 0.5], [-7.4, -1.9, 0.7], [-6.2, -2.4, 0.4], [-6.6, 5.4, PI - 0.5], [-7.4, 6.1, PI - 0.7], [-6.1, 6.5, PI - 0.4]],
  porche: [[0.3, EJE - 1.0, 'y_oficialS'], [0.35, EJE + 1.05, 'y_mayordomo'], [0.0, EJE + 1.75, 's_senoraB'], [-0.1, EJE - 2.7, 's_hombre'], [-0.9, EJE + 0.55, 'y_oficial2'], [-1.0, EJE - 0.5, 'y_oficial'], [-0.7, EJE + 3.4, 's_senora'], [-0.5, EJE + 4.2, 's_viejo'], [-0.6, EJE + 5.0, 'y_oficial2'], [-0.7, EJE - 3.6, 'y_oficial'], [-0.5, EJE - 4.3, 's_senora'], [-0.7, EJE - 5.1, 's_hombre']], // [V] autoridades bajo los soportales
  mirador: [-8.6, -7.7, -4.6, -3.5, -0.7, 0.3, 1.1, 3.4, 4.5, 5.2], // gente asomada, en metros a lo largo de la fachada
  guardias: [...fila(-1.4, 10.4, 12, EJE - 2.95, 0), ...fila(-0.9, 9.9, 11, EJE + 2.95, PI)], // [D] 23 guardiamarinas
  granaderos: [...columna(-1.4, -6.2, 5, -8.1, H), ...columna(5.4, 10.2, 5, -8.1, H)],
  piquete: [...fila(-5.2, 4.6, 9, -5.0, 0), ...fila(-5.2, 4.6, 9, -6.3, 0)], jefe: [-6.6, -4.6, 0.25],
  director: [9.9, 9.0, H], banda: [],
  penitentes: [...columna(-4.4, -24.2, 13, puerta.x - 1.0, PI), ...columna(-4.4, -24.2, 13, puerta.x + 1.0, PI)], // tercio de capirotes de San Pedro, en dos filas hacia la puerta: va delante del trono [D]; número y sitio exactos [H]
  marineros: columna(-6.4, 3.6, 6, 21.9, -H), cubierta: columna(-17.5, -3.6, 9, buque.x - buque.manga / 2 + 0.62, -H), ordenanzas: [[21.9, -8.4, -H], [21.9, 5.6, -H]], centinela: [[puerta.x - puerta.col, -13.7, 0], [puerta.x + puerta.col, -13.7, 0]],
};
{ const F = [['clarinete', 'clarinete', 'clarinete', 'clarinete', 'clarinete'], ['clarinete', 'clarinete', 'clarinete', 'trompeta', 'trompeta'], ['trompeta', 'trompeta', 'trompeta', 'trombon', 'trombon'], ['tuba', 'trombon', 'trombon', 'tuba', 'tuba'], ['caja', 'platos', 'bombo', 'caja', 'caja']]; F.forEach((f, i) => f.forEach((q, j) => formacion.banda.push(['y_' + q, 11.4 + i * 1.12, 7.0 + j * 1.0 + 0.02 * i, W]))); }
export const barrido = (x, z, m = 0) => z > EJE - 1.8 - m && z < EJE + 1.8 + m && x > -3.2 - m && x < 12.6 + m;
const F = formacion, fijos = [F.ayudante, ...F.mayordomos, ...F.oficiales, ...F.guardias, ...F.granaderos, ...F.piquete, F.jefe, F.director, ...F.banda.map((b) => b.slice(1)), ...F.penitentes, ...F.marineros, ...F.ordenanzas, ...F.centinela];
export const zonas = [
  [[-7.2, 7.2], [8.9, 7.2], [8.9, 15.5], [-7.2, 15.5]], [[-6.8, -13.6], [9.6, -13.6], [9.6, -7.5], [-6.8, -7.5]], [[14.4, -13.6], [21, -13.6], [21, 4.4], [14.4, 4.4]],
];
export function gentio(rnd, tope, junto = 1) {
  const o = [], ok = (x, z) => dentro(x, z) && !barrido(x, z, 0.5) && !fijos.some(([a, b]) => hypot(a - x, b - z) < 0.85) && !farolas.some(([a, b]) => hypot(a - x, b - z) < 0.6) && !palmeras.some(([a, b]) => hypot(a - x, b - z) < 1.1);
  for (const p of zonas) { const xs = p.map((v) => v[0]), zs = p.map((v) => v[1]), x0 = min(...xs), x1 = max(...xs), z0 = min(...zs), z1 = max(...zs), n = Math.round((x1 - x0) * (z1 - z0) * 90); for (let i = 0; i < n; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (!ok(x, z)) continue; const r = min(0.9, 0.48 + 0.012 * max(0, hypot(x, z - EJE) - 8)) * junto * rnd(1, 1.15); if (o.every(([a, b]) => hypot(a - x, b - z) > r)) o.push([x, z]); } }
  return o.sort((a, b) => hypot(a[0], a[1] - EJE) - hypot(b[0], b[1] - EJE)).slice(0, tope);
}
// ---------- cámara ----------
export function macizo(x, z, _techada = true, s = 0) {
  if (x < casa.x + 0.5 && z > casa.z0 - 0.6) return casa.remate + 0.8; if (hypot(x - formacion.atril[0], z - EJE) < 0.8) return 2.2;
  { const u = abs(x - puerta.x), p = z < puerta.z + 0.7 && z > puerta.z - puerta.fondo - 0.7; if (p && u < puerta.torre / 2 + 0.5) return puerta.alto + 0.6; if (p && u < puerta.atico[0] / 2 + 0.5) return puerta.atico[1] + 1.6; if (p && u < puerta.w / 2 + 0.5) return puerta.h + 1.6; if (abs(z - puerta.z + puerta.fondo / 2) < 0.8 && x > nave.x1 && x < MUELLE) return 4.4; }
  if (x > nave.x0 - 0.6 && x < nave.x1 + 0.6 && z < nave.z + 0.6) return nave.cumbre + 0.6;
  if (x > buque.x - buque.manga / 2 - 0.4 && z < buque.proa) return z < 3 ? 11.5 : 4.4;
  const T = tronos.pedro, [a, b] = T.en(s), u = abs(z - b), v = abs(x - a); if (u < T.w / 2 + 0.3 && v < T.l / 2 + 0.2) return hypot(u, v) < 0.75 ? 6.0 : u < 1.3 && v < 1.25 ? 4.7 : 3.5; if (u < T.w / 2 + 0.4 && v < trono.vara / 2) return 1.95;
  return 0;
}
// Martes Santo, 31 de marzo de 2026, unos 25 min después de ponerse el sol; la luna, casi llena, ya está alta por el este. La hora del permiso no consta [H]
export const OCASO = [-0.78, 0.0, -0.62];
export const luz = { sol: [0x8fa0dc, 0.2], relleno: [0x6474a8, 0x4a3c2c, 0.5], rebote: [0x7f93cc, 0.06], entorno: 1, acabado: { exposicion: 2.6 } };
export const focosDe = { alta: 26, media: 16, ligera: 9 };
const C = tronos.pedro.en(0);
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.32, b: 0.38, d: 68, t: [2, 6.2, -3], vertical: { a: 0.32, b: 0.5, d: 122, t: [2, 6, -3] } },
  llegada: { texto: 'Ante la residencia', a: 0.55, b: 0.17, d: 20, ancho: 1.7, t: [-3.4, 3.6, 2.0], vertical: { a: 0.6, b: 0.22, d: 30, t: [-3, 4, 1.6] } },
  permiso: { texto: 'El permiso', a: 0.95, b: 0.1, d: 11.5, ancho: 1.5, t: [-7.0, 2.6, EJE] },
  almirante: { texto: 'El Almirante responde', a: 1.05, b: 0.03, d: 3.4, ancho: 1.3, t: [-9.2, 1.75, EJE] },
  ayudante: { texto: 'El Ayudante Mayor', a: -0.94, b: 0.05, d: 2.3, ancho: 1.0, t: [-5.6, 1.5, EJE] },
  pedro: { ancla: 'pedro', texto: 'San Pedro', a: -1.36, b: 0.06, d: 6.6, ancho: 1.12, t: [C[0], 4.35, C[1]] },
  rostro: { ancla: 'pedro', texto: 'El rostro', a: -1.24, b: 0.0, d: 0.92, ancho: 1.3, t: [C[0], 5.36, C[1]] },
  llaves: { ancla: 'pedro', texto: 'Las llaves', a: -1.5, b: 0.05, d: 2.3, ancho: 1.3, t: [C[0] - 0.1, 4.75, C[1] + 0.08] },
  gallo: { ancla: 'pedro', texto: 'El gallo', a: -1.25, b: 0.08, d: 1.7, ancho: 1.3, t: [C[0] - 0.66, 3.66, C[1]] },
  cupula: { ancla: 'pedro', texto: 'La cúpula de plata', a: -1.42, b: 0.08, d: 3.6, ancho: 1.3, t: [C[0] - 0.6, 3.3, C[1]] },
  torres: { ancla: 'pedro', texto: 'Las torres de flor', a: -0.62, b: 0.12, d: 5.4, ancho: 1.3, t: [C[0] - 0.4, 3.9, C[1] + 0.3] },
  canastilla: { ancla: 'pedro', texto: 'La canastilla', a: -0.62, b: 0.1, d: 4.2, ancho: 1.4, t: [C[0] - 1.5, 2.2, C[1] + 0.9] },
  portapasos: { ancla: 'pedro', texto: 'Los portapasos', a: -0.95, b: 0.1, d: 4.4, ancho: 1.2, t: [C[0] - 3.6, 1.45, C[1] + 0.6] },
  granaderos: { texto: 'Los granaderos', a: 0.8, b: 0.27, d: 3.6, ancho: 1.3, t: [-8.1, 1.5, -4.0] },
  piquete: { texto: 'El piquete', a: -0.42, b: 0.1, d: 8.0, ancho: 1.5, t: [-1.6, 1.4, -5.4] },
  banda: { texto: 'La banda', a: -1.8, b: 0.16, d: 8.4, ancho: 1.5, t: [13.0, 1.4, 9.0] },
  guardias: { texto: 'Los guardiamarinas', a: -0.85, b: 0.09, d: 6.4, ancho: 1.3, t: [2.0, 1.4, EJE + 2.95] },
  penitentes: { texto: 'El tercio de capirotes', a: 0.1, b: 0.13, d: 12, ancho: 1.3, t: [12, 2.8, -11] },
  capirote: { texto: 'El traje y el hachote', a: 3.62, b: 0.04, d: 2.7, ancho: 1.3, t: [12.8, 1.5, -6.05] },
  reloj: { texto: 'La puerta del Arsenal', a: -0.2, b: 0.02, d: 36, ancho: 1.6, t: [12, 11.6, -15] },
  fachada: { texto: 'La residencia', a: 1.25, b: 0.12, d: 25, ancho: 1.5, t: [-10, 5.4, 2] },
  buque: { texto: 'El buque amarrado', a: -0.5, b: 0.14, d: 26, ancho: 1.5, t: [27, 3.4, 2] },
  ancla: { texto: 'Ancla y cañones', a: -0.45, b: 0.36, d: 7.6, ancho: 1.4, t: [18.9, 0.8, 12] },
  publico: { texto: 'Entre el público', a: 2.85, b: 0.09, d: 5.4, ancho: 1.2, t: [-1.0, 1.75, 9.2] },
};
void atan2; void distancia; void enPoligono;
