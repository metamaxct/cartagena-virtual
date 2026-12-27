// «La mano de la Hormiga»: el naufragio del Sirio en cinco escenas.
export const piezas = ['barco', 'isla', 'viejo', 'ruina', 'navega', 'laud', 'rescate', 'nada', 'zapato'];
export default ({ e, f, h, luz, meta, NOCHE, CERRADA, ABIERTA, mezcla, suave, recta, cae, pieza, luego, va, vaFondo, di, habla, golpea, enciende, son, VOZ, o, manoViva, elige, calla, limpia, reloj, tocada, acaba }) => {
const debajo = () => { let n = 0; return (dt) => { n += e.bajo > 0.6 ? dt : 0; return n > 2.2; }; };

function* faroViejo() {
  e.piezas = [pieza('viejo', -0.2, 1.75, { prof: 1.1 }), pieza('isla', -0.2, 1.75, { f: 0 })]; e.foco = [0, 0.41]; e.oleaje = 0.35; e.niebla = 0.55; meta.x = 0.55; meta.y = 0.2; e.faro = 0.35; f.mira = 0; son.ambiente(1.4);
  va(e, 'telon', 1, 2); enciende(); yield habla('1a') + 0.7;
  va(e, 'oleaje', 1.5, 5); son.ambiente(3.2, 2); son.crece(6, 0.2); yield (habla('1b'), 2.4);
  Object.assign(h, { x: 0.02, y: -2.1, lado: 1.75, cuadro: ABIERTA, ver: 1 }); e.blanda = 0.07; va(h, 'y', -0.68, 3.6); f.manda = { x: 0.05, y: 0.34 }; yield 4.1;
  va(h, 'cuadro', CERRADA, 1.3, cae); va(h, 'y', -0.86, 1.3, cae); va(e, 'faro', 0, 0.9); yield 1.15;
  golpea(son.ola, 1); son.cruje(2, 0.5); f.brillo = 0; di(''); va(e, 'telon', 0.12, 0.5); yield 2.6;
  h.ver = 0; f.manda = null; e.piezas[0].tex = 'ruina'; e.oleaje = 0.5; son.ambiente(1, 2); meta.x = -0.6; meta.y = 0.1; va(e, 'telon', 1, 1.5); enciende(0.8); yield 1.4;
  yield habla('1c') + 1;
  va(e, 'telon', 0, 1); yield 1.2; e.piezas[0].f = 0; e.piezas[1].f = 1; va(e, 'oleaje', 0.1, 4); f.brillo = 1; va(e, 'telon', 1, 2); yield 0.6; e.foco = [-0.02, 0.27]; va(e, 'faro', 0.5, 4); yield habla('1d') + 1.6;
}
function* cuatroDeLaTarde() {
  e.mar = -0.12; e.dia = 1; e.fondo = [0.62, 0.45, 0.24]; e.niebla = 0; e.oleaje = 0.06; e.sumergida = 1; e.foco = [-1.3, 0.2]; f.hondura = -0.72; f.brillo = e.brillo = 1; meta.x = 0.5; meta.y = 0.62; son.ambiente(0.5);
  // la isla, lejos y detrás: el casco la tapa entera al pasar y el faro no asoma por la cubierta
  const isla = pieza('isla', -1.3, 0.34, { f: 0.8 }), va1 = pieza('navega', -2.3, 1.5), roto = pieza('barco', 0.62, 1.5, { f: 0 }); e.piezas = [isla, va1, roto];
  Object.assign(h, { x: 1.08, y: -1.6, lado: 2, cuadro: 112, ver: 1 }); e.blanda = 0.035;
  f.mueve = () => { e.pluma = [va1.x - 0.02, va1.base + 0.34, va1.f * 0.95]; e.quilla = [va1.x + 0.02, 1.36, va1.f]; f.mira = f.puno ? 0.72 : Math.max(-0.9, va1.x + 0.25); }; f.puno = false;
  va(va1, 'x', -0.12, 18, (x) => 1 - (1 - x) ** 1.35); va(e, 'telon', 1, 2.5); yield 0.8; yield habla('2a') + 0.6; yield habla('2b') + 0.4;
  habla('2c'); f.puno = true; const visto = debajo(); yield* o(visto, 9); if (e.bajo < 0.6) { f.manda = { x: 0.72, y: -0.42 }; yield 3.4; }
  di(''); va(va1, 'x', 0.18, 2.4, cae); yield 2.4;
  golpea(son.casco, 1); son.cruje(4, 1); e.oleaje = 0.5; va(e, 'oleaje', 0.08, 5); va(va1, 'ang', 0.1, 1); va(va1, 'base', -0.2, 1); yield 0.35; va(e, 'telon', 0, 0.45); yield 0.55; va1.f = 0;
  f.manda = { x: 0.3, y: 0.3 }; Object.assign(roto, { base: -0.45, ang: -0.1 }); roto.f = 1; va(e, 'telon', 1, 0.9); va(roto, 'base', e.mar, 2.4); va(roto, 'ang', 0, 2.4); yield 2.2; f.manda = null; f.mueve = null; e.quilla = [0, 1, 0]; e.pluma = [0, 0, 0]; f.mira = 0.6; yield habla('2d') + 1.8;
}
function* cienEnLaRoca() {
  e.mar = -0.2; e.dia = 0.8; e.fondo = [0.52, 0.31, 0.13]; e.niebla = 0.1; e.oleaje = 0.12; e.sumergida = 1; f.hondura = -0.8; e.foco = [-3, 0]; f.brillo = e.brillo = 1; meta.x = 0.55; meta.y = 0.4; son.ambiente(0.8);
  const nadan = pieza('nada', 0.17, 0.74, { prof: 1.01 }); e.piezas = [pieza('barco', 1.2, 1.35), pieza('laud', 0.86, 0.62, { prof: 1.02 }), nadan, pieza('rescate', -1.06, 1.62, { prof: 1 })]; Object.assign(h, { x: 0.12, y: -1.62, lado: 1.15, cuadro: ABIERTA + 6, ver: 1 }); e.blanda = 0.06;
  f.mueve = () => { nadan.base = e.mar - 0.012 + 0.012 * Math.sin(e.t * 1.7) + f.alza3; nadan.ang = 0.02 * Math.sin(e.t * 1.1); h.cuadro = ABIERTA + 4 + 3 * Math.sin(e.t * 0.9); e.piezas[1].ang = 0.018 * Math.sin(e.t * 0.8); }; f.alza3 = 0;
  va(nadan, 'x', 0.1, 30, recta); va(h, 'y', -1.36, 20); va(e, 'telon', 1, 2.2); f.mira = 0.85; yield 0.8; yield habla('3a') + 0.6;
  f.mira = -0.75; if (!tocada()) { meta.x = -0.5; meta.y = 0.42; } yield habla('3b') + 0.6;
  f.mira = 0.1; di('Mira debajo de los que nadan.'); const visto = debajo(); yield* o(visto, 8); if (e.bajo < 0.6) { f.manda = { x: 0.12, y: -0.52 }; yield 2.4; }
  son.crece(6, 0.1); va(h, 'y', -1.2, 5); va(f, 'alza3', 0.075, 5); yield habla('3c') + 2.6;
}
function* nueveNoches(repite) {
  const zapato = pieza('zapato', -0.395, 0.17, { raz: 0.7, f: 0, base: -0.322, prof: 1.14, borra: 0.002 });
  e.mar = -0.42; e.foco = [-0.85, 0.22]; e.piezas = [pieza('barco', 0.78, 1.95, { borra: 0.0035 }), pieza('isla', -1.02, 1.62, { prof: 1.14, borra: 0.0016 }), zapato]; e.oleaje = 0.05; e.niebla = 1; f.faroles = true; son.ambiente(1); va(e, 'telon', 1, 2.5); enciende(); meta.x = -0.6; meta.y = 0.15;
  f.elegido = null; f.cerca = 0; f.enorme = 0; f.alza = 0; f.crece = 0; f.visto = 0;
  if (!repite) { yield 0.6; yield habla('4a') + 0.6; yield habla('4b') + 0.8; }
  // los nudillos en el casco
  e.fuente = 'toca'; e.blanda = 0.045; Object.assign(h, { x: 0.13, y: -1.15, lado: 0.64, cuadro: 27, ver: 1 }); va(h, 'y', -0.5, 1.4); f.manda = { x: 0.06, y: 0.0 }; f.mira = 0.25; yield 1.1; habla('4c');
  for (const [s, q] of [[1.5, 0.75], [1.15, 0.85], [1.1, 0.9], [1.45, 1]]) { yield s - 0.2; va(h, 'cuadro', 34, 0.2, cae); yield 0.2; golpea(son.casco, q); yield 0; luego(0.12, () => va(h, 'cuadro', 28, 0.5)); }
  yield 1.8; va(h, 'y', -1.15, 1.6); yield 1.7; e.fuente = 'mano'; f.manda = null; f.mira = null; di('Busca en la niebla.');
  // la mano espera junto al barco: cuanto más cerca la luz, más grande, más borrosa y más abierta
  Object.assign(h, { cuadro: CERRADA }); f.alza = 0; f.mueve = manoViva; va(f, 'alza', 1, 2.5); f.visto = 0; yield 1.5; yield* o(() => f.visto > 1.8, 16); if (f.visto <= 1.8) { f.manda = { x: 0.02, y: 0.02 }; yield 2.5; f.manda = null; }
  luego(4.1, () => { elige.hidden = false; }); habla('4d'); yield () => f.elegido; elige.hidden = true; limpia(); calla(); di('');
  if (f.elegido === 'si') {
    f.manda = { x: 0.02, y: 0.02 }; va(f, 'enorme', 1, 7); va(e, 'niebla', 0.55, 5); son.crece(7); yield 7.6; yield habla('4e') + 1.2;
    va(f, 'enorme', 0, 3); va(f, 'alza', 0, 4); f.manda = { x: -0.42, y: -0.06 }; f.mira = -0.42; yield 1.4; va(zapato, 'f', 1, 2); yield 2.4; yield habla('4f') + 3.4; f.manda = null;
  } else {
    f.brillo = 0; son.ambiente(0.12, 0.3); f.faroles = false; va(e, 'faro', 0, 1); yield 0.8; va(f, 'alza', 0, 1); f.mira = -0.5; yield 1.6;
    for (const [s, q] of [[0.3, 0.7], [0.75, 0.8], [0.75, 0.9], [1.2, 1]]) { yield s; golpea(son.puerta, q); }
    f.mueve = null; h.ver = 0; yield 1.3; yield habla('4g') + 0.5; di(''); f.manda = { x: -0.25, y: 0.12 }; enciende(0.75); son.crece(6.5, 0.2); const t0 = reloj();
    f.mueve = () => { const p = reloj() - t0; e.garra = [mezcla(-2.75, -1.98, suave(0, 7.5, p)), 0.1 + 0.02 * Math.sin(e.t * 0.7), mezcla(1.2, 1.5, suave(0, 8, p)), 1]; e.cuadroG = Math.min(119, p * 12.5); e.blandaG = mezcla(0.05, 0.1, suave(2, 8, p)); };
    yield 8.7; f.brillo = 0; yield 1.6; f.mueve = null; e.garra[3] = 0; yield habla('4h') + 2.2;
  }
}
function* treceDeAgosto() {
  const barco = pieza('barco', 0.78, 1.95, { borra: 0.003 }); e.mar = -0.42; e.foco = [-0.85, 0.22]; e.dia = 0.7; e.fondo = [0.30, 0.27, 0.24]; e.niebla = 0.55; e.oleaje = 0.05; e.piezas = [barco, pieza('isla', -1.02, 1.62, { prof: 1.14, borra: 0.0016 })]; f.brillo = 0.7; e.brillo = 0.5; meta.x = 0.5; meta.y = 0.25; son.ambiente(0.6); f.mira = 0.6;
  va(e, 'telon', 1, 2.5); yield 1.2; habla('5a'); yield 3; son.cruje(6, 0.9); golpea(son.casco, 0.6); e.oleaje = 0.4; va(barco, 'ang', -0.13, 8); va(barco, 'base', -1.75, 9, cae); yield 9.4; e.piezas[0].f = 0; va(e, 'oleaje', 0.04, 4);
  di(''); vaFondo(NOCHE, 5); va(e, 'dia', 0, 5); va(e, 'niebla', 0.7, 5); f.brillo = 0.3; f.mira = -0.7; yield 3.5; yield habla('5b') + 0.6; f.brillo = 0.12; di('');
  const destello = (s = 1.5, q = 1) => { va(e, 'faro', q, s * 0.45); luego(s * 0.5, () => va(e, 'faro', 0, s * 0.5)); };
  for (let i = 0; i < 3; i++) { destello(); yield 1.9; } habla('5c'); yield VOZ['5c'].d + 3; f.brillo = 0; di(''); yield 1.5;
  // el cuarto
  Object.assign(h, { x: -0.22, y: -0.5, lado: 0.42, cuadro: ABIERTA + 4, ver: 1 }); e.blanda = 0.05; f.mira = -0.5; destello(4.5, 1.3); vaFondo([0.10, 0.125, 0.13], 2); son.crece(3, 0.12); luego(2.3, () => vaFondo(NOCHE, 2)); yield 4.8; h.ver = 0; yield 1; acaba();
}
return {
  titulo: 'La mano de la Hormiga', etiqueta: 'un faro en un islote y un barco naufragado, de noche.', intro: 'Una roca frente a Cabo de Palos, un barco que no acaba de hundirse y algo en el agua. La luz la llevas tú.',
  escenas: [faroViejo, cuatroDeLaTarde, cienEnLaRoca, nueveNoches, treceDeAgosto], elige: { escena: 3, botones: ['Seguir alumbrando', 'Apagar la luz'] },
  portada() { e.piezas = [pieza('barco', 0.78, 1.95), pieza('isla', -1.02, 1.62, { prof: 1.14 })]; f.faroles = true; },
  ficha: `<h3>Documentado</h3><p>El vapor italiano Sirio encalló el 4 de agosto de 1906, hacia las cuatro de la tarde y con el mar en calma. La proa siguió días fuera del agua. José Acosta, farero de la Hormiga, y su ayudante subieron a unas cien personas al islote. El Joven Miguel, del patrón Vicente Buigues, se amarró al casco y rescató a cientos.</p><p>Un temporal destruyó el faro anterior y mató a la familia del farero. El actual es redondo.</p>
<h3>Dudoso</h3><p>El año de aquel temporal, 1869, y que murieran la mujer y tres hijos lo cuenta una sola fuente. El día en que el barco se hundió del todo varía entre el 13 y el 21 de agosto. Los tres destellos son los del faro de hoy. Las cifras de muertos y rescatados no coinciden en ninguna parte, y por eso no las damos.</p>
<h3>Inventado</h3><p>La mano, los golpes, el zapato, la octava noche y lo que «cuentan» de los que subían solos. No hemos encontrado ninguna leyenda sobre esto. Tampoco consta que el faro se hiciera redondo por miedo al mar. El primer faro no sabemos cómo era: el del recorte es imaginado, como las caras y la forma de la roca.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes y la voz también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://jonnpr.com/article/view/3931/PDF3931">I. Jáuregui-Lobera, El naufragio del Sirio (2020)</a><br /><a href="https://turismo.cartagena.es/detalle_patrimonio_singular.asp?id=29">Ayuntamiento de Cartagena, Faro de Islas Hormigas</a><br /><a href="https://www.rcmagazine.es/las-islas-hormigas-y-el-naufragio-del-sirio/">Real Casino de Murcia</a><br /><a href="https://www.farosdisanti.com/copia-de-faro-cabo-de-palos">Faros di Santi, temporal de 1869</a></p>`,
};
};
