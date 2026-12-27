// «Lo que sujeta el techo»: los niños de las minas de La Unión y una mano que no empuja.
export const piezas = ['castillete', 'mineros', 'falta', 'pozo', 'cubo', 'galeria', 'muchachos', 'derrumbe', 'sentado', 'cama'];
export default ({ e, f, h, luz, meta, CERRADA, ABIERTA, mezcla, suave, recta, cae, pieza, luego, va, di, habla, golpea, enciende, son, o, busca, guia, decide, reloj, acaba }) => {
  const PISO = -0.83, TECHO = 0.26;
  const bajoTierra = () => { e.mar = PISO; e.suelo = 1; e.oleaje = 0.6; f.hondura = PISO + 0.1; e.fondo = [0.034, 0.028, 0.024]; e.niebla = 0.4; son.ambiente(0.45, 0.8, 0); return pieza('galeria', 0, 3.6, { prof: 1.01, base: -1.012, borra: 0.0016 }); };
  const alSuelo = () => { e.mar = -0.5; e.suelo = 1; e.oleaje = 0.5; f.hondura = -0.42; e.niebla = 0.7; son.ambiente(1.2, 0.8, 0); };
  const anda = (p, v = 4.4) => { p.base = p.piso + 0.010 * Math.abs(Math.sin(e.t * v)); p.ang = 0.010 * Math.sin(e.t * v); };
  /** la mano grande que sale del suelo y apoya los dedos en el techo */
  const NINO = -0.62, MANO = 0.42, LADO = 1.42, candil = () => [NINO - 0.286, PISO + 0.128, 1, 0.55, 1.02];
  const sujeta = () => { Object.assign(h, { x: MANO, y: PISO - 0.13, lado: LADO, cuadro: ABIERTA, espejo: 1, ang: 0 }); e.blanda = 0.035; h.ver = Math.max(h.ver, suave(-0.35, 0.02, luz.y) * (f.brillo > 0.2 ? 1 : 0)); h.cuadro = ABIERTA + 1.1 * Math.sin(e.t * 1.7); };

  function* laSierra() {
    alSuelo(); const gente = pieza('mineros', -1.5, 1.5, { prof: 1.05, borra: 0.0022, piso: -0.5 }); e.piezas = [pieza('castillete', 0.25, 2.5, { prof: 1.02, borra: 0.0018 }), gente]; f.mueve = () => anda(gente); va(gente, 'x', 0.55, 24, recta); meta.x = -0.9; meta.y = 0; f.mira = -0.75; va(e, 'telon', 1, 2.2); enciende(); yield 1; va(f, 'mira', 0.2, 17); luego(4, () => guia(-0.35, -0.12)); luego(10, () => guia(0.05, -0.08));
    yield habla('1a') + 0.6; yield habla('1b') + 0.7; guia(0.5, 0.05); yield habla('1c') + 1.6;
  }
  function* elPozo() {
    e.mar = -1.4; e.suelo = 0; e.oleaje = 0; f.hondura = -0.75; e.fondo = [0.034, 0.028, 0.024]; e.niebla = 0.35; son.ambiente(0.5, 0.8, 0); const A = pieza('pozo', 0, 3.556, { base: -1, prof: 1.01, borra: 0.0016 }), B = pieza('pozo', 0, 3.556, { base: -3, prof: 1.01, borra: 0.0016 }), C = pieza('pozo', 0, 3.556, { base: 1, prof: 1.01, borra: 0.0016 }), cubo = pieza('cubo', 0.03, 1.72, { sube: true, base: 0.13, prof: 1.03, borra: 0.0018 }); e.piezas = [A, B, C, cubo];
    f.baja = 0.12; f.hondo = 0; f.mueve = (dt) => { f.hondo += f.baja * dt; const y = f.hondo % 2; A.base = -1 + y; B.base = -3 + y; C.base = 1 + y; cubo.ang = 0.012 * Math.sin(e.t * 0.9); if (f.brazo) h.y += f.baja * dt; };
    f.mira = 0; meta.x = 0.42; meta.y = 0.4; va(e, 'telon', 1, 2); enciende(); yield 1.2; const d = habla('2a'); yield 2; yield* busca(0.3, -0.45, 7, 0.32, 0.2); va(f, 'baja', 0.55, 2.5); son.madera(0.7); yield Math.max(1.2, d - 3);
    // pasa por detrás un brazo enorme que sube desde el fondo: el cubo baja a su lado
    Object.assign(h, { x: 0.1, y: -2.95, lado: 1.9, cuadro: ABIERTA + 14, ver: 1 }); e.blanda = 0.10; f.brazo = true; guia(0.1, 0.32); son.crece(6, 0.15); luego(2.4, () => son.gota()); yield 4.6; va(h, 'ver', 0, 1.6); va(e, 'telon', 0, 1.1); yield 1.7; f.brazo = false; f.mueve = null; h.ver = 0;
    const dentro = bajoTierra(), chicos = pieza('muchachos', 1.35, 1.35, { prof: 1.04, borra: 0.002, piso: PISO }); e.piezas = [dentro, chicos]; f.mueve = () => anda(chicos, 3.6); va(chicos, 'x', -0.75, 13, recta); f.mira = 0.6; va(f, 'mira', -0.4, 9); meta.x = 0.2; meta.y = -0.3; va(e, 'telon', 1, 1.4); enciende(0.9); yield 1; habla('2b'); guia(-0.3, -0.2); yield 7.2;
  }
  function* elTecho() {
    e.piezas = [bajoTierra()]; meta.x = -0.4; meta.y = -0.25; f.mira = 0; va(e, 'telon', 1, 2); enciende(); yield 1; const d = habla('3a'); guia(0.1, -0.1); yield 1.9; son.polvo(); e.temblor = 0.5; yield 0.7; golpea(son.derrumbe, 1); f.brillo = 0; va(e, 'telon', 0, 0.12); yield Math.max(2.6, d - 3); 
    e.piezas = [bajoTierra(), pieza('derrumbe', 0.05, 1.9, { prof: 1.03, borra: 0.002, base: PISO - 0.03 })]; e.niebla = 0.95; va(e, 'niebla', 0.45, 7); meta.x = -0.5; meta.y = 0.05; f.mira = 0; va(e, 'telon', 1, 1.6); enciende(0.85); yield 2.2; guia(0.55, 0.0); yield habla('3b') + 0.8; f.brillo = 0.35; yield 1.8;
  }
  function* laMano(repite) {
    const techo = bajoTierra(), nino = pieza('sentado', NINO, 1.02, { prof: 1.03, borra: 0.002, piso: PISO }), gente = pieza('mineros', 0.35, 1.7, { prof: 1.05, borra: 0.0022, piso: PISO }); e.piezas = [techo, nino, gente]; nino.f = 0; f.mueve = () => anda(gente);
    meta.x = -0.1; meta.y = -0.2; f.mira = 0.3; va(e, 'telon', 1, 1.8); enciende(); va(gente, 'x', 2.9, 11, recta); va(f, 'mira', 0.7, 6);
    if (!repite) { yield 0.8; yield habla('4a') + 0.2; } else yield 4;
    f.brillo = 0.42; f.mira = -0.4; guia(-0.1, -0.5); va(nino, 'f', 1, 1.8); e.llamas = [candil()]; e.llamas[0][2] = 0; va(e.llamas[0], 2, 1, 1.5); yield 1.6; yield habla('4b') + 0.8;
    f.mira = 0; const d = habla('4c'); son.madera(); son.polvo(); e.temblor = 0.35; f.mueve = sujeta; f.brillo = 1; yield Math.max(1.5, d - 1); yield* busca(0.2, 0.02, 8, 0.34, 0.3); son.crece(3, 0.2); yield 1.8; son.madera(1.2); habla('4d'); f.mira = 0.15; yield 4.2;
    if (yield* decide()) {
      guia(-0.35, -0.15); f.mira = -0.15; yield 0.6; yield habla('4e') + 0.7; va(nino, 'f', 0, 1.4); const L = e.llamas[0]; L[4] = 1.02; va(L, 1, PISO + 0.26, 1.2); yield 1; va(L, 0, 2.3, 7.5, recta); va(f, 'mira', 0.7, 6); luego(0.6, () => guia(0.9, -0.1)); habla('4f'); yield 3.4;
      // los dos han pasado: la mano se vence y el techo baja con ella
      son.madera(1.3); son.polvo(1.4); const t0 = reloj(); f.mueve = () => { const p = reloj() - t0, b = suave(0, 5.2, p); Object.assign(h, { x: MANO, y: PISO - 0.13 - 0.42 * b, lado: LADO, cuadro: mezcla(ABIERTA, CERRADA - 12, suave(1.5, 5, p)), ver: 1 }); techo.base = -1.012 - 0.7 * b; techo.raz = (2.025 + 0.7 * b) / 3.6; e.temblor = Math.max(e.temblor, 0.12 * (1 - b)); }; yield 4.6; golpea(son.derrumbe, 0.9); f.brillo = 0; va(e, 'telon', 0, 0.8); yield 3; f.mueve = null; h.ver = 0;
    } else {
      habla('4g'); son.derrumbe(0.8); f.mueve = () => { sujeta(); }; f.brillo = 0.9; f.manda = { x: 1.6, y: -0.2 }; f.mira = 0.7; va(e, 'telon', 0, 1.6); yield 2; f.mueve = null; f.manda = null; h.ver = 0; e.llamas = [];
      // arriba, la cuenta: en la fila queda un hueco
      alSuelo(); e.fondo = [0.020, 0.034, 0.056]; e.piezas = [pieza('falta', -0.1, 2.2, { prof: 1.05, borra: 0.002 })]; meta.x = -0.8; meta.y = 0.2; f.mira = 0.25; va(e, 'telon', 1, 0.8); enciende(0.9); guia(0.36, 0.0); yield 4.2; f.brillo = 0; va(e, 'telon', 0, 0.9); yield 1.4;
      // tu cuarto: baja del techo
      e.mar = -0.62; f.hondura = -0.5; e.fondo = [0.026, 0.026, 0.034]; e.niebla = 0.3; e.piezas = [pieza('cama', 0, 1.7, { prof: 1.03, borra: 0.0018 })]; meta.x = -0.2; meta.y = 0.12; f.mira = 0; va(e, 'telon', 1, 1.4); enciende(0.85); yield 0.9; habla('4h'); son.madera(1.4); son.polvo(0.7); yield 1.6; const t0 = reloj(); son.crece(6, 0.24);
      f.mueve = () => { const p = reloj() - t0; Object.assign(h, { x: 0.12, y: mezcla(2.75, 1.28, suave(0, 5.6, p)), lado: 1.7, ang: Math.PI, espejo: 1, cuadro: mezcla(ABIERTA, ABIERTA + 9, suave(3.4, 5.6, p)) + Math.sin(e.t * 2), ver: 1 }); e.blanda = mezcla(0.12, 0.035, suave(0, 5, p)); }; yield 2.4; son.madera(1.6); yield 3.3; golpea(son.derrumbe, 0.7); f.brillo = 0; va(e, 'telon', 0, 0.12); yield 2.8; f.mueve = null; h.ver = 0;
    }
  }
  function* laSierraHueca() {
    // la galería inundada
    const g = bajoTierra(); e.suelo = 0; e.mar = -0.42; e.oleaje = 0.25; f.hondura = -0.34; e.piezas = [g]; meta.x = -0.4; meta.y = -0.05; f.mira = 0; va(e, 'telon', 1, 2.2); enciende(0.8); luego(1.5, () => son.gota()); luego(4, () => son.gota(0.7)); yield 1.2; yield habla('5a') + 1.4; va(e, 'telon', 0, 1.1); yield 1.4;
    // la sierra, y debajo lo que la aguanta
    e.mar = -1.4; e.oleaje = 0; e.fondo = [0.020, 0.034, 0.056]; e.niebla = 0.5; f.hondura = -0.7; const S = 0.02, monte = pieza('castillete', 0, 2.1, { prof: 1.03, borra: 0.0018, base: S }); e.piezas = [monte]; meta.x = 0.25; meta.y = 0.5; f.mira = 0; va(e, 'telon', 1, 2); f.brillo = 0.9; yield 1; habla('5b'); yield 3.6; guia(0.05, -0.35); Object.assign(h, { x: 0, y: -2.6, lado: 1.35, cuadro: ABIERTA, ver: 1 }); e.blanda = 0.045; va(h, 'y', S - 1.18, 4); yield 4.1; son.madera(0.9); e.temblor = 0.3; habla('5c'); f.mueve = () => { const r = 0.008 * Math.sin(e.t * 1.1); h.y = S - 1.18 + r; monte.base = S + r; h.cuadro = ABIERTA + Math.sin(e.t * 1.3); }; yield 4; acaba();
  }
  return {
    titulo: 'Lo que sujeta el techo', etiqueta: 'una galería de mina apuntalada con maderos.', intro: 'En las minas de La Unión trabajaban niños de ocho años. Cuando el techo crujía, alguien lo sujetaba. La luz la llevas tú.',
    escenas: [laSierra, elPozo, elTecho, laMano, laSierraHueca], elige: { escena: 3, botones: ['Ir a por el niño', 'Salir corriendo'], otra: 'Otro turno' },
    portada() { e.piezas = [bajoTierra()]; e.niebla = 0.6; Object.assign(h, { x: MANO, y: PISO - 0.13, lado: LADO, cuadro: ABIERTA, ver: 1 }); e.blanda = 0.05; },
    ficha: `<h3>Documentado</h3><p>En la cuenca minera de Cartagena y La Unión los menores fueron, de media, cerca del treinta por ciento de la plantilla: el doble que en el resto de España. Se falsificaban papeles para que bajaran niños de ocho o diez años. Cobraban entre treinta y cincuenta céntimos al día. Lo estudió Miguel Ángel González Vergara.</p><p>También es real el accidente de mayo de 1884. Lo contó El Eco de Cartagena, que lo llamó casual y dijo que las labores estaban en buen estado.</p>
<h3>Dudoso</h3><p>La profundidad es la que se da para la mina Las Matildes, en El Beal. Otros pozos de la sierra eran más o menos hondos.</p>
<h3>Inventado</h3><p>La mano, el turno que haces tú, el niño del fondo y los dos finales. No conocemos ninguna leyenda minera que los cuente. El castillete, el cubo y la galería son de su tiempo, pero no copian ninguna mina.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes y la voz también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://doi.org/10.14201/fdp.24751">M. Á. González Vergara, sobre el trabajo infantil en la minería de Cartagena-La Unión (2013)</a><br /><a href="https://murciatoday.com/the-matildes-mine-in-el-beal_5804-a.html">Murcia Today, la mina Las Matildes</a></p>`,
  };
};
