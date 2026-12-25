// La Cueva de los Aviones hace unos 115.000 años: el abrigo, la playa, la plataforma de marisqueo y el acantilado. Metros; +z hacia el mar.
// [D] consta en una fuente; [H] hipótesis. [H] La forma del abrigo, sus medidas y la costa de alrededor son aproximadas.
import { dia } from './aire.js';
import { BP, suelo, roca, alto, enCueva, cima, frente, CUEVA, LUMBRE, PLATAFORMA, VIEJA, POZAS } from './aviones-roca.js';
const { max, abs, hypot } = Math;
export { BP, suelo, CUEVA, LUMBRE, PLATAFORMA, VIEJA, POZAS, enCueva, cima };
export const BASE = -8, contorno = [[BP[0], BP[2]], [BP[1], BP[2]], [BP[1], BP[3]], [BP[0], BP[3]]], B = BP, SOL = [0.42, 0.42, 0.66], CICLO = 150;
// Altura a la que se pisa: la roca si asoma, la arena o el suelo de la cueva si no
export function pisa(x, z) { const s = alto(x, z); if (enCueva(x, z, 0.2)) return s; let y = z < 1.5 ? 15 : 4; while (y > s && roca([x, y, z]) > 0) y -= 0.12; if (y <= s) return s; let a = y, b = y + 0.12; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (roca([x, m, z]) > 0) b = m; else a = m; } return a; }
export const PINTURA = { x: 2.5, z: -3.0 }, LOSA = { x: 4.1, z: -3.5 }, BOLSA = { x: 1.0, z: -5.6 }, TALLER = { x: -4.7, z: -4.4 };
export const GENTE = { marisca: [10.3, 13.0], marisca2: [16.4, 13.4], zurron: [12.6, 11.9], mira: [3.4, 7.4], nino: [-2.2, 6.6], nina: [-1.1, 6.2], vigia: [11.5, -3.8] };
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40;
  if (enCueva(x, z, -0.3) && (z > -5 || !techada)) return suelo(x, z) + 0.35; if (!techada && abs(x) < 7.6 && z > -8.8) return max(3.4, suelo(x, z) + 0.4);
  return z < frente(x, 4) + 0.4 ? cima(x, z) + 1.6 : max(0, alto(x, z)) + 0.35 + (hypot(x + 19, z - 14) < 2.4 ? 1.2 : 0);
}
export const vistas = {
  conjunto: { texto: 'El abrigo junto al mar', a: 0.3, b: 0.34, d: 62, t: [0, 3.4, 2], vertical: { a: 0.32, b: 0.46, d: 118, t: [0, 3, 4] } },
  cueva: { texto: 'La boca de la cueva', a: 0.12, b: 0.13, d: 21, ancho: 1.3, t: [0, 3.0, -2] },
  dentro: { texto: 'Dentro del abrigo', a: 0.2, b: 0.62, d: 19, ancho: 1.2, t: [0, 1.6, -3.6], abre: true },
  lumbre: { texto: 'Alrededor del fuego', a: 0.42, b: 0.24, d: 6.4, ancho: 1.1, t: [LUMBRE.x - 0.1, 1.95, LUMBRE.z - 0.3] },
  comida: { texto: 'Lapas y caracolillos', a: 0.7, b: 0.5, d: 3.4, ancho: 1, t: [LUMBRE.x + 0.5, 1.5, LUMBRE.z - 0.5] },
  marisqueo: { texto: 'El marisqueo', a: 0.75, b: 0.3, d: 13, ancho: 1.3, t: [13, 1.0, 11.8] },
  lapas: { texto: 'Lapas en la roca', a: 0.55, b: 0.42, d: 4.4, ancho: 1, t: [10.6, 0.9, 13.0] },
  orilla: { texto: 'Buscar conchas en la arena', a: 0.5, b: 0.22, d: 8.5, ancho: 1.2, t: [0.6, 0.9, 6.9] },
  agujero: { texto: 'El mar por un agujero', a: -0.55, b: 0.06, d: 3.2, ancho: 1, t: [3.4, 1.55, 7.45] },
  colgantes: { texto: 'Las conchas agujereadas', a: -0.42, b: 0.1, d: 2.7, ancho: 1, t: [PINTURA.x - 0.05, 2.25, PINTURA.z + 0.3] },
  pintura: { texto: 'Pintar la piel', a: -0.8, b: 0.14, d: 3.4, ancho: 1, t: [PINTURA.x - 0.1, 2.05, PINTURA.z + 0.35] },
  mezcla: { texto: 'Rojo con brillo', a: 0.2, b: 0.62, d: 2.7, ancho: 1, t: [LOSA.x, 1.6, LOSA.z + 0.5] },
  bolsa: { texto: 'La bolsa amarilla', a: -0.05, b: 0.42, d: 3.0, ancho: 1, t: [BOLSA.x + 0.2, 1.75, BOLSA.z + 0.4], abre: true },
  taller: { texto: 'Tallar la piedra', a: 0.55, b: 0.34, d: 4.4, ancho: 1, t: [TALLER.x + 0.2, 2.0, TALLER.z + 0.3], abre: true },
  playa: { texto: 'La playa fósil', a: -0.35, b: 0.3, d: 9.5, ancho: 1.2, t: [VIEJA.x, 0.9, VIEJA.z + 0.6] },
  caballos: { texto: 'Caballos en lo alto', a: 0.5, b: 0.3, d: 21, ancho: 1.3, t: [-13, 11.4, -11.5] },
};
export const luz = { ...dia({ sol: 4.2, tono: 0xffdfb6, exposicion: 1.32 }), relleno: [0xccd4da, 0xb09470, 1.45], entorno: 0.52 };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 3, z], [x, 5, z]]).concat([[0, 14, -16], [-20, 14, -16], [20, 13, -16]]);
