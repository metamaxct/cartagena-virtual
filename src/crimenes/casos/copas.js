// Las tres copas, playa de Nares (Mazarrón), enero de 1956. Los tres hermanos salieron de Cartagena. Sin sustos, sin cuerpos y sin contar cómo: hay tres muertes o desapariciones reales detrás.
import { Pliego, impreso, letrero, etiqueta } from '../pliego.js';
import { hoja } from '../papel.js';
import { dePie } from '../figuras.js';
import { MAD, cristales, vecina, cerro, adoquin, suelo, diario, cal, tejado, portezuela, fondo } from '../decorado.js';
const NOCHE = '#0a0d18', ARENA = '#a8946c';
const roca = (p, x, y, w, h, c = '#5a5148') => p.rec([['M', x - w / 2, y], ['Q', x - w * 0.52, y + h * 0.7, x - w * 0.22, y + h * 0.94], ['L', x + w * 0.24, y + h], ['Q', x + w * 0.5, y + h * 0.7, x + w / 2, y], ['Z']], c, 0.014, { mat: 'sillar', ancho: 1.1 });
const arena = (p, x0, x1) => { suelo(p, x0, x1, ARENA); for (let i = 0; i < 7; i++) p.raya([[x0 + 0.05, -0.5 + i * 0.17], [(x0 + x1) / 2, -0.46 + i * 0.17], [x1 - 0.05, -0.51 + i * 0.17]], 'rgba(70,55,35,.28)', 0.008); };

