// La muerte de El Chipé, 19 de julio de 1936. Las fuentes se contradicen y aquí se dice. Ni el cuerpo ni el arrastre se dibujan.
import { Pliego, impreso, letrero, etiqueta } from '../pliego.js';
import { hoja } from '../papel.js';
import { hombre, guardia } from '../figuras.js';
import { acecho, mancha, navaja, revolver, fogonazo, muchedumbre, ROJO, NEGRO } from '../horror.js';
import { N, LUZ, MAD, MAD2, cristales, balcon, tejado, vecina, cerro, nube, castillo, farola, adoquin, portezuela, diario, cal } from '../decorado.js';

export function domingo() {
  const P = Pliego('domingo');
  P.pag.izq = (p) => { hoja(p); adoquin(p, -2.02, 0, -0.62, 0.62); impreso(p, -2.12, 'Domingo, 19 de julio', '1936', 'La guerra civil acaba de empezar. En las calles de Cartagena hay miedo, armas y rumores.'); };
  P.pag.der = (p) => { hoja(p); adoquin(p, 0, 1.98, -0.62, 0.62); p.letra('Balcones Azules', 0.24, -0.85, 0.085, '#4a1f1a', { peso: 'bold', al: 'left' }); p.parrafo('Una calle al pie del Molinete.', 0.24, -0.96, 1.2, 0.055); };
  P.capa('ciudad', -0.86, { ancho: 1.9, alto: 1.86, arte: (p) => { for (const [x, y] of [[-1.35, 1.6], [0.7, 1.66]]) p.raya([[x, y], [x, 1.1]], '#8a4a3a', 0.028); nube(p, -1.35, 1.57, 1.2, '#8a4a3a'); nube(p, 0.7, 1.63, 1.2, '#6d3830'); cerro(p, [[-1.9, 0.95], [-1.0, 1.2], [0, 1.12], [1.1, 1.26], [1.9, 0.95]], '#4d3a34'); castillo(p, -0.55, 1.1, 0.7, '#6d5a4e'); vecina(p, -1.88, -1.25, 0.95, '#7a5a4c', 1); vecina(p, 1.22, 1.88, 0.98, '#5e5a60', 2); p.aguada('#2a0d0c', 14, 0.3); } });
  letrero(P, 'LA MUERTE DE', 'EL CHIPÉ', '1936', 0.6);
  P.capa('calle', -0.3, { ancho: 1.14, alto: 1.42, arte: (p) => {
    cal(p, -1.12, 0, 1.24, '#9c7a5c', '#5f4d40'); cal(p, 0, 1.12, 1.3, '#7d6a5e', '#4d4038'); tejado(p, -1.1, 0, 1.24, 0.09, '#6a3b2e'); tejado(p, 0.02, 1.1, 1.3, 0.09, '#5a3328');
    for (const x of [-0.98, -0.42, 0.18, 0.74]) { const y = 0.76; p.caja(x - 0.03, y - 0.02, 0.27, 0.38, '#cbbb9b', 0.007); cristales(p, x, y, 0.21, 0.34, N[0], 2, 4); p.caja(x - 0.06, y - 0.045, 0.33, 0.026, '#2f6fa8', 0.008); for (let i = 0; i <= 8; i++) p.raya([[x - 0.05 + i * 0.039, y - 0.02], [x - 0.05 + i * 0.039, y + 0.12]], '#2f6fa8', 0.009); p.raya([[x - 0.055, y + 0.12], [x + 0.265, y + 0.12]], '#2f6fa8', 0.013); }
    p.caja(-0.96, 0, 0.52, 0.58, '#5f4d40', 0.008); p.caja(-0.92, 0, 0.44, 0.54, '#b9742c', 0.004, { luz: 0.7 }); p.en(-0.7, 0.003, 0.5, (q) => { hombre(q, { traje: '#15121a', pantalon: '#15121a', piel: '#1d1820', pelo: '#100d12', camisa: '#15121a', gorra: '#100d12', brazos: [[[-0.16, 0.66], [-0.09, 0.52]], [[0.18, 0.68], [0.09, 0.53]]] }); }); p.caja(-0.93, 0.585, 0.46, 0.1, '#2a1a12', 0.006); p.letra('TABERNA', -0.7, 0.61, 0.06, '#e7c069', { peso: 'bold' });
    p.arco(0.62, 0, 0.36, 0.52, '#4d4038', 0.008); p.arco(0.66, 0, 0.28, 0.48, NEGRO, 0.004); p.caja(0.02, 0.6, 0.32, 0.11, '#27435c', 0.006); p.letra('BALCONES', 0.18, 0.665, 0.032, '#efe6d0', { peso: 'bold' }); p.letra('AZULES', 0.18, 0.62, 0.032, '#efe6d0', { peso: 'bold' }); } });
  P.solapa('puerta', 'calleI', [-0.92, -0.48, 0, 0.54], 'izq', 'quien', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.44, 0.54)); etiqueta(p, 0.24, 0.28); } });
  P.embiste('maton', 'calle', { x: 0.62, w: 0.98, alto: 1.4, de: -0.05, a: 0.5, desde: 0.3, gesto: 'navaja', sube: 0.6, arte: (p) => p.lamina('navaja', 0.62, 0.004, 1.36) });
  P.fig('mozo1', 'calle', { x: -0.36, w: 0.26, alto: 0.6, a: 0.42, sube: 0.25, arte: (p) => p.en(-0.36, 0.004, 0.56, (q) => hombre(q, { traje: '#7a6a52', pantalon: '#3a3a48', pelo: '#2a2019', camisa: '#e6dcc8' })) });
  P.fig('mozo2', 'calle', { x: -0.15, w: 0.25, alto: 0.6, a: 0.58, sube: 0.25, arte: (p) => p.en(-0.15, 0.004, 0.55, (q) => hombre(q, { traje: '#4a5566', pantalon: '#4a4038', pelo: '#4a3020', camisa: '#e6dcc8' })) });
  P.plana('garrote', { x: -1.5, z: 0.36, w: 0.8, d: 0.2, alza: 0.02, gesto: 'palo', corre: (v) => [0.42 * v, 0.02 * v], gira: (v) => 0.5 * v, arte: (p) => { p.rec([['M', -0.38, -0.02], ['Q', 0, -0.045, 0.34, -0.06], ['Q', 0.4, 0, 0.34, 0.06], ['Q', 0, 0.03, -0.38, 0.022], ['Z']], '#7a5534', 0.012); for (const x of [-0.1, 0.12, 0.26]) p.disco(x, 0.0, 0.016, 0.012, '#4a3020', 0.003); etiqueta(p, -0.12, -0.045, 'DESLIZAR →', 0.4); } });
  P.levanta('guardias', { x: -1.42, z: 0.72, w: 0.9, alto: 0.6, gesto: 'palo', oculta: true, arte: (p) => { for (const x of [-0.22, 0.22]) p.en(x, 0.004, 0.55, (q) => hombre(q, { traje: '#27324a', pantalon: '#27324a', gorra: '#27324a', camisa: '#27324a', bigote: x < 0 })); } });
  P.tirador('navaja', { lado: 1, z: 0.98, largo: 0.42 });
  P.gesto('quien', { modo: 'abrir', titulo: 'Quién era', foco: [-0.7, 0.4, 0], es: 'Juan Vicente Fernández, *El Chipé*. Estibador, matón y proxeneta en el Molinete. En mil novecientos dieciocho había matado a su cuñado.' });
  P.gesto('navaja', { modo: 'tirar', susto: 'golpe', titulo: 'La navaja', foco: [0.4, 0.7, 0], es: 'En la calle Balcones Azules saca la *navaja*. Apuñala a dos jóvenes socialistas.' });
  P.gesto('palo', { modo: 'deslizar', titulo: 'Un palo', foco: [-1.3, 0.1, 0.4], es: 'Un hombre sale de una taberna y lo golpea con un *palo*. Dos guardias de Asalto lo detienen.' });
  P.es = 'Diecinueve de julio de mil novecientos treinta y seis. Es domingo. La guerra acaba de empezar. Y en Cartagena, la gente está en la *calle*.';
  P.titulo = 'Domingo, 19 de julio'; return P;
}

