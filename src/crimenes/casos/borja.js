// La muerte del general Borja, 10 de junio de 1808. Las fuentes dan dos versiones y aquí se cuentan las dos. El cuerpo no se dibuja.
import { Pliego, impreso, letrero, etiqueta } from '../pliego.js';
import { hoja } from '../papel.js';
import { dePie } from '../figuras.js';
import { mancha, ROJO, NEGRO } from '../horror.js';
import { N, LUZ, MAD, MAD2, cristales, balcon, tejado, vecina, cerro, nube, castillo, adoquin, portezuela, cal, muralla } from '../decorado.js';

const mastil = (p, x, y, h, c = '#4a3a2c') => { p.raya([[x, y], [x, y + h]], c, 0.018); for (const [k, w] of [[0.45, 0.17], [0.7, 0.13], [0.88, 0.08]]) p.raya([[x - w, y + h * k], [x + w, y + h * k]], c, 0.011); for (const s of [-1, 1]) p.raya([[x + s * 0.2, y], [x, y + h * 0.92]], 'rgba(40,30,24,.55)', 0.005); };

export function acusado() {
  const P = Pliego('acusado');
  P.pag.izq = (p) => { hoja(p); adoquin(p, -2.02, 0, -0.62, 0.62); impreso(p, -2.12, 'El general', 'Cartagena, mayo de 1808', 'Francisco de Borja está al frente de la Marina en Cartagena desde 1798. Ahora su nombre va de boca en boca.', 1.44);
    p.caja(-1.62, -0.52, 0.78, 0.62, '#2a2420', 0.004); p.arco(-1.58, -0.5, 0.7, 0.58, '#8a6a44', 0.004); for (const x of [-1.42, -1.05]) p.lamina('fraile', x, -0.48, 0.44, { s: 0.008, tinta: 0.9, espejo: x > -1.2 }); p.raya([[-1.235, -0.06], [-1.235, -0.3]], '#1d1410', 0.018); p.raya([[-1.3, -0.13], [-1.17, -0.13]], '#1d1410', 0.018); };
  P.pag.der = (p) => { hoja(p); adoquin(p, 0, 1.98, -0.62, 0.62); p.letra('¿Traidor?', 0.24, -0.94, 0.14, '#7a1d1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('ciudad', -0.86, { ancho: 1.9, alto: 1.88, arte: (p) => { for (const [x, y] of [[-1.35, 1.6], [0.1, 1.72], [1.36, 1.62]]) p.raya([[x, y], [x, 1.0]], '#b9a88c', 0.028); nube(p, -1.35, 1.58, 1.2, '#d8c9ac'); nube(p, 0.1, 1.7, 1.0, '#e4d8c0'); nube(p, 1.36, 1.6, 1.1, '#c9b48e'); cerro(p, [[-1.9, 0.95], [-1.1, 1.18], [-0.2, 1.06], [0.7, 1.24], [1.9, 0.98]], '#8a8562'); castillo(p, 0.7, 1.2, 0.72, '#a89468'); vecina(p, -1.88, -1.16, 1.0, '#a5785c', 1); vecina(p, 1.14, 1.88, 0.98, '#9a8a70', 2); p.aguada('#5a3a20', 12, 0.26); } });
  letrero(P, 'LA MUERTE DEL', 'GENERAL BORJA', '1808', 0.6);
  P.capa('palacio', -0.34, { ancho: 1.14, alto: 1.46, arte: (p) => {
    cal(p, -1.1, 1.1, 1.28, '#b98a5e', '#7d6f5c'); p.caja(-1.14, 1.26, 2.28, 0.06, '#d8c6a0', 0.012); for (let x = -1.06; x < 1.1; x += 0.11) p.caja(x, 1.21, 0.05, 0.05, '#d8c6a0', 0.005); p.caja(-1.12, 0.585, 2.24, 0.035, '#d8c6a0', 0.009); p.aguada('#5a3018', 12, 0.24);
    p.caja(-0.88, 0.63, 0.56, 0.54, '#d8c6a0', 0.01); p.caja(-0.84, 0.66, 0.48, 0.48, '#d99a4a', 0.004, { luz: 0.7 }); p.lamina('general08', -0.6, 0.662, 0.46, { s: 0.01, tinta: 0.95 });
    balcon(p, -0.09, 0.66, 0.18, 0.42, N[0]); balcon(p, 0.36, 0.66, 0.18, 0.42, LUZ, 0.6); balcon(p, 0.76, 0.66, 0.18, 0.42, N[0]);
    for (const x of [-0.78, 0.6]) { p.caja(x, 0.12, 0.26, 0.34, '#d8c6a0', 0.008); p.caja(x + 0.03, 0.15, 0.2, 0.28, NEGRO, 0.004); for (let i = 1; i < 4; i++) p.raya([[x + 0.03 + i * 0.05, 0.15], [x + 0.03 + i * 0.05, 0.43]], '#4a4d55', 0.01); }
    p.caja(0.02, 0, 0.44, 0.54, '#d8c6a0', 0.01); p.arco(0.06, 0, 0.36, 0.5, MAD, 0.006); p.raya([[0.24, 0], [0.24, 0.5]], '#1d1410', 0.008); for (const x of [0.12, 0.2, 0.28, 0.36]) for (const y of [0.1, 0.2, 0.3]) p.disco(x, y, 0.012, 0.012, '#c79a45', 0.003); } });
  const post = (p, w, h, t) => { p.en(0, 0, 1, (q) => portezuela(q, w, h, '#4f6a5c', '#3d5448')); if (t) etiqueta(p, w / 2, h / 2 - 0.045, t, w * 0.98); };
  P.solapa('postI', 'palacioI', [-0.84, -0.603, 0.66, 1.14], 'izq', 'quien', { abre: 2.0, sigue: ['postD'], arte: (p) => post(p, 0.237, 0.48) }).solapa('postD', 'palacioI', [-0.597, -0.36, 0.66, 1.14], 'der', 'quien', { abre: 2.0, arte: (p) => post(p, 0.237, 0.48, 'ABRIR') });
  dePie(P, 'escolta', 'palacio', 'oficial08', { x: 0.82, w: 0.36, alto: 0.64, a: 0.42 });
  P.levanta('pasquin', { x: 1.42, z: 0.66, w: 0.66, alto: 0.72, gesto: 'pasquin', arte: (p) => { p.caja(-0.31, 0, 0.62, 0.7, '#e6d8b4', 0); p.raya([[-0.27, 0.05], [0.27, 0.05], [0.27, 0.65], [-0.27, 0.65], [-0.27, 0.05]], '#2a1510', 0.009); p.letra('AFRANCESADO', 0, 0.52, 0.09, ROJO, { peso: 'bold', ancho: 0.5 }); p.letra('amigo de Godoy', 0, 0.43, 0.056, '#2a1510', { peso: 'italic' }); for (let i = 0; i < 6; i++) p.raya([[-0.22, 0.36 - i * 0.045], [0.22 - (i % 3) * 0.05, 0.36 - i * 0.045]], '#6d5a40', 0.009); mancha(p, 0.17, 0.13, 0.055, ROJO, { gotas: 5 }); } });
  P.solapa('claustro', 'pagI', [-1.62, -0.84, -0.52, 0.1], 'izq', 'convento', { abre: 2.5, alza: 0.03, arte: (p) => { p.caja(0, 0, 0.78, 0.62, '#b3a182', 0, { mat: 'sillar', ancho: 0.6 }); p.arco(0.2, 0, 0.38, 0.46, '#5b3b26', 0.008); p.raya([[0.39, 0], [0.39, 0.45]], '#1d1410', 0.008); p.letra('SAN FRANCISCO', 0.39, 0.52, 0.06, '#2a1510', { peso: 'bold' }); etiqueta(p, 0.39, 0.14); } });
  P.tirador('pasquin', { lado: 1, z: 1.0, largo: 0.42 });
  P.gesto('quien', { modo: 'abrir', titulo: 'Quién era', foco: [-0.6, 0.8, 0], es: 'Francisco de Borja. Capitán general de la Armada. Nació aquí, y ha pasado de los *setenta* años.' });
  P.gesto('pasquin', { modo: 'tirar', titulo: 'Afrancesado', foco: [1.2, 0.3, 0.5], es: 'Dicen que es amigo de Godoy. Que está con los franceses. El veintidós de mayo lo *destituyen*.' });
  P.gesto('convento', { modo: 'abrir', titulo: 'El escondite', foco: [-1.2, 0, 0.2], es: 'Se refugia con los franciscanos. Después, en su casa. Alguien lo ayuda a cambiar de *sitio*.' });
  P.sobresalto('calle', { x: -1.13, w: 2.1, alto: 1.12, antes: 'turba', arte: (p) => p.lamina('turba08', 0, 0, 1.06, { ancho: 2.06 }), texto: 'Ya están en la calle. Y saben dónde vive.' });
  P.es = 'Mayo de mil ochocientos ocho. España se levanta contra Napoleón. Y en Cartagena, un hombre pasa de mandar a *esconderse*.';
  P.titulo = 'El general'; return P;
}

export function versiones() {
  const P = Pliego('versiones');
  P.pag.izq = (p) => { hoja(p); adoquin(p, -2.02, 0, -0.62, 0.62); impreso(p, -2.12, 'Dos maneras', '10 de junio de 1808', 'Las crónicas coinciden en el día y en el final. En el camino, no.', 1.44); };
  P.pag.der = (p) => { hoja(p); adoquin(p, 0, 1.98, -0.62, 0.62); p.letra('10 de junio', 0.24, -0.93, 0.12, '#4a1f1a', { peso: 'italic bold', al: 'left' }); };
  P.capa('cielo', -0.86, { ancho: 1.9, alto: 1.88, arte: (p) => { for (const [x, y] of [[-1.3, 1.68], [0.6, 1.7], [1.5, 1.52]]) p.raya([[x, y], [x, 1.0]], '#8a4a3a', 0.028); nube(p, -1.3, 1.66, 1.2, '#8a4a3a'); nube(p, 0.6, 1.68, 1.2, '#a05a44'); nube(p, 1.5, 1.5, 1.0, '#6d3830'); cerro(p, [[-1.9, 0.9], [-0.7, 1.12], [0.5, 1.02], [1.9, 1.16]], '#4d3a34'); vecina(p, 1.2, 1.88, 1.1, '#7a5a4c', 1); vecina(p, -1.88, -1.3, 0.96, '#6d5a50', 2); p.aguada('#2a0d0c', 14, 0.32); } });
  P.capa('casas', -0.4, { ancho: 1.3, alto: 1.3, arte: (p) => {
    cal(p, -1.28, -0.5, 0.98, '#9c7a5c', '#5f4d40'); cal(p, -0.5, 0, 1.08, '#8a6a58', '#54463c'); cal(p, 0, 1.06, 1.2, '#a5785c', '#5f4d40'); tejado(p, -1.28, -0.5, 0.98, 0.1, '#7a4232'); tejado(p, -0.49, 0, 1.08, 0.1, '#6a3b2e'); tejado(p, 0.02, 1.06, 1.2, 0.09, '#6a3b2e'); p.aguada('#2a120e', 12, 0.28);
    for (const [x, y] of [[-1.16, 0.5], [-0.8, 0.5], [-0.34, 0.56], [0.1, 0.72], [0.44, 0.72], [0.8, 0.72]]) balcon(p, x, y, 0.16, 0.32, x === 0.44 ? '#d99a3f' : N[0], x === 0.44 ? 0.8 : 0); for (const x of [-1.12, -0.36]) p.arco(x, 0, 0.24, 0.4, '#2a1d15', 0.006);
    p.caja(0.28, 0, 0.58, 0.64, '#c9b48e', 0.01); p.caja(0.33, 0, 0.48, 0.6, '#c9873a', 0.004, { luz: 0.75 }); p.lamina('general08', 0.57, 0.004, 0.5, { sombra: 0.7, s: 0.008 }); } });
  P.solapa('porton', 'casasD', [0.33, 0.81, 0, 0.6], 'der', 'casa', { abre: 1.95, arte: (p) => { p.en(0, 0, 1, (q) => portezuela(q, 0.48, 0.6)); etiqueta(p, 0.23, 0.28); } });
  P.embiste('masa', 'casas', { x: 1.0, w: 1.86, alto: 1.02, de: 0.06, a: 0.46, desde: 0.3, gesto: 'casa', sube: 0.4, toca: ['porton'], arte: (p) => p.lamina('turba08', 1.0, 0, 1.0, { ancho: 1.82, corta: [0.06, 0.94, 0, 1] }) });
  P.corre('huye', 'casasI', [-1.26, -0.72, 0.98, 1.28], 'tejados', (v) => [0.66 * v, 0.14 * Math.sin(v * Math.PI) + 0.08 * v], { alza: 0.05, arte: (p) => p.lamina('corre08', -0.99, 0.985, 0.29, { s: 0.008, tono: '#a8977e', fuerza: 0.4 }) });
  P.levanta('arca', { x: -1.3, z: 0.5, w: 0.74, alto: 0.5, gesto: 'pagas', arte: (p) => p.lamina('arca', 0, 0.004, 0.46, { s: 0.01 }) });
  P.tirador('tejados', { lado: -1, z: 0.655, mete: 0.06 }); P.tirador('pagas', { lado: 1, z: 1.0, largo: 0.42 });
  P.gesto('tejados', { modo: 'tirar', titulo: 'Por los tejados', foco: [-0.8, 1.0, -0.2], es: 'La primera dice que escapa por los *tejados*. Va hacia el Arsenal. Allí hay soldados.' });
  P.gesto('casa', { modo: 'abrir', susto: 'turba', titulo: 'Entran en la casa', foco: [0.6, 0.5, 0], es: 'La segunda, que la multitud entra en su casa y lo apresa. También van hacia el Arsenal. Pero para *ahorcarlo*.' });
  P.gesto('pagas', { modo: 'tirar', titulo: 'El arca vacía', foco: [-1.2, 0.3, 0.3], es: 'Un estudio recuerda otro malestar. En Cartagena las pagas llegaban con *retraso*. Ya había habido huelgas.' });
  P.es = 'Diez de junio de mil ochocientos ocho. Van a por él. Lo que ocurre después se cuenta de *dos* maneras.';
  P.titulo = 'Dos maneras de contarlo'; return P;
}

export function puertas() {
  const P = Pliego('puertas');
  P.pag.izq = (p) => { hoja(p); adoquin(p, -2.02, 0, -0.62, 0.62); impreso(p, -2.12, 'Las puertas', 'Plaza del Rey', 'Las dos versiones terminan en el mismo sitio: delante del Arsenal.', 1.44); };
  P.pag.der = (p) => { hoja(p); adoquin(p, 0, 1.98, -0.62, 0.62); p.caja(1.2, -0.52, 0.7, 0.56, '#efe6cf', 0.004); p.letra('CAUSA CRIMINAL', 1.55, -0.07, 0.056, '#2a1510', { peso: 'bold' }); for (let i = 0; i < 5; i++) p.raya([[1.27, -0.15 - i * 0.06], [1.83, -0.15 - i * 0.06]], '#b9a67e', 0.006); p.letra('nada', 1.55, -0.34, 0.14, '#7a1d1a', { peso: 'italic' }); };
  P.capa('arsenal', -0.86, { ancho: 1.9, alto: 1.86, arte: (p) => { for (const [x, y] of [[-0.5, 1.7], [1.5, 1.6]]) p.raya([[x, y], [x, 1.0]], '#5a2a24', 0.028); nube(p, -0.5, 1.7, 1.2, '#6d3830'); nube(p, 1.5, 1.58, 1.0, '#5a2a24'); cerro(p, [[-1.9, 0.8], [-1.0, 1.05], [0.2, 0.86], [1.2, 1.12], [1.9, 0.9]], '#4a3632'); for (const [x, h] of [[-1.36, 1.0], [-1.02, 0.86], [1.06, 0.92], [1.44, 0.98]]) mastil(p, x, 0.6, h); p.caja(-1.88, 0, 3.76, 0.72, '#7a6a58', 0.012, { mat: 'sillar', ancho: 0.62 }); p.caja(-1.9, 0.7, 3.8, 0.05, '#a08e74', 0.01); p.aguada('#1a0808', 14, 0.34); } });
  P.capa('portada', -0.3, { ancho: 1.12, alto: 1.5, arte: (p) => {
    p.caja(-1.1, 0, 2.2, 1.12, '#a88a62', 0.014, { mat: 'sillar', ancho: 0.62 }); p.caja(-1.12, 1.1, 2.24, 0.06, '#cdb88e', 0.012); p.rec([[-0.56, 1.16], [0, 1.44], [0.56, 1.16]], '#b99a70', 0.012); p.disco(0, 1.26, 0.075, 0.075, '#cdb88e', 0.008); p.aguada('#2a100c', 12, 0.3);
    for (const s of [-1, 1]) { p.caja(s * 0.46 - 0.06, 0, 0.12, 1.08, '#cdb88e', 0.012); p.caja(s * 0.46 - 0.085, 1.03, 0.17, 0.06, '#d8c6a0', 0.008); p.caja(s * 0.46 - 0.085, 0, 0.17, 0.08, '#d8c6a0', 0.008); }
    p.arco(-0.37, 0, 0.74, 0.96, '#cdb88e', 0.012); p.arco(-0.32, 0, 0.64, 0.9, '#3f2a1c', 0.008); for (let i = -2; i <= 2; i++) p.raya([[i * 0.106, 0], [i * 0.106, 0.86 - Math.abs(i) * 0.07]], '#22150e', i ? 0.006 : 0.014); for (const y of [0.16, 0.36, 0.56]) { p.caja(-0.31, y, 0.62, 0.035, '#2a2420', 0.005); for (let i = -4; i <= 4; i++) p.disco(i * 0.066, y + 0.018, 0.012, 0.012, '#8a7a60', 0.003); }
    p.caja(-0.98, 0.58, 0.4, 0.44, '#cdb88e', 0.01); p.caja(-0.95, 0.61, 0.34, 0.38, '#c9873a', 0.004, { luz: 0.7 }); p.lamina('oficial08', -0.78, 0.612, 0.36, { sombra: 0.35, s: 0.006 }); p.caja(0.62, 0.6, 0.32, 0.4, '#cdb88e', 0.01); p.caja(0.65, 0.63, 0.26, 0.34, N[0], 0.004); for (let i = 1; i < 4; i++) p.raya([[0.65 + i * 0.065, 0.63], [0.65 + i * 0.065, 0.97]], '#4a4d55', 0.01); } });
  const post = (p, w, h, t) => { p.en(0, 0, 1, (q) => portezuela(q, w, h, '#4a3826', '#35281c')); if (t) etiqueta(p, w / 2, h / 2 - 0.045, t, w * 1.2); };
  P.solapa('postI', 'portadaI', [-0.95, -0.783, 0.61, 0.99], 'izq', 'estrada', { abre: 2.0, sigue: ['postD'], arte: (p) => post(p, 0.167, 0.38) }).solapa('postD', 'portadaI', [-0.777, -0.61, 0.61, 0.99], 'der', 'estrada', { abre: 2.0, arte: (p) => post(p, 0.167, 0.38, 'ABRIR') });
  P.embiste('aldaba', 'portada', { x: 0.54, w: 0.94, y: 0.32, alto: 1.0, de: -0.05, a: 0.5, desde: 0.3, gesto: 'llama', sube: 0.7, arte: (p) => { for (const s of [-1, 1]) p.disco(0.54 + s * 0.095, 0.99, 0.05, 0.04, '#0a0707', 0); p.lamina('aldaba', 0.54, 0.33, 0.97); } });
  P.levanta('sombrero', { x: -1.36, z: 0.52, w: 0.96, alto: 0.6, gesto: 'muerte', arte: (p) => { p.caja(-0.46, 0, 0.92, 0.12, '#5f564a', 0.004, { mat: 'adoquin', ancho: 0.5 }); mancha(p, 0.02, 0.13, 0.19, ROJO, { gotas: 10 }); p.lamina('bicornio', 0, 0.07, 0.42, { s: 0.012, ancho: 0.84 }); } });
  P.solapa('lapida', 'pagD', [1.2, 1.9, -0.52, 0.04], 'der', 'tumba', { abre: 2.5, alza: 0.03, arte: (p) => { p.caja(0, 0, 0.7, 0.56, '#b9b2a4', 0, { mat: 'cal', ancho: 0.6 }); p.raya([[0.03, 0.03], [0.67, 0.03], [0.67, 0.53], [0.03, 0.53], [0.03, 0.03]], '#6d675e', 0.008); p.raya([[0.35, 0.36], [0.35, 0.5]], '#3a3630', 0.016); p.raya([[0.3, 0.455], [0.4, 0.455]], '#3a3630', 0.016); p.letra('F. DE BORJA', 0.35, 0.265, 0.078, '#3a3630', { peso: 'bold' }); p.letra('1733 – 1808', 0.35, 0.19, 0.055, '#3a3630'); etiqueta(p, 0.35, 0.05); } });
  P.tirador('llama', { lado: 1, z: 0.98, largo: 0.42 }); P.tirador('muerte', { lado: -1, z: 0.655, mete: 0.06 });
  P.gesto('llama', { modo: 'tirar', susto: 'golpe', titulo: 'Llama', foco: [0.4, 0.8, 0], es: 'En la primera versión, llama. Pide socorro. La guardia no le *abre*.' });
  P.gesto('estrada', { modo: 'abrir', titulo: 'Quien cerró', foco: [-0.7, 0.8, -0.2], es: 'En la segunda, las ha mandado cerrar el general que está dentro. Para que no puedan entrar a *ahorcarlo*.' });
  P.gesto('muerte', { modo: 'tirar', titulo: 'En la plaza', foco: [-1.2, 0.3, 0.3], es: 'Da igual cuál sea. Las puertas siguen cerradas, y lo matan allí mismo. A *cuchillo*. Algunos relatos añaden que arrastraron su cuerpo por las calles.' });
  P.gesto('tumba', { modo: 'abrir', titulo: 'Ni un culpable', foco: [1.5, 0, 0.25], es: 'Lo entierran en la Caridad. De un juicio, o de un solo culpable, no hemos encontrado *nada*.' });
  P.es = 'Y las dos terminan *aquí*. En la plaza del Rey, delante del Arsenal. Las puertas están cerradas.';
  P.titulo = 'Las puertas cerradas'; return P;
}
export const caso = {
  id: 'borja', titulo: 'La muerte del general Borja', fecha: '1808', sello: 'Dos versiones', lema: 'Nadie abrió la puerta', pliegos: [acusado, versiones, puertas],
  ficha: {
    documentado: ['Francisco de Borja y Poyo, nacido en Cartagena en 1733, capitán general de la Armada, fue destituido el 22 de mayo de 1808, acusado de afrancesado y de amigo de Godoy. Wikipedia califica de falsa la acusación.', 'Se refugió en el convento de los franciscanos y después en su domicilio. Jacinto Sanz de Andino los ayudó a él y a su esposa.', 'Una multitud lo mató el 10 de junio de 1808 ante las puertas cerradas del Arsenal.', 'Está enterrado en la iglesia de la Caridad.'],
    dudoso: ['Cómo llegó al Arsenal. El Casino de Cartagena cuenta que huyó por los tejados y que la guardia no le abrió. Juan Manzanares, que lo apresaron en casa para ahorcarlo en el Arsenal y que el general Nicolás Estrada había mandado cerrar las puertas.', 'Que lo mataran a cuchillo lo dice el Casino. Que arrastraran el cuerpo por las calles, Manzanares y el blog de Guillermo C. Requena.', 'El motivo. Ricardo Montes, que cita a Merino, relaciona su muerte con los retrasos en las pagas y las huelgas de finales del siglo XVIII.', 'No hemos encontrado ningún juicio ni culpables con nombre. Eso no prueba que no los hubiera.'],
    imaginado: ['Los sustos, las sombras y las figuras que saltan: son de adorno y no representan a nadie. Las ilustraciones se generaron con Gemini a partir de descripciones, sin usar retratos.', 'La casa, los tejados y la puerta del Arsenal, que no copia la de 1808. La torre del reloj actual es posterior y no aparece.', 'El pasquín y sus palabras: los hemos escrito nosotros.', 'La lápida. El cuerpo no se dibuja.'],
    fuentes: [['Palacio Casa Tilly. Casino de Cartagena', 'https://www.casinodecartagena.org/casatilly/'], ['Efemérides de Juan Manzanares García, 9 de octubre. Cartagena Actualidad', 'https://www.cartagenaactualidad.com/articulo/efemerides/efemerides-juan-manzanares-garcia-9-octubre/20261009073000227541.html'], ['Francisco de Borja y Poyo, Wikipedia', 'https://es.wikipedia.org/wiki/Francisco_de_Borja_y_Poyo'], ['Guillermo C. Requena, Capitanes generales de la Real Armada', 'https://ancienhistories.blogspot.com/2014/07/francisco-de-borja-y-poyo.html'], ['Ricardo Montes, Lucha por la supervivencia: motines, huelgas y manifestaciones en la Región de Murcia (PDF)', 'https://www.ricardomontes.es/app/download/12520326/LibroMotines.pdf']],
  },
};
