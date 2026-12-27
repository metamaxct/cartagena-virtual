// Dos mayos en La Aljorra, 1948 y 1949. La confesión se cuenta como lo que es: lo que publicó la prensa. Ni al detenido ni a los sospechosos se les nombra.
import { Pliego, impreso, letrero, etiqueta } from '../pliego.js';
import { hoja } from '../papel.js';
import { mujer, hombre } from '../figuras.js';
import { acecho, espectro, reptil, hacha, mancha, desgarro, ROJO, NEGRO } from '../horror.js';
import { N, LUZ, MAD, MAD2, cristales, tejado, vecina, cerro, nube, luna, molino, alfombra, tablas, portezuela, quinque, cal } from '../decorado.js';
const tierra = (p, x0, x1) => { p.caja(x0, -0.62, x1 - x0, 1.24, '#a5825a', 0.004); for (let i = 0; i < 90; i++) p.disco(x0 + 0.03 + p.az() * (x1 - x0 - 0.06), -0.58 + p.az() * 1.16, 0.006 + p.az() * 0.014, 0.005 + p.az() * 0.009, p.az() < 0.5 ? '#8a6a48' : '#bd9a6e', 0.002); };
const arbol = (p, x, h) => p.lamina('arbol', x + 0.02, 0, h, { ancho: 0.8, filtro: 'brightness(.55)' });