export function tren() {
  const P = Pliego('tren');
  P.pag.izq = (p) => { hoja(p, '#d6d0c2'); adoquin(p, -2.02, 0, -0.5, 0.62); impreso(p, -2.12, 'Tres hermanos', '10 de enero de 1956', 'Llegan a Cartagena sobre las once de la mañana. Vienen de Haro, al otro lado de España.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#d6d0c2'); adoquin(p, 0, 1.98, -0.5, 0.62); p.caja(1.3, -1.18, 0.7, 0.5, '#4a3a2c', 0.005); p.caja(1.34, -1.14, 0.62, 0.42, '#e6dcc4', 0.003); p.letra('Nos vamos', 1.65, -0.86, 0.09, '#2a2a44', { peso: 'italic' }); p.letra('de viaje.', 1.65, -0.96, 0.09, '#2a2a44', { peso: 'italic' }); p.letra('Muy lejos.', 1.65, -1.07, 0.09, '#2a2a44', { peso: 'italic' }); p.letra('¿A qué venís?', 0.24, -0.94, 0.12, '#3a3a52', { peso: 'italic bold', al: 'left' }); };
  P.capa('ciudad', -0.86, { ancho: 1.9, alto: 1.84, arte: (p) => { fondo(p, 'cielo-lluvia'); cerro(p, [[-1.9, 0.9], [-0.9, 1.12], [0.3, 1.0], [1.2, 1.2], [1.9, 0.96]], '#4a4a4e'); vecina(p, -1.88, -1.26, 1.0, '#7a736a', 1); vecina(p, 1.26, 1.88, 0.96, '#6a6c72', 2); p.aguada('#1c2230', 12, 0.3); } });
  P.capa('vagon', -0.32, { ancho: 1.2, alto: 1.16, arte: (p) => { // un vagón de madera, tan cerca que ocupa media página
    p.caja(-1.18, 0.16, 2.36, 0.88, '#5a3a2c', 0.012, { mat: 'tablones', ancho: 0.5 }); p.rec([['M', -1.19, 1.02], ['Q', 0, 1.16, 1.19, 1.02], ['Z']], '#3a3d44', 0.01); for (const x of [-0.86, -0.5, 0.5, 0.86]) { p.disco(x, 0.13, 0.13, 0.13, '#2a2a2e', 0.01); p.disco(x, 0.13, 0.05, 0.05, '#6a6a70', 0.004); } p.caja(-1.18, 0.14, 2.36, 0.05, '#22242a', 0.008); p.aguada('#12141c', 12, 0.3);
    p.caja(-1.08, 0.24, 1.0, 0.72, MAD, 0.01); p.caja(-1.04, 0.28, 0.92, 0.64, '#c98a35', 0.004, { luz: 0.6 }); [['el56', -0.82], ['ella56', -0.56], ['otra56', -0.3]].forEach(([n, x]) => p.lamina(n, x, 0.284, 0.6, { s: 0.01 }));
    cristales(p, 0.16, 0.52, 0.34, 0.36, '#8a93a0', 2, 1, 0.25); cristales(p, 0.66, 0.52, 0.34, 0.36, '#8a93a0', 2, 1, 0.25); } });
  P.solapa('portezuela', 'vagonI', [-1.04, -0.12, 0.28, 0.92], 'izq', 'quien', { abre: 1.95, arte: (p) => { p.caja(0, 0, 0.92, 0.64, '#6a4634', 0, { mat: 'tablones', ancho: 0.5 }); cristales(p, 0.08, 0.26, 0.32, 0.3, '#a8803c', 1, 1, 0.5); cristales(p, 0.52, 0.26, 0.32, 0.3, '#a8803c', 1, 1, 0.5); etiqueta(p, 0.46, 0.08); } });
  letrero(P, 'EL MISTERIO DE', 'LAS TRES COPAS', '1956', 0.6);
  P.solapa('baul', 'pagD', [1.3, 2.0, -1.18, -0.68], 'abajo', 'baul', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 0.7, 0.5, '#5a4030', 0); for (const x of [0.1, 0.58]) p.caja(x, 0, 0.05, 0.5, '#8a6a42', 0.006); p.caja(0.3, 0.36, 0.1, 0.09, '#c79a45', 0.006); etiqueta(p, 0.35, 0.13); } });
  P.levanta('pension', { x: 1.3, z: 0.56, w: 0.9, alto: 0.84, gesto: 'pension', arte: (q) => q.en(0, 0, 0.86, (p) => { p.caja(-0.48, 0, 0.96, 0.92, '#8d7f6c', 0.012, { mat: 'cal', ancho: 0.8 }); tejado(p, -0.49, 0.49, 0.86, 0.1, '#5a3328'); p.caja(-0.18, 0.62, 0.36, 0.12, '#2a3344', 0.006); p.letra('PENSIÓN', 0, 0.652, 0.07, '#efe0b8', { peso: 'bold' }); p.arco(-0.13, 0, 0.26, 0.52, '#2a1c16', 0.008); cristales(p, -0.42, 0.28, 0.22, 0.3, '#d8963a', 2, 2, 0.8); cristales(p, 0.2, 0.28, 0.22, 0.3, '#3a4152', 2, 2, 0.1); }) });
  P.tirador('pension', { lado: 1, z: 0.5 });
  P.gesto('quien', { modo: 'abrir', titulo: 'Quiénes son', foco: [-0.6, 0.6, 0], es: 'Julio, Luisa y Marina. Vienen de Haro, en La Rioja. Muy religiosos. Muy solos. Y *arruinados*.' });
  P.gesto('baul', { modo: 'abrir', titulo: 'El aviso', foco: [1.6, 0, 0.9], es: 'Antes de salir han mandado sus cosas a la familia. Con un aviso. Se van de viaje. Muy *lejos*.' });
  P.gesto('pension', { modo: 'tirar', titulo: 'La pensión', foco: [1.2, 0.5, 0.4], es: 'Duermen en una pensión modesta. Y salen a ver la costa. Cabo de Palos. *Mazarrón*.' });
  P.es = 'Cartagena, diez de enero de mil novecientos cincuenta y seis. De un tren bajan *tres* hermanos.';
  P.titulo = 'Tres hermanos'; return P;
}

