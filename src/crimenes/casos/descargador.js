// El Descargador, 7 de marzo de 1916. Tono sobrio: un solo sobresalto, sin figuras al acecho ni lengüetas «No tirar». No se dibujan cuerpos.
import { Pliego, impreso, letrero, etiqueta } from '../pliego.js';
import { hoja } from '../papel.js';
import { grupo } from '../figuras.js';
import { NEGRO, fogonazo } from '../horror.js';
import { N, LUZ, MAD, cristales, tejado, cerro, nube, castillete, portezuela, cal, suelo, tablas, reja, lluvia, hilos, diario } from '../decorado.js';

const chimenea = (p, x, y, h, c) => { p.rec([[x - 0.06, y], [x - 0.038, y + h], [x + 0.038, y + h], [x + 0.06, y]], c, 0.01); p.caja(x - 0.05, y + h - 0.02, 0.1, 0.03, c, 0.006); };
const casitas = (p, x0, x1, h, c, luz) => { p.caja(x0, 0, x1 - x0, h, c, 0.01, { mat: 'cal', ancho: 0.8 }); p.caja(x0 - 0.01, h - 0.01, x1 - x0 + 0.02, 0.03, '#5a5048', 0.006); const n = Math.max(1, Math.round((x1 - x0) / 0.26)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const m = x0 + w * (i + 0.5); i % 2 ? p.arco(m - 0.055, 0, 0.11, h * 0.5, '#2a1d15', 0.005) : p.caja(m - 0.05, h * 0.42, 0.1, 0.15, luz ? LUZ : N[0], 0.005, luz ? { luz: 0.7 } : {}); } };

