// La gran intoxicación del pan, noviembre de 1935. Contado con el estudio de Luis Miguel Pérez Adán en Cartagena Histórica. Los acusados no se nombran: no hemos encontrado la sentencia.
import { Pliego, impreso, letrero, etiqueta } from '../pliego.js';
import { hoja } from '../papel.js';
import { NEGRO } from '../horror.js';
import { MAD, cristales, vecina, cerro, adoquin, tablas, portezuela, molino, cal, tejado, suelo, fondo } from '../decorado.js';
const HARINA = '#efe8d8';
const cruz = (p, x, y, k = 1) => { p.raya([[x - 0.03 * k, y - 0.03 * k], [x + 0.03 * k, y + 0.03 * k]], '#8a1a1c', 0.011 * k); p.raya([[x - 0.03 * k, y + 0.03 * k], [x + 0.03 * k, y - 0.03 * k]], '#8a1a1c', 0.011 * k); };

export function dolor() {
  const P = Pliego('dolor');
  P.pag.izq = (p) => { hoja(p, '#ddd3bb'); suelo(p, -2.02, 0, '#9a8058'); impreso(p, -2.12, 'El dolor', 'La Aljorra, 1935', 'Empezó unos quince días antes. Un dolor de vientre que no se quita con nada, casa por casa.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#ddd3bb'); suelo(p, 0, 1.98, '#9a8058'); p.letra('¿Qué hemos comido?', 0.24, -0.94, 0.12, '#7a1d1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('campo', -0.86, { ancho: 1.9, alto: 1.84, arte: (p) => { fondo(p, 'cielo-alba', { espejo: true }); cerro(p, [[-1.9, 0.62], [-0.9, 0.74], [0.3, 0.66], [1.9, 0.78]], '#8a7a55'); molino(p, 1.4, 0.56, 1.1, '#c9b893'); vecina(p, -1.88, -1.22, 0.92, '#a89a84', 1); p.aguada('#3a2a24', 12, 0.26); } });
  P.capa('casa', -0.3, { ancho: 1.16, alto: 1.42, arte: (p) => {
    cal(p, -1.14, 0.06, 1.06, '#c9bda2', '#7a6a52'); tejado(p, -1.14, 0.08, 1.06, 0.13, '#6a3b2e'); cal(p, 0.02, 1.14, 1.24, '#b5a486', '#6d5a44'); tejado(p, 0.02, 1.14, 1.24, 0.15, '#5a3328'); p.aguada('#33241c', 14, 0.26);
    p.caja(-0.98, 0, 0.68, 1.0, '#6d5a44', 0.01); p.caja(-0.93, 0, 0.58, 0.95, '#2a1c16', 0.004); p.lamina('vecina35', -0.64, 0.004, 0.86, { s: 0.014 });
    p.caja(0.2, 0, 0.78, 1.0, '#6d5a44', 0.01); p.caja(0.25, 0, 0.68, 0.95, '#c4702c', 0.004, { luz: 0.8 }); p.arco(0.62, 0.3, 0.3, 0.34, '#3a1a10', 0.01); p.arco(0.66, 0.32, 0.22, 0.27, '#ffb347', 0.004, { luz: 1 }); p.lamina('panadero', 0.48, 0.004, 0.86, { s: 0.014 }); p.caja(0.3, 1.04, 0.56, 0.13, MAD, 0.006); p.letra('PAN', 0.58, 1.068, 0.09, '#e7c069', { peso: 'bold' }); } });
  P.solapa('puerta', 'casaI', [-0.93, -0.35, 0, 0.95], 'izq', 'puerta', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.58, 0.95, '#5f6a5a', '#4a5446')); etiqueta(p, 0.3, 0.5); } });
  P.solapa('horno', 'casaD', [0.25, 0.93, 0, 0.95], 'izq', 'horno', { abre: 1.75, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.68, 0.95)); etiqueta(p, 0.34, 0.5); } });
  letrero(P, 'LA GRAN INTOXICACIÓN DEL', 'PAN ENVENENADO', '1935', 0.6);
  P.levanta('inspector', { x: 1.5, z: 0.72, w: 0.6, alto: 0.94, gesto: 'aviso', arte: (p) => p.lamina('inspector', 0, 0.004, 0.91, { s: 0.012 }) });
  P.tirador('aviso', { lado: 1, z: 1.0 });
  P.gesto('puerta', { modo: 'abrir', titulo: 'El mal del plomo', foco: [-0.64, 0.6, 0], es: 'Un dolor de vientre que no se va. Lo llaman cólico saturnino, y es el mal de los mineros del plomo. Un minero tarda *años* en enfermar así. Aquí han bastado unos meses.' });
  P.gesto('aviso', { modo: 'tirar', titulo: 'La alarma', foco: [1.4, 0.5, 0.5], es: 'Viernes, ocho de noviembre. El inspector municipal, Diego Ballester, da la alarma. Cinco enfermos ya están en el Hospital de *Caridad*.' });
  P.gesto('horno', { modo: 'abrir', titulo: 'La panadería', foco: [0.6, 0.6, 0], es: 'Toma muestras en una panadería. Y encuentra algo extraño. La familia del panadero también está *enferma*.' });
  P.es = 'La Aljorra, noviembre de mil novecientos treinta y cinco. En las casas más pobres, la gente enferma. Y nadie sabe de *qué*.';
  P.titulo = 'El dolor'; return P;
}

