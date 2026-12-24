// El Molinete, Cartagena, una noche hacia 1900. Metros; x a lo largo de la calle de abajo; z hacia quien mira; el cerro sube hacia el fondo.
// [D] consta en una fuente; [T] patrón general de los cafés cantantes, documentado en otras ciudades; [H] hipótesis para la maqueta.
const { sin, cos, max, min, abs, PI, hypot, floor } = Math, H = PI / 2;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const X0 = -26, X1 = 26, Z0 = -20, Z1 = 13.6, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
// La cuesta sube en zigzag por tres tramos de escalones [H]; el cerro tiene unos 30 m y aquí queda en 8 [H]
export const Y1 = 4.2, Y2 = 6.6, CIMA = 8.2;
export const TRAMO = { a: { x0: 3.4, x1: 7.4, z0: -5.4, z1: 6, n: 26 }, b: { x0: 8, x1: 16.4, z0: -9.4, z1: -5.4, n: 15 }, c: { x0: 16.4, x1: 20.4, z0: -13.4, z1: -9.4, n: 10 } };
const rampa = (u, a, b) => a + (b - a) * min(1, max(0, u));
export function altura(x, z) {
  const { a, b, c } = TRAMO; if (z < c.z0) return CIMA; if (x >= c.x0 && x <= c.x1 && z < c.z1) return rampa((c.z1 - z) / 4, Y2, CIMA);
  if (z < b.z0) return x < 3 ? Y1 : x < 8 ? CIMA : x < 16.4 ? Y1 : Y2; if (z < b.z1) return x < 3.4 && z > -6.4 ? 0 : x < b.x0 ? Y1 : x < b.x1 ? rampa((x - b.x0) / (b.x1 - b.x0), Y1, Y2) : Y2;
  if (x >= a.x0 && x <= a.x1 && z < a.z1) return rampa((a.z1 - z) / (a.z1 - a.z0), 0, Y1); return 0;
}
// Pie sobre el escalón, no sobre la rampa
export const pisada = altura;
// ---------- el café ----------
export const CAFE = { x0: -13, x1: 3.4, z0: -6.4, z1: 6, h: 6.2, g: 0.35 }; // [T] una gran sala con columnas; [H] medidas
export const TABLADO = { x0: -8.8, x1: -0.8, z0: -6.05, z1: -3, y: 0.95 };
export const PALCOS = [{ x0: -12.65, x1: -10.4 }, { x0: 0.8, x1: 3.05 }].map((p) => ({ ...p, y: 3.05, z0: -6.05, z1: 4.4 })); // [T] palcos altos para quien pagaba más
export const COLUMNAS = [-10.4, 0.8].flatMap((x) => [-2.6, 0.9, 4.4].map((z) => [x, z]));
export const BARRA = { x: 1.55, z0: -1.4, z1: 3.6 }, PUERTA = { x: -4.8, w: 2 };
export const veladores = [[-8.2, -0.3], [-6, -0.7], [-3.6, -0.7], [-1.4, -0.3], [-8.3, 2.3], [-6.5, 2.2], [-3.1, 2.2], [-1.3, 2.4], [-7.6, 4.0], [-2.2, 4.05]];
// Público: velador, desvío en x y en z, talla. Todos miran al tablado
const P = (m, dx, dz, k, g = 0) => ({ k, x: veladores[m][0] + dx, z: veladores[m][1] + dz, g: PI + g, y: 0 });
export const ASIENTO = 0.44;
export const publico = [P(0, -0.62, 0.35, 'o_marinero_vaso', 0.2), P(0, 0.62, 0.4, 'o_marinero_palmas', -0.15), P(1, -0.6, 0.4, 'o_mira', 0.1), P(1, 0.6, 0.42, 'o_marinero_codo', -0.1), P(2, -0.6, 0.42, 'o_mira2', 0.1), P(2, 0.6, 0.4, 'o_marinero_vaso', -0.12), P(3, -0.62, 0.4, 'o_marinero_palmas', 0.1), P(3, 0.62, 0.35, 'o_taza', -0.2),
  P(4, -0.6, 0.4, 'o_mira', 0.2), P(4, 0.6, 0.42, 'o_mira2', 0), P(5, 0.1, 0.62, 'o_marinero_codo', 0), P(6, 0.6, 0.4, 'o_mira', -0.1), P(6, -0.55, 0.45, 'o_taza', 0.05), P(7, 0.55, 0.45, 'o_marinero_vaso', -0.2), P(8, -0.62, 0.3, 'o_mira2', 0.25), P(8, 0.55, 0.45, 'o_marinero_palmas', 0.05), P(9, 0.6, 0.35, 'o_mira', -0.15)];