export function cerco() {
  const P = Pliego('cerco');
  P.pag.izq = (p) => { hoja(p); adoquin(p, -2.02, 0, -0.62, 0.62); impreso(p, -2.12, 'El cerco', 'Subida de San Diego', 'La comisaría se queda pequeña. Fuera, cada vez hay más gente. Y todos preguntan por el mismo hombre.'); };
  P.pag.der = (p) => { hoja(p); adoquin(p, 0, 1.98, -0.62, 0.62); p.letra('¿Cuántos eran?', 0.24, -0.88, 0.09, '#7a1d1a', { peso: 'italic bold', al: 'left' }); p.parrafo('Trescientos. Más de mil. Dos mil. Depende de quién lo cuente.', 0.24, -0.99, 1.2, 0.055); };
  P.capa('casas', -0.9, { ancho: 1.86, alto: 1.7, arte: (p) => { p.raya([[1.0, 1.55], [1.0, 1.0]], '#5a2a24', 0.028); nube(p, 1.0, 1.5, 1.1, '#5a2a24'); vecina(p, -1.84, -1.1, 1.15, '#5e4a44', 1); vecina(p, 1.1, 1.84, 1.1, '#4d4a52', 2); cerro(p, [[-1.12, 0.9], [-0.4, 1.3], [0.4, 1.32], [1.12, 0.9]], '#3d2d2a'); p.aguada('#1a0808', 14, 0.35); } });
  P.capa('comisaria', -0.42, { ancho: 1.02, alto: 1.4, arte: (p) => {
    p.caja(-1.0, 0, 2.0, 1.28, '#8a7f70', 0.014); p.aguada('#3a2420', 12, 0.3); for (let y = 0.02; y < 0.5; y += 0.1) p.raya([[-1.0, y], [1.0, y]], 'rgba(20,12,10,.35)', 0.007); p.caja(-1.02, 0.55, 2.04, 0.035, '#b9ad98', 0.01); p.caja(-1.02, 1.26, 2.04, 0.06, '#b9ad98', 0.012);
    for (const x of [-0.86, -0.42, 0.24, 0.68]) balcon(p, x, 0.72, 0.17, 0.34, x === 0.24 ? '#d99a3f' : N[0], x === 0.24 ? 0.8 : 0); p.caja(-0.5, 1.12, 1.0, 0.11, '#27324a', 0.01); p.letra('COMISARÍA', 0, 1.14, 0.08, '#efe6d0', { peso: 'bold' });
    p.arco(0.24, 0, 0.5, 0.54, '#b9ad98', 0.01); p.arco(0.28, 0, 0.42, 0.5, '#c9873a', 0.004, { luz: 0.75 }); for (const [x, o] of [[0.38, 0], [0.49, 1], [0.6, 0]]) p.en(x, 0.003, 0.42, (q) => hombre(q, o ? { espalda: true, traje: NEGRO, pantalon: NEGRO, pelo: '#120f14' } : { espalda: true, traje: '#27324a', pantalon: '#27324a', gorra: '#27324a' }));
    for (const x of [-0.84, -0.42]) { p.arco(x, 0.06, 0.3, 0.42, '#1d1a20', 0.006); for (let i = 0; i < 5; i++) p.raya([[x + 0.03 + i * 0.06, 0.06], [x + 0.03 + i * 0.06, 0.44]], '#6d747c', 0.01); } } });
  P.solapa('portal', 'comisariaD', [0.28, 0.7, 0, 0.5], 'der', 'comisaria', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.42, 0.5, '#4a3826', '#35281c')); etiqueta(p, 0.22, 0.26); } });
  for (const s of [-1, 1]) P.embiste('masa' + (s < 0 ? 'I' : 'D'), 'comisaria', { x: s * 0.98, w: 1.7, alto: 0.96, de: 0.06, a: 0.46, desde: 0.25, gesto: 'multitud', sube: 0.4, toca: ['portal'], arte: (p) => muchedumbre(p, s < 0 ? -1.82 : 0.14, s < 0 ? -0.14 : 1.82, 0.5) });
  P.capa('frente', 0.3, { ancho: 1.72, alto: 0.44, desde: 0.5, arte: (p) => { for (const s of [-1, 1]) muchedumbre(p, s < 0 ? -1.7 : 0.52, s < 0 ? -0.52 : 1.7, 0.2, { filas: 1, brazos: 0 }); } });
  P.plana('coche', { x: -1.25, z: 0.76, w: 1.0, d: 0.42, alza: 0.03, gesto: 'coche', corre: (v) => [0.62 * v, 0], arte: (p) => { p.rec([['M', -0.48, -0.1], ['L', -0.48, 0.03], ['Q', -0.46, 0.07, -0.38, 0.07], ['L', -0.3, 0.19], ['L', 0.08, 0.19], ['L', 0.16, 0.06], ['L', 0.42, 0.04], ['Q', 0.48, 0.02, 0.48, -0.1], ['Z']], '#23262e', 0.014); p.rec([[-0.33, 0.07], [-0.27, 0.16], [-0.11, 0.16], [-0.11, 0.07]], '#c9b98a', 0.005); p.rec([[-0.08, 0.07], [-0.08, 0.16], [0.06, 0.16], [0.12, 0.07]], '#c9b98a', 0.005); p.disco(-0.2, 0.105, 0.024, 0.03, NEGRO, 0.002); p.disco(0.0, 0.105, 0.024, 0.03, NEGRO, 0.002); for (const x of [-0.29, 0.3]) { p.disco(x, -0.1, 0.085, 0.085, '#121014', 0.008); p.disco(x, -0.1, 0.045, 0.045, '#8a8f96', 0.004); } p.disco(0.455, -0.01, 0.028, 0.032, LUZ, 0.004, { luz: 1 }); etiqueta(p, 0.0, -0.075, 'DESLIZAR →', 0.38); } });
  P.tirador('multitud', { lado: 1, z: 1.0, largo: 0.42 });
  P.gesto('comisaria', { modo: 'abrir', titulo: 'La comisaría', foco: [0.5, 0.4, -0.1], es: 'Se lo llevan a la comisaría de la subida de San Diego. La noticia *corre* por toda la ciudad.' });
  P.gesto('multitud', { modo: 'tirar', susto: 'turba', titulo: 'La multitud', foco: [0, 0.5, 0.1], es: 'La gente rodea la comisaría. Unos hablan de trescientas personas. Otros, de *dos mil*. Todos quieren al Chipé.' });
  P.sobresalto('jauria', { x: -1.13, w: 2.1, alto: 1.12, antes: 'turba', arte: (p) => p.lamina('turba', 0, 0, 1.06, { ancho: 2.06 }), texto: 'Ya no se distinguen las caras. Solo el ruido.' });
  P.gesto('coche', { modo: 'deslizar', titulo: 'El coche', foco: [-0.8, 0, 0.7], es: 'Un concejal intenta trasladarlo en coche a la cárcel de San Antón. No llegan. La multitud les *cierra* el paso.' });
  P.es = 'El Chipé ya está detenido. Podría haber terminado *ahí*. Pero fuera empieza a juntarse gente.';
  P.titulo = 'El cerco'; return P;
}