export function noche() {
  const P = Pliego('noche');
  P.pag.izq = (p) => { hoja(p, '#d8cfba'); tierra(p, -2.02, 0); impreso(p, -2.12, 'Calle Francisco Bernal', 'La Aljorra, mayo de 1948', 'José García y Ginesa Hernández viven aquí. Tienen algunos ahorros. Alguien lo sabe.'); };
  P.pag.der = (p) => { hoja(p, '#d8cfba'); tierra(p, 0, 1.98); p.letra('A diez metros', 0.24, -0.85, 0.085, '#4a1f1a', { peso: 'bold', al: 'left' }); p.parrafo('Alguien mira la casa.', 0.24, -0.96, 1.2, 0.055); };
  P.capa('campo', -0.88, { ancho: 1.9, alto: 1.84, arte: (p) => { p.raya([[0.75, 1.55], [0.75, 0.8]], '#3a4256', 0.026); luna(p, 0.75, 1.62, 0.18); p.raya([[-0.7, 1.5], [-0.7, 0.8]], '#2f364a', 0.028); nube(p, -0.7, 1.46, 1.3, '#2f364a'); cerro(p, [[-1.9, 0.72], [-0.9, 0.86], [0.1, 0.78], [1.0, 0.88], [1.9, 0.72]], '#2a2f33'); molino(p, 1.32, 0.78, 1.15, '#7a7468'); arbol(p, -1.5, 1.45); p.aguada('#070a16', 12, 0.3); } });
  letrero(P, 'DOS MAYOS EN', 'LA ALJORRA', '1948 y 1949', 0.6);
  P.capa('casa', -0.32, { ancho: 1.12, alto: 1.1, arte: (p) => { cal(p, -1.1, 1.1, 0.94, '#b7ab96', '#6a5c4c'); tejado(p, -1.1, 1.1, 0.94, 0.13, '#5a3328'); p.aguada('#141626', 14, 0.3);
    p.caja(-0.8, 0, 0.44, 0.62, '#6a5c4c', 0.008); p.caja(-0.77, 0, 0.38, 0.58, '#d18f3c', 0.004, { luz: 0.85 }); p.caja(-0.68, 0.24, 0.24, 0.03, MAD, 0.004); p.caja(-0.66, 0, 0.025, 0.24, MAD, 0.003); p.caja(-0.49, 0, 0.025, 0.24, MAD, 0.003); p.en(-0.57, 0.27, 0.55, (q) => quinque(q));
    p.caja(0.3, 0.34, 0.5, 0.44, MAD, 0.008); p.caja(0.34, 0.38, 0.42, 0.36, '#0b0a12', 0.004); } });
  P.solapa('puerta', 'casaI', [-0.77, -0.39, 0, 0.58], 'izq', 'puerta', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.38, 0.58)); etiqueta(p, 0.2, 0.3); } });
  const post = (p, w, h, t) => { p.en(0, 0, 1, (q) => portezuela(q, w, h, '#4f5f58', '#3d4b45')); if (t) etiqueta(p, w / 2, h / 2 - 0.045, t, w * 0.92); };
  P.solapa('postI', 'casaD', [0.34, 0.547, 0.38, 0.74], 'izq', 'ventana', { abre: 2.1, sigue: ['postD'], arte: (p) => post(p, 0.207, 0.36) }).solapa('postD', 'casaD', [0.553, 0.76, 0.38, 0.74], 'der', 'ventana', { abre: 2.1, arte: (p) => post(p, 0.207, 0.36, 'ABRIR') });
  P.embiste('cara', 'casa', { x: 0.55, w: 0.94, alto: 1.3, y: 0.05, de: -0.05, a: 0.5, desde: 0.35, gesto: 'ventana', sube: 0.56, toca: ['postI', 'postD'], arte: (p) => p.en(0.55, 0.7, 1.2, (q) => espectro(q, { boca: 1.3 })) });
  P.fig('ginesa', 'casa', { x: -0.98, w: 0.3, alto: 0.56, a: 0.5, sube: 0.2, arte: (p) => p.en(-0.98, 0.004, 0.53, (q) => mujer(q, { l: 'viuda' })) });
  P.levanta('garrafa', { x: 1.42, z: 0.62, w: 0.6, alto: 0.6, gesto: 'vino', arte: (p) => { p.rec([['M', -0.24, 0], ['L', -0.24, 0.3], ['Q', -0.22, 0.4, -0.13, 0.44], ['L', -0.13, 0.56], ['L', -0.05, 0.56], ['L', -0.05, 0.44], ['Q', 0.04, 0.4, 0.06, 0.3], ['L', 0.06, 0], ['Z']], '#3f5a45', 0.012); p.rec([[-0.21, 0.02], [-0.21, 0.24], [0.03, 0.24], [0.03, 0.02]], '#5a1620', 0.004); p.caja(-0.18, 0.12, 0.18, 0.11, '#e6dcc8', 0.004); p.letra('VINO', -0.09, 0.15, 0.065, '#5a1620', { peso: 'bold' }); p.rec([[0.13, 0], [0.11, 0.2], [0.27, 0.2], [0.25, 0]], '#c9d0d6', 0.006); p.rec([[0.135, 0.01], [0.122, 0.12], [0.258, 0.12], [0.245, 0.01]], '#6a1a24', 0.002); } });
  P.tirador('vino', { lado: 1, z: 1.0, largo: 0.42 });
  P.gesto('vino', { modo: 'tirar', titulo: 'Para darse ánimos', foco: [1.3, 0.3, 0.4], es: 'La prensa publicó lo que confesó un detenido. Que esa noche compró vino. *Dos* veces. Para darse ánimos.' });
  P.gesto('ventana', { modo: 'abrir', susto: 'golpe', titulo: 'Alguien mira', foco: [0.5, 0.6, 0], es: 'Él estaba fuera. Escondido, a unos diez metros. *Mirando* la casa.' });
  P.gesto('puerta', { modo: 'abrir', titulo: 'La puerta abierta', foco: [-0.7, 0.4, 0], es: 'Ginesa sale un momento a casa de unos vecinos. Y deja la puerta *abierta*.' });
  P.es = 'La Aljorra, mayo de mil novecientos cuarenta y ocho. En la calle Francisco Bernal vive un matrimonio. José y Ginesa. Es de *noche*.';
  P.titulo = 'Calle Francisco Bernal'; return P;
}