export function asamblea() {
  const P = Pliego('asamblea');
  P.pag.izq = (p) => { hoja(p); suelo(p, -2.02, 0, '#8a5f48'); impreso(p, -2.12, 'La huelga', 'Llano del Beal, 7 de marzo de 1916', 'Los mineros se reúnen por la mañana. Hay que decidir si se vuelve al trabajo.', 1.44); };
  P.pag.der = (p) => { hoja(p); suelo(p, 0, 1.98, '#8a5f48'); p.letra('¿Seguimos?', 0.24, -0.94, 0.14, '#4a1f1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('sierra', -0.86, { ancho: 1.9, alto: 1.82, arte: (p) => { for (const [x, y] of [[-1.2, 1.62], [0.3, 1.7], [1.4, 1.6]]) p.raya([[x, y], [x, 1.0]], '#6d7480', 0.028); nube(p, -1.2, 1.6, 1.4, '#7d8490'); nube(p, 0.3, 1.68, 1.3, '#8a919c'); nube(p, 1.4, 1.58, 1.3, '#6d7480'); cerro(p, [[-1.9, 0.86], [-1.2, 1.14], [-0.3, 0.94], [0.7, 1.22], [1.9, 0.9]], '#5f4a46'); cerro(p, [[-1.9, 0.62], [-0.6, 0.84], [0.5, 0.7], [1.3, 0.86], [1.9, 0.66]], '#a0684a'); castillete(p, -1.42, 0.68, 0.9); castillete(p, 1.4, 0.74, 0.84); chimenea(p, -0.96, 0.7, 0.4, '#6d4a3a'); p.aguada('#2a2428', 12, 0.3); } });
  letrero(P, 'LOS TIROS DE', 'EL DESCARGADOR', '1916', 0.6);
  P.capa('casa', -0.34, { ancho: 1.1, alto: 1.3, arte: (p) => {
    cal(p, -1.08, 1.08, 1.12, '#c2b093', '#7d6a56'); p.rec([[-0.5, 1.11], [0, 1.28], [0.5, 1.11]], '#c2b093', 0.01); p.caja(-1.1, 1.09, 2.2, 0.045, '#8a7862', 0.01); p.aguada('#5a4638', 12, 0.26); p.caja(-0.62, 0.88, 1.24, 0.14, '#7a1f1c', 0.008); p.letra('CASA DEL PUEBLO', 0, 0.915, 0.085, '#f0e2c0', { peso: 'bold', ancho: 1.12 });
    for (const x of [0.2, 0.62]) { p.caja(x - 0.02, 0.36, 0.3, 0.4, '#8a7862', 0.008); cristales(p, x, 0.38, 0.26, 0.36, '#8d99a8', 2, 3); }
    p.caja(-0.88, 0, 0.62, 0.76, '#8a7862', 0.008); p.caja(-0.84, 0, 0.54, 0.72, '#3a2a20', 0.004); p.caja(-0.81, 0.06, 0.48, 0.62, '#efe6cf', 0.006); p.letra('PEDIMOS', -0.57, 0.6, 0.06, '#7a1d1a', { peso: 'bold' }); [['5 reales más', 0.49], ['cobrar cada', 0.38], ['semana', 0.32], ['la luz de', 0.21], ['la mina', 0.15]].forEach(([t, y]) => p.letra(t, -0.57, y, 0.055, '#2a2119', { peso: 'bold', ancho: 0.44 })); } });
  P.solapa('puerta', 'casaI', [-0.84, -0.3, 0, 0.72], 'izq', 'piden', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.54, 0.72, '#5f6d5c', '#4a5848')); etiqueta(p, 0.28, 0.36); } });
  P.embiste('manos', 'casa', { x: 1.0, w: 1.84, alto: 1.04, de: 0.06, a: 0.5, desde: 0.04, gesto: 'voto', sube: 0.3, arte: (p) => p.lamina('mineros', 1.0, 0, 1.02, { ancho: 1.8, corta: [0.05, 0.95, 0, 1], tinta: 0.92 }) });
  P.levanta('compania', { x: -1.53, z: 0.52, w: 0.86, alto: 0.54, gesto: 'tropa', arte: (p) => grupo(p, [['soldado16', -0.27, 0.5], ['soldado16', 0, 0.51], ['soldado16', 0.27, 0.5]]) });
  P.tirador('voto', { lado: 1, z: 1.0, largo: 0.42 }); P.tirador('tropa', { lado: -1, z: 0.655, mete: 0.06 });
  P.gesto('piden', { modo: 'abrir', titulo: 'Qué piden', foco: [-0.6, 0.4, 0], es: 'Cinco reales más al día. Cobrar cada semana. Y que el patrono pague la *luz* con la que bajan a la mina.' });
  P.gesto('tropa', { modo: 'tirar', titulo: 'La tropa', foco: [-1.2, 0.3, 0.3], es: 'La respuesta fue no. Y el día antes, las autoridades han mandado *soldados*.' });
  P.gesto('voto', { modo: 'tirar', titulo: 'La votación', foco: [0.8, 0.6, 0], es: '¿Siguen con la huelga? Dicen que sí. *Todos*.' });
  P.es = 'Marzo de mil novecientos dieciséis. La sierra minera está en *huelga*. El día siete, los mineros se reúnen en el Llano del Beal.';
  P.titulo = 'La huelga'; return P;
}

