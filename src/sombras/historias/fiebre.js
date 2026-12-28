// «Una ventana menos»: la calle de 1804 donde enfermaron todos menos un vecino.
export const piezas = ['procesion', 'mancha', 'bulto', 'bolos', 'calle', 'calleciega', 'entrada', 'entradaabierta', 'manga', 'palma', 'mozo', 'barrio'];
export default ({ e, f, h, luz, meta, VOZ, NOCHE, ABIERTA, CERRADA, mezcla, suave, recta, cae, pieza, luego, va, vaFondo, habla, golpea, enciende, son, guia, busca, decide, acaba }) => {
  const SUELO = -0.6, alSuelo = (y = SUELO) => { e.mar = y; e.suelo = 1; e.oleaje = 0.3; f.hondura = y + 0.08; son.ambiente(0.6, 0.8, 0); };
  const cuando = (n, i) => VOZ[n].r[i]?.[0] ?? 0, anda = (p, v = 3.4) => { p.base = e.mar + 0.007 * Math.abs(Math.sin(e.t * v)); };
  // ——— la calle: ocho ventanas; la quinta casa es la tuya ———
  const W = 3.4, VENTANA = [[0.086, 0.402], [0.193, 0.402], [0.327, 0.405], [0.433, 0.405], [0.567, 0.419], [0.674, 0.42], [0.807, 0.409], [0.914, 0.409]].map(([x, y]) => [(x - 0.5) * W, SUELO + y * W * 0.5625]), MIA = 5;
  const calle = (vivas = []) => { alSuelo(); e.niebla = 0.5; e.piezas = [pieza('calle', 0, W, { prof: 1.02, borra: 0.0018 })]; e.llamas = VENTANA.map(([x, y], i) => [x, y, vivas === true || vivas.includes(i) ? 0.75 : 0, 0.42, 1.02]); };
  // ——— tu casa por dentro: la puerta va de x −0.31 a 0.28 ———
  const PISO = -0.8, casa = (tex = 'entrada') => { alSuelo(PISO); e.oleaje = 0; e.fondo = [0.030, 0.030, 0.034]; e.niebla = 0.2; e.piezas = [pieza(tex, 0, 3.4, { base: PISO, prof: 1.02, borra: 0.0018 })]; e.llamas = [[-1.452, PISO + 0.70, 0.8, 0.45, 1.02]]; son.ambiente(0.25, 0.8, 0); };
  const manga = (x) => pieza('manga', x, 0.78, { base: PISO, prof: 1.03, borra: 0.002 }), dedos = (x) => pieza('palma', x, 0.60, { base: PISO - 0.062, prof: 1.03, borra: 0.002, f: 0 });
  const llama = (n = 3) => { golpea((v) => son.nudillos(v, n < 3 ? 0.9 : 0), 1); for (const t of n < 3 ? [0.3] : [0.3, 1.1, 1.45]) luego(t, () => golpea(() => {}, 0)); }; // la toma ya trae los golpes

  function* laProcesion() {
    alSuelo(-0.5); e.niebla = 0.55; const P = pieza('procesion', -0.12, 3.45, { prof: 1.02, borra: 0.0016 }); e.piezas = [P]; meta.x = 0.7; meta.y = 0.35; f.mira = 0.5; f.mueve = () => anda(P, 2.6); va(P, 'x', 0.1, 24, recta); va(f, 'mira', -0.7, 14); va(e, 'telon', 1, 2.3); enciende(); son.campana(0.6); yield 1; luego(2.4, () => guia(0, 0.4)); luego(4, () => son.campana(0.5)); yield habla('1a') + 0.7; guia(-0.5, 0.35); luego(1, () => son.pasos(8, 0.35)); yield habla('1b') + 0.8;
    // al final de la fila va alguien que nadie ha visto
    const Q = pieza('mancha', -1.95, 2.05, { base: -0.5, prof: 1.0, borra: 0.007, f: 0 }); e.piezas.push(Q); f.mueve = () => { anda(P, 2.6); anda(Q, 1.7); }; va(Q, 'f', 0.95, 2); va(Q, 'x', -1.02, 6); guia(-0.85, 0.3); f.mira = -0.8; son.crece(6, 0.2); yield 1; yield habla('1c') + 2.8;
  }
  function* elBulto() {
    alSuelo(); e.niebla = 0.45; const B = pieza('bulto', 0.62, 1.05, { prof: 1.04 }), K = pieza('bolos', -0.72, 0.85, { prof: 1.03 }); e.piezas = [B, K]; meta.x = -0.35; meta.y = 0.15; f.mira = -0.4; va(e, 'telon', 1, 2); enciende(0.95); yield 0.8; habla('2a'); yield cuando('2a', 1) - 0.2; f.mira = 0.45; guia(0.2, 0.1); yield 3.2; luego(1.6, () => { va(B, 'ang', 0.03, 0.5); luego(0.5, () => va(B, 'ang', 0, 0.8)); son.ropa(); }); yield habla('2b') + 0.7;
    habla('2c'); son.fosforo(1.2); e.llamas = [0, 1, 2, 3, 4].map((i) => [0.36 + i * 0.13, SUELO + 0.1 + 0.1 * (i % 2), 0, 0.5, 1.04]); e.llamas.forEach((l, i) => { va(l, 2, 1, 1.2 + i * 0.4); va(l, 1, SUELO + 0.34 + 0.16 * ((i * 3) % 4) / 3, 3 + i * 0.3); va(l, 3, 1.0, 3); }); vaFondo([0.12, 0.045, 0.02], 3); f.brillo = 0.5; va(B, 'ancho', 0.92, 6); luego(2.5, () => va(B, 'f', 0.4, 4)); yield 5.6;
  }
  function* laCalle() {
    calle(true); meta.x = -1.1; meta.y = 0.55; f.mira = -0.8; va(f, 'mira', 0.6, 10); f.brillo = 0; va(e, 'telon', 1, 2.2); enciende(0.8); yield 1; luego(2, () => guia(0.9, 0.55)); yield habla('3a') + 0.6; f.mira = 0.5; guia(0.62, -0.1); yield habla('3b') + 0.7;
    // cada noche, una menos
    f.brillo = 0.5; f.mira = -0.6; guia(-0.6, 0.6); const O = [0, 3, 7, 1, 4, 6, 2]; habla('3c'); let i = 0; for (const n of O) { yield i < 2 ? 1.5 : 0.95; va(e.llamas[n], 2, 0, 0.45); son.sopla(); if (n === 7) f.mira = 0.6; if (n === 1) f.mira = -0.3; i++; }
    yield 0.8; f.mira = 0.6; const C = pieza('calleciega', 0, W, { prof: 1.02, borra: 0.0018, f: 0 }); e.piezas.push(C); f.brillo = 0.22; va(C, 'f', 1, 1.4); luego(1.4, () => { e.piezas = [C]; }); yield habla('3d') + 1.8;
  }
  function* laPuerta(repite) {
    casa(); meta.x = -0.65; meta.y = 0.25; f.mira = 0.1; va(e, 'telon', 1, 1.8); enciende(0.9); yield 1.2; llama(3); yield 1.4; if (!repite) { yield habla('4a') + 0.7; yield habla('4b') + 0.6; }
    const M = manga(-0.06), D = dedos(0.34); e.piezas.push(M, D); D.f = 1; f.mueve = () => { D.x = M.x + 0.03 + f.saca; }; f.saca = -0.08; va(M, 'x', 0.62, 3.6); son.rasca(0.5); luego(1.6, () => son.rasca(0.4)); guia(0.62, -0.25); f.mira = 0.5; if (!repite) habla('4c'); yield 4.4; if (!repite) habla('4d'); son.crece(3, 0.16); va(f, 'saca', 0.24, 2.6); yield 3; habla('4e'); yield 1.6;
    if (yield* decide()) {
      va(f, 'saca', -0.1, 0.7); va(M, 'x', -0.1, 1.3, cae); yield 1.4; f.mueve = null; son.cerrojo(); yield 0.8; son.abre(); casa('entradaabierta'); e.llamas.push(); const B = pieza('bulto', 0, 0.62, { base: PISO, prof: 1.01, borra: 0.002 }); e.piezas.push(B); guia(0.02, 0.2); f.mira = 0; f.brillo = 1; yield 0.6; yield habla('4f') + 0.9; va(B, 'ancho', 0.72, 5); guia(0.25, 0.05); yield habla('4g') + 1; va(e, 'telon', 0, 1); yield 1.2;
      calle([MIA]); e.fondo = [...NOCHE]; f.brillo = 0.5; meta.x = -0.1; meta.y = 0.6; f.mira = 0.5; va(e, 'telon', 1, 1.4); yield 1; habla('4h'); for (const n of [4, 6, 3, 7, 2, 1, 0]) { va(e.llamas[n], 2, 0.75, 0.6); yield 0.5; } f.mira = -0.2; yield 1.2;
      // y en cada ventana, alguien
      son.crece(5, 0.2); e.llamas.forEach((l, i) => { if (i !== MIA) luego(0.15 * i, () => { va(l, 3, 0.62, 1.6); va(l, 2, 1, 1.6); }); }); vaFondo([0.07, 0.035, 0.02], 3); yield 3.4;
    } else {
      f.brillo = 0.7; son.fosforo(1.2); const L = [0, 1, 2, 3].map((i) => [M.x + 0.22 - i * 0.14, PISO + 0.1, 0, 0.42, 1.03]); e.llamas.push(...L); L.forEach((l, i) => { luego(i * 0.35, () => va(l, 2, 0.95, 0.5)); va(l, 1, PISO + 0.2, 2); }); va(f, 'saca', -0.12, 0.45); yield 0.5; habla('4i'); D.f = 0; va(M, 'f', 0, 3); yield 3.4; L.forEach((l) => va(l, 2, 0, 0.9)); yield 1.6; f.mueve = null; va(e, 'telon', 0, 0.8); yield 1;
      calle([]); e.piezas = [pieza('calleciega', 0.95, 2.3, { prof: 1.02, borra: 0.0018 }), pieza('mozo', 0.1, -1.25, { prof: 1.05 })]; const V = e.piezas[1]; e.niebla = 0.2; e.dia = 0.55; e.fondo = [0.30, 0.27, 0.23]; f.brillo = 0.45; meta.x = 0.2; meta.y = 0.75; f.mira = 0.6; va(f, 'mira', -0.7, 7); va(e, 'telon', 1, 1.8); son.gallo(); f.mueve = () => anda(V); va(V, 'x', -0.95, 8, recta); son.pasos(12, 0.7); yield 1.2; yield habla('4j') + 1.4; f.mueve = null; va(e, 'telon', 0, 0.9); yield 1.1;
      // tu brazo, a la luz: el puño que falta
      casa(); e.fondo = [0.030, 0.030, 0.034]; f.brillo = 1; meta.x = 0.45; meta.y = 0.25; f.mira = 0.7; Object.assign(h, { x: 0.78, y: -2.2, lado: 1.3, cuadro: CERRADA - 6, ver: 1, espejo: 1, ang: 0 }); e.blanda = 0.05; va(e, 'telon', 1, 1.2); va(h, 'y', -0.92, 2.8); yield 1.2; habla('4k'); yield 1.8; va(h, 'cuadro', ABIERTA, 2.2); va(h, 'ang', -0.12, 2.4); yield 2.4; llama(2); yield 1.8; f.brillo = 0; va(e, 'telon', 0, 0.5); yield 1.3; h.ver = 0;
    }
  }
  function* despues() {
    alSuelo(-0.45); e.niebla = 0.75; const B = pieza('barrio', 0, 3.4, { prof: 1.02, borra: 0.0018 }); e.piezas = [B]; meta.x = -0.9; meta.y = 0.4; f.mira = -0.5; va(f, 'mira', 0.5, 9); va(e, 'telon', 1, 2.2); enciende(0.8); son.campana(0.5); luego(3.4, () => son.campana(0.35)); yield 1; luego(2, () => guia(0.6, 0.45)); yield habla('5a') + 1; va(e, 'telon', 0, 0.9); yield 1.1;
    calle([MIA]); e.piezas = [pieza('calleciega', 0, W, { prof: 1.02, borra: 0.0018 })]; f.brillo = 0.4; meta.x = 0; meta.y = 0.65; f.mira = 0.6; va(e, 'telon', 1, 1.5); yield 0.8; yield habla('5b') + 0.9; va(e.llamas[MIA], 2, 0, 0.5); son.sopla(); yield 1; va(e, 'telon', 0, 0.8); yield 1; e.llamas = []; e.piezas = [pieza('calleciega', 1.0, 2.2, { prof: 1.02, borra: 0.0018 })]; meta.x = -0.2; meta.y = 0.2; f.mira = -0.6; va(e, 'telon', 1, 1.2);
    const Q = pieza('bulto', -0.92, 0.9, { prof: 1.05, f: 0 }), D = pieza('palma', -0.84, 0.5, { base: SUELO - 0.055, prof: 1.05, f: 0 }); e.piezas.push(D, Q); va(Q, 'f', 1, 1.2); f.brillo = 1; guia(-0.45, 0.05); f.mira = -0.7; habla('5c'); yield Math.max(3, VOZ['5c'].d); habla('5d'); D.f = 1; son.ropa(); va(D, 'x', -0.55, 2.2); yield 3.2; f.brillo = 0.4; acaba();
  }
  return {
    titulo: 'Una ventana menos', etiqueta: 'una calle de casas pobres, de noche.', intro: 'Santa Lucía, Cartagena, 1804. En tu calle han enfermado todos. Tú, no. La luz la llevas tú.',
    escenas: [laProcesion, elBulto, laCalle, laPuerta, despues], elige: { escena: 3, botones: ['Abrir la puerta', 'Quemar la manga'], otra: 'Otra noche' },
    portada() { calle([MIA]); e.piezas = [pieza('calleciega', 0, W, { prof: 1.02, borra: 0.0018 })]; },
    ficha: `<h3>Documentado</h3><p>El 19 de septiembre de 1804 se declaró la epidemia de fiebre amarilla. Se achacó al gentío de una procesión de rogativas. Empezó en Santa Lucía y pasó a otros barrios. En la calle de los Gitanos solo quedó sano un vecino.</p><p>Al día siguiente, la Junta de Sanidad mandó quemar un bulto de ropa de contrabando que había aparecido en el juego de bolos de Santa Lucía. Se decía que era de una mujer que acababa de morir y que había traído el contagio.</p><p>Hoy sabemos que la fiebre amarilla la transmiten los mosquitos, no la ropa.</p>
<h3>Dudoso</h3><p>Las cifras de muertos cambian mucho según la fuente: van de unos 3.000 a más de 11.000. El Archivo Municipal habla de unos 8.800 en poco más de tres meses.</p>
<h3>Inventado</h3><p>Todo lo que le pasa al vecino: las ventanas, la manga y los dos finales. No hemos encontrado ninguna leyenda que lo cuente. La calle y la casa están dibujadas de forma libre. Ninguna figura retrata a nadie.</p><p>Las manos salen de vídeos generados con inteligencia artificial. Los recortes también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://www.cartagenaactualidad.com/articulo/efemerides/efemerides-juan-manzanares-garcia-19-septiembre/20250919073000194462.html">Cartagena Actualidad, efemérides del 19 de septiembre</a><br /><a href="https://www.cartagenaactualidad.com/articulo/efemerides/efemerides-juan-manzanares-garcia-20-septiembre/20260920073000224674.html">Cartagena Actualidad, efemérides del 20 de septiembre</a><br /><a href="https://cultura.cartagena.es/ficha_noticias.asp?id=67493">Archivo Municipal de Cartagena, la epidemia de 1804</a></p>`,
  };
};