export function taxi() {
  const P = Pliego('taxi');
  const camino = (p, a, b) => { p.caja(a, -0.62, b - a, 1.24, '#2a2a30', 0.004, { mat: 'cal', ancho: 0.8 }); p.caja(a, -0.36, b - a, 0.72, '#3d3b3e', 0.006); for (let x = a + 0.08; x < b - 0.1; x += 0.32) p.caja(x, -0.015, 0.17, 0.03, '#8a8576', 0.002); };
  P.pag.izq = (p) => { hoja(p, '#cfcabd'); camino(p, -2.02, 0); impreso(p, -2.12, 'El taxi', 'De Cartagena a Mazarrón', 'El taxista contará después aquel viaje: la noche cerrada, el silencio y tres pasajeros que no hablan.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#cfcabd'); camino(p, 0, 1.98); p.letra('No hable, por favor', 0.24, -0.94, 0.12, '#3a3a52', { peso: 'italic bold', al: 'left' }); };
  P.capa('costa', -0.86, { ancho: 1.9, alto: 1.84, arte: (p) => { fondo(p, 'cala-noche', { alza: 0.1 }); p.aguada('#0a0d18', 10, 0.26); } });
  P.capa('cuneta', -0.36, { ancho: 1.3, alto: 0.98, arte: (p) => {
    p.rec([['M', -1.28, 0], ['L', -1.28, 0.3], ['Q', -0.7, 0.46, 0, 0.3], ['Q', 0.6, 0.46, 1.28, 0.24], ['L', 1.28, 0], ['Z']], '#20222a', 0.012, { mat: 'sillar', ancho: 1.1 });
    p.lamina('taxi', -0.02, 0.02, 0.9, { ancho: 2.3, s: 0.014 }); } });
  // la luz de dentro: una ventanilla encendida que se apaga cuando la tapa la noche
  P.solapa('luz', 'cunetaD', [0.06, 0.5, 0.58, 0.82], 'abajo', 'luces', { abre: 2.6, arte: (p) => { p.caja(0, 0, 0.44, 0.24, '#e2a33e', 0, { luz: 1 }); [['el56', 0.1], ['ella56', 0.33]].forEach(([n, x]) => { p.x.save(); p.traza(p.x, [['M', 0, 0], ['L', 0.44, 0], ['L', 0.44, 0.24], ['L', 0, 0.24], ['Z']]); p.x.clip(); p.lamina(n, x, -0.54, 0.74, { s: 0, sombra: 0.7 }); p.x.restore(); }); etiqueta(p, 0.22, 0.08, 'APAGAR', 0.3); } });
  P.levanta('pareja', { x: -1.3, z: 0.62, w: 1.0, alto: 0.98, gesto: 'control', arte: (p) => { p.lamina('guardia', -0.2, 0.004, 0.95, { s: 0.012 }); p.lamina('taxista', 0.26, 0.004, 0.86, { s: 0.012 }); } });
  P.tirador('control', { lado: -1, z: 0.655, mete: 0.06 });
  P.levanta('marina', { x: 1.3, z: 0.66, w: 0.56, alto: 1.0, gesto: 'aqui', arte: (p) => p.lamina('otra56', 0, 0.004, 0.97, { s: 0.012 }) });
  P.tirador('aqui', { lado: 1, z: 0.66 });
  P.gesto('luces', { modo: 'abrir', titulo: 'Sin luces', foco: [0.3, 0.6, 0], es: 'Le piden al taxista que no hable. Y que apague las *luces* de dentro.' });
  P.gesto('control', { modo: 'tirar', titulo: 'El control', foco: [-1.2, 0.5, 0.5], es: 'Un control de la Guardia Civil los para. El taxista dice adónde van. Y Julio se lo *reprocha*.' });
  P.gesto('aqui', { modo: 'tirar', titulo: 'Es aquí', foco: [1.2, 0.5, 0.5], es: 'Al llegar a la playa, Marina baja sola. Al rato vuelve. Y dice: es *aquí*.' });
  P.es = 'La última noche, cogen un *taxi*.';
  P.titulo = 'El taxi'; return P;
}