export function humo() {
  const P = Pliego('humo');
  const via = (p, a, b) => { for (let x = a + 0.04; x < b - 0.04; x += 0.13) p.caja(x, -0.52, 0.05, 0.3, '#4a3524', 0.004); for (const y of [-0.46, -0.3]) { p.raya([[a, y], [b, y]], '#8d949c', 0.016); p.raya([[a, y + 0.006], [b, y + 0.006]], '#c9d0d6', 0.004); } };
  P.pag.izq = (p) => { hoja(p); suelo(p, -2.02, 0, '#7d5a48'); via(p, -2.02, 0); impreso(p, -2.12, 'El humo', 'Paraje de El Descargador', 'Hace mal día: viento y lluvia. Los de Alumbres y La Unión vuelven juntos.', 1.44); };
  P.pag.der = (p) => { hoja(p); suelo(p, 0, 1.98, '#7d5a48'); via(p, 0, 0.9); p.letra('La una de la tarde', 0.24, -0.93, 0.074, '#4a1f1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('monte', -0.86, { ancho: 1.9, alto: 1.84, arte: (p) => { for (const [x, y] of [[-1.3, 1.66], [0.1, 1.72], [1.4, 1.62]]) p.raya([[x, y], [x, 1.0]], '#4d5462', 0.028); nube(p, -1.3, 1.64, 1.5, '#565d6b'); nube(p, 0.1, 1.7, 1.4, '#4d5462'); nube(p, 1.4, 1.6, 1.5, '#5e6573'); cerro(p, [[-1.9, 0.9], [-1.0, 1.16], [0.2, 0.96], [1.2, 1.2], [1.9, 0.94]], '#5a4640'); castillete(p, -1.5, 0.84, 0.8); casitas(p, -1.86, -1.2, 0.5, '#8a7a68'); casitas(p, 1.3, 1.86, 0.52, '#7d6e5e'); for (const x of [-1.3, 0.1, 1.4]) hilos(p, x, 1.52, 0.9); lluvia(p, -1.8, 1.8, 0.3, 0.9, 60); p.aguada('#14161e', 14, 0.34); } });
  P.capa('fabrica', -0.36, { ancho: 1.14, alto: 1.3, arte: (p) => {
    chimenea(p, -0.7, 0.7, 0.58, '#7a4a38'); p.caja(-1.1, 0, 2.2, 0.86, '#94705a', 0.014, { mat: 'sillar', ancho: 0.4 }); for (let i = 0; i < 4; i++) p.rec([[-1.1 + i * 0.55, 0.85], [-1.1 + i * 0.55, 1.06], [-0.55 + i * 0.55, 0.85]], '#7a5a48', 0.01); p.aguada('#241a1c', 12, 0.3);
    for (const x of [-0.98, -0.6, -0.22]) { p.arco(x, 0.32, 0.24, 0.36, '#5f4a40', 0.008); p.arco(x + 0.02, 0.34, 0.2, 0.32, '#e07a2c', 0.004, { luz: 0.75 }); for (let i = 1; i < 3; i++) p.raya([[x + 0.02 + i * 0.066, 0.34], [x + 0.02 + i * 0.066, 0.64]], '#2a1c18', 0.01); }
    p.caja(0.2, 0, 0.78, 0.8, '#5f4a40', 0.01); p.caja(0.25, 0, 0.68, 0.72, NEGRO, 0.004); for (const x of [0.42, 0.6, 0.78]) p.lamina('soldado16', x, 0.004, 0.58, { s: 0.006, tinta: 0.8 }); p.caja(0.16, 0.76, 0.86, 0.13, '#2a2119', 0.008); p.letra('FUNDICIÓN', 0.59, 0.79, 0.08, '#e6dcc8', { peso: 'bold' }); } });
  P.corre('penacho', 'fabricaI', [-1.02, -0.38, 0.06, 0.8], 'humo', (v) => [0, 1.12 * v], { alza: -0.05, arte: (p) => p.lamina('humo', -0.7, 0.07, 0.7, { ancho: 0.58, s: 0, tinta: 0.75 }) });
  P.solapa('verja', 'fabricaD', [0.25, 0.93, 0, 0.72], 'der', 'puerta', { abre: 1.95, arte: (p) => { p.caja(0, 0, 0.68, 0.72, '#3a3f46', 0); for (let i = 1; i < 6; i++) p.raya([[i * 0.113, 0.02], [i * 0.113, 0.7]], '#23262c', 0.012); p.raya([[0.02, 0.36], [0.66, 0.36]], '#5a616b', 0.022); etiqueta(p, 0.34, 0.4); } });
  P.fig('huelguistas', 'fabrica', { x: -0.62, w: 1.02, alto: 0.6, a: 0.44, sube: 0.24, arte: (p) => grupo(p, [['minero', -0.96, 0.56], ['minera', -0.68, 0.53], ['zagal', -0.45, 0.45], ['minero', -0.24, 0.55, { espejo: true }]]) });
  P.levanta('fila', { x: 1.5, z: 1.0, w: 1.14, alto: 0.72, gesto: 'fuego', arte: (p) => { p.lamina('tiradores', 0.03, 0.004, 0.68, { s: 0.01, ancho: 1.06, tinta: 0.92 }); } });
  P.tirador('humo', { lado: -1, z: 0.655, mete: 0.06 }); P.tirador('fuego', { lado: 1, z: 1.13, largo: 0.42 });
  P.gesto('humo', { modo: 'tirar', titulo: 'El humo', foco: [-0.7, 1.1, -0.3], es: 'Y ven *humo*. La fundición de Pío Wandosell está trabajando. En plena huelga.' });
  P.gesto('puerta', { modo: 'abrir', titulo: 'Delante de la puerta', foco: [0.6, 0.4, 0], es: 'Se paran delante de la puerta. Los soldados los entretienen. Hasta que llega la Guardia *Civil*.' });
  P.gesto('fuego', { modo: 'tirar', susto: 'disparo', titulo: 'La orden', foco: [1.2, 0.4, 0.4], es: 'Y *disparan*. Un historiador, Pedro Egea, escribe que el teniente dio la orden sin mediar palabra.' });
  P.es = 'Vuelven a casa siguiendo la vía del *tren*. Y pasan por un paraje que se llama El Descargador.';
  P.titulo = 'El humo'; return P;
}

const MUERTOS = [['Gabriel', 'Gutiérrez Sánchez', '37'], ['Francisco', 'Carrillo Paredes', '15'], ['Francisco', 'Molero Rubio', '20'], ['Herminio', 'Añón Martínez', '20'], ['Ginés', 'Sanz Giménez', '27'], ['Ana María', 'Céspedes Soler', '45'], ['Valentín', 'Escobar Callejón', '46']];
export function siete() {
  const P = Pliego('siete');
  P.pag.izq = (p) => { hoja(p); suelo(p, -2.02, 0, '#5f5048'); impreso(p, -2.12, 'Siete', 'La Unión, 7 de marzo de 1916', 'A las tres de la tarde todo ha terminado. Las calles no se quedan en silencio.', 1.44); };
  P.pag.der = (p) => { hoja(p); suelo(p, 0, 1.98, '#5f5048'); p.letra('Sus nombres', 0.24, -0.94, 0.12, '#4a1f1a', { peso: 'italic bold', al: 'left' });
    p.caja(1.18, -0.54, 0.76, 0.58, '#efe6cf', 0.004); p.raya([[1.56, -0.5], [1.56, -0.0]], '#8d8370', 0.008); p.letra('Unos', 1.37, -0.09, 0.06, '#7a1d1a', { peso: 'bold' }); p.letra('Otros', 1.75, -0.09, 0.06, '#7a1d1a', { peso: 'bold' }); p.parrafo('Llevaban dinamita', 1.21, -0.2, 0.32, 0.05); p.parrafo('Iban sin armas', 1.6, -0.2, 0.32, 0.05); };
  P.capa('pueblo', -0.86, { ancho: 1.9, alto: 1.76, arte: (p) => { for (const [x, y] of [[-1.1, 1.6], [0.9, 1.62]]) p.raya([[x, y], [x, 1.0]], '#2e3549', 0.028); nube(p, -1.1, 1.6, 1.5, '#2e3549'); nube(p, 0.9, 1.6, 1.4, '#3b4359'); cerro(p, [[-1.9, 0.94], [-0.8, 1.2], [0.4, 1.02], [1.3, 1.26], [1.9, 1.0]], '#23222c'); castillete(p, 1.34, 1.06, 0.62, '#15141b'); castillete(p, -0.86, 1.02, 0.6, '#15141b'); casitas(p, -1.86, -1.14, 0.72, '#4d4a52', 1); casitas(p, 1.14, 1.86, 0.7, '#4a464c', 1); for (const x of [-1.1, 0.9]) hilos(p, x, 1.48, 0.95); lluvia(p, -1.8, 1.8, 0.3, 0.95, 50); p.aguada('#080a12', 14, 0.3); } });
  P.capa('memoria', -0.36, { ancho: 0.84, alto: 1.28, arte: (p) => { p.caja(-0.82, 0, 1.64, 1.2, '#2a211c', 0.014, { mat: 'tablones', ancho: 0.7 }); p.caja(-0.84, 1.18, 1.68, 0.06, MAD, 0.012);
    MUERTOS.forEach(([n, a, e], i) => { const [x, y] = [[-0.62, 0.66], [-0.21, 0.66], [0.21, 0.66], [0.62, 0.66], [-0.42, 0.1], [0.21, 0.1], [0.62, 0.1]][i]; p.raya([[x, y + 0.46], [x, y + 0.5]], '#8d949c', 0.01); p.lamina('carburo', x, y + 0.13, 0.34, { s: 0.01, luz: 0.8 }); p.caja(x - 0.18, y - 0.01, 0.36, 0.13, '#e6dcc8', 0.006); p.letra(n, x, y + 0.068, 0.042, '#2a1510', { peso: 'bold', ancho: 0.33 }); p.letra(a, x, y + 0.022, 0.034, '#2a1510', { ancho: 0.33 }); }); } });
  const cortina = (p, x) => { p.caja(x - 0.41, 0.02, 0.82, 1.14, '#17151c', 0, { mat: 'lana', ancho: 0.5 }); for (let i = 0; i < 8; i++) p.raya([[x - 0.36 + i * 0.103, 0.04], [x - 0.36 + i * 0.1, 1.14]], 'rgba(130,125,140,.2)', 0.016); };
  P.corre('panoI', 'memoriaI', [-0.82, 0, 0.02, 1.16], 'nombres', (v) => [-0.84 * v, 0], { alza: 0.05, arte: (p) => { cortina(p, -0.41); etiqueta(p, -0.41, 0.56, '← ABRIR', 0.36); } });
  P.corre('panoD', 'memoriaD', [0, 0.82, 0.02, 1.16], 'nombres', (v) => [0.84 * v, 0], { alza: 0.05, arte: (p) => { cortina(p, 0.41); etiqueta(p, 0.41, 0.56, 'ABRIR →', 0.36); } });
  P.solapa('periodico', 'pagD', [1.18, 1.94, -0.54, 0.04], 'der', 'versiones', { abre: 2.5, alza: 0.03, arte: (p) => { p.en(0, 0, 1, (q) => diario(q, 0.76, 0.58, 'LA PRENSA', '¿Quién tuvo la culpa?', 'Marzo de 1916')); etiqueta(p, 0.38, 0.08); } });
  P.levanta('antifaz', { x: -1.36, z: 0.5, w: 0.8, alto: 0.56, gesto: 'carnaval', arte: (p) => { p.caja(-0.39, 0, 0.78, 0.55, '#4a1624', 0, { mat: 'lana', ancho: 0.5 }); p.lamina('mascara', 0, 0.06, 0.4, { s: 0.012, ancho: 0.66 }); p.letra('BAILE DE MÁSCARAS', 0, 0.47, 0.055, '#e8cf96', { peso: 'bold', ancho: 0.7 }); } });
  P.levanta('laudo', { x: 1.5, z: 0.98, w: 0.66, alto: 0.38, gesto: 'laudo', arte: (p) => { p.caja(-0.32, 0, 0.64, 0.37, '#efe6cf', 0); p.letra('ACUERDO', 0, 0.27, 0.075, '#2a1510', { peso: 'bold' }); p.letra('1 real más al día', 0, 0.18, 0.056, '#7a1d1a', { peso: 'bold', ancho: 0.56 }); p.letra('12 de marzo', 0, 0.09, 0.046, '#2a1510', { peso: 'italic' }); p.lamina('lacre', 0.24, 0.02, 0.1, { s: 0.004 }); } });
  P.tirador('carnaval', { lado: -1, z: 0.655, mete: 0.06 }); P.tirador('laudo', { lado: 1, z: 1.12, largo: 0.42 });
  P.gesto('versiones', { modo: 'abrir', titulo: 'Lo que se escribió', foco: [1.4, 0, 0.25], es: 'Parte de la prensa dice que llevaban *dinamita*. Los mineros, que iban sin armas. Hubo una investigación. No señaló a ningún responsable.' });
  P.gesto('carnaval', { modo: 'tirar', titulo: 'Martes de Carnaval', foco: [-1.2, 0.3, 0.3], es: 'Era martes de Carnaval. Y esa misma noche, en La Unión, hubo baile de *máscaras*.' });
  P.gesto('laudo', { modo: 'tirar', titulo: 'El acuerdo', foco: [1.4, 0.2, 0.8], es: 'Cinco días después se firma un acuerdo. Un real más. Y otro, mientras todo siga tan caro. Apenas se *cumplió*.' });
  P.gesto('nombres', { modo: 'deslizar', titulo: 'Sus nombres', foco: [0, 0.6, -0.2], es: 'Gabriel Gutiérrez. Francisco Carrillo. Francisco Molero. Herminio Añón. Ginés Sanz. Ana María Céspedes. Valentín Escobar.' });
  P.es = 'Dieciséis heridos. Siete muertos. Entre ellos, una mujer. Y un muchacho de *quince* años.';
  P.titulo = 'Siete'; return P;
}
export const caso = {
  id: 'descargador', titulo: 'Los tiros de El Descargador', fecha: '1916', lugar: 'La Unión', sello: 'Sin responsables', lema: 'Siete lámparas y siete nombres', pliegos: [asamblea, humo, siete],
  ficha: {
    documentado: ['El 7 de marzo de 1916, martes de Carnaval, los mineros en huelga votaron por unanimidad en el Llano del Beal seguir con ella. Pedían cinco reales más, cobro semanal y que el patrono pagara la luz.', 'De vuelta a Alumbres y La Unión vieron humo en la fundición Dos Hermanos, de Pío Wandosell, y se pararon ante la puerta. La vigilaban soldados, que los entretuvieron hasta que llegó la Guardia Civil, y esta disparó.', 'Los siete muertos, según el Ayuntamiento de La Unión: Gabriel Gutiérrez Sánchez (37 años), Francisco Carrillo Paredes (15), Francisco Molero Rubio (20), Herminio Añón Martínez (20), Ginés Sanz Giménez (27), Ana María Céspedes Soler (45) y Valentín Escobar Callejón (46).', 'Hubo tantas detenciones que la cárcel de La Unión se quedó pequeña. El 12 de marzo se firmó un laudo: 25 céntimos más, otros 25 mientras durase la carestía y cobro semanal. Apenas se cumplió.'],
    dudoso: ['La orden de disparar sin mediar palabra la recoge el historiador Pedro María Egea Bruno. El nombre del oficial aparece en sus trabajos; como no consta ninguna condena, aquí no se da.', 'La versión contraria: parte de la prensa conservadora escribió que los huelguistas iban armados o llevaban dinamita. Según Periodistas en Español, era falso.', 'Los nombres cambian algo según el documento. Otros textos hablan de un niño entre los muertos o de un octavo fallecido.', 'Los heridos: dieciséis en Egea Bruno; decenas, en el Ayuntamiento de La Unión.', 'De la investigación sin responsables solo hemos leído lo que cuenta Periodistas en Español.'],
    imaginado: ['El sobresalto del disparo. Las ilustraciones se generaron con Gemini a partir de descripciones y no retratan a nadie, tampoco a las víctimas.', 'La Casa del Pueblo, la fundición, el pueblo y las lámparas con los nombres.', 'El periódico, el cartel y el acuerdo: sus textos los hemos escrito nosotros.'],
    fuentes: [['Pedro María Egea Bruno, Movimiento obrero en la sierra de Cartagena, 1875-1923. Universidad de Murcia (PDF)', 'https://revistas.um.es/analeshc/article/download/107391/102041/428421'], ['Memoria del 7 de marzo de 1916. Ayuntamiento de La Unión', 'https://www.ayto-launion.org/turismo/la-union/la-ciudad/memoria-del-7-de-marzo-de-1916/'], ['Teresa Fernández Herrera, Cuando sonaron los tiros. Periodistas en Español', 'https://periodistas-es.com/mineria-de-la-union-cuando-sonaron-los-tiros-75179'], ['La masacre del Descargador. Anthercas', 'https://anthercas.blogspot.com/2025/01/la-masacre-del-descargador-paraje-los.html']],
  },
};
