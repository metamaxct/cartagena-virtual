// El Hospital de Marina en el otoño de 1785, el año de las fiebres. Metros; +z hacia el puerto, +x hacia levante. Segunda peana: la orilla del Almarjal, al norte de la ciudad.
// [D] consta en una fuente; [F] visto en fotografías o en el plano actual; [H] hipótesis.
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, hypot, floor } = Math;
export const BM = [-84, 84, -54, 82], BASE = -17, rect = ([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(BM);
export const BL = [-32, 32, -116, -76], BASEB = -7, contornoB = rect(BL); // [H] el Almarjal quedaba más lejos; aquí se acerca
export const B = [-84, 84, -116, 82]; // todo junto
export const SOL = [0.46, 0.6, 0.62], CICLO = 100;
// [F] huella de 137 × 86,5 m y patios de 46,5 × 37 m, del plano actual; [D] tres plantas, unos 20 m, siete arcos por lado
export const E = { x: 68.5, z: 43.25, px0: 7.35, px1: 53.8, pz: 18.5, piso: 5.2, alto: 15.6, pend: 0.36 }, P3 = 10.4;
export const MURALLA = { z: 60, alto: 1.3, mar: -9 }; // [D] muralla de Carlos III; [H] distancia al hospital
export const ALMA = { muro: -77.8, agua: -91 };
const N = (x, z) => 0.5 * sin(x * 0.21 + z * 0.13) + 0.3 * sin(x * 0.47 - z * 0.39 + 1) + 0.2 * sin(z * 0.9 + x * 0.6);
const cerro = (x, z) => 13 * suave(-70, -88, x) * suave(66, 44, z) * (0.8 + 0.2 * sin(z * 0.1)); // [F] arranque del monte de la Concepción
export function suelo(x, z) {
  if (z < -72) { const orilla = ALMA.agua + 0.9 * sin(x * 0.23) + 0.6 * sin(x * 0.61 + 1); return z > orilla ? 0.02 * N(x, z) - 0.5 * suave(orilla + 3, orilla, z) : -0.5 - 1.1 * suave(orilla, orilla - 12, z) + 0.25 * max(0, N(x * 1.6, z * 1.9)) * suave(orilla - 2, orilla - 8, z); }
  if (z > MURALLA.z + 1.1) return MURALLA.mar + 1.6 - 5.2 * suave(MURALLA.z + 2, 76, z + 1.4 * N(x, z)) + 0.8 * abs(N(x * 2.3, z * 2)) * suave(76, 64, z);
  return max(cerro(x, z), 0) + (abs(x) > E.x + 1 || abs(z) > E.z + 1 ? 0.03 * N(x * 2, z * 2) : 0);
}
export const enPatio = (x, z) => abs(z) < E.pz && abs(x) > E.px0 && abs(x) < E.px1;
export function tejado(x, z) { const X = abs(x), Z = abs(z); let d; if (Z > E.pz) d = min(E.z - Z, Z - E.pz, 99, E.x - X); else d = X > E.px1 ? min(E.x - X, X - E.px1) : X < E.px0 ? E.px0 - X : -1; if (Z > E.pz && Z - E.pz < 7.35 && (X > E.px1 || X < E.px0)) d = max(d, X < E.px0 ? E.px0 - X : min(E.x - X, X - E.px1)); return E.alto + E.pend * max(0, d); }
export function macizo(x, z, techada = true) {
  const m = 0.6; if (x < BM[0] - 1 || x > BM[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; if (z < BL[3] && z > BL[2] - 1) return abs(x) < 33 ? (z > ALMA.muro - 1.4 && z < ALMA.muro + 1.4 ? 7.8 : 0.4) : -40; if (z < BM[2]) return 0.4;
  if (abs(x) < E.x + m && abs(z) < E.z + m && !(enPatio(x + (x > 0 ? 0 : 0), z) && abs(z) < E.pz - m && abs(x) > E.px0 + m && abs(x) < E.px1 - m)) return techada ? tejado(min(E.x, max(-E.x, x)), min(E.z, max(-E.z, z))) + 1.2 : (() => { const X = abs(x), Z = abs(z), cerca = (v, w) => abs(v - w) < 0.9; return cerca(X, E.x) || cerca(Z, E.z) || cerca(Z, E.pz) || (cerca(X, E.px1) || cerca(X, E.px0)) && Z < E.pz + 1 ? E.alto + 0.4 : P3 + 1.6; })();
  if (abs(z - MURALLA.z) < 2.4) return 2.6; return suelo(x, z) + 0.4;
}
export const vistas = {
  conjunto: { texto: 'El hospital y la muralla', a: 0.5, b: 0.46, d: 178, t: [0, 0, 8], vertical: { a: 0.5, b: 0.56, d: 330, t: [0, 0, 4] } },
  fachada: { texto: 'La fachada del mar', a: 0.3, b: 0.12, d: 74, t: [6, 6.5, 48] },
  puerta: { texto: 'La puerta principal', a: 0.35, b: 0.12, d: 21, ancho: 1.3, t: [0, 3, 44] },
  patio: { texto: 'Un patio de siete arcos', a: 0.2, b: 0.78, d: 54, ancho: 1.3, t: [30.6, 3, -1] },
  botica: { texto: 'La botica', a: 0.1, b: 0.16, d: 10.5, ancho: 1.3, t: [30.4, 1.7, -17.6] },
  salas: { texto: 'Las grandes salas', a: 0.75, b: 0.72, d: 62, ancho: 1.3, t: [18, 10, 30], abre: true },
  camas: { texto: 'Fiebre a tres días', a: 0.55, b: 0.3, d: 7.4, ancho: 1.2, t: [23.6, 11.3, 24.4], abre: true },
  escalera: { texto: 'La gran escalera', a: 0.35, b: 0.66, d: 25, ancho: 1.3, t: [0, 9, 27], abre: true },
  carro: { texto: 'Llegan más enfermos', a: -0.6, b: 0.2, d: 14, ancho: 1.3, t: [-15, 1.4, 50.5] },
  garita: { texto: 'De guardia en la muralla', a: 2.45, b: 0.2, d: 17, ancho: 1.3, t: [36, 2, 58.6] },
  almarjal: { texto: 'El Almarjal', a: 2.6, b: 0.3, d: 50, ancho: 1.3, t: [0, 0.5, -92] },
  informe: { texto: 'El informe', a: 2.5, b: 0.18, d: 10.5, ancho: 1.3, t: [-4.4, 1.3, -88] },
};
export const luz = { ...dia({ sol: 4.3, tono: 0xffe6c2, exposicion: 1.32 }), relleno: [0xcfd4d6, 0xa8906c, 1.3], entorno: 0.48 };
export const silueta = [...contorno.flatMap(([x, z]) => [[x, BASE - 4, z], [x, 4, z]]), ...contornoB.flatMap(([x, z]) => [[x, BASEB - 4, z], [x, 6, z]]), [E.x, 18, E.z], [-E.x, 18, E.z], [E.x, 18, -E.z], [-E.x, 18, -E.z]]; void cos; void hypot; void floor;