export function playa() {
  const P = Pliego('playa');
  P.pag.izq = (p) => { hoja(p, '#dcd5c4'); arena(p, -2.02, 0); p.caja(-1.5, -0.42, 0.66, 0.4, '#e9e0c9', 0.005); p.lamina('gafas', -1.17, -0.38, 0.3, { ancho: 0.56, s: 0.006 }); impreso(p, -2.12, 'La playa de Nares', 'Mazarrón, enero de 1956', 'Un pescador da el aviso. Muy cerca hay una roca puesta como si fuera una mesa.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#dcd5c4'); arena(p, 0, 1.98); p.caja(0.24, -1.18, 0.82, 0.5, '#e9e0c9', 0.005); for (const [x, y, a] of [[0.4, -0.86, 0.12], [0.6, -0.83, -0.1], [0.82, -0.87, 0.06]]) p.gira(x, y, a, (q) => { q.caja(-0.13, -0.05, 0.27, 0.13, '#8fa07a', 0.005); q.letra('500', 0, -0.02, 0.06, '#3f5a45', { peso: 'bold' }); }); p.letra('1.700 pesetas', 0.65, -1.09, 0.09, '#2a2119', { peso: 'bold' });
    p.caja(1.34, -1.18, 0.66, 0.5, '#e9e0c9', 0.005); p.lamina('reloj', 1.67, -1.16, 0.45, { ancho: 0.62, s: 0.006 }); };
  P.capa('mar', -0.86, { ancho: 1.9, alto: 1.84, arte: (p) => { fondo(p, 'cala-alba', { alza: 0.06 }); p.aguada('#1c2230', 14, 0.42); } });
  P.capa('piedra', -0.3, { ancho: 1.14, alto: 1.2, arte: (p) => { roca(p, 0.36, 0, 1.44, 0.52); roca(p, -0.62, 0, 0.98, 0.34, '#4d463e'); p.lamina('copas', 0.38, 0.47, 0.66, { ancho: 0.98, s: 0.012 }); } });
  P.solapa('bruma', 'piedraD', [0.02, 0.8, 0.46, 1.16], 'der', 'copas', { abre: 2.0, arte: (p) => { p.rec([['M', 0, 0.02], ['Q', -0.0, 0.4, 0.04, 0.62], ['Q', 0.4, 0.76, 0.74, 0.62], ['Q', 0.8, 0.3, 0.77, 0.02], ['Z']], '#8f8c86', 0, { mat: 'cal', ancho: 0.7 }); p.letra('Sobre la roca', 0.39, 0.42, 0.1, '#2a2a30', { peso: 'italic bold' }); etiqueta(p, 0.39, 0.2); } });
  dePie(P, 'halla', 'piedra', 'pescador', { x: -0.62, w: 0.5, alto: 1.02, a: 0.34 });
  P.solapa('funda', 'pagI', [-1.5, -0.84, -0.42, -0.02], 'abajo', 'nombre', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 0.66, 0.4, '#d9cfb6', 0); p.letra('Sin nombre', 0.33, 0.24, 0.1, '#3a3a52', { peso: 'italic bold' }); etiqueta(p, 0.33, 0.06); } });
  P.solapa('cartera', 'pagD', [0.24, 1.06, -1.18, -0.68], 'abajo', 'dinero', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 0.82, 0.5, '#4a3226', 0); p.caja(0.03, 0.03, 0.76, 0.44, '#5a3e2e', 0.005); etiqueta(p, 0.41, 0.2); } });
  P.solapa('hora', 'pagD', [1.34, 2.0, -1.18, -0.68], 'abajo', 'reloj', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 0.66, 0.5, '#6d7480', 0); p.caja(0.03, 0.03, 0.6, 0.44, '#7d8490', 0.005); p.letra('La hora', 0.33, 0.31, 0.11, '#1c2230', { peso: 'italic bold' }); etiqueta(p, 0.33, 0.1); } });
  P.gesto('copas', { modo: 'abrir', titulo: 'Las copas', foco: [0.4, 0.7, 0], es: 'Sobre una roca, bien colocadas, hay *tres* copas. Dos tienen restos. La tercera, no.' });
  P.gesto('nombre', { modo: 'abrir', titulo: 'Sin nombre', foco: [-1.1, 0, 0.3], es: 'Las etiquetas de la ropa, arrancadas. La marca de la funda de las gafas, borrada. Como si nadie debiera saber quiénes *eran*.' });
  P.gesto('dinero', { modo: 'abrir', titulo: 'El dinero', foco: [0.65, 0, 0.9], es: 'Pero llevan encima mil setecientas pesetas. No parece un *robo*.' });
  P.gesto('reloj', { modo: 'abrir', titulo: 'El reloj', foco: [1.6, 0, 0.9], es: 'Y el reloj de Julio se ha parado a las diez menos *cuarto*.' });
  P.es = 'Playa de Nares, en Mazarrón. Un pescador los encuentra. A *dos*.';
  P.titulo = 'La playa de Nares'; return P;
}

