// Francisco Romero, bandolero de Algezares, ahorcado en Cartagena en marzo de 1771. Ni la ejecución ni la cabeza se dibujan: la jaula está vacía.
import { Pliego, impreso, letrero, etiqueta } from '../pliego.js';
import { hoja } from '../papel.js';
import { dePie, grupo } from '../figuras.js';
import { mancha, ROJO, NEGRO } from '../horror.js';
import { LUZ, MAD, cristales, tejado, cerro, nube, luna, molino, portezuela, cal, suelo, reja } from '../decorado.js';

const iglesia = (p, x, k, c, d) => p.en(x, 0, k, (q) => { q.caja(-0.34, 0, 0.68, 0.7, c, 0.012, { mat: 'cal', ancho: 0.8 }); q.rec([[-0.38, 0.69], [0, 0.92], [0.38, 0.69]], d, 0.01); q.caja(0.12, 0.6, 0.24, 0.62, c, 0.012, { mat: 'cal', ancho: 0.8 }); q.arco(0.185, 0.92, 0.11, 0.18, NEGRO, 0.004); q.rec([[0.09, 1.2], [0.24, 1.38], [0.39, 1.2]], d, 0.01); q.raya([[0.24, 1.37], [0.24, 1.5]], '#1d1a1c', 0.014); q.raya([[0.19, 1.45], [0.29, 1.45]], '#1d1a1c', 0.012); q.arco(-0.13, 0, 0.26, 0.4, '#241a16', 0.008); q.disco(0, 0.6, 0.06, 0.06, '#241f28', 0.005); });
const casita = (p, x0, x1, h, c, luz) => { p.caja(x0, 0, x1 - x0, h, c, 0.01, { mat: 'cal', ancho: 0.8 }); tejado(p, x0, x1, h, 0.07, '#5a3328'); const m = (x0 + x1) / 2; p.caja(m - 0.05, h * 0.52, 0.1, 0.13, luz ? LUZ : '#1b1a22', 0.005, luz ? { luz: 0.8 } : {}); p.arco(m - 0.06, 0, 0.12, h * 0.36, '#2a1d15', 0.006); };

