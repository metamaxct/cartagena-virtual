// Inglés del libro: la voz de Cora sigue en español; cambian los textos, los menús y lo impreso en el papel. Se elige con ?l=en, con el botón o con el idioma del juego, nunca por el navegador.
import { idioma, cambia } from '../sombras/idioma.js';
export const EN = typeof location !== 'undefined' && idioma() === 'en';
export { cambia };
let dic = {}, comun = {};
export const ponPapel = (d = {}, c = comun) => { dic = d; comun = c; };
/** Lo que se imprime en el papel, en el idioma puesto */
export const papel = (t) => (Object.hasOwn(dic, t) ? dic[t] : Object.hasOwn(comun, t) ? comun[t] : t);
/** El mismo caso con sus textos cambiados. Los nombres de pliegos y gestos no se tocan: de ellos cuelgan las tomas de voz */
export const traduce = (c, t) => ({ ...c, titulo: t.titulo, fecha: t.fecha ?? c.fecha, sello: t.sello, lema: t.lema, cierre: t.cierre, papel: t.papel, ficha: { ...t.ficha, fuentes: c.ficha.fuentes.map(([n, u]) => [t.ficha.enlaces?.[u] ?? n, u]) }, pliegos: c.pliegos.map((f) => () => { const P = f(), q = t.pliegos[P.id]; P.titulo = q[0]; P.es = q[1]; for (const g of P.gestos) [g.titulo, g.es] = q[2][g.id]; return P; }) });