export function cama() {
  const P = Pliego('cama');
  P.pag.izq = (p) => { hoja(p, '#d8cfba'); tablas(p, -1.98, 0, -0.62, 0.62); impreso(p, -2.12, 'Debajo de la cama', 'Lo que publicó la prensa', 'Entró por la puerta abierta. Pasó por la cocina. Y buscó un sitio donde nadie mirase.'); };
  P.pag.der = (p) => { hoja(p, '#d8cfba'); tablas(p, 0, 1.98, -0.62, 0.62); p.letra('Silencio', 0.24, -0.9, 0.12, '#7a1d1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('cuarto', -0.62, { ancho: 1.7, alto: 1.36, arte: (p) => { cal(p, -1.68, 1.68, 1.32, '#7d7466', '#4a4036'); p.aguada('#0d0b12', 16, 0.42); p.caja(-1.7, 1.28, 3.4, 0.06, MAD, 0.01);
    p.caja(-1.5, 0.3, 0.62, 0.62, MAD, 0.01); p.caja(-1.46, 0.34, 0.54, 0.54, '#171218', 0.004); p.gira(-1.36, 0.38, -0.25, (q) => q.en(0.08, 0.0, 0.48, (g) => hacha(g)));
    p.caja(-0.06, 0.62, 0.12, 0.36, '#3a2418', 0.01); p.caja(-0.15, 0.82, 0.3, 0.07, '#3a2418', 0.008); p.caja(0.95, 0.5, 0.42, 0.52, MAD, 0.01); cristales(p, 0.985, 0.535, 0.35, 0.45, '#2a3550', 2, 3, 0.45); p.caja(1.2, 0, 0.44, 0.4, '#4a3020', 0.01); for (const y of [0.05, 0.17, 0.29]) { p.caja(1.23, y, 0.38, 0.09, '#5f3f26', 0.005); p.disco(1.42, y + 0.045, 0.014, 0.014, '#c79a45', 0.003); } } });
  P.solapa('alacena', 'cuartoI', [-1.46, -0.92, 0.34, 0.88], 'izq', 'cocina', { abre: 2.0, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.54, 0.54, '#5f4a34', '#4a3826')); p.letra('COCINA', 0.27, 0.32, 0.08, '#e6dcc8', { peso: 'bold' }); etiqueta(p, 0.27, 0.15); } });
  P.capa('lecho', -0.12, { ancho: 0.86, alto: 0.92, arte: (p) => { p.caja(-0.84, 0, 0.07, 0.86, '#2f2622', 0.01); p.caja(0.77, 0, 0.07, 0.6, '#2f2622', 0.01); p.disco(-0.805, 0.88, 0.036, 0.036, '#c79a45', 0.006); p.disco(0.805, 0.62, 0.036, 0.036, '#c79a45', 0.006); p.caja(-0.78, 0, 1.56, 0.42, '#070509', 0.004); for (const [x, y] of [[0.36, 0.17], [0.43, 0.17]]) p.disco(x, y, 0.012, 0.009, '#fff1c8', 0, { luz: 1, borde: false }); p.rec([['M', -0.78, 0.34], ['L', -0.78, 0.56], ['Q', -0.6, 0.7, -0.42, 0.57], ['Q', 0.1, 0.64, 0.78, 0.53], ['L', 0.78, 0.34], ['Z']], '#8a3a34', 0.012); p.rec([['M', -0.76, 0.54], ['C', -0.72, 0.72, -0.44, 0.72, -0.42, 0.55], ['Z']], '#e6dcc8', 0.01); for (let i = 0; i < 9; i++) p.raya([[-0.36 + i * 0.13, 0.36], [-0.36 + i * 0.13, 0.57]], '#c9a45a', 0.008); } });
  P.solapa('colcha', 'lechoD', [0.03, 0.75, 0, 0.36], 'der', 'bajo', { abre: 2.0, arte: (p) => { p.caja(0, 0.02, 0.72, 0.34, '#8a3a34', 0); for (let i = 0; i < 5; i++) p.raya([[0.08 + i * 0.14, 0.03], [0.08 + i * 0.14, 0.35]], '#c9a45a', 0.008); for (let i = 0; i < 18; i++) p.raya([[0.02 + i * 0.04, 0.03], [0.02 + i * 0.04, 0.0]], '#c9a45a', 0.007); etiqueta(p, 0.36, 0.13, 'LEVANTAR', 0.36); } });
  P.embiste('debajo', 'lecho', { x: 0.62, w: 1.16, alto: 0.68, de: -0.05, a: 0.46, desde: 0.35, gesto: 'bajo', sube: 0.18, toca: ['colcha'], arte: (p) => p.lamina('reptil', 0.62, 0.004, 0.66) });
  P.levanta('mece', { x: -1.36, z: 0.62, w: 0.9, alto: 0.72, gesto: 'mecedora', arte: (p) => { p.lamina('mecido', 0, 0, 0.66, { filtro: 'brightness(.78) contrast(1.15)' }); } });
  P.tirador('mecedora', { lado: 1, z: 0.98, largo: 0.42 });
  P.gesto('cocina', { modo: 'abrir', titulo: 'La cocina', foco: [-1.1, 0.6, -0.2], es: 'Entra. En la cocina encuentra un *hacha*. Y se la lleva.' });
  P.gesto('bajo', { modo: 'abrir', susto: 'golpe', titulo: 'Debajo de la cama', foco: [0.5, 0.3, 0.2], es: 'Se esconde debajo de la *cama*. Y espera a que se acuesten.' });
  P.gesto('mecedora', { modo: 'tirar', titulo: 'La mecedora', foco: [-1.1, 0.3, 0.4], es: 'Pero José no se acuesta. Cena, y se sienta en una *mecedora*, junto a la puerta. El otro se cansa de esperar. Y sale.' });
  P.sobresalto('hachazo', { w: 1.2, alto: 1.76, arte: (p) => p.lamina('hacha', 0, 0.01, 1.72), texto: 'Ha salido de debajo de la cama.' });
  P.es = 'El matrimonio va a cenar. La casa parece *tranquila*. Pero ya no están solos.';
  P.titulo = 'Debajo de la cama'; return P;
}