export function cuadrilla() {
  const P = Pliego('cuadrilla');
  P.pag.izq = (p) => { hoja(p); suelo(p, -2.02, 0); impreso(p, -2.12, 'La cuadrilla', 'Algezares, hacia 1765', 'Un pueblo de huerta, al pie de la sierra. De aquí es el hombre que manda la cuadrilla. Se llama Francisco Romero.', 1.44); };
  P.pag.der = (p) => { hoja(p); suelo(p, 0, 1.98); p.letra('Siete', 0.24, -0.94, 0.17, '#7a1d1a', { peso: 'italic bold', al: 'left' }); p.letra('muertes le cuentan', 0.24, -1.05, 0.06, '#4a1f1a', { al: 'left' }); };
  P.capa('sierra', -0.86, { ancho: 1.9, alto: 1.86, arte: (p) => { for (const [x, y] of [[-1.3, 1.5], [0.5, 1.62], [1.36, 1.6]]) p.raya([[x, y], [x, 1.0]], '#3b4359', 0.028); luna(p, 1.36, 1.6, 0.2); nube(p, -1.3, 1.5, 1.2, '#3b4359'); nube(p, 0.5, 1.6, 1.0, '#2e3549'); cerro(p, [[-1.9, 1.0], [-1.1, 1.36], [-0.2, 1.22], [0.6, 1.42], [1.3, 1.16], [1.9, 1.02]], '#2b3040'); cerro(p, [[-1.9, 0.72], [-0.9, 0.92], [0.4, 0.98], [1.9, 0.74]], '#3a3b40'); iglesia(p, -1.32, 0.86, '#8a7f70', '#5a3328'); casita(p, 1.18, 1.52, 0.62, '#7d7060', 1); casita(p, 1.54, 1.86, 0.5, '#6d6254'); p.aguada('#0b0d18', 16, 0.34); } });
  letrero(P, 'LA CABEZA DE', 'FRANCISCO ROMERO', '1771', 0.6);
  P.capa('venta', -0.3, { ancho: 1.12, alto: 1.3, arte: (p) => {
    cal(p, -1.1, 1.1, 1.08, '#a08b6c', '#6a5a48'); tejado(p, -1.12, 1.12, 1.08, 0.14, '#6a3b2e'); p.aguada('#1c1524', 14, 0.36);
    p.caja(-0.9, 0, 0.54, 0.68, '#5f4d40', 0.008); p.caja(-0.86, 0, 0.46, 0.64, '#b9742c', 0.004, { luz: 0.7 }); p.lamina('bandido1', -0.63, 0.004, 0.6, { sombra: 0.5, s: 0.01 });
    p.caja(-0.2, 0.56, 0.24, 0.28, MAD, 0.008); cristales(p, -0.175, 0.585, 0.19, 0.23, LUZ, 2, 2, 0.8); reja(p, -0.175, 0.585, 0.19, 0.23, 3);
    p.arco(0.32, 0, 0.56, 0.74, '#5f4d40', 0.008); p.arco(0.37, 0, 0.46, 0.69, NEGRO, 0.004); p.caja(-0.24, 0.92, 0.5, 0.1, MAD, 0.006); p.letra('VENTA', 0.01, 0.945, 0.062, '#e7c069', { peso: 'bold' }); } });
  P.solapa('puerta', 'ventaI', [-0.86, -0.4, 0, 0.64], 'izq', 'quien', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.46, 0.64)); etiqueta(p, 0.25, 0.34); } });
  P.embiste('trabuco', 'venta', { x: 0.62, w: 1.02, alto: 1.42, de: -0.05, a: 0.5, desde: 0.3, gesto: 'siete', sube: 0.5, arte: (p) => p.lamina('trabuco', 0.62, 0.004, 1.38) });
  dePie(P, 'otro', 'venta', 'bandido2', { x: -0.2, w: 0.34, alto: 0.62, a: 0.36, tono: '#b8a68c' });
  P.levanta('escribano', { x: 1.44, z: 0.66, w: 0.62, alto: 0.66, gesto: 'escribano', arte: (p) => p.lamina('escribano', 0, 0.004, 0.63, { s: 0.01, tinta: 0.88, fuerza: 0.35 }) });
  P.tirador('siete', { lado: -1, z: 0.655, mete: 0.06 }); P.tirador('escribano', { lado: 1, z: 1.0, largo: 0.42 });
  P.gesto('quien', { modo: 'abrir', titulo: 'Quién era', foco: [-0.6, 0.4, 0], es: 'Francisco Romero. Jefe de una *cuadrilla* de bandoleros. Un estudio le da, además, un cargo que sorprende: visitador del Tabaco.' });
  P.gesto('siete', { modo: 'tirar', susto: 'disparo', titulo: 'Siete muertes', foco: [0.5, 0.7, 0], es: 'Le cuentan siete *muertes*. Siete.' });
  P.gesto('escribano', { modo: 'tirar', titulo: 'El escribano', foco: [1.3, 0.3, 0.5], es: 'La última es la de un escribano real, José Claudio Navarro. Un hombre de papeles y de *leyes*.' });
  P.es = 'Algezares, hacia mil setecientos sesenta y cinco. Un pueblo al pie de la sierra, cerca de Murcia. Hay orden de busca y captura contra un *hombre*.';
  P.titulo = 'La cuadrilla'; return P;
}

