// Plaza de San Francisco, hoy y en cuatro momentos anteriores. Metros; +x hacia el nordeste, +z hacia el sudeste; −z es el lado de la Casa Maestre.
// [F] visto en fotografías; [D] documentado; [H] hipótesis. Las huellas de los edificios y la posición de los árboles salen de OpenStreetMap y del plano del juego.
import { suave, dia } from './aire.js';
import { PLANTAS } from './sanfrancisco-planta.js';
const { sin, abs, hypot, max, min } = Math;
export { PLANTAS };
export const B = [-62, 60, -44, 42], BASE = -6.6, FORO = -3.4, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]];
export const SOL = [0.42, 0.62, 0.66], CICLO = 180;
export const PLAZA = [[-54.9, -28.8], [-38.3, -24.6], [2.3, -26.5], [45.6, -28.4], [50.7, -23.1], [51.5, 3.6], [51.8, 19], [49.2, 34.7], [30.7, 33.4], [-4.4, 29.5], [-27.8, 27], [-51, 22.7], [-49.1, 3], [-57.2, 2.4], [-55.2, -16.7]];
export const FICUS = [{ x: -33.7, z: -8.4, h: 17.4, r: 11.7, f: 0.4 }, { x: -33.6, z: 10, h: 15.3, r: 10.1, f: 1.3 }, { x: -1.8, z: -16.5, h: 16.8, r: 11.3, f: 2.2 }, { x: 9.3, z: -9.9, h: 17.9, r: 11.5, f: 0.9 }];
export const PALMAS = [[-47, -5.3, 10.5], [-32, 19.6, 8.5], [-20.6, 17.3, 9.2], [-3.1, 18.1, 10.2], [11.7, 18.6, 10.8], [29.2, 21.7, 10.7], [43.6, 10.6, 9.9], [39.3, -6.1, 10.3], [38.7, -17.3, 8.6]], PINO = [-42.6, 13.2];
export const MAIQUEZ = [-27.4, 2.1], CENTRO = [2, -1], AUGUSTO = [36, 15.2], QUIOSCO = [[15.1, -12.8], [12, -11.4], [13, -9.3], [11.4, -6.8], [8.2, -6.5], [8, -3], [14, -2.4], [17.3, -4.6], [19.2, -5], [19.4, -6.8], [21.4, -7.2], [21.7, -9.2], [17.6, -11.2], [16.2, -10.6]];
export const TRAZAS = [[[-24, -13.5], [36.1, -13.5]], [[-24.1, 6.9], [36.1, 6.9]], [[-23.7, 21.1], [35.9, 21.1]], [[-19.1, -16], [-18.9, 22.8]], [[4.4, -16], [4.2, 22.5]], [[28.1, -16], [28.4, 19.6]], [[43, -15.2], [43.2, 21.1]], [[45.2, 7.9], [45.2, 24.4]], [[36.8, 8.1], [53.9, 8.2]]];
export const TERRAZAS = [[-14, 13], [-10.6, 15], [-14.4, 17.4], [-9.6, 19.6], [18, 14], [21.6, 16.4], [18.4, 18.6], [23.4, 12.4], [24, -4], [27.4, -6.4], [24.4, -9.4], [28.4, -1.6]], BANCOS = [[-44.2, -9.2, 0], [-20, -12.6, 0], [-13, -4, 1.57], [24.7, -17.9, 0], [32, -19.4, 0], [42.9, 3, -1.57], [30, 6, 3.14], [4, 9.6, 3.14], [-22.6, -3.4, 1.57]];
export const TORRES = [[-20, -21], [21, -21.6], [33, 2]];
// Presencia de cada capa a lo largo del ciclo: hoy → foro → convento → jardín → 1927 → hoy
// El guion de las épocas va en un reloj de 150 s; aquí se estiran los ratos en que cada una está completa
const PASO = [[0, 0], [66.5, 66.5], [88, 78], [97, 87], [117, 98], [123.5, 104.5], [143, 118.5], [150.5, 126], [170, 141], [179, 150], [180, 150]];
const guion = (v) => { let i = 1; while (i < PASO.length - 1 && PASO[i][0] < v) i++; const [a, b] = [PASO[i - 1], PASO[i]]; return a[1] + ((b[1] - a[1]) * (v - a[0])) / (b[0] - a[0]); };
export function estado(t) {
  const u = guion(((t % CICLO) + CICLO) % CICLO), s = (a, b) => suave(a, b, u), hoy = 1 - s(60, 63) + s(146, 149.5), foro = s(63.5, 66.5) - s(78, 81), conv = s(84, 87) - s(98, 101), jardin = s(101.5, 104.5) - s(142, 145);
  return { u, hoy, foro, conv, jardin, neutro: 0.62 * s(83.5, 86.5) + 0.38 * s(100, 103) - s(143, 146), lado: 0.62 * s(83.5, 86.5) + 0.38 * s(100, 103) - s(118.5, 121.5), maestre: 1 - s(60, 63) + s(121.5, 125), maiquez: s(123, 126) - s(141, 144), suelo: 1 - s(60.5, 63.5) + s(81, 84) };
}
export const HORA = { hoy: 8, foro: 67, conv: 97.5, jardin: 124, maiquez: 151 };
export const neutros = ['n1', 'n2', 'n3', 'n4', 'ne', 'e1', 'e2', 'e3', 'e4', 's1', 's2', 's3', 'moderno', 'o1', 'o2', 'o3', 'gorguera', 'latorre'];
export const alto = { maestre: 16.6, gorguera: 15.6, latorre: 15.4, n1: 17.4, n2: 20.4, n3: 17.2, n4: 11.6, ne: 16.4, e1: 14.6, e2: 11, e3: 14, e4: 14.6, s1: 14, s2: 14.4, s3: 17, moderno: 23.6, o1: 11, o2: 16.8, o3: 12 };
const en = (x, z, p) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
export const pisa = () => 0, pisaForo = () => FORO;
// Bajo las copas se pasa: solo cuentan los troncos
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; for (const [k, p] of Object.entries(PLANTAS)) if (en(x, z, p)) return alto[k] + (k === 'maestre' ? 2.4 : 1.4);
  for (const f of FICUS) { const d = hypot(x - f.x, z - f.z); if (d < 1.5) return 9; } void techada; if (en(x, z, QUIOSCO)) return 3.8; for (const [a, b, h] of PALMAS) if (hypot(x - a, z - b) < 0.6) return h + 2; if (hypot(x - MAIQUEZ[0], z - MAIQUEZ[1]) < 1.6) return 5.6; if (hypot(x - AUGUSTO[0], z - AUGUSTO[1]) < 0.9) return 3.6; return 0.25;
}
const m = (n, seg) => [HORA[n], CICLO, seg];
export const vistas = {
  conjunto: { texto: 'La plaza hoy', a: 0.42, b: 0.8, d: 116, t: [0, 1, 1], momento: m('hoy', 48), vertical: { a: 0.42, b: 0.88, d: 190, t: [-1, 2, -2] } },
  maestre: { texto: 'La Casa Maestre', a: -0.42, b: 0.12, d: 31, max: 42, ancho: 1.3, t: [-9.3, 9, -26], abre: true, momento: m('hoy', 48) },
  copete: { texto: 'Copete y mirador', a: 0.3, b: 0.12, d: 13, ancho: 1.3, t: [-9.3, 17, -26], abre: true, momento: m('hoy', 48) },
  gorguera: { texto: 'La Casa Gorguera', a: 0.25, b: 0.16, d: 27, max: 36, ancho: 1.3, t: [-29, 7.5, -25], abre: true, momento: m('hoy', 48) },
  latorre: { texto: 'Los Almacenes Latorre', a: 1.35, b: 0.2, d: 30, max: 42, ancho: 1.3, t: [-50, 7, 11], abre: true, momento: m('hoy', 48) },
  maiquez: { texto: 'Isidoro Máiquez', a: 0.45, b: 0.1, d: 11, ancho: 1.3, t: [-27.4, 3.5, 2.1], momento: m('hoy', 48) },
  augusto: { texto: 'El Augusto', a: 0.35, b: 0.12, d: 7, ancho: 1.3, t: [36, 1.9, 15.2], momento: m('hoy', 48) },
  ficus: { texto: 'Bajo los ficus', a: 0.75, b: 0.13, d: 21, max: 25, ancho: 1.35, t: [-32, 4, -5], momento: m('hoy', 48) },
  norte: { texto: 'El frente norte', a: -0.2, b: 0.2, d: 40, ancho: 1.3, t: [24, 8, -27], abre: true, momento: m('hoy', 48) },
  terraza: { texto: 'Quiosco y terrazas', a: 0.9, b: 0.22, d: 20, ancho: 1.3, t: [18, 1.8, -6], abre: true, momento: m('hoy', 48) },
  foro: { texto: 'El foro romano', a: 0.42, b: 0.8, d: 92, ancho: 1.25, t: [2, -2, -6], abre: true, momento: m('foro', 9), vertical: { a: 0.36, b: 0.62, d: 160, t: [4, -2, -4] } },
  convento: { texto: 'El convento de San Francisco', a: -0.55, b: 0.62, d: 92, ancho: 1.25, t: [-1, 2, 0], abre: true, momento: m('conv', 9) },
  jardin: { texto: 'El jardín de 1900', a: 0.3, b: 0.48, d: 82, ancho: 1.25, t: [0, 1, 0], abre: true, momento: m('jardin', 12) },
  estreno: { texto: '1927: Máiquez en el centro', a: 0.55, b: 0.26, d: 26, ancho: 1.3, t: [2, 2, -1], abre: true, momento: m('maiquez', 12) },
};
export const luz = { ...dia({ sol: 4.5, tono: 0xffe8c8, exposicion: 1.3 }), relleno: [0xd4d8dc, 0xb0946c, 1.3], entorno: 0.45 };
export const silueta = [...contorno.flatMap(([x, z]) => [[x, BASE - 2, z], [x, 12, z]]), [0, 18, -10], [-10, 24, 34]]; void sin; void abs; void max; void min;
