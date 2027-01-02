// La Cueva Victoria en corte y en cuatro momentos: cubil de hienas, cueva llena y cerrada, mina en 1891 y excavación de hoy. Metros; x a lo largo del corte, z hacia quien mira (el corte es z = 0), y = 0 en el suelo de las salas.
// [D] consta en una fuente; [H] hipótesis para la maqueta. Los altos son los medidos; la sala larga está acortada.
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, hypot, sqrt } = Math;
export const X0 = -44, X1 = 46, Z0 = -28, Z1 = 0, B = [X0, X1, Z0, Z1], BASE = -6.5, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], SOL = [-0.4, 0.6, 0.7], CICLO = 200;
export const ZR = -17.5; // hasta aquí llega la roca con huecos
export const NIVEL = 8.4; // [D] el suelo primitivo quedó más de ocho metros por encima del de hoy
export const POZO = { x: 4, z: -0.75, r: 1.1 }, REDONDA = { x: -18, r: 11, h: 12.4 }, LARGA = { x0: 9, x1: 34, h: 10, d: 12.5 }; // [D] 10 m de alto y hasta 25 de ancho; [H] largo mostrado
export const ESC = { x0: 32.5, x1: 44.6, y1: 9, z0: -2.1, z1: -0.5 }; // [D] la entrada está unos nueve metros por encima de la cueva
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.17 + 1.7) + 0.3 * sin(x * 0.67 - z * 0.53) + 0.2 * sin(z * 1.13 + x * 0.81 + 2);
const rug = (x, y, z) => 0.34 * sin(x * 0.72 + 1.6 * sin(y * 0.5 + z * 0.4)) + 0.22 * sin(y * 1.5 + z * 1.1 + x * 0.4) + 0.12 * sin(z * 2.9 - x * 2.3 + y * 1.6) + 0.06 * sin(x * 5.1 + y * 4.3) * sin(z * 4.7 + y * 2);
const mezcla = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
// ---------- el cerro ----------
export const CHARCA = { x: 17.5, z: -11.5, r: 3.6, y: 17.1 }; // [H] el bosque tenía charcas [D]; el sitio, no
export function monte(x, z) {
  let y = 1.3 + 15.6 * suave(-43, -19, x) - 7.9 * suave(21, 41, x) + 1.5 * suave(-4, -24, z) * suave(-40, -20, x);
  y += 0.4 * N(x, z) * suave(-42, -34, x) * (1 - 0.7 * llano(x, z)); const c = suave(CHARCA.r + 1.4, CHARCA.r - 1.4, hypot(x - CHARCA.x, z - CHARCA.z)); return y + (CHARCA.y - 0.4 - y) * c;
}
export const PLAZA = { x: 0, z: -11, r: 9.5 }; // [H] rellano de la mina en lo alto
const llano = (x, z) => suave(PLAZA.r + 5, PLAZA.r, hypot((x - 2) / 1.5, z + 8));
// ---------- huecos: negativo en el aire ----------
const caja = (p, c, h, r) => { const q = p.map((v, i) => abs(v - c[i]) - h[i] + r); return hypot(max(q[0], 0), max(q[1], 0), max(q[2], 0)) + min(max(q[0], q[1], q[2]), 0) - r; };
const capsula = (p, a, b, ra, rb) => { const ab = b.map((v, i) => v - a[i]), ap = p.map((v, i) => v - a[i]), t = min(1, max(0, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2))); return hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t) - ra - (rb - ra) * t; };
export function cueva(x, y, z) { // salas, paso y divertículos, con suelo llano
  const p = [x, y, z], g = rug(x, y, z), R = REDONDA, L = LARGA;
  let d = (sqrt(((x - R.x) / R.r) ** 2 + (max(0, y - 2.5) / (R.h - 2.5)) ** 2 + (z / 11.5) ** 2) - 1) * 9.5; // sala Redonda
  { const cx = (L.x0 + L.x1) / 2, a = caja([x, y, z], [cx, 2, 0], [(L.x1 - L.x0) / 2, L.h - 2.6 + 1.1 * sin(x * 0.28 + 0.6), L.d], 3.4); d = mezcla(d, a, 2); } // Victoria I
  d = mezcla(d, capsula(p, [-9, 2.2, -2.4], [11, 2.4, -2.2], 3.1, 3.5), 2.2); // paso entre las dos
  d = mezcla(d, capsula(p, [-27, 3.6, -4], [-32.4, 4.4, -3.4], 2.4, 2.0), 1.4);
  d = mezcla(d, capsula(p, [20, 8.6, -5], [25.5, 12.6, -4.2], 1.7, 0.5), 1.2); d = mezcla(d, capsula(p, [-13, 10.4, -3], [-8, 13.4, -2.2], 1.6, 0.4), 1.2); // chimeneas
  d = mezcla(d, capsula(p, [33, 2, -6], [39.5, 3.4, -5], 2.2, 1.0), 1.2);
  return max(d + g * suave(0.05, 1.2, y), -y);
}
export const boca = (x, y, z) => { const p = [x, y, z]; return max(capsula(p, [-31.5, 4.3, -3.2], [-41.5, 4.6, -2.6], 2.1, 3.4) + 0.5 * rug(x, y, z), 2.3 + 0.25 * sin(x * 0.9 + z) - y - 0.05 * (x + 31)); }; // [H] por dónde entraban las hienas
export const pozo = (x, y, z) => max(hypot(x - POZO.x, z - POZO.z) - POZO.r - 0.05 * sin(y * 2.1 + x * 3), 2 - y);
export const altoEsc = (x) => min(ESC.y1, max(0, (x - ESC.x0) * ESC.y1 / (ESC.x1 - ESC.x0 - 2.4)));
export const escalera = (x, y, z) => { const a = altoEsc(x); return max(ESC.x0 - 1.2 - x, x - X1 - 1, a - y, (y - a - 2.35) * 0.8, ESC.z0 - z, z - 0.5) + 0.06 * sin(x * 2.3 + y * 1.7); };
export const roca = (x, y, z) => max(y - monte(x, z), -cueva(x, y, z), -boca(x, y, z), -pozo(x, y, z), -escalera(x, y, z), z - Z1);
// Suelo que se pisa dentro: baja desde y0 hasta dar con la roca
export const bajo = (x, z, y0 = 3.7) => { if (x < X0 + 2.5) return monte(x, z); let y = y0; while (y > 0 && roca(x, y, z) > 0) y -= 0.05; return max(0, y); };
export const onda = (x, z) => 0.12 * sin(x * 0.9 + z * 0.6) + 0.07 * sin(x * 2.3 - z * 1.9) * min(1, -z);
export const talud = (x, z) => { const u = min(1, max(0, (x + 31.2) / 8.6)), h = 1.9 * (1 - u) ** 1.25; return 0.3 + h * (1 - suave(1.3, 3.1, abs(z + 3.9))) + 0.05 * sin(x * 1.3 + z * 2.1); }; // [H] tierra arrastrada por la boca
export const pisoCubil = (x, z) => { const a = 0.45 + onda(x, z); return x > -22 ? a : x < -30 ? max(a, bajo(x, z)) : max(a, talud(x, z), x < -25 ? bajo(x, z) : 0); };
// Camino de cuatro patas: el cuerpo se inclina con la cuesta y apoya delante y detrás
export const cuesta = (c, pata = 0.5) => { const o = Object.create(c), q = { set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }, alto = (s) => (c.en(s - 0.15, q), q.y) / 3 + (c.en(s, q), q.y) / 3 + (c.en(s + 0.15, q), q.y) / 3; o.en = (s, v) => { const g = c.en(s, v), d = alto(s + pata), e = alto(s - pata); v.y = (d + e) / 2; if (o.g) o.g.rotation.x = -Math.atan2(d - e, 2 * pata); return g; }; return o; };
// Brecha que quedó pegada a techos y paredes [D]; en la Redonda, la repisa del suelo primitivo
export function pegada(x, y, z) {
  const c = cueva(x, y, z); let t = 1.7 * sin(x * 0.31 + 0.9 * sin(z * 0.4) + 1.9) * sin(z * 0.27 + y * 0.42 + 0.2) + 0.5 * sin(x * 0.83 - y * 0.9 + z * 0.6) - 0.35;
  t += 2.6 * suave(5.5, 2.5, hypot(x - 24, (y - 6.2) * 1.3, (z + 11) * 0.5)); // pared rica de Victoria I
  t += 0.5 * Math.tanh(t * 5); // borde con grueso, no en lámina
  if (x < -4) t -= 3.5 * suave(5.6, 7.4, y); // sin láminas sueltas arriba
  const rep = suave(5.6, 7.0, y) * suave(-19.5, -23, x); t = max(t * suave(1.5, 3, y), 4.4 * rep); // repisa
  return max(-c - t - 0.14 * sin(x * 3.1 + y * 2.3) * sin(z * 3.3 + y), c - 0.35, y - NIVEL + 0.06 * sin(x * 1.9 + z), z + 0.04);
}
// ---------- el tiempo ----------
export const estado = (t) => { const u = ((t % CICLO) + CICLO) % CICLO, s = (a, b) => suave(a, b, u), lleno = s(50, 69), vacia = s(83, 91), fin = s(142, 155), cubil = 1 - s(70, 71) + s(198, 198.5);
  return { u, cubil, nivel: 0.45 + (NIVEL - 0.45) * lleno, tapon: 1.5 + 9.5 * lleno, pozo: 20 - 21 * s(80, 84), izq: POZO.x + 9 * (1 - s(83, 84)) - (POZO.x + 20) * vacia - 16 * fin, der: POZO.x - 9 * (1 - s(83, 84)) + (21.5 - POZO.x) * vacia + 20 * fin, esc: 12 - 13 * s(150, 156),
    fieras: 1 - s(48, 50.5) + s(198.5, 199.9), arbol: 1 - s(66, 72) + s(197.5, 199.8), mina: s(80, 83) - s(141, 143.5), cuadrilla: s(90.5, 92) - s(140.5, 142), hoy: s(155, 157.5) - s(194, 196), vuelve: s(196, 199.5) }; };