export function entierro() {
  const P = Pliego('entierro');
  P.pag.izq = (p) => { hoja(p, '#d8cfba'); tierra(p, -2.02, 0); impreso(p, -2.12, 'El entierro', 'Todo el pueblo detrás', 'Los periódicos escriben que buscaba dinero. Revolvió la cómoda y los armarios. Después volvió a su vida.'); };
  P.pag.der = (p) => { hoja(p, '#d8cfba'); tierra(p, 0, 1.98); };
  P.capa('pueblo', -0.86, { ancho: 1.88, alto: 1.66, arte: (p) => { nube(p, -1.2, 1.38, 1.2, '#4b4a5a'); p.raya([[-1.2, 1.42], [-1.2, 0.9]], '#4b4a5a', 0.028); vecina(p, -1.86, -1.0, 0.86, '#7a6e62', 1); vecina(p, 1.05, 1.86, 0.82, '#6a625c', 2); p.caja(-0.44, 0, 0.88, 1.06, '#8f8674', 0.012); p.rec([[-0.5, 1.05], [0, 1.32], [0.5, 1.05]], '#7a7264', 0.012); p.caja(-0.13, 1.18, 0.26, 0.3, '#8f8674', 0.01); p.arco(-0.065, 1.22, 0.13, 0.19, NEGRO, 0.004); p.raya([[0, 1.48], [0, 1.63]], '#2a2522', 0.016); p.raya([[-0.05, 1.57], [0.05, 1.57]], '#2a2522', 0.016); p.arco(-0.16, 0, 0.32, 0.62, '#2a1f1a', 0.008); p.disco(0, 0.84, 0.09, 0.09, '#2a2f44', 0.008); p.aguada('#0c0a14', 14, 0.34); } });
  P.capa('duelo', -0.22, { ancho: 1.5, alto: 0.94, desde: 0, arte: (p) => { for (const s of [-1, 1]) p.lamina('entierro', s * 0.74, 0.004, 0.8, { ancho: 1.38, filtro: 'brightness(.86) contrast(1.14)' }); } });
  P.embiste('sombra', 'duelo', { x: 0.84, w: 1.3, alto: 1.54, de: -0.05, a: 0.52, desde: 0.3, gesto: 'ataud', sube: 0.7, arte: (p) => p.en(0.72, 0.004, 1.22, (q) => acecho(q, { l: 'hacha' })) });
  P.plana('registro', { x: -1.1, z: 0.18, w: 0.8, d: 0.56, alza: 0.014, arte: (p) => { p.caja(-0.4, -0.28, 0.8, 0.56, '#efe6d0', 0.004); p.en(0, -0.26, 0.54, (q) => { q.lamina('chaqueta', 0, 0.02, 0.95, { s: 0.01 }); mancha(q, 0.12, 0.34, 0.09, ROJO, { chorro: 3, gotas: 5 }); mancha(q, -0.34, 0.5, 0.05, ROJO, { gotas: 3 }); }); } });
  P.solapa('sobre', 'pagI', [-1.52, -0.68, -0.48, 0.12], 'izq', 'chaqueta', { abre: 2.6, alza: 0.036, sigue: ['registro'], arte: (p) => { p.caja(0, 0, 0.84, 0.6, '#8f7a55', 0); p.raya([[0.04, 0.04], [0.8, 0.04], [0.8, 0.56], [0.04, 0.56], [0.04, 0.04]], '#4a3a28', 0.01); p.letra('GUARDIA CIVIL', 0.42, 0.4, 0.085, '#2a1d14', { peso: 'bold' }); p.letra('Fuente Álamo', 0.42, 0.29, 0.07, '#2a1d14', { peso: 'italic' }); etiqueta(p, 0.42, 0.1); } });
  P.levanta('dedo', { x: 1.0, z: 0.84, w: 1.1, alto: 0.6, gesto: 'hermano', arte: (p) => { p.en(-0.3, 0.003, 0.56, (q) => hombre(q, { traje: '#4a4438', pantalon: '#3a3a48', gorra: '#2a2522', brazos: [[[-0.15, 0.64], [-0.1, 0.5]], [[0.2, 0.74], [0.36, 0.76]]] })); p.en(0.3, 0.003, 0.56, (q) => hombre(q, { traje: '#3a3f38', pantalon: '#4a4038', pelo: '#2a2019' })); p.letra('¿ÉL?', 0.0, 0.5, 0.1, ROJO, { peso: 'bold' }); } });
  P.tirador('ataud', { lado: 1, z: 0.48, largo: 0.42 }); P.tirador('hermano', { lado: 1, z: 1.04, largo: 0.42 });
  P.gesto('ataud', { modo: 'tirar', titulo: 'El ataúd', foco: [0.6, 0.7, 0.1], es: 'Y mira quién ayuda a llevar uno de los ataúdes. El hombre que confesará días *después*. Entre los vecinos, como uno más.' });
  P.gesto('chaqueta', { modo: 'abrir', titulo: 'La chaqueta', foco: [-1.1, 0, 0.2], es: 'La Guardia Civil encuentra su chaqueta manchada de *sangre*. Y una camisa y un pantalón recién lavados.' });
  P.gesto('hermano', { modo: 'tirar', titulo: 'La mentira', foco: [1.0, 0.3, 0.6], es: 'Primero lo niega. Luego acusa a su propio *hermano*. Al final, según los periódicos, confiesa.' });
  P.es = 'José y Ginesa mueren esa noche. Los *dos*. Unos días después, el pueblo entero sale a enterrarlos.';
  P.titulo = 'El entierro'; return P;
}

