// «El último relevo»: la batería de Castillitos, la noche en que se quedó sola.
export const piezas = ['bateria', 'canon', 'canonfrente', 'cruceros', 'carro', 'boca', 'bala', 'tunel', 'vecino'];
export default ({ e, f, h, luz, meta, VOZ, NOCHE, ABIERTA, CERRADA, mezcla, suave, recta, cae, pieza, luego, va, vaFondo, habla, golpea, enciende, son, guia, busca, decide, tocada, reloj, acaba }) => {
  const SUELO = -0.55, alSuelo = (y = SUELO) => { e.mar = y; e.suelo = 1; e.oleaje = 0.4; f.hondura = y + 0.08; e.llamas = []; son.ambiente(0.9, 0.8, 0.4); };
  const cuando = (n, i) => VOZ[n].r[i]?.[0] ?? 0;
  const CX = -0.25, CW = 2.3, canon = (vuelta = 1) => { const C = pieza('canon', CX, CW, { prof: 1.03, borra: 0.0018 }); return apunta(C, vuelta); };
  /** gira el cañón sobre su base: 1 mira a la derecha, -1 a la izquierda, 0 hacia ti */
  function apunta(C, v) { const s = v < 0 ? -1 : 1, a = Math.max(0.2, Math.abs(v)) * CW; C.ancho = s * a; C.raz = 0.5625 * CW / a; C.x = CX; return C; }
  const frente = (q = {}) => pieza('canonfrente', CX, 1.75, { prof: 1.03, borra: 0.0018, ...q });
  const explanada = (niebla = 0.4) => { alSuelo(); e.niebla = niebla; e.fondo = [...NOCHE]; };

  function* elCastillo() {
    explanada(0.55); const B = pieza('bateria', 0, 3.5, { prof: 1.02, borra: 0.0018 }); e.piezas = [B]; meta.x = -0.8; meta.y = 0.5; f.mira = -0.4; va(f, 'mira', 0.3, 9); va(e, 'telon', 1, 2.4); enciende(); yield 1; luego(2.4, () => guia(0.35, 0.6)); yield habla('1a') + 1; va(e, 'telon', 0, 0.8); yield 1;
    explanada(); const C = canon(1); e.piezas = [C]; meta.x = -0.9; meta.y = 0.4; f.mira = -0.5; va(f, 'mira', 0.6, 6.5); va(e, 'telon', 1, 1.5); yield 0.8; luego(1.6, () => guia(0.75, 0.35)); yield habla('1b') + 1.8;
  }
  function* elDisparo() {
    e.mar = -0.4; e.suelo = 0; e.oleaje = 0.25; e.niebla = 0.25; e.piezas = [pieza('cruceros', -0.1, 2.5, { base: -0.43, prof: 1.01, borra: 0.002 })]; meta.x = -0.7; meta.y = 0.02; f.mira = -0.4; va(f, 'mira', 0.4, 5); va(e, 'telon', 1, 1.8); enciende(0.85); son.ola(0.4); yield 1; guia(0.35, 0.02); yield 3; va(e, 'telon', 0, 0.7); yield 0.9;
    explanada(0.35); const C = canon(1); e.piezas = [C]; meta.x = 0.2; meta.y = 0.45; f.mira = 0.3; va(e, 'telon', 1, 1); yield 0.6; habla('2a'); yield VOZ['2a'].d + 0.1; const L = [CX + 0.49 * CW, SUELO + 0.32 * CW, 1.3, 1.5, 1.03]; e.llamas = [L]; golpea(son.bomba, 1.1); va(L, 2, 0, 0.9); va(L, 3, 0.7, 0.9); vaFondo([0.26, 0.12, 0.05], 0.12); luego(0.2, () => vaFondo(NOCHE, 1.8)); C.x = CX - 0.13; va(C, 'x', CX, 1.6); va(e, 'niebla', 0.75, 1.5); luego(1.6, () => son.bomba(0.5)); yield 3.4; va(e, 'telon', 0, 0.8); yield 1;
    // abajo: el proyectil, por los raíles
    e.mar = -0.75; f.hondura = -0.65; e.llamas = [[-1.1, 0.55, 0.7, 0.5, 1], [0, 0.55, 0.7, 0.5, 1], [1.1, 0.55, 0.7, 0.5, 1]]; e.niebla = 0.25; e.fondo = [0.034, 0.032, 0.030]; const K = pieza('carro', -2.6, 2.0, { prof: 1.04 }); e.piezas = [K]; meta.x = -0.6; meta.y = 0.2; f.mira = -0.6; va(f, 'mira', -0.1, 8); va(K, 'x', 0.55, 9, recta); f.mueve = () => { K.base = e.mar + 0.004 * Math.sin(e.t * 14); }; va(e, 'telon', 1, 1.3); son.ambiente(0.15, 0.6, 0); for (let i = 0; i < 8; i++) luego(0.4 + i * 1.05, () => son.achica(0.55)); luego(3.5, () => guia(0.3, 0.3)); yield 0.6; yield habla('2b') + 1.4; f.mueve = null; va(e, 'telon', 0, 0.8); yield 1;
    explanada(0.6); e.piezas = [canon(1)]; f.brillo = 0.7; meta.x = 0.5; meta.y = 0.3; f.mira = 0.1; va(e, 'telon', 1, 1.6); yield 0.8; habla('2c'); luego(1.4, () => son.verja(1.8)); luego(cuando('2c', 1), () => { f.brillo = 0.4; }); yield VOZ['2c'].d + 1.6;
  }
  // ——— tú y el cañón: solo se mueve cuando no lo alumbras ———
  const MAR = [1.35, 0.15], CANON = [-0.55, 0.2];
  function* laUltima() {
    explanada(0.45); const V = pieza('vecino', -2.0, 1.0, { prof: 1.05 }), C = canon(1); C.x = 0.1; e.piezas = [C, V]; f.mueve = () => { V.base = e.mar + 0.007 * Math.abs(Math.sin(e.t * 3.4)); e.llamas = [[V.x + 0.079, V.base + 0.348, 0.9, 0.42, 1.05]]; }; meta.x = -1.1; meta.y = 0.3; f.mira = -0.8; va(V, 'x', -1.12, 5, recta); son.pasos(8, 0.6); va(e, 'telon', 1, 2); enciende(0.85); yield 1; yield habla('3a') + 0.8; f.mueve = null; va(e, 'telon', 0, 0.8); yield 1;
    explanada(); const D = canon(1); e.piezas = [D]; meta.x = 0.2; meta.y = 0.5; f.brillo = 0.95; f.mira = -0.2; va(e, 'telon', 1, 1.4); yield 0.7; habla('3b'); guia(-0.1, 0.25); yield VOZ['3b'].d + 0.8; habla('3c'); f.mira = 0.75; yield* busca(...MAR, 5, 0.42, 1.3); f.brillo = 0.8; luego(0.2, () => son.cruje(1.6, 0.35)); const t0 = reloj(); f.mueve = () => apunta(D, mezcla(1, 0.62, suave(0, 1.6, reloj() - t0))); yield 1.8; habla('3d'); f.mira = -0.2; yield* busca(...CANON, 5, 0.5, 0.6); yield 1.4;
  }
  function* laGuardia(repite) {
    explanada(); const D = canon(0.62); e.piezas = [D]; meta.x = CANON[0]; meta.y = CANON[1]; f.mira = -0.2; va(e, 'telon', 1, 1.8); enciende(0.95); yield 0.8; if (!repite) { yield habla('4a') + 0.9; habla('4b'); } f.mira = 0.75; yield* busca(...MAR, 5, 0.42, 1.2); son.cruje(2, 0.5); const F = frente({ f: 0 }); f.brillo = 0.02; yield 1.2; F.f = 1; e.piezas = [F]; yield 0.7; f.brillo = 1; f.mira = -0.25; yield* busca(CX, 0.62, 5, 0.5, 0.4); golpea(son.casco, 1); son.crece(5, 0.22); yield 0.4; if (!repite) habla('4c'); va(F, 'ancho', 2.05, 4); yield 2.8; habla('4d'); yield 1.8;
    if (yield* decide()) {
      va(e, 'telon', 0, 0.5); yield 0.7; e.mar = -1.6; e.suelo = 0; e.oleaje = 0; f.hondura = -0.4; e.niebla = 0.12; e.fondo = [0.030, 0.034, 0.044]; e.piezas = [pieza('boca', 0, 3.6, { base: -1.0125, prof: 1.02, borra: 0.002 })]; f.brillo = 1; meta.x = 0.15; meta.y = 0.15; f.mira = 0; va(e, 'telon', 1, 1); yield 0.8; habla('4e'); yield 1.8; Object.assign(h, { x: 0, y: -1.9, lado: 1.05, cuadro: CERRADA - 4, ver: 1, espejo: 1, ang: 0 }); e.blanda = 0.045; e.corte = -0.665; son.crece(5, 0.18); va(h, 'y', -0.86, 2.8); luego(1.4, () => va(h, 'cuadro', ABIERTA + 2, 2)); yield 0.8; habla('4f'); yield VOZ['4f'].d + 1.4; va(h, 'cuadro', ABIERTA + 10, 0.8); yield 0.8; va(h, 'y', -1.9, 2, cae); yield 1.8; va(e, 'telon', 0, 0.7); yield 0.9; h.ver = 0; e.corte = -9;
      explanada(0.35); const C = canon(-0.3); e.piezas = [C]; const t0 = reloj(); f.mueve = () => { const v = mezcla(-0.3, 1, suave(0.5, 7, reloj() - t0)); apunta(C, v); }; f.brillo = 0.9; meta.x = -0.5; meta.y = 0.5; f.mira = 0; va(f, 'mira', 0.5, 7); va(e, 'telon', 1, 1.2); son.cruje(5, 0.5); yield 0.8; luego(3, () => guia(0.6, 0.35)); habla('4g'); yield 7.4; f.mueve = null; yield 0.8;
    } else {
      f.brillo = 0.1; son.pasos(5, 1.1); va(e, 'telon', 0, 0.7); yield 1.6; e.mar = -2.2; e.suelo = 0; e.oleaje = 0; f.hondura = -0.7; e.niebla = 0.2; e.fondo = [0.026, 0.028, 0.032]; e.llamas = []; const T = pieza('tunel', 0, 3.6, { base: -1.0125, prof: 1.01, borra: 0.0016 }); e.piezas = [T]; son.ambiente(0.12, 0.6, 0); f.brillo = 0.55; meta.x = 0.1; meta.y = 0.0; f.mira = 0; va(e, 'telon', 1, 1.6); son.pasos(6, 0.8); luego(2, () => son.gota(0.9)); yield 0.8; yield habla('4h') + 1; f.brillo = 0.8; for (let i = 0; i < 12; i++) luego(i < 6 ? i * 0.8 : 4.8 + (i - 6) * 0.5, () => son.achica(0.35 + i * 0.09)); yield habla('4i') + 0.8;
      // crece desde el fondo hasta taparlo todo
      const VY = -0.13, B = pieza('bala', 0, 0.05, { prof: 1.0, borra: 0.003 }); e.piezas.push(B); f.ancho = 0.10; f.mueve = () => { B.ancho = f.ancho; B.base = VY - 0.24 * f.ancho; }; va(f, 'ancho', 0.9, 4.4, (x) => x * x); son.crece(6, 0.3); habla('4j'); yield 4.4; e.temblor = 0.6; va(f, 'ancho', 7.5, 1.5, (x) => x * x * x); yield 1.5; golpea(son.casco, 1.3); f.brillo = 0; e.telon = 0; yield 1.6; f.mueve = null;
    }
  }
  function* hoy() {
    explanada(0.2); e.dia = 0.6; e.fondo = [0.34, 0.33, 0.31]; const B = pieza('bateria', 0, 3.5, { prof: 1.02, borra: 0.0018 }); e.piezas = [B]; meta.x = 0.8; meta.y = 0.6; f.mira = 0.3; va(e, 'telon', 1, 2.2); enciende(0.6); yield 1; yield habla('5a') + 0.6; va(e, 'telon', 0, 0.8); yield 1; const C = canon(1); e.piezas = [C]; meta.x = 0.5; meta.y = 0.55; f.mira = 0.1; va(e, 'telon', 1, 1.2); yield 0.6; yield habla('5b') + 0.9; habla('5c'); yield cuando('5c', 1) || 2.4; va(e, 'dia', 0, 2.4); vaFondo(NOCHE, 2.4); f.brillo = 0.5; yield 2.4; son.cruje(1.6, 0.4); const F = frente({ f: 0, ancho: 1.75 }); e.piezas.push(F); va(C, 'f', 0, 0.9); va(F, 'f', 1, 0.9); f.brillo = 1; guia(CX + 0.02, 0.45); f.mira = -0.25; habla('5d'); yield 4; acaba();
  }
  return {
    titulo: 'El último relevo', etiqueta: 'un cañón enorme que mira al mar, de noche.', intro: 'Batería de Castillitos, Cabo Tiñoso, 1994. Subes a apagar las luces por última vez. No le quites la luz al cañón. La llevas tú.',
    escenas: [elCastillo, elDisparo, laUltima, laGuardia, hoy], elige: { escena: 3, botones: ['Darle el alto', 'Bajar por el túnel'], otra: 'Otra guardia' },
    portada() { explanada(0.45); e.piezas = [canon(1)]; },
    ficha: `<h3>Documentado</h3><p>La batería de Castillitos se construyó y se armó entre 1933 y 1936. Tiene dos cañones Vickers de 38,1 centímetros, con proyectiles de 885 kilos y un alcance de 35 kilómetros. La entrada imita un castillo medieval. Los proyectiles llegaban sobre raíles desde los almacenes.</p><p>En la guerra civil disparó una vez, el 25 de abril de 1937, al acercarse varios cruceros. El último ejercicio de fuego real fue en 1977. Quedó fuera de servicio en 1994, la saquearon y se restauró hacia 2009. Se puede visitar.</p>
<h3>Dudoso</h3><p>No hemos encontrado ninguna leyenda de fantasmas de la batería. Por eso esta no se presenta como tal.</p>
<h3>Inventado</h3><p>El hombre que sube la última noche, el cañón que se mueve, la mano y los dos finales. La batería y el cañón están dibujados de forma libre. Ninguna figura retrata a nadie.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://cartagenaantigua.wordpress.com/2013/06/25/bateria-de-castillitos/">Cartagena Antigua, Batería de Castillitos (2013)</a><br /><a href="https://es.wikipedia.org/wiki/Bater%C3%ADa_de_Castillitos">Wikipedia, Batería de Castillitos</a><br /><a href="https://www.descubriendomurcia.com/mas-sobre-la-bateria-militar-de-castillitos-en-cabo-tinoso/">Descubriendo Murcia, Más sobre la batería de Castillitos</a></p>`,
  };
};
