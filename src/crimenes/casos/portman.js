// La bahía de Portmán, 1957-1990: el crimen fue contra el mar. Una empresa minera la enterró con permiso. Ni empresa ni personas se nombran en la narración.
import { Pliego, impreso, letrero, etiqueta } from '../pliego.js';
import { hoja } from '../papel.js';
import { grupo } from '../figuras.js';
import { cerro, vecina, suelo, castillete, fondo } from '../decorado.js';
const LODO = '#5d5a55', LODO2 = '#77736c', MAR = '#3f6f86';
const mar = (p, x0, x1, c = MAR) => { p.caja(x0, -0.62, x1 - x0, 1.24, c, 0.004); for (let i = 0; i < 34; i++) { const x = x0 + 0.05 + p.az() * (x1 - x0 - 0.35), y = -0.56 + p.az() * 1.12; p.rec([['M', x, y], ['Q', x + 0.07, y + 0.035, x + 0.13, y], ['Q', x + 0.19, y + 0.035, x + 0.25, y], ['Q', x + 0.19, y + 0.018, x + 0.13, y - 0.01], ['Q', x + 0.07, y + 0.018, x, y], ['Z']], p.az() < 0.5 ? '#9fc3cc' : '#2a5268', 0); } };
const lodazal = (p, x0, x1) => { suelo(p, x0, x1, LODO2); for (let i = 0; i < 9; i++) p.raya([[x0 + 0.05, -0.55 + i * 0.14], [(x0 + x1) / 2, -0.51 + i * 0.14], [x1 - 0.05, -0.56 + i * 0.14]], 'rgba(35,34,32,.3)', 0.012); };
const tubo = (p, x0, x1, y, r) => { p.caja(x0, y - r, x1 - x0, r * 2, '#6a3f2c', 0.012, { mat: 'cal', ancho: 0.6 }); p.caja(x0, y + r * 0.35, x1 - x0, r * 0.35, 'rgba(230,190,150,.35)', 0); p.caja(x0, y - r, x1 - x0, r * 0.5, 'rgba(15,6,4,.4)', 0); for (let x = x0 + 0.12; x < x1 - 0.05; x += 0.42) { p.caja(x, y - r * 1.16, 0.06, r * 2.32, '#4a2c20', 0.008); for (const k of [-0.8, 0, 0.8]) p.disco(x + 0.03, y + r * k, 0.012, 0.012, '#8a6a52', 0.002); } };

