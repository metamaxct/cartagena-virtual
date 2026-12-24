// La Casa de la Fortuna hacia 150 d. C.: planta, calles, alturas y vistas. Metros; +x este, +z sur. El suelo de la casa está a cota 0.
// Planta según la excavación (Soler Huertas, 2000), regularizada a escuadra. El tercio sur quedó fuera de la excavación: aquí va completado.
const { sin, cos, abs, min, max, PI } = Math, H = PI / 2;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const CASA = { x0: -7.8, x1: 7.8, z0: -8, z1: 8 }, GROSOR = 0.5, ZOCALO = 0.9;
export const X0 = -15.6, X1 = 17.4, Z0 = -13.6, Z1 = 12.4, BASE = -4.3;
export const contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
// Las dos calles bajan hacia el norte; la del oeste, con más pendiente
export const este = (z) => -0.27 + 0.019 * z, oeste = (z) => -0.52 + 0.042 * z;
export const CALLE_E = { acera: [7.8, 9.0], via: [9.0, 12.0], acera2: [12.0, 12.5] }, CALLE_O = { acera: [-8.5, -7.8], via: [-11.3, -8.5], acera2: [-11.8, -11.3] };
export const suelo = (x, z) => (x > CASA.x1 ? este(z) - (x > 9 && x < 12 ? 0.14 : 0) : x < CASA.x0 ? oeste(z) - (x < -8.5 && x > -11.3 ? 0.14 : 0) : -0.3);