export const dato = { t: 0, tapada: true }, HORA = { cubil: 12, llena: 73, mina: 98, vacia: 148, hoy: 164 };
// Perfil del frente de trabajo: bancos de unos tres metros; s = −1 a la izquierda, 1 a la derecha
export const banco = (y, z) => 0.55 * y + 0.9 * suave(2.6, 3.0, y) + 0.9 * suave(5.6, 6.0, y) + 0.3 * sin(z * 0.9 + y * 0.8) + 0.16 * sin(z * 2.7 - y * 2.1);
export const suelo = monte; export const pisa = monte;
export function macizo(x, z) { if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 0.6) return -40; return monte(x, min(z, -0.1)) + 0.6; }
const m = (n, seg) => [HORA[n], CICLO, seg];
const v = (texto, a, b, d, t, n, seg, mas = {}) => ({ texto, a, b, d, t, momento: typeof n === 'number' ? [n, CICLO, seg] : m(n, seg), vertical: { a, b: b + 0.06, d: d * 1.75, t, ...mas } });
export const vistas = {
  conjunto: v('El cubil y el monte', -0.2, 0.13, 96, [0, 7.4, -4], 'cubil', 32, { d: 190, b: 0.3 }),
  cubil: v('Las hienas', -0.28, 0.09, 24, [-18.5, 2.6, -4], 6, 38),
  restos: v('Un suelo de huesos', 0.16, 0.14, 21, [17, 1.6, -4], 10, 34),
  monte: v('El mamut', 0.18, 0.1, 30, [-2.5, 18.6, -8], 8, 36),
  monos: v('Los monos de África', -0.16, 0.1, 15, [-12.6, 17.9, -4], 8, 36),
  charca: v('La charca', 0.2, 0.1, 21, [15.5, 18.2, -9], 8, 36),
  llena: v('La cueva se llena', 0.1, 0.12, 88, [0, 6.8, -4], 46, 30, { d: 184, b: 0.3 }),
  mina: v('La mina, 1891', -0.16, 0.15, 92, [0, 8.6, -4], 'mina', 40, { d: 184, b: 0.3 }),
  frente: v('El frente de trabajo', -0.12, 0.1, 24, [17.5, 3, -4], 96, 44),
  pozo: v('El pozo', 0.16, 0.06, 42, [4, 9.6, -2], 94, 46),
  malacate: v('El malacate', 0.3, 0.17, 30, [3, 18.6, -6], 96, 44),
  vacia: v('La cueva vacía', 0.08, 0.1, 80, [0, 6.4, -4], 140, 15, { d: 184, b: 0.3 }),
  hoy: v('La cueva hoy', 0.16, 0.13, 90, [2, 7, -4], 'hoy', 28, { d: 184, b: 0.3 }),
  andamio: v('El andamio', 0.2, 0.09, 21, [22.5, 3.6, -6], 160, 33),
  repisa: v('El suelo de entonces', -0.16, 0.05, 31, [-18, 5.4, -4], 160, 33),
  entrada: v('La entrada', -0.2, 0.16, 26, [36.5, 4.8, -2], 160, 33),
};
export const luz = dia({ sol: 4.2, exposicion: 1.36 });
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 2, z], [x, 21, z]]); void cos;
