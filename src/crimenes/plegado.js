// Geometría del papel: cada pieza es una cartulina rígida y su sitio sale solo de cuánto está abierto el libro.
// Sistema de cada pliego: el lomo es el eje z (hacia quien lee), y sube, x va a la derecha. `media` es la mitad de la apertura (π/2 = libro plano).
export const PAG = { w: 2.3, d: 2.5 }; // ancho y fondo de una página
const { sin, cos, sqrt, asin, atan2, PI, min, max } = Math;
export const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], por = (a, k) => [a[0] * k, a[1] * k, a[2] * k], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uno = (a) => por(a, 1 / (sqrt(punto(a, a)) || 1));
/** Dirección de cada página, del lomo hacia fuera. lado: 1 derecha, −1 izquierda */
export const pagina = (media, lado) => [lado * sin(media), cos(media), 0];
/** Normal de la cara impresa de una página */
export const normal = (media, lado) => [-lado * cos(media), sin(media), 0];
const ALFA = 80 * PI / 180; // ángulo de todos los pliegues en V con el lomo: al ser igual, las capas son siempre paralelas y no se cruzan

/** Capa: pliegue en V sobre el lomo. Al cerrar, cae hacia quien lee. Marco de la mitad `lado`: origen en el lomo, ey hacia arriba. */
export function capa(z, lado) {
  return (e) => {
    const p = pagina(e.media, lado), c = cos(e.media), ex = [p[0] * sin(ALFA), p[1] * sin(ALFA), -cos(ALFA)], g = -atan2(sin(ALFA) * c, cos(ALFA));
    return { o: [0, 0, z], ex: por(ex, lado), ey: [0, cos(g), -sin(g)] }; // ex mira siempre a la derecha: la mitad izquierda tiene x negativas
  };
}
/** Pieza paralela a una capa y `a` por delante: la sostiene una tira que siempre es paralela a la página. */
export const delante = (capaF, lado, a) => (e) => { const m = capaF(e), f = haciaDelante(m, e, lado); return { o: mas(m.o, f, a), ex: m.ex, ey: m.ey }; };
export const tira = (capaF, lado, alto) => (e) => { const m = capaF(e); return { o: mas(m.o, m.ey, alto), ex: m.ex, ey: haciaDelante(m, e, lado) }; };
// dentro de la página, perpendicular al pie de la capa y hacia quien lee
function haciaDelante(m, e, lado) { const n = normal(e.media, lado), f = uno(cruz(m.ex, n)); return f[2] < 0 ? por(f, -1) : f; }
/** La página misma: x hacia fuera y ey hacia el fondo, un pelo por encima del papel */
export const enPagina = (lado, x, z, alza = 0) => (e) => { const p = pagina(e.media, lado), n = normal(e.media, lado); return { o: mas(mas(por(p, x), [0, 0, z]), n, alza), ex: por(p, lado), ey: [0, 0, -1] }; };
// `alza` es la holgura entre dos cartulinas: con el libro cerrado se aplastan una contra otra
/** Pieza con bisagra en un borde de otra: gira `ang` alrededor de ese borde. borde: izq, der, arriba, abajo; r = rectángulo cerrado [x0,x1,y0,y1] en el marco del padre */
export function solapa(padre, r, borde, angulo, alza = 0.012) {
  return (e) => {
    const m = padre(e), n = uno(cruz(m.ex, m.ey)), t = angulo(e), s = sin(t), c = cos(t), en = (x, y) => mas(mas(mas(m.o, m.ex, x), m.ey, y), n, alza * sin(e.media));
    if (borde === 'izq') return { o: en(r[0], r[2]), ex: mas(por(m.ex, c), n, s), ey: m.ey };
    if (borde === 'der') { const ex = mas(por(m.ex, c), n, -s); return { o: mas(en(r[1], r[2]), ex, r[0] - r[1]), ex, ey: m.ey }; }
    if (borde === 'abajo') return { o: en(r[0], r[2]), ex: m.ex, ey: mas(por(m.ey, c), n, s) }; // cae hacia quien lee
    const ey = mas(por(m.ey, c), n, -s); return { o: mas(en(r[0], r[3]), ey, -(r[3] - r[2])), ex: m.ex, ey };
  };
}
/** Pieza que corre por el plano de otra: `corre(e)` da cuánto en x y en y, y `gira(e)` el giro sobre su origen */
export const desliza = (padre, corre, alza = 0.012, gira = null) => (e) => { const m = padre(e), n = uno(cruz(m.ex, m.ey)), [x, y] = corre(e), t = gira ? gira(e) : 0; return { o: mas(mas(mas(m.o, m.ex, x), m.ey, y), n, alza * sin(e.media)), ex: mas(por(m.ex, cos(t)), m.ey, sin(t)), ey: mas(por(m.ey, cos(t)), m.ex, -sin(t)) }; };
/** Pieza tumbada en la página que se levanta al tirar: v de 0 (plana) a 1 (de pie) */
export const levanta = (lado, x, z, v, alza = 0.012) => (e) => { const m = enPagina(lado, x, z, alza * sin(e.media))(e), n = normal(e.media, lado), t = v(e) * PI / 2; return { o: m.o, ex: m.ex, ey: mas(por(m.ey, cos(t)), n, sin(t)) }; };

export const esquinas = (m, r) => [[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]].map(([x, y]) => mas(mas(m.o, m.ex, x), m.ey, y));
/** ¿Se atraviesan dos cartulinas? Devuelve cuánto (0 = no). Mira si un borde de una cruza el plano de la otra por dentro. */
export function cruce(A, ra, B, rb, holgura = 0.006) {
  let peor = 0;
  for (const [P, rp, Q, rq] of [[A, ra, B, rb], [B, rb, A, ra]]) {
    const n = uno(cruz(Q.ex, Q.ey)), v = esquinas(P, rp).map((p) => ({ p, d: punto(mas(p, Q.o, -1), n) }));
    for (let i = 0; i < 4; i++) {
      const a = v[i], b = v[(i + 1) % 4]; if (a.d * b.d >= 0 || min(Math.abs(a.d), Math.abs(b.d)) < holgura) continue;
      const k = a.d / (a.d - b.d), w = mas(mas(a.p, mas(b.p, a.p, -1), k), Q.o, -1), x = punto(w, Q.ex), y = punto(w, Q.ey);
      const m = min(x - rq[0], rq[1] - x, y - rq[2], rq[3] - y); if (m > holgura) peor = max(peor, min(m, Math.abs(a.d), Math.abs(b.d)));
    }
  }
  return peor;
}
/** Ángulo de cada hoja según por dónde va la lectura: `paso` 0 = cubierta cerrada, 1 = primer pliego abierto… Hoja i: 0 a la derecha, π a la izquierda */
export const giroHoja = (i, paso) => PI * min(1, max(0, paso - i));
/** Apertura y giro del pliego k (entre la hoja k y la k+1) */
export function pliego(k, paso) { const a = giroHoja(k, paso), b = giroHoja(k + 1, paso); return { media: (a - b) / 2, giro: (a + b) / 2 - PI / 2 }; }
