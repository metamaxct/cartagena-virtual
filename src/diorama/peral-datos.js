// El submarino Peral por dentro, 7 de junio de 1890: más de una hora navegando a diez metros. Metros; proa hacia −x, el costado abierto hacia +z, y = 0 en la superficie.
// [D] consta en una fuente; [P] visto en el plano firmado por Peral, sin calcarlo; [H] hipótesis para la maqueta.
const { sin, cos, PI, max, min, abs, hypot, sqrt } = Math, H = PI / 2;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const EJE = -10; // [D] diez metros de profundidad
export const X0 = -17, X1 = 17, Z0 = -8, Z1 = 6.4, AGUA = 2.3, FONDO = -15, BASE = -17.4, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]]; // [H] trozo de mar
export const SOL = [-0.42, 0.74, 0.52];
// ---------- casco ---------- [D] 22 metros de eslora, 2,87 de manga y 2,76 de puntal; huso de sección casi circular
export const L = 22, RZ = 1.435, RY = 1.38, FORRO = 0.045;
export const grueso = (x) => max(x < 0 ? 0.178 : 0.035, 1 - abs((2 * x) / L) ** 2.4); // 1 en el centro, casi 0 en las puntas
export const casco = (x, f, m = 0) => { const r = grueso(x); return [x, max(0.02, RY * r - m) * cos(f), max(0.02, RZ * r - m) * sin(f)]; }; // f = 0 arriba, crece hacia +z
export const TAJO = [0.4, 2.5]; // [H] ángulos entre los que se abre el costado
export const dentroDe = (x, y, z, m = 0) => { const r = grueso(x), a = RY * r - m, b = RZ * r - m; return a > 0 && b > 0 && (y / a) ** 2 + (z / b) ** 2 < 1; };
export const PISO = { y: -0.62, x0: -6.3, x1: 8 }; // [H] piso de tablas sobre los acumuladores
export const medio = (x, y, m = 0.05) => { const r = grueso(x), a = RY * r - m; return abs(y) < a ? (RZ * r - m) * sqrt(1 - (y / a) ** 2) : 0; };
export const cuadernas = Array.from({ length: 27 }, (_, i) => -9.1 + i * 0.7); // [H] separación
// ---------- torreta ---------- [P] en el centro, con la escotilla y el tubo óptico
export const TORRE = { x: -0.55, a: 1.2, b: 0.54, y0: 1.18, y1: 2.14 }, LENTE = { x: -1.12, y: 3.55 }, MASTIL = { x: -0.2, y: 3.95 };
export const hueco = (x) => { const u = (x - TORRE.x) / (TORRE.a - 0.02); return abs(u) < 1 ? Math.asin(((TORRE.b - 0.02) * sqrt(1 - u * u)) / (RZ * grueso(x))) : 0; }; // medio ángulo de casco que falta bajo la torreta
export const PLATAFORMA = { x0: -1.72, x1: 0.62, y: 0.28, b: 0.62 }; // [P]
// ---------- proa ----------
export const TUBO = { x0: -10.95, x1: -6.35, r: 0.215 }, TORPEDO = { L: 4.35, r: 0.176 }; // [D] tubo de 360 mm; torpedos de 350
export const CARRIL = { x: -3.85, y: -0.4, z: 0.32 }, REPUESTO = { x: -4.9, y: 0.36, z: -0.72 }; // [H] torpedos fuera del tubo
export const APARATO = { x: -3.55, z: -0.82 }; // [D] entre la torreta y la proa
export const VERTICALES = [-8.55, 8.35]; // [D] una hélice vertical en cada extremo; [P] sitio
// ---------- centro y popa ----------
export const RUEDA = { x: 0.98, z: -0.12 }, CUADRO = { x: 3.0, z: -1.13 }, PURIFICA = { x: 4.62, z: -0.72 }, BOMBA = { x: 5.75, z: 0.56 }, MOTOR = { x: 7.25, z: 0.5 }, EJES = 0.55, HELICE = 10.45, TIMON = { x0: 8.75, x1: 9.95 };
// [D] 613 acumuladores: bajo el piso y en dos bancadas
export const ACUM = { total: 613, w: 0.145, h: 0.3, d: 0.166 };
export const acumuladores = (() => {
  const o = [], lado = []; for (const s of [-1, 1]) for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) lado.push([0.85 + i * 0.156, -0.56, s * (0.88 + j * 0.18), s]);
  for (let i = 0; i < 60; i++) for (const s of i ? [-1, 1] : [1]) for (let k = -6; k <= 6; k++) for (const y of [PISO.y - 0.045 - ACUM.h, PISO.y - 0.06 - 2 * ACUM.h]) { const x = 0.3 + s * i * 0.156, z = k * 0.175; if (o.length + lado.length < ACUM.total && x > -6 && x < 6.4 && medio(x, y, 0.07) > abs(z) + 0.083) o.push([x, y, z, 0]); }
  return [...o, ...lado];
})();
// ---------- gente ---------- [D] once a bordo; [H] el puesto de cada uno
const P = PISO.y, Q = PLATAFORMA.y;
export const GENTE = [
  { k: 'p_torre', x: 0.24, y: Q, z: 0, g: -H, alto: 1.7, que: 'mirillas' }, { k: 'p_mesa', x: -0.5, y: Q + 0.4, z: 0, g: -H, alto: 0.95, pie: 0.4, sienta: 1, que: 'mesa' },
  { k: 'p_reloj', x: -2.12, y: P, z: -0.3, g: 0.35, alto: 1.7, que: 'reloj' }, { k: 'p_aparato', x: -3.0, y: P, z: -0.38, g: -2.35, alto: 1.7, que: 'aparato' },
  { k: 'p_torpedo', x: -4.55, y: P, z: -0.3, g: 0.1, alto: 1.56, que: 'torpedo' }, { k: 'p_cierre', x: -5.62, y: P + 0.4, z: -0.3, g: -H + 0.45, alto: 0.93, pie: 0.4, sienta: 1, que: 'cierre' },
  { k: 'p_timon', x: 1.46, y: P, z: RUEDA.z, g: -H, alto: 1.7, que: 'timon' }, { k: 'p_notas', x: 2.15, y: -0.2, z: -0.74, g: 0.25, alto: 0.95, pie: 0.4, sienta: 1, que: 'notas' },
  { k: 'p_cuadro', x: 3.05, y: P, z: -0.53, g: PI - 0.25, alto: 1.7, que: 'cuadro' }, { k: 'p_aire', x: 4.05, y: P + 0.4, z: -0.42, g: 0.75, alto: 0.95, pie: 0.4, sienta: 1, que: 'aire' }, { k: 'p_aceite', x: 5.15, y: P, z: -0.05, g: H - 0.25, alto: 1.56, que: 'bomba' },
];
// ---------- reloj ----------
export const CICLO = 48; // [H] una corrección de profundidad y vuelta a empezar
export function ciclo(T) {
  const t = ((T % CICLO) + CICLO) % CICLO, pulso = (a, b, m = 1.4) => suave(a, a + m, t) * suave(b, b - m, t);
  const error = 0.25 * suave(4, 12, t) * suave(24, 14, t) - 0.2 * suave(28, 35, t) * suave(46, 37, t); // [D] no pasó de dos o tres decímetros
  return { t, hondo: 10 + error, proa: pulso(11, 24) - 0.8 * pulso(34, 45), popa: 0.85 * pulso(12, 23) - pulso(35, 46), cala: 0.018 * sin(T * 0.35) + 0.05 * error, bomba: pulso(26, 40) };
}
export const giroDe = (T, cual) => { const n = Math.floor(T / CICLO), I = (t) => { let s = 0; const N = 96; for (let i = 0; i < N; i++) s += ciclo(((i + 0.5) * t) / N)[cual] * (t / N); return s; }; return n * ENTERO[cual] + I(T - n * CICLO); }; // vueltas dadas: la integral del pulso
const ENTERO = {}; for (const c of ['proa', 'popa', 'bomba']) { let s = 0; for (let i = 0; i < 480; i++) s += ciclo((i + 0.5) * 0.1)[c] * 0.1; ENTERO[c] = s; }
// ---------- fondo y superficie ----------
export const fondo = (x, z) => FONDO + 0.45 * sin(x * 0.31 + 1.3) * cos(z * 0.42) + 0.22 * sin(x * 0.83 + z * 0.6) + 1.5 * suave(9, 16, x - 0.35 * z) * (0.7 + 0.3 * sin(z * 1.1)) + 1.1 * suave(-11, -16, x + 0.3 * z) - 0.35 * suave(2, 6, z);
export const LANCHA = { x: 5.4, z: -3.6, yaw: -H + 0.12 }; // [D] varios barcos siguieron la prueba; [H] esta lancha de vapor
// ---------- cámara ----------
export const focosDe = { alta: 9, media: 8, ligera: 5 };
export const luz = { sol: [0xfff0d8, 3.3], relleno: [0xbfdbe8, 0x4e6470, 1.25], rebote: [0xffffff, 0], entorno: 0.55, acabado: { exposicion: 1.35, halo: 0.1, bruma: [0.42, 0.52, 0.58], densidad: 0.0004 } };
export function macizo(x, z, techado = true) {
  if (x < X0 || x > X1 || z < Z0 || z > Z1) return -60; let h = fondo(x, z) + 0.35; const r = abs(x) < L / 2 ? RZ * grueso(x) : 0;
  if (abs(x) < L / 2 && z > -r - 0.12 && z < (techado ? r + 0.12 : 0.75)) h = EJE + (abs(x - TORRE.x) < 1.5 ? 2.3 : RY * grueso(x) + 0.15); if (hypot((x - LANCHA.x) / 7, (z - LANCHA.z) / 2) < 1) h = max(h, 3.4); return h;
}
const Y = EJE;
export const vistas = {
  conjunto: { texto: 'A diez metros', a: -0.22, b: 0.09, d: 33, ancho: 1.7, t: [0, -7.2, -1], abre: true, vertical: { a: -0.5, b: 0.2, d: 74, t: [0, -7, -1] } },
  casco: { texto: 'El casco cerrado', a: -0.62, b: 0.16, d: 21, ancho: 1.6, t: [-1, Y + 0.3, 0] },
  corte: { texto: 'Abierto por la mitad', a: 0.05, b: 0.14, d: 17.5, ancho: 1.7, t: [-0.2, Y + 0.3, 0], abre: true, vertical: { a: -0.7, b: 0.2, d: 30 } },
  tubo: { texto: 'El tubo lanzatorpedos', a: 0.42, b: 0.16, d: 6.8, ancho: 1.5, t: [-7.2, Y, 0], abre: true },
  torpedos: { texto: 'Los torpedos', a: 0.2, b: 0.22, d: 5, ancho: 1.4, t: [-4.7, Y + 0.1, 0], abre: true },
  aparato: { texto: 'El aparato de profundidades', a: 0.62, b: 0.14, d: 3.5, ancho: 1.2, t: [-3.2, Y + 0.35, -0.4], abre: true },
  torre: { texto: 'La torreta', a: -0.2, b: 0.1, d: 5, ancho: 1.2, t: [-0.5, Y + 1.25, 0], abre: true },
  mesa: { texto: 'La mesa del periscopio', a: -0.35, b: 0.42, d: 2.7, ancho: 1.1, t: [-0.85, Y + 1.0, 0], abre: true },
  timon: { texto: 'La rueda del timón', a: -0.42, b: 0.12, d: 3.7, ancho: 1.2, t: [1.4, Y + 0.3, -0.1], abre: true },
  pilas: { texto: 'Los acumuladores', a: 0.2, b: 0.34, d: 4.4, ancho: 1.4, t: [1.2, Y - 0.55, 0.3], abre: true },
  aire: { texto: 'El aire', a: -0.25, b: 0.14, d: 4, ancho: 1.3, t: [3.9, Y + 0.2, -0.4], abre: true },
  motores: { texto: 'Los motores', a: -0.35, b: 0.24, d: 5, ancho: 1.4, t: [6.6, Y - 0.05, 0], abre: true },
  helices: { texto: 'Las hélices', a: 0.95, b: 0.12, d: 6, ancho: 1.3, t: [9.7, Y, 0], abre: true },
  vertical: { texto: 'La hélice vertical', a: -0.4, b: 0.02, d: 4.2, ancho: 1.2, t: [VERTICALES[0], Y - 0.7, 0], abre: true },
  lancha: { texto: 'Arriba, buscándolo', a: -0.4, b: 0.2, d: 15, ancho: 1.4, t: [4.6, 1.2, -3.6], abre: true },
};