export function josefa() {
  const P = Pliego('josefa');
  P.pag.izq = (p) => { hoja(p, '#d8cfba'); tierra(p, -2.02, 0); impreso(p, -2.12, 'Un año después', 'La misma calle', 'Josefa Navarro vive en el número 5 de Francisco Bernal. Domingo, 15 de mayo de 1949. Las nueve y media de la noche.'); };
  P.pag.der = (p) => { hoja(p, '#d8cfba'); tierra(p, 0, 1.98); p.caja(0.24, -1.18, 1.06, 0.5, '#3a2a20', 0.006); p.caja(0.28, -1.14, 0.98, 0.42, '#1a1210', 0.004); for (const [x, y, a] of [[0.42, -1.02, 0.2], [0.6, -0.98, -0.15], [0.8, -1.03, 0.1], [0.98, -0.97, -0.25]]) p.gira(x, y, a, (q) => { q.caja(-0.12, -0.06, 0.25, 0.13, '#8fa07a', 0.005); q.caja(-0.1, -0.04, 0.21, 0.09, '#b7c29a', 0.002); q.letra('100', 0, -0.025, 0.06, '#3f5a45', { peso: 'bold' }); }); };
  P.capa('campo', -0.88, { ancho: 1.9, alto: 1.7, arte: (p) => { p.raya([[-0.4, 1.5], [-0.4, 0.8]], '#2f364a', 0.028); nube(p, -0.4, 1.46, 1.2, '#2f364a'); cerro(p, [[-1.9, 0.7], [-0.9, 0.84], [0.1, 0.78], [1.0, 0.86], [1.9, 0.7]], '#2a2f33'); arbol(p, 1.55, 1.5); molino(p, -1.5, 0.74, 1.1, '#6a665c'); p.aguada('#070a16', 12, 0.3); } });
  P.capa('casa', -0.32, { ancho: 1.3, alto: 1.2, arte: (p) => { cal(p, -1.28, 1.28, 1.0, '#a89c8a', '#5f5346'); tejado(p, -1.28, 1.28, 1.0, 0.13, '#5a3328'); p.aguada('#141626', 14, 0.34); p.caja(0.3, 0, 0.56, 0.74, '#5f5346', 0.008); p.caja(0.34, 0, 0.48, 0.7, NEGRO, 0.004); p.disco(0.58, 0.83, 0.052, 0.046, '#efe6d0', 0.005); p.letra('5', 0.58, 0.805, 0.066, '#27435c', { peso: 'bold' });
    p.caja(-1.08, 0.24, 0.78, 0.6, '#5f5346', 0.008); p.caja(-1.04, 0.28, 0.7, 0.52, '#15121c', 0.004); p.rec([[-0.98, 0.42], [-0.98, 0.76], [-0.4, 0.76], [-0.4, 0.42]], '#cfd8e4', 0.004, { luz: 0.8 }); p.disco(-0.77, 0.63, 0.05, 0.06, '#4a5566', 0); p.disco(-0.61, 0.62, 0.05, 0.06, '#5a6576', 0); p.rec([['M', -0.88, 0.43], ['Q', -0.77, 0.6, -0.69, 0.5], ['Q', -0.61, 0.59, -0.5, 0.43], ['Z']], '#4a5566', 0); for (let i = 0; i < 6; i++) p.disco(-0.96 + i * 0.112, 0.33, 0.032, 0.04, NEGRO, 0.003); } });
  P.solapa('cine', 'casaI', [-1.04, -0.34, 0.28, 0.8], 'izq', 'cine', { abre: 2.0, arte: (p) => { p.caja(0, 0, 0.7, 0.52, '#7a2420', 0); p.caja(0.04, 0.04, 0.62, 0.44, '#5a1620', 0.006); p.letra('CINE', 0.35, 0.27, 0.17, '#e7c069', { peso: 'bold' }); for (let i = 0; i < 9; i++) for (const y of [0.025, 0.495]) p.disco(0.05 + i * 0.075, y, 0.013, 0.013, LUZ, 0.002, { luz: 0.9 }); etiqueta(p, 0.35, 0.1); } });
  P.solapa('puerta', 'casaD', [0.34, 0.82, 0, 0.7], 'der', 'nina', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.48, 0.7, '#5f4a34', '#4a3826')); etiqueta(p, 0.26, 0.38, 'LLAMAR', 0.3); } });
  P.embiste('umbral', 'casa', { x: 0.72, w: 1.1, alto: 1.6, de: -0.05, a: 0.5, desde: 0.4, gesto: 'nina', sube: 0.8, toca: ['puerta'], arte: (p) => p.lamina('hacha', 0.72, 0.004, 1.52) });
  P.fig('nina', 'casa', { x: -0.16, w: 0.24, alto: 0.44, a: 0.52, sube: 0.2, arte: (p) => p.en(-0.16, 0.004, 0.42, (q) => mujer(q, { l: 'nina' })) });
  P.solapa('cajon', 'pagD', [0.24, 1.3, -1.18, -0.68], 'izq', 'dinero', { abre: 2.75, alza: 0.02, arte: (p) => { p.caja(0, 0, 1.06, 0.5, '#6b462a', 0); p.caja(0.05, 0.05, 0.96, 0.4, '#7d5535', 0.008); p.disco(0.53, 0.36, 0.034, 0.034, '#c79a45', 0.006); p.letra('Máquina de coser', 0.53, 0.225, 0.08, '#efe0b8', { peso: 'italic' }); etiqueta(p, 0.53, 0.09); } });
  // cincuenta y tres cortes en una sábana: ni uno más, ni uno menos
  P.informe('cortes', 1, 1.42, { w: 0.62, arte: (p, w, h) => { p.caja(0.01, 0.01, w - 0.02, h - 0.02, '#f3ecdb', 0.004); for (let i = 0; i < 53; i++) { const x = 0.055 + (i % 9) * 0.064 + (p.az() - 0.5) * 0.026, y = 0.125 + Math.floor(i / 9) * 0.062 + (p.az() - 0.5) * 0.02, a = 1.1 + p.az() * 0.9, l = 0.017 + p.az() * 0.009; p.disco(x, y, 0.017, 0.013, 'rgba(116,9,14,.35)', 0); p.gira(x, y, a, (q) => q.rec([['M', -l, 0], ['Q', 0, 0.011, l, 0], ['Q', 0, -0.011, -l, 0], ['Z']], '#4d0508', 0)); if (i % 4 === 0) p.raya([[x, y], [x, y - 0.03 - p.az() * 0.03]], '#74090e', 0.005); } p.letra('53', w / 2, 0.03, 0.085, '#7a1d1a', { peso: 'bold' }); } });
  P.gesto('cine', { modo: 'abrir', titulo: 'El cine', foco: [-0.7, 0.5, 0], es: 'Su marido se va al cine. Ella termina las tareas y luego irá. La butaca sigue *vacía*.' });
  P.gesto('nina', { modo: 'abrir', susto: 'golpe', antes: 'llama', titulo: 'La niña que llama', foco: [0.5, 0.6, 0.1], es: 'Él manda a una niña a buscarla. La niña llama con los nudillos. Después, con una *piedra*. No contesta nadie.' });
  P.gesto('cortes', { modo: 'abrir', titulo: 'Cincuenta y tres', foco: [1.5, 0, 0.9], es: 'La encuentran muerta. *Cincuenta y tres* puñaladas. Una por cada corte de esta sábana. Y además, un hacha.' });
  P.gesto('dinero', { modo: 'abrir', titulo: 'El dinero', foco: [0.8, 0, 0.85], es: 'En un cajón, unas once mil pesetas. *Intactas*. Nadie las había tocado. Hubo sospechosos. Condena, no hemos encontrado ninguna.' });
  P.sobresalto('final', { w: 1.66, alto: 1.66, arte: (p) => p.lamina('espectro', 0, 0.01, 1.6), texto: 'Se acabó el libro. Mira detrás de ti.' });
  P.es = 'Un año después. Mayo otra vez. Y otra vez, la *misma* calle.';
  P.titulo = 'Un año después'; return P;
}
export const caso = {
  id: 'aljorra', titulo: 'Dos mayos en La Aljorra', fecha: '1948 y 1949', sello: 'Uno, sin condena conocida', lema: 'Alguien debajo de la cama', pliegos: [noche, cama, entierro, josefa],
  ficha: {
    documentado: ['El doble crimen de José García y Ginesa Hernández en la calle Francisco Bernal de La Aljorra, en mayo de 1948, y la detención de un hombre como autor, según El Noticiero.', 'La confesión tal como la publicó el periódico: el vino, la puerta abierta, el hacha de la cocina, el escondite bajo la cama y la mecedora.', 'Que el detenido ayudó a llevar uno de los ataúdes, y que antes de confesar acusó a su hermano.', 'La muerte de Josefa Navarro Nieto el 15 de mayo de 1949, en el número 5 de la misma calle. La niña que llamó a la puerta, las 53 puñaladas, el hacha y las once mil pesetas sin tocar.'],
    dudoso: ['La confesión de 1948 solo la conocemos por la prensa de la época, sometida a censura. No hemos leído el sumario ni la sentencia.', 'El día exacto del primer crimen: unas noticias dicen 18 de mayo y otras, la madrugada del 19.', 'La edad de Josefa Navarro: 62 o 65 años.', 'Quién mató a Josefa. Hubo sospechosos y un procesado, pero no hemos encontrado ninguna condena. Un artículo reciente habla de una absolución por falta de pruebas.', 'No nos consta ninguna relación entre los dos crímenes, aparte del lugar y del mes.'],
    imaginado: ['Los sustos sin voz y las figuras que saltan: son de adorno y no representan a nadie. Las ilustraciones se generaron con Gemini a partir de descripciones, sin usar retratos.', 'La sábana con cincuenta y tres cortes: el número es el de la prensa; el objeto, nuestro.', 'Las casas, los muebles, la iglesia y el campo: no hemos visto fotografías de los lugares.', 'Las sombras y la cara de la ventana, que no son retrato de nadie.', 'La figura que aparece tras la puerta de 1949: cuando la niña llamó, no salió nadie.', 'El aspecto de todas las personas.'],
    fuentes: [['El Noticiero, 22 y 25 de mayo de 1948, y mayo a julio de 1949. Hemeroteca del Archivo Municipal de Cartagena', 'https://archivo.cartagena.es/pandora/index.html'], ['Los crímenes de La Aljorra, Cartagena Diario', 'https://cartagenadiario.es/los-crimenes-de-la-aljorra/'], ['Antonio Parra Sanz sobre su libro Cartagena sangrienta, COPE (2026)', 'https://www.cope.es/emisoras/region-de-murcia/murcia-provincia/cartagena/noticias/antonio-parra-revive-ultimo-libro-12-crimenes-siniestros-historia-cartagena-20260423_3351179.html']],
  },
};
