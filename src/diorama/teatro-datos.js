// Teatro Romano de Carthago Nova. Metros; origen en el centro de la orchestra, +Z hacia la ladera, la escena en −Z.
// [M] Museo del Teatro Romano, guía didáctica pp. 22-24 (22891.pdf) y ficha «Partes del monumento». [H] hipótesis del diorama.
const D = Math.PI / 180;
export const medidas = {
  radio: 43.5, // [M] 87 m de diámetro máximo
  orchestra: 6.5, // [M] 13 m de diámetro
  proedria: { filas: 3, r: 6.65, fondo: 0.88, alto: 0.18 }, // [M] tres filas; [H] medida de cada una
  balteus: 9.42,
  ima: { filas: 17, r: 10.7, y: 1.3, fondo: 0.86 }, // [M] 17 gradas
  media: { filas: 5, r: 26.8, y: 8.7, fondo: 0.88 }, // [M] 5
  summa: { filas: 6, r: 32.8, y: 13, fondo: 0.9 }, // [M] 6
  peralte: 0.4, // [H]
  muroSumma: 2.5, // [M] balteus de 2,50 m entre media y summa
  escalerasIma: [-90, -45, 0, 45, 90].map((a) => a * D), // [M] cinco
  escalerasAltas: [-90, -67.5, -45, -22.5, 0, 22.5, 45, 67.5, 90].map((a) => a * D), // [M] nueve
  paseo: { r0: 38.2, r1: 42.4, y: 15.4 },
  escena: { largo: 43.66, frente: -3.6, suelo: 1.4, muro: -11.2, alzado: 14.6 }, // [M] 43,66 m y 14,60 m; con el suelo a 1,40 suma los «casi 16 m» de la guía
  exedras: [{ c: -13.3, w: 3.4, d: 2.1 }, { c: 0, w: 4.9, d: 3 }, { c: 13.3, w: 3.4, d: 2.1 }], // [M] tres, mayor la central; [H] dimensiones
  columnas: [1.8, 5.25, 7.4, 9.55, 11.6, 15, 17.05, 19.2, 21.2], // [H] a cada lado del eje y en cada orden
};
const { ima, media, summa, peralte } = medidas;
export const gradas = [['ima', ima], ['media', media], ['summa', summa]].flatMap(([sector, s]) =>
  Array.from({ length: s.filas }, (_, i) => ({ sector, i, r: s.r + i * s.fondo, y: s.y + i * peralte, fondo: s.fondo, escaleras: sector === 'ima' ? medidas.escalerasIma : medidas.escalerasAltas })));

// Fondo de las exedras en x para el muro (extra > 0 ensancha) o la línea de columnas.
export function exedra(x, extra = 0) {
  for (const { c, w, d } of medidas.exedras) {
    const W = w + extra, u = x - c;
    if (Math.abs(u) >= W) continue;
    const R = (W * W + d * d) / (2 * d);
    return Math.sqrt(R * R - u * u) - (R - d);
  }
  return 0;
}
const step = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function ladera(x, z) {
  const rough = Math.sin(x * 0.31 + z * 0.17) * 0.5 + Math.sin(x * 0.73 - z * 0.41) * 0.28 + Math.sin(x * 1.7 + z * 1.3) * 0.12;
  const k = step(6, 43, z);
  return k * (15.3 - 3.4 * step(24, 50, Math.abs(x))) + rough * k * step(43.5, 47, Math.hypot(x, z));
}
// Altura de lo construido: evita que la cámara entre en la piedra.
export function macizo(x, z) {
  const r = Math.hypot(x, z), a = Math.abs(x);
  if (z >= 0 && r < medidas.radio) {
    if (r > 42.3) return 16.5;
    if (r > medidas.paseo.r0) return medidas.paseo.y;
    let y = r > medidas.balteus ? 0.6 : 0;
    for (const g of gradas) if (r >= g.r - 0.3) y = g.y; else break;
    return y;
  }
  if (z < 0 && z > -17.2 && a < 28.6) { if (a > 21.9) return z < -3.4 ? 16.6 : 4.6; if (z < -3.6) return z > -8.6 ? 1.4 : 16.4; }
  if (z < 0 && z > -3.6 && a > 10.4 && a < 43.6) return 4.6;
  if (z < -17 && a < 35.6 && (z > -25.6 || a > 27.2)) return 5.4;
  if (a > 36 && z < -5) return 8.4;
  return ladera(x, z);
}