export function presa() {
  const P = Pliego('presa');
  P.pag.izq = (p) => { hoja(p); suelo(p, -2.02, 0, '#9a8258'); impreso(p, -2.12, 'La espera', 'Torre Pacheco, octubre de 1766', 'Lo cogen en el campo, con parte de los suyos. Pero el castigo tardará años en llegar.', 1.44); };
  P.pag.der = (p) => { hoja(p); suelo(p, 0, 1.98, '#8f7850'); p.letra('1766 – 1771', 0.24, -0.92, 0.1, '#7a1d1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('campo', -0.86, { ancho: 1.9, alto: 1.76, arte: (p) => { for (const [x, y] of [[-1.3, 1.5], [0.2, 1.62], [1.36, 1.46]]) p.raya([[x, y], [x, 0.7]], '#a86a4a', 0.028); p.lamina('sol', 0.2, 1.2, 0.42, { tono: '#ffb070' }); nube(p, -1.3, 1.5, 1.3, '#a86a4a'); nube(p, 1.36, 1.44, 1.3, '#8a4a3a'); cerro(p, [[-1.9, 0.6], [-0.8, 0.74], [0.5, 0.66], [1.9, 0.72]], '#7d6a48'); molino(p, -1.42, 0.5, 1.15, '#c9b893'); molino(p, 1.44, 0.52, 0.95, '#b9a883'); cerro(p, [[-1.9, 0.5], [0, 0.56], [1.9, 0.48]], '#94804f'); p.aguada('#3a1c14', 12, 0.3); } });
  P.capa('carcel', -0.3, { ancho: 1.0, alto: 1.42, arte: (p) => {
    p.caja(-0.98, 0, 1.96, 1.3, '#83796a', 0.014, { mat: 'sillar', ancho: 0.62 }); p.caja(-1.0, 1.27, 2.0, 0.07, '#a39884', 0.012); p.aguada('#17141c', 14, 0.36);
    p.arco(-0.86, 0, 0.62, 0.8, '#4d463d', 0.01); p.arco(-0.81, 0, 0.52, 0.75, NEGRO, 0.004); for (let i = 0; i < 4; i++) p.raya([[-0.7 + i * 0.1, 0.5], [-0.7 + i * 0.1, 0.36 - (i % 2) * 0.05]], '#4a4d55', 0.012);
    for (const x of [0.22, 0.6]) { p.caja(x - 0.03, 0.72, 0.3, 0.34, '#4d463d', 0.008); p.caja(x, 0.75, 0.24, 0.28, x < 0.4 ? '#b9742c' : NEGRO, 0.004, x < 0.4 ? { luz: 0.6 } : {}); reja(p, x, 0.75, 0.24, 0.28, 4); }
    p.en(0.24, 0.14, 1, (q) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 13 - (j > 2 ? 0 : 0); i++) { const x = (i % 13) * 0.044 + Math.floor((i % 13) / 5) * 0.012, y = j * 0.1; if (i % 5 === 4) q.raya([[x - 0.17, y + 0.005], [x - 0.02, y + 0.06]], '#e0d4ba', 0.009); else q.raya([[x, y], [x, y + 0.065]], '#e0d4ba', 0.009); } }); } });
  P.solapa('celda', 'carcelI', [-0.79, -0.31, 0, 0.7], 'izq', 'celda', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.48, 0.7, '#4a3826', '#35281c')); p.caja(0.15, 0.47, 0.18, 0.12, NEGRO, 0.005); reja(p, 0.15, 0.47, 0.18, 0.12, 4); etiqueta(p, 0.24, 0.26); } });
  P.embiste('preso', 'carcel', { x: -0.56, w: 0.8, alto: 1.12, de: -0.05, a: 0.5, desde: 0.4, gesto: 'celda', sube: 0.3, toca: ['celda'], arte: (p) => p.lamina('preso18', -0.56, 0.004, 1.08, { tono: '#b8a68c', fuerza: 0.3 }) });
  P.levanta('tropa', { x: 1.4, z: 0.72, w: 0.9, alto: 0.66, gesto: 'captura', arte: (p) => grupo(p, [['soldado18', -0.22, 0.6], ['soldado18', 0.22, 0.62, { espejo: true }]]) });
  P.plana('huellas', { x: -1.5, z: 0.34, w: 0.84, d: 0.3, alza: 0.02, gesto: 'huida', corre: (v) => [0.5 * v, 0], arte: (p) => { p.caja(-0.42, -0.15, 0.84, 0.3, '#d9c59a', 0); p.raya([[-0.4, -0.1], [-0.1, -0.02], [0.4, 0.02]], '#a9905c', 0.05); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) p.gira(-0.34 + i * 0.11, -0.085 + i * 0.018 + s * 0.022, 0.2, (q) => q.rec([['M', -0.018, -0.012], ['Q', 0.026, -0.014, 0.024, 0.002], ['Q', 0.02, 0.018, -0.018, 0.012], ['Q', 0.004, 0, -0.018, -0.012], ['Z']], '#4a3a24', 0)); p.letra('A PORTUGAL', 0.02, 0.075, 0.07, '#7a1d1a', { peso: 'bold' }); etiqueta(p, 0.0, -0.1, 'DESLIZAR →', 0.38); } });
  P.tirador('captura', { lado: 1, z: 1.0, largo: 0.42 });
  P.gesto('captura', { modo: 'tirar', titulo: 'La captura', foco: [1.2, 0.3, 0.5], es: 'Octubre de mil setecientos sesenta y seis. Lo detienen en Torre Pacheco, con parte de los suyos. Su criado. Su hermano. Un *primo*.' });
  P.sobresalto('reja', { w: 1.5, alto: 1.5, arte: (p) => { p.lamina('espectro', 0, 0.01, 1.42); reja(p, -0.7, 0.02, 1.4, 1.44, 6, '#15161b'); }, texto: 'Algo se ha movido detrás de la reja.' });
  P.gesto('huida', { modo: 'deslizar', titulo: 'Los que escaparon', foco: [-1.2, 0, 0.35], es: 'Los demás consiguen huir. Se dijo que a *Portugal*.' });
  P.gesto('celda', { modo: 'abrir', susto: 'cruje', titulo: 'La celda', foco: [-0.6, 0.4, 0], es: 'Pasa más de cuatro años encerrado. *Esperando*.' });
  P.es = 'Lo buscan por siete muertes. Y un día de octubre, lo *encuentran*.';
  P.titulo = 'La espera'; return P;
}