// Estancias: interior a filo de muro y altura del techo. duda: lo que no se conserva o no se sabe
export const estancias = {
  triclinio: { x0: 0.5, x1: 7.3, z0: -7.5, z1: -3.1, h: 3.5 },
  tablino: { x0: -7.3, x1: 0, z0: -7.5, z1: -3.1, h: 3.5 },
  capilla: { x0: -1.9, x1: 0, z0: -9.3, z1: -8, h: 2.6, duda: true },
  atrio: { x0: -1.0, x1: 7.3, z0: -2.6, z1: 3.0, h: 4.6 },
  fauces: { x0: -7.3, x1: -1.0, z0: -2.6, z1: -1.4, h: 3 },
  cocina: { x0: -7.3, x1: -1.5, z0: -0.9, z1: 1.0, h: 3, duda: true },
  almacen: { x0: -3.2, x1: -1.5, z0: 1.5, z1: 7.5, h: 3, duda: true },
  patio: { x0: -7.3, x1: -3.7, z0: 1.5, z1: 7.5, h: 0, duda: true },
  ala: { x0: -1.0, x1: 1.9, z0: 3.5, z1: 7.5, h: 3 },
  cubiculo1: { x0: 2.4, x1: 4.6, z0: 3.5, z1: 7.5, h: 3 },
  cubiculo2: { x0: 5.1, x1: 7.3, z0: 3.5, z1: 7.5, h: 3 },
};
// Huecos: eje del muro, posición de su centro, tramo, umbral y dintel. Los que dan fuera llevan tipo
export const huecos = [
  { id: 'principal', eje: 'z', en: 7.55, a: -0.35, b: 0.75, y0: 0, y1: 2.6, tipo: 'puerta' },
  { id: 'posticum', eje: 'z', en: -7.55, a: -2.5, b: -1.5, y0: 0, y1: 2.2, tipo: 'puerta' },
  { id: 'triclinio', eje: 'x', en: -2.85, a: 5.6, b: 7.1, y0: 0, y1: 2.5 },
  { id: 'tablino', eje: 'x', en: -2.85, a: -1.55, b: -0.1, y0: 0, y1: 2.5 },
  { id: 'capilla', eje: 'x', en: -7.75, a: -1.6, b: -0.25, y0: 0, y1: 2.2 },
  { id: 'fauces', eje: 'z', en: -1.0, a: -2.6, b: -1.4, y0: 0, y1: 3.5, libre: true },
  { id: 'cocina', eje: 'x', en: -1.15, a: -2.5, b: -1.6, y0: 0, y1: 2.1 },
  { id: 'almacen', eje: 'x', en: 1.25, a: -2.8, b: -2.0, y0: 0, y1: 2.1, duda: true },
  { id: 'patio', eje: 'z', en: -3.45, a: 5.0, b: 5.9, y0: 0, y1: 2.1, duda: true },
  { id: 'ala', eje: 'x', en: 3.25, a: -0.5, b: 1.3, y0: 0, y1: 2.5 },
  { id: 'cubiculo1', eje: 'x', en: 3.25, a: 3.1, b: 3.9, y0: 0, y1: 2.1 },
  { id: 'cubiculo2', eje: 'x', en: 3.25, a: 5.8, b: 6.6, y0: 0, y1: 2.1 },
  // Ventanas altas con vidrio; su sitio es supuesto
  { id: 'v1', eje: 'z', en: 7.55, a: -6.4, b: -5.7, y0: 2.85, y1: 3.3, tipo: 'ventana' }, { id: 'v2', eje: 'z', en: 7.55, a: -4.8, b: -4.1, y0: 2.85, y1: 3.3, tipo: 'ventana' },
  { id: 'v3', eje: 'z', en: -7.55, a: -6.6, b: -5.9, y0: 2.85, y1: 3.3, tipo: 'ventana' }, { id: 'v4', eje: 'z', en: -7.55, a: -4.7, b: -4.0, y0: 2.85, y1: 3.3, tipo: 'ventana' },
  { id: 'v5', eje: 'z', en: -7.55, a: -0.2, b: 0.4, y0: 2.0, y1: 2.6, tipo: 'ventana' }, { id: 'v6', eje: 'z', en: 7.55, a: 5.2, b: 5.8, y0: 2.1, y1: 2.6, tipo: 'ventana' },
];
export const CORTE = 3.5, LINTERNA = [[-1.9, -1.2], [-0.4, 0.4], [1.6, 2.3]]; // corte de los muros al quitar los techos; ventanas altas del atrio
export const PUERTA_Z = 0.2, ROMBOS = { x0: -0.72, x1: 0.18, z0: -1.0, z1: 2.2 };
// Huecos que tocan un lado de una estancia. lado: n, s, e, o
export function huecosDe(e, lado) { const ns = lado === 'n' || lado === 's', at = { n: e.z0, s: e.z1, e: e.x1, o: e.x0 }[lado], [a, b] = ns ? [e.x0, e.x1] : [e.z0, e.z1]; return huecos.filter((k) => k.eje === (ns ? 'x' : 'z') && abs(k.en - at) < 0.45 && k.b > a + 0.02 && k.a < b - 0.02); }
export const dentroDe = (x, z, m = 0) => Object.entries(estancias).find(([, e]) => x > e.x0 - m && x < e.x1 + m && z > e.z0 - m && z < e.z1 + m)?.[0] || null;
// Se pasa de una estancia a otra solo por un hueco a ras de suelo
export function libre(x, z, m = 0.24) {
  const e = estancias[dentroDe(x, z)]; if (e) { if (x > e.x0 + m && x < e.x1 - m && z > e.z0 + m && z < e.z1 - m) return true; }
  if (huecos.some((h) => !h.y0 && (h.eje === 'x' ? x > h.a + m && x < h.b - m && abs(z - h.en) < 0.62 : z > h.a + m && z < h.b - m && abs(x - h.en) < 0.62))) return true;
  return !e && (x > CASA.x1 + m || x < CASA.x0 - m);
}
const TECHO = 0.42;
export const techoDe = (x, z) => { const k = dentroDe(x, z, 0.26); if (!k) return x > CASA.x0 && x < CASA.x1 && z > CASA.z0 && z < CASA.z1 ? 3.6 : 0; return estancias[k].h ? estancias[k].h + TECHO : 0; };
// Casas vecinas, cortadas a un metro para que se vea la nuestra. La del este es la domus de la ínsula A; la del noreste, la taberna
export const vecinas = [
  { id: 'domus', x0: 12.5, x1: X1, z0: -2.4, z1: Z1, h: 1.05 }, { id: 'taberna', x0: 13.2, x1: X1, z0: Z0, z1: -4.4, h: 1.05 },
  { id: 'norte', x0: CASA.x0, x1: -2.4, z0: Z0, z1: -8.5, h: 1.05 }, { id: 'norte2', x0: 0.6, x1: CASA.x1, z0: Z0, z1: -8.5, h: 1.05 },
  { id: 'sur', x0: CASA.x0, x1: CASA.x1, z0: 8.4, z1: Z1, h: 1.05 }, { id: 'oeste', x0: X0, x1: -11.8, z0: Z0, z1: Z1, h: 1.05 },
];
export function macizo(x, z, techada = true) {
  if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 1) return BASE;
  if (techada) { const y = techoDe(x, z); if (y) return y; } else if (x > CASA.x0 - 0.1 && x < CASA.x1 + 0.1 && z > CASA.z0 - 0.1 && z < CASA.z1 + 0.1) return dentroDe(x, z, -0.1) ? 0 : huecos.some((h) => !h.y0 && (h.eje === 'x' ? x > h.a && x < h.b && abs(z - h.en) < 0.6 : z > h.a && z < h.b && abs(x - h.en) < 0.6)) ? 0 : 3.6;
  for (const c of vecinas) if (x > c.x0 - 0.5 && x < c.x1 + 0.5 && z > c.z0 - 0.5 && z < c.z1 + 0.5) return c.h + 0.4;
  return suelo(x, z);
}
// Salas en las que la cámara puede quedarse dentro con el techo puesto
const sala = (k, d) => { const e = estancias[k]; return { min: [e.x0 + 0.3, 0.25, e.z0 + 0.3], max: [e.x1 - 0.3, e.h - 0.35, e.z1 - 0.3], d }; };
export const salas = { triclinio: sala('triclinio', 6.6), tablino: sala('tablino', 6.8), atrio: sala('atrio', 7.4) };

