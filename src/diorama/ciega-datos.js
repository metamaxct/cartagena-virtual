// La Torre Ciega y la necrópolis del camino de Tarraco, hacia el año 20 d. C. Metros; +x este, +z sur, y = 0 en el camino.
// [D] documentado; [C] calculado sobre la planta de OpenStreetMap o sobre fotos; [H] hipótesis para la maqueta.
import { suave, dia } from './aire.js';
const { sin, abs, max, hypot } = Math;
export const B = [-30, 30, -25, 27], BASE = -7, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]];
export const SOL = [0.62, 0.55, 0.42]; // [H] media mañana: el sol da en la cara de la inscripción
export const CICLO = 120;
export const TORRE = { x: -1, z: 0, a: 5.2, l: 5.5, basa: 0.95, cuerpo: 5.2, cornisa: 0.42, cono: 3.3, r0: 2.25, r1: 1.7 }; // planta [C]; tres hiladas de basa y reticulado [D]; alturas y remate [C, H]
export const ALTO = TORRE.basa + TORRE.cuerpo + TORRE.cornisa + TORRE.cono + TORRE.r1; // con la media esfera de las descripciones antiguas [H]
export const VIA = { x: 12, w: 4.4 }; // [D] camino al pie; [H] distancia
export const FOSA = { x0: -19, x1: -8.5, z0: 9.5, z1: 19, y: -1.55 }; // corte del suelo que se levanta [H]
export const QUEMA = [-19, -9.5]; // pira [H]
export const CALENA = [18.6, 6.2]; // [H] sitio de la tumba: el epitafio apareció en otro lugar
export const LALO = [18.4, -4.6];
export const FAMILIA = { x: 21.6, z: 17.4, w: 9, d: 8 }; // recinto con lechos de piedra [H]
export const TALLER = [4.8, 14.6];
export const TUMBAS = [ // [H] al menos diez monumentos más se veían en el siglo XVI [D]; el lugar y la forma de cada uno son hipótesis
  ['altar', 5.6, -13.4, 0], ['templete', 4.8, -20, 0], ['altar', 5.4, 21.2, 0], ['tumulo', 21.6, -14.2, 0], ['templete', 19.6, -21.4, 1], ['altar', 19.6, 11.2, 1], ['torrecilla', -13.4, -18.6, 0], ['altar', -24.4, 2.4, 0], ['torrecilla', -25, 21, 0], ['tumulo', -11.4, -1.6, 0.62],
];
export const LADO = { altar: [3.4, 2.6], templete: [3.8, 3.8], tumulo: [6.6, 6.6], torrecilla: [3.4, 3.4] };
const N = (x, z) => 0.5 * sin(x * 0.23 + z * 0.13 + 1) + 0.3 * sin(x * 0.51 - z * 0.37) + 0.2 * sin(z * 0.9 + x * 0.6);
export function suelo(x, z) { const d = abs(x - VIA.x); if (d < VIA.w / 2) return 0.1 - 0.02 * d; const k = suave(VIA.w / 2, VIA.w / 2 + 1.1, d); return 0.05 - 0.16 * k * (1 - suave(3.2, 4.6, d)) + suave(3.4, 9, d) * (0.28 + 0.16 * N(x, z)) + 0.9 * suave(-16, -30, x) + 0.5 * suave(-14, -25, z) * suave(9, 4, x); }
export const enFosa = (x, z, m = 0) => x > FOSA.x0 - m && x < FOSA.x1 + m && z > FOSA.z0 - m && z < FOSA.z1 + m;
export function macizo(x, z) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; if (abs(x - TORRE.x) < 3.1 && abs(z - TORRE.z) < 3.2) return ALTO + 0.3;
  for (const [k, a, b, s] of TUMBAS) { const q = LADO[k]; if (abs(x - a) < q[0] / 2 + 0.2 && abs(z - b) < q[1] / 2 + 0.2) return { altar: 4.2, templete: 6.6, tumulo: 5.4 * (s || 1), torrecilla: 7.4 }[k]; } return suelo(x, z) + 0.3;
}
export const vistas = {
  conjunto: { texto: 'La ciudad de los muertos', a: 0.95, b: 0.42, d: 92, t: [0, 1, 1], vertical: { a: 0.8, b: 0.56, d: 190, t: [0, 0, 1] } },
  torre: { texto: 'La Torre Ciega', a: 1.05, b: 0.14, d: 25, ancho: 1.3, t: [-1, 4.7, 0] },
  lapida: { texto: 'La inscripción', a: 1.45, b: 0.1, d: 8.6, ancho: 1.3, t: [1.7, 4.3, 0] },
  reticulado: { texto: 'Piedras del volcán', a: 0.62, b: 0.1, d: 5.6, ancho: 1.2, t: [1.4, 2.4, 2.4] },
  remate: { texto: 'El remate', a: 0.7, b: 0.32, d: 14, ancho: 1.3, t: [-1, 9, 0] },
  camino: { texto: 'El camino de Tarraco', a: 0.1, b: 0.2, d: 26, ancho: 1.35, t: [11.6, 1.4, -3] },
  calena: { texto: 'El epitafio de Calena', a: -1.2, b: 0.16, d: 8, ancho: 1.3, t: [17.9, 1.3, 6.2] },
  lalo: { texto: 'Lalo, setenta y tres años', a: -1.1, b: 0.16, d: 8, ancho: 1.3, t: [18, 1.2, -4.6] },
  banquete: { texto: 'Comer con los muertos', a: -0.72, b: 0.46, d: 13.5, ancho: 1.35, t: [21.6, 0.9, 17.6] },
  taller: { texto: 'El que graba las letras', a: 2.7, b: 0.3, d: 5.4, ancho: 1.25, t: [4.9, 0.95, 14.9] },
  pira: { texto: 'La pira', a: 0.6, b: 0.22, d: 13, ancho: 1.3, t: [-18.8, 1.3, -9.2] },
  fosa: { texto: 'Bajo el suelo', a: 0.35, b: 0.82, d: 16, ancho: 1.35, t: [-13.7, -1.1, 14.4], abre: true },
  urnas: { texto: 'Vidrio, plomo y barro', a: 0.2, b: 0.62, d: 6.6, ancho: 1.3, t: [-15.6, -1.2, 14.8], abre: true },
};
export const luz = dia({ sol: 4.3, tono: 0xffeace, exposicion: 1.34 });
export const silueta = [...contorno.flatMap(([x, z]) => [[x, BASE - 4, z], [x, 3, z]]), [TORRE.x, ALTO, TORRE.z], [-25, 7.5, 21]];
void max; void hypot;
