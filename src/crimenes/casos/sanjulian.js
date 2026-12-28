// La toma del castillo de San Julián, enero de 1886, y la ejecución de Manuel Bartual. Ni heridas ni ejecución se dibujan.
import { Pliego, impreso, letrero, etiqueta } from '../pliego.js';
import { hoja } from '../papel.js';
import { dePie, grupo, gentio } from '../figuras.js';
import { ROJO, NEGRO, fogonazo } from '../horror.js';
import { MAD, MAD2, cerro, fondo, castillo, portezuela, suelo, muralla, reja, lluvia } from '../decorado.js';

const aspillera = (p, x, y) => { p.caja(x - 0.05, y, 0.1, 0.24, '#5f5648', 0.008); p.caja(x - 0.02, y + 0.03, 0.04, 0.18, NEGRO, 0.003); };

export function fuerte() {
  const P = Pliego('fuerte');
  P.pag.izq = (p) => { hoja(p); suelo(p, -2.02, 0, '#7d7258'); impreso(p, -2.12, 'La poterna', 'Madrugada del 10 de enero de 1886', 'Un fuerte dormido sobre la bocana del puerto. Y alguien que sube a oscuras por el monte.', 1.44); };
  P.pag.der = (p) => { hoja(p); suelo(p, 0, 1.98, '#7d7258'); p.letra('Chsss…', 0.24, -0.94, 0.14, '#4a1f1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('monte', -0.86, { ancho: 1.9, alto: 1.86, arte: (p) => { fondo(p, 'cielo-luna', { espejo: true }); p.caja(-1.88, 0, 3.76, 0.66, '#1f2c40', 0.01); for (let i = 0; i < 26; i++) { const x = -1.8 + p.az() * 3.5, y = 0.1 + p.az() * 0.5; p.raya([[x, y], [x + 0.12, y]], 'rgba(170,190,220,.3)', 0.006); } cerro(p, [[-1.9, 0.5], [-1.2, 0.78], [-0.5, 0.62], [0.4, 0.98], [1.1, 1.24], [1.9, 0.9]], '#2a2c34'); castillo(p, 1.1, 1.2, 0.9, '#5a564e', 1); p.aguada('#070a16', 16, 0.34); } });
  letrero(P, 'EL FUERTE DE', 'SAN JULIÁN', '1886', 0.6);
  P.capa('muro', -0.3, { ancho: 1.14, alto: 1.32, arte: (p) => { muralla(p, -1.1, 1.1, 1.12, '#8f826c'); p.aguada('#121420', 16, 0.38); aspillera(p, 0.02, 0.62); p.arco(-0.86, 0.5, 0.56, 0.46, '#5f5648', 0.01); p.arco(-0.81, 0.52, 0.46, 0.4, NEGRO, 0.004); p.arco(0.2, 0, 0.84, 1.04, '#5f5648', 0.012); p.arco(0.26, 0, 0.72, 0.98, '#a8642c', 0.004, { luz: 0.7 }); p.lamina('rebelde', 0.44, 0.004, 0.8, { sombra: 0.4, s: 0.01 }); p.lamina('rebelde', 0.76, 0.004, 0.86, { sombra: 0.55, espejo: true, s: 0.01 }); } });
  P.solapa('postigo', 'muroD', [0.26, 0.98, 0, 0.94], 'izq', 'poterna', { abre: 1.75, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.72, 0.94, '#4a3826', '#35281c')); etiqueta(p, 0.36, 0.46); } });
  P.embiste('canon', 'muro', { x: -0.62, w: 1.1, y: 0.3, alto: 1.0, de: -0.05, a: 0.5, desde: 0.3, gesto: 'canon', sube: 0.6, arte: (p) => { p.lamina('canon', -0.62, 0.31, 0.96, { luz: 0.35 }); } });
  P.levanta('presos', { x: 1.46, z: 0.8, w: 1.1, alto: 0.88, gesto: 'guarnicion', arte: (p) => { grupo(p, [['soldado86', -0.27, 0.8], ['soldado86', 0.27, 0.8, { espejo: true }]]); reja(p, -0.53, 0.01, 1.06, 0.84, 7, '#1d1f25'); } });
  P.tirador('guarnicion', { lado: 1, z: 1.0, largo: 0.42 }); P.tirador('canon', { lado: -1, z: 0.655, mete: 0.06 });
  P.gesto('poterna', { modo: 'abrir', titulo: 'La poterna', foco: [0.55, 0.4, 0], es: 'Madrugada del diez. Un grupo de hombres armados entra por una *poterna*. Son republicanos. Quieren derribar la monarquía.' });
  P.gesto('guarnicion', { modo: 'tirar', titulo: 'La guarnición', foco: [1.3, 0.3, 0.5], es: 'Sorprenden a los soldados. Los desarman. Y los dejan *encerrados*.' });
  P.gesto('canon', { modo: 'tirar', susto: 'golpe', titulo: 'La señal', foco: [-0.5, 0.7, 0], es: 'Disparan el cañón. Es la *señal* para los demás castillos. No responde ninguno.' });
  P.es = 'Enero de mil ochocientos ochenta y seis. Sobre la entrada del puerto de Cartagena hay un fuerte: San *Julián*.';
  P.titulo = 'La poterna'; return P;
}