export const palco = [['o_abanico', -11.0, -1.9, H + 0.5], ['o_taza', -11.0, -0.9, H + 0.4], ['o_mira2', -11.0, 1.9, H + 0.6], ['o_abanico', 1.4, -1.5, -H - 0.5], ['o_taza', 1.4, -0.5, -H - 0.45], ['o_mira', 1.4, 2.3, -H - 0.6]];
// El cuadro, de izquierda a derecha: talla, x, z, si está sentado
export const BAILA = { x: -4.8, z: -3.95 };
export const cuadroF = [['o_senora_palmas', -7.75, -5.1, 1, 0.25], ['o_guitarra', -6.75, -5.25, 1, 0.12], ['o_canta', -5.35, -5.3, 1, 0], ['o_guitarra2', -4.3, -5.3, 1, -0.05], ['o_senora_palmas', -2.85, -5.2, 1, -0.2], ['o_palmas', -2.05, -5.35, 0, -0.3], ['o_senora_palmas2', -1.4, -4.75, 0, -0.55]];
// ---------- el compás ----------
// Doce tiempos; palmas, tacón, guitarra y baile salen de aquí. Falseta propia: no copia ninguna melodía conocida
export const TIEMPO = 0.5, COMPAS = 12 * TIEMPO, CICLO = 8 * COMPAS, FUERTES = [2, 5, 7, 9, 11];
export const tiempoDe = (t) => { const u = ((t % COMPAS) + COMPAS) % COMPAS / TIEMPO, i = min(11, floor(u)); return { i, f: u - i, fuerte: FUERTES.includes(i) }; };
export const abre = (t) => sin(PI * tiempoDe(t).f); // 0 al dar la palma, 1 a medio camino
// La bailaora: gira una vuelta entera en los compases 4.º y 8.º; el resto, se cimbrea
export function baile(t) { const T = ((t % CICLO) + CICLO) % CICLO, c = T / COMPAS, k = floor(c), u = c - k, vuelta = k === 3 ? suave(0.1, 0.75, u) : k === 7 ? -suave(0.1, 0.75, u) : 0, w = (2 * PI * T) / CICLO; return { x: BAILA.x + 0.75 * sin(w), z: BAILA.z + 0.12 * sin(2 * w), g: 0.35 * sin(2 * w) + 2 * PI * vuelta, tacon: k % 2 ? 1 : 0.35, alza: 0.5 - 0.5 * cos(2 * w) }; }
// ---------- calle ----------
export const TABERNA = { x0: 7.4, x1: 14.6, z0: -5.4, z1: 6, h: 3.3 };
export const casa = (x0, x1, z0, z1, y, h, tono, op = {}) => ({ x0, x1, z0, z1, y, h, tono, ...op });
export const casas = [
  casa(-26, -19.4, -6.4, 6, 0, 6.9, 1, { balcon: 1 }), casa(-19.4, -13, -6.4, 6, 0, 5.5, 3, {}), casa(14.6, 20.6, -5.4, 6, 0, 6.2, 2, { ropa: 1 }), casa(20.6, 26, -5.4, 6, 0, 5.2, 0, {}),
  casa(-26, -18.6, -13.4, -9.4, Y1, 5.2, 4, {}), casa(-18.6, -11.4, -13.4, -9.4, Y1, 6.1, 0, { ropa: 1 }), casa(-11.4, -4.6, -13.4, -9.4, Y1, 4.6, 3, {}), casa(-4.6, 3, -13.4, -9.4, Y1, 5.6, 1, {}),
  casa(8, 16.4, -13.4, -9.4, Y1, 6.3, 2, { suelo: 1 }), casa(20.4, 26, -13.4, -5.4, Y2, 4.3, 4, {}),
];
export const MOLINOS = [{ x: -9.5, z: -16.9, r: 2.35, vive: 1 }, { x: 9.6, z: -17, r: 2.35, cruz: 1 }]; // [D] quedan dos; uno sirvió de vivienda y otro fue ermita; [H] aquí, ya sin aspas
export const FAROLES = [[-14.2, 3.5, 6.02, 0], [7.36, 3.0, 6.05, 0], [7.36, 5.5, -2.2, -H], [2.6, 7.6, -9.36, 0], [15.4, 9.4, -9.36, 0], [21.8, 3.5, 6.02, 0]]; // [x, y, z, giro]; la luz de la época no consta: faroles de pared [H]
// Los que suben y bajan: por un lado hacia arriba y por el otro hacia abajo
export const SUBIDA = [[-22, 10.3], [4.5, 9.8], [4.5, 0], [4.5, -6.5], [10, -6.5], [17.5, -6.5], [17.5, -14.6], [19.3, -14.6], [19.3, -8.3], [10, -8.3], [6.3, -8.3], [6.3, 0], [6.3, 11.8], [-22, 12.2]];
export const RONDA = [[-9.75, -2.35], [-9.75, 5.2], [0.15, 5.2], [0.15, -2.35]]; // las camareras
export const SERENO = [9.6, 9.0, -0.5], BURRO = [-20.2, 8.6, 1.35], VECINAS = [16.4, 7.0];
// Corrillos en la calle de abajo: talla, x, z, giro
export const CORRILLO = [['o_marinero2', -6.9, 7.5, 1.1], ['o_marinero', -5.9, 7.9, -1.6], ['o_paisano', -3.1, 7.3, 0.4], ['o_senora_cantaro', -12.2, 7.9, 0.9], ['o_nino', -11.5, 8.35, -1.9], ['o_marinero', 22.6, 8.6, -0.7], ['o_marinero2', 21.9, 9.3, 1.9], ['o_paisano', 13.2, 11.6, 2.4], ['o_marinero2', 12.7, 10.6, 0.5], ['o_paisano', -15.6, 7.6, 0.2]];
export const LUNA = [-0.42, 0.72, 0.55], focosDe = { alta: 15, media: 13, ligera: 8 };
export const luz = { sol: [0xa9bdf0, 1.35], relleno: [0x3c4870, 0x2c2524, 0.55], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 2.7, halo: 0.09, bruma: [0.014, 0.017, 0.028], densidad: 0.003 } };
export const dentro = (b, x, z, m = 0) => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m;
export function macizo(x, z, techo = false) {
  for (const m of MOLINOS) if (hypot(x - m.x, z - m.z) < m.r + 0.3) return CIMA + 8.6;
  for (const c of casas) if (dentro(c, x, z)) return c.y + c.h + 1.1;
  if (dentro(CAFE, x, z)) { if (techo) return CAFE.h + 2; const f = !dentro(CAFE, x, z, -CAFE.g); if (f) return z > CAFE.z1 - 0.4 ? 1 : CAFE.h; return dentro(TABLADO, x, z) ? TABLADO.y : 0; }
  if (dentro(TABERNA, x, z)) { if (techo) return 7.2; const f = !dentro(TABERNA, x, z, -0.3); return f ? (z > TABERNA.z1 - 0.4 ? 1 : TABERNA.h) : 0; } return altura(x, z);
}
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.38, b: 0.5, d: 66, t: [0, 3.6, -1.5], abre: true, vertical: { a: 0.36, b: 0.56, d: 104, t: [0, 3.6, -1.5] } },
  noche: { texto: 'La cuesta de noche', a: 0.3, b: 0.24, d: 40, ancho: 1.4, t: [2, 4.4, 0], vertical: { a: 0.24, b: 0.3, d: 52, t: [3, 5, -2] } },
  cafe: { texto: 'El café por dentro', a: 0.1, b: 0.62, d: 20, ancho: 1.5, t: [-4.8, 1.6, -0.6], abre: true, vertical: { a: 0.08, b: 0.7, d: 27, t: [-4.8, 1.8, -0.8] } },
  tablado: { texto: 'El tablado', a: 0.12, b: 0.16, d: 8.6, ancho: 1.5, t: [-4.7, 1.85, -4.4], abre: true },
  baile: { texto: 'El baile', a: -0.35, b: 0.1, d: 4.6, ancho: 1.2, t: [-4.7, 1.95, -4], abre: true },
  guitarra: { texto: 'Las guitarras', a: 0.42, b: 0.12, d: 3.7, ancho: 1.3, t: [-5.7, 1.85, -5.1], abre: true },
  publico: { texto: 'El público', a: PI - 0.5, b: 0.24, d: 6.8, ancho: 1.4, t: [-5.2, 1.0, 1.2], abre: true },
  palcos: { texto: 'Los palcos', a: H - 0.35, b: 0.16, d: 5.6, ancho: 1.3, t: [-11, 4.0, -0.9], abre: true },
  barra: { texto: 'La barra', a: -0.95, b: 0.24, d: 5.4, ancho: 1.3, t: [1.7, 1.25, 1], abre: true },
  taberna: { texto: 'La taberna', a: 0.16, b: 0.5, d: 11, ancho: 1.3, t: [11, 1, 0.8], abre: true },
  cuesta: { texto: 'La cuesta', a: 0.06, b: 0.2, d: 15, ancho: 1.2, t: [5.4, 2.6, -1.4], abre: true },
  vecinas: { texto: 'Al fresco', a: 0.4, b: 0.16, d: 6.4, ancho: 1.3, t: [16.9, 1.1, 7], abre: true },
  sereno: { texto: 'El sereno', a: 0.5, b: 0.12, d: 4.4, ancho: 1.2, t: [9.6, 1.25, 9], abre: true },
  molinos: { texto: 'Los dos molinos', a: -0.32, b: 0.13, d: 27, ancho: 1.3, t: [0, 11.6, -15], abre: true, vertical: { a: -0.5, b: 0.2, d: 32, t: [-3, 11.4, -15.5] } },
  ermita: { texto: 'El molino ermita', a: -0.55, b: 0.1, d: 16, ancho: 1.3, t: [9.6, 13.2, -16.6], abre: true },
}; void abs;
