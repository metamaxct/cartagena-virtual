// El puerto de Cartagena ante el auditorio El Batel, un atardecer del verano de 2026. Metros; x hacia el este a lo largo del edificio, z hacia el agua.
// [D] consta en una fuente; [M] medido en OpenStreetMap; [H] hipótesis para la maqueta.
const { sin, cos, PI, max, min, hypot, abs } = Math;
export const AGUA = -1.2, CANTIL = 6, CICLO = 96; // s: pieza de concierto y aplausos
export const contorno = [[-118, -84], [118, -84], [118, CANTIL], [118, CANTIL + 0.02], [118, 108], [-118, 108], [-118, CANTIL + 0.02], [-118, CANTIL]];
// Edificio: 206 × 29 m [M]; alturas y reparto, de la sección publicada [aprox. 1 m]
export const B = { x0: -103, x1: 103, z0: -62, z1: -33, bajo: 4.8 };
export const cajas = { oeste: [-86, -76, 10], naranja: [-76, -37, 9.4], centro: [20, 34, 10.4], sala: [38, 82, 16.6], torre: [84.6, 103, 16.6] };
// Sala A: 1401 plazas [D] en patio y dos anfiteatros; boca de 16 × 11 m [D]. La cota de la escena se ha subido para que quepa en el tablero [H; en la realidad baja más]
export const patio = { x0: 58.6, x1: 77.2, y0: -0.6, y1: -4.7, filas: 19 }, anfi1 = { x0: 47.6, x1: 61, y0: 7.2, y1: 2.6, filas: 14 }, anfi2 = { x0: 39.6, x1: 47, y0: 12.2, y1: 8.6, filas: 9 }, escena = { x0: 80, x1: 98, y: -3.9, boca: 16 };
export const anchoSala = (x) => 24.6 - 7 * max(0, min(1, (x - 46) / 36)); // de pared a pared
export const eje = (B.z0 + B.z1) / 2;
export function butacas() { // [x, y, z, giro]: miran al este
  const l = []; for (const g of [patio, anfi1, anfi2]) for (let f = 0; f < g.filas; f++) { const t = f / (g.filas - 1), x = g.x0 + (g.x1 - g.x0) * t, y = g.y0 + (g.y1 - g.y0) * t, w = anchoSala(x) / 2 - 1.3, n = Math.floor(w / 0.56); for (let i = -n; i <= n; i++) { if (abs(abs(i * 0.56) - w * 0.52) < 0.5) continue; const z = i * 0.56; l.push([x + 0.0035 * z * z, y, eje + z, PI / 2 - z * 0.012]); } } return l;
}
export function orquesta() { // [talla, x, y, z, giro]
  const l = [], cx = 82.6, y = escena.y, arco = (t, r, a0, a1, n, alza = 0) => { for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / max(1, n - 1), x = cx + r * cos(a), z = eje + r * sin(a) * 0.92; l.push([Array.isArray(t) ? t[i % t.length] : t, x, y + alza, z, -PI / 2 - a]); } };
  arco(['p_violin', 'p_violinista'], 3.3, -1.45, -0.55, 5); arco(['p_violinista2', 'p_violin', 'p_violinista'], 4.7, -1.42, -0.62, 6); arco(['p_violinista', 'p_violin'], 3.3, -0.3, 0.42, 4); arco(['p_violin', 'p_violinista2'], 4.7, -0.4, 0.4, 5);
  arco('p_chelo', 3.5, 0.75, 1.4, 3); arco('p_chelo', 5.1, 0.7, 1.42, 4); arco('p_contrabajo', 6.9, 0.98, 1.4, 4); arco('p_viento', 6.5, -0.62, 0.62, 8, 0.3); arco('p_viento', 8, -0.55, 0.5, 7, 0.6); arco('p_metal', 9.6, -0.55, 0.55, 8, 0.9); return l;
}
export const director = [81.1, escena.y + 0.25, eje], timbales = [93.6, escena.y + 1.2, eje];
// Muelles: el pantalán y el muelle de cruceros están acercados al paseo; en la realidad quedan a unos 50 y 180 m [M]
export const pantalan = { x0: -84, x1: 26, z: 40, w: 2.6 }, plataforma = [14, 40, 6, 27], muelle = { z0: 66, z1: 80, x0: -118, x1: 46 }, crucero = { x: -36, z: 91.4, L: 136, B: 19 };
export function amarres() { // [clase, x, z, giro, eslora, variante]
  const l = []; let i = 0; for (let x = -100; x < 8; x += 5.8) { const L = 9.5 + ((i * 7) % 5); l.push([i % 5 === 3 ? 'motora' : 'velero', x, CANTIL + 1.4 + L / 2, i % 2 ? PI : 0, L, i++]); }
  for (const s of [-1, 1]) for (let x = pantalan.x0 + 4; x < pantalan.x1 - 2; x += 6.1) { if (s < 0 && x > 8) continue; const L = 9 + ((i * 5) % 5); if (i % 9 !== 4) l.push([i % 4 === 2 ? 'motora' : 'velero', x, pantalan.z + s * (1.9 + L / 2), s > 0 ? PI : 0, L, i]); i++; }
  l.push(['velero', 41.8, 18, PI / 2 + PI / 2, 17.5, 40]); return l;
}
// Rumbos en el agua libre del este
export const estela = { velero: [[55, 17], [108, 17], [108, 99], [55, 99]], batel: [[69, 34], [94, 34], [94, 82], [69, 82]] };
export const paseos = [[[-108, -6], [108, -6], [108, -24], [-108, -24]], [[-108, 1.5], [108, 1.5], [108, -29], [-108, -29]]];
export const palmeras = [...Array.from({ length: 13 }, (_, i) => [-102 + i * 17, -13.6]), ...Array.from({ length: 11 }, (_, i) => [-96 + i * 19.4, -69.5])];
export const luminarias = Array.from({ length: 9 }, (_, i) => [-96 + i * 24, 3.9]), bancos = Array.from({ length: 12 }, (_, i) => [-93.5 + i * 17, -11.2, i % 2 ? 0 : PI]);
export const terraza = [[-30, -19], [-26, -21], [-22, -18.6], [-18, -20.8], [-14, -18.8], [-28, -25], [-23.6, -25.6], [-19, -25], [-14.6, -25.4], [-10, -22.6]];
export const macizo = (x, z, techo = true) => {
  if (x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1) { for (const [a, b, h] of Object.values(cajas)) if (x > a && x < b) return h > 16 && !techo ? 0 : h; return techo || x < 34 ? B.bajo : 0; }
  if (abs(x - crucero.x) < crucero.L / 2 && abs(z - crucero.z) < crucero.B / 2) return abs(x - crucero.x) < 52 ? 25 : 9; return z > CANTIL && !(z > muelle.z0 && z < muelle.z1 && x < muelle.x1) ? AGUA + 0.25 : 0;
};
export function gentio(rnd, n) { // [x, z, mira] en corros y mirando al puerto
  const l = [], cabe = (x, z, r) => l.every(([a, b]) => hypot(a - x, b - z) > r) && palmeras.every(([a, b]) => hypot(a - x, b - z) > 0.8) && luminarias.every(([a, b]) => hypot(a - x, b - z) > 0.5) && terraza.every(([a, b]) => hypot(a - x, b - z) > 1.7) && bancos.every(([a, b]) => abs(a - x) > 1.4 || abs(b - z) > 0.9);
  for (let i = 0; i < n * 30 && l.length < n * 0.35; i++) { const x = rnd(-112, 112), z = rnd(3.2, 5.1); if (x > plataforma[0] - 1 && x < plataforma[1] + 1) continue; if (cabe(x, z, 0.8)) l.push([x, z, [x + rnd(-6, 6), 60]]); }
  for (let i = 0; i < n * 30 && l.length < n * 0.85; i++) { const x = i % 3 ? rnd(-103, -88) : rnd(-112, 112), z = i % 3 ? rnd(-31, -13) : rnd(-19.5, -9.5), k = 2 + Math.floor(rnd() * 3.5), g = []; for (let j = 0; j < k; j++) { const a = (j / k) * 6.283 + 0.4; g.push([x + 0.6 * sin(a), z + 0.6 * cos(a), [x, z]]); } if (g.every(([a, b]) => cabe(a, b, 0.62) && macizo(a, b) === 0)) l.push(...g); }
  for (let i = 0; i < n * 20 && l.length < n; i++) { const x = rnd(plataforma[0] + 1, plataforma[1] - 1), z = rnd(plataforma[2] + 2, plataforma[3] - 0.9); if (cabe(x, z, 0.9)) l.push([x, z, [x + rnd(-9, 9), z + rnd(-2, 9)]]); }
  return l;
}
export const salas = { concierto: { min: [39, -4.4, eje - 9], max: [97, 14.4, eje + 9], d: 32 } };
export const focosDe = { alta: 36, media: 26, ligera: 12 };
export const luz = { sol: [0xff9a5c, 0.55], relleno: [0x8fa6d8, 0x6a4c40, 0.55], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 2.2, halo: 0.07, bruma: [0.17, 0.13, 0.14], densidad: 0.0011 } };
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.72, b: 0.5, d: 232, t: [0, 0, 8], vertical: { a: 0.6, b: 0.55, d: 400, t: [0, 0, 8] } },
  batel: { texto: 'El Batel iluminado', a: 0.5, b: 0.1, d: 47, ancho: 1.5, t: [38, 5.4, -38], vertical: { a: 0.4, b: 0.14, d: 96, t: [42, 7, -36] } },
  entrada: { texto: 'La entrada', a: -0.62, b: 0.07, d: 20, ancho: 1.5, t: [-94, 2.6, -36] },
  fachada: { texto: 'La fachada de lamas', a: 0.95, b: 0.1, d: 15, ancho: 1.4, t: [28, 4.6, -33] },
  concierto: { texto: 'El concierto', a: -PI / 2, b: 0.1, d: 21, ancho: 1.1, t: [84, -1.6, eje] },
  orquesta: { texto: 'La orquesta', a: -PI / 2 + 0.5, b: 0.22, d: 9, ancho: 1.3, t: [86.4, -2.9, eje] },
  sala: { texto: 'La sala desde la escena', a: PI / 2 - 0.12, b: 0.0, d: 23, ancho: 1.1, t: [70, 1.5, eje] },
  seccion: { texto: 'El auditorio abierto', a: 0.35, b: 0.62, d: 62, ancho: 1.4, t: [68, 1, -46], abre: true },
  paseo: { texto: 'El paseo', a: PI / 2 - 0.18, b: 0.07, d: 17, ancho: 1.4, t: [-52, 1.7, -12] },
  terraza: { texto: 'La terraza', a: 0.5, b: 0.14, d: 11, ancho: 1.4, t: [-20, 1.2, -22] },
  veleros: { texto: 'Los veleros', a: PI - 0.75, b: 0.12, d: 26, ancho: 1.4, t: [-30, 2.6, 18] },
  crucero: { texto: 'El crucero', a: PI - 0.62, b: 0.1, d: 74, ancho: 1.5, t: [-26, 10, 84], vertical: { a: PI - 0.5, b: 0.14, d: 110, t: [-20, 11, 84] } },
  pasarela: { texto: 'La pasarela', a: PI - 0.5, b: 0.12, d: 17, ancho: 1.4, t: [-31, 3.4, 78] },
  navega: { ancla: 'velero', texto: 'Un velero navega', a: 0.9, b: 0.1, d: 21, ancho: 1.4, t: [55, 3.4, 40] },
  remeros: { ancla: 'batel', texto: 'Los remeros', a: 0.7, b: 0.17, d: 11, ancho: 1.4, t: [69, 0, 50] },
  puerto: { texto: 'El puerto al atardecer', a: PI / 2 + 0.25, b: 0.1, d: 62, ancho: 1.5, t: [40, 5, 30] },
}; void min; void cos;