export function bahia() {
  const P = Pliego('bahia');
  P.pag.izq = (p) => { hoja(p, '#ddd6c2'); mar(p, -2.02, 0); impreso(p, -2.12, 'El puerto grande', 'Portmán, antes de 1957', 'Una bahía honda y redonda al pie de la sierra minera, con un pueblo de pescadores en la orilla.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#ddd6c2'); mar(p, 0, 1.98);
    p.caja(0.24, -1.18, 0.84, 0.5, '#e9e0c9', 0.005); for (const [t, y, c] of [['NO', -0.8, '#7a1d1a'], ['NO', -0.94, '#7a1d1a'], ['CONCEDIDO', -1.1, '#24563a']]) p.letra(t, 0.66, y, 0.12, c, { peso: 'bold' });
    p.caja(1.3, -1.18, 0.7, 0.5, '#e9e0c9', 0.005); p.letra('Condiciones', 1.65, -0.78, 0.07, '#2a2119', { peso: 'bold' }); for (let i = 0; i < 4; i++) { p.raya([[1.4, -0.87 - i * 0.075], [1.9, -0.87 - i * 0.075]], '#6a5a44', 0.008); p.raya([[1.37, -0.89 - i * 0.075], [1.93, -0.85 - i * 0.075]], '#8a1a1c', 0.014); } };
  P.capa('puerto', -0.86, { ancho: 1.9, alto: 1.86, arte: (p) => { fondo(p, 'bahia-azul'); } });
  P.capa('muelle', -0.3, { ancho: 1.18, alto: 0.98, arte: (p) => { p.caja(-1.16, 0, 2.32, 0.24, '#a3937a', 0.012, { mat: 'sillar', ancho: 0.62 }); p.caja(-1.17, 0.22, 2.34, 0.04, '#c0b090', 0.01); p.lamina('noray', -0.3, 0.24, 0.3, { s: 0.01 }); p.lamina('noray', 0.98, 0.24, 0.3, { s: 0.01, espejo: true }); p.lamina('redes', -0.82, 0.24, 0.6, { s: 0.012 }); p.lamina('aldeana', 0.36, 0.24, 0.7, { s: 0.012 }); } });
  letrero(P, 'EL CRIMEN DE LA', 'BAHÍA DE PORTMÁN', '1957-1990', 0.6);
  P.levanta('barca', { x: -1.38, z: 0.6, w: 1.2, alto: 0.98, gesto: 'barcos', arte: (p) => p.lamina('velero', 0, 0.004, 0.95, { ancho: 1.2, s: 0.012 }) });
  P.tirador('barcos', { lado: -1, z: 0.655, mete: 0.06 });
  for (const [n, a, b, g, t] of [['permiso', 0.24, 1.08, 'permiso', 'PERMISO'], ['orden', 1.3, 2.0, 'limites', 'ÓRDENES']]) P.solapa(n, 'pagD', [a, b, -1.18, -0.68], 'abajo', g, { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, b - a, 0.5, '#a98a5c', 0); p.caja(0.03, 0.03, b - a - 0.06, 0.44, '#b5976a', 0.004); p.letra(t, (b - a) / 2, 0.31, 0.11, '#3a2a1c', { peso: 'bold' }); etiqueta(p, (b - a) / 2, 0.1); } });
  P.gesto('barcos', { modo: 'tirar', titulo: 'El refugio', foco: [-1.1, 0.5, 0.4], es: 'Hasta catorce metros de fondo. Los barcos entraban a *resguardarse* del temporal.' });
  P.gesto('permiso', { modo: 'abrir', titulo: 'El permiso', foco: [0.66, 0, 0.9], es: 'Una empresa minera pide permiso para echar sus residuos al mar. Se lo niegan. *Dos* veces. Después, se lo conceden.' });
  P.gesto('limites', { modo: 'abrir', titulo: 'Los límites', foco: [1.6, 0, 0.9], es: 'Se lo dieron con condiciones. En los años sesenta, una orden tras otra, las fueron *quitando*.' });
  P.es = 'Portmán, en La Unión. Los romanos lo llamaban Portus Magnus. El puerto *grande*.';
  P.titulo = 'El puerto grande'; return P;
}