export function marina() {
  const P = Pliego('marina');
  P.pag.izq = (p) => { hoja(p, '#cfcdc6'); arena(p, -2.02, 0); p.caja(-1.5, -0.48, 0.82, 0.6, '#e9e0c9', 0.005); p.letra('Un ritual', -1.09, -0.03, 0.1, '#3a3a52', { peso: 'italic bold' }); p.letra('Una secta', -1.09, -0.15, 0.1, '#3a3a52', { peso: 'italic bold' }); p.letra('Un barco', -1.09, -0.27, 0.1, '#3a3a52', { peso: 'italic bold' }); p.letra('sin pruebas', -1.09, -0.38, 0.07, '#7a1d1a', { peso: 'bold' }); impreso(p, -2.12, 'Falta Marina', 'Nadie la ha vuelto a ver', 'Se la busca en el agua y en tierra. Años más tarde aparecen unos restos, pero no se identifican.', 1.44); };
  P.pag.der = (p) => { hoja(p, '#cfcdc6'); arena(p, 0, 1.98); p.caja(0.9, -1.18, 1.1, 0.5, '#e9e0c9', 0.005); p.letra('Dos suicidios', 1.45, -0.84, 0.1, '#2a2119', { peso: 'bold' }); p.letra('y una desaparición', 1.45, -0.97, 0.1, '#2a2119', { peso: 'bold' }); p.letra('Caso cerrado', 1.45, -1.11, 0.075, '#7a1d1a', { peso: 'italic bold' }); };
  P.capa('mar', -0.86, { ancho: 1.9, alto: 1.84, arte: (p) => { fondo(p, 'cala-noche', { alza: 0.06, espejo: true }); p.aguada('#0a0d18', 10, 0.2); } });
  // en medio, el hueco de quien falta: la silueta de Marina, sin nada dentro
  P.capa('sala', -0.34, { ancho: 1.22, alto: 1.36, arte: (p) => {
    p.caja(-1.2, 0, 1.2, 1.3, '#b9b4a6', 0.012, { mat: 'cal', ancho: 0.8 }); p.lamina('otra56', -0.62, 0.02, 1.18, { s: 0, sombra: 1 }); p.letra('¿...?', -0.62, 0.62, 0.2, '#dfe3e4', { peso: 'italic bold' });
    p.caja(0.0, 0, 1.2, 1.32, '#4a2024', 0.012, { mat: 'lana', ancho: 0.8 }); p.caja(0.1, 0.24, 1.0, 0.84, '#c79a45', 0.012); p.caja(0.14, 0.28, 0.92, 0.76, '#dfe3e4', 0.004, { luz: 0.8 }); p.lamina('copas', 0.6, 0.34, 0.6, { ancho: 0.8, s: 0, tono: '#8a8d92', fuerza: 0.9 }); p.caja(0.14, 0.28, 0.92, 0.1, '#1a1a1e', 0); p.letra('EL CRIMEN DE MAZARRÓN', 0.6, 0.305, 0.058, '#f0e2bd', { peso: 'bold', ancho: 0.86 }); p.raya([[0.18, 0.33], [1.02, 0.33]], '#8a1a1c', 0.014); p.letra('CINE', 0.6, 1.16, 0.11, '#e7c069', { peso: 'bold' }); } });
  for (const [n, a, b, l] of [['telonI', 0.14, 0.595, 'izq'], ['telonD', 0.605, 1.06, 'der']]) P.solapa(n, 'salaD', [a, b, 0.28, 1.04], l, 'cine', { abre: 2.0, sigue: n === 'telonI' ? ['telonD'] : [], arte: (p) => { p.caja(0, 0, 0.455, 0.76, '#7a2024', 0, { mat: 'lana', ancho: 0.5 }); for (let i = 1; i < 6; i++) p.raya([[i * 0.076, 0], [i * 0.076, 0.76]], 'rgba(30,5,8,.5)', 0.016); if (l === 'der') etiqueta(p, 0.22, 0.34); } });
  P.levanta('buzo', { x: 1.6, z: 0.62, w: 0.54, alto: 1.0, gesto: 'buzos', arte: (p) => p.lamina('buzo', 0, 0.004, 0.97, { s: 0.012 }) });
  P.tirador('buzos', { lado: 1, z: 0.6 - 0.1 });
  P.solapa('noticia', 'pagI', [-1.5, -0.68, -0.48, 0.12], 'abajo', 'rumor', { abre: 2.5, alza: 0.02, arte: (p) => { diario(p, 0.82, 0.6, 'LA GENTE HABLA', 'DOS MUERTOS Y UNA MUJER', '¿Dónde está la tercera hermana?'); etiqueta(p, 0.41, 0.1); } });
  P.solapa('carpeta', 'pagD', [0.9, 2.0, -1.18, -0.68], 'abajo', 'cierre', { abre: 2.5, alza: 0.02, arte: (p) => { p.caja(0, 0, 1.1, 0.5, '#a98a5c', 0); p.caja(0.03, 0.03, 1.04, 0.44, '#b5976a', 0.004); p.letra('EXPEDIENTE', 0.55, 0.31, 0.11, '#3a2a1c', { peso: 'bold' }); etiqueta(p, 0.55, 0.1); } });
  P.gesto('buzos', { modo: 'tirar', titulo: 'Los buzos', foco: [1.3, 0.5, 0.4], es: 'La buscan los *buzos*. No la encuentran.' });
  P.gesto('rumor', { modo: 'abrir', titulo: 'Los rumores', foco: [-1.1, 0, 0.3], es: 'Y la gente empieza a hablar. De un ritual. De una secta. De un barco que se la llevó. Nada de eso se ha *probado*.' });
  P.gesto('cine', { modo: 'abrir', titulo: 'La película', foco: [0.6, 0.7, 0], es: 'Ocho años después, Fernando Fernán Gómez rueda una película inspirada en el caso. Iba a llamarse El crimen de Mazarrón. La *censura* le cambió el título.' });
  P.gesto('cierre', { modo: 'abrir', titulo: 'Caso cerrado', foco: [1.45, 0, 0.9], es: 'El caso se cerró como dos suicidios y una *desaparición*. Qué fue de Marina, nadie lo sabe.' });
  P.es = 'Falta *Marina*.';
  P.titulo = 'Falta Marina'; return P;
}
export const caso = {
  id: 'copas', titulo: 'Las tres copas', fecha: '1956', sello: 'Una desaparecida', lema: 'Dos en la arena y una que falta', pliegos: [tren, taxi, playa, marina],
  cierre: { sabe: 'En enero de 1956, dos hermanos aparecieron muertos en la playa de Nares, en Mazarrón. Se cerró como dos suicidios.', duda: 'Qué fue de Marina, la tercera hermana. Lo del ritual y la secta es solo un rumor.' },
  ficha: {
    documentado: ['Ocurrió en la playa de Nares, en Mazarrón. Los tres hermanos, Julio, Luisa y Marina, vinieron en tren desde Haro hasta Cartagena, se alojaron aquí y salieron de aquí en taxi.', 'Las tres copas sobre la roca, el dinero que no se tocó y la ropa sin etiquetas, según los artículos que citamos.', 'Marina no apareció. El caso se cerró como dos suicidios y una desaparición.', 'La película: El extraño viaje, de Fernando Fernán Gómez (1964). La censura no dejó que se llamara El crimen de Mazarrón.'],
    dudoso: ['El ritual, la secta, la herencia y la huida en barco: rumores de entonces. Nadie los ha probado.', 'El día exacto: unas fuentes sitúan el hallazgo el 14 de enero y otras el 15.', 'Las copas: una fuente dice que estaban vacías y otra que dos tenían restos.', 'La causa de las muertes: las fuentes no coinciden.', 'Dónde los dejó el taxi, y si unos restos hallados años después eran de Marina. No se identificaron.', 'Si Marina tuvo algo que ver. No hay ninguna prueba, y aquí no se la acusa.'],
    imaginado: ['El vagón, la pensión, el taxi y la playa: no hemos visto fotografías de aquellos días.', 'El aspecto de los tres hermanos, siempre de espaldas, y el de todas las personas. Las ilustraciones se generaron con Gemini a partir de descripciones, sin usar retratos.', 'Las frases escritas en los papeles y el periódico de la gente.', 'Este caso no tiene sustos: nos pareció lo correcto.'],
    fuentes: [['El enigma de las tres copas en Mazarrón, Murcia Plaza', 'https://murciaplaza.com/murciaplaza/el-enigma-de-las-3-copas-en-mazarron'], ['60 años de El extraño viaje, Haro Digital', 'https://harodigital.com/historias-de-haro/60-anos-de-el-extrano-viaje-la-pelicula-inspirada-en-el-crimen-de-las-tres-copas/'], ['La playa de Nares, Descubriendo Murcia', 'https://www.descubriendomurcia.com/la-playa-de-nares-el-crimen-de-mazarron-y-una-de-las-mejores-peliculas-espanolas-de-la-historia/'], ['Si estás pasando un mal momento, llama al 024: es gratis, confidencial y atiende a cualquier hora', 'https://www.sanidad.gob.es/linea024/home.htm']],
  },
};
