// «La que no se mueve»: la casa de los Padres y las manchas con forma de persona.
export const piezas = ['casona', 'capuchas', 'mozo', 'muro', 'cuarto', 'mancha', 'tumbada', 'palma', 'cama'];
export default ({ e, f, h, luz, meta, VOZ, NOCHE, mezcla, suave, recta, cae, pieza, luego, va, vaFondo, habla, golpea, enciende, son, guia, busca, decide, tocada, acaba }) => {
  const SUELO = -0.55, alSuelo = (y = SUELO) => { e.mar = y; e.suelo = 1; e.oleaje = 0.4; f.hondura = y + 0.08; son.ambiente(0.7, 0.8, 0); };
  const cuando = (n, i) => VOZ[n].r[i]?.[0] ?? 0, anda = (p, v = 3) => { p.base = e.mar + 0.007 * Math.abs(Math.sin(e.t * v)); p.ang = 0.006 * Math.sin(e.t * v); };
  // ——— el cuarto: los muebles están lejos de la pared y su sombra corre con la luz; la mancha, no ———
  const PISO = -0.92, PIE = -0.87, ALTA = 1.8, cuarto = () => { e.mar = PISO; e.suelo = 1; e.oleaje = 0; f.hondura = PISO + 0.14; e.fondo = [0.030, 0.031, 0.036]; e.niebla = 0.18; e.llamas = []; son.ambiente(0.25, 0.8, 0); e.piezas = [pieza('cuarto', 0, 3.3, { base: PISO - 0.14, prof: 1.09, borra: 0.002 })]; };
  const mancha = (q = {}) => pieza('mancha', 0.28, ALTA, { base: PIE, prof: 1.0, borra: 0.007, ...q });

  function* losPadres() {
    alSuelo(); e.niebla = 0.55; const C = pieza('casona', 0, 3.4, { prof: 1.02, borra: 0.0018 }); e.piezas = [C]; meta.x = -0.9; meta.y = 0.4; f.mira = -0.4; va(f, 'mira', 0.2, 9); va(e, 'telon', 1, 2.4); enciende(); yield 1; luego(2.2, () => guia(0.35, 0.5)); yield habla('1a') + 0.9; f.brillo = 0.6;
    // un farol sale de la puerta y se va por el campo
    const L = [0.02, SUELO + 0.22, 0, 0.42, 1.02]; e.llamas = [L]; son.verja(1.6); va(L, 2, 0.9, 1); luego(1, () => va(L, 0, 1.5, 9, recta)); f.mueve = () => { L[1] = SUELO + 0.22 + 0.012 * Math.abs(Math.sin(e.t * 3)); }; f.mira = 0.3; va(f, 'mira', 0.8, 6); luego(1, () => son.pasos(10, 0.35)); yield habla('1b') + 2.4;
  }
  function* losEncapuchados() {
    alSuelo(-0.6); e.niebla = 0.5; const E = pieza('capuchas', 2.6, 2.1, { prof: 1.04 }); e.piezas = [E]; const farol = (s) => { e.llamas = [[E.x - s * 0.46 * 2.1, E.base + 0.52, 0.95, 0.5, 1.04]]; }; f.mueve = () => { anda(E); farol(1); }; meta.x = 0.3; meta.y = 0.35; f.mira = 0.5; va(f, 'mira', -0.3, 8); va(E, 'x', -0.1, 9, recta); va(e, 'telon', 1, 2); enciende(0.8); son.pasos(13, 0.6); yield 1.6; yield habla('2a') - 1.6 + 0.2; golpea(son.puerta, 0.9); luego(0.6, () => golpea(son.puerta, 0.9)); luego(1.2, () => golpea(son.puerta, 0.9)); yield 2; va(e, 'telon', 0, 0.7); yield 0.9;
    // a la vuelta son uno más, y el último no lleva capucha
    const V = pieza('mozo', -2.9, 1.75, { prof: 1.04 }); E.ancho = -2.1; E.x = -1.5; e.piezas = [E, V]; f.mueve = () => { anda(E); anda(V, 2.4); V.x = E.x - 1.35; farol(-1); }; va(E, 'x', 0.85, 7, recta); f.mira = -0.5; meta.x = -0.6; va(e, 'telon', 1, 0.9); son.pasos(10, 0.6); luego(2.4, () => { f.mira = -0.95; guia(-0.85, 0.35); }); yield 5.4; va(e, 'telon', 0, 0.8); yield 1;
    f.mueve = null; e.llamas = []; e.mar = -2.2; e.suelo = 0; e.fondo = [0.030, 0.026, 0.024]; e.niebla = 0.2; e.piezas = [pieza('muro', 0, 3.6, { base: -1.0125, prof: 1.02, borra: 0.0018 })]; f.hondura = -0.7; meta.x = -0.7; meta.y = 0.3; luz.x = -0.7; f.mira = 0; va(e, 'telon', 1, 1.2); yield 0.6; luego(1.6, () => guia(0.6, -0.1)); luego(cuando('2b', 1), () => golpea(son.casco, 0.7)); yield habla('2b') + 1.4;
  }
  function* laApuesta() {
    cuarto(); meta.x = -0.5; meta.y = 0.15; f.mira = -0.9; va(e, 'telon', 1, 2.2); enciende(0.95); yield 1; luego(2.5, () => son.madera(0.6)); yield habla('3a') + 0.6; const M = mancha({ f: 0, borra: 0.03 }); e.piezas.push(M); va(M, 'f', 0.55, 2.4); f.mira = 0.25; guia(0.05, 0.3); luego(1, () => son.gota(0.7)); yield habla('3b') + 0.9; va(M, 'f', 0.86, 3); va(M, 'borra', 0.007, 3.4); guia(-0.1, 0.1); habla('3c'); yield cuando('3c', 1) + 0.2; son.crece(4, 0.14); yield 3.8;
  }
  function* laPared(repite) {
    cuarto(); const M = mancha({ f: 0.9 }); e.piezas.push(M); meta.x = -0.6; meta.y = 0.2; f.mira = 0.2; va(e, 'telon', 1, 1.8); enciende(); yield 0.9;
    if (!repite) habla('4a'); guia(0.75, 0.25); yield 2.6; guia(-0.45, 0.2); yield 2.4; guia(0.7, 0.1); yield 1.6; if (!repite) yield habla('4b') + 1.1;
    // y entonces se despega de la pared: te sigue
    f.sigue = 0; let ang = 0; f.mueve = (dt) => { M.x += (mezcla(0.28, Math.max(-0.75, Math.min(0.95, luz.x)), f.sigue) - M.x) * (1 - Math.exp(-dt * 1.6)); M.ang = 0.02 * f.sigue * Math.sin(e.t * 1.2); }; va(f, 'sigue', 1, 1.6); va(M, 'ancho', 2.02, 6); va(M, 'base', PIE - 0.03, 6); va(M, 'borra', 0.004, 4); guia(-0.35, 0.3); son.crece(6, 0.22); yield 0.6; if (!repite) { habla('4c'); } yield 3.8; guia(0.1, 0.35); habla('4d'); yield 2.2;
    if (yield* decide()) {
      f.mueve = null; const Y = -0.42; va(M, 'f', 0, 1.2); f.mira = 0; guia(0, 0.42); yield 0.9; const A = pieza('palma', -2.6, 2.3, { base: Y - 0.62, prof: 1.0, borra: 0.002 }), B = pieza('palma', 2.6, -2.3, { base: Y - 0.62, prof: 1.0, borra: 0.004, f: 0 }); e.piezas = [e.piezas[0], A, B]; va(A, 'x', -1.14, 2.4); yield 1.6; habla('4e'); yield cuando('4e', 1) - 0.6; B.f = 1; va(B, 'x', 1.14, 2.2); son.crece(4, 0.16); f.mueve = () => { A.ang = 0.006 * Math.sin(e.t * 1.1); B.ang = -0.006 * Math.sin(e.t * 1.1 + 0.4); }; yield 5; f.mueve = null; va(e, 'telon', 0, 0.9); yield 1.2;
      cuarto(); e.dia = 0.5; e.fondo = [0.30, 0.27, 0.23]; f.brillo = 0.5; meta.x = 0.4; meta.y = 0.4; f.mira = 0.2; va(e, 'telon', 1, 1.6); son.gallo(); yield 1; yield habla('4f') + 0.9; va(e, 'telon', 0, 0.8); yield 1;
      alSuelo(); e.piezas = [pieza('casona', 0.9, 2.5, { prof: 1.02, borra: 0.0018 }), pieza('mozo', 0.3, -1.15, { prof: 1.04 }), pieza('mancha', 0.42, -1.2, { prof: 1.04, borra: 0.005, f: 0 })]; const [, H, S] = e.piezas; e.dia = 0.5; e.fondo = [0.32, 0.28, 0.23]; e.niebla = 0.15; f.brillo = 0.6; meta.x = -1.2; meta.y = 0.5; f.mira = -0.2; f.mueve = () => { anda(H); S.x = H.x + 0.42; S.base = e.mar; }; va(H, 'x', -0.95, 8, recta); va(f, 'mira', -0.7, 6); va(e, 'telon', 1, 1.3); son.pasos(12, 0.5); yield 1; habla('4g'); yield cuando('4g', 1); va(S, 'f', 0.85, 2.6); son.crece(5, 0.2); yield 5.4; f.mueve = null;
    } else {
      f.mueve = null; guia(0.5, 0.35); va(M, 'x', 0.28, 1.2); habla('4h'); for (const v of [0.5, 0.2, 0]) { son.rasca(0.35); va(M, 'f', v, 0.9); yield 1.3; } yield 1.2; yield habla('4i') + 0.4; f.brillo = 0; yield 1.8; va(e, 'telon', 0, 0.8); yield 1.2;
      // la otra
      cuarto(); const T = pieza('tumbada', -0.88, 1.35, { base: PISO + 0.62, prof: 1.0, borra: 0.007, f: 0.92 }); e.piezas.push(T); f.brillo = 0.95; meta.x = 0.3; meta.y = 0.3; luz.x = 0.3; f.mira = -0.8; va(e, 'telon', 1, 1.2); son.fosforo(); yield 0.7; habla('4j'); yield cuando('4j', 1) - 0.2; guia(-0.45, 0.42); son.crece(5, 0.2); yield 3; habla('4k'); f.mueve = () => { T.raz = 0.5625 * (1 + 0.05 * Math.sin(e.t * 1.7)); }; yield 3.6; f.brillo = 0; va(e, 'telon', 0, 0.7); yield 1.4; f.mueve = null;
    }
  }
  function* laHumedad() {
    alSuelo(); e.niebla = 0.4; e.piezas = [pieza('casona', 0, 3.4, { prof: 1.02, borra: 0.0018 })]; meta.x = 0.9; meta.y = 0.45; f.mira = 0.4; va(f, 'mira', -0.2, 9); va(e, 'telon', 1, 2.2); enciende(0.9); yield 1; luego(2.4, () => guia(-0.4, 0.45)); yield habla('5a') + 0.7; yield habla('5b') + 0.8; va(e, 'telon', 0, 0.9); yield 1.1;
    // tu casa: una humedad cualquiera, que sube del zócalo
    e.mar = PISO; f.hondura = PISO + 0.1; e.niebla = 0.12; e.fondo = [0.034, 0.033, 0.036]; const M = pieza('mancha', 0, 2.5, { base: PISO - 1.32, prof: 1.0, borra: 0.03, f: 0.6 }); e.piezas = [M]; f.brillo = 0.8; meta.x = -0.4; meta.y = 0.0; f.mira = 0; va(e, 'telon', 1, 1.6); luego(1, () => son.gota(0.8)); luego(2.5, () => son.gota(0.6)); yield 0.8; va(M, 'base', PISO - 1.12, 4); yield habla('5c') + 0.7; f.brillo = 1; va(M, 'base', PISO - 0.3, 5); va(M, 'f', 0.93, 3); va(M, 'borra', 0.007, 4); guia(0.3, 0.2); son.crece(6, 0.24); habla('5d'); yield 5; acaba();
  }
  return {
    titulo: 'La que no se mueve', etiqueta: 'un cuarto con una mancha de humedad en la pared.', intro: 'Campo de Cartagena. Una noche en una casa vieja, por una apuesta. Mira bien las sombras. La luz la llevas tú.',
    escenas: [losPadres, losEncapuchados, laApuesta, laPared, laHumedad], elige: { escena: 3, botones: ['Ponerle la mano', 'Taparla con cal'], otra: 'Otra apuesta' },
    portada() { cuarto(); e.piezas.push(mancha({ f: 0.8 })); meta.x = luz.x = -0.2; },
    ficha: `<h3>Leyenda</h3><p>En La Mina, cerca de El Albujón, hay una casa del siglo XVIII que fue de los padres de San Felipe Neri. Los vecinos contaban que de noche llegaban inquisidores encapuchados, se llevaban a muchachas y las emparedaban. Algunos decían haber visto en las paredes manchas con forma de cuerpo humano.</p>
<h3>Documentado</h3><p>El historiador José Sánchez Conesa recogió estos relatos. Ningún proceso les da realidad. En Cartagena, la Inquisición tenía poco más que un comisario y algún ayudante. Se suprimió en 1834. Las historias pueden venir de la propaganda liberal contra ella.</p>
<h3>Inventado</h3><p>La apuesta, la mancha que se mueve y los dos finales. La casa está dibujada de forma libre. Ninguna figura retrata a nadie.</p><p>Las manos salen de vídeos generados con inteligencia artificial. Los recortes también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://revistas.um.es/rmu/article/view/72881">Sánchez Conesa, en la Revista Murciana de Antropología</a></p>`,
  };
};
