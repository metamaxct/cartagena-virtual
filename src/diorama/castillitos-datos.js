// La batería de Castillitos, un ejercicio de tiro de junio de 1977. Metros; x a lo largo de la galería, z hacia quien mira; y = 0 en el suelo de los túneles.
// [D] consta en una fuente; [F] leído en fotografías; [E] orden del esquema de AFORCA; [C] calculado; [H] hipótesis para la maqueta.
const { sin, cos, PI, max, min, abs, hypot } = Math;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const CICLO = 90; // [H] una vuelta entera, sin prisa; [D] la pieza podía hacer unos dos disparos por minuto
export const X0 = -54, X1 = 46, Z0 = -38, Z1 = 13, BASE = -5, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
export const SOL = [0.4, 0.6, 0.7]; // [H] luz de tarde que entra por el corte
export const EXP = 11; // [E] once metros entre los túneles y la explanada
export const CORTE = 3; // plano del corte: delante, los muros quedan rebajados [H]
// ---------- pieza ----------
export const PIEZA = { x: 8, z: -0.8, r: 17, pozo: 4 }; // [F] explanada de unos 34 m de diámetro
export const TUBO = { L: 17.67, calibre: 0.381, munon: 2.35, atras: 2.75 }; // [D] longitud y calibre; [F] muñones
export const PROYECTIL = { L: 1.45, r: 0.1905 }; // [D] calibre; [H] largo
export const RUMBO = PI / 2, CARGA = 0.03, TIRO = 0.25, DERIVA = -0.07; // boca al mar; ángulos de carga y de tiro [H]; [D] elevación máxima, 40 grados
// ---------- túneles ---------- [E] orden de las salas; [H] medidas
export const MAQ = { x0: -33.5, x1: -21, z0: -7.5, h: 3, f: 1.5 }, PANOL = { x0: -15, x1: -5, z0: -14, h: 3.1, f: 1.5 }, CARGAS = { x0: -15, x1: -5, z0: 3.6, z1: 11.6, muro: 1 }, SALA = { x0: -2, x1: 4.2, z0: -3, h: 3, f: 1.2 }, PASO = { x0: -20.4, h: 3.3 }, ENTRA = { z0: 4.6, z1: 7, x: -21.4 };
export const RIEL = [-12.3, -7.7], VIA = 1.2, VIA2 = 2.35; // carriles del techo y vías del suelo
export const PILA = [-12.3, 1.18, -6]; // el proyectil que se lleva la grúa
export const ELEVA = { x: 5.4, x2: 6.6, z: 0.7 }; // los dos ascensores: proyectil y carga [F]
// Altura del hueco en el plano del corte; 0 donde hay roca
export function hueco(x) {
  const arco = (q) => { const u = (2 * x - q.x0 - q.x1) / (q.x1 - q.x0); return q.h + q.f * Math.sqrt(max(0, 1 - u * u)); };
  if (x > MAQ.x0 && x < MAQ.x1) return arco(MAQ); if (x > PANOL.x0 && x < PANOL.x1) return arco(PANOL); if (x > SALA.x0 && x < SALA.x1) return arco(SALA); if (x > PASO.x0 && x <= SALA.x0) return PASO.h;
  if (abs(x - PIEZA.x) < 3.5) return EXP - 1.2; return 0;
}
// ---------- fachada ---------- [F] torres, almenas y puertas; [H] acortada
export const FACH = { x: -36, z: -13, torre: 7.2, r: 2.4, alto: 9.4, muro: 7.4, puerta: 18.8, fin: 23 };
// ---------- monte ----------
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.17 + 1.7) + 0.3 * sin(x * 0.67 - z * 0.53) + 0.2 * sin(z * 1.13 + x * 0.81 + 2);
export const PENA = { x: -17, z: -25, alto: 18.6 }; // [F] el peñasco con el puesto de observación encima
export function monte(x, z) {
  if (x < FACH.x) return 0; const d = hypot(x - PIEZA.x, z - PIEZA.z); let y = 7.1 + 3.6 * suave(-36, -10, x) + 0.55 * N(x, z) * suave(17, 21, d);
  // Peñasco calizo: paredes, repisas y dos puntas menores
  const w = 1.5 * N(x * 1.5, z * 1.5) + 0.7 * sin(x * 2.3 - z * 1.7), p = hypot(x - PENA.x, (z - PENA.z) * 1.1), sube = (d, r0, r1, h) => { const u = suave(r0, r1, d + w * suave(r1, r1 + 1.5, d)), e = u * 5; return (h - y) * ((Math.floor(e) + suave(0.25, 0.85, e % 1)) / 5 * 0.65 + 0.35 * u); };
  y += max(0, sube(p, 9.4, 3.3, PENA.alto)); y += max(0, sube(hypot(x + 24.5, z + 30.5), 4.6, 0.6, 14.6)); y += max(0, sube(hypot(x + 8.4, z + 30), 5, 0.7, 15.4)); if (p < 3.4) y = PENA.alto;
  y += (EXP - 0.12 - y) * suave(21, 17.2, d) * (p < 9 ? suave(5, 9, p) : 1);
  const s = x + 2.5 * N(x * 0.5, z * 0.7) - 27; if (s > 0) y -= 0.95 * s + 0.028 * s * s - 0.9 * N(x * 0.9, z * 0.9) * suave(0, 3, s); return max(BASE + 0.8, y);
}
export const cortado = (x, z) => x > FACH.x + 1 && z > CORTE;
export function suelo(x, z) { if (x < FACH.x) return 0; if (cortado(x, z)) return min(0, monte(x, z)); return monte(x, z); }
export const enExplanada = (x, z) => hypot(x - PIEZA.x, z - PIEZA.z) < PIEZA.r;
// ---------- el ciclo ----------
const tramo = (t, ...l) => { for (let i = 0; i + 1 < l.length; i++) { const [a, v] = l[i], [b, w] = l[i + 1]; if (t <= b) return v + (w - v) * suave(a, b, max(a, t)); } return l.at(-1)[1]; };
export const DISPARO = 70;
export function ciclo(T) {
  const t = ((T % CICLO) + CICLO) % CICLO, [px, py, pz] = PILA, E = ELEVA, ya = EXP + TUBO.munon - 4.1 * sin(CARGA), b = { t };
  // Proyectil: grúa, vagoneta, ascensor, teja y recámara
  b.bala = { x: tramo(t, [19, px], [30, 3.6], [34, E.x], [44, E.x], [48.5, 3.9], [49, 3.9], [52, 7.4]), y: tramo(t, [0, py], [5, 2.75], [14, 2.75], [18, 0.98], [30, 0.98], [33, 1.9], [34, 1.7], [43.5, 13.2], [48.5, ya], [52, ya + 0.09]), z: tramo(t, [6, pz], [14, VIA], [30, VIA], [33.5, E.z], [44, E.z], [48.5, PIEZA.z]), pica: tramo(t, [30.5, 0], [33.5, PI / 2], [44, PI / 2], [48, CARGA]), ve: t < 52.2 || t > 88 };
  b.saco = { x: tramo(t, [9, -8.6], [27, 4.9], [31, 4.9], [33.5, E.x2], [46, E.x2], [53, 3.9], [54, 3.9], [56, 6.2]), y: tramo(t, [31, 0.98], [33, 1.8], [36, 1.7], [46.5, 13], [53, ya]), z: tramo(t, [31, VIA2], [33.5, E.z], [49, E.z], [53, PIEZA.z]), pica: tramo(t, [31, 0], [33.5, PI / 2], [47, PI / 2], [52, CARGA]), ve: t < 56 || t > 88 };
  b.grua = { z: tramo(t, [6, pz], [14, VIA], [20, VIA], [29, pz]), y: tramo(t, [0, py], [5, 2.75], [14, 2.75], [18, 0.98], [19.5, 0.98], [21, 2.75], [80, 2.75], [86, py]) };
  b.carro = tramo(t, [19, px], [30, 3.6], [36, 3.6], [52, px]); b.carro2 = tramo(t, [9, -8.6], [27, 4.9], [36, 4.9], [54, -8.6]);
  b.cierre = tramo(t, [56, 1], [59, 0], [79, 0], [82, 1]); // 1 abierto
  b.alza = tramo(t, [59, CARGA], [66, TIRO], [73, TIRO], [79, CARGA]); b.giro = tramo(t, [59.5, 0], [66, DERIVA], [73, DERIVA], [79, 0]);
  const s = t - DISPARO; b.desde = s; b.retroceso = s < 0 ? 0 : s < 0.28 ? suave(0, 0.28, s) : 1 - suave(0.4, 3, s); b.luz = s < 0 || s > 0.5 ? 0 : suave(0, 0.05, s) * (1 - suave(0.08, 0.5, s)); b.aire = t > 82.5 && t < 86.5 ? 1 : 0;
  b.telefono = t > 60 && t < 72 ? 1 : 0; return b;
}
// ---------- cámara ----------
export const focosDe = { alta: 10, media: 7, ligera: 5 };
export const luz = { sol: [0xffe9cc, 4.6], relleno: [0xcdd0d2, 0x9a8a70, 1.5], rebote: [0xffffff, 0], entorno: 0.6, acabado: { exposicion: 1.45, halo: 0.05, bruma: [0.55, 0.6, 0.64], densidad: 0.0003 } };
export function macizo(x, z) {
  if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 1) return -14; if (z > CORTE) { if (x < FACH.x - 1.5 || x > FACH.x + 1.2) return min(0, suelo(x, z)); return FACH.muro + 2; }
  if (abs(x - FACH.x) < 2.6) return FACH.alto + 2.4; const a = x - PIEZA.x, b = z - PIEZA.z; if (abs(a) < 5.8 && abs(b) < 2.9) return EXP + 4; if (a > 0 && a < 16 && abs(b) < 1) return EXP + 4.6; return monte(x, z);
}
export const vistas = {
  conjunto: { texto: 'La batería', a: -0.42, b: 0.3, d: 104, t: [-3, 3.4, -9], vertical: { a: -0.3, b: 0.5, d: 178, t: [-3, 3, -8] } },
  fachada: { texto: 'La fachada', a: -1.42, b: 0.13, d: 36, ancho: 1.4, t: [-36, 4.4, -13] },
  puertas: { texto: 'La boca del túnel', a: -1.0, b: 0.12, d: 15, ancho: 1.4, t: [-36, 2.4, 5.4] },
  corte: { texto: 'Los túneles', a: 0, b: 0.2, d: 47, ancho: 1.8, t: [-10, 4, 0] },
  maquinas: { texto: 'La sala de máquinas', a: 0.08, b: 0.14, d: 15.5, ancho: 1.4, t: [-27.2, 1.8, -2.5] },
  panol: { texto: 'El pañol de proyectiles', a: 0.02, b: 0.24, d: 15.5, ancho: 1.4, t: [-10, 1.5, -4] },
  polvoras: { texto: 'El repuesto de pólvoras', a: -0.5, b: 0.7, d: 15, ancho: 1.4, t: [-10, 0.6, 7] },
  carga: { texto: 'La sala de carga', a: -0.25, b: 0.16, d: 13, ancho: 1.4, t: [3, 1.7, 0.4] },
  pozo: { texto: 'El pozo giratorio', a: 0.05, b: 0.1, d: 25, ancho: 1.2, t: [7, 6.4, 0] },
  bala: { texto: 'El viaje del proyectil', ancla: 'bala', a: 0.2, b: 0.2, d: 10, ancho: 1.3, t: [0, 0.3, 0], abre: true },
  canon: { texto: 'El cañón', a: 0.5, b: 0.12, d: 36, ancho: 1.4, t: [12, 13.4, -1] },
  dentro: { texto: 'Dentro del carapacho', a: -0.5, b: 0.42, d: 12.5, ancho: 1.4, t: [5.4, 12.8, -0.8], abre: true },
  boca: { texto: 'La boca de la pieza', a: 1.15, b: 0.1, d: 12, ancho: 1.3, t: [21.5, 14, -1] },
  pena: { texto: 'El puesto de observación', a: 0.5, b: 0.2, d: 15, ancho: 1.4, t: [-17, 20, -25] },
  acantilado: { texto: 'El acantilado', a: 0.95, b: 0.24, d: 62, ancho: 1.3, t: [24, 6, -8] },
}; void cos;
