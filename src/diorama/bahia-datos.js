// La bahía de Portmán (La Unión) en seis fechas: 1957, 1972, 1978, 1987, 1997 y hoy. Metros reales: x al este, z al sur, y = 0 en el mar; la obra entera se reduce con ESC al montarla.
// [D] consta en una fuente; [F] medido o visto en ortofotos; [H] hipótesis para la maqueta.
import { suave, dia } from './aire.js';
import { relieve as R, fondos as F, lejos as W, costas, caja, obras } from './bahia-relieve.js';
const { abs, max, min, hypot, floor, exp, sin } = Math;
export const ESC = 1 / 8, B = caja, [X0, X1, Z0, Z1] = caja, BASE = -52, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], SOL = [-0.5, 0.58, 0.64], CICLO = 240;
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), AL = new Uint16Array(bytes(R.b).buffer), FO = F.b.map(bytes), LE = new Uint16Array(bytes(W.b).buffer);
const red = (M, { paso, nx, nz, k }, x, z) => { const u = min(nx - 1.001, max(0, (x - X0) / paso)), v = min(nz - 1.001, max(0, (z - Z0) / paso)), i = floor(u), j = floor(v), f = u - i, g = v - j, a = j * nx + i; return k * ((M[a] * (1 - f) + M[a + 1] * f) * (1 - g) + (M[a + nx] * (1 - f) + M[a + nx + 1] * f) * g); };
// ---------- orillas: distancia con signo, positiva en el mar ----------
export const EPOCAS = [1957, 1972, 1978, 1987, 1997, 2026], P = 10, NX = (X1 - X0) / P + 1, NZ = (Z1 - Z0) / P + 1;
const pares = (l) => { const o = []; for (let i = 0; i < l.length; i += 2) o.push([l[i], l[i + 1]]); return o; }, redonda = (p, n) => { for (; n > 0; n--) p = [p[0], ...p.slice(1).flatMap((b, i) => { const a = p[i]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), p.at(-1)]; return p; };
export const orillas = EPOCAS.map((e, i) => redonda(pares(costas[e]), i > 0 && i < 4 ? 2 : 0));
export function distancias(l, cerrada, [nx, nz, p, x0, z0] = [NX, NZ, P, X0, Z0]) { // en rejilla; dentro del polígono, negativa
  const D = new Float32Array(nx * nz), q = cerrada ? [...l, l[0]] : [...l, [X1 + 900, -3e3], [X0 - 900, -3e3], l[0]], n = q.length - 1;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * p, z = z0 + j * p; let m = 1e12, c = false; for (let k = 0; k < n; k++) { const a = q[k], b = q[k + 1], ux = b[0] - a[0], uz = b[1] - a[1], t = min(1, max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))), d = (a[0] + ux * t - x) ** 2 + (a[1] + uz * t - z) ** 2; if (d < m) m = d; if (a[1] > z !== b[1] > z && x < a[0] + ((z - a[1]) * ux) / uz) c = !c; } D[j * nx + i] = Math.sqrt(m) * (c ? -1 : 1); }
  return D;
}
export const DIS = orillas.map((l) => distancias(l)), malla = { paso: P, nx: NX, nz: NZ, k: 1 };
export const orilla = (e, x, z) => red(DIS[e], malla, x, z), fondo = (e, x, z) => red(FO[e], F, x, z);
// Al pie del muelle de poniente hay calado: el terreno se hunde junto a la obra
const FRENTE = [[-338.2, -49.7], [-315.1, -57.2], [-345.7, -161.7], [-356, -186]], alMuelle = (x, z) => { let m = 99; if (x < -380 || x > -290 || z < -210 || z > -25) return m; for (let i = 0; i < 3; i++) { const a = FRENTE[i], b = FRENTE[i + 1], ux = b[0] - a[0], uz = b[1] - a[1], t = min(1, max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); m = min(m, hypot(a[0] + ux * t - x, a[1] + uz * t - z)); } return m; };
// La tierra y el fondo de 1957: relieve del IGN en tierra, isóbatas de 1957 en el mar
export const MOLE = { a: [-347, -43], b: [-325, -56], y: 1.9 }, CARBON = { x0: 88, x1: 104, z0: -436, z1: -322, y: 2.3 }; // [F] el muelle de poniente y el del centro de la playa
const N = (x, z) => 0.5 * sin(x * 0.031 + z * 0.017 + 0.6) + 0.3 * sin(x * 0.067 - z * 0.053 + 1) + 0.2 * sin(z * 0.113 + x * 0.081);
// Junto a la costa de levante las isóbatas no llegan: el fondo baja poco a poco desde la orilla
const calado = (x, z, d) => { const k = max(suave(540, 640, z), suave(500, 560, x) * suave(390, 430, z)) * suave(250, 350, x + max(0, z - 540) * 9); return k > 0 ? k * min(18, 0.22 * d) : 0; };
export const alt = (x, z) => { const m = alMuelle(x, z); return m < 16 ? min(suelo0(x, z), suelo0(x, z) * suave(7, 16, m) - 2.4 * suave(16, 7, m) * suave(-184, -160, -abs(z)) ) : suelo0(x, z); };
function suelo0(x, z) {
  const d = orilla(0, x, z), r = red(AL, R, x, z); if (d > 0) return -min(max(fondo(0, x, z), calado(x, z, d)) + 0.02 * d, 0.04 + (0.17 + 0.5 * suave(-350, -430, x) + 0.4 * suave(380, 470, z)) * d + 0.002 * d * d);
  const acantilado = suave(300, 420, z) * suave(4, 14, r) + suave(-270, -300, x) * suave(-60, 40, z); return max(0.1 - d * 0.09 * (1 - 0.4 * acantilado), min(r, 1 - d * (0.16 + 1.5 * acantilado))) + 0.25 * N(x * 3, z * 3) * suave(0, -40, d);
}
// La dársena del Lastre se abrió después de 1957 donde había tierra: hasta dónde baja el suelo, o nada
export const cava = (x, z) => { if (x < 590 || z < 270 || z > 400 || orilla(0, x, z) > 0) return null; const d = max(orilla(4, x, z), orilla(5, x, z)); return d > -6 ? -min(2.6, 0.45 * (d + 1)) : null; };
// El relieve de alrededor, a cien metros el punto
export const altLejos = (x, z) => { const u = min(W.nx - 1.001, max(0, (x - W.x0) / W.paso)), v = min(W.nz - 1.001, max(0, (z - W.z0) / W.paso)), i = floor(u), j = floor(v), f = u - i, g = v - j, a = j * W.nx + i; return (LE[a] * (1 - f) + LE[a + 1] * f) * (1 - g) + (LE[a + W.nx] * (1 - f) + LE[a + W.nx + 1] * f) * g; };
// ---------- el tiempo ----------
export const HORA = { antes: 4, vertido: 52, lleno72: 84, brazo: 112, cierre: 142, fin: 170, llano: 182, hoy: 210 };
const paso = (u, a, b) => min(1, max(0, (u - a) / (b - a)));
export const fecha = (t) => { const u = ((t % CICLO) + CICLO) % CICLO, e = paso(u, 50, 82) + paso(u, 92, 108) + paso(u, 122, 139) + paso(u, 171, 179) + suave(200, 209, u), v = suave(234, 239.6, u); return { u, e: v > 0 ? 5 * (1 - v) : e, vuelve: v, vierte: suave(48, 51, u) * (1 - suave(169, 171, u)) }; }; // e: índice de época, con decimales
const mix = (a, b, k) => a + (b - a) * k, FON = [[0, 0, 0], [0, 1, 0.75], [1, 1, 0], [2, 2, 0], [2, 2, 0], [2, 2, 0]];
const fondoDe = (e, x, z) => { const [a, b, k] = FON[e]; const q = z > 390 ? calado(x, z, orilla(0, x, z)) : 0; if (q > 0) { return max(q, mix(fondo(a, x, z), fondo(b, x, z), k)); } return k ? mix(fondo(a, x, z), fondo(b, x, z), k) : fondo(a, x, z); };
// Los estériles: llano casi a ras de agua, con un cordón negro en el frente, y talud bajo el mar
const perfil = (d, f) => (d < 0 ? min(0.25, -d * 0.03) + 1.5 * suave(0, 30, -d) - 0.5 * suave(40, 130, -d) + 0.5 * suave(150, 420, -d) : -min(max(f, 0.045 * d), 0.05 + 0.075 * d + 0.0004 * d * d));
export function esteriles(e, x, z) { // e con decimales; cota de la superficie, o bajo tierra donde no llegan
  const i = min(4, floor(e)), k = e - i, d = mix(orilla(i, x, z), orilla(i + 1, x, z), k), y0 = alt(x, z), d0 = orilla(0, x, z);
  const y = perfil(d, mix(fondoDe(i, x, z), fondoDe(i + 1, x, z), k)) + (d < 0 ? 0.12 * N(x * 2, z * 2) : 0); if (d0 < 0) return min(y, y0 - 0.1) - 0.12 * -d0 - 0.1;
  return e <= 0 || y < y0 + 0.05 ? y0 - 0.5 : y;
}
// ---------- hoy ---------- [F] de la ortofoto: balsas, canales y laguna que dejaron las obras adjudicadas en 2016
export const LAGUNA = redonda([[-360, 45], [-326, 20], [-190, -38], [-93, -69], [-15, -79], [121, -77], [267, -62], [394, -19], [491, 35], [569, 88], [622, 137], [613, 156], [535, 176], [515, 210], [520, 234], [496, 259], [491, 291], [316, 249], [121, 200], [-73, 181], [-151, 166], [-200, 161], [-268, 181], [-317, 176], [-351, 147]], 2);
export const DLAG = distancias(LAGUNA, true), enLaguna = (x, z) => red(DLAG, malla, x, z), anillos = { balsa: obras.embankment?.map(pares), canal: obras.tailings_pond?.map(pares), dique: obras.dyke?.map(pares) };
export const abre = (e) => suave(2.2, 3, e);
export const superficie = (e, x, z) => { const c = e > 2.2 ? cava(x, z) : null; if (c !== null) return mix(alt(x, z) - 0.4, c - 0.3, abre(e)); let y = esteriles(e, x, z); const h = max(0, e - 4); if (h > 0 && orilla(0, x, z) > 0) { const g = enLaguna(x, z), d5 = orilla(5, x, z); if (g < 0) y = mix(y, max(-1.6, -0.1 + g * 0.1), h); else if (d5 < 0) y += h * (2.2 * exp(-(((g - 16) / 9) ** 2)) * suave(40, 130, z) + 0.9 * suave(20, 60, g)); } return y; };
// Lo mismo, de una vez para toda la rejilla de las orillas: con lo fijo ya calculado cuesta muy poco y se puede mover en un móvil
let fijo = null;
export function superficies(e, pon) {
  if (!fijo) { const k = [], x = [], z = []; for (let j = 0, n = 0; j < NZ; j++) for (let i = 0; i < NX; i++, n++) if (DIS[0][n] > -60) { k.push(n); x.push(X0 + i * P); z.push(Z0 + j * P); } const de = (f) => Float32Array.from(k, (_, i) => f(x[i], z[i], k[i])); fijo = { k: Int32Array.from(k), x, z, y0: de(alt), n: de((a, b) => 0.12 * N(a * 2, b * 2)), cava: k.map((_, i) => cava(x[i], z[i]) !== null), f: EPOCAS.map((_, q) => de((a, b) => fondoDe(q, a, b))) }; }
  const { k, x, z, y0, n, f } = fijo, i = min(4, floor(e)), q = e - i, D0 = DIS[0], Da = DIS[i], Db = DIS[i + 1], D5 = DIS[5], Fa = f[i], Fb = f[i + 1], h = max(0, e - 4);
  for (let m = 0; m < k.length; m++) { const c = k[m]; if (fijo.cava[m] && e > 2.2) { pon(c, superficie(e, x[m], z[m])); continue; } const d = mix(Da[c], Db[c], q), d0 = D0[c], a = y0[m]; let y = perfil(d, mix(Fa[m], Fb[m], q)) + (d < 0 ? n[m] : 0); if (d0 < 0) y = min(y, a - 0.1) + 0.12 * d0 - 0.1; else if (e <= 0 || y < a + 0.05) y = a - 0.5; if (h > 0 && d0 > 0) { const g = DLAG[c]; if (g < 0) y = mix(y, max(-1.6, -0.1 + g * 0.1), h); else if (D5[c] < 0) y += h * (2.2 * exp(-(((g - 16) / 9) ** 2)) * suave(40, 130, z[m]) + 0.9 * suave(20, 60, g)); } pon(c, y); }
}
export const pisa = (x, z, t) => max(cava(x, z) !== null && fecha(t).e > 2.6 ? -9 : alt(x, z), superficie(fecha(t).e, x, z));
export const dato = { t: 0, tapada: true };
export const muelleEn = (x, z) => x > CARBON.x0 && x < CARBON.x1 && z > CARBON.z0 && z < CARBON.z1;
export function macizo(xe, ze) { const x = xe / ESC, z = ze / ESC; if (x < X0 - 8 || x > X1 + 8 || z < Z0 - 8 || z > Z1 + 8) return -40; return max(0, alt(x, z), muelleEn(x, z) ? CARBON.y : 0) * ESC + 0.35; }
const v = (texto, a, b, d, [x, y, z], n, seg, mas = {}) => ({ texto, a, b, d: d * ESC, t: [x * ESC, y * ESC, z * ESC], momento: [HORA[n] ?? n, CICLO, seg], vertical: { a, b: b + 0.06, d: d * ESC * 1.75, t: [x * ESC, y * ESC, z * ESC], ...mas } });
export const vistas = {
  conjunto: v('La bahía, 1957', -0.06, 0.6, 2420, [50, 0, -60], 'antes', 42),
  pueblo: v('El pueblo', 0.2, 0.36, 430, [-250, 20, -770], 'antes', 42),
  puerto: v('El puerto de pescadores', 0.75, 0.24, 190, [-334, 3, -112], 'antes', 42),
  carbon: v('El muelle del centro', -0.55, 0.2, 230, [96, 2, -380], 'antes', 42),
  lavadero: v('El lavadero', -0.3, 0.3, 340, [255, 20, -470], 'antes', 42),
  vertido: v('El vertido', 0.3, 0.24, 170, [-436, 4, 452], 'vertido', 20),
  setenta: v('1972', -0.06, 0.66, 2250, [50, 0, -40], 'lleno72', 7),
  franjas: v('Las franjas', -0.15, 0.42, 620, [-210, 0, -40], 'lleno72', 7),
  brazo: v('1978', -0.06, 0.66, 2250, [50, 0, -40], 'brazo', 9),
  ochenta: v('1987', -0.06, 0.66, 2250, [50, 0, -40], 'cierre', 26),
  protesta: v('La protesta de 1986', 0.5, 0.2, 80, [-432, 3, 456], 'cierre', 26),
  llano: v('La bahía cegada', -0.1, 0.42, 1900, [60, 0, -60], 'llano', 17),
  seco: v('El muelle en seco', -0.5, 0.17, 260, [96, 2, -350], 'llano', 17),
  hoy: v('La bahía hoy', -0.06, 0.62, 2250, [50, 0, -40], 'hoy', 23),
  laguna: v('La laguna y las balsas', -0.4, 0.3, 720, [120, 0, 60], 'hoy', 23),
  lastre: v('El puerto de hoy', -0.95, 0.3, 300, [684, 2, 335], 'hoy', 23),
  faro: v('El faro', -0.75, 0.24, 150, [699, 44, 535], 'hoy', 23),
};
export const luz = dia({ sol: 4.2, exposicion: 1.4, densidad: 0.00008 });
export const silueta = contorno.flatMap(([x, z]) => [[x * ESC, (BASE - 12) * ESC, z * ESC], [x * ESC, 12, z * ESC]]); void abs; void hypot;
