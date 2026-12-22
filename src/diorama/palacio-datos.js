// Plano común del Palacio Consistorial. Metros; y = 0 es la plaza, +Z mira a la plaza (este), −X apunta al puerto (sur).
// Planta: contorno de OpenStreetMap (way 48609517), girado para que la fachada principal mire al frente y regularizado
// menos de 0,3 m. Alturas: aproximadas, tomadas de una foto frontal a escala del cuerpo central (20,0 m de ancho).
const { sin, cos, atan2, hypot, PI } = Math;
export const planta = {
  punta: { x: -27.9, z: -7.88, r: 4.2, a0: (-135.9 * PI) / 180, a1: 0 }, // torre del reloj: arco de la normal exterior, de sur a este
  esquinas: [[26.84, -3.68], [29.32, -7.53], [10.55, -45.27], [5.86, -46.43]],
  cuerpo: { x: 10.02, z: 0, fondo: -3.68 }, // cuerpo central, que avanza sobre las alas
};
const P = planta.punta, S0 = [P.x + P.r * sin(P.a0), P.z + P.r * cos(P.a0)], [E, N, W, V] = planta.esquinas;
const cara = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, l, yaw: atan2(nx, nz), n: [nx, nz] }; };
// Cada fachada se dibuja con O.at(c.x, 0, c.z, c.yaw, …): local +X a la derecha de quien la mira, +Z hacia fuera, paño en z = 0.
export const caras = {
  alaIzq: cara([P.x, -3.68], [-10.02, -3.68]), centro: cara([-10.02, 0], [10.02, 0]), alaDer: cara([10.02, -3.68], E),
  chaflanN: cara(E, N), poniente: cara(N, W), chaflanSO: cara(W, V), sur: cara(V, S0),
};
// Ejes de los vanos en x local de cada cara; «fin» son los tramos de esquina con balcón y óculo; «centro», los cuerpos salientes.
const L = caras.poniente.l, LS = caras.sur.l;
export const vanos = {
  alaIzq: { l: caras.alaIzq.l, fin: [-18.96 - -23.9 - 9.9 + 0], normal: [] },
  alaDer: { l: caras.alaDer.l, fin: [], normal: [] },
  poniente: { l: L, fin: [-L / 2 + 2.75, L / 2 - 2.75], normal: [-L / 2 + 6.95, -L / 2 + 10.35, L / 2 - 10.35, L / 2 - 6.95], centro: { x: 0, w: L - 24.4, sale: 0.45 } },
  sur: { l: LS, fin: [-LS / 2 + 2.75, LS / 2 - 3.1], normal: Array.from({ length: 13 }, (_, i) => -LS / 2 + 5.2 + ((i + 0.5) * (LS - 10.75)) / 13), centro: { x: -LS / 2 + 5.2 + (LS - 10.75) / 2, w: 3.1, sale: 0.2 } },
};
{ const f = (c, xs) => xs.map((x) => x - caras[c].x); vanos.alaIzq.fin = f('alaIzq', [-24.0]); vanos.alaIzq.normal = f('alaIzq', [-19.55, -16.15, -12.75]); vanos.alaDer.fin = f('alaDer', [24.0]); vanos.alaDer.normal = f('alaDer', [12.75, 16.15, 19.55]); }
export const MEDIO_FIN = 2.35; // medio ancho del tramo de esquina
// Alturas (cotas desde la plaza)
export const alt = {
  zocalo: 0.8, bajo: 0.9, // remate del zócalo rosado; suelo de la planta baja
  imposta: [5.85, 6.3], noble: 6.3, // moldura entre plantas; suelo de la planta noble
  ventanaBaja: { w: 1.5, y0: 1.6, arranque: 3.95 }, ventanaNoble: { w: 1.25, y0: 7.2, y1: 9.85 }, ventanaAtico: { w: 0.62, y0: 11.95, y1: 13.35, sep: 0.42 },
  imposta2: [11.2, 11.5], cornisa: [13.55, 14.6], // cornisa corrida de las alas
  fin: { cornisa: [14.0, 15.1], pretil: 16.0 }, // los tramos de esquina suben un poco más
  centro: { cornisa: [14.1, 15.7], pretil: 17.0, frontis: 23.0 }, desvan: 13.4,
};
export const portico = { x: 6.35, z: 4.0, entabla: [5.35, 6.7], baranda: 7.65, columnas: [-4.75, -2.55, -1.55, 1.55, 2.55, 4.75], zc: 3.35, puertas: [-3.6, 0, 3.6], escalones: { n: 6, alto: 0.15, huella: 0.36 } };
export const cupulas = {
  grande: { x: 0, z: -8.4, a: 7.0, b: 5.2, y0: 16.6, y1: 25.0, corona: 26.2, punta: 30.0 }, // planta rectangular 2a × 2b
  norte: { x: 24.55, z: -7.9, yaw: (caras.chaflanN.yaw), a: 3.3, y0: 15.6, y1: 20.6, punta: 22.0 },
  suroeste: { x: 7.45, z: -42.25, yaw: (caras.chaflanSO.yaw), a: 3.3, y0: 15.6, y1: 20.6, punta: 22.0 },
  reloj: { x: P.x, z: P.z, r: 3.3, y0: 15.4, y1: 18.9, balcon: 19.3, linterna: [20.6, 23.8], punta: 26.6, eje: (-68 * PI) / 180, esfera: { y: 16.0, r: 0.72 } }, // eje: hacia donde mira la esfera
};
export const HORA = [18, 40]; // la que marca el reloj al empezar; las campanas suenan de acuerdo con ella
// Interior. Caja de escalera detrás del vestíbulo; el hueco es la abertura de la galería de la planta noble.
export const escalera = {
  vestibulo: { x: 7.6, z0: -12, z1: -1.0, techo: 5.75 }, caja: { x: 8.2, z0: -21.4, z1: -10, techo: 13.3 }, hueco: { x: 6.1, z0: -20, z1: -12 },
  tramo: { z0: -12.4, z1: -16.6, w: 3.6, n: 14 }, rellano: { z0: -19.4, z1: -16.6, y: 3.19 }, curvos: { n: 19, w: 1.8, llega: [4.5, -12] }, claraboya: { x: 4.2, z0: -19.2, z1: -12.4, y: 14.0 },
};
export const despacho = { punta: { x: P.x, z: P.z, r: 3.72 }, x1: -19.9, z0: -11.6, z1: -4.15, y: 6.3, techo: 11.0 };
// Terreno: maqueta rectangular con un ángulo de dársena detrás, hacia el sur (el agua está mucho más cerca que en la realidad).
export const suelo = { x: [-50, 41], z: [-57, 28], canto: [[-50, -11.8], [-4.3, -57]], agua: -1.6 };
export const contorno = [[-50, 28], [41, 28], [41, -57], [-50, -57]];
export const enAgua = (x, z) => { const [[ax, az], [bx, bz]] = suelo.canto; return (bx - ax) * (z - az) - (bz - az) * (x - ax) < 0; };
// Envolvente cerrada de las alas (sin el cuerpo central), con la normal hacia fuera; suave en la punta curva.
export function envolvente(n = 22) {
  const o = []; for (let i = 0; i <= n; i++) { const a = P.a0 + ((P.a1 - P.a0) * i) / n; o.push([P.x + P.r * sin(a), P.z + P.r * cos(a)]); }
  return [...o, ...planta.esquinas];
}
const poli = envolvente(12);
export const enPalacio = (x, z, m = 0) => {
  if (Math.abs(x) < planta.cuerpo.x + m && z < planta.cuerpo.z + m && z > -6) return true;
  let d = 1e9; for (let i = 0; i < poli.length; i++) { const a = poli[i], b = poli[(i + 1) % poli.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; d = Math.min(d, ((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l); }
  return d > -m;
};
export const piso = (x, z) => (Math.abs(x) < portico.x + 0.4 && z < portico.z + 2.2 && z > 0 ? Math.max(0, Math.min(0.9, (portico.z + 2.2 - z) * 0.42)) : enAgua(x, z) ? suelo.agua : 0);
// Altura de lo construido, para que la cámara no entre en la piedra
export function macizo(x, z, abierto) {
  if (abierto && ((Math.abs(x) < 8 && z < -10.2 && z > -21.2) || (x > -31.4 && x < -20 && z > -11.5 && z < -4.2))) return 6.4;
  const c = cupulas, cerca = (q, r) => hypot(x - q.x, z - q.z) < r;
  if (!abierto) { if (Math.abs(x) < 7.4 && z > -13.8 && z < -2.6) return 26.5; if (cerca(c.reloj, 3.6)) return hypot(x - c.reloj.x, z - c.reloj.z) < 1.9 ? 25 : 20; if (cerca(c.norte, 4.2) || cerca(c.suroeste, 4.2)) return 21.5; }
  if (Math.abs(x) < 10.4 && z < 0.6 && z > -6) return abierto ? 17.2 : z > -2 ? 23.4 : 17.4;
  if (enPalacio(x, z, 0.7)) return abierto ? 15.2 : 17.2;
  if (Math.abs(x) < portico.x + 0.5 && z < portico.z + 0.5 && z > 0) return 7.8;
  return piso(x, z);
}
// Interiores que se ven desde dentro (de cerca, la cámara respeta la caja) o sin tejados
export const salas = {
  vestibulo: { min: [-6.6, 1.4, -19.6], max: [6.6, 5.3, -1.8], d: 19 }, galeria: { min: [-7.4, 6.9, -20.6], max: [7.4, 12.3, -10.5], d: 17 },
  despacho: { min: [-30.6, 6.9, -10.9], max: [-20.5, 10.5, -4.7], d: 11 },
};
export const vistas = {
  conjunto: { texto: 'Conjunto', t: [-3, 7, -9], a: -0.42, b: 0.3, d: 104 },
  plaza: { texto: 'Plaza', t: [-1, 8.6, 0], a: 0.34, b: 0.03, d: 50, vertical: { t: [2, 10, 0], a: 0.3, b: 0.05, d: 62 } },
  portico: { texto: 'Pórtico', t: [0, 4.8, 2], a: -0.42, b: 0.05, d: 20 },
  reloj: { texto: 'Reloj', t: [-29.2, 17.6, -7.6], a: -1.02, b: 0.06, d: 24 },
  cupulas: { texto: 'Cúpulas', t: [6, 18, -9], a: 0.5, b: 0.42, d: 46 },
  escalera: { texto: 'Escalera', t: [0, 4.4, -15.5], a: 0, b: -0.1, d: 11.2, ancho: 1 },
  galeria: { texto: 'Galería', t: [0, 7.7, -12.6], a: PI, b: 0.2, d: 7.8, ancho: 1 },
  despacho: { texto: 'Despacho', t: [-26.2, 7.5, -8.2], a: 1.3, b: 0.2, d: 5.5, ancho: 1 },
  paseo: { texto: 'Paseo', t: [-14, 2.2, 13], a: 0.62, b: 0.1, d: 17 },
  muelle: { texto: 'Muelle', t: [-20, 6, -28], a: -2.35, b: 0.14, d: 40 },
};
// Farolas monumentales de la plaza (basa de piedra) y del muelle
export const farolas = [[-21, 9], [-10.5, 11], [10.5, 11], [21, 9], [35, -6], [-38.6, 1], [-28, -21.8], [-14, -35.6]];
