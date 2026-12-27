// «El santo que volvió»: la leyenda de San Ginés de la Jara, del manto sobre el mar a la caja que rasca.
export const piezas = ['nave', 'peregrino', 'monte', 'monasterio', 'bodega', 'caja', 'cajaabierta', 'cupula', 'halcon', 'ermitarota'];
export default ({ e, f, h, luz, meta, NOCHE, CERRADA, ABIERTA, mezcla, suave, recta, cae, pieza, luego, va, di, habla, golpea, enciende, son, o, busca, guia, decide, reloj, acaba }) => {
  const punta = 0.85;  // lo que sobresale la mano abierta por encima de su centro, en lados
  const mar = (oleaje, ruido = 1) => { e.mar = -0.42; e.suelo = 0; e.oleaje = oleaje; f.hondura = -0.36; son.ambiente(ruido, 0.8); };
  const alSuelo = (y = -0.5) => { e.mar = y; e.suelo = 1; e.oleaje = 0.4; f.hondura = y + 0.08; son.ambiente(1.0, 0.8, 0.25); };
  const barco = (x, ancho) => pieza('nave', x, ancho, { prof: 1.03, borra: 0.0018, base: e.mar - 0.07 }), mece = (p, a = 0.045, y0 = e.mar - 0.07) => { p.base = y0 + 0.022 * Math.sin(e.t * 1.25); p.ang = a * Math.sin(e.t * 0.95); };

  function* laTormenta() {
    mar(1.5, 1.9); e.niebla = 0.8; const n = barco(-0.55, 1.75); e.piezas = [n]; f.mueve = () => mece(n, 0.075); va(n, 'x', -0.25, 9); meta.x = -0.9; meta.y = 0.15; f.mira = -0.4; va(e, 'telon', 1, 2.4); enciende(); yield 1; luego(1.6, () => son.ola(0.8)); luego(6, () => son.ola(1)); luego(4, () => guia(-0.3, 0.3)); yield habla('1a') + 0.5; const d = habla('1b'); yield 4.4; son.ola(1);
    const santo = pieza('peregrino', 0.95, 1.25, { prof: 1.05, borra: 0.002, base: e.mar - 0.045, f: 0 }); e.piezas = [n, santo]; f.mueve = () => { mece(n, 0.075); mece(santo, 0.02, e.mar - 0.045); if (h.ver) { h.x = santo.x; h.y = santo.base + 0.03 - 0.78 * punta; h.cuadro = ABIERTA + 1.2 * Math.sin(e.t * 1.4); } }; va(santo, 'f', 1, 1.3); va(n, 'x', -1.5, 11); f.mira = 0.7; guia(0.55, 0.25); yield Math.max(1.6, d - 3.6);
    e.oleaje = 1.0; e.sumergida = 1; f.hondura = -0.92; Object.assign(h, { x: 0.95, lado: 0.78, cuadro: ABIERTA, ver: 1 }); e.blanda = 0.035; habla('1c'); yield 1.8; yield* busca(0.72, -0.72, 7, 0.3, 0.6); son.crece(4, 0.14); yield 3.4;
  }
  function* laErmita() {
    alSuelo(-0.62); e.niebla = 0.65; const W = 2.9, m = pieza('monte', 0, W, { prof: 1.03, borra: 0.0018, base: -0.62 }), alto = -0.62 + W * 0.5625 * 0.425; e.piezas = [m]; meta.x = -0.55; meta.y = 0.35; f.mira = 0; va(e, 'telon', 1, 2.2); enciende(); yield 1; const d = habla('2a'); luego(2, () => guia(-0.25, 0.3)); yield 2.6;
    // una mano baja del cielo, posa los dedos en la cúpula y se retira
    const L = 1.0; Object.assign(h, { x: 0.02, y: 2.6, lado: L, cuadro: CERRADA - 14, ang: Math.PI, ver: 1 }); e.blanda = 0.05; va(h, 'y', alto + L * 0.62, 4.6); son.crece(5, 0.1); yield Math.max(4.7, d - 2.6); e.temblor = 0.2; yield 0.5; va(h, 'cuadro', ABIERTA + 4, 1.4); yield 0.7; va(h, 'y', 2.6, 4); e.llamas = [[0, alto - 0.115, 0, 0.6, 1.03]]; va(e.llamas[0], 2, 1, 1.6); yield 0.8; yield habla('2b') + 1.8;
  }
  function* laPeste() {
    alSuelo(); e.niebla = 0.7; const W = 2.7, X = 0, vent = [70, 110, 150, 190, 230, 270, 310, 350].map((x) => X + W * (x / 540 - 0.5)), y = -0.5 + W * 0.5625 * 0.205; e.piezas = [pieza('monasterio', X, W, { prof: 1.03, borra: 0.0018 })]; e.llamas = vent.map((x) => [x, y, 0.85, 0.5, 1.03]); f.mira = -0.45; meta.x = 0.65; meta.y = 0.3; va(e, 'telon', 1, 2.2); enciende(0.75); yield 1; const d = habla('3a'); son.campana(0.6); yield Math.max(1, d - 1.4);
    // la mano pasa por encima del tejado y las ventanas se apagan según pasa
    const t0 = reloj(); son.crece(8, 0.2); e.giroB = [1, 0]; guia(0.4, 0.42); f.mueve = () => { const p = reloj() - t0; e.garra = [mezcla(-2.9, 0.15, suave(0, 8.5, p)), 0.24 + 0.02 * Math.sin(e.t), 1.35, 1]; e.cuadroG = mezcla(40, 108, suave(0, 8, p)); e.blandaG = 0.085; };
    yield 2.6; for (let i = 0; i < 8; i++) { va(e.llamas[i], 2, 0, 0.5); if (i % 2 === 0) son.sopla(); yield 0.62; } f.brillo = 0.3; habla('3b'); yield 1.9; va(e, 'telon', 0, 1); yield 1.1; f.mueve = null; e.garra[3] = 0;
    alSuelo(-0.62); const M = 2.9, alto = -0.62 + M * 0.5625 * 0.425; e.piezas = [pieza('monte', 0, M, { prof: 1.03, borra: 0.0018, base: -0.62 })]; e.llamas = [[0, alto - 0.115, 1, 0.7, 1.03]]; f.mira = 0; va(e, 'telon', 1, 1.2); f.brillo = 0.16; yield 3.6; va(e.llamas[0], 2, 0, 1.4); son.campana(0.5); yield 3;
  }
  // ——— la bodega ———
  const PLAN = -0.72, bodega = () => { e.mar = -1.4; e.suelo = 0; e.oleaje = 0; f.hondura = -0.55; e.fondo = [0.032, 0.028, 0.026]; e.niebla = 0.25; son.ambiente(0.6, 0.8, 0.5); const b = pieza('bodega', 0, 3.75, { prof: 1.01, borra: 0.0016, base: -1.09 }), c = pieza('caja', 0.02, 0.92, { prof: 1.03, borra: 0.0016, base: PLAN, raz: 0.601 }); e.piezas = [b, c]; f.tiembla = 0; f.mueve = (dt) => { const a = 0.014 * Math.sin(e.t * 0.8); b.ang = a; f.tiembla *= Math.exp(-dt * 5); c.ang = a + f.tiembla * 0.012 * Math.sin(e.t * 47); c.x = 0.02 + f.tiembla * 0.006 * Math.sin(e.t * 61); }; return c; };
  const rasca = (v) => { son.rasca(v); f.tiembla = v; };
  function* laCaja(repite) {
    if (!repite) { mar(0.7, 1); e.niebla = 0.6; const n = barco(-0.7, 1.5); e.piezas = [n]; f.mueve = () => mece(n); va(n, 'x', 0.35, 12, recta); meta.x = 0.2; meta.y = 0.3; f.mira = -0.2; va(e, 'telon', 1, 2); enciende(0.9); yield 0.8; yield habla('4a') + 0.8; va(e, 'telon', 0, 1); yield 1.2; }
    const c = bodega(); meta.x = -0.5; meta.y = 0.1; f.mira = 0; va(e, 'telon', 1, 1.8); enciende(0.95); luego(1, () => son.madera(0.6)); yield 0.8; yield habla('4b') + 1.2; f.brillo = 0.5; yield 1; rasca(0.55); yield 1.6; const d = habla('4c'); guia(-0.25, -0.1); f.brillo = 0.9; yield d + 0.2; rasca(1); yield 1.9; rasca(1.2); habla('4d'); yield 2.2;
    if (yield* decide()) {
      guia(0.05, 0.02); yield 0.9; son.madera(1.3); yield 0.6; c.tex = 'cajaabierta'; e.temblor = 0.4; f.brillo = 1.15; yield 1.4; yield habla('4e') + 1.6; f.brillo = 0; va(e, 'telon', 0, 1); yield 1.4;
      // la nave sigue; él vuelve
      mar(0.6, 1.1); e.fondo = [...NOCHE]; const n = barco(0.75, 1.15), s = pieza('peregrino', -0.1, -0.62, { prof: 1.05, borra: 0.002, base: e.mar - 0.03 }); e.piezas = [n, s]; f.mueve = () => { mece(n); mece(s, 0.02, e.mar - 0.03); }; va(n, 'x', 1.5, 9, recta); va(s, 'x', -1.05, 9, recta); meta.x = -0.4; meta.y = 0.2; f.mira = -0.1; va(f, 'mira', -0.75, 7); va(e, 'telon', 1, 1.6); enciende(0.9); yield 1.6; habla('4f'); guia(-0.9, 0.15); yield 5.4;
    } else {
      f.brillo = 0; yield 0.5; va(e, 'telon', 0, 0.8); yield 1.2; alSuelo(); e.fondo = [...NOCHE]; e.niebla = 0.5; const q = pieza('caja', 0, 1.15, { prof: 1.03, borra: 0.0016 }); e.piezas = [q]; f.mueve = null; meta.x = -0.55; meta.y = 0.25; f.mira = 0; va(e, 'telon', 1, 1.6); enciende(); yield 0.8; habla('4g'); yield 2.6; son.madera(1.2); q.tex = 'cajaabierta'; e.temblor = 0.3; yield 3.2;
      f.brillo = 0.55; guia(0.35, 0.12); habla('4h'); const t0 = reloj(); son.crece(6, 0.26); e.giroB = [1, 0]; f.mueve = () => { const p = reloj() - t0; e.garra = [mezcla(-3, -0.98, suave(0, 5.4, p)), mezcla(0.04, -0.17, suave(0.55, 1, p / 5.4)), 1.3, 1]; e.cuadroG = mezcla(98, 72, suave(1, 5.4, p)); e.blandaG = mezcla(0.13, 0.04, suave(0.5, 5, p)); }; yield 3; son.rasca(1.2); yield 2.5; golpea(son.puerta, 1); f.brillo = 0; va(e, 'telon', 0, 0.15); yield 2.6; f.mueve = null; e.garra[3] = 0;
    }
  }
  function* laCupula() {
    alSuelo(-0.62); e.niebla = 0.7; e.piezas = [pieza('monte', 0, 2.9, { prof: 1.03, borra: 0.0018, base: -0.62 })]; meta.x = 0.6; meta.y = 0.25; f.mira = 0; va(e, 'telon', 1, 2.2); enciende(0.8); yield 1; yield habla('5a') + 0.6; va(e, 'telon', 0, 0.9); yield 1.1;
    // la tumba: los pájaros que la cruzan caen dentro
    alSuelo(-0.72); e.niebla = 0.55; const W = 1.7, B = -0.72, boca = B + W * 0.5625 * 0.76, cup = pieza('cupula', 0, W, { prof: 1.02, borra: 0.0018, base: B }), ave = pieza('halcon', -1.5, 0.36, { prof: 1.05, borra: 0.0022, base: 0.5 }); e.piezas = [cup, ave]; meta.x = -0.35; meta.y = 0.42; f.mira = 0; va(e, 'telon', 1, 1.6); enciende(0.95);
    const L = 0.62; f.mueve = () => { if (!f.preso) { ave.base = 0.5 + 0.03 * Math.sin(e.t * 2.1); ave.ang = 0.05 * Math.sin(e.t * 2.1); } }; f.preso = false; va(ave, 'x', -0.03, 7.4, (x) => 1 - (1 - x) ** 1.4); const d = habla('5b'); luego(2, () => son.aleteo(0.6)); yield 4.6; Object.assign(h, { x: 0, y: boca - 1.5, lado: L, cuadro: ABIERTA + 2, ver: 1 }); e.blanda = 0.03; va(h, 'y', boca - 0.10, 2.6); guia(0.3, 0.45); yield 2.7; son.aleteo(1); va(h, 'cuadro', CERRADA, 0.35); f.preso = true; va(ave, 'base', boca + 0.12, 0.3); yield 0.45; e.temblor = 0.6; son.puerta(0.5); va(ave, 'base', boca - 0.75, 1.0, cae); va(h, 'y', boca - 1.15, 1.0, cae); va(ave, 'ang', -0.9, 1); luego(0.75, () => { ave.f = 0; }); yield Math.max(2, d - 7.8); f.mueve = null; h.ver = 0; va(e, 'telon', 0, 1); yield 1.2;
    alSuelo(); e.niebla = 0.85; const p = pieza('halcon', -1.6, 0.26, { prof: 1.05, borra: 0.0022, base: 0.62 }); e.piezas = [pieza('ermitarota', 0.1, 2.1, { prof: 1.03, borra: 0.0018 }), p]; meta.x = -0.6; meta.y = 0.25; f.mira = 0; va(e, 'telon', 1, 2); enciende(0.85); yield 1; habla('5c'); yield 2.6; f.mueve = () => { p.ang = 0.05 * Math.sin(e.t * 2.1); }; va(p, 'x', 0.09, 5, recta); guia(0.1, 0.45); yield 5; f.mueve = null; son.aleteo(0.8); va(p, 'ang', -1.0, 0.7); va(p, 'base', -0.55, 0.95, cae); yield 0.9; p.f = 0; f.brillo = 0.4; yield 1.6; acaba();
  }
  return {
    titulo: 'El santo que volvió', etiqueta: 'una nave medieval en un mar de papel, de noche.', intro: 'San Ginés de la Jara cruzó el mar sobre su manto. Después se llevaron su cuerpo en una caja. La luz la llevas tú.',
    escenas: [laTormenta, laErmita, laPeste, laCaja, laCupula], elige: { escena: 3, botones: ['Abrir la caja', 'No abrirla'], otra: 'Velarla otra vez' },
    portada() { mar(0.7, 0.8); const s = pieza('peregrino', 0, 1.05, { prof: 1.05, borra: 0.002, base: e.mar - 0.045 }); e.piezas = [s]; Object.assign(h, { x: 0, y: s.base + 0.03 - 0.78 * punta, lado: 0.78, cuadro: ABIERTA, ver: 1 }); e.sumergida = 1; },
    ficha: `<h3>Es leyenda</h3><p>Casi todo lo que oyes lo cuenta la leyenda de San Ginés de la Jara, estudiada por Juan Torres Fontes: el hijo del rey de Francia, la tormenta, el manto, la ermita de los ángeles, los veinticinco años, la peste, el sobrino que rompe su promesa y la caja que llega vacía.</p>
<h3>Documentado</h3><p>El geógrafo al-Himyari escribió que cerca de Cartagena había un convento con una tumba bajo una cúpula abierta por arriba, y que ningún pájaro podía cruzarla. Hablaba de una mártir, no de un santo. Que sea el mismo lugar es una lectura de los historiadores.</p><p>El monasterio de San Ginés existe, y las ermitas del monte Miral están en ruinas.</p>
<h3>Inventado</h3><p>La vela en la bodega, lo que rasca, la mano y los dos finales. La nave, la cúpula y la ermita son dibujos libres, no reconstrucciones.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes y la voz también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://www.regmurcia.com/docs/murgetana/N025/N025_004.pdf">J. Torres Fontes, San Ginés de la Jara (Murgetana)</a><br /><a href="https://es.wikipedia.org/wiki/Monasterio_de_San_Gin%C3%A9s_de_la_Jara">Wikipedia, Monasterio de San Ginés de la Jara</a></p>`,
  };
};
