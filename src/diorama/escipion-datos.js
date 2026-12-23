// La toma de Cartago Nova por Publio Cornelio Escipión, 209 a. C. Metros; x hacia el este, z hacia el sur; y = 0 en la marca alta de la laguna.
// [P] Polibio, X, 9-16; [L] Tito Livio, XXVI, 41-48; [M] muralla excavada entre San José y Despeñaperros (medidas en muralla-datos.js);
// [F] D. Fernández Rodríguez, Polis 17 (2005); [H] hipótesis de la maqueta. Orientación de [F]: istmo y campamento al este, laguna al norte.
// La esquina junta en ciento veinte metros lo que en el terreno distaba varios cientos: la puerta del istmo y el paso de la laguna.
const { exp, max, min, abs, hypot, PI } = Math;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const X0 = -52, X1 = 66, Z0 = -58, Z1 = 38, BASE = -7, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
export const AGUA = -0.3, HONDO = -1.15; // el agua ha bajado unos treinta centímetros [H]; las mareas de la zona rondan los 20 y no pasan de 42 [F]
export const SOL = [-0.42, 0.44, 0.62]; // «hacia el atardecer» en [P]; a mediodía en [L]
export const HILADA = 0.6, BLOQUE = 1.25; // [M]
// Lienzo del istmo: cara de fuera en x = 0, mira al este. [M] 7,3 m de grueso, ronda a 7,2 y unos 10 de alto con las almenas
export const ESTE = { x: 0, dentro: -7.3, y: 1.4, ronda: 8.6, pretil: 9.8, almena: 11, z0: -7.5, z1: Z1 };
// Lienzo de la laguna: cara de fuera en z = −16, mira al norte. [P] allí era más bajo; [H] cuánto
export const NORTE = { z: -16, dentro: -11, y: 0.6, ronda: 6, pretil: 7, almena: 8.2, x0: X0, x1: -8.5 };
export const ESQUINA = { x0: -8.5, x1: 1.2, z0: -17.2, z1: -7.5, y: 0.6, alto: 13.4 }; // [H] torre del ángulo
export const PUERTA = { z0: 10, z1: 20, x0: -8.6, x1: 2.4, y: 1.4, alto: 14.6, zc: 15, w: 3.8, imposta: 3.3, arco: 6, hoja: 0.7, corta: 6 }; // [P] hubo puerta al istmo; [H] forma
export const ALMENA = { w: 1.25, hueco: 0.85 };
export const orilla = (x) => -16 - 8 * suave(6, 50, x);
export const LOMA = { x: 31, z: 3.4, h: 2.1, r: 6.5 }; // desde donde mira Escipión [H]
const colina = (x, z) => 13 * exp(-(((x + 39) / 15) ** 2 + ((z - 16) / 18) ** 2)) * suave(-10.5, -2, z) * suave(-7, -17, x);
export const ciudad = (x, z) => x < -7.3 && z > -11;
export const casas = [ // [H] manzanas en terrazas por la ladera de San José
  { x: -19.5, z: -4.4, w: 7, d: 5.6, h: 3.3 }, { x: -28.4, z: -4, w: 7.6, d: 5.8, h: 3.4, alta: 1 }, { x: -37.4, z: -3.8, w: 7.4, d: 5.6, h: 3.2 }, { x: -46.4, z: -3.8, w: 7, d: 5.6, h: 3.3, alta: 1 },
  { x: -20.2, z: 5.2, w: 7.4, d: 6, h: 3.4, alta: 1 }, { x: -29.6, z: 6, w: 7, d: 5.8, h: 3.3 }, { x: -47, z: 6.4, w: 6.6, d: 5.6, h: 3.2 },
  { x: -19.6, z: 14.6, w: 6.6, d: 6.4, h: 3.2 }, { x: -20, z: 24.4, w: 7.4, d: 6.2, h: 3.4, alta: 1 }, { x: -29.4, z: 25.4, w: 6.8, d: 5.8, h: 3.3 }, { x: -20.4, z: 33.4, w: 7, d: 5.8, h: 3.2 }, { x: -30.4, z: 33.6, w: 7.2, d: 5.6, h: 3.4, alta: 1 }, { x: -40.6, z: 32.8, w: 7.4, d: 5.6, h: 3.2 }, { x: -48, z: 28.6, w: 5.4, d: 6, h: 3.3 },
].map((c) => ({ ...c, y: colina(c.x + c.w * 0.35, c.z) + 1.4 }));
export const ARA = { x: -39, z: 16 }; // altar en la cumbre: Polibio llama a la colina «de Aletes» [P]; [H] forma
export function suelo(x, z) {
  if (ciudad(x, z)) return 1.4 + colina(x, z);
  const d = orilla(x) - z, r = hypot(x - LOMA.x, z - LOMA.z) / LOMA.r;
  return 1.4 - 2.55 * suave(-6, 10, d) + (r < 1 ? LOMA.h * (1 - r * r) ** 1.5 : 0) + 0.12 * suave(4, 12, x) * suave(2, -8, d) * (Math.sin(x * 0.31 + z * 0.17) + Math.sin(z * 0.27 - x * 0.12)) * suave(0.9, 1.4, r);
}
// ---------- escalas ----------
export const escalasN = [-15, -22, -29].map((x) => ({ x, zp: NORTE.z - 2.5, y0: suelo(x, NORTE.z - 2.5), yt: NORTE.pretil + 0.05, zt: NORTE.z + 0.1 }));
export const escalasE = [-4.2, 1.2, 25.4, 31].map((z) => ({ z, xp: 3.1, y0: 1.4, yt: ESTE.pretil + 0.3, xt: 0.05 }));
export const CAE = { z: 6, xp: 3.1, y0: 1.4, largo: 9.2, ciclo: 30 }; // la que los defensores apartan y vuelve a alzarse, vacía
// Cada hombre entra por el borde del este, vadea, trepa, salta el pretil y corre por la ronda hacia la puerta
export const PASO = 0.66, TREPA = 0.46, CORRE = 1.15, CADA = { alta: 4, media: 5.5, ligera: 9 };
export const senda = (pts, n = 10) => { const P = [], p = (i) => pts[max(0, min(pts.length - 1, i))]; for (let i = 0; i + 1 < pts.length; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; P.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); } P.push(pts.at(-1)); const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S.at(-1);
  return { L, en(s, d) { s = ((s % L) + L) % L; let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? (a = m) : (b = m); } const u = P[a], v = P[a + 1], l = S[a + 1] - S[a] || 1, t = (s - S[a]) / l; d.x = u[0] + (v[0] - u[0]) * t; d.z = u[1] + (v[1] - u[1]) * t; d.y = suelo(d.x, d.z); return Math.atan2(v[0] - u[0], v[1] - u[1]); } }; };