export function saco() {
  const P = Pliego('saco');
  P.pag.izq = (p) => { hoja(p, '#d8d0bc'); tablas(p, -2.02, 0, -0.62, 0.62); for (let i = 0; i < 60; i++) p.disco(-1.95 + p.az() * 1.9, -0.55 + p.az() * 1.1, 0.01 + p.az() * 0.03, 0.006 + p.az() * 0.02, 'rgba(240,233,218,.55)', 0); impreso(p, -2.12, 'La harina', 'Ayuntamiento, de noche', 'Las muestras llegan al laboratorio municipal. Hay que saber qué están comiendo los enfermos.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#d8d0bc'); tablas(p, 0, 1.98, -0.62, 0.62); p.caja(1.42, -1.18, 0.58, 0.5, '#e9e0c9', 0.005); p.disco(1.71, -0.9, 0.12, 0.1, '#8a7a5a', 0.004); p.disco(1.71, -0.9, 0.09, 0.075, '#e9e0c9', 0.002); p.letra('SIN', 1.71, -0.905, 0.06, '#7a1d1a', { peso: 'bold' }); p.letra('PRECINTO', 1.71, -1.1, 0.07, '#7a1d1a', { peso: 'bold' }); p.letra('En la harina', 0.24, -0.94, 0.14, '#7a1d1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('noche', -0.86, { ancho: 1.9, alto: 1.78, arte: (p) => { fondo(p, 'cielo-luna', { h: 1.72 }); vecina(p, -1.88, -1.2, 1.08, '#4d4a5a', 1, true); vecina(p, 1.2, 1.88, 1.0, '#454c62', 2); p.aguada('#0c1020', 12, 0.3); } });
  P.capa('sala', -0.34, { ancho: 1.2, alto: 1.5, arte: (p) => {
    p.caja(-1.18, 0, 1.2, 1.46, '#6f7a6c', 0.012, { mat: 'cal', ancho: 0.9 }); p.caja(0.02, 0, 1.16, 1.24, '#6a5138', 0.012, { mat: 'tablones', ancho: 0.62 }); p.aguada('#141008', 14, 0.34);
    p.caja(-1.1, 0.16, 0.98, 1.14, MAD, 0.01); p.caja(-1.05, 0.21, 0.88, 1.04, '#d8a24a', 0.004, { luz: 0.75 }); p.lamina('boticario', -0.78, 0.214, 0.96, { s: 0.012 }); p.lamina('laboratorio', -0.4, 0.214, 0.42, { s: 0.01 });
    p.lamina('saco', 0.9, 0.004, 0.44, { s: 0.012 }); p.lamina('saco', 0.24, 0.004, 0.4, { s: 0.012, espejo: true }); } });
  P.solapa('postigo', 'salaI', [-1.05, -0.17, 0.21, 1.25], 'der', 'boticario', { abre: 1.62, arte: (p) => { p.caja(0, 0, 0.88, 1.04, '#4a3826', 0); cristales(p, 0.05, 0.05, 0.78, 0.94, '#8a6a3a', 3, 4, 0.55); etiqueta(p, 0.44, 0.44); } });
  // el saco grande, delante; de su boca sale una mano blanca de harina
  P.fig('grande', 'sala', { x: 0.6, w: 0.86, alto: 0.94, a: 0.3, sube: 0.3, arte: (p) => p.lamina('saco', 0.6, 0.004, 0.92, { s: 0.014 }) });
  P.embiste('garra', 'sala', { x: 0.6, w: 0.8, alto: 1.56, y: 0, de: 0.05, a: 0.52, desde: 0.3, gesto: 'dentro', sube: 0.5, toca: ['grande', 'grandet'], arte: (p) => p.lamina('mano-saco', 0.6, 0.004, 1.52) });
  P.solapa('etiqueta', 'pagD', [1.42, 2.0, -1.18, -0.68], 'abajo', 'precinto', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 0.58, 0.5, '#b79a68', 0); for (let i = 1; i < 12; i++) p.raya([[i * 0.048, 0], [i * 0.048, 0.5]], 'rgba(60,40,20,.25)', 0.005); p.letra('HARINA', 0.29, 0.34, 0.1, '#3a2a1c', { peso: 'bold' }); etiqueta(p, 0.29, 0.1); } });
  P.levanta('carro', { x: -1.36, z: 0.6, w: 0.98, alto: 0.72, gesto: 'carro', arte: (p) => p.lamina('carro', 0, 0.004, 0.68, { s: 0.012 }) });
  P.tirador('dentro', { lado: 1, z: 0.655 - 0.12, largo: 0.4 }); P.tirador('carro', { lado: -1, z: 0.655, mete: 0.06 });
  P.gesto('boticario', { modo: 'abrir', titulo: 'El farmacéutico', foco: [-0.6, 0.7, 0], es: 'Carlos Reverte, farmacéutico municipal, trabaja toda la noche en el laboratorio del Ayuntamiento. Y lo encuentra. Está en la *harina*.' });
  P.gesto('dentro', { modo: 'tirar', susto: 'golpe', antes: 'cruje', titulo: 'Dentro del saco', foco: [0.6, 0.8, 0.2], es: 'Sílice. Cal. Y una sal de *plomo*.' });
  P.gesto('precinto', { modo: 'abrir', titulo: 'Los precintos', foco: [1.6, 0, 0.9], es: 'Los sacos llegaban sin los *precintos* de siempre. Y todos salían del mismo almacén, en Torre Pacheco.' });
  P.gesto('carro', { modo: 'tirar', titulo: 'Los sacos', foco: [-1.3, 0.4, 0.5], es: 'Un panadero cuenta que alguien del almacén fue a llevarse los sacos. En Dolores de Pacheco, otro se *niega* a devolverlos.' });
  P.es = 'Las víctimas son casi todas muy pobres. Viven de *pan*.';
  P.titulo = 'La harina'; return P;
}

