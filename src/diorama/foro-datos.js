// Foro y Augusteum de Carthago Nova. Metros; +Z hacia el puerto (SE), +X hacia el NE, z = 0 en el muro que sostiene la terraza alta.
// [N] Noguera, Madrid, García-Aboal y Ruiz de Arbulo, Madrider Mitteilungen 64, 2023. [C] Martín Camino, Mastia 5, 2006.
// [F] Fuentes Sánchez, Mastia 5, 2006. [P] medido sobre el plano topográfico publicado en [F], fig. 1. [H] hipótesis del diorama.
const { abs, max, min, hypot } = Math;
export const medidas = {
  plaza: { x: 17.755, z0: 25.38, z1: 84, y: 0 }, // [P] 35,51 m (24 pasos) entre pórticos; fondo hasta las tabernas
  media: { x: 14.045, z1: 25.38, y: 1.71 }, // [N] 28,09 m entre fachadas, 25,38 m de fondo, 1,71 m sobre la plaza
  alta: { x: 14.695, z0: -36.26, y: 7.53 }, // [N] 29,39 m de ancho, 5,82 m sobre la intermedia; fondo conjetural
  escaleras: { x0: 10.85, x1: 13.85, pasos: 30, huella: 0.29 }, // [C] unos 3 m de ancho; [N] 17 peldaños conservados, el resto [H]
  contrafuertes: [-10.2, -6.1, -2.05, 2.05, 6.1, 10.2], // [N] seis; [H] separación
  pi: { x: 9.1, z0: 4.5, z1: 10.35, anta: 1.2, escalera: 2, h: 1.6 }, // [N] 18,20 × 5,85 m, a 4,50 m del muro; [H] altura
  templo: { x: 6.52, z0: -32.25, z1: -11.1, podio: 2.4, d: 0.9, col: 8.4, cella: -21.6 }, // [N] 13,04 × 21,15 m y fustes de 0,90 m; [H] alzado
  curia: { x0: 14.045, x1: 36.4, z0: 1.35, z1: 13.3, y: 1.11, vest: [15, 25], aula: [25.9, 35.24], n: 2.6, s: 12.07, puerta: 2.7, paso: 2.3, alto: 7.6 }, // [N][C] aula de 9,34 × 9,47 m, 0,60 m bajo la terraza
  portico: { x1: 25.4, z0: 29, col: 5, d: 0.56, paso: 2.96 }, // [P] 7,6 m de fondo; [H] alzado
  tabernas: { z0: 84, z1: 91.6, ancho: 5.08, n: 7, alto: 4.3 }, // [N] estancias de 5,08 × 6,40 m; [H] siete, y 7,6 m de fondo con muros y acera
  augusteum: { x: 49.2, muro: 9.6, patio: 5.92, z0: 80, frente: 110.3, vest: 115.4, aula: 115.95, fin: 126, ancho: 5.72, y: 0.9, alto: 9.1 }, // [P] patio de 11,84 m (8 pasos) y 19,2 m entre muros
  basilica: { x0: 32.4, x1: 39.0, z0: 110, z1: 126 }, // [P] edificio de columnas rojas al oeste
};
const M = medidas, A = M.augusteum, C = M.curia, Tm = M.templo, step = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// Borde de la maqueta: el solar del foro y, adelantado al sureste, el del Augusteum.
export const contorno = [[-32, 98], [29.2, 98], [29.2, 130.6], [62, 130.6], [62, 76], [31, 76], [31, 19], [40, 19], [40, -41], [-32, -41]];
export const dentro = (x, z) => { let d = false; for (let i = 0, j = contorno.length - 1; i < contorno.length; j = i++) { const [a, b] = contorno[i], [c, e] = contorno[j]; if (b > z !== e > z && x < ((c - a) * (z - b)) / (e - b) + a) d = !d; } return d; };
// Terreno de calles y casas: sube hacia el Molinete.
export const suelo = (x, z) => 1.71 * step(29, 20, z) + 6.1 * step(-1, -36, z);
// Por dónde se anda.
export function piso(x, z) {
  const a = abs(x), P = M.pi, E = M.escaleras;
  if (a < M.media.x + 0.7 && z < 0) { if (a > E.x0 && a < E.x1 && z > -E.pasos * E.huella) return M.media.y + ((M.alta.y - M.media.y) * -z) / (E.pasos * E.huella); if (a < Tm.x && z < Tm.z1 && z > Tm.z0) return M.alta.y + Tm.podio * min(1, (Tm.z1 - z) / 3.6); return M.alta.y; }
  if (a < P.x && z > P.z0 && z < P.z1) return M.media.y + (a > P.x - P.anta - P.escalera && a < P.x - P.anta ? P.h * min(1, (P.z1 - z) / 4) : P.h);
  if (a < M.media.x && z < M.media.z1) return M.media.y;
  if (a > 10.6 && a < 14 && z >= M.media.z1 && z < 28.7) return (M.media.y * (28.7 - z)) / 3.32;
  if (x > C.x0 && x < C.x1 && z > C.z0 && z < C.z1) return C.y;
  if (a < 25.4 && z > 28.5 && z < 92) return a > M.plaza.x - 0.6 && z < 84 ? 0.18 : 0;
  if (z >= A.frente - 1.6 && z < A.fin && abs(x - A.x) < A.patio) return A.y * min(1, (z - A.frente + 1.6) / 1.5);
  return x > 29 && z > 76 ? 0.02 : suelo(x, z);
}
// Altura de lo construido, para que la cámara no entre en los edificios. Sin tejado se puede mirar dentro de curia y Augusteum.
export function macizo(x, z, abierto = false) {
  const a = abs(x), u = abs(x - A.x);
  if (!dentro(x, z)) return -4;
  if (a < Tm.x + 0.6 && z < Tm.z1 && z > Tm.z0 - 0.5) return z > Tm.z1 - 3.4 ? piso(x, z) : z > Tm.cella ? (a > 5.3 || z > -15 ? 23.4 : 9.95) : 23.4;
  if (a < 11 && z > -0.4 && z < 1.1) return M.alta.y + 1;
  if (x > C.x0 && x < C.x1 && z > C.z0 && z < C.z1) { if (abierto && x > C.vest[1] && z > C.s) return 3.8; const muro = z < C.n || z > C.s || x < C.vest[0] || (x > C.vest[1] && x < C.aula[0]) || x > C.aula[1]; return muro ? (x < C.aula[0] && x > C.vest[0] ? 6.6 : 9.6) : abierto ? C.y : x < C.vest[1] ? 6.6 : 12; }
  if (x < -M.media.x && x > -26.2 && z > 1 && z < 15.2) return 11;
  if (a > M.plaza.x - 0.7 && a < 26 && z > M.portico.z0 - 1 && z < 84.5) return a < 25 && a > 18.2 ? 0.2 : 7.4;
  if (a < 18.4 && z > 83.4 && z < 92) return 6.8;
  if (u < A.muro + 0.4 && z > A.z0 - 0.4 && z < A.fin + 0.4) { if (u < A.patio + 0.35 && z > A.frente - 1.8) return z < A.frente ? piso(x, z) : z > A.fin - 0.3 || u > A.ancho ? 9.6 : abierto || z < A.vest ? A.y : 12.6; if (u < A.patio - 0.6 && z > A.z0 + 2.6) return 0; return 7; }
  if (x > M.basilica.x0 && x < M.basilica.x1 && z > M.basilica.z0) return 8;
  if (z < -1 && a > M.alta.x + 0.3) return suelo(x, z) + 7.6;
  if (hypot(x, z - 56) < 1.4) return 5.6;
  return piso(x, z);
}
// Salas con interior a la vista: dentro, la cámara respeta las paredes; desde fuera se levanta el tejado.
export const salas = {
  curia: { min: [C.vest[0] + 0.3, C.y + 0.5, C.n + 0.35], max: [C.aula[1] - 0.3, C.y + 6.6, C.s - 0.35], d: 9.5 },
  augusteum: { min: [A.x - A.ancho + 0.35, A.y + 0.5, A.frente - 3.4], max: [A.x + A.ancho - 0.35, A.y + 7, A.fin - 1], d: 15.5 },
  // Galerías del patio: se mira el ninfeo sin que el tejado estorbe
  galeriaO: { min: [A.x - 9.1, 0.7, 82], max: [A.x - 6.3, 4, 113], d: 12 }, galeriaE: { min: [A.x + 6.3, 0.7, 82], max: [A.x + 9.1, 4, 113], d: 12 },
};
const V = Math.PI;
export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.5, b: 0.6, d: 196, t: [15, 0, 47], vertical: { a: -0.14, b: 0.8, d: 335, t: [17, 0, 50] } },
  plaza: { texto: 'Plaza', a: -0.24, b: 0.26, d: 44, max: 62, t: [0, 1.5, 48] },
  templo: { texto: 'Templo', a: 0.3, b: 0.12, d: 45, max: 62, t: [0, 12, -10] },
  ceremonia: { texto: 'Ceremonia', a: 0.34, b: 0.13, d: 7.4, ancho: 1.7, t: [0, 4.3, 7.9] },
  mercado: { texto: 'Mercado', a: V + 0.34, b: 0.13, d: 9.4, ancho: 1.6, t: [-8.4, 1.5, 71.6] },
  curia: { texto: 'Curia', a: -0.4, b: 0.74, d: 18.5, max: 28, t: [28.6, 1.6, 7.6] },
  augusteum: { texto: 'Augusteum', a: V - 0.05, b: -0.06, d: 13.4, ancho: 1, t: [A.x, 4.3, 122.4] },
  patio: { texto: 'Patio', a: V + 0.3, b: 0.5, d: 28, max: 44, t: [A.x, 2, 102] },
  ninfeo: { texto: 'Ninfeo', a: V - 0.2, b: 0.09, d: 7.2, ancho: 1.3, t: [A.x - 7.75, 1.8, 112.4] },
  antefija: { texto: 'Antefijas', a: V / 2 + 0.35, b: 0.04, d: 1.75, ancho: 1.5, t: [A.x - 5.4, 5.27, 99.5] },
};
export const ficha = {
  titulo: 'Foro y Augusteum', lugar: 'Carthago Nova · finales del siglo I d. C.',
  documentado: [
    'Tres terrazas: la alta queda 5,82 m sobre la intermedia y ésta 1,71 m sobre la plaza. Las une un gran muro con seis contrafuertes y dos escaleras.',
    'Curia: vestíbulo de unos 10 m, aula de 9,34 × 9,47 m y puerta de 2,70 m. Su suelo combina damero blanco y negro, hexágonos y cuadros con rombos en mármoles de color.',
    'Togado con la cabeza velada, de 1,93 m conservados, hallado sobre el suelo del aula de la curia.',
    'Monumento de 18,20 × 5,85 m, con dos escaleras y forro de mármol gris, en la terraza intermedia.',
    'Tabernas de 5,08 × 6,40 m al sureste de la plaza. Que fueran siete y su fondo total son suposición.',
    'Edificio de sillares almohadillados frente a la curia, con puerta lateral.',
    'Augusteum: patio porticado, pórtico de cuatro columnas, vestíbulo en damero, aula de grandes losas blancas veteadas de azul con listones de pórfido rojo, tribuna al fondo y dos ninfeos con ábside.',
    'Antefijas de barro cocido con máscara teatral, asociada a Apolo, y con la Victoria entre dos capricornios.',
    'Columnas de arenisca pintadas de rojo sobre basas de caliza azulada, en el edificio vecino.',
  ],
  interpretado: [
    'La identificación del Augusteum como sede del colegio de los augustales, y la del togado de la curia como Augusto.',
    'El templo: no se ha hallado resto alguno de su alzado. Aquí tiene cuatro columnas al frente, la solución que los arqueólogos ven más verosímil, y fustes de 0,90 m como los reutilizados en Santa María.',
    'El uso del monumento de la terraza intermedia: se ha leído como altar, pedestal o tribuna. Su altura también es hipótesis.',
    'Las estatuas ecuestres sobre los contrafuertes, propuesta de los excavadores. Aquí hay dos; las otras cuatro figuras son inventadas.',
    'El uso del edificio de sillares almohadillados: se ha propuesto archivo o sede de un colegio.',
    'Los pórticos de la plaza, las alturas de todos los edificios y la escalera entre la plaza y la terraza intermedia.',
    'La posición y las medidas del Augusteum se han tomado sobre el plano publicado en 2006; no hay medidas publicadas de cada sala en las fuentes consultadas.',
    'La curia pudo terminarse ya entrado el siglo II. La maqueta reúne edificios que quizá no se vieron acabados a la vez.',
  ],
  imaginado: [
    'La ceremonia, el mercado, la sesión de la curia, los rostros y los vestidos. Las figuras son miniaturas inventadas.',
    'La estatua de Augusto del Augusteum, su techo de casetones, los árboles en macetas, las pinturas de las paredes y las inscripciones de las fachadas.',
    'El jinete de bronce y las estatuas honoríficas de la plaza, las Victorias doradas y los relieves del templo y del altar.',
    'Las casas, la vegetación y el corte del terreno. El solar entre la plaza y el Augusteum se ha dejado fuera de la maqueta.',
    'La música y los sonidos: composición y síntesis nuevas, no una melodía antigua conservada.',
  ],
  fuentes: [
    ['El foro de Carthago Nova, Madrider Mitteilungen 64', 'https://doi.org/10.34780/l5x7-4hyc'],
    ['La curia de Carthago Nova, Mastia 5', 'https://www.regmurcia.com/docs/mastia/rev5-pg61.pdf'],
    ['El porticado de la sede colegial, Mastia 5', 'https://www.regmurcia.com/docs/mastia/rev5-pg141.pdf'],
    ['Augusteum, Cartagena Puerto de Culturas', 'https://puertodeculturas.cartagena.es/ficha_augusteum.asp'],
    ['Augusteum, Región de Murcia Digital', 'https://www.regmurcia.com/servlet/s.Sl?sit=a,75,c,373&r=ReP-14111-DETALLE_REPORTAJES'],
  ],
};
// Plaza despejada: obstáculos que rodean los paseantes [x, z, medio ancho, medio fondo].
export const estorbos = [[0, 56, 2.6, 3.2], [-9, 40, 1.3, 1.3], [9, 40, 1.3, 1.3], [-9, 62, 1.3, 1.3], [9, 62, 1.3, 1.3], [-14, 47, 1, 1.9], [14, 47, 1, 1.9], [-14, 60, 1, 1.9], [14, 60, 1, 1.9], [-8.3, 48.9, 2.4, 1.4], ...[[-13, 79.3], [-8.7, 78.8], [-4.2, 79.4], [5.6, 79.2], [10.2, 78.7], [14.2, 79.3]].map(([x, z]) => [x, z, 2.3, 2.6]), ...[[-10.8, 71.6], [-6.3, 71.3], [8.2, 71.5], [12.6, 71.4]].map(([x, z]) => [x, z, 2.3, 2.6])];
export const libre = (x, z) => abs(x) < 15.1 && z > 30 && z < 82.2 && !estorbos.some(([a, b, w, d]) => abs(x - a) < w && abs(z - b) < d);
export function paseos(rnd, n) {
  const out = [], pasa = (a, b) => { const l = hypot(b[0] - a[0], b[2] - a[2]), m = Math.ceil(l / 0.1); for (let i = 0; i <= m; i++) if (!libre(a[0] + ((b[0] - a[0]) * i) / m, a[2] + ((b[2] - a[2]) * i) / m)) return false; return l > 4; };
  const punto = () => { for (;;) { const x = rnd(-15, 15), z = rnd(30, 82); if (libre(x, z)) return [x, 0, z]; } };
  while (out.length < n) { const r = [punto()]; for (let k = 0; k < 400 && r.length < 6; k++) { const p = punto(); if (pasa(r.at(-1), p)) r.push(p); } if (r.length > 3 && pasa(r.at(-1), r[0])) out.push(r); }
  return out;
}
