// El Castillo de Olite, Cartagena, mediodía del 7 de marzo de 1939. Metros; x hacia el este, z hacia el sur; y = 0 en el agua.
// [D] consta en una fuente; [F] leído en fotografías; [C] calculado; [H] hipótesis para la maqueta.
const { sin, cos, PI, max, min, hypot, abs, atan2, floor, sqrt } = Math;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const CICLO = 90, AVISO = 40; // AVISO: segundo de la vuelta en el que cae al agua el disparo de advertencia
export const FONDO = -24; // [D] quedó a unos 24 m
export const contorno = [[-112, -60], [112, -60], [112, 60], [-112, 60]], BASE = -28.5;
export const SOL = [0.19, 0.71, 0.68]; // [C] a unos 45° de altura, casi al sur, hacia las once y media
// ---------- el barco ----------
// [D] 110 m de eslora y unos 15,6 de manga; calado de 6,6 m a plena carga; aquí, 5,6 [H]
export const BUQUE = { L: 110, B: 15.6, T: 5.6, x: -26, z: 16, yaw: -PI / 2, guiña: 0.1 }; // proa a poniente, hacia la bocana
export const SECCION = { t0: 0.612, t1: 0.74, y0: -4.6 }; // tramo del costado de babor que falta para ver la bodega 2 [H]
export const ROTURA = 0.7; // [D] el impacto fue en el tercio de proa y el barco se partió en dos
export const d0 = (t) => 2.7 + (t > 0.5 ? 1.5 : 0.9) * (abs(t - 0.5) * 2) ** 2.4; // cubierta principal, con arrufo
export const zt = (t) => (t - 0.5) * BUQUE.L;
export const manga = (t) => (BUQUE.B / 2) * (t < 0.15 ? max(0, sin((t / 0.15) * PI / 2)) ** 0.5 : t > 0.74 ? max(0, 1 - ((t - 0.74) / 0.26) ** 2.1) ** 0.85 : 1);
const fondoM = (t) => (BUQUE.B / 2) * 0.94 * suave(0.03, 0.27, t) * (1 - suave(0.74, 0.985, t));
// Costado: s de 0 (quilla) a 1 (cubierta)
export function forro(t, s) {
  const y = -BUQUE.T + (BUQUE.T + d0(t)) * s, codillo = 1 - (1 - min(1, s / 0.17)) ** 2.4, a = fondoM(t), b = manga(t), x = (a + (b - a) * suave(0.2, 1, s)) * codillo + 0.04;
  return [x, y, zt(t) + 5.5 * (1 - s) ** 1.2 * max(0, 1 - t / 0.09) ** 1.5 - 1.2 * (1 - s) * suave(0.93, 1, t)];
}
export const tramos = [ // piezas de borda sobre la cubierta: [t0, t1, alto, blanca, cubierta alta]
  [0, 0.115, 2.3, 0, 1], [0.115, 0.4, 1.1, 0, 0], [0.4, 0.6, 2.35, 1, 1], [0.6, 0.865, 1.1, 0, 0], [0.865, 1, 2.4, 0, 1]];
