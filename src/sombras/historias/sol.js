// «La última piedra»: la leyenda de doña Sol, contada por quien levantó la pared.
export const piezas = ['castillo', 'dama', 'noble', 'fraile', 'mendo', 'puerta', 'muro', 'muro1', 'muro2', 'murohueco', 'piedra', 'farol', 'cama'];
export default ({ e, f, h, luz, meta, VOZ, NOCHE, ABIERTA, mezcla, suave, recta, cae, pieza, luego, va, vaFondo, habla, golpea, enciende, son, guia, decide, acaba }) => {
  const SUELO = -0.6, alSuelo = (y = SUELO) => { e.mar = y; e.suelo = 1; e.oleaje = 0.3; f.hondura = y + 0.08; son.ambiente(0.6, 0.8, 0); };
  const cuando = (n, i) => VOZ[n].r[i]?.[0] ?? 0;
  // ——— el muro, de cerca: el hueco va de x −0.64 a 0.63 y de y −0.35 a 0.43 ———
  const W = 3.6, PIE = -1.0125, UMBRAL = -0.345, cerca = () => { e.mar = -2.2; e.suelo = 0; e.oleaje = 0; f.hondura = -0.75; e.fondo = [0.030, 0.026, 0.024]; e.niebla = 0.25; e.llamas = []; son.ambiente(0.15, 0.6, 0); };
  const muro = (tex, q = {}) => pieza(tex, 0, W, { base: PIE, prof: 1.02, borra: 0.0018, ...q });
  /** la mano de ella, por el hueco; el muro la tapa por debajo */
  const asoma = (y, q = {}) => { Object.assign(h, { x: -0.14, y, lado: 0.86, cuadro: ABIERTA + 6, ver: 1, espejo: 1, ang: 0, ...q }); e.blanda = 0.045; e.corte = UMBRAL; };
  const FAROL = 0.86, luceFarol = (F, v = 0.95) => { e.llamas = [[F.x + 0.004, F.base + FAROL * 0.5625 * 0.245, v * F.f, 0.5, 1.02]]; };
  const anda = (p, v = 3.6) => { p.base = e.mar + 0.008 * Math.abs(Math.sin(e.t * v)); p.ang = 0.008 * Math.sin(e.t * v); };

  function* elCastillo() {
    alSuelo(); e.niebla = 0.7; e.piezas = [pieza('castillo', 0, 3.4, { prof: 1.02, borra: 0.0018 })]; const y = (v) => SUELO + 3.4 * v; e.llamas = [[-0.124, y(0.297), 0.7, 0.32, 1.02], [0.132, y(0.3), 0.5, 0.28, 1.02], [0.132, y(0.251), 0.6, 0.3, 1.02]]; meta.x = -0.9; meta.y = 0.3; f.mira = -0.5; va(f, 'mira', 0.2, 9); va(e, 'telon', 1, 2.4); enciende(); yield 1; luego(2.6, () => guia(0.55, 0.45)); yield habla('1a') + 1;
    for (const q of [1, 2, 0]) { va(e.llamas[q], 2, 0, 0.5); son.postigo(); yield 0.7; } va(e, 'telon', 0, 0.5); yield 0.7;
    // y, de golpe, la pared
    cerca(); e.piezas = [muro('muro')]; meta.x = 0; meta.y = 0.05; luz.x = 0; luz.y = 0.05; f.mira = 0; golpea(son.pared, 1); va(e, 'telon', 1, 0.15); f.brillo = 1.2; yield 0.4; yield habla('1b') + 1.6;
  }
  function* laBoda() {
    alSuelo(); e.niebla = 0.4; const D = pieza('dama', -0.75, 2.0, { prof: 1.03 }), N = pieza('noble', 2.6, 2.0, { prof: 1.03 }); e.piezas = [D, N]; meta.x = -0.15; meta.y = 0.2; f.mira = -0.4; va(e, 'telon', 1, 2); enciende(1.05); yield 0.8; habla('2a'); yield cuando('2a', 1); f.mira = 0; f.mueve = () => anda(N, 3); va(N, 'x', 0.35, 3.2); son.pasos(5, 0.8); yield 3.6; f.mueve = null; yield 1.4; va(e, 'telon', 0, 0.9); yield 1.1;
    // ella, de noche, hacia la puerta de la prisión
    alSuelo(); e.piezas = [pieza('puerta', 0.85, 1.95, { prof: 1.02, borra: 0.0018 }), pieza('dama', -1.7, 1.55, { prof: 1.05 })]; const S = e.piezas[1]; e.niebla = 0.55; f.brillo = 0.75; meta.x = -0.5; meta.y = 0.0; f.mira = -0.5; va(e, 'telon', 1, 1.5); f.mueve = () => anda(S, 3); va(S, 'x', 0.02, 7.5, recta); va(f, 'mira', 0.3, 7.5); son.pasos(9, 0.35); yield 0.7; const d = habla('2b'); yield Math.max(6.8, d + 0.5); f.mueve = null; son.llave(); guia(0.35, 0); yield 1.6;
    // detrás crece la sombra del marido
    const M = pieza('noble', -1.35, -1.6, { prof: 1.06, borra: 0.006, f: 0 }); e.piezas.push(M); son.crece(5, 0.2); va(M, 'f', 1, 0.9); va(M, 'ancho', -3.3, 3.6); va(M, 'x', -1.05, 3.6); f.mira = -0.35; guia(-0.35, 0.3); f.brillo = 1; yield 0.9; habla('2c'); yield 3.4; golpea(son.portazo, 1); f.brillo = 0; va(e, 'telon', 0, 0.2); yield 1.2;
  }
  function* lasPiedras() {
    cerca(); const D = pieza('dama', -0.35, 3.1, { base: -1.15, prof: 1.0, borra: 0.004 }), A = muro('muro1'), B = muro('muro2', { base: PIE - 0.7, f: 0 }); e.piezas = [D, A, B]; meta.x = 0.35; meta.y = 0.1; f.mira = 0; f.brillo = 0; va(e, 'telon', 1, 2); enciende(); yield 1; habla('3a'); luego(cuando('3a', 2), () => { golpea(son.casco, 0.5); }); yield VOZ['3a'].d + 0.8;
    luego(0.2, () => guia(0.15, 0.45)); f.mueve = () => { D.ang = 0.006 * Math.sin(e.t * 0.9); }; yield habla('3b') + 1.2; va(D, 'x', -0.95, 2.4);
    // el fraile se pone delante de ella; al bajar la capucha, es Mendo
    const F = pieza('fraile', 2.2, 2.9, { base: -1.15, prof: 1.0, borra: 0.004 }); e.piezas.push(F); f.mira = 0.1; guia(0.0, 0.4); son.pasos(4, 0.5); va(F, 'x', 0.62, 2.8); yield 1.6; habla('3c'); yield cuando('3c', 1) + 0.1; F.tex = 'mendo'; const C = pieza('fraile', F.x, 2.9, { base: -1.15, prof: 1.0, borra: 0.004 }); e.piezas[2] = C; va(C, 'f', 0, 1.1); yield 1.4; e.piezas[2] = B; yield VOZ['3c'].d - cuando('3c', 1) + 0.2;
    habla('3d'); son.pasos(6, 1); va(F, 'x', 2.6, 1.9, cae); guia(-0.3, 0.45); yield 2.0; F.f = 0; B.f = 1; va(B, 'base', PIE, 1.3); yield 1.2; golpea(son.casco, 0.7); yield 1; f.mira = -0.3; yield 1.8;
  }
  function* elHueco(repite) {
    cerca(); e.piezas = [muro('murohueco')]; meta.x = 0.15; meta.y = 0.1; f.mira = 0; va(e, 'telon', 1, 1.8); enciende(); yield 0.8; if (!repite) yield habla('4a') + 0.8;
    asoma(-1.35); son.crece(5, 0.16); va(h, 'y', -0.56, 3.6); luego(0.6, () => { if (!repite) habla('4b'); }); yield 4.4; va(h, 'cuadro', ABIERTA + 14, 1.6); if (!repite) yield habla('4c') + 0.8; else yield 1; va(h, 'cuadro', ABIERTA + 2, 1.2); habla('4d'); yield 1.4;
    if (yield* decide()) {
      const F = pieza('farol', 0.36, FAROL, { base: UMBRAL, prof: 1.02, f: 0 }); e.piezas = [e.piezas[0], F]; f.mueve = () => luceFarol(F); va(F, 'f', 1, 0.7); son.farol(); guia(-0.1, 0.35); f.brillo = 0.75; yield 0.4; habla('4e'); yield cuando('4e', 1); va(h, 'x', 0.16, 1.8); va(h, 'cuadro', ABIERTA + 20, 2.6); yield 3.4;
      // diecinueve noches: la luz baja y vuelve
      habla('4f'); f.mueve = () => luceFarol(F, 0.55 + 0.4 * Math.sin(e.t * 2.4)); f.brillo = 0.35; yield 2.4; son.fosforo(); f.brillo = 0.75; yield 2.2; f.brillo = 0.35; yield 1.2; son.fosforo(); f.brillo = 0.8; yield 1; va(e, 'telon', 0, 0.8); yield 1; f.mueve = null; h.ver = 0; e.corte = -9;
      alSuelo(); e.fondo = [...NOCHE]; e.niebla = 0.35; e.llamas = []; const N = pieza('noble', 0.2, 2.0, { prof: 1.03 }); e.piezas = [N]; meta.x = -0.55; meta.y = 0.1; f.mira = 0.1; f.brillo = 0.95; va(e, 'telon', 1, 1); yield 0.7; habla('4g'); yield 0.8; son.desvanece(); f.brillo = 0.45; va(N, 'borra', 0.05, 2.2); va(N, 'f', 0, 2.4); yield 1.6; golpea(son.puerta, 0.7); yield 1; va(e, 'telon', 0, 0.6); yield 0.8;
      cerca(); const L = pieza('farol', 0.24, FAROL, { base: UMBRAL, prof: 1.02 }); e.piezas = [muro('murohueco'), L]; f.mueve = () => luceFarol(L); asoma(-0.6, { x: 0.12, cuadro: ABIERTA + 22 }); f.brillo = 0.3; f.mira = 0; meta.x = -0.4; meta.y = 0.3; va(e, 'telon', 1, 1.4); yield 3.6; f.mueve = null; h.ver = 0;
    } else {
      va(h, 'y', -1.4, 1, cae); f.brillo = 0.9; const P = pieza('piedra', 1.9, W, { base: PIE, prof: 1.02, borra: 0.0018 }); e.piezas = [e.piezas[0], P]; son.arrastre(1, 2.2); va(P, 'x', 0, 2.2); yield 2.1; h.ver = 0; golpea(son.casco, 1); yield 0.3; yield habla('4h') + 1.4; va(e, 'telon', 0, 0.8); yield 1;
      e.corte = -9; alSuelo(); e.fondo = [...NOCHE]; e.niebla = 0.35; const N = pieza('noble', 0.2, 2.0, { prof: 1.03 }); e.piezas = [N]; meta.x = -0.55; meta.y = 0.1; f.mira = 0.1; f.brillo = 0.9; va(e, 'telon', 1, 1); yield 0.6; habla('4i'); for (const i of [1, 2]) luego(cuando('4i', i), () => son.campana(0.6)); yield cuando('4i', 3) - 0.2; son.desvanece(); f.brillo = 0.45; va(N, 'borra', 0.05, 2.2); va(N, 'f', 0, 2.4); yield 1.6; golpea(son.puerta, 0.7); yield 1.6; va(e, 'telon', 0, 0.6); yield 0.8;
      // tu cuarto
      cerca(); e.fondo = [0.026, 0.032, 0.044]; const C = pieza('cama', -0.15, 2.5, { base: -1.02, prof: 1.05, borra: 0.0022 }); e.piezas = [C]; meta.x = -0.7; meta.y = 0.5; luz.x = -0.7; luz.y = 0.5; f.mira = -0.3; f.brillo = 0.85; va(e, 'telon', 1, 1.4); yield 0.8; yield habla('4j') + 0.9; habla('4k'); yield 1; guia(0, 0.1); f.mira = 0; const T = muro('piedra', { f: 0 }), U = muro('murohueco', { f: 0 }); e.piezas = [U, T, C]; son.crece(6, 0.24); va(U, 'f', 1, 1.1); va(T, 'f', 1, 1.1); luego(1.7, () => va(T, 'f', 0, 1.2)); yield cuando('4k', 1) + 0.2; asoma(-1.35); e.corte = UMBRAL; va(h, 'y', -0.52, 1.5); va(h, 'lado', 1.0, 3); yield 2.4; va(h, 'cuadro', ABIERTA + 12, 0.5); yield 0.7; f.brillo = 0; va(e, 'telon', 0, 0.4); yield 2; h.ver = 0; e.corte = -9;
    }
  }
  function* elMirador() {
    alSuelo(); e.dia = 0.55; e.fondo = [0.30, 0.27, 0.24]; e.niebla = 0.3; const C = pieza('castillo', 0, 3.4, { prof: 1.02, borra: 0.0018 }); e.piezas = [C]; meta.x = -0.8; meta.y = 0.45; f.mira = -0.3; va(e, 'telon', 1, 2.2); enciende(0.6); yield 1; yield habla('5a') + 0.6; va(e, 'dia', 0, 3.5); vaFondo(NOCHE, 3.5); f.brillo = 0.95; f.mira = 0.2; yield 1.4;
    // por lo alto de la muralla pasa alguien
    const D = pieza('dama', -0.86, 0.30, { base: SUELO + 0.625, prof: 1.02, borra: 0.0012, f: 0 }); e.piezas.push(D); va(D, 'f', 1, 1.5); va(D, 'x', -0.42, 6.5, recta); guia(-0.55, 0.5); f.mira = -0.4; habla('5b'); yield 6; va(D, 'f', 0, 1); va(e, 'telon', 0, 1); yield 1.2;
    cerca(); e.piezas = [muro('murohueco'), muro('piedra')]; const P = e.piezas[1]; meta.x = -0.5; meta.y = -0.2; f.mira = 0; f.brillo = 0.45; va(e, 'telon', 1, 1.4); yield 0.8; f.brillo = 1.1; guia(0, 0.05); yield habla('5c') + 0.3; asoma(-1.3); va(P, 'x', 0.34, 2.4); son.arrastre(0.9); va(h, 'x', -0.33, 0.1); va(h, 'y', -0.62, 2.4); habla('5d'); yield 4; acaba();
  }
  return {
    titulo: 'La última piedra', etiqueta: 'una pared de piedra a la que le falta un trozo.', intro: 'Castillo de la Concepción, Cartagena. Te pagan por levantar una pared y por no preguntar. La luz la llevas tú.',
    escenas: [elCastillo, laBoda, lasPiedras, elHueco, elMirador], elige: { escena: 3, botones: ['Dejarle la luz', 'Poner la piedra'], otra: 'Otra piedra' },
    portada() { cerca(); e.piezas = [muro('murohueco')]; asoma(-0.6); meta.x = luz.x = 0.15; meta.y = luz.y = 0.1; },
    ficha: `<h3>Documentado</h3><p>El castillo de la Concepción se levanta sobre una alcazaba de los siglos XII y XIII. La torre del homenaje se hizo por orden de Alfonso X, en el último cuarto del siglo XIII. Parte del castillo se derribó a partir del último tercio del XIX. Es monumento desde 1931 y desde 2002 tiene un centro de interpretación.</p>
<h3>Leyenda</h3><p>Cuentan que doña Sol quería a don Mendo de Acevedo y que la casaron con un noble italiano, Rodrigo Rocatti. Quiso liberar a Mendo, su marido la descubrió y la mandó emparedar viva. Mendo entró disfrazado de fraile y también lo descubrieron. Ella le anunció a su marido que moriría antes de veinte días, y murió el día veinte. Hay quien dice que la ha visto por el castillo.</p>
<h3>Dudoso</h3><p>No hemos encontrado ningún documento que hable de doña Sol. La web oficial del castillo no menciona la leyenda.</p>
<h3>Inventado</h3><p>El albañil, el hueco, el farol y los dos finales. El castillo y las figuras están dibujados de forma libre. Ninguna retrata a nadie.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://puertodeculturas.cartagena.es/ficha_castillo.asp?idioma=1">Cartagena Puerto de Culturas, Castillo de la Concepción</a><br /><a href="https://cartagenadelevante.com/2015/10/23/fantasmas-en-el-castillo-de-la-concepcion-de-cartagena/">Cartagena de Levante, Fantasmas en el castillo de la Concepción (2015)</a><br /><a href="https://misteriosenmurcia.wordpress.com/2016/12/17/el-castillo-de-los-patos-historia-y-leyenda/">Misterios en Murcia, El castillo de los patos (2016)</a></p>`,
  };
};