export function descarga() {
  const P = Pliego('descarga');
  P.pag.izq = (p) => { hoja(p); suelo(p, -2.02, 0, '#6d6450'); impreso(p, -2.12, 'El alto', 'Noche del 10 de enero', 'Llueve. El gobernador sube con tropas al fuerte.', 1.36);
    p.caja(-1.66, -0.52, 0.86, 0.64, '#7a1f1c', 0.004); p.caja(-1.62, -0.42, 0.78, 0.5, '#d9a04a', 0.004); p.lamina('general86', -1.23, -0.41, 0.44, { s: 0.008, tinta: 0.8 }); p.caja(-1.64, -0.5, 0.82, 0.1, '#4a2a1a', 0.006); for (let i = 0; i < 7; i++) p.disco(-1.58 + i * 0.117, -0.43, 0.045, 0.05, ['#2a2019', '#4a3020', '#1d1a1c'][i % 3], 0.004); };
  P.pag.der = (p) => { hoja(p); suelo(p, 0, 1.98, '#6d6450'); p.letra('¿Quién vive?', 0.24, -0.94, 0.12, '#7a1d1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('noche', -0.86, { ancho: 1.9, alto: 1.86, arte: (p) => { fondo(p, 'cielo-lluvia'); cerro(p, [[-1.9, 0.86], [-1.0, 1.14], [0.1, 1.02], [1.0, 1.2], [1.9, 0.94]], '#1d1f28'); lluvia(p, -1.8, 1.8, 0.3, 0.9, 60); p.aguada('#05070f', 14, 0.34); } });
  P.capa('rastrillo', -0.3, { ancho: 1.14, alto: 1.46, arte: (p) => { muralla(p, -1.1, 1.1, 1.24, '#857964'); p.aguada('#10121c', 16, 0.4); p.arco(-0.4, 0, 0.8, 1.0, '#a3937a', 0.012); p.arco(-0.34, 0, 0.68, 0.94, NEGRO, 0.004); for (let i = 0; i < 6; i++) p.raya([[-0.27 + i * 0.108, 0], [-0.27 + i * 0.108, 0.86 - Math.abs(i - 2.5) * 0.06]], '#4a4640', 0.026); for (const y of [0.16, 0.38, 0.6]) p.raya([[-0.33, y], [0.33, y]], '#4a4640', 0.022); for (const x of [-0.92, -0.62, 0.62, 0.92]) aspillera(p, x, 0.5); lluvia(p, -1.0, 1.0, 0.3, 1.2, 40); } });
  P.embiste('fusil', 'rastrillo', { x: 0.6, w: 1.06, alto: 1.4, de: -0.05, a: 0.5, desde: 0.3, gesto: 'fuego', sube: 0.5, arte: (p) => p.lamina('fusilero', 0.6, 0.004, 1.36) });
  P.levanta('fajardo', { x: 1.5, z: 0.84, w: 0.6, alto: 0.74, gesto: 'alto', arte: (p) => p.lamina('general86', 0, 0.004, 0.71, { s: 0.01, tinta: 0.9, fuerza: 0.35 }) });
  P.solapa('telon', 'pagI', [-1.66, -0.8, -0.52, 0.12], 'izq', 'teatro', { abre: 2.5, alza: 0.03, arte: (p) => { p.caja(0, 0, 0.86, 0.64, '#8a1f1c', 0, { mat: 'lana', ancho: 0.5 }); for (let i = 0; i < 9; i++) p.raya([[0.05 + i * 0.095, 0.02], [0.05 + i * 0.095, 0.62]], 'rgba(40,4,6,.5)', 0.018); p.caja(0, 0.56, 0.86, 0.07, '#c79a45', 0.006); p.letra('TEATRO', 0.43, 0.36, 0.11, '#f0dca0', { peso: 'bold' }); p.letra('Santa Lucía', 0.43, 0.27, 0.06, '#f0dca0', { peso: 'italic' }); etiqueta(p, 0.43, 0.08); } });
  P.informe('pierna', -1, -0.62, { sello: 'PARTE MÉDICO', w: 0.56, arte: (p, w, h) => { p.caja(0.02, 0.02, w - 0.04, h - 0.04, '#5a1a1c', 0.004, { mat: 'lana', ancho: 0.4 }); p.lamina('sierra', w / 2, 0.06, 0.38, { s: 0.012, ancho: w - 0.08 }); } });
  P.tirador('alto', { lado: 1, z: 1.06, largo: 0.42 }); P.tirador('fuego', { lado: 1, z: 0.5, largo: 0.42 });
  P.gesto('teatro', { modo: 'abrir', titulo: 'A la salida del teatro', foco: [-1.2, 0, 0.2], es: 'Esa noche hay estreno en Santa Lucía. La gente sale del teatro y ve pasar al gobernador militar, Luis Fajardo. Sube hacia el fuerte, con *tropas*.' });
  P.gesto('alto', { modo: 'tirar', titulo: 'El general', foco: [1.3, 0.4, 0.6], es: 'Fajardo se adelanta hasta la puerta. Les exige que *abran*. Desde dentro le mandan que se retire. No se retira.' });
  P.gesto('fuego', { modo: 'tirar', susto: 'disparo', titulo: 'Fuego', foco: [0.5, 0.7, 0], es: 'Alguien grita: *fuego*. El general cae, con la pierna izquierda malherida.' });
  P.gesto('pierna', { modo: 'abrir', titulo: 'Los médicos', foco: [-0.4, 0, 0.95], es: 'Los médicos no ven otra solución que *amputar*. Fajardo muere dieciocho días después.' });
  P.es = 'Pasa el día. Cartagena no se *levanta*. Y por la noche, bajo la lluvia, alguien sube a por ellos.';
  P.titulo = 'El alto'; return P;
}

export function patibulo() {
  const P = Pliego('patibulo');
  P.pag.izq = (p) => { hoja(p); suelo(p, -2.02, 0, '#8a7656'); impreso(p, -2.12, 'El único', '3 de marzo de 1886', 'De todos los que subieron al fuerte, solo uno acabará en el patíbulo.', 1.44);
    p.caja(-1.66, -0.52, 0.86, 0.64, '#3f5a78', 0.004); const c = 'rgba(235,240,250,.9)'; p.raya([[-1.28, -0.46], [-1.28, 0.06]], c, 0.012); for (const s of [-1, 1]) { p.raya([[-1.28 + s * 0.2, -0.46], [-1.28, -0.16]], c, 0.007); for (const y of [-0.08, 0.03]) p.raya([[-1.28, y], [-1.28 + s * 0.24, y]], c, 0.008); p.raya([[-1.28 + s * 0.24, -0.08], [-1.28 + s * 0.24, 0.03]], c, 0.008); const o = []; for (let i = 0; i <= 10; i++) o.push([-1.28 + s * (0.24 + Math.sin(i / 10 * Math.PI) * 0.09), -0.08 + i * 0.011]); p.raya(o, c, 0.008); } for (let x = -1.62; x < -0.84; x += 0.08) p.raya([[x, -0.5], [x, 0.1]], 'rgba(235,240,250,.12)', 0.004); p.letra('Molino', -0.96, -0.22, 0.06, c, { peso: 'italic' }); p.letra('Bartual', -0.96, -0.29, 0.06, c, { peso: 'italic' }); };
  P.pag.der = (p) => { hoja(p); suelo(p, 0, 1.98, '#8a7656'); p.letra('Los Remedios', 0.24, -0.94, 0.12, '#4a1f1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('tapia', -0.86, { ancho: 1.9, alto: 1.82, arte: (p) => { fondo(p, 'cielo-rojo', { x0: -1.88, x1: 1.88, h: 1.76 }); cerro(p, [[-1.9, 0.86], [-0.6, 1.02], [0.7, 0.92], [1.9, 1.06]], '#4a3a34'); for (const [x, h] of [[-1.66, 1.4], [-1.38, 1.24], [1.38, 1.26], [1.68, 1.44]]) p.rec([['M', x - 0.02, 0.3], ['Q', x - 0.14, 0.7, x, h], ['Q', x + 0.14, 0.7, x + 0.02, 0.3], ['Z']], '#26302a', 0.01); p.caja(-1.88, 0, 3.76, 0.66, '#b3a184', 0.012, { mat: 'cal', ancho: 0.85 }); p.caja(-1.9, 0.64, 3.8, 0.05, '#cdb88e', 0.01); p.aguada('#1a0a0a', 14, 0.32); } });
  P.capa('tablado', -0.36, { ancho: 1.04, alto: 1.3, arte: (p) => { p.caja(-1.02, 0, 2.04, 0.4, MAD, 0.012); for (let x = -0.98; x < 1.0; x += 0.14) p.caja(x, 0.02, 0.125, 0.35, MAD2, 0.005); p.caja(-1.04, 0.38, 2.08, 0.05, '#8b6238', 0.012); for (let i = 0; i < 4; i++) p.caja(-0.86, i * 0.095, 0.44, 0.09, i % 2 ? '#8b6238' : '#6b462a', 0.008); for (const s of [-1, 1]) p.caja(s * 0.98 - 0.03, 0.4, 0.06, 0.34, MAD, 0.006); p.raya([[-1.0, 0.7], [-0.9, 0.7]], MAD, 0.02); p.lamina('garrote', 0.42, 0.43, 0.82, { s: 0.014 }); } });
  P.solapa('lona', 'tabladoD', [0.1, 0.74, 0.44, 1.27], 'der', 'garrote', { abre: 1.95, arte: (p) => { p.caja(0, 0, 0.64, 0.83, '#15131a', 0, { mat: 'lana', ancho: 0.5 }); for (let i = 0; i < 6; i++) p.raya([[0.06 + i * 0.105, 0.02], [0.07 + i * 0.1, 0.81]], 'rgba(120,115,130,.22)', 0.014); etiqueta(p, 0.32, 0.36); } });
  P.solapa('plano', 'pagI', [-1.66, -0.8, -0.52, 0.12], 'izq', 'bartual', { abre: 2.5, alza: 0.03, arte: (p) => { p.caja(0, 0, 0.86, 0.64, '#a98a5c', 0); p.raya([[0.04, 0.04], [0.82, 0.04], [0.82, 0.6], [0.04, 0.6], [0.04, 0.04]], '#4a3a28', 0.01); p.letra('PATENTE', 0.43, 0.42, 0.11, '#2a1d14', { peso: 'bold' }); p.letra('1884', 0.43, 0.31, 0.08, '#2a1d14', { peso: 'italic' }); etiqueta(p, 0.43, 0.1); } });
  P.levanta('sentencia', { x: 1.52, z: 0.8, w: 0.62, alto: 0.66, gesto: 'juicio', arte: (p) => { p.caja(-0.3, 0, 0.6, 0.65, '#efe6cf', 0); p.letra('CONSEJO', 0, 0.54, 0.075, '#2a1510', { peso: 'bold' }); p.letra('DE GUERRA', 0, 0.46, 0.075, '#2a1510', { peso: 'bold' }); for (let i = 0; i < 4; i++) p.raya([[-0.23, 0.39 - i * 0.04], [0.23 - (i % 2) * 0.08, 0.39 - i * 0.04]], '#8d8370', 0.007); p.gira(0, 0.13, 0.1, (q) => { q.raya([[-0.25, -0.035], [0.25, -0.035], [0.25, 0.085], [-0.25, 0.085], [-0.25, -0.035]], ROJO, 0.01); q.letra('MUERTE', 0, -0.01, 0.1, ROJO, { peso: 'bold', ancho: 0.42 }); }); } });
  P.levanta('viuda', { x: 0.72, z: 0.62, w: 0.42, alto: 0.7, gesto: 'indulto', arte: (p) => p.lamina('viuda86', 0, 0.004, 0.67, { s: 0.01, tinta: 0.92 }) });
  P.tirador('juicio', { lado: 1, z: 1.04, largo: 0.42 }); P.tirador('indulto', { lado: 1, z: 0.42, largo: 0.42 });
  P.gesto('bartual', { modo: 'abrir', titulo: 'El inventor', foco: [-1.2, 0, 0.2], es: 'Manuel Bartual. Delineante. Había *patentado* un molino de viento que servía para sacar agua.' });
  P.sobresalto('verdugo', { w: 1.3, alto: 1.74, arte: (p) => p.lamina('verdugo', 0, 0.01, 1.7), texto: 'Alguien espera junto al tablado.' });
  P.gesto('juicio', { modo: 'tirar', titulo: 'El consejo de guerra', foco: [1.4, 0.3, 0.6], es: 'Admite que estuvo allí y que dio el alto. Pero *niega* haber disparado. Nadie logra probarlo. Lo condenan a muerte.' });
  P.gesto('indulto', { modo: 'tirar', titulo: 'La viuda', foco: [0.7, 0.4, 0.4], es: 'Piden clemencia el Ayuntamiento, la prensa, el clero. Y hasta la *viuda* del general. No sirve de nada.' });
  P.gesto('garrote', { modo: 'abrir', titulo: 'El patíbulo', foco: [0.4, 0.8, -0.2], es: 'Los carpinteros se *niegan* a levantar el patíbulo. Lo tienen que hacer los del Ejército. Tres de marzo, por la tarde. Garrote vil.' });
  P.es = 'Antes de que amanezca, el fuerte está vacío. Unos huyen a Orán. Otros vuelven a su casa. Y a uno lo *detienen*.';
  P.titulo = 'El único'; return P;
}
export const caso = {
  id: 'sanjulian', titulo: 'El fuerte de San Julián', fecha: '1886', sello: 'Nunca se probó', lema: 'Una voz gritó fuego', pliegos: [fuerte, descarga, patibulo],
  cierre: { sabe: 'El general Fajardo murió de sus heridas, y a Manuel Bartual lo ejecutaron el 3 de marzo de 1886.', duda: 'Quién disparó. A Bartual no se le pudo probar.' },
  ficha: {
    documentado: ['En la madrugada del 10 de enero de 1886 un grupo republicano tomó el castillo de San Julián y encerró a la guarnición. Ningún otro castillo se sumó.', 'Esa noche el gobernador militar, Luis Fajardo Izquierdo, subió con tropas y se adelantó a exigir que abrieran. Lo hirieron de gravedad y murió el 28 de enero.', 'Manuel Bartual Verdejo, nacido en Bicorp en 1844, delineante, había patentado en 1884 un molino de viento. En el consejo de guerra admitió haber participado y haber dado el alto, y negó haber disparado. No se pudo probar.', 'Pidieron su indulto el Ayuntamiento, el Círculo Mercantil, la prensa, el clero y la viuda de Fajardo. Fue ejecutado a garrote el 3 de marzo de 1886 frente al cementerio de Los Remedios. A otro condenado a muerte le conmutaron la pena.', 'Los carpinteros civiles rechazaron hacer el cadalso. Lo levantaron los de la Comandancia de Ingenieros.'],
    dudoso: ['Cuántos entraron: de 25 a 30 hombres, según Wikipedia; 40, según el periódico La Paz, que cita Salmerón.', 'Cómo entraron: Francisco J. Salmerón y Ricardo Montes hablan de un sargento que les facilitó el paso.', 'Los cañonazos: al amanecer, según Wikipedia; después de herir a Fajardo, según Salmerón.', 'La herida: Wikipedia habla de cuatro impactos; Salmerón, de la pierna izquierda, y dice que los médicos vieron como solución la amputación. No hemos podido confirmar cómo se hizo.', 'La hora de la ejecución: las cuatro o las cinco de la tarde.', 'Quién disparó: ninguna de las fuentes consultadas da un nombre. De Bartual no se pudo probar.'],
    imaginado: ['Los sustos, las sombras y las figuras que saltan: son de adorno y no representan a nadie. Las ilustraciones se generaron con Gemini a partir de descripciones, sin usar retratos.', 'El dibujo del fuerte, su puerta y sus aspilleras, que no copian las reales.', 'El plano del molino es un esquema nuestro.', 'El patíbulo. Ni las heridas ni la ejecución se dibujan.'],
    fuentes: [['Manuel Bartual Verdejo, Wikipedia', 'https://es.wikipedia.org/wiki/Manuel_Bartual_Verdejo'], ['Francisco J. Salmerón, Antonete Gálvez y las sublevaciones republicanas. Andelma, Dialnet (PDF)', 'https://dialnet.unirioja.es/descarga/articulo/6535331.pdf'], ['Castillo de San Julián, Wikipedia', 'https://es.wikipedia.org/wiki/Castillo_de_San_Juli%C3%A1n'], ['Ricardo Montes, Lucha por la supervivencia: motines, huelgas y manifestaciones en la Región de Murcia (PDF)', 'https://www.ricardomontes.es/app/download/12520326/LibroMotines.pdf']],
  },
};
