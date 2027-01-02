// La calle del Carmen la noche del 29 de septiembre de 1919. Metros; x a lo largo de la calle, con la plaza de España a la izquierda; la iglesia mira a +z.
// [D] consta; [M] medido en el plano actual; [H] hipótesis. Aquí la calle está recortada: entre la entrada, donde volcó el tranvía, y la iglesia hay unos 260 m.
import { rectangulo } from './aire.js';
const { PI, max, abs } = Math;
export const B = [-38, 34, -20, 6.5], BP = B, BASE = -3.2, contorno = rectangulo(...B), CICLO = 90, FACHADA = -6, VIA = 0.6;
export const AGUA = 1.85; // [D] 1,85 m sobre la acera ante los números 84 y 86; 0,80-0,90 m en la plaza de España
export const SOL = [0.35, 0.78, 0.52]; // [H] claridad del cielo cuando abre la tormenta
export const hora = (t) => ((t % CICLO) + CICLO) % CICLO;
export const llueve = (t) => { const u = hora(t); return u < 26 ? 1 : u < 44 ? 1 - (u - 26) / 18 : u > 84 ? (u - 84) / 6 : 0; };
const acera = (x, z) => (x > -24.4 && z < FACHADA + 1.9) || z > 4.9;
export const suelo = (x, z) => (1.0 * (B[1] - x)) / 72 + (acera(x, z) ? 0.14 : 0); // [D] la calle baja de la plaza al centro; el agua es horizontal
// Casas [H]: alturas y balcones de las calles de entonces. hs, alturas de planta; n, huecos por planta
const casa = (n, x0, x1, vanos, hs, mas) => ({ n, x0, x1, N: vanos, hs, y0: suelo((x0 + x1) / 2, -5), ...mas });
export const CASAS = [
  casa('esquina', -24, -15, 3, [4.2, 3.6, 3.4], { E: { pl: ['b'], c: 0xe2c08c, remate: 'cornisa', copete: 'rf', bajo: { c: 0xd8c8a8, puertas: [1] } } }),
  casa('miradores', -15, -6, 3, [4.4, 3.7, 3.5, 3.2], { E: { pl: ['mbm', 'mbm', 'b'], c: 0xb9c4ae, remate: 'balaustrada', fajas: true, bajo: { c: 0xcfc6b0, arco: 0.3, puertas: [1] } } }),
  casa('rosada', -6, 5.6, 4, [4.1, 3.5, 3.2], { E: { pl: ['b'], c: 0xd9a78c, remate: 'alero', cerco: true, bajo: { c: 0xd8cbb4, puertas: [0, 2] } } }),
  casa('azul', 20.4, 28.4, 3, [4.3, 3.6, 3.4], { E: { pl: ['bmb', 'b'], c: 0xa9b8bf, remate: 'cornisa', copete: 'fr', bajo: { c: 0xd2c8b4, puertas: [0] } } }),
  casa('cal', 28.4, B[1], 2, [4.0, 3.4, 3.2], { E: { pl: ['b'], c: 0xe6dcc4, remate: 'alero', bajo: { c: 0xcbbfa6, puertas: [1] } } }),
];
export const alto = (c) => c.hs.reduce((a, b) => a + b, 0), VUELO = 0.85;
export const IGLESIA = { x0: 5.6, x1: 20.4, W: 14.8, H: 15.6, y0: suelo(13, -5) }; // [M] 14,8 m de fachada
// Suelo del balcón (planta f desde 1, hueco i desde la izquierda): [x, y, z]
export const balcon = (n, f, i) => { const c = CASAS.find((q) => q.n === n), w = (c.x1 - c.x0) / c.N; return [c.x0 + (i + 0.5) * w, c.y0 + c.hs.slice(0, f).reduce((a, b) => a + b, 0) + 0.1, FACHADA + 0.45]; };
export const TRANVIA = { x: -28.9, z: 0.2 }, POSTES = [-20, 20]; // [D] postes cada 40 m
// Barcas: la que va y viene, y las paradas bajo un balcón, ante la iglesia y junto al tranvía
export const RUTA = [[-17, 3.9], [2, 3.9], [22, 3.9], [27.5, 2.6], [22, 0.9], [2, 0.9], [-15, 1.2], [-20, 2.6]];
export const BARCAS = [{ n: 'ronda', v: 0.72, L: 5 }, { n: 'balcon', x: -4.55, z: -3.5, yaw: PI / 2, L: 4.6 }, { n: 'iglesia', x: 9.2, z: -4.0, yaw: PI / 2 + 0.1, L: 4.6 }, { n: 'auxilio', x: -22.6, z: 2.5, yaw: -2.2, L: 5 }];
export const dato = { t: 0, ronda: [0, 0] };
export function macizo(x, z, techada) {
  if (z < FACHADA + 0.05) { if (x < -24) return 2.2; if (x > IGLESIA.x0 && x < IGLESIA.x1) return z > -7.2 ? IGLESIA.H + 4 : 15.2; const c = CASAS.find((q) => x >= q.x0 && x <= q.x1); return c ? c.y0 + alto(c) + 2.6 : 0; }
  if (z < FACHADA + 0.95 && x > -24) { const c = CASAS.find((q) => x >= q.x0 && x <= q.x1); if (c) return c.y0 + alto(c) + 0.4; }
  if (abs(x - TRANVIA.x) < 4.5 && abs(z - TRANVIA.z) < 2) return 3.2; return max(techada ? AGUA : 0, suelo(x, z));
}
const A0 = true;
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.3, b: 0.42, d: 74, t: [-2, 3.5, -5], vertical: { a: 0.34, b: 0.6, d: 128, t: [-2, 2, -5] } },
  calle: { texto: 'La calle, un río', a: -0.95, b: 0.2, d: 30, ancho: 1.4, t: [4, 4, -3.5] },
  tranvia: { texto: 'El tranvía volcado', a: -0.5, b: 0.26, d: 17, ancho: 1.4, t: [-27.4, 2.2, -0.4] },
  iglesia: { texto: 'La iglesia del Carmen', a: 0.22, b: 0.1, d: 31, ancho: 1.1, t: [12.4, 8.6, -6] },
  campana: { texto: 'La campana', a: -0.4, b: 0.02, d: 11, ancho: 1.1, t: [13, 17.3, -6.4] },
  barca: { texto: 'La barca', ancla: 'ronda', a: 0.5, b: 0.24, d: 12, ancho: 1.4, t: [0, 2.6, 0] },
  balcon: { texto: 'Desde los balcones', a: -0.42, b: 0.14, d: 14, ancho: 1.3, t: [-4.4, 4.9, -5.2] },
  miradores: { texto: 'Los vecinos', a: 0.45, b: 0.06, d: 17, ancho: 1.2, t: [-11, 8.4, -5.6] },
  corte: { texto: 'Hasta dónde llegó', a: 0.5, b: 0.05, d: 17, ancho: 1.5, t: [24, 2.6, -1] },
  tejados: { texto: 'Desde los tejados', a: -0.7, b: 0.72, d: 40, ancho: 1.4, t: [3, 6, -5] },
  barro: { texto: 'Cuando bajó el agua', a: 0.35, b: 0.2, d: 22, ancho: 1.4, t: [-5, 2.2, -2.5], abre: A0 },
};
export const focosDe = { alta: 14, media: 11, ligera: 7 };
export const luz = { sol: [0x9db2d8, 1.15], relleno: [0x465372, 0x2c2622, 0.62], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 2.9, halo: 0.07, bruma: [0.014, 0.017, 0.024], densidad: 0.003 } };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE, z], [x, z < 0 ? 14 : 3, z]]).concat([[13, 20, -6]]);
