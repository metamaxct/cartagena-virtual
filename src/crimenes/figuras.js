// Figuras del libro: ilustraciones anónimas pegadas en la cartulina. Ninguna es un retrato. Miden 1 de alto con el origen entre los pies.
import { lamina } from './laminas.js';
const TINTA = { tinta: 0.88, fuerza: 0.35 };  // que la vela no se coma el dibujo
const hay = (...n) => n.find((q) => q && lamina(q)) || n.at(-1);
const negro = (o) => (o.sombra ?? (/^#1[0-9a-f]1[0-9a-f]1|^#1[0-9a-f]0/.test(o.traje || o.blusa || '') ? 0.82 : 0));
/** `l` elige la ilustración; si no, se busca la que mejor cuadra con la ropa pedida */
export const mujer = (p, o = {}) => p.lamina(hay(o.l, o.espalda ? 'ella-espalda' : o.cesta || o.delantal ? 'petra' : 'florentina', 'petra'), 0, 0, 1, { s: 0.01, sombra: negro(o), espejo: o.espejo, ...TINTA });
export const hombre = (p, o = {}) => p.lamina(hay(o.l, o.espalda ? (o.bombin ? 'bombin-espalda' : 'gorra-espalda') : o.gorra ? 'obrero' : 'pedro', 'pedro'), 0, 0, 1, { s: 0.01, sombra: negro(o), espejo: o.espejo, ...TINTA });
export const juez = (p, o = {}) => p.lamina(o.l || (o.barba ? 'juez1' : 'juez2'), 0, 0, 1, { s: 0.01, espejo: o.espejo });
export const guardia = (p, o = {}) => p.lamina('guardia', 0, 0, 1, { s: 0.01, ...o });
/** Figura de pie delante de una capa, con su ilustración: `l` siempre es de la época del caso */
export const dePie = (P, id, capa, l, { x, w = 0.34, alto = 0.6, a = 0.45, ...o }) => P.fig(id, capa, { x, w, alto, a, sube: alto * 0.4, arte: (p) => p.lamina(l, x, 0.004, alto * 0.96, { s: 0.01, ...TINTA, ...o }) });
/** Varias figuras juntas en una cartulina: [lámina, x, alto, opciones] */
export const grupo = (p, L) => { for (const [l, x, h, o] of L) p.lamina(l, x, 0.004, h, { s: 0.01, ...TINTA, ...o }); };
/** Una fila de gente hombro con hombro, de x0 a x1, con los pies en y */
export function gentio(p, x0, x1, y, alto) {
  const w = x1 - x0, i = lamina('gentio'); if (i) { const k = Math.min(1, w / (alto * i.width / i.height)), u = p.az() * (1 - k); return p.lamina('gentio', (x0 + x1) / 2, y, alto, { corta: [u, u + k, 0, 1], ancho: w, s: 0.008 }); }
  const n = Math.round(w / (alto * 0.3)), L = ['ella-espalda', 'gorra-espalda', 'bombin-espalda']; for (let j = 0; j < n; j++) p.lamina(L[Math.floor(p.az() * 3)], x0 + w * (j + 0.5) / n, y, alto * (0.92 + p.az() * 0.1), { s: 0.008, espejo: p.az() < 0.5 });
}