export function tuberia() {
  const P = Pliego('tubo');
  P.pag.izq = (p) => { hoja(p, '#cfcac0'); mar(p, -2.02, 0, '#4a6a74'); impreso(p, -2.12, 'La tubería', '1957-1990', 'La sierra se muele, el metal se aparta y lo que sobra baja por un tubo hasta la bahía. Un año tras otro.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#cfcac0'); mar(p, 0, 1.98, '#4a6a74'); // un corte del fondo: lodo encima, la pradera debajo
    p.caja(0.9, -1.18, 1.1, 0.5, '#8fb0b4', 0.005); p.caja(0.9, -1.08, 1.1, 0.24, LODO, 0.004); for (let i = 0; i < 30; i++) p.disco(0.94 + p.az() * 1.02, -1.05 + p.az() * 0.18, 0.008 + p.az() * 0.014, 0.006 + p.az() * 0.008, LODO2, 0); p.caja(0.9, -1.18, 1.1, 0.1, '#3a4a30', 0.003); for (let i = 0; i < 34; i++) { const x = 0.93 + i * 0.031; p.raya([[x, -1.17], [x + 0.012, -1.12], [x - 0.004, -1.08 + p.az() * 0.02]], '#7a9a4a', 0.009); } p.letra('posidonia', 1.45, -0.77, 0.075, '#22362a', { peso: 'italic bold' }); p.raya([[1.45, -0.79], [1.45, -1.06]], '#e9e0c9', 0.006); };
  P.capa('puerto', -0.86, { ancho: 1.9, alto: 1.86, arte: (p) => { fondo(p, 'bahia-gris'); p.aguada('#22201c', 10, 0.2); } });
  P.capa('obra', -0.34, { ancho: 1.22, alto: 1.26, arte: (p) => { castillete(p, -0.86, 0.36, 0.88, '#2a2624'); p.rec([['M', -1.2, 0], ['L', -1.2, 0.42], ['Q', -0.6, 0.5, 0.0, 0.3], ['L', 1.2, 0.18], ['L', 1.2, 0], ['Z']], '#6a5a4c', 0.012, { mat: 'sillar', ancho: 1.1 }); p.lamina('bidon', 0.98, 0.14, 0.34, { s: 0.01 }); tubo(p, -1.2, 0.46, 0.52, 0.12); p.lamina('minero60', -0.36, 0.004, 0.7, { s: 0.012 }); } });
  P.embiste('chorro', 'obra', { x: 0.62, w: 1.06, alto: 1.42, de: -0.05, a: 0.46, desde: 0.3, gesto: 'chorro', sube: 0.5, arte: (p) => p.lamina('tuberia', 0.62, 0.004, 1.4, { ancho: 1.04 }) });
  P.tirador('chorro', { lado: 1, z: 0.52 });
  // la orilla avanza: una lengua de lodo que sale de debajo del muelle y tapa el agua
  P.plana('lengua', { x: -1.0, z: -0.02, w: 1.84, d: 0.5, alza: 0.014, gesto: 'orilla', corre: (v) => [0, -0.36 * v], arte: (p) => { p.rec([['M', -0.92, 0.25], ['L', -0.92, -0.14], ['Q', -0.6, -0.26, -0.3, -0.16], ['Q', 0, -0.26, 0.34, -0.15], ['Q', 0.66, -0.26, 0.92, -0.12], ['L', 0.92, 0.25], ['Z']], LODO2, 0, { mat: 'cal', ancho: 0.8 }); for (let i = 0; i < 26; i++) p.disco(-0.86 + p.az() * 1.7, -0.1 + p.az() * 0.32, 0.01 + p.az() * 0.02, 0.006 + p.az() * 0.01, LODO, 0); } });
  P.tirador('orilla', { lado: -1, z: 0.655, mete: 0.06 });
  P.solapa('fondo', 'pagD', [0.9, 2.0, -1.18, -0.68], 'abajo', 'fondo', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 1.1, 0.5, '#3f6f86', 0); for (let i = 0; i < 5; i++) p.raya([[0.08, 0.42 - i * 0.03], [0.55, 0.44 - i * 0.03], [1.02, 0.42 - i * 0.03]], '#7fa8b4', 0.006); p.letra('EL FONDO', 0.55, 0.19, 0.12, '#e9f0ec', { peso: 'bold' }); etiqueta(p, 0.55, 0.04); } });
  P.gesto('chorro', { modo: 'tirar', susto: 'chorro', antes: 'cruje', titulo: 'Lo que salía', foco: [0.6, 0.7, 0.2], es: 'Barro. Con cadmio, plomo, zinc y *cianuro*.' });
  P.gesto('orilla', { modo: 'tirar', titulo: 'La orilla', foco: [-1.0, 0.1, 0.3], es: 'La orilla avanza. El mar se *aleja*. Y los amarres del puerto acaban mirando a tierra.' });
  P.gesto('fondo', { modo: 'abrir', titulo: 'El fondo', foco: [1.45, 0, 0.9], es: 'Treinta y cinco *millones* de metros cúbicos. Y debajo, enterrada, una pradera de posidonia.' });
  P.es = 'Una tubería, directa al mar. *Treinta y tres* años.';
  P.titulo = 'La tubería'; return P;
}

