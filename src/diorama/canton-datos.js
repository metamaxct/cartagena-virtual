// Cartagena sitiada, diciembre de 1873: la batería de sitio, la muralla, la ciudad y la Numancia. Metros; x hacia levante, z hacia el sur (el puerto), y = 0 en el agua.
// [D] consta en una fuente; [F] leído en grabados y fotografías; [H] hipótesis para la maqueta. Las distancias están encogidas: los sitiadores estaban a varios kilómetros.
const { sin, cos, PI, max, min, abs, hypot } = Math, H = PI / 2;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const CICLO = 90; // [H] una tregua, un cañoneo y vuelta a empezar
export const BASE = -9.5, FONDO = -8, X0 = -76, X1 = 76, Z0 = -44, Z1 = 52, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
export const SITIO = { x0: -34, x1: 62, z0: -77, z1: -49, y: 5 }, contornoB = [[SITIO.x0, SITIO.z0], [SITIO.x1, SITIO.z0], [SITIO.x1, SITIO.z1], [SITIO.x0, SITIO.z1]];
export const SOL = [-0.5, 0.52, 0.62]; // [H] tarde de invierno
// ---------- la ciudad ----------
export const CIUDAD = 7, MUELLE = { x0: -40, z0: 6, z1: 13.2, y: 1.6 }, MAR = { z0: 3.6, z1: 6, alto: 8.1 }; // [H] cotas
export const PUERTA = { x: -16, w: 4.4, h: 5 }; // [H] paso de la muralla del Mar al muelle
export const TIERRA = { z0: -36, z1: -31, y: 10.4, alto: 11.7, puerta: 20 }; // [H] muralla de tierra
export const TRONERAS = [-22, 2, 38, 62]; // [H] piezas de la muralla; [D] ciudad y castillos juntaban 323
export const CECA = { x0: -42, x1: -24.6, z0: -14, z1: -4.4, h: 5.4 }; // [D] se acuñó en el Arsenal; [H] el taller
export const IMPRENTA = { x0: -23.4, x1: -13.6, z0: -14, z1: -4.4, h: 4.2 }; // [D] «El Cantón Murciano»; [H] el taller
export const PARQUE = { x0: 40, x1: 73, z0: -25, z1: -7, h: 9.4 }; // [D] Parque de Artillería; [H] planta y alzado
export const casas = [ // [H] parcelas; plantas, color y daño de 0 a 1
  { x0: -11.8, x1: -2.2, z0: -14, z1: -4.6, n: 3, c: 0xd9b98a, roto: 0 }, { x0: 22.4, x1: 32, z0: -14.6, z1: -4.8, n: 3, c: 0xc98f74, roto: 0.55 },
  { x0: -41.6, x1: -31.4, z0: -28.6, z1: -18.6, n: 3, c: 0xcfc3a2, roto: 0 }, { x0: -31, x1: -21.6, z0: -28.6, z1: -18.6, n: 2, c: 0xb9c4bb, roto: 0.3 }, { x0: -21.2, x1: -11.4, z0: -28.6, z1: -18.6, n: 3, c: 0xe0cfa8, roto: 0 },
  { x0: -11, x1: -1.8, z0: -28.6, z1: -18.6, n: 3, c: 0xc9a08a, roto: 0.75 }, { x0: -1.4, x1: 8.4, z0: -28.6, z1: -19, n: 2, c: 0xd8cfb8, roto: 0.35 }, { x0: 8.8, x1: 18.6, z0: -28.6, z1: -19, n: 3, c: 0xb7bfa2, roto: 0 }, { x0: 19, x1: 28.4, z0: -28.6, z1: -19, n: 3, c: 0xd6b27c, roto: 0.5 }, { x0: 28.8, x1: 37.4, z0: -28.6, z1: -19, n: 2, c: 0xdcd2bc, roto: 0 },
];
export const RUINA = { x: 14.6, z: -10.4, r: 5.4 }; // [H] casa hundida
// ---------- Galeras ----------
export const GALERAS = { x: -62, z: -18, y: 29, rx: 21, rz: 30 }; // [D] castillo y monte al oeste; [H] encogido
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.17 + 1.7) + 0.3 * sin(x * 0.67 - z * 0.53) + 0.2 * sin(z * 1.13 + x * 0.81 + 2);
export function monte(x, z) {
  const d = hypot((x - GALERAS.x) / GALERAS.rx, (z - GALERAS.z) / GALERAS.rz), k = suave(0.3, 0.42, d) * suave(1.0, 0.7, d), pie = CIUDAD - (CIUDAD - FONDO) * suave(1, 21, z + 1.2 * N(x, z * 0.4) * 1.4);
  const h = GALERAS.y * (1 - suave(0.33, 1.0, d + 0.05 * N(x * 1.3, z * 1.3) * k)) + 1.6 * N(x * 0.8, z * 0.8) * k; return d < 0.33 ? GALERAS.y : max(pie, h > 0.05 ? pie + h * (GALERAS.y - pie) / GALERAS.y : pie);
}
export function suelo(x, z) {
  if (x < -42) return monte(x, z); if (z > MUELLE.z1 || (x < MUELLE.x0 && z > MAR.z1)) return x < MUELLE.x0 ? monte(x, z) : FONDO; if (z > MAR.z1) return MUELLE.y; if (z > TIERRA.z0) return CIUDAD; return 2.4 + 1.8 * suave(-41, -43.4, z);
}
export function campo(x, z) { const S = SITIO; return S.y - 2.6 * suave(-53.4, -49.6, z) * (0.8 + 0.2 * sin(x * 0.4)) + 0.35 * N(x, z) * suave(-60.5, -66, z) + 2.2 * suave(-67, -77, z) + 0.12 * N(x * 2, z * 2); }
// ---------- la batería de sitio ---------- [D] fajina y tierra, bronce de 16 cm, obuses de 21; [H] número y orden
export const PIEZAS = [-14, -1, 12, 25], OBUS = 40, PLAZA = -57.6, PARAPETO = { z0: -55.6, z1: -51.4, alto: 2.0 };
// ---------- la Numancia ---------- [D] 95,6 por 17,3 metros, tres palos y casco negro
export const NAVE = { L: 95.6, B: 17.3, T: 7.6, borda: 6, cubierta: 4.7, x: 24, z: 33, yaw: -H, palos: [0.24, 0.5, 0.79], chimenea: 0.635, portas: 18 };
export const zt = (t) => (t - 0.5) * NAVE.L;
export const manga = (t) => (NAVE.B / 2) * (t < 0.2 ? Math.pow(max(0, sin((t / 0.2) * H)), 0.55) : t > 0.6 ? Math.pow(max(0, 1 - Math.pow((t - 0.6) / 0.4, 2.3)), 0.9) : 1);
export function forro(t, s) { // t de popa a proa; s de quilla a borda
  const y = -NAVE.T + (NAVE.T + NAVE.borda) * s, u = min(1, (y + NAVE.T) / NAVE.T), w = 0.25 + 0.75 * suave(0.5, 0.12, abs(t - 0.47) - 0.05), q = u ** (0.24 + 0.9 * (1 - w)), alto = y > 0 ? 1 - 0.045 * (y / NAVE.borda) ** 2 : 1;
  const proa = suave(0.88, 1, t), popa = suave(0.1, 0, t); return [manga(t) * q * alto, y, zt(t) + proa * (2.6 * Math.exp(-(((y + 2.2) / 1.7) ** 2)) - 1.4 * suave(0, -NAVE.T, y) * (y < -4.6 ? 1.6 : 0)) + popa * (3.4 * suave(1, -5, y))];
}
// ---------- la lancha de la tregua ---------- [D] lanchas británicas sacaron a mujeres y niños; [H] recorrido y embarque
export const RUTA = [[-24, 15.2], [-30, 17], [-41, 22], [-51.4, 28.4], [-58.6, 35.4], [-60, 43.6]], VAPOR = { x: -55.4, z: 44, yaw: -0.1 }, EMBARCA = [-24, 13.4];
const L0 = []; { let s = 0; const C = (k, u) => { const a = RUTA[max(0, k - 1)], b = RUTA[k], c = RUTA[min(RUTA.length - 1, k + 1)], d = RUTA[min(RUTA.length - 1, k + 2)]; return [0, 1].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u ** 3)); }; let p = RUTA[0]; for (let k = 0; k + 1 < RUTA.length; k++) for (let i = 0; i < 24; i++) { const q = C(k, (i + 1) / 24), d = hypot(q[0] - p[0], q[1] - p[1]); L0.push([s, p, q, d]); s += d; p = q; } }
export const LARGO = L0.at(-1)[0] + L0.at(-1)[3];
export function enRuta(s) { s = min(LARGO, max(0, s)); let i = L0.findIndex((q) => s < q[0] + q[3]); if (i < 0) i = L0.length - 1; const [a, p, q, d] = L0[i], u = (s - a) / d; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[0] - p[0], q[1] - p[1])]; }
export const TIROS = [44, 48.5, 53, 57.5], REPLICA = [46.2, 50.8, 55.2, 59.6], FUERTE = 62; // [H] cañonazos espaciados
export const PASAJE = 6; // quienes suben en cada viaje
export function ciclo(T) {
  const t = ((T % CICLO) + CICLO) % CICLO, b = { t };
  b.s = t < 10 ? 0 : t < 38 ? LARGO * (0.5 - 0.5 * cos(PI * ((t - 10) / 28))) : t < 64 ? LARGO : t < 84 ? LARGO * (0.5 + 0.5 * cos(PI * ((t - 64) / 20))) : 0;
  b.boga = (t > 10 && t < 38) || (t > 64 && t < 84) ? suave(10, 12, t) * suave(38, 35, t) + suave(64, 66, t) * suave(84, 81, t) : 0; b.vuelve = t > 51 && t < 87;
  const [x, z, g] = enRuta(b.s), v1 = suave(48, 60, t), v2 = suave(84.5, 90, t); b.bote = [x - 4.4 * sin(PI * v1), z + 4.6 * sin(PI * v2), g + PI * v1 * (1 - v2)]; // al virar se aparta de la lancha y del muelle
  b.tregua = suave(66, 70, t) + suave(41, 38, t); // 1 con bandera blanca
  b.lleno = Array.from({ length: PASAJE }, (_, i) => t > 1.2 + i * 1.3 && t < 40.5 + i * 0.7); return b;
}
// Quienes esperan salen de la puerta, bajan al muelle y llegan al borde
export function pasajero(T, i) { const t = ((T % CICLO) + CICLO) % CICLO, sale = 52 + i * 4.2, sube = 1.2 + i * 1.3, fila = [EMBARCA[0] + 1.5 + i * 1.15, 11.6 - 0.5 * (i % 2)]; if (t < sube) { const u = suave(sube - 1.1, sube, t); return { x: fila[0] + (EMBARCA[0] - fila[0]) * u, z: fila[1] + (14 - fila[1]) * u, y: MUELLE.y - 1.0 * suave(0.6, 1, u), g: u > 0.02 ? -1.2 : 0.2, anda: u > 0 && u < 1 ? 1 : 0, ve: true }; } if (t < sale) return { ve: false, x: PUERTA.x, z: 3, y: MUELLE.y, g: 0, anda: 0 }; const L1 = 9 - 3.4, d1 = hypot(fila[0] - PUERTA.x, fila[1] - 8.4), s = (t - sale) * 1.05, p = PUERTA.x + 0.5 * (i % 2 ? 1 : -1); if (s < L1) return { x: p, z: 3 + s, y: MUELLE.y, g: 0, anda: 1, ve: true, s }; const u = min(1, (s - L1) / d1); return { x: p + (fila[0] - p) * u, z: 8.6 + (fila[1] - 8.6) * u, y: MUELLE.y, g: u < 1 ? Math.atan2(fila[0] - p, fila[1] - 8.6) : 0.2, anda: u < 1 ? 1 : 0, ve: true, s }; }
// ---------- cámara ----------
export const focosDe = { alta: 9, media: 7, ligera: 5 };
export const luz = { sol: [0xffdfb8, 4.3], relleno: [0xc4cede, 0x8c7a62, 1.25], rebote: [0xffffff, 0], entorno: 0.55, acabado: { exposicion: 1.4, halo: 0.06, bruma: [0.6, 0.61, 0.62], densidad: 0.0003 } };
export function macizo(x, z, techado = true) {
  const S = SITIO; if (x > S.x0 && x < S.x1 && z > S.z0 && z < S.z1) return z > PARAPETO.z0 && z < PARAPETO.z1 ? S.y + 2.4 : campo(x, z) + 0.6; if (x < X0 || x > X1 || z < Z0 || z > Z1) return -40;
  const n = NAVE, u = (n.x - x) / n.L + 0.5; if (abs(z - n.z) < n.B / 2 + 0.6 && u > 0 && u < 1) return n.borda + 0.4; if (x > -42 && z > TIERRA.z0 && z < TIERRA.z1) return TIERRA.alto + 0.2; if (z > MAR.z0 && z < MAR.z1 && x > -42) return MAR.alto + 0.3;
  if (techado && x > PARQUE.x0 && x < PARQUE.x1 && z > PARQUE.z0 && z < PARQUE.z1) return CIUDAD + 12; for (const c of casas) if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) return CIUDAD + c.n * 3.5 + 2; for (const c of [CECA, IMPRENTA]) if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 - 1.5) return CIUDAD + c.h + 2.6; return max(suelo(x, z), 0) + 0.5;
}
export const vistas = {
  conjunto: { texto: 'La ciudad sitiada', a: -0.42, b: 0.4, d: 168, t: [0, 2, -10], vertical: { a: -0.3, b: 0.52, d: 330, t: [0, 0, -10] } },
  galeras: { texto: 'El castillo de Galeras', a: 0.5, b: 0.22, d: 38, ancho: 1.3, t: [-62, 32, -18] },
  numancia: { texto: 'La fragata Numancia', a: -0.62, b: 0.2, d: 76, ancho: 1.5, t: [18, 9, 33] },
  cubierta: { texto: 'A bordo', a: -0.5, b: 0.42, d: 22, ancho: 1.3, t: [16, 6, 33] },
  ceca: { texto: 'La fábrica de monedas', a: 0.18, b: 0.2, d: 14, ancho: 1.5, t: [-33.4, 9, -8.6] },
  volante: { texto: 'Acuñar un duro', a: -0.35, b: 0.2, d: 6.4, ancho: 1.2, t: [-31, 8.6, -7.4] },
  imprenta: { texto: 'El periódico del Cantón', a: -0.2, b: 0.2, d: 11, ancho: 1.3, t: [-18.4, 8.6, -8] },
  pan: { texto: 'La cola del pan', a: 0.3, b: 0.24, d: 13, ancho: 1.3, t: [-6, 8.4, -2.4] },
  calle: { texto: 'La calle bombardeada', a: 0.1, b: 0.34, d: 24, ancho: 1.4, t: [14, 9, -10] },
  parque: { texto: 'El Parque de Artillería', a: -0.3, b: 0.24, d: 36, ancho: 1.4, t: [56, 11, -10] },
  refugio: { texto: 'Refugio de familias', a: 0.1, b: 0.12, d: 15, ancho: 1.4, t: [55, 9.4, -13], abre: true },
  muralla: { texto: 'La muralla', a: 2.35, b: 0.5, d: 19, ancho: 1.4, t: [2, 10.6, -33] },
  bateria: { texto: 'La batería de sitio', a: 2.75, b: 0.3, d: 30, ancho: 1.4, t: [8, 6, -58] },
  pieza: { texto: 'El cañón de bronce', a: 2.2, b: 0.2, d: 9, ancho: 1.2, t: [-1, 6.2, -58] },
  muelle: { texto: 'La salida', a: -0.25, b: 0.28, d: 19, ancho: 1.4, t: [-21, 2.6, 11], vertical: { d: 15, b: 0.4 } },
  tregua: { texto: 'La lancha de la tregua', ancla: 'bote', a: -0.5, b: 0.3, d: 13, ancho: 1.3, t: [0, 0.8, 0] },
};