export const vados = escalasN.map((e, i) => senda([[X1 - 0.5, -33.4 - i * 2], [40, -33 - i * 2], [16, -30.5 - i * 2.2], [e.x + 9, -27.5 - i * 1.6], [e.x + 1.6, -23.4], [e.x, NORTE.z - 2.7]]));
export const largos = [0, 1].map((i) => senda([[X1 - 0.5, -41 - i * 2.2], [30, -40.6 - i * 2.2], [0, -36 - i * 2], [-28, -30.5 - i * 2], [X0 + 0.5, -28.5 - i * 2]])); // los que siguen hacia otros paños
export const refuerzo = senda([[-46, -8.6], [-24, -8.4], [-14, -7.8], [-11.6, -3], [-11.4, 6], [-11, 12.4], [-8.6, 15], [-5, 15]]); // los de dentro acuden a la puerta
export const focosDe = { alta: 4, media: 4, ligera: 2 };
export const luz = { sol: [0xffd9a6, 5.2], relleno: [0xc6cddb, 0x9c8564, 2.0], rebote: [0xffffff, 0], entorno: 0.74, acabado: { exposicion: 1.5, halo: 0.05, bruma: [0.56, 0.52, 0.47], densidad: 0.0005 } };
export function macizo(x, z, techada = true) {
  if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 1) return BASE; const en = (r, m = 0.4) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;
  if (en(PUERTA)) return techada ? PUERTA.alto + 2.4 : PUERTA.corta + 0.3; if (en(ESQUINA)) return ESQUINA.alto + 2.2;
  if (x > ESTE.dentro - 0.3 && x < 0.3 && z > -8) return x > -1 ? ESTE.almena : ESTE.ronda + 0.2; if (x < ESQUINA.x0 && z > NORTE.z - 0.3 && z < NORTE.dentro + 0.3) return z < NORTE.z + 1 ? NORTE.almena : NORTE.ronda + 0.2;
  for (const c of casas) if (abs(x - c.x) < c.w / 2 + 0.3 && abs(z - c.z) < c.d / 2 + 0.3) return c.y + c.h + (c.alta ? 3.4 : 0.9); return max(AGUA, suelo(x, z));
}
export const vistas = {
  conjunto: { texto: 'El asalto', a: 0.72, b: 0.46, d: 132, t: [5, 2, -8], vertical: { a: 0.72, b: 0.66, d: 212, t: [3, 2, -8] } },
  istmo: { texto: 'El asalto por el istmo', a: 1.02, b: 0.24, d: 46, ancho: 1.4, t: [3, 4.4, 9] },
  puerta: { texto: 'Los escudos en la puerta', a: 1.2, b: 0.2, d: 15.5, ancho: 1.4, t: [3.4, 3.2, 15] },
  hachas: { texto: 'Las hachas', a: 1.36, b: 0.52, d: 7.4, ancho: 1.3, t: [1.7, 2.5, 15] },
  tranca: { texto: 'Detrás de la puerta', a: -1.3, b: 0.84, d: 16, ancho: 1.4, t: [-1.6, 2.4, 15], abre: true },
  escalas: { texto: 'Las escalas', a: 0.62, b: 0.1, d: 17, ancho: 1.3, t: [1.4, 6, -1.4] },
  defensores: { texto: 'Los defensores', a: -2.32, b: 0.24, d: 11.5, ancho: 1.4, t: [-1.4, 9.8, 3.2] },
  escipion: { texto: 'Escipión', a: 1.9, b: 0.16, d: 10.5, ancho: 1.3, t: [30.6, 4.4, 3.2] },
  campamento: { texto: 'El campamento', a: 2.5, b: 0.3, d: 30, ancho: 1.4, t: [54, 2.4, 22] },
  laguna: { texto: 'El paso de la laguna', a: 2.62, b: 0.3, d: 52, ancho: 1.4, t: [-2, 0.6, -26] },
  vado: { texto: 'Con el agua a la cintura', a: 1.3, b: 0.13, d: 11, ancho: 1.3, t: [15, 0.7, -33] },
  guias: { texto: 'Los pescadores', a: 2.7, b: 0.17, d: 10.5, ancho: 1.3, t: [8.6, 0.8, -25.8] },
  barro: { texto: 'Al pie del muro', a: 2.75, b: 0.12, d: 18, ancho: 1.4, t: [-21, 3.4, -17.6] },
  ronda: { texto: 'La muralla vacía', a: -1.25, b: 0.3, d: 15, ancho: 1.4, t: [-19, 6.8, -13.6] },
  colina: { texto: 'La colina de Aletes', a: -0.62, b: 0.36, d: 44, ancho: 1.4, t: [-31, 7, 12] },
}; void PI;

export const HACHA = 1.9; // segundos entre dos golpes del mismo hombre; los oye también el sonido