export function protesta() {
  const P = Pliego('protesta');
  P.pag.izq = (p) => { hoja(p, '#d6d1c4'); mar(p, -2.02, 0, '#5a7680'); impreso(p, -2.12, 'Taparla', 'Julio de 1986', 'Seis voluntarios y unas cadenas. Quieren cerrar la tubería con sus propias manos.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#d6d1c4'); lodazal(p, 0, 1.98); p.caja(0.9, -1.18, 1.1, 0.5, '#e9e0c9', 0.005); for (let i = 0; i < 4; i++) p.caja(0.98 + i * 0.05, -1.14 + i * 0.07, 0.94 - i * 0.1, 0.07, i % 2 ? '#b8b0a0' : '#a8a090', 0.005); for (const x of [1.16, 1.32, 1.58, 1.74]) p.caja(x - 0.03, -0.86, 0.06, 0.15, '#c9c2b0', 0.004); p.lamina('lodo', 1.45, -1.12, 0.3, { ancho: 0.62, s: 0.006 }); };
  P.capa('puerto', -0.86, { ancho: 1.9, alto: 1.86, arte: (p) => { fondo(p, 'bahia-gris', { espejo: true, tono: '#e8c9a0' }); } });
  P.capa('tubo', -0.34, { ancho: 1.24, alto: 1.18, arte: (p) => { p.rec([['M', -1.22, 0], ['L', -1.22, 0.24], ['Q', -0.5, 0.36, 0.1, 0.24], ['Q', 0.7, 0.36, 1.22, 0.3], ['L', 1.22, 0], ['Z']], LODO, 0.012, { mat: 'sillar', ancho: 1.1 }); tubo(p, -0.5, 1.22, 0.58, 0.2); for (const [n, x] of [['voluntaria', 0.0], ['voluntario', 0.46]]) p.lamina(n, x, 0.08, 1.0, { s: 0.014 }); } });
  P.levanta('lancha', { x: -1.2, z: 0.6, w: 1.4, alto: 0.72, gesto: 'seis', arte: (p) => p.lamina('zodiac', 0, 0.004, 0.7, { ancho: 1.36, s: 0.012 }) });
  P.tirador('seis', { lado: -1, z: 0.655, mete: 0.06 });
  P.embiste('surtidor', 'tubo', { x: 0.98, w: 0.72, alto: 1.74, de: -0.05, a: 0.42, desde: 0.3, gesto: 'surtidor', sube: 0.4, arte: (p) => p.lamina('columna', 0.98, 0.004, 1.72, { ancho: 0.72 }) });
  P.tirador('surtidor', { lado: 1, z: 0.42 });
  P.solapa('ministerio', 'pagD', [0.9, 2.0, -1.18, -0.68], 'abajo', 'madrid', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 1.1, 0.5, '#8a93a0', 0); p.caja(0.03, 0.03, 1.04, 0.44, '#9aa3b0', 0.004); p.letra('MADRID, 1987', 0.55, 0.31, 0.11, '#1c2230', { peso: 'bold' }); etiqueta(p, 0.55, 0.1); } });
  P.gesto('seis', { modo: 'tirar', titulo: 'Los seis', foco: [-1.1, 0.4, 0.4], es: 'Son seis voluntarios. Tres se *encadenan* a ella.' });
  P.gesto('surtidor', { modo: 'tirar', susto: 'chorro', antes: 'cruje', titulo: 'El surtidor', foco: [0.8, 0.8, 0.1], es: 'El barro sale disparado hacia arriba. Treinta *metros*.' });
  P.gesto('madrid', { modo: 'abrir', titulo: 'La escalera', foco: [1.45, 0, 0.9], es: 'Un año después, descargan una tonelada de ese barro en la escalera de un *ministerio*. En Madrid.' });
  P.es = 'Verano de mil novecientos ochenta y seis. Unos ecologistas deciden tapar la *tubería*.';
  P.titulo = 'Tapar la tubería'; return P;
}