export const pisa = (t) => { const p = tramos.find((q) => t <= q[1]) || tramos[4]; return d0(t) + (p[4] ? p[2] : 0); };
export const escotillas = [[0.15, 0.21, 3], [0.295, 0.365, 3.2], [0.503, 0.533, 2.6], [0.64, 0.71, 3.2], [0.785, 0.84, 2.8]], palos = [0.255, 0.747];
// Punto del barco (costado x, alto y, eslora t) en la mesa, durante la llegada
export const enBuque = (x, y, t) => { const z = zt(t), c = cos(BUQUE.yaw), s = sin(BUQUE.yaw); return [BUQUE.x + x * c + z * s, y, BUQUE.z - x * s + z * c]; };
// ---------- el pecio ----------
// [D] partido en dos, con los palos fuera del agua; [H] colocación. giro, escora y cabeceo en radianes
export const PECIO = { popa: { x: -14, z: 14, y: FONDO + 5.5, yaw: -PI / 2 + 0.05, escora: 0.05, cabeceo: 0.012 }, proa: { x: -34, z: 20, y: FONDO + 5.2, yaw: -PI / 2 - 0.42, escora: -0.12, cabeceo: 0.03 } };
// ---------- la isla ----------
export const ISLA = { x: 84, z: -14, r: 37, alto: 43 }; // [F] cónica, de acantilados ocres; [H] recortada: la real es mayor
export const REPISA = [47.5, -3, 9]; // [D] unos doscientos hombres esperaban en las rocas; [H] este rellano
export const FARO = { x: 83, z: -14, y: 43 };
const N = (x, z) => 0.5 * sin(x * 0.21 + z * 0.13 + 1.7) + 0.28 * sin(x * 0.47 - z * 0.39) + 0.17 * sin(z * 0.93 + x * 0.61 + 2) + 0.09 * sin(x * 1.7 - z * 1.3);
function monte(x, z) {
  const dx = x - ISLA.x, dz = (z - ISLA.z) / 1.12, a = atan2(dz, dx), r = hypot(dx, dz), R = ISLA.r + 3.2 * sin(3 * a + 0.8) + 2.1 * sin(5 * a + 2.1) + 1.1 * sin(9 * a), q = r / R;
  if (q >= 1) return max(FONDO - 1, 0.4 - 2.4 * suave(0, 2, r - R) - 1.75 * (r - R) + 1.3 * N(x, z)); // talud sumergido
  const sube = 1 - q, cresta = abs(sin(a * 6.5 + 0.6 * N(x * 0.6, z * 0.6)));
  let y = 6.4 * suave(0, 0.07, sube) + 37.5 * sube ** 1.06 + (2.6 * N(x, z) - 3.6 * (1 - cresta) ** 2) * suave(0.02, 0.2, sube) * suave(0.98, 0.7, sube); y = min(y, ISLA.alto + 1);
  return y + (ISLA.alto - y) * suave(10.5, 7, hypot(x - FARO.x, z - FARO.z));
}
export const MUELLE = { x0: -112, x1: -60, z0: -60, z1: -39, y: 1.7 }, ALMACEN = { x0: -108, x1: -86, z0: -58.5, z1: -50, h: 5.4 };
export function altura(x, z) {
  const lejos = hypot(max(0, x - MUELLE.x1), max(0, z - MUELLE.z1)); let y = max(FONDO + 0.7 * N(x * 0.5, z * 0.5), monte(x, z), -5.5 - 0.95 * lejos + 0.9 * N(x * 1.3, z * 1.3)); // escollera del muelle
  const p = hypot(x - REPISA[0], z - REPISA[1]); y += (1.25 + 0.35 * N(x * 1.6, z * 1.6) - y) * suave(REPISA[2] + 1.5, REPISA[2] - 3, p) * (x < 58 ? 1 : 0.6);
  return y;
}
// Malla del terreno: casillas de PASO m; suelo() da la altura de la malla, no la de la fórmula
export const PASO = 1.6, NX = 140, NZ = 75, nudo = (i, j) => altura(-112 + i * PASO, -60 + j * PASO);
export function suelo(x, z) { const u = max(0, min(NX - 0.001, (x + 112) / PASO)), v = max(0, min(NZ - 0.001, (z + 60) / PASO)), i = floor(u), j = floor(v), a = u - i, b = v - j; return (nudo(i, j) * (1 - a) + nudo(i + 1, j) * a) * (1 - b) + (nudo(i, j + 1) * (1 - a) + nudo(i + 1, j + 1) * a) * b; }
export const SENDA = [[51, -6], [56, 2], [60, 9], [66, 4], [68, -4], [70, -13], [74, -21], [80, -23.5], [84, -21.5]]; // [F] camino en zigzag hasta el faro; [H] trazado
// ---------- La Parajola, aparte ----------
export const BATERIA = { x0: -146, x1: -120, z0: 22, z1: 50, y: 11, x: -132, z: 38 }; // [D] a 4,8 km y 165 m de altura; aquí, en su propia peana
export const contornoB = [[BATERIA.x0, BATERIA.z0], [BATERIA.x1, BATERIA.z0], [BATERIA.x1, BATERIA.z1], [BATERIA.x0, BATERIA.z1]];
export const alturaB = (x, z) => BATERIA.y + (0.5 * sin(x * 0.7 + 1) + 0.4 * sin(z * 0.9)) * suave(7.6, 10, hypot(x - BATERIA.x, z - BATERIA.z)) * 0.8;
// ---------- barcas ----------
export const SALPICA = [-101, 9]; // [D] el primer disparo cayó al agua, como aviso; [H] sitio
// La barca de pesca va y viene entre el palo y el muelle: [x, z, segundos parada]
export const PALO_PROA = [-55.4, 10.5], ruta = { pts: [[-51.4, 4.8], [-56, -4], [-64, -14], [-70, -26], [-73, -36.2]], para: 21 };
export function barca(t) { // posición, rumbo y momento: 0 cargando · 1 yendo · 2 dejando · 3 volviendo
  const u = ((t % CICLO) + CICLO) % CICLO, va = CICLO / 2 - ruta.para, fase = u < ruta.para ? 0 : u < CICLO / 2 ? 1 : u < CICLO / 2 + ruta.para ? 2 : 3, k = fase === 0 ? 0 : fase === 1 ? suave(0, 1, (u - ruta.para) / va) : fase === 2 ? 1 : 1 - suave(0, 1, (u - CICLO / 2 - ruta.para) / va);
  const P = ruta.pts, w = k * (P.length - 1), i = min(P.length - 2, floor(w)), f = w - i, q = (j) => P[max(0, min(P.length - 1, j))], c = (e, g) => { const [a, b, d, h] = [q(i - 1)[e], q(i)[e], q(i + 1)[e], q(i + 2)[e]]; return g ? 0.5 * (d - a + 2 * (2 * a - 5 * b + 4 * d - h) * f + 3 * (3 * b - a - 3 * d + h) * f * f) : 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - h) * f * f + (3 * b - a - 3 * d + h) * f ** 3); };
  return { x: c(0), z: c(1), yaw: atan2(c(0, 1), c(1, 1)) + PI * (fase === 0 ? 1 - suave(12, 20, u) : fase === 2 ? suave(CICLO / 2 + 12, CICLO / 2 + 20, u) : fase === 3 ? 1 : 0), fase, u }; // vira mientras está parada
}
export const BOTE = [2, 40, 0.9], REMOS = [[13, 33, -2.1], [-19, 38, 1.4]], AMARRADA = [41.4, 3.4, 0.2]; // bote a la deriva, dos barcas de remos y otra junto a las rocas [H]
export const focosDe = { alta: 6, media: 5, ligera: 4 };
export const luz = { sol: [0xffeacb, 5.2], relleno: [0xb4c4d4, 0x7a6a52, 0.7], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 1.5, halo: 0.03, bruma: [0.40, 0.47, 0.54], densidad: 0.00028 } };
const dentro = (x, z, m = 0) => x > -112 - m && x < 112 + m && z > -60 - m && z < 60 + m;
// Altura maciza bajo la cámara. Bajo el agua se puede mirar: solo cuenta el fondo
export function macizo(x, z, llegada = true) {
  if (x > BATERIA.x0 - 1 && x < BATERIA.x1 + 1 && z > BATERIA.z0 - 1 && z < BATERIA.z1 + 1) return BATERIA.y + 3; if (!dentro(x, z)) return -26;
  if (x < MUELLE.x1 && z < MUELLE.z1) return x > ALMACEN.x0 && x < ALMACEN.x1 && z < ALMACEN.z1 ? 8.4 : MUELLE.y;
  if (llegada) { const lx = z - BUQUE.z, t = 0.5 - (x - BUQUE.x) / BUQUE.L; if (t > 0 && t < 1 && abs(lx) < manga(t) + 1.2) return t > 0.42 && t < 0.6 && abs(lx) < 6.5 ? 13 : pisa(t) + 1.2; }
  if (hypot(x - FARO.x, z - FARO.z) < 6.6) return FARO.y + 9; return altura(x, z);
}
export const vistas = {
  conjunto: { texto: 'La llegada', a: 0.36, b: 0.4, d: 285, t: [-9, 2, 0], vertical: { a: 0.3, b: 0.62, d: 430, t: [-14, 0, -2] } },
  buque: { texto: 'El Castillo de Olite', a: 0.5, b: 0.16, d: 96, ancho: 1.4, t: [-26, 6, 16] },
  puente: { texto: 'Puente y chimenea', a: -0.55, b: 0.24, d: 34, ancho: 1.4, t: [-30, 9, 16] },
  tropa: { texto: 'La cubierta', a: 0.35, b: 0.42, d: 24, ancho: 1.4, t: [-50, 4.6, 16.5] },
  bodega: { texto: 'La bodega', a: 0.16, b: 0.2, d: 17, ancho: 1.4, t: [-45.6, -1.2, 21] },
  bateria: { texto: 'La Parajola', a: -0.75, b: 0.24, d: 30, ancho: 1.4, t: [-131.4, 13, 37.4] },
  aviso: { texto: 'El aviso', a: -0.72, b: 0.13, d: 62, ancho: 1.4, t: [-88, 6, 11] },
  rescate: { texto: 'El rescate', a: 0.3, b: 0.4, d: 285, t: [-9, 2, 0], abre: true, vertical: { a: 0.3, b: 0.62, d: 430, t: [-14, 0, -2] } },
  pecio: { texto: 'Bajo el agua', a: 0.12, b: 0.06, d: 78, ancho: 1.4, t: [-22, -13.5, 16], abre: true },
  palo: { texto: 'En el palo', a: 0.6, b: 0.1, d: 21, ancho: 1.4, t: [-55.2, 5.4, 9.8], abre: true },
  paca: { texto: 'La barca de Gallén', ancla: 'paca', a: 0.9, b: 0.3, d: 15, ancho: 1.3, t: [0, 1.6, 0], abre: true },
  bote: { texto: 'El bote a la deriva', a: -0.35, b: 0.3, d: 17, ancho: 1.4, t: [3.6, 0.8, 38.4], abre: true },
  rocas: { texto: 'Las rocas de la isla', a: -0.95, b: 0.24, d: 25, ancho: 1.4, t: [48, 2.2, -2.6], abre: true },
  faro: { texto: 'El faro', a: -0.42, b: 0.16, d: 33, ancho: 1.4, t: [82.6, 48, -12.6], abre: true },
  muelle: { texto: 'El muelle', a: 0.5, b: 0.34, d: 28, ancho: 1.4, t: [-84, 3, -46], abre: true },
}; void sqrt;