const PUEBLOS = [['La Aljorra', 0.38, 0.44], ['La Palma', 0.62, 0.62], ['Torre Pacheco', 0.6, 0.94], ['San Javier', 1.1, 1.0], ['Los Alcázares', 1.04, 0.76], ['La Unión', 1.06, 0.3], ['San Pedro', 1.2, 1.2]];
export function cinco() {
  const P = Pliego('cinco');
  P.pag.izq = (p) => { hoja(p, '#dcd2bb'); adoquin(p, -2.02, 0, -0.5, 0.62); impreso(p, -2.12, 'Cinco mil', 'Once días', 'El 8 de noviembre eran unos sesenta. El 19 pasaban de cinco mil. Se calcula que afectó a una veintena de pueblos.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#dcd2bb'); adoquin(p, 0, 1.98, -0.5, 0.62); // la receta: cada saco blanco, cien partes; las grises, lo que le echaban
    p.caja(0.24, -1.18, 0.86, 0.5, '#e9e0c9', 0.005); for (let i = 0; i < 105; i++) p.disco(0.29 + (i % 21) * 0.038, -0.76 - Math.floor(i / 21) * 0.05, 0.014, 0.014, i < 100 ? HARINA : '#4a4d55', 0.003); p.letra('5 por cada 100', 0.67, -1.1, 0.075, '#7a1d1a', { peso: 'bold' });
    p.caja(1.34, -1.18, 0.66, 0.5, '#e9e0c9', 0.005); p.letra('SENTENCIA', 1.67, -0.8, 0.07, '#2a2119', { peso: 'bold' }); for (let i = 0; i < 4; i++) p.raya([[1.42, -0.88 - i * 0.055], [1.92, -0.88 - i * 0.055]], '#c9bda2', 0.006); p.letra('?', 1.67, -1.09, 0.24, '#7a1d1a', { peso: 'bold' }); };
  P.capa('cielo', -0.86, { ancho: 1.9, alto: 1.84, arte: (p) => { fondo(p, 'cielo-rojo'); cerro(p, [[-1.9, 0.8], [-0.8, 1.0], [0.4, 0.86], [1.9, 1.02]], '#4d3a34'); vecina(p, -1.88, -1.24, 1.0, '#7a6457', 1); vecina(p, 1.24, 1.88, 0.94, '#6a5f5a', 3); p.aguada('#2a0d0c', 12, 0.28); } });
  P.capa('muro', -0.32, { ancho: 1.2, alto: 1.42, arte: (p) => {
    cal(p, -1.18, 1.18, 1.34, '#a8967a', '#5f5040'); p.caja(-1.2, 1.32, 2.4, 0.08, '#7a6a52', 0.012); p.aguada('#241812', 14, 0.3);
    p.caja(-1.12, 0.12, 1.06, 1.12, '#3a2a1c', 0.012); p.caja(-1.08, 0.16, 0.98, 1.04, '#dccfae', 0.004); p.en(-1.18, 0.12, 0.72, (q) => { q.rec([['M', 1.08, 0.12], ['Q', 1.36, 0.46, 1.22, 0.8], ['Q', 1.44, 0.9, 1.46, 1.42], ['L', 1.5, 1.42], ['L', 1.5, 0.08], ['Z']], '#8fa3a0', 0.004); for (const [n, x, y] of PUEBLOS) { cruz(q, x, y, 1.1); q.letra(n, x, y - 0.12, 0.092, '#3a2a1c', { peso: 'bold' }); } });
    p.caja(0.14, 0, 0.84, 1.1, '#5f5040', 0.01); p.caja(0.19, 0, 0.74, 1.05, NEGRO, 0.004); p.lamina('gorra26', 0.38, 0.004, 0.86, { s: 0.012, tono: '#e6dfd0', fuerza: 0.5 }); p.lamina('mozo1', 0.72, 0.004, 0.86, { s: 0.012, tono: '#e6dfd0', fuerza: 0.5 }); for (let i = 0; i < 40; i++) p.disco(0.22 + p.az() * 0.68, p.az() * 0.98, 0.006 + p.az() * 0.014, 0.006 + p.az() * 0.012, 'rgba(240,233,218,.6)', 0); } });
  P.solapa('mapa', 'muroI', [-1.08, -0.1, 0.16, 1.2], 'izq', 'pueblos', { abre: 1.7, arte: (p) => { p.caja(0, 0, 0.98, 1.04, '#a8784a', 0); p.caja(0.05, 0.05, 0.88, 0.94, '#c49a62', 0.006); p.letra('5.000', 0.49, 0.56, 0.3, '#7a1d1a', { peso: 'bold' }); p.letra('enfermos', 0.49, 0.44, 0.1, '#3a2a1c', { peso: 'italic' }); etiqueta(p, 0.49, 0.2); } });
  P.solapa('almacen', 'muroD', [0.19, 0.93, 0, 1.05], 'der', 'mozos', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.74, 1.05)); etiqueta(p, 0.37, 0.52); } });
  P.solapa('receta', 'pagD', [0.24, 1.1, -1.18, -0.68], 'abajo', 'mezcla', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 0.86, 0.5, '#8a9088', 0); p.caja(0.04, 0.04, 0.78, 0.42, '#9da39a', 0.005); p.letra('LA MEZCLA', 0.43, 0.32, 0.1, '#22262a', { peso: 'bold' }); etiqueta(p, 0.43, 0.1); } });
  P.solapa('fallo', 'pagD', [1.34, 2.0, -1.18, -0.68], 'abajo', 'guerra', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 0.66, 0.5, '#b5976a', 0); p.caja(0.03, 0.03, 0.6, 0.44, '#c2a679', 0.004); p.letra('1936', 0.33, 0.31, 0.14, '#7a1d1a', { peso: 'bold' }); etiqueta(p, 0.33, 0.1); } });
  P.levanta('huye', { x: -1.7, z: 0.54, w: 0.56, alto: 0.94, gesto: 'huida', arte: (p) => p.lamina('se-va', 0, 0.004, 0.91, { s: 0.012 }) });
  P.tirador('huida', { lado: -1, z: 0.655, mete: 0.06 });
  P.gesto('pueblos', { modo: 'abrir', titulo: 'Los pueblos', foco: [-0.6, 0.7, 0], es: 'La Aljorra. La Palma. La Unión. San Javier. San Pedro. Y hasta los soldados del aeródromo de Los *Alcázares*.' });
  P.gesto('mezcla', { modo: 'abrir', titulo: 'La mezcla', foco: [0.7, 0, 0.9], es: 'Cinco kilos de barita por cada cien de harina. Se hacía desde hacía años. Pero la última barita traía una veta de plomo. Y nadie la había *analizado*.' });
  P.gesto('mozos', { modo: 'abrir', titulo: 'Los obreros', foco: [0.56, 0.6, 0], es: 'Los obreros del almacén hacían la mezcla sin saber lo que era. Y también *enfermaron*.' });
  P.gesto('huida', { modo: 'tirar', titulo: 'La huida', foco: [-1.3, 0.5, 0.5], es: 'El almacenista saca su dinero y se esconde en Alicante. Espera un barco para *Orán*. Al final, se entrega.' });
  P.gesto('guerra', { modo: 'abrir', titulo: 'La sentencia', foco: [1.6, 0, 0.9], es: 'De la sentencia no hemos encontrado *nada*. Siete meses después, empezó la guerra.' });
  P.es = 'En once días, los enfermos pasan de unos sesenta a más de *cinco mil*.';
  P.titulo = 'Cinco mil'; return P;
}
export const caso = {
  id: 'pan', titulo: 'El pan envenenado', fecha: '1935', sello: 'Sin sentencia conocida', lema: 'Lo comían todos los días', pliegos: [dolor, saco, cinco],
  cierre: { sabe: 'En noviembre de 1935, una harina mezclada con barita y plomo envenenó a más de cinco mil personas.', duda: 'Cuántas murieron, y qué pasó en los tribunales. No hemos encontrado ni la cifra ni la sentencia.' },
  ficha: {
    documentado: ['La alarma del inspector municipal Diego Ballester el 8 de noviembre de 1935, con enfermos en La Aljorra desde unos quince días antes.', 'Los análisis del farmacéutico municipal Carlos Reverte: sílice, cal y una sal de plomo. La harina salía limpia de origen.', 'La cuenta de enfermos, que pasó de unos sesenta a más de cinco mil en once días, y los pueblos afectados.', 'La mezcla: cinco kilos de barita por cada cien de harina. Se hacía desde hacía años, y las últimas partidas traían plomo.', 'La orden de busca y captura del juez, la detención de un carretero en Cabo de Palos y la huida a Alicante del almacenista, que acabó entregándose.'],
    dudoso: ['Los muertos: las fuentes que hemos leído no dan una cifra.', 'La sentencia. No la hemos encontrado, y por eso aquí no se nombra a ningún acusado.', 'El número de pueblos: se habla de unos veinte, pero no tenemos la lista completa.'],
    imaginado: ['El susto: la mano que sale del saco no representa a nadie. Es el veneno.', 'Las casas, la panadería, el laboratorio y el almacén: no hemos visto fotografías.', 'El plano de los pueblos es orientativo, no está a escala.', 'El aspecto de todas las personas. Las ilustraciones se generaron con Gemini a partir de descripciones, sin usar retratos.'],
    fuentes: [['Luis Miguel Pérez Adán, La gran intoxicación de 1935 en Cartagena. Cartagena Histórica, n.º 33 (2010)', 'https://archivo.cartagena.es/gestion/documentos/19758.pdf'], ['La gran intoxicación del pan, Crónicas Karst', 'https://cronicaskarst.blogspot.com/2017/05/la-gran-intoxicacion-del-pan-cartagena.html']],
  },
};
