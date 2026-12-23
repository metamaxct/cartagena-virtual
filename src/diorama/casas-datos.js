// Cuatro casas con patio y una calle sobre el teatro romano enterrado, hacia el año 1200. Metros; +X es el este y +Z el sur.
// [C] consta en Cartagena: dos manzanas con casas de patio separadas por una calle, encima del teatro. [S] Siyasa (Cieza), según A. Orihuela, Artigrama 22 (2007), pp. 316-317 y 328-329. [H] hipótesis de la maqueta.
const { abs, max, min, hypot, ceil, PI } = Math, H = PI / 2;
export const YS = 2.3, YN = 3.5; // [H] la ladera sube 1,2 m de una fila de casas a la otra
export const medidas = { muro: 0.5, tabique: 0.3, alto: 3.05, terrado: 3.35, puerta: 2.1, corte: 1.1, calle: 2.4, letrina: 0.15 }; // [S] la abertura de la letrina mide unos 15 cm; lo demás es [H]
const M = medidas;
export const contorno = [[-16.8, 15], [15, 15], [15, -13.2], [-16.8, -13.2]];
export const dentro = (x, z, m = 0) => x > -16.8 + m && x < 15 - m && z > -13.2 + m && z < 15 - m;
export const calle = (z) => 2.2 + 1.2 * max(0, min(1, (6.2 - z) / 9));
export const casas = { // [S] entre 33 y 241 m²; salón al norte en todas
  grande: { nombre: 'La casa del pórtico', x0: -15.4, x1: -1.2, z0: -0.6, z1: 12, y: YS, patio: { x0: -11.45, x1: -5.15, z0: 3.05, z1: 8.95 } },
  telar: { nombre: 'La casa del telar', x0: -15.4, x1: -1.2, z0: -10, z1: -0.6, y: YN, patio: { x0: -11.05, x1: -5.35, z0: -6.75, z1: -0.85 } },
  pozo: { nombre: 'La casa del pozo', x0: 1.2, x1: 11.4, z0: 2.2, z1: 12, y: YS, patio: { x0: 5.15, x1: 11.15, z0: 5.35, z1: 9.25 } },
  obra: { nombre: 'La casa en obras', x0: 1.2, x1: 11.4, z0: -10, z1: 2.2, y: YN, patio: { x0: 5.05, x1: 11.15, z0: -6.75, z1: -1.35 } },
};
export const area = (c) => (c.x1 - c.x0) * (c.z1 - c.z0);
// Muros: [eje, desde, hasta, posición, grueso, huecos [desde, hasta, alto], corte]. Con corte, la parte alta se levanta con la cubierta (casa de muñecas)
const g = M.muro, t = M.tabique, P = M.puerta, T = 9;
export const muros = {
  grande: [
    ['x', -15.4, -1.2, -0.35, g, [], 0, 3.9], ['x', -15.4, -1.2, 11.75, g, [], 1], ['z', -0.1, 11.5, -15.15, g, []], ['z', -0.1, 11.5, -1.45, g, [[7.7, 8.8, 2.2], [3.9, 5.2, 2.3]]],
    ['x', -14.9, -1.7, 2.9, t, [[-9.6, -7.0, T]]], ['x', -14.9, -1.7, 9.1, t, [[-9.2, -7.4, T], [-14.0, -13.1, P], [-2.7, -1.95, P]], 1], ['x', -14.9, -11.75, 4.4, t, []], ['x', -14.9, -11.75, 7.55, t, [], 1], ['x', -4.85, -1.7, 6.2, t, [[-3.6, -2.6, P]], 1],
    ['z', 3.05, 11.5, -11.6, t, [[3.2, 4.1, P], [5.3, 6.3, P], [7.75, 8.9, 2.3]]], ['z', 3.05, 11.5, -5.0, t, [[6.5, 7.4, P]]],
  ],
  telar: [
    ['x', -15.4, -1.2, -9.75, g, []], ['z', -9.5, -0.6, -15.15, g, []], ['z', -9.5, -0.6, -1.45, g, [[-5.7, -4.65, 2.2]]],
    ['x', -14.9, -1.7, -6.9, t, [[-9.5, -6.9, T], [-3.0, -2.25, P]]], ['x', -5.05, -1.7, -4.4, t, []],
    ['z', -6.75, -0.6, -11.2, t, [[-5.4, -3.6, 2.5], [-3.3, -1.5, 2.5]], 1], ['z', -6.75, -0.6, -5.2, t, [[-6.65, -5.85, P], [-3.3, -2.3, P]]], ['z', -9.5, -7.05, -4.6, t, []],
  ],
  pozo: [
    ['x', 1.2, 11.4, 2.45, g, [], 0, 3.9], ['x', 1.2, 11.4, 11.75, g, [], 1], ['z', 2.7, 11.5, 1.45, g, [[9.2, 10.25, 2.2]]], ['z', 2.7, 11.5, 11.15, g, []],
    ['x', 1.7, 10.9, 5.2, t, [[7.5, 8.8, T]]], ['x', 1.7, 4.85, 8.3, t, [], 1], ['x', 1.7, 4.85, 10.55, t, [[3.9, 4.65, P]], 1], ['x', 5.15, 10.9, 9.4, t, [[5.5, 7.8, 2.5], [8.2, 10.6, 2.5]], 1],
    ['z', 5.35, 11.5, 5.0, t, [[6.2, 7.1, P], [8.45, 9.15, P]]],
  ],
  obra: [
    ['x', 1.2, 11.4, -9.75, g, []], ['z', -9.5, 2.2, 1.45, g, [[-2.7, -1.65, 2.2]]], ['z', -9.5, -1.2, 11.15, g, []],
    ['x', 1.7, 10.9, -6.9, t, [[7.3, 8.6, T]]], ['x', 1.7, 4.75, -4.4, t, []], ['x', 1.7, 10.9, -1.2, t, [[2.3, 3.05, P], [7.2, 8.2, P]], 1],
    ['z', -6.75, -1.35, 4.9, t, [[-6.2, -5.3, P], [-4.15, -3.35, P]]], ['z', -1.05, 2.2, 3.5, t, [], 1],
  ],
};
// Muro que se está apisonando: la esquina sureste de la casa en obras
export const tajo = { x: 11.15, z0: -1.2, z1: 2.2, y: YN + 1.7, cajon: [-0.9, 1.5], g };
export const pozos = { telar: [-6.3, -1.9], pozo: [10.1, 6.3] }, alberca = { x0: -9.1, x1: -7.5, z0: 4.95, z1: 5.95 }, jardin = { x0: -10.5, x1: -6.1, z0: 5.0, z1: 8.05, hondo: 0.35 }, naranjo = [-8.6, -4.2], amasijo = [8.6, -3.6];
const enMuro = (x, z, m) => { for (const [n, l] of Object.entries(muros)) for (const [e, a, b, c, gr, hs] of l) { const u = e === 'x' ? x : z, v = e === 'x' ? z : x; if (abs(v - c) < gr / 2 + m && u > a - m && u < b + m && !hs.some(([p, q]) => u > p + m && u < q - m)) return n; } return null; };
export { enMuro };
export const enCasa = (x, z, m = 0) => Object.entries(casas).find(([, c]) => x > c.x0 - m && x < c.x1 + m && z > c.z0 - m && z < c.z1 + m)?.[0];
export const enPatio = (x, z, m = 0) => Object.entries(casas).find(([, { patio: p }]) => x > p.x0 + m && x < p.x1 - m && z > p.z0 + m && z < p.z1 - m)?.[0];
export const suelo = (x, z) => { const n = enCasa(x, z); return n ? casas[n].y + 0.03 : calle(z); };
export function macizo(x, z, abierta = {}) {
  if (!dentro(x, z)) return -4; const n = enCasa(x, z, 0.3); if (!n) return calle(z); const c = casas[n];
  if (abierta[n]) return enMuro(x, z, 0.3) ? c.y + M.alto + 0.2 : c.y; if (enPatio(x, z, 0.3)) return c.y;
  return c.y + (n === 'grande' && z < 5 ? 6.6 : 4.4);
}
const sala = (c) => ({ min: [c.x0 + 1, c.y + 0.2, c.z0 + 1], max: [c.x1 - 1, c.y + 2.3, c.z1 - 1], d: 0 });
export const salas = Object.fromEntries(Object.entries(casas).map(([k, c]) => [k, sala(c)]));
export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.52, b: 0.62, d: 54, t: [-0.9, 2.6, 0.9], vertical: { a: -0.6, b: 0.8, d: 96, t: [-0.9, 2.6, 0.9] } },
  calle: { texto: 'La calle', a: 0.05, b: 0.14, d: 11, max: 20, ancho: 1.1, t: [0, 3.8, 5] },
  portico: { texto: 'El patio del pórtico', a: 0.12, b: 0.62, d: 13.5, ancho: 1.6, t: [-8.3, 3.4, 5.2] },
  salon: { texto: 'El salón', a: 0.02, b: 0.5, d: 7.6, ancho: 1.6, t: [-8.3, 3.2, 1.4] },
  cocina: { texto: 'La cocina', a: 0.3, b: 0.82, d: 6.4, ancho: 1.4, t: [-13.3, 3.1, 6.0] },
  zaguan: { texto: 'Zaguán y letrina', a: 0.3, b: 0.95, d: 9, ancho: 1.4, t: [-3.2, 3.0, 8.6] },
  cuadra: { texto: 'La cuadra', a: 0.4, b: 0.85, d: 7.6, ancho: 1.4, t: [-3.2, 3.0, 4.6] },
  algorfa: { texto: 'La algorfa', a: 0.1, b: 0.24, d: 11, ancho: 1.6, t: [-8.3, 6.9, 2.6] },
  taller: { texto: 'El telar', a: 0.95, b: 0.86, d: 8, ancho: 1.5, t: [-13.1, 4.3, -3.6] },
  naranjo: { texto: 'El patio del naranjo', a: -1.0, b: 0.86, d: 12, ancho: 1.6, t: [-8.3, 4.4, -3.8] },
  pozo: { texto: 'El pozo', a: -0.3, b: 0.72, d: 9, ancho: 1.4, t: [8.9, 3.3, 6.8] },
  esparto: { texto: 'El taller del esparto', a: 0.12, b: 0.8, d: 9, ancho: 1.6, t: [8, 3.1, 10.2] },
  obras: { texto: 'La casa en obras', a: 0.35, b: 0.66, d: 14, ancho: 1.6, t: [7.6, 4.4, -3.4] },
  tapial: { texto: 'El tapial', a: 1.2, b: 0.24, d: 8, ancho: 1.4, t: [11.2, 5.7, 0.4] },
  techo: { texto: 'Un techo a medias', a: 0.5, b: 0.5, d: 11, ancho: 1.5, t: [6.4, 6.6, -8.4] },
  huerto: { texto: 'El huerto', a: 1.2, b: 0.36, d: 12, ancho: 1.4, t: [13, 3.6, 6] },
  teatro: { texto: 'El teatro enterrado', a: 0.0, b: 0.06, d: 15, ancho: 1.6, t: [-5.5, 1.1, 15], vertical: { a: 0.0, b: 0.06, d: 17, t: [-8, 1.1, 15] } },
};
export const luz = {
  sol: [0xffe2b0, 3.7], relleno: [0xc6d6ea, 0xd2a070, 0.8], rebote: [0xffdcae, 1.05], entorno: 0.48,
  cielo: { tonos: [[0.88, 0.85, 0.78], [0.32, 0.63, 0.86], [0.08, 0.32, 0.63], [1.1, 1.02, 0.88], [0.74, 0.78, 0.85]] },
};
// ---------- gente ----------
// Quietos: [talla, casa o null, x, z, giro, alto sobre el suelo, mira]
export const puestos = [
  ['a_banco', 'grande', -9.5, 0.55, 0.3, 0.2, [-8.2, 1.3]], ['a_viejo', 'grande', -6.6, 1.5, -1.4, 0, [-8.4, 1.2]], ['d_abuela', 'grande', -10.7, 8.45, 2.6, 0.42, [-8.6, 6.8]], ['d_nina', 'grande', -5.75, 5.6, -1.4, 0, [-8.3, 5.4]], ['d_nino', 'grande', -5.7, 8.0, -2, 0, [-8.3, 5.6]],
  ['a_senora', 'grande', -3.0, 7.2, 2.3, 0, [-1.4, 8.3]], ['a_hombre', 'grande', -1.5, 8.2, -1.5, 0, [-3, 7.2]], ['a_senora', 'grande', -13.5, 10.2, 0.4, 0],
  ['d_abuela', 'telar', -9.9, -6.15, 0.4, 0.42, [-8.6, -4.2]], ['a_senora', 'telar', -12.2, -5.9, 0.4, 0, [-13.2, -4]], ['a_senora', 'telar', -8.8, -8.6, 0.2, 0],
  ['a_trenza', 'pozo', 6.4, 10.9, 2.9, 0.42], ['a_trenza', 'pozo', 7.7, 11.0, 3.3, 0.42], ['a_cantaro', 'pozo', 9.0, 7.0, 1.9, 0, [10.1, 6.3]], ['d_nino', 'pozo', 5.7, 7.7, 0.8, 0, [8.5, 8.6]], ['a_viejo', 'pozo', 7.0, 4.0, 1.2, 0, [8.6, 4.4]],
  ['a_peon', 'obra', 9.9, -2.4, -2.2, 0, [8.6, -3.6]], ['a_hombre', 'obra', 6.1, -2.2, 0.9, 0, [8.6, -3.4]], ['a_viejo', 'obra', 9.6, 0.5, 1.4, 0, [11, 0.6]],
  ['a_hombre', null, 3.6, 14.5, 1.4, 0, [4.6, 14.5]], ['a_viejo', null, 4.6, 14.5, -1.5, 0, [3.6, 14.5]], ['a_senora', null, -9.6, 13.7, 1.2, 0, [-8.6, 13.9]], ['a_senora', null, -8.5, 13.9, -1.7, 0, [-9.6, 13.7]], ['a_peon', null, 13.4, 3.0, 2.6, 0],
];
// Personajes: nombre → [casa, x, z, giro, alto]
export const oficios = {
  muele: ['grande', -13.4, 6.14, 0, 0.3], amasa: ['grande', -13.5, 4.94, 0, 0], laud: ['grande', -7.3, 0.6, -0.5, 0.42], teje: ['telar', -13.6, -3.3, PI, 0.42], hila: ['telar', -6.4, -6.2, -0.3, 0.42], hila2: ['telar', -12.0, -1.3, -2.2, 0.42], tiende: ['telar', -9.6, -1.75, PI, 0],
  saca: ['pozo', 10.0, 7.2, PI, 0], barre: ['pozo', 6.9, 8.3, 1.2, 0], maja: ['pozo', 9.7, 10.6, 3.0, 0.42], amasaBarro: ['obra', 7.1, -4.3, 1.1, 0],
};
export const rutas = { // recorridos por la calle y por los patios
  calle: [[0.8, 14.3], [0.78, 9], [0.78, 2], [0.78, -6], [0.7, -12.6]], sur: [[-15.9, 12.85], [-6, 12.75], [4, 12.75], [14.2, 12.7]], recua: [[14.2, 13.75], [3, 13.6], [0.8, 12.6], [-0.35, 10.6], [-0.4, 0], [-0.4, -11.4]],
  sirve: [[-12.4, 5.85], [-11.6, 5.8], [-11.05, 5.4], [-10.9, 3.9], [-9.4, 3.75], [-8.9, 2.9], [-8.9, 2.2]], agua: [[8.9, 8.6], [5.6, 6.65], [4.4, 6.65], [3.2, 6.8]], corre: [[-10.4, -5.6], [-10.5, -2.7], [-7.6, -2.6], [-6.8, -3.4], [-6.2, -5.2], [-8.6, -5.75]],
};
export const tendedero = { x0: -11.05, x1: -7.35, z: -2.06, alto: 1.78 };
export const estorbos = [[-7.35, -2.06, 0.12], [...naranjo, 0.75], [...pozos.telar, 0.6], [...pozos.pozo, 0.6], [...amasijo, 1.0]];
const seg = (x, z, [a, b], [c, d]) => { const L = (c - a) ** 2 + (d - b) ** 2 || 1, k = max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / L)); return hypot(x - a - k * (c - a), z - b - k * (d - b)); };
export const distancia = (x, z, r) => { let d = 99; for (let i = 1; i < r.length; i++) d = min(d, seg(x, z, r[i - 1], r[i])); return d; };
export const libre = (x, z) => dentro(x, z) && !enMuro(x, z, 0) && !estorbos.some(([a, b, r]) => hypot(x - a, z - b) < r);
export const ida = (r, s = 0.12) => { const o = []; for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / s); for (let k = 0; k < n; k++) o.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); } o.push(r.at(-1)); return o; };
