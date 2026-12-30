// El muelle de Alfonso XII en la Velada Marítima del 25 de julio de 1972. Metros; el monumento de Cavite, en el origen; +z es la dársena.
// [D] consta en una fuente; [F] visto en fotografías; [C] calculado; [H] hipótesis.
import { suave } from './aire.js';
import { vuelta } from './foto-maqueta.js';
const { sin, cos, abs, max, hypot, atan2, PI } = Math, H = PI / 2;
export const B = [-74, 74, -80, 112], BASE = -18, CICLO = 240, AGUA = -1.6, CANTIL = 40, MURALLA = { x: 37, z: -51, y: 9 }, PALACIO = { x: -24.9, z: -54, corte: -79.9 };
export const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(...B);
export const LUNA = [0.3, 0.46, 0.8]; // [C] luna llena aquella noche, alta en el sur hacia las once y media; la dársena queda al sur
export const TRIBUNA = { x: -2, z: 31.4, w: 17, f: 6.4, y: 0.9 }, ESCALA = { x: 27, w: 5 }; // [D] tribuna presidencial en el muelle; [H] su sitio y sus medidas
const N = (x, z) => 0.5 * sin(x * 0.23 + z * 0.17 + 0.6) + 0.3 * sin(x * 0.51 - z * 0.43 + 1);
export const pisa = (x, z) => (z > CANTIL ? -11 + 0.3 * N(x, z) : x > MURALLA.x && z < MURALLA.z ? MURALLA.y : 0);
// ---------- la mar ----------
// Las tres olas largas del dibujo del agua (velada-agua.js); de ellas sale el balanceo, para que lo que flota siga a la mar que se ve
export const OLAS = [[0.06, 0.636, 0.288, 1.42, 0], [0.044, 0.779, 0.674, 1.77, 0.9], [0.033, 1.451, 0.175, 2.15, 2.4]];
export const ola = (x, z, t) => { const qx = x + 0.9 * sin(z * 0.31 + t * 0.13) + 0.35 * sin(z * 0.93 - x * 0.4), qz = z + 0.9 * sin(x * 0.27 - t * 0.11) + 0.35 * sin(x * 0.81 + z * 0.5); let h = 0; for (const [a, kx, kz, w, f] of OLAS) h += a * sin(qx * kx + qz * kz + t * w + f); return h; };
// Un casco de eslora L y manga W: sube con la media de la mar que pisa y se inclina con la diferencia; lo grande, menos y más despacio
export function flota(x, z, yaw, L, W, t, d, fase = 0) { const s = sin(yaw), c = cos(yaw), n = 3, m = 2; let h = 0, pr = 0, po = 0, ba = 0, es = 0; for (let i = -n; i <= n; i++) for (let j = -m; j <= m; j++) { const u = (i / n) * L * 0.46, v = (j / m) * W * 0.46, k = ola(x + u * s + v * c, z + u * c - v * s, t); h += k; if (i > 0) pr += k; if (i < 0) po += k; if (j > 0) ba += k; if (j < 0) es += k; } const N = (2 * n + 1) * (2 * m + 1), a = n * (2 * m + 1), b = m * (2 * n + 1), g = 1 / (1 + L * 0.03), T0 = 0.62 / (1 + L * 0.035) + 0.34; d.sube = 1.2 * h / N + 0.035 * g * sin(t * T0 * 1.3 + fase); d.cabecea = -(pr / a - po / a) / (L * 0.5) * 1.3 + 0.010 * g * sin(t * T0 + fase * 1.7); d.balancea = (ba / b - es / b) / (W * 0.5) * 0.8 + 0.020 * g * sin(t * T0 * 1.17 + fase * 2.3); return d; }
// ---------- el tiempo ----------
export const FASES = [['desfile', 0, 118], ['escora', 118, 146], ['rescate', 146, 196], ['silencio', 196, 240]], HORA = { desfile: 6, paso: 92, escora: 121, rescate: 152, silencio: 202 };
export const hora = (t) => ((t % CICLO) + CICLO) % CICLO, fase = (t) => { const u = hora(t); return FASES.find((f) => u < f[2])[0]; };
export const velo = (t) => { const u = hora(t), pasa = (a, b, c, d) => suave(a, b, u) * (1 - suave(c, d, u)); return max(pasa(142.4, 145.6, 146.4, 149), pasa(194, 195.7, 196.3, 198.4), u > 236 ? suave(237, 239.6, u) : 1 - suave(0, 2, u)); }; // cierra a negro entre un tiempo y otro
export const dato = { t: 0, noche: true };
// ---------- las carrozas ----------
// [D] «Río Tajo», «Carnaval en Venecia» y «Aquarium»; [F] otras formas, de veladas de otros años; [H] medidas, orden y número
export const RUTA = vuelta([[-60, 55], [60, 55], [60, 96], [-60, 96]], 17), V = 1.1;
const o = { x: 0, z: 0 }, enX = (x) => { let s = 0, m = 1e9; for (let q = 0; q < RUTA.L; q += 0.25) { RUTA.en(q, o); if (abs(o.z - 55) < 0.2 && abs(o.x - x) < m) { m = abs(o.x - x); s = q; } } return s; };
export const avance = (u) => { const a = 100, b = 120; return u < a ? V * u : V * a + V * (b - a) * (1 - (1 - Math.min(1, (u - a) / (b - a))) ** 2) / 2; }; // todas aflojan a la vez hasta pararse
// Una barcaza no gira sobre un punto: el casco promedia la curva que tiene debajo, y su rumbo es la cuerda de popa a proa
const q0 = { x: 0, z: 0 }; export function navega(s, L, d) { let x = 0, z = 0, ax = 0, az = 0, bx = 0, bz = 0; const n = 14; for (let i = 0; i <= n; i++) { RUTA.en(s + L * (i / n - 0.5), q0); x += q0.x; z += q0.z; if (i < 5) { ax += q0.x; az += q0.z; } else if (i > n - 5) { bx += q0.x; bz += q0.z; } } d.x = x / (n + 1); d.z = z / (n + 1); d.yaw = atan2(bx - ax, bz - az); return d.yaw; }
export const FIN = enX(3) - avance(CICLO), PASO = RUTA.L / 6;
export const CARROZAS = [['rio', 24, 8.4], ['venecia', 22, 7], ['aquarium', 20, 7], ['molino', 18, 6.6], ['cisne', 12, 4.6], ['pagoda', 20, 6.6]].map(([n, L, W], i) => ({ n, L, W, i, s0: FIN + (i ? 6 - i : 0) * PASO }));
export const sitio = (n, t, d = { x: 0, z: 0 }) => { const c = CARROZAS.find((q) => q.n === n), u = hora(t), f = fase(t), s = c.s0 + avance(u); if (f === 'rescate' || f === 'silencio') { const k = c.i; if (!k) { d.x = 5; d.z = 55.5; d.yaw = H; return d; } d.x = [0, -52, -22, 14, 40, 61][k]; d.z = [0, 101, 103, 102, 101, 99][k]; d.yaw = -H; return d; } navega(s, max(c.L, 20), d); return d; };
export const lancha = (c, t, d) => { navega(c.s0 + avance(hora(t)) + c.L / 2 + 12, 13, d); return d; }; // la que tira de cada carroza
export const escora = (t) => { const u = hora(t), f = fase(t); return f === 'rescate' ? 1.28 : f === 'silencio' ? 1.42 : 0.17 * suave(121, 145, u) ** 1.35; }; // [D] se inclinó poco a poco a babor, el lado del muelle
export const hunde = (t) => ({ rescate: -4.4, silencio: -5.6 }[fase(t)] ?? -0.25 * suave(125, 145, hora(t)));
export const encendido = (t) => { const f = fase(t); return f === 'rescate' || f === 'silencio' ? 0 : 1 - suave(139.5, 142.5, hora(t)); };
export const fiesta = (t) => ({ rescate: 0.16, silencio: 0.0 }[fase(t)] ?? 1);
export function macizo(x, z) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40;
  if (x < 4.5 && x > -53 && z < PALACIO.z + 1.4) return x > -7 ? 27 : 19; if (x > MURALLA.x - 1 && z < MURALLA.z + 1) return MURALLA.y + 1.6;
  const r = max(abs(x), abs(z)); if (r < 1.5) return 15.4; if (r < 3.4) return 6.3; if (r < 4.4) return 2.9; if (r < 8.4) return 1.5;
  if (abs(x - TRIBUNA.x) < TRIBUNA.w / 2 + 0.3 && abs(z - TRIBUNA.z) < TRIBUNA.f / 2 + 0.3) return 1.2;
  if (z > CANTIL + 2) { const d = { x: 0, z: 0 }; for (const c of CARROZAS) { sitio(c.n, dato.t, d); const a = x - d.x, b = z - d.z, u = a * sin(d.yaw) + b * cos(d.yaw), v = a * cos(d.yaw) - b * sin(d.yaw); if (abs(u) < c.L / 2 + 0.4 && abs(v) < c.W / 2 + 0.3) return c.n === 'rio' ? (fase(dato.t) === 'rescate' ? 2.4 : 8.4) : 3; } }
  return z > CANTIL ? AGUA + 0.9 : 0.6;
}
export const focosDe = { alta: 26, media: 20, ligera: 12 };
export const luz = { sol: [0xb4c8f4, 0.85], relleno: [0x3c4870, 0x2a2226, 0.42], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 3.1, halo: 0.085, bruma: [0.012, 0.015, 0.025], densidad: 0.0016, limite: 850 } };
const m = (n, d = 20, seg = 0) => [HORA[n], CICLO, d + seg];
export const vistas = {
  conjunto: { texto: 'Veinticinco de julio de 1972', a: 0.42, b: 0.3, d: 168, t: [-2, 0, 44], momento: m('desfile', 110), vertical: { a: 0.5, b: 0.52, d: 330, t: [-2, 0, 34] } },
  desfile: { texto: 'El desfile por la dársena', a: PI + 0.42, b: 0.16, d: 74, t: [-4, 3, 74], momento: m('desfile', 110), vertical: { a: PI + 0.3, b: 0.2, d: 92, t: [-8, 3, 72] } },
  rio: { texto: '«Río Tajo»', a: 1.0, b: 0.12, d: 33, ancho: 1.25, t: [0, 5.2, 0], ancla: 'rio', momento: m('desfile', 110), vertical: { a: 1.0, b: 0.14, d: 44, t: [0, 5.6, 0] } },
  galerias: { texto: 'Galerías de barco de río', a: 0.95, b: 0.09, d: 25, ancho: 1.2, t: [0, 4.6, 1.5], ancla: 'rio', momento: m('desfile', 110) },
  rueda: { texto: 'La rueda y el nombre', a: -H - 0.5, b: 0.12, d: 22, ancho: 1.2, t: [-10, 3.4, 0], ancla: 'rio', momento: m('paso', 20) },
  venecia: { texto: '«Carnaval en Venecia»', a: 0.5, b: 0.12, d: 25, ancho: 1.3, t: [0, 3.4, 0], ancla: 'venecia', momento: m('desfile', 110) },
  aquarium: { texto: '«Aquarium»', a: 0.5, b: 0.12, d: 23, ancho: 1.3, t: [0, 3.2, 0], ancla: 'aquarium', momento: m('desfile', 110) },
  molino: { texto: 'Un molino de luz', a: 0.6, b: 0.1, d: 25, ancho: 1.3, t: [0, 4.2, 0], ancla: 'molino', momento: m('desfile', 110) },
  cisne: { texto: 'Las embarcaciones pequeñas', a: 0.7, b: 0.12, d: 21, ancho: 1.3, t: [0, 2.8, 0], ancla: 'cisne', momento: m('desfile', 110) },
  pagoda: { texto: 'La pagoda y la serpiente', a: 0.6, b: 0.1, d: 25, ancho: 1.3, t: [0, 4, 0], ancla: 'pagoda', momento: m('desfile', 110), vertical: { a: PI + 0.6, b: 0.2, d: 46, t: [0, 4, 0] } },
  tribuna: { texto: 'La tribuna del muelle', a: 0.4, b: 0.17, d: 40, ancho: 1.3, t: [-3, 2.4, 33], momento: m('desfile', 110) },
  microfono: { texto: 'Los premios, por el micrófono', a: -1.12, b: 0.24, d: 28, ancho: 1.2, t: [9, 2.4, 33.4], momento: m('desfile', 110) },
  publico: { texto: 'La ciudad, sentada al fresco', a: PI - 0.3, b: 0.24, d: 30, ancho: 1.3, t: [-24, 1.6, 44], momento: m('desfile', 110) },
  ninos: { texto: 'En primera fila', a: PI + 0.12, b: 0.3, d: 27, ancho: 1.2, t: [-15, 1.6, 44], momento: m('desfile', 110) },
  paso: { texto: 'Pasa ante la tribuna', a: PI + 0.78, b: 0.07, d: 36, ancho: 1.3, t: [-3, 4.4, 52], momento: m('paso', 24), vertical: { a: PI + 0.2, b: 0.1, d: 46, t: [-1, 5, 54] } },
  luna: { texto: 'Luna llena en la dársena', a: PI + 0.32, b: -0.3, d: 34, ancho: 1.3, t: [-8, 13, 66], momento: m('desfile', 110) },
  escora: { texto: 'Se inclina hacia el muelle', a: H - 0.42, b: 0.1, d: 36, ancho: 1.3, t: [3, 4.4, 54], momento: m('escora', 18) },
  rescate: { texto: 'Todos los barcos acuden', a: 0.62, b: 0.3, d: 44, ancho: 1.3, t: [6, 0, 52], momento: m('rescate', 38) },
  lanchas: { texto: 'Manos que ayudan', a: 0.75, b: 0.24, d: 25, ancho: 1.3, t: [-6, 0.4, 54], momento: m('rescate', 38) },
  mantas: { texto: 'Mantas en el muelle', a: 0.5, b: 0.24, d: 26, ancho: 1.3, t: [24.5, 1.1, 36.4], momento: m('rescate', 38) },
  ambulancias: { texto: 'Ambulancias y bomberos', a: 0.7, b: 0.2, d: 24, ancho: 1.3, t: [34, 1.4, 27], momento: m('rescate', 38) },
  silencio: { texto: 'La noche en que se acabó', a: PI + 0.5, b: 0.17, d: 76, t: [4, 2, 72], momento: m('silencio', 30), vertical: { a: PI + 0.5, b: 0.2, d: 90, t: [4, 4, 72] } },
  sillas: { texto: 'Las sillas vacías', a: PI + 0.24, b: 0.12, d: 13, ancho: 1.3, t: [-33, 0.9, 37], momento: m('silencio', 30) },
};
export const silueta = [...rect(...B).flatMap(([x, z]) => [[x, BASE - 1, z], [x, 8, z]]), [0, 15.5, 0], [-2, 28, -60]]; void hypot;