export function jaula() {
  const P = Pliego('jaula');
  P.pag.izq = (p) => { hoja(p); suelo(p, -2.02, 0, '#7d6a50'); impreso(p, -2.12, 'El escarmiento', 'Marzo de 1771', 'Lo ahorcan en Cartagena. Pero la sentencia no termina ahí.', 1.4); };
  P.pag.der = (p) => { hoja(p); suelo(p, 0, 1.98, '#8a7656'); p.letra('Algezares', 0.24, -0.92, 0.12, '#4a1f1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('cielo', -0.86, { ancho: 1.9, alto: 1.84, arte: (p) => { for (const [x, y] of [[-0.4, 1.6], [1.3, 1.56]]) p.raya([[x, y], [x, 0.6]], '#6d2f28', 0.028); nube(p, -0.4, 1.6, 1.3, '#6d2f28'); nube(p, 1.3, 1.55, 1.2, '#5a2a24'); cerro(p, [[-1.9, 0.7], [-0.9, 0.86], [0.1, 0.78], [0.9, 1.1], [1.9, 0.92]], '#3a2826'); p.lamina('horca', -1.26, 0.5, 1.3, { sombra: 0.45 }); iglesia(p, 1.2, 0.94, '#8a7462', '#4a2a22'); casita(p, 0.42, 0.8, 0.66, '#7a6656', 1); casita(p, 1.56, 1.88, 0.6, '#6d5a4c'); p.lamina('gentio18', -1.0, 0, 0.62, { corta: [0, 0.62, 0, 1], ancho: 1.76, tinta: 0.7 }); p.aguada('#1a0808', 14, 0.34); } });
  P.capa('valla', -0.3, { ancho: 1.0, alto: 0.62, desde: 0, arte: (p) => { p.lamina('gentio18', 0, 0, 0.6, { ancho: 1.96, corta: [0.1, 1, 0, 1], tinta: 0.85 }); } });
  P.embiste('hierro', 'valla', { x: 0.62, w: 0.96, alto: 1.5, de: -0.05, a: 0.5, desde: 0.3, gesto: 'jaula', sube: 0.3, arte: (p) => { p.disco(0.53, 0.68, 0.2, 0.36, '#120e10', 0); p.lamina('jaula', 0.62, 0.004, 1.46, { tinta: 0.85 }); p.caja(0.3, 0.05, 0.64, 0.25, '#b99a68', 0.012); p.letra('PENA DE LA VIDA', 0.62, 0.195, 0.066, '#2a1510', { peso: 'bold', ancho: 0.58 }); p.letra('A QUIEN LA QUITE', 0.62, 0.09, 0.066, '#2a1510', { peso: 'bold', ancho: 0.58 }); } });
  P.levanta('latigo', { x: -1.62, z: 0.52, w: 0.6, alto: 0.6, gesto: 'azotes', arte: (p) => { p.caja(-0.28, 0, 0.56, 0.58, '#d9c9a4', 0.004); p.lamina('latigo', 0, 0.03, 0.44, { s: 0.01 }); p.letra('200', 0, 0.49, 0.085, ROJO, { peso: 'bold' }); } });
  P.informe('mano', 1, 1.36, { sello: 'SENTENCIA', arte: (p, w, h) => { p.caja(0.02, 0.02, w - 0.04, h - 0.04, '#efe6cf', 0.004); const m = '#4d0508'; p.en(w * 0.5, 0.13, 0.3, (q) => { q.rec([['M', -0.24, 0], ['L', 0.24, 0], ['Q', 0.32, 0.3, 0.28, 0.52], ['L', -0.26, 0.52], ['Q', -0.3, 0.3, -0.24, 0], ['Z']], m, 0, { borde: false }); for (const [x, y, l, a] of [[-0.2, 0.5, 0.36, 0.12], [-0.07, 0.52, 0.45, 0.03], [0.07, 0.52, 0.42, -0.05], [0.21, 0.48, 0.32, -0.16], [-0.26, 0.2, 0.36, 0.75]]) q.gira(x, y, a, (g) => { g.disco(0, l * 0.5, 0.058, l * 0.52, m, 0, { borde: false }); }); }); p.raya([[0.08, 0.115], [w - 0.08, 0.115]], '#2a1510', 0.006); for (let i = 0; i < 9; i++) p.raya([[0.09 + i * 0.042, 0.1], [0.1 + i * 0.042, 0.13]], '#2a1510', 0.004); p.letra('la diestra', w / 2, 0.045, 0.055, '#2a1510', { peso: 'italic' }); } });
  P.plana('camino', { x: -0.86, z: 0.4, w: 0.72, d: 0.28, alza: 0.02, gesto: 'camino', corre: (v) => [0.42 * v, 0], arte: (p) => { p.caja(-0.36, -0.14, 0.72, 0.28, '#cdb88a', 0); p.raya([[-0.34, -0.09], [0, -0.03], [0.34, -0.08]], '#9a8250', 0.05); for (const [x, y] of [[-0.24, 0.05], [-0.2, 0.065], [-0.17, 0.045], [-0.22, 0.09]]) { p.disco(x, y, 0.03, 0.024, '#b98a35', 0.005); p.disco(x, y, 0.018, 0.013, '#e0b85a', 0); } p.raya([[0.2, -0.06], [0.2, 0.1]], MAD, 0.014); p.caja(0.08, 0.05, 0.25, 0.06, '#8b6238', 0.005); p.letra('LOS LAGES', 0.205, 0.066, 0.034, '#f0e2c0', { peso: 'bold' }); etiqueta(p, 0, -0.1, 'DESLIZAR →', 0.38); } });
  P.tirador('azotes', { lado: -1, z: 0.655, mete: 0.06 }); P.tirador('jaula', { lado: 1, z: 0.5, largo: 0.42 });
  P.gesto('azotes', { modo: 'tirar', titulo: 'Doscientos', foco: [-1.3, 0.4, 0.2], es: 'Marzo de mil setecientos setenta y uno. Cartagena. Primero, doscientos *azotes*. Después, la horca.' });
  P.gesto('mano', { modo: 'abrir', titulo: 'La mano derecha', foco: [1.6, 0, 0.95], es: 'Ya muerto, le cortan la mano *derecha*. La mandan al lugar de su último crimen.' });
  P.gesto('jaula', { modo: 'tirar', susto: 'golpe', titulo: 'La jaula', foco: [0.5, 0.7, 0.1], es: 'Y la cabeza vuelve a su pueblo. A la plaza, en una *jaula* de hierro. Con soldados de guardia, y un letrero: pena de la vida a quien la quite.' });
  P.gesto('camino', { modo: 'deslizar', titulo: 'Cuarenta días', foco: [-0.8, 0, 0.4], es: 'Cuarenta días. Los vecinos ruegan, y *pagan*, para que se la lleven de allí. Acaba junto a un camino. Al menos tres años más.' });
  P.es = 'La sentencia no se conforma con matarlo. Tiene que servir de *escarmiento*.';
  P.titulo = 'El escarmiento'; return P;
}
export const caso = {
  id: 'romero', titulo: 'La cabeza de Francisco Romero', fecha: '1771', sello: 'Pena de la vida', lema: 'Una jaula de hierro en la plaza', pliegos: [cuadrilla, presa, jaula],
  ficha: {
    documentado: ['Francisco Romero, natural de Algezares y jefe de una cuadrilla, fue detenido en octubre de 1766 en Torre Pacheco con parte de sus hombres y estuvo preso hasta marzo de 1771.', 'Se le atribuían siete muertes. La última, la del escribano real José Claudio Navarro.', 'Recibió doscientos azotes y lo ahorcaron en Cartagena. Los demás detenidos fueron azotados y deportados, unos a Orán y otros a Granada.', 'La mano derecha se envió al lugar del último crimen. La cabeza se expuso cuarenta días en la plaza de Algezares, en una jaula de hierro, con soldados y un letrero: «pena de la vida a quien la quite». Los vecinos rogaron y pagaron para que la trasladaran.'],
    dudoso: ['Dónde fue el último crimen: García Abellán lo sitúa en la Marina de San Javier; Región de Murcia Digital, en el campo de Orihuela.', 'El cargo de visitador del Tabaco solo aparece en el estudio de García Abellán.', 'El camino donde acabó la cabeza: el de Beniaján o el de Los Lages, según la fuente.', 'El año de la orden de búsqueda es aproximado.'],
    imaginado: ['Los sustos, las sombras y las figuras que saltan: son de adorno y no representan a nadie. Las ilustraciones se generaron con Gemini a partir de descripciones, sin usar retratos.', 'La venta, la cárcel, las casas y la iglesia. No hemos encontrado en qué lugar de Cartagena estaba la horca, y por eso no se dibuja ninguna plaza reconocible.', 'Las marcas de la pared de la celda y la huella de la mano.', 'La cabeza no se dibuja: la jaula está vacía.'],
    fuentes: [['Bandolerismo y juicios en Algezares, 1749-1782. Región de Murcia Digital', 'https://www.regmurcia.com/servlet/s.Sl?sit=c%2C373%2Cm%2C1096&r=ReP-16055-DETALLE_REPORTAJES'], ['Juan García Abellán, La otra Murcia del siglo XVIII. Murgetana 42', 'https://www.regmurcia.com/docs/murgetana/N042/N042_001.pdf'], ['Ruta de los bandoleros murcianos. Anthercas', 'https://anthercas.blogspot.com/2024/07/ruta-de-los-bandoleros-murcianos.html']],
  },
};