export function fin() {
  const P = Pliego('fin');
  P.pag.izq = (p) => { hoja(p, '#d2cdc2'); lodazal(p, -2.02, 0); impreso(p, -2.12, 'El puerto enterrado', 'Desde 1990', 'El tubo calla. Donde fondeaban los barcos hay una explanada gris, y el agua queda lejos.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#d2cdc2'); lodazal(p, 0, 1.98);
    p.caja(0.24, -1.18, 0.84, 0.5, '#e9e0c9', 0.005); p.lamina('mazo', 0.66, -0.92, 0.2, { ancho: 0.4, s: 0.006 }); p.letra('Tenía permiso', 0.66, -1.09, 0.1, '#7a1d1a', { peso: 'bold' });
    p.caja(1.3, -1.18, 0.7, 0.5, '#e9e0c9', 0.005); ['1992', '2011', '2016', '2023'].forEach((t, i) => p.letra(t, 1.65, -0.8 - i * 0.11, 0.09, i === 3 ? '#7a1d1a' : '#8a7a62', { peso: 'bold' })); };
  P.capa('puerto', -0.86, { ancho: 1.9, alto: 1.84, arte: (p) => { fondo(p, 'cielo-rojo', { espejo: true }); cerro(p, [[-1.9, 0.9], [-1.0, 1.2], [-0.2, 0.92], [0.7, 1.16], [1.9, 0.86]], '#4a3a36'); castillete(p, -1.3, 1.02, 0.5, '#241c1c'); castillete(p, 1.0, 1.02, 0.46, '#241c1c'); vecina(p, -1.88, -1.3, 0.7, '#8a7f74', 1); vecina(p, 1.3, 1.88, 0.66, '#7a736c', 2); p.aguada('#1a0f10', 12, 0.24); } });
  P.capa('seco', -0.32, { ancho: 1.2, alto: 1.06, arte: (p) => { p.rec([['M', -1.18, 0], ['L', -1.18, 0.2], ['Q', -0.4, 0.3, 0.2, 0.2], ['Q', 0.8, 0.28, 1.18, 0.18], ['L', 1.18, 0], ['Z']], LODO2, 0.012, { mat: 'cal', ancho: 0.9 }); p.lamina('varada', -0.36, 0.1, 0.86, { ancho: 1.44, s: 0.014 }); p.lamina('noray', 0.96, 0.16, 0.34, { s: 0.012 }); } });
  P.levanta('despedidos', { x: -1.28, z: 0.6, w: 1.1, alto: 0.96, gesto: 'mineros', arte: (p) => grupo(p, [['minero60', -0.28, 0.93], ['aldeana', 0.24, 0.88]]) });
  P.tirador('mineros', { lado: -1, z: 0.655, mete: 0.06 });
  P.levanta('maquina', { x: 1.28, z: 0.4, w: 1.1, alto: 0.76, gesto: 'hoy', arte: (p) => p.lamina('excavadora', 0, 0.004, 0.73, { ancho: 1.06, s: 0.012 }) });
  P.tirador('hoy', { lado: 1, z: 0.4 });
  for (const [n, a, b, g, t] of [['juicio', 0.24, 1.08, 'tribunal', 'TRIBUNAL'], ['planes', 1.3, 2.0, 'promesas', 'PLANES']]) P.solapa(n, 'pagD', [a, b, -1.18, -0.68], 'abajo', g, { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, b - a, 0.5, '#a98a5c', 0); p.caja(0.03, 0.03, b - a - 0.06, 0.44, '#b5976a', 0.004); p.letra(t, (b - a) / 2, 0.31, 0.11, '#3a2a1c', { peso: 'bold' }); etiqueta(p, (b - a) / 2, 0.1); } });
  P.gesto('tribunal', { modo: 'abrir', titulo: 'El tribunal', foco: [0.66, 0, 0.9], es: 'Hubo denuncia. Pero la empresa tenía los *permisos*. No hubo condena.' });
  P.gesto('mineros', { modo: 'tirar', titulo: 'Los mineros', foco: [-1.1, 0.5, 0.4], es: 'Al año siguiente, en diciembre, despiden a los mineros. Primero se fue el mar. Después, el *trabajo*.' });
  P.gesto('promesas', { modo: 'abrir', titulo: 'Las promesas', foco: [1.6, 0, 0.9], es: 'Desde entonces han anunciado muchas veces que el mar *volverá*.' });
  P.gesto('hoy', { modo: 'tirar', titulo: 'Hoy', foco: [1.1, 0.4, 0.2], es: 'A finales de dos mil veintiséis, el puerto grande sigue *enterrado*.' });
  P.es = 'Treinta de marzo de mil novecientos noventa. El vertido se *para*.';
  P.titulo = 'El puerto enterrado'; return P;
}
export const caso = {
  id: 'portman', titulo: 'La bahía de Portmán', fecha: '1957-1990', sello: 'Tenían permiso', lema: 'La víctima fue el mar', pliegos: [bahia, tuberia, protesta, fin],
  cierre: { sabe: 'Durante treinta y tres años, una empresa minera vertió sus residuos en la bahía hasta enterrarla. Tenía permiso.', duda: 'Cuándo volverá el mar. A finales de 2026 las obras de recuperación siguen pendientes.' },
  ficha: {
    documentado: ['El vertido de residuos mineros en la bahía de Portmán, en La Unión, desde 1957 hasta 1990, y el volumen: unos 35 millones de metros cúbicos, según el Boletín Oficial del Estado.', 'Los residuos llegan a 150 metros de profundidad, ocupan unos 10 kilómetros cuadrados y enterraron praderas de posidonia.', 'La protesta de Greenpeace a finales de julio de 1986, y la de un año después ante un ministerio, en Madrid.', 'No hubo condena: la empresa, la Sociedad Minero Metalúrgica Peñarroya, tenía autorización.', 'En febrero de 2026 el Ministerio retomó la redacción del proyecto de recuperación.'],
    dudoso: ['La fecha del permiso definitivo: unas fuentes dicen 1958 y otras 1959.', 'Las toneladas vertidas: cada fuente da una cifra distinta. Usamos la del BOE.', 'La altura del surtidor de 1986: unos treinta metros, según lo cuentan quienes escribieron sobre aquel día.', 'Cuándo terminará la recuperación. Se ha anunciado muchas veces desde 1992.'],
    imaginado: ['Llamarlo «crimen» es una forma de contarlo: ningún tribunal lo declaró delito.', 'Los dos sustos: el chorro no saltaba contra nadie que mirara.', 'La forma exacta de la tubería, las lanchas y las casas.', 'El aspecto de todas las personas. Las ilustraciones se generaron con Gemini a partir de descripciones, sin usar retratos.'],
    fuentes: [['Boletín Oficial del Estado, 22 de febrero de 2011', 'https://www.boe.es/boe/dias/2011/02/22/pdfs/BOE-A-2011-3494.pdf'], ['Nota del Ministerio, julio de 2023', 'https://www.miteco.gob.es/content/dam/miteco/images/es/230725_NdP_SEMA_Portman.pdf'], ['Complicidad político-empresarial en Portmán, elDiario.es', 'https://www.eldiario.es/murcia/murcia-y-aparte/complicidad-politicoempresarial-portman-contaminar-gratis_132_4024255.html'], ['Portmán, la bahía más tóxica del Mediterráneo, Murcia Confidencial', 'https://www.murciaconfidencial.es/2010/11/portman-la-bahia-mas-toxica-del.html?m=1'], ['El proyecto de regeneración se reactiva, elDiario.es (2026)', 'https://www.eldiario.es/murcia/medio_ambiente/proyecto-regeneracion-bahia-portman-reactiva-concluir-estudios-tecnicos_1_12980187.html'], ['Portmán, Wikipedia', 'https://es.wikipedia.org/wiki/Portman']],
  },
};