// Público sentado: cada plaza con su sector, apoyada en su grada y fuera de las escaleras.
export function plazas(rnd, lleno = 1) {
  const out = [], p = medidas.proedria;
  const fila = (r, y, clase, hueco, ocupa, escaleras) => {
    const lim = Math.PI / 2 - (escaleras ? 1.25 : 0.5) / r, paso = hueco / r;
    for (let a = -lim + rnd() * paso * 0.4; a <= lim; a += paso) {
      if (escaleras && escaleras.some((e) => Math.abs(a - e) * r < 0.78)) continue;
      if (rnd() > ocupa * lleno) continue;
      const b = a + (rnd() - 0.5) * paso * 0.16, R = r + 0.33 + rnd() * 0.05;
      out.push({ x: Math.sin(b) * R, y, z: Math.cos(b) * R, giro: b + Math.PI, clase, r });
    }
  };
  for (let i = 0; i < p.filas; i++) fila(p.r + i * p.fondo, (i + 1) * p.alto + 0.4, 'proedria', 0.95, 0.94);
  for (const g of gradas) fila(g.r, g.y, g.sector, 0.66, { ima: 0.8, media: 0.74, summa: 0.62 }[g.sector], g.escaleras);
  return out;
}

export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.5, b: 0.62, d: 128, t: [3, 0, 5] },
  escena: { texto: 'Escena', a: -0.2, b: 0.16, d: 27, max: 37, t: [0, 7, -9] },
  actor: { texto: 'Actores', a: 0.06, b: 0.07, d: 5.4, ancho: 2, t: [2.45, 2.4, -5.8] },
  orquesta: { texto: 'Orquesta', a: 0.5, b: 0.42, d: 15, t: [0, 1.2, 1.4] },
  publico: { texto: 'Público', a: 2.75, b: 0.2, d: 5.2, t: [4.4, 4.7, 16.6] },
  capitel: { texto: 'Capiteles', a: 0.3, b: 0.02, d: 4.2, t: [6.3, 7.85, -9.8] },
  ara: { texto: 'Aras', a: -0.12, b: 0.16, d: 2.7, t: [-8.4, 1.95, -4.1] },
  portico: { texto: 'Pórtico', a: 2.75, b: 0.32, d: 34, t: [0, 3, -26] },
};
export const ficha = {
  titulo: 'Teatro Romano', lugar: 'Carthago Nova · hacia el 90 d. C.',
  documentado: ['Graderío de 87 m de diámetro: 17, 5 y 6 gradas en tres sectores, con cinco escaleras abajo y nueve arriba.', 'Orchestra de 13 m, tres filas de honor y pretil de mármol.', 'Escenario de 43,66 m. Frente de dos órdenes y tres exedras: podio gris, fustes de travertino rojo, basas y capiteles corintios de mármol blanco.', 'Tres aras con el águila, el pavo real y la lechuza de la Tríada Capitolina, cada una con tres muchachas danzando.', 'Dinteles dedicados a Lucio César y, probablemente, a Cayo César, abreviados aquí a su nombre.', 'Pórtico de doble galería con jardín tras la escena.', 'Lo que el recorrido cuenta del reparto del público, el incendio, el mercado y el barrio posteriores y el hallazgo.'],
  interpretado: ['Las fuentes dan alturas de 14,60 m y de casi 16 m. Aquí el frente mide 14,60 m sobre un escenario de 1,40 m.', 'Una ficha del museo cuenta siete escaleras en las gradas altas y la guía didáctica nueve. Seguimos la guía.', 'Número de columnas, medida de cada grada, puertas, casetones y tejados.', 'Los colores de la ropa en cada sector y el sitio de las aras en el borde del escenario.'],
  imaginado: ['La música y los sonidos: composición y síntesis nuevas que evocan aulós, cítara y pandero, no una melodía antigua conservada.', 'La obra que se representa, los rostros, los vestidos, el barrio y la vegetación. Las figuras son miniaturas inventadas.'],
  fuentes: [['Guía didáctica del Museo, pp. 22-24', 'https://teatroromano.cartagena.es/gestion/documentos/actividades/22891.pdf#page=22'], ['Partes del monumento', 'https://teatroromano.cartagena.es/monumento_partes.asp?idioma=1'], ['Teatro Romano, Cartagena Puerto de Culturas', 'https://puertodeculturas.cartagena.es/ficha_teatro_romano.asp?idioma=1']],
};