// ---------- gente ----------
export const CICLO = 48; // vuelta de la sirvienta con la bandeja
// Camino de ida y vuelta: cocina, fauces, atrio, triclinio
export const RUTA = [[-2.05, 0.2], [-2.05, -2.0], [-0.4, -2.0], [1.4, -1.5], [5.4, -1.5], [6.35, -2.2], [6.35, -4.0], [5.5, -4.9]];
const tramo = RUTA.slice(1).map((p, i) => Math.hypot(p[0] - RUTA[i][0], p[1] - RUTA[i][1])), LARGO = tramo.reduce((a, b) => a + b, 0);
export function enRuta(s) { let i = 0; s = min(LARGO, max(0, s)); while (i < tramo.length - 1 && s > tramo[i]) s -= tramo[i++]; const a = RUTA[i], b = RUTA[i + 1], k = s / tramo[i]; return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, giro: Math.atan2(b[0] - a[0], b[1] - a[1]) }; }
// Sale a los 3 s, sirve hasta los 27 y vuelve
export function sirvienta(t) { const u = ((t % CICLO) + CICLO) % CICLO, s = LARGO * (suave(3, 21, u) - suave(27, 45, u)), p = enRuta(s), v = LARGO * (suave(3, 21, u + 0.1) - suave(27, 45, u + 0.1)) - s; return { ...p, s, v: v / 0.1, vuelve: u > 27, sirve: suave(21, 22.5, u) * (1 - suave(25.5, 27, u)) }; }
export { LARGO };
export const SOL = [0.52, 0.72, 0.46];
export const focosDe = { alta: 6, media: 5, ligera: 4 };
export const luz = { sol: [0xffe4c0, 5.0], relleno: [0xccd6e8, 0xa88f70, 2.0], rebote: [0xffffff, 0], entorno: 0.85, acabado: { exposicion: 1.38, halo: 0.04, bruma: [0.62, 0.62, 0.62], densidad: 0.0006 } };
export const vistas = {
  conjunto: { texto: 'La casa y sus calles', a: 0.62, b: 0.62, d: 43, t: [0.6, -0.8, -0.4], vertical: { a: 0.62, b: 0.85, d: 66, t: [0.6, -0.8, -0.4] } },
  planta: { texto: 'La casa abierta', a: 0.3, b: 1.02, d: 21, ancho: 1.4, t: [0, 0.6, -0.4], abre: true },
  entrada: { texto: 'La puerta principal', a: 1.3, b: 0.2, d: 6.2, ancho: 1.3, t: [7.8, 1.6, 0.2] },
  atrio: { texto: 'El atrio', a: 1.15, b: 0.42, d: 6.4, ancho: 1, t: [1.6, 0.6, 0.2], abre: true, vertical: { a: 1.3, b: 0.55, d: 6 } },
  fortuna: { texto: 'Fortuna propitia', a: H, b: 0.92, d: 4.2, ancho: 1.3, t: [-0.3, 0, 0.6], abre: true },
  triclinio: { texto: 'El comedor', a: 1.1, b: 0.5, d: 5.3, ancho: 1.2, t: [2.4, 0.7, -5.5], abre: true },
  techo: { texto: 'El techo de los pavos reales', a: 0, b: -0.95, d: 3.1, ancho: 1.1, t: [3.9, 3.3, -5.3] },
  tablino: { texto: 'La sala roja y negra', a: 1.05, b: 0.38, d: 4.9, ancho: 1.2, t: [-4.6, 1.0, -5.9], abre: true },
  candelabros: { texto: 'Candelabros y cisnes', a: 0.12, b: 0.05, d: 3.2, ancho: 1.3, t: [-3.6, 1.55, -7.2], abre: true },
  meandro: { texto: 'El suelo de teselas', a: 0.02, b: 1.2, d: 6.4, ancho: 1.3, t: [-3.2, 0, -5.2], abre: true },
  fauces: { texto: 'El pasillo de atrás', a: 1.5, b: 0.33, d: 4.5, ancho: 1.2, t: [-4.4, 1.0, -2.0], abre: true },
  cocina: { texto: 'La cocina', a: 1.45, b: 0.42, d: 3.9, ancho: 1.1, t: [-5.4, 0.8, -0.1], abre: true },
  cubiculos: { texto: 'Los dormitorios y el telar', a: 0.04, b: 1.25, d: 11, ancho: 1.35, t: [3.2, 0.3, 5.5], abre: true },
  telar: { texto: 'El telar', a: 2.75, b: 0.3, d: 2.7, ancho: 1.1, t: [0.45, 1.0, 6.9], abre: true },
  capilla: { texto: 'El cuartito del fondo', a: 0.22, b: 0.12, d: 3.2, ancho: 1.2, t: [-0.95, 1.25, -9.0], abre: true },
  calle: { texto: 'La calle empedrada', a: 0.42, b: 0.3, d: 13, ancho: 1.35, t: [10.2, 0.4, 1.2] },
  cloaca: { texto: 'La cloaca', a: 0.5, b: 0.62, d: 6, ancho: 1.3, t: [10.45, -0.4, 10.8] },
  trasera: { texto: 'La calle de atrás', a: -0.92, b: 0.42, d: 13, ancho: 1.35, t: [-8.6, 0.8, -1.8] },
  muros: { texto: 'De qué está hecha', a: 1.12, b: 0.16, d: 6.4, ancho: 1.3, t: [7.8, 0.9, -5.6] },
}; void sin; void cos;
