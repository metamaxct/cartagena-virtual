// El 3 de febrero de 1992 ante la Asamblea Regional: la mañana, la tarde del incendio y el edificio de hoy. Metros; la fachada mira a +z.
// [D] consta en una fuente; [F] visto en fotografías de 1992 y actuales; [H] hipótesis. La huella del edificio sale de OpenStreetMap.
import { suave, dia } from './aire.js';
import { dentro } from './plaza-kit.js';
const { abs, max, min, hypot, PI, sin, cos } = Math;
export const B = [-46, 44, -54, 36], BASE = -4.2, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]], SOL = [-0.55, 0.5, 0.67], CICLO = 150;
// Suelo: explanada, calzada, mediana con árboles, calzada y acera de enfrente
export const Y = 0.15, CALLE = { a: [6.4, 13.2], b: [16.0, 22.8] }, MEDIANA = [13.2, 16.0];
// Cuerpo de atrás, ala que avanza y pabellón de entrada
export const CUERPO = [[-39, -53.6], [27, -53.6], [27, -17.4], [-39, -17.4]], ALA = [[-38, -17.4], [-26, -17.4], [-26, -10.6], [-38, -10.6]], ALTO = { cuerpo: 11.8, ala: 7.4, pab: 16.2 };
// Pabellón: frente curvo. z del borde del balcón para cada x
export const PAB = { w: 12.2, z: -6.6, k: 0.0285, fondo: -17.4, y1: 5.2, y2: 6.6, y3: 9.5, y4: 11.4, y5: 14.4 };
export const frente = (x, d = 0) => PAB.z - d - PAB.k * x * x;
export const PILARES = [[-5.6, -8.2], [5.6, -8.2], [-10.9, -10.8], [10.9, -10.8], [-11, -15.2], [11, -15.2], [-4.2, -12.4], [4.2, -12.4]];
// Planta principal: patio en el centro y salón de sesiones en semicírculo detrás [D que existen; H el sitio exacto]
export const PATIO = [-12, 0, -34, -23], HEMI = { x: 11, z: -47.5, r: 9.5 };
export const ARBOLES = [[-38, 14.6], [-27, 14.6], [-16, 14.6], [-5, 14.6], [6, 14.6], [17, 14.6], [28, 14.6], [39, 14.6], [-40, 3.6], [-24, 3.6], [25, 3.6], [38, 3.6], [-34, 26], [-12, 26], [10, 26], [32, 26]], MASTILES = [[-18.4, 1.6], [-20, 1.6], [-21.6, 1.6]];
export const FAROLAS = [[-13.6, -2.4], [13.6, -2.4], [-32, 24.6], [0, 24.6], [34, 24.6]];
// La tarde: furgones, camión de bomberos, barricada y vehículos quemados [F] tipos; [H] sitios
export const FURGONES = [[23, 7.8, -PI / 2 - 0.04], [30, 7.9, -PI / 2], [37, 7.8, -PI / 2 + 0.05]], CAMION = { x: 14.2, z: 1.7, g: -PI / 2 + 0.05 }, LANZA = [2.6, 3.0], VENTANA = [5, 8.1, -7.4], BARRICADA = [[-23, 9.6], [-24.4, 11.4], [-22.6, 12]], QUEMADO = { x: -31, z: 10.4, g: 1.1 }, CONTENEDORES = [[-26.6, 18.2, 0.4, 1], [-18, 19.4, 1.3, 0], [-36.4, 20.6, 0.1, 0]];
export function estado(t) {
  const u = ((t % CICLO) + CICLO) % CICLO, s = (a, b) => suave(a, b, u), alba = 1 - s(47, 50) + s(145, 149), tarde = s(50.5, 53.5) - s(106, 109), hoy = s(109.5, 112.5) - s(142, 145);
  return { u, alba, tarde, hoy, sano: 1 - s(49.5, 50.5) + s(109, 110), fuego: tarde, noventa: 1 - s(107, 109.5) + s(143, 146) };
}
export const dato = { t: 0 };
export const HORA = { alba: 20, tarde: 76, hoy: 126 };
export const pisa = (x, z) => { if ((z > CALLE.a[0] && z < CALLE.a[1]) || (z > CALLE.b[0] && z < CALLE.b[1])) return 0.01; if (abs(x) < 13.6 && z < -4.6 && z > -17.4) return z < -6.1 ? Y + 0.6 : Y + 0.6 * suave(-4.6, -6.1, z); return Y; };
export const suelo = pisa;
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40;
  if (abs(x) < PAB.w + 3 && z > PAB.fondo && z < frente(min(abs(x), 12)) + 1.6) return PAB.y5 + 4.6; if (dentro(x, z, CUERPO)) return techada ? ALTO.cuerpo + 1.6 : 6.4; if (dentro(x, z, ALA)) return ALTO.ala + 1;
  for (const [a, b] of ARBOLES) if (hypot(x - a, z - b) < 2.6) return 11.5; for (const [a, b] of [...MASTILES, ...FAROLAS]) if (hypot(x - a, z - b) < 0.7) return 10;
  for (const [a, b] of FURGONES) if (abs(x - a) < 3.2 && abs(z - b) < 1.6) return 2.9; if (abs(x - CAMION.x) < 5 && abs(z - CAMION.z) < 2) return 3.9; if (hypot(x - QUEMADO.x, z - QUEMADO.z) < 2.8) return 2.2; for (const [a, b] of CONTENEDORES) if (hypot(x - a, z - b) < 1.6) return 1.9;
  return Y + 0.3;
}
const m = (n, seg) => [HORA[n], CICLO, seg];
export const vistas = {
  conjunto: { texto: 'La Asamblea y el paseo', a: 0.42, b: 0.4, d: 98, t: [-1, 4, -8], momento: m('tarde', 40), vertical: { a: 0.42, b: 0.6, d: 176, t: [-1, 4, -8] } },
  manana: { texto: 'La concentración de la mañana', a: -0.4, b: 0.3, d: 46, ancho: 1.3, t: [-2, 3, -1], momento: m('alba', 36) },
  pancarta: { texto: 'La pancarta', a: 0.12, b: 0.09, d: 11.5, ancho: 1.3, t: [-1.4, 1.9, 0.4], momento: m('alba', 36) },
  monos: { texto: 'Los trabajadores', a: 0.62, b: 0.11, d: 8.4, ancho: 1.3, t: [-8.6, 1.5, -0.4], momento: m('alba', 36) },
  fachada: { texto: 'La fachada', a: 0.0, b: 0.1, d: 21.5, ancho: 1.3, t: [0, 8.6, -8], momento: m('alba', 36) },
  mosaico: { texto: 'El mosaico y la alegoría', a: 0.3, b: 0.05, d: 14, ancho: 1.3, t: [0, 13, -7.4], momento: m('alba', 36) },
  incendio: { texto: 'La tarde: el incendio', a: -0.34, b: 0.13, d: 44, ancho: 1.3, t: [1, 8.4, -8], momento: m('tarde', 44) },
  ventana: { texto: 'La ventana rota', a: 0.42, b: 0.12, d: 13, ancho: 1.3, t: [5.4, 8.2, -8], momento: m('tarde', 44) },
  bomberos: { texto: 'Los bomberos', a: -1.08, b: 0.13, d: 15, ancho: 1.3, t: [5.4, 2.4, 1.2], momento: m('tarde', 44) },
  cordon: { texto: 'El cordón', a: -0.76, b: 0.13, d: 9.5, ancho: 1.3, t: [-15, 1.4, 9.4], momento: m('tarde', 44) },
  barricada: { texto: 'La barricada', a: 0.25, b: 0.2, d: 19, ancho: 1.3, t: [-24.6, 1.6, 11], momento: m('tarde', 44) },
  enfrente: { texto: 'Los que miran', a: 3.22, b: 0.12, d: 12, ancho: 1.3, t: [0.3, 1.8, 28.6], momento: m('tarde', 44) },
  salon: { texto: 'El salón de sesiones', a: 0.5, b: 0.95, d: 31, ancho: 1.3, t: [8, 6, -40], abre: true, momento: m('tarde', 44) },
  hoy: { texto: 'La Asamblea hoy', a: 0.36, b: 0.24, d: 56, ancho: 1.3, t: [0, 5, -6], momento: m('hoy', 26) },
  paseo: { texto: 'Un día cualquiera', a: 0.5, b: 0.12, d: 13, ancho: 1.3, t: [-6, 1.7, -0.6], momento: m('hoy', 26) },
};
export const luz = { ...dia({ sol: 3.9, tono: 0xffe4c0, exposicion: 1.34 }), relleno: [0xcfd6de, 0xa8957a, 1.35], entorno: 0.5 };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 1, z], [x, 9, z]]).concat([[0, 20, -9]]); void max; void sin; void cos;
