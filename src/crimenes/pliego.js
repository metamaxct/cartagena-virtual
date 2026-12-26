// Montador de un pliego desplegable: lista de cartulinas con su marco, su recorte y el gesto que las mueve. Sin DOM: las pruebas lo leen tal cual.
import { PAG, capa, delante, tira, enPagina, solapa, desliza, levanta } from './plegado.js';
export function Pliego(id) {
  const piezas = [], capas = {}, gestos = [], L = (x) => (x < 0 ? -1 : 1), V = (g) => (e) => (g ? e.v?.[g] ?? 0 : 0);
  const pon = (q) => { if (piezas.some((o) => o.id === q.id)) throw Error('pieza repetida ' + q.id); piezas.push({ toca: [], ...q }); return q; };
  const P = {
    id, piezas, gestos, pag: {},
    capa(n, z, { ancho, alto, desde = 0, arte }) { const li = { clave: n, r: [-ancho, ancho, 0, alto], arte }; for (const s of [-1, 1]) { const m = capa(z, s); capas[n + s] = m; pon({ id: n + (s < 0 ? 'I' : 'D'), marco: m, r: s < 0 ? [-ancho, -desde, 0, alto] : [desde, ancho, 0, alto], lienzo: li, toca: [n + (s < 0 ? 'D' : 'I')] }); } return P; },
    /** Pieza de pie delante de una capa, sujeta a ella por una tira a la altura `sube` */
    fig(n, c, { x, w, alto, y = 0, a, sube, tiraW = 0.05, arte, sin }) { const s = L(x), k = c + (s < 0 ? 'I' : 'D'), m = delante(capas[c + s], s, a), r = [x - w / 2, x + w / 2, y, y + alto]; capas[n + s] = m; pon({ id: n, marco: m, r, lienzo: { clave: n, r, arte }, toca: [n + 't', n + 'u'] }); if (!sin) for (const [q, h] of [['t', sube ?? y + alto * 0.55], ...(y ? [['u', y + 0.02]] : [])]) pon({ id: n + q, marco: tira(capas[c + s], s, h), r: [x - tiraW / 2, x + tiraW / 2, 0, a], liso: '#b9aa8e', toca: [n, k] }); return P; },
    /** Pieza tumbada en la página. z hacia quien lee; se puede deslizar o girar con un gesto */
    plana(n, { x, z, w, d, alza = 0.014, arte, gesto, corre, gira, canto }) { const s = L(x), b = enPagina(s, 0, 0, 0), v = V(gesto), r = [-w / 2, w / 2, -d / 2, d / 2]; pon({ id: n, marco: desliza(b, (e) => { const [dx, dy] = corre ? corre(v(e), e) : [0, 0]; return [x + dx, -z + dy]; }, alza, gira ? (e) => gira(v(e), e) : null), r, lienzo: { clave: n, r, arte }, gesto, plana: true, canto }); return P; },
    /** Solapa con bisagra en otra pieza (o en la página, padre 'pagI'/'pagD'). r va en las medidas del padre */
    solapa(n, padre, r, borde, gesto, { arte, abre = 2.1, alza = 0.016, sigue } = {}) { const q = piezas.find((o) => o.id === padre), m = q ? q.marco : enPagina(padre === 'pagI' ? -1 : 1, 0, 0, 0), v = V(gesto); pon({ id: n, marco: solapa(m, r, borde, (e) => v(e) * abre, alza), r: [0, r[1] - r[0], 0, r[3] - r[2]], lienzo: { clave: n, r: [0, r[1] - r[0], 0, r[3] - r[2]], arte }, gesto, solapa: true, toca: [padre, ...(sigue || [])] }); return P; },
    /** Pieza que corre por delante o por detrás de otra al tirar */
    corre(n, padre, r, gesto, corre, { arte, alza = 0.02, toca = [] } = {}) { const q = piezas.find((o) => o.id === padre), v = V(gesto); pon({ id: n, marco: desliza(q.marco, (e) => corre(v(e)), alza), r, lienzo: { clave: n, r, arte }, gesto, toca: [padre, ...toca] }); return P; },
    /** Pieza que se pone de pie al tirar */
    levanta(n, { x, z, w, alto, gesto, arte }) { const s = L(x), r = [-w / 2, w / 2, 0, alto]; pon({ id: n, marco: levanta(s, Math.abs(x), z, V(gesto)), r, lienzo: { clave: n, r, arte }, gesto, plana: true }); return P; },
    /** Lengüeta que asoma por el canto de la página: se arrastra hacia fuera. Al cerrar el libro se recoge dentro. */
    tirador(gesto, { lado, z, largo = 0.5, sale = 0.34, texto = 'TIRAR' }) { const w = largo + 0.42, x0 = PAG.w - largo; P.plana(gesto + '-tira', { x: lado * (x0 + w / 2 - 0.02), z, w, d: 0.17, alza: 0.03, gesto, corre: (v, e) => [lado * (v * sale - 0.48 * (1 - Math.sin(e.media))), 0], arte: (p) => { p.rec([['M', -w / 2, -0.075], ['L', w / 2 - 0.05, -0.075], ['Q', w / 2 - 0.01, -0.07, w / 2 - 0.01, 0], ['Q', w / 2 - 0.01, 0.07, w / 2 - 0.05, 0.075], ['L', -w / 2, 0.075], ['Z']].map((q) => q.map((n, i) => (i % 2 && lado < 0 ? -n : n))), '#dcc99f', 0); p.aguada('#a07c45', 8, 0.25); const m = lado * (w / 2 - 0.21); p.letra(texto, lado * (largo / 2 - w / 2 + 0.02), -0.026, 0.072, '#33281d', { peso: 'bold' }); p.raya([[m - lado * 0.14, 0], [m + lado * 0.12, 0]], '#33281d', 0.01); p.rec([[m + lado * 0.11, 0.035], [m + lado * 0.17, 0], [m + lado * 0.11, -0.035]], '#33281d', 0); } }); const q = piezas.at(-1); q.tirador = lado; return P; },
    gesto(id, o) { gestos.push({ id, ...o }); return P; },
    adorno: pon, marcoDe: (n) => piezas.find((o) => o.id === n).marco,
  };
  return P;
}
/** Texto impreso al pie de la página: letrero y dos o tres líneas */
export function impreso(p, x, titulo, sub, texto, ancho = 1.52) { p.letra(titulo, x, -0.85, 0.105, '#4a1f1a', { peso: 'bold', al: 'left' }); if (sub) p.letra(sub, x, -0.93, 0.05, '#6b4f2e', { peso: 'italic', al: 'left' }); p.parrafo(texto, x, -1.01, ancho, 0.055); }
