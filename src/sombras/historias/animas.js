// «La cama de las ánimas»: la noche del uno al dos de noviembre en el campo de Cartagena.
export const piezas = ['verja', 'cama', 'camausada', 'arca', 'puerta', 'marco', 'mozo', 'chaqueta', 'casa'];
export default ({ e, f, h, luz, meta, NOCHE, CERRADA, ABIERTA, mezcla, suave, recta, cae, pieza, luego, va, vaFondo, di, habla, golpea, enciende, son, o, busca, guia, decide, reloj, acaba }) => {
  const GIRO = -0.17, SUELO = -0.5, espera = (x) => f.manda = x;
  const alSuelo = (q = {}) => { e.mar = SUELO; e.suelo = 1; e.oleaje = 0.4; f.hondura = SUELO + 0.08; son.ambiente(1.1, 0.8, 0); Object.assign(e, q); };
  // ——— el cuarto: puerta a la izquierda, arca con las lamparillas, cama a la derecha ———
  const PUERTA = -1.22, ARCA = -0.18, ANCHO = 0.98, vaso = (i) => [ARCA + ANCHO * ([0.276, 0.426, 0.574, 0.722][i] - 0.5), SUELO + ANCHO * 0.5625 * 0.585];
  const cuarto = () => { alSuelo({ niebla: 0.25, fondo: [0.030, 0.034, 0.046] }); e.piezas = [pieza('puerta', PUERTA, 2.05, { prof: 1.02, borra: 0.0016 }), pieza('arca', ARCA, ANCHO, { prof: 1.01, borra: 0.0014 }), pieza('cama', 1.0, 1.42, { prof: 1.02, borra: 0.0018 })]; e.llamas = [0, 1, 2, 3, 4].map((i) => (i < 4 ? [...vaso(i), 0, 0.62, 1.01] : [PUERTA + 2.05 * 0.1, SUELO + 2.05 * 0.5625 * 0.388, 0, 0.5, 1.02])); };
  const prende = (i, s = 1.2) => { son.fosforo(0.35); va(e.llamas[i], 2, 1, s); };
  /** hay que acercar la luz a cada vaso; si tarda, la luz va sola */
  function* enciendeTres(plazo) { for (let i = 0; i < 3; i++) { const [x, y] = vaso(i); yield* busca(x, y + 0.06, plazo, 0.17, 0.25); prende(i); yield 0.6; } }

  function* laVerja() {
    alSuelo({ niebla: 0.75 }); e.piezas = [pieza('verja', 0, 2.5, { prof: 1.03, borra: 0.0018 })]; meta.x = -0.7; meta.y = 0.1; f.mira = 0; va(e, 'telon', 1, 2.5); yield 0.6; enciende(); yield 0.8; son.campana(0.8);
    luego(3, () => guia(0, 0.22)); yield habla('1a') + 1.2; habla('1b'); son.crece(6, 0.12);
    // detrás de los hierros se levanta una mano, muy grande y borrosa, y se deshace
    Object.assign(h, { x: 0.03, y: -2.1, lado: 2.35, cuadro: CERRADA - 6, ver: 0 }); e.blanda = 0.085; va(h, 'ver', 1, 2); va(h, 'y', -0.98, 5); guia(0.02, 0.42); f.brillo = 1.25; yield 2.4; va(h, 'cuadro', ABIERTA, 2.6); yield 3.6; va(h, 'ver', 0, 1.6); yield 2.2;
  }
  function* laCama() {
    cuarto(); meta.x = 0.9; meta.y = 0.15; f.mira = 0.7; va(e, 'telon', 1, 2.2); enciende(); yield 0.7; yield habla('2a') + 0.5; yield habla('2b') + 0.9; f.mira = -0.15;
    const d = habla('2c'); guia(ARCA - 0.3, 0.12); yield d - (f.prisa ? 0.6 : 0.2); yield* enciendeTres(6); di(''); f.brillo = 0.55; yield 2.6;
  }
  function* elMozo() {
    alSuelo({ niebla: 0.9 }); const mozo = pieza('mozo', -1.5, 0.98, { prof: 1.04, borra: 0.0022 }), reja = pieza('verja', 0.25, 2.5, { prof: 1.01, borra: 0.0018 }); e.piezas = [reja, mozo]; meta.x = -1; meta.y = 0; f.mira = -0.8; va(e, 'telon', 1, 2); enciende();
    f.mueve = () => { if (f.anda) { mozo.base = SUELO + 0.012 * Math.abs(Math.sin(e.t * 4.2)); mozo.ang = 0.018 * Math.sin(e.t * 4.2); } }; f.anda = true; va(mozo, 'x', 0.02, 9, recta); luego(3, () => { guia(-0.3, -0.05); f.mira = -0.2; }); yield 1.0; habla('3a'); yield 8; f.anda = false; son.verja(); va(mozo, 'f', 0, 1.4); yield 2.2;
    di(''); va(e, 'niebla', 1, 2); f.mira = 0.2; guia(0.25, 0); yield 1.6;
    // sale: la mano viene por detrás de los barrotes, despacio, y se cierra donde está su espalda
    Object.assign(mozo, { x: 0.02, f: 0, ancho: 0.98 }); va(mozo, 'f', 1, 1.2); f.anda = true; va(mozo, 'x', 0.62, 5, recta); f.mira = 0.45; guia(0.8, 0.05); const t0 = reloj();
    e.giroB = [1, 0]; f.mueve = () => { const p = reloj() - t0; if (f.anda) { mozo.base = SUELO + 0.012 * Math.abs(Math.sin(e.t * 4.2)); mozo.ang = 0.018 * Math.sin(e.t * 4.2); } e.garra = [mezcla(-1.9, mozo.x - 1.42, suave(0.6, 5, p)), -0.02, 1.15, 1]; e.cuadroG = mezcla(60, 92, suave(1, 5.4, p)); e.blandaG = mezcla(0.13, 0.05, suave(1, 5, p)); };
    son.crece(4.6, 0.16); yield 3.4; habla('3b'); yield 1.7; f.anda = false; va(mozo, 'ang', 0.13, 0.25); e.cuadroG = 100; golpea(son.puerta, 1); son.verja(1.4); yield 0.35; f.brillo = 0; va(e, 'telon', 0, 0.3); yield 2.2;
    // con luz solo hay una chaqueta colgada
    f.mueve = null; e.garra[3] = 0; e.piezas = [pieza('chaqueta', 0.1, 2.1, { prof: 1.02, borra: 0.0016 })]; e.niebla = 0.55; f.mira = 0.1; di(''); meta.x = 0.75; meta.y = 0.2; va(e, 'telon', 1, 1.2); enciende(0.9); yield 1.4; guia(0.32, 0.02); yield habla('3c') + 1.8;
  }
  function* laCuarta(repite) {
    cuarto(); for (const i of [0, 1, 2]) e.llamas[i][2] = 1; e.llamas[4][2] = 0.5; f.mira = -0.15; meta.x = 0.7; meta.y = 0.2; va(e, 'telon', 1, 2); enciende(0.8);
    if (!repite) { yield 0.8; yield habla('4a') + 0.4; }
    f.mira = 0.7; guia(0.95, 0.1); yield 1.8; va(e.llamas[3], 2, 1, 1.6); yield 1.4; f.mira = -0.1; guia(-0.05, 0.22); yield habla('4b') + 1.6;
    f.mira = -0.8; const d = habla('4c'); yield 1.5; guia(PUERTA + 0.42, 0.05); for (const s of [0, 0.5, 0.35, 0.8]) { yield s; son.cerradura(); va(e.llamas[4], 2, e.llamas[4][2] > 0.2 ? 0 : 0.5, 0.25); } va(e.llamas[4], 2, 0, 0.3); yield Math.max(0.4, d - 2.6);
    habla('4d'); yield 6.6; if (yield* decide()) {
      e.llamas[4][2] = 0; son.verja(0.7); e.piezas[0].tex = 'marco'; f.mira = -0.3; guia(-0.6, 0.15); yield 0.9; const t0 = reloj();
      // entra a la altura de la cama y se posa en la colcha
      f.mueve = () => { const p = reloj() - t0; const q = suave(6.4, 9.8, p); e.giroB = [1, mezcla(0, GIRO, q)]; e.garra = [mezcla(-3.2, 0.3, suave(0, 9, p)), mezcla(0.34, 0.03, q) + 0.012 * (1 - q) * Math.sin(e.t * 0.9), 0.98, 1]; e.cuadroG = mezcla(88, 119, suave(2, 9, p)); e.blandaG = mezcla(0.11, 0.045, suave(3, 9, p)); f.mira = mezcla(-0.7, 0.8, suave(1.5, 8, p)); if (p > 2) guia(mezcla(-0.6, 0.95, suave(2, 8, p)), 0.24); };
      va(e.llamas[3], 2, 0.35, 5); yield 2.2; habla('4e'); yield 8.6; f.brillo = 0; va(e, 'telon', 0, 1.6); yield 2.2; f.mueve = null; e.garra[3] = 0; e.llamas[3][2] = 0; e.piezas[2].tex = 'camausada'; e.piezas[0].tex = 'puerta';
      e.dia = 0.8; e.fondo = [0.42, 0.33, 0.21]; e.niebla = 0; f.mira = 0.75; meta.x = 0.9; meta.y = 0.35; son.gallo(); va(e, 'telon', 1, 2.2); f.brillo = 0.7; yield 1.6; habla('4f'); yield 3.2; f.mira = -0.1; guia(-0.1, 0.25); yield 3.4;
    } else {
      f.brillo = 0.12; f.mira = -0.15; yield 0.6; habla('4g'); for (const i of [0, 1, 2]) { yield 0.9; va(e.llamas[i], 2, 0, 0.35); son.sopla(); } yield 1.6; f.brillo = 0; const [x, y] = vaso(3); e.fondo = [...NOCHE]; va(e.llamas[3], 3, 1.5, 6); f.mira = x; yield 0.4; son.crece(7, 0.2); habla('4h'); const t0 = reloj();
      e.giroB = [-1, 0]; f.mueve = () => { const p = reloj() - t0; e.garra = [mezcla(2.9, x + 1.30, suave(0, 6.4, p)), y + 0.02, 1.25, 1]; e.cuadroG = mezcla(54, 104, suave(1, 6.6, p)); e.blandaG = mezcla(0.12, 0.05, suave(2, 6, p)); };
      yield 6.5; e.llamas[3][2] = 0; son.sopla(); va(e, 'telon', 0, 0.15); yield 2.8; f.mueve = null; e.garra[3] = 0;
    }
  }
  function* laCasa() {
    alSuelo({ niebla: 0.6 }); e.piezas = [pieza('casa', 0, 2.5, { prof: 1.04, borra: 0.0018 })]; const v = (i) => [f.ventanas[i], f.alto, 0, 0.6, 1.04]; f.ventanas = [-0.158, 0.083, 0.328, 0.57]; f.alto = -0.175; e.llamas = [0, 1, 2, 3].map(v); for (const i of [0, 1, 2]) e.llamas[i][2] = 0.8; f.mira = 0.1; meta.x = -0.8; meta.y = 0.25; va(e, 'telon', 1, 2.4); enciende(0.7); yield 1.2;
    yield habla('5a') + 0.8; guia(0.9, 0.2); const d = habla('5b'); f.brillo = 0.25; yield 2.4; for (const i of [0, 1, 2]) { va(e.llamas[i], 2, 0, 0.5); yield 0.8; } yield Math.max(0.6, d - 4.4); f.brillo = 0; yield 1.4; va(e.llamas[3], 2, 1, 1.8); habla('5c'); yield 3.4; acaba();
  }
  return {
    titulo: 'La cama de las ánimas', etiqueta: 'el cuarto de una casa de campo, con una cama vacía y unas lamparillas encendidas.', intro: 'La noche de Ánimas, en el campo de Cartagena, se hacía una cama que nadie podía tocar. La luz la llevas tú.',
    escenas: [laVerja, laCama, elMozo, laCuarta, laCasa], elige: { escena: 3, botones: ['Dejarla abierta', 'Tapar la cerradura'] },
    portada() { cuarto(); for (const i of [0, 1, 2]) e.llamas[i][2] = 0.9; e.niebla = 0.5; },
    ficha: `<h3>Documentado</h3><p>Un estudio de Juan Ortega Madrid recoge lo que contaron treinta vecinos mayores del campo de Cartagena. La noche del uno al dos de noviembre se preparaba una cama con la mejor ropa, y nadie la tocaba. Se encendía una lamparilla por cada difunto. En Santa Lucía contaban que no se podían tapar las cerraduras, porque las almas tenían que entrar a ver su luz.</p><p>También es de allí el cuento del que entró en el cementerio, se enganchó la chaqueta al salir y murió del susto.</p><p>La verja del cementerio de los Remedios, inaugurado en 1868, lleva en latín la frase «Todo eso pasó como una sombra», del Libro de la Sabiduría.</p>
<h3>Dudoso</h3><p>El cuento no dice en qué cementerio pasó. Lo situamos en el de los Remedios porque su verja venía al caso.</p>
<h3>Inventado</h3><p>La cuarta luz, la mano y los dos finales. La casa, el cuarto y el mozo no son de nadie en concreto. La verja está dibujada según sus proporciones, no copiada.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes y la voz también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://dialnet.unirioja.es/descarga/articulo/6535333.pdf">J. Ortega Madrid, Entre Tolosantos y Ánimas: costumbres y cuentos del Campo de Cartagena</a><br /><a href="https://www.regmurcia.com/docs/nayades/N011/N11-008.pdf">D. Ortiz Martínez, El cementerio de Nuestra Señora de los Remedios (Náyades, 2022)</a></p>`,
  };
};
