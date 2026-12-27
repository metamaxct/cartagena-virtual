// «Debajo de casa»: el Teatro Romano, enterrado bajo un barrio de pescadores, y un público que sigue esperando.
export const piezas = ['escenario', 'gradas', 'barrio', 'patiopozo', 'tapado', 'vecino', 'reverencia', 'hondo', 'gradashoy', 'publico', 'tablado'];
export const manos = ['palmas'];
export default ({ e, f, h, luz, meta, VOZ, mezcla, suave, recta, cae, pieza, luego, va, vaFondo, habla, golpea, enciende, son, busca, guia, decide, reloj, acaba }) => {
  const SUELO = -0.5, TIERRA = [0.034, 0.028, 0.024], alSuelo = (y = SUELO) => { e.mar = y; e.suelo = 1; e.oleaje = 0.4; f.hondura = y + 0.08; son.ambiente(0.7, 0.8, 0); };
  const cuando = (n, i) => VOZ[n].r[i]?.[0] ?? 0;
  /** el público: tres filas de manos. quietud 0 = aplauden, 1 = abiertas y calladas */
  const publico = (base, quietud, fuerza = 1) => { e.fuente = 'palmas'; Object.assign(e.coro, [0.80, base, 0.92, fuerza]); e.palmeo[1] = quietud; e.palmeo[2] = 0.05; };
  /** una sola pareja de manos que da palmadas a compás; suena cada vez que se juntan */
  const palmea = (compas = 30, fuerza = 1) => { const n = (h.cuadro + compas / 60) % 96; if (Math.floor(n / 24) !== Math.floor(h.cuadro / 24)) son.palma(fuerza); h.cuadro = n; };
  const pareja = (x, y, lado) => { e.fuente = 'palmas'; e.blanda = 0.05; Object.assign(h, { x, y, lado, cuadro: 12, ver: 1, ang: 0, espejo: 1 }); };
  // ——— el patio de la casa, con el pozo en medio ———
  const PATIO = 3.1, HOMBRE = 1.05, BROCAL = SUELO + 0.29;
  const patio = (tex = 'patiopozo') => { alSuelo(); e.niebla = 0.45; e.piezas = [pieza(tex, 0, PATIO, { prof: 1.02, borra: 0.0018 })]; };
  const farol = (V) => { e.llamas = [[V.x + 0.083, V.base + 0.365, 0.9, 0.42, V.prof]]; };
  const anda = (p, v = 4) => { p.base = e.mar + 0.008 * Math.abs(Math.sin(e.t * v)); p.ang = 0.008 * Math.sin(e.t * v); };

  function* elTeatro() {
    alSuelo(); e.niebla = 0.55; const A = pieza('escenario', 0, 2.75, { prof: 1.02, borra: 0.0018 }), G = pieza('gradas', 0.22, 3.3, { prof: 1.03, borra: 0.002, f: 0 }); e.piezas = [A, G]; meta.x = -0.7; meta.y = 0.1; f.mira = -0.4; va(f, 'mira', 0.3, 9); va(e, 'telon', 1, 2.3); enciende(); yield 1; luego(2.5, () => guia(0.5, 0.15)); yield habla('1a') + 0.9;
    habla('1b'); f.mira = 0; guia(0, 0.1); yield cuando('1b', 1) - 0.1; golpea(son.derrumbe, 1); va(A, 'base', SUELO - 1.4, 2.4, cae); va(A, 'ang', 0.05, 2.4, cae); va(G, 'f', 1, 1.6); e.niebla = 0.95; va(e, 'niebla', 0.6, 5);
    yield Math.max(1.6, cuando('1b', 2) - cuando('1b', 1)); son.polvo(1.2); guia(0.1, 0.55); f.mira = 0.3; va(e, 'mar', 0.34, 7.5); va(f, 'hondura', 0.42, 7.5); luego(2.2, () => son.polvo(0.9)); luego(4.4, () => son.polvo(0.7)); yield 7.4;
  }
  function* elBarrio() {
    alSuelo(-0.42); e.niebla = 0.55; const B = pieza('barrio', 0, 3.3, { prof: 1.03, borra: 0.0018, base: -1.3 }); e.piezas = [B]; meta.x = -0.6; meta.y = 0.2; f.mira = -0.5; va(e, 'telon', 1, 1.8); enciende(); yield 0.8; habla('2a'); yield 0.3; va(B, 'base', e.mar, 5.2); son.madera(0.6); luego(2, () => son.madera(0.5)); yield Math.max(4.4, VOZ['2a'].d - 1);
    va(f, 'mira', 0.6, 7); luego(1.5, () => guia(0.55, 0.32)); yield habla('2b') + 0.6;
    // se baja: el suelo sube hasta taparlo todo, y debajo están las gradas
    va(e, 'mar', 1.25, 3.2); va(B, 'base', 1.25, 3.2); son.ambiente(0.2, 1.5, 0); yield 2.9; va(e, 'telon', 0, 0.3); yield 0.5;
    alSuelo(-0.55); son.ambiente(0.25, 1, 0); e.fondo = [...TIERRA]; e.niebla = 0.85; e.piezas = [pieza('gradas', 0.22, 3.3, { prof: 1.03, borra: 0.002 })]; f.brillo = 0.75; meta.x = -0.6; meta.y = 0; luz.x = -0.8; f.mira = -0.4; va(f, 'mira', 0.6, 7); va(e, 'telon', 1, 1.6); yield 1; luego(0.8, () => guia(0.5, 0.25)); luego(2.4, () => son.gota(0.6)); yield habla('2c') + 2.6;
  }
  function* elPozo() {
    patio(); const V = pieza('vecino', -1.16, HOMBRE, { prof: 1.05, borra: 0.0022 }); e.piezas.push(V); f.mueve = () => { anda(V); farol(V); }; meta.x = -0.45; meta.y = 0.1; f.mira = -0.7; va(e, 'telon', 1, 2); enciende(0.85); yield 0.8; va(V, 'x', -0.52, 5.5, recta); va(f, 'mira', -0.15, 6); son.pasos(8, 0.45); const d = habla('3a'); yield Math.max(5.6, d + 0.3); f.mueve = () => farol(V); V.base = e.mar; V.ang = 0; son.gota(1); yield 1.3; yield habla('3b') + 0.9;
    // por el brocal asoman las puntas de unos dedos que dan palmas
    pareja(0, BROCAL - 0.66, 0.5); e.corte = BROCAL - 0.02; guia(0.12, 0.1); f.mira = 0; va(h, 'y', BROCAL - 0.13, 2.2); f.mueve = () => { farol(V); palmea(26, 0.8); }; yield 2.6; yield habla('3c') + 2.6; va(h, 'y', BROCAL - 0.7, 1.2, cae); yield 1.2; h.ver = 0; f.mueve = () => farol(V); yield 0.8;
  }
  // ——— dentro del pozo ———
  const sala = (quietud = 1) => { e.mar = -1.9; e.suelo = 0; e.oleaje = 0; f.hondura = -0.7; e.fondo = [...TIERRA]; e.niebla = 0.3; e.llamas = []; son.ambiente(0.15, 0.6, 0); publico(-1.06, quietud); };
  /** las mismas manos, quietas y abiertas hacia quien mira */
  const palmasAbiertas = (base, q = {}) => pieza('publico', 0, 3.6, { base, prof: 1.02, borra: 0.004, f: 0, ...q });
  function* laFuncion(repite) {
    sala(0); e.coro[1] = -3.2; e.coro[3] = 1; const FIN = repite ? 1.6 : 5.6; f.hondo = 0; f.baja = 0.2; e.piezas = [0, 1, 2, 3].map(() => pieza('hondo', 0, 3.556, { base: -1, prof: 1.01, borra: 0.0016 }));
    // cuatro tramos de pared que suben; cuando se acaban, queda la sala abierta
    f.mueve = (dt) => { f.hondo = Math.min(FIN, f.hondo + f.baja * dt); e.piezas.forEach((p, i) => { p.base = 0.35 - FIN + f.hondo + i * 2; }); }; f.mueve(0);
    meta.x = 0; meta.y = 0.35; f.mira = 0; va(e, 'telon', 1, 1.8); enciende(0.9); yield 0.8;
    if (!repite) { habla('4a'); yield 1.4; yield* busca(0, -0.3, 6, 0.36, 0.2); va(f, 'baja', 1.05, 2.5); }
    else va(f, 'baja', 0.8, 1);
    yield () => f.hondo > FIN - 1.1; const s1 = cuando('4b', 1), calla = Math.max(2.4, cuando('4b', 3) - s1 - 0.1); pareja(0.05, -1.75, 0.95); va(h, 'y', -1.02, 2.4); const m0 = f.mueve; f.mueve = (dt) => { m0(dt); palmea(30, 1); }; yield 1.6; if (!repite) habla('4b'); yield Math.max(1.4, s1);
    son.aplauso(calla, 1, 0.5); va(e.coro, 1, -1.06, 2.2); va(h, 'ver', 0, 2); f.mira = 0; guia(0.1, 0.1); yield calla; f.mueve = m0; h.ver = 0; va(e.palmeo, 1, 1, 0.25); f.mueve = null; const P = palmasAbiertas(-1.25); e.piezas = [...e.piezas.filter((p) => p.base < 1).slice(0, 3), P]; va(e.coro, 3, 0, 0.5); va(P, 'f', 1, 0.5); va(P, 'base', -1.02, 1.6); f.brillo = 0.85; yield 1.7; if (!repite) yield habla('4c') + 0.6; habla('4d'); yield 2;
    if (yield* decide()) {
      f.brillo = 1.35; guia(-0.1, 0.35); va(e.piezas[e.piezas.length - 1], 'base', -0.9, 5); yield 0.6; yield habla('4e') + 1.6; f.mueve = null; va(e, 'telon', 0, 0.8); yield 1;
      patio(); e.fondo = [0.020, 0.034, 0.056]; e.coro[3] = 0; const R = pieza('reverencia', 0.48, HOMBRE * 0.85, { prof: 1.05, borra: 0.0022, f: 0 }), V = pieza('vecino', 0.40, -HOMBRE, { prof: 1.05, borra: 0.0022 }); e.piezas.push(V, R); meta.x = 0.3; meta.y = 0.25; f.mira = 0.3; va(e, 'telon', 1, 1.2); f.brillo = 0.9; yield 0.9; const d = habla('4f'); yield Math.max(1.4, d - 1.7); va(V, 'f', 0, 0.9); va(R, 'f', 1, 0.9); yield 2.2; son.aplauso(5.5, 1.3, 0.12); e.temblor = 0.5; guia(0.02, -0.02); f.brillo = 1.35; yield 5; va(e, 'telon', 0, 1); yield 1.3;
      alSuelo(-0.42); e.llamas = []; e.piezas = [pieza('barrio', 0, 3.3, { prof: 1.03, borra: 0.0018 })]; e.niebla = 0.2; e.fondo = [0.30, 0.27, 0.24]; e.dia = 0.6; f.brillo = 0.55; meta.x = -0.4; meta.y = 0.35; f.mira = -0.4; va(f, 'mira', 0.4, 8); va(e, 'telon', 1, 1.6); son.gallo(); luego(2.5, () => guia(0.35, 0.4)); yield 1.8; yield habla('4g') + 1.8;
    } else {
      f.brillo = 0.2; f.mueve = null; va(e, 'telon', 0, 0.7); yield 0.9; e.coro[3] = 0;
      patio('tapado'); e.fondo = [0.020, 0.034, 0.056]; const V = pieza('vecino', -0.56, HOMBRE, { prof: 1.05, borra: 0.0022 }); e.piezas.push(V); f.mueve = () => farol(V); meta.x = 0.15; meta.y = 0.15; f.mira = -0.1; va(e, 'telon', 1, 0.5); golpea(son.puerta, 0.8); f.brillo = 0.8; yield 0.7; yield habla('4h') + 1.6; const d = habla('4i'); yield d + 0.3;
      for (let i = 0; i < 3; i++) { golpea(son.puerta, 1.1); const T = e.piezas[0]; T.base = SUELO + 0.012; va(T, 'base', SUELO, 0.25); yield 1.05; } yield 0.5; yield habla('4j') + 0.6; f.mueve = null; e.llamas = []; f.brillo = 0; va(e, 'telon', 0, 0.8); yield 1.3; habla('4k'); yield VOZ['4k'].d + 0.3;
      // la función eres tú: el escenario entero, y ellos delante
      sala(1); e.coro[3] = 0; f.hondura = -0.3; e.suelo = 1; e.fondo = [...TIERRA]; e.niebla = 0.25; const M = palmasAbiertas(-1.3, { f: 1, prof: 1.06 }); e.piezas = [pieza('tablado', 0, 2.5, { base: -0.34, prof: 1.0, borra: 0.003, f: 0.7 }), pieza('vecino', 0, 0.8, { base: -0.16, prof: 1.02, borra: 0.002 }), M]; e.llamas = [[0.063, -0.16 + 0.28, 0.9, 0.4, 1.02]]; meta.x = 0.05; meta.y = 0.2; luz.x = 0.05; luz.y = 0.2; f.mira = 0; va(e, 'telon', 1, 2.2); f.brillo = 1.15; va(M, 'base', -1.16, 4); yield 4; publico(-1.16, 0, 0); va(e.coro, 3, 1, 0.3); va(M, 'f', 0, 0.3); son.aplauso(6.5, 1.5, 0.08); e.temblor = 0.5; va(e.coro, 1, -1.05, 5); yield 5; f.brillo = 0; va(e, 'telon', 0, 1); yield 2.6; e.coro[3] = 0;
    }
  }
  function* hoy() {
    alSuelo(); e.dia = 0.55; e.fondo = [0.26, 0.25, 0.25]; e.niebla = 0.2; const G = ['gradashoy', 'gradas'].map((t, i) => pieza(t, 0.22, 3.3, { prof: 1.02, borra: 0.0018, f: 1 - i })); e.piezas = G; meta.x = -0.7; meta.y = 0.35; f.mira = -0.4; va(f, 'mira', 0.5, 9); va(e, 'telon', 1, 2.2); enciende(0.7); yield 1; luego(2, () => guia(0.35, 0.45)); yield habla('5a') + 0.5; yield habla('5b') + 0.9; va(e, 'dia', 0, 3.5); va(G[1], 'f', 1, 1.5); va(G[0], 'f', 0, 3); vaFondo([0.020, 0.034, 0.056], 3.5); f.brillo = 0.95; f.mira = -0.25; guia(-0.25, 0.25);
    pareja(-0.28, -1.3, 0.85); va(h, 'y', -0.56, 2.4); const s = Math.max(2.6, cuando('5c', 1)); habla('5c'); yield s - 0.1; va(h, 'cuadro', 24, 0.35, cae); yield 0.35; son.palma(1.4); va(h, 'cuadro', 36, 0.7); yield 2.2; va(h, 'y', -1.3, 1.6, cae); yield habla('5d') + 1.3;
    // y alguien contesta
    h.ver = 0; son.palma(0.6); yield 0.9; son.palma(0.8); e.coro[1] = -1.9; publico(-1.9, 0, 0.9); va(e.coro, 1, -0.74, 2); son.aplauso(3.6, 1, 0.3); f.brillo = 0.5; yield 3; acaba();
  }
  return {
    titulo: 'Debajo de casa', etiqueta: 'el patio de una casa pobre, de noche, con un pozo en el centro.', intro: 'Barrio de Pescadores, Cartagena. De noche, algo suena en el pozo de casa. La luz la llevas tú.',
    escenas: [elTeatro, elBarrio, elPozo, laFuncion, hoy], elige: { escena: 3, botones: ['Asomarse con la luz', 'Tapar el pozo'], otra: 'Otra función' },
    portada() { patio(); e.niebla = 0.55; const V = pieza('vecino', -0.52, HOMBRE, { prof: 1.05, borra: 0.0022 }); e.piezas.push(V); farol(V); },
    ficha: `<h3>Documentado</h3><p>El teatro romano de Cartagena tenía sitio para unas siete mil personas. La escena se destruyó entre los siglos II y III. Encima hubo un mercado hecho con sus piedras, un barrio bizantino, otro islámico y, desde el siglo XVI, el Barrio de Pescadores. Las casas tenían pozos y fosas que bajaban hasta los restos antiguos.</p><p>Se empezó a excavar en octubre de 1988. En febrero de 1990 se identificó como teatro. El museo abrió en 2008.</p>
<h3>Dudoso</h3><p>Hasta 1990 no se supo con seguridad que allí había un teatro. Que antes alguien lo sospechara depende de quién lo cuente. Los tres golpes que avisan del comienzo son una costumbre del teatro moderno, no del romano.</p>
<h3>Inventado</h3><p>Las palmas, el vecino, su casa y los dos finales. No hemos encontrado ninguna leyenda que hable de ellos. El escenario, el barrio y las gradas están dibujados de forma libre. Ninguna figura retrata a nadie.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes y la voz también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://revistas.um.es/car/article/download/68341/65771">Ramallo, San Martín y Ruiz, sobre el descubrimiento del teatro (1993)</a><br /><a href="https://revistas.um.es/apa/article/download/404421/274141/1355951">Ramallo, Ruiz, Murcia y Guillermo, sobre lo que hubo encima (2013)</a><br /><a href="https://teatroromano.cartagena.es/historia_hallazgo.asp?idioma=2">Museo del Teatro Romano, el hallazgo</a></p>`,
  };
};