export function linchamiento() {
  const P = Pliego('linchamiento');
  P.pag.izq = (p) => { hoja(p); impreso(p, -2.12, 'Después del disparo', 'Lo que nadie detuvo', 'Los relatos no coinciden en quién disparó ni en por qué. Sí coinciden en lo que vino luego.');
    p.caja(-1.96, -0.52, 1.5, 0.92, '#b9a67e', 0.006); const calles = [[-1.9, 0.3], [-1.55, 0.28], [-1.3, 0.05], [-1.1, 0.0], [-0.95, -0.2], [-0.7, -0.24], [-0.55, -0.44]]; for (let i = 0; i < 26; i++) { const x = -1.9 + p.az() * 1.3, y = -0.48 + p.az() * 0.76; p.caja(x, y, 0.07 + p.az() * 0.07, 0.05 + p.az() * 0.05, '#a08c66', 0.003); } p.raya(calles, '#efe6d0', 0.07); p.raya(calles, ROJO, 0.034); for (const [x, y] of [calles[0], calles[2], calles[4], calles[6]]) p.disco(x, y, 0.032, 0.03, ROJO, 0.004); };
  P.pag.der = (p) => { hoja(p); p.letra('Los Remedios', 1.06, -1.05, 0.11, '#4a1f1a', { peso: 'italic bold' }); };
  P.capa('calle', -0.55, { ancho: 1.7, alto: 1.5, arte: (p) => { vecina(p, -1.68, -0.86, 1.2, '#8a5a4c', 1); vecina(p, -0.86, 0.02, 1.32, '#a0604f', 0); vecina(p, 0.02, 0.88, 1.26, '#86585a', 2); vecina(p, 0.88, 1.68, 1.18, '#956450', 1); p.aguada('#140607', 16, 0.2); muchedumbre(p, -1.66, 1.66, 0.3, { filas: 3, brazos: 0.3 }); } });
  P.embiste('mano', 'calle', { x: 0.72, w: 1.34, y: 0.3, alto: 0.92, de: 0.05, a: 0.4, desde: 0.3, gesto: 'disparo', sube: 0.6, arte: (p) => { p.rec([['M', 1.38, 0.32], ['L', 1.38, 0.62], ['Q', 1.1, 0.7, 0.93, 0.76], ['L', 0.9, 0.6], ['Q', 1.1, 0.46, 1.2, 0.32], ['Z']], NEGRO, 0.012); p.en(0.87, 0.7, 0.72, (q) => revolver(q), -1); p.rec([['M', 0.98, 0.76], ['Q', 0.87, 0.77, 0.84, 0.7], ['Q', 0.85, 0.58, 0.92, 0.54], ['L', 1.0, 0.56], ['Z']], '#2a2430', 0.008); for (let i = 0; i < 4; i++) p.raya([[0.85 + i * 0.008, 0.7 - i * 0.04], [0.95, 0.71 - i * 0.04]], '#0c0a0f', 0.008); p.en(0, 0, 1, (q) => fogonazo(q, 0.24, 0.81, 0.16)); } });
  const tapa = (p, d) => { p.caja(0, 0, 0.77, 0.96, '#2a2119', 0); p.raya([[d ? 0 : 0.05, 0.05], [d ? 0.72 : 0.77, 0.05], [d ? 0.72 : 0.77, 0.91], [d ? 0 : 0.05, 0.91]], '#a67c3f', 0.012); p.raya(d ? [[0.72, 0.05], [0.72, 0.91]] : [[0.05, 0.05], [0.05, 0.91]], '#a67c3f', 0.012); p.letra(d ? 'RECORRIDO' : 'EL', d ? 0.345 : 0.385, 0.52, d ? 0.1 : 0.13, '#e7c069', { peso: 'bold', ancho: 0.62 }); if (d) etiqueta(p, 0.36, 0.2); };
  P.solapa('planoI', 'pagI', [-1.98, -1.212, -0.54, 0.42], 'izq', 'calles', { abre: 2.0, alza: 0.02, sigue: ['planoD'], arte: (p) => tapa(p, false) }).solapa('planoD', 'pagI', [-1.208, -0.44, -0.54, 0.42], 'der', 'calles', { abre: 2.0, alza: 0.02, arte: (p) => tapa(p, true) });
  P.levanta('prensa', { x: 1.06, z: 0.94, w: 1.1, alto: 0.46, gesto: 'prensa', arte: (p) => p.en(-0.54, 0, 1, (q) => diario(q, 1.08, 0.45, 'LA TIERRA', 'El suceso del domingo', '21 de julio de 1936')) });
  P.tirador('disparo', { lado: 1, z: 0.62, largo: 0.42 }); P.tirador('prensa', { lado: 1, z: 1.06, largo: 0.42 });
  // la terraza: el gancho, la soga mojada y el velador con los helados a medias. El cuerpo no se dibuja
  P.embiste('garfio', 'calle', { x: -1.0, w: 0.72, alto: 1.3, de: -0.05, a: 0.11, desde: 0.15, gesto: 'gancho', sube: 0.7, arte: (p) => { const filtro = 'brightness(.62) contrast(1.2) saturate(1.3)'; p.lamina('gancho', -1.0, 0.42, 0.88, { corta: [0, 1, 0, 0.575], filtro }); p.lamina('gancho', -1.0, 0.004, 0.5, { corta: [0, 1, 0.6, 1], filtro }); } });
  P.tirador('gancho', { lado: 1, z: 0.28 });
  P.gesto('disparo', { modo: 'tirar', susto: 'disparo', titulo: 'El disparo', foco: [0.5, 0.7, 0], es: 'Suena un disparo. Le da en la cabeza. Un periódico escribe que hizo un gesto de *huir*. Otros relatos lo cuentan de otra manera.' });
  P.gesto('calles', { modo: 'abrir', titulo: 'El recorrido', foco: [-1.2, 0, 0.2], es: 'Arrastran su cuerpo por media ciudad. La plaza de España. La calle del Carmen. La calle *Mayor*. Y al final, el puerto.' });
  P.gesto('gancho', { modo: 'tirar', titulo: 'La terraza', foco: [-1.0, 0.6, -0.4], es: 'Lo tiran al agua. Lo sacan. Y lo llevan, chorreando, a una terraza del muelle donde la gente tomaba helados. Allí lo cuelgan de un *gancho*. Después lo rocían con gasolina. No arde.' });
  P.gesto('prensa', { modo: 'tirar', titulo: 'Lo que se escribió', foco: [1.1, 0.2, 0.8], es: 'Lo entierran en Los Remedios. Era un hombre violento. Pero nunca llegó ante un *juez*.' });
  P.es = 'Rodean el coche. Alguien levanta un *arma*.';
  P.titulo = 'Después del disparo'; return P;
}
export const caso = {
  id: 'chipe', titulo: 'La muerte de El Chipé', fecha: '1936', sello: 'Nunca tuvo juicio', lema: 'Una ciudad contra un hombre', pliegos: [domingo, cerco, linchamiento],
  ficha: {
    documentado: ['El agua del puerto, la terraza del Paseo del Muelle, el gancho y la gasolina, según el estudio de Pedro María Egea Bruno. El local se llamaba La Palma Valenciana.', 'Juan Vicente Fernández, El Chipé, estibador del puerto y matón del Molinete, murió el 19 de julio de 1936, después de apuñalar a dos miembros de las Juventudes Socialistas en la calle Balcones Azules.', 'Lo detuvieron dos cabos de la Guardia de Asalto y lo llevaron a la comisaría de la subida de San Diego.', 'Una multitud rodeó el coche en que lo trasladaban a la cárcel de San Antón. Recibió un disparo en la cabeza, arrastraron el cuerpo por la ciudad y lo enterraron en Los Remedios.', 'En 1918 había matado a su cuñado. Según los estudios consultados, porque maltrataba a su hermana. En los años treinta hacía de matón para la derecha local.'],
    dudoso: ['Cuánta gente había: las fuentes van de unas 300 personas a unas 2.000.', 'Por qué dispararon. El periódico La Tierra escribió que El Chipé hizo un movimiento como para huir. Otros relatos no lo recogen así.', 'Su edad también cambia de unas fuentes a otras.'],
    imaginado: ['Los sustos sin voz y las figuras que saltan: son de adorno y no representan a nadie. Las ilustraciones se generaron con Gemini a partir de descripciones, sin usar retratos.', 'Las fachadas, la taberna, la comisaría y el coche.', 'La portada del periódico: su titular es nuestro, no el original.', 'Las caras y la ropa. El trazado del plano es orientativo.', 'No se dibuja el cuerpo ni su recorrido.'],
    fuentes: [['Francisco Franco Fernández, sobre crimen y castigo en Cartagena. Archivo General de la Región de Murcia (PDF)', 'https://estaticoarchivo.carm.es/adjuntos/DOC24592011616_52_Murcia-crimenycastigo2009.pdf'], ['Pedro María Egea Bruno, Espacio, Tiempo y Forma, UNED (PDF)', 'https://revistas.uned.es/index.php/ETFV/article/download/1581/1463/4431'], ['Crónicas de un pueblo: muerte de Juan Vicente Fernández, El Chipé', 'https://dcct.es/cronicas-de-un-pueblo-muerte-de-juan-vicente-fernandez-el-chipe/'], ['El Chipé, Wikipedia', 'https://es.wikipedia.org/wiki/El_Chip%C3%A9']],
  },
};
