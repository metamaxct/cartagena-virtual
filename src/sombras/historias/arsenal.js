// «Que no entre el mar»: los hombres que achicaban a mano los diques secos del Arsenal.
export const piezas = ['dique', 'huellas', 'navio', 'bombas', 'bombeo', 'dormidos', 'farol', 'maquina'];
export default ({ e, f, h, luz, meta, VOZ, NOCHE, ABIERTA, mezcla, suave, cae, pieza, luego, va, vaFondo, habla, golpea, enciende, son, o, busca, guia, decide, reloj, acaba }) => {
  // el dique: dos muros en escalera, el fondo a FONDO y el borde a 0.27
  const BASE = -0.84, FONDO = BASE + 0.10, LLENO = 0.20, LINTERNA = [-1.36, 0.63, 0.8, 0.45, 1.01];
  const dique = (tex = 'dique') => pieza(tex, 0, 3.59, { base: BASE, prof: 1.01, borra: 0.0016 }), navio = (x = -0.16) => pieza('navio', x, 1.34, { base: FONDO, prof: 1.02, borra: 0.0018 });
  const conAgua = (y) => { e.suelo = 0; e.mar = y; e.oleaje = 0.22; f.hondura = FONDO + 0.12; son.ambiente(0.5, 0.8, 0.5); };
  /** el navío flota mientras hay agua y se posa en los maderos cuando falta */
  const flota = (N) => { const b = e.mar - 0.22; N.base = Math.max(FONDO, b + 0.008 * Math.sin(e.t * 0.8)); N.ang = b > FONDO ? 0.006 * Math.sin(e.t * 0.6) : 0; };
  const cuando = (n, i) => VOZ[n].r[i]?.[0] ?? 0;
  const alSuelo = (y = -0.5) => { e.mar = y; e.suelo = 1; e.oleaje = 0.35; f.hondura = y + 0.08; son.ambiente(0.6, 0.8, 0.3); };
  /** golpes de bomba a compás; devuelve una función para `mueve` */
  const compas = (cada, fuerza = 1) => { let t = 0.2; return (dt) => { t -= dt; if (t <= 0) { t += cada; son.achica(fuerza); } }; };

  function* elHoyo() {
    conAgua(LLENO); e.niebla = 0.55; const N = navio(); e.piezas = [dique(), N]; e.llamas = [[...LINTERNA]]; f.mueve = () => flota(N); meta.x = -0.7; meta.y = 0.35; f.mira = -0.4; va(f, 'mira', 0.1, 8); va(e, 'telon', 1, 2.3); enciende(); yield 1; luego(2.4, () => guia(0.4, 0.3)); yield habla('1a') + 0.6;
    habla('1b'); yield 1.2; son.madera(1.1); yield 0.9; va(e, 'mar', FONDO + 0.01, 7.5); son.ola(0.5); luego(1, () => guia(0.5, -0.1)); luego(3.5, () => son.madera(0.9)); luego(6.6, () => golpea(son.casco, 0.4)); yield 9;
  }
  function* lasBombas() {
    conAgua(FONDO + 0.01); e.niebla = 0.45; const N = navio(); e.piezas = [dique(), N]; e.llamas = [[...LINTERNA]]; f.mueve = () => flota(N); meta.x = 0.6; meta.y = 0; f.mira = 0.5; va(e, 'telon', 1, 1.8); enciende(0.95); yield 0.8; for (const t of [1.2, 2.3, 3.1, 3.7]) luego(t, () => son.gota(0.9)); va(e, 'mar', FONDO + 0.12, 7); guia(0.55, -0.4); yield habla('2a') + 1.2; va(e, 'telon', 0, 1); yield 1.2;
    alSuelo(); e.niebla = 0.4; const B = pieza('bombas', 0, 2.9, { prof: 1.04, borra: 0.002 }); e.piezas = [B]; const L = [0, 1, 2, 3].map((i) => [-1.13 + i * 0.735, -0.5 + 0.98, 0.75, 0.5, 1.04]); e.llamas = L; const c = compas(1.25, 0.8); f.mueve = (dt) => { c(dt); B.ang = 0.006 * Math.sin(e.t * 5.03); }; meta.x = -0.9; meta.y = 0.2; f.mira = -0.9; va(f, 'mira', 0.9, 13); va(e, 'telon', 1, 1.6); enciende(0.9); yield 0.7; luego(3, () => guia(0.1, 0.25)); luego(7, () => guia(0.9, 0.2)); yield habla('2b') + 1.4;
    // los faroles se apagan de uno en uno
    f.mueve = () => { B.ang *= 0.95; }; habla('2c'); f.mira = 0; f.brillo = 0.55; for (let i = 0; i < 4; i++) { va(L[i], 2, 0, 0.7); son.sopla(); yield 1.15; } f.brillo = 0.12; yield 1.6;
  }
  function* laNoche() {
    conAgua(FONDO + 0.02); e.niebla = 0.4; const N = navio(); e.piezas = [dique(), N]; e.llamas = [[...LINTERNA]]; f.mueve = () => flota(N); meta.x = -0.6; meta.y = 0.25; f.mira = -0.3; va(e, 'telon', 1, 2); enciende(0.9); yield 0.8; luego(3, () => son.madera(0.6)); yield habla('3a') + 0.5; va(f, 'mira', 0.35, 3); guia(0.1, 0.1); habla('3b'); yield 1.4; yield* busca(0.6, -0.5, 8, 0.34, 0.3); son.gota(1); va(e, 'mar', FONDO + 0.07, 5); yield 0.6; habla('3c');
    // por el agua del fondo asoman unos dedos
    Object.assign(h, { x: 0.47, y: FONDO - 0.62, lado: 0.56, cuadro: ABIERTA + 12, ver: 1 }); e.blanda = 0.05; son.crece(5, 0.15); yield cuando('3c', 1); va(h, 'y', FONDO - 0.21, 3.2); va(h, 'cuadro', ABIERTA + 2, 3.6); f.mira = 0.45; yield 4.6; va(h, 'y', FONDO - 0.7, 1, cae); yield 1.3; h.ver = 0;
  }
  // ——— tu puesto: la bomba a un lado, los dormidos al otro y el agua en medio ———
  const PISO = -0.66, MANO = 0.30, LADO = 1.12;
  const puesto = () => { conAgua(PISO); f.hondura = PISO + 0.12; e.oleaje = 0.3; e.niebla = 0.35; f.nivel = f.nivel ?? 0; const b = { prof: 1.03, borra: 0.002, base: PISO - 0.02 }; e.piezas = [pieza('bombeo', -0.62, 2.05, b), pieza('dormidos', 1.18, 1.0, b)]; e.llamas = []; };
  /** la mano y el agua van juntas: nivel 0, solo un remolino; 1, la mano entera */
  const sube = () => { const n = f.nivel; e.mar = PISO + 0.17 * n; Object.assign(h, { x: MANO, y: PISO - 1.12 + 1.02 * n + 0.42 * Math.min(0.66, Math.max(0, n)) ** 2 + 0.012 * Math.sin(e.t * 1.1), lado: LADO, cuadro: ABIERTA + 10 * (1 - n) + 1.4 * Math.sin(e.t * 1.6), espejo: 1, ang: 0, ver: 1 }); e.blanda = 0.045; };
  const bombea = (c) => (dt) => { sube(); c?.(dt); e.piezas[0].ang = c ? 0.007 * Math.sin(e.t * 5.4) : 0; };
  function* elRelevo(repite) {
    f.nivel = 0.45; puesto(); const suave1 = compas(1.15); f.mueve = bombea(suave1); meta.x = -0.05; meta.y = 0.12; f.mira = 0; va(e, 'telon', 1, 1.8); enciende(); va(f, 'nivel', 0.12, 4.5); yield 1.6;
    if (!repite) { habla('4a'); yield Math.max(3, cuando('4a', 1) - 0.1); } else yield 2.6;
    f.mueve = bombea(null); son.crece(3.5, 0.14); va(f, 'nivel', 0.66, 3.4); guia(0.45, 0.1); yield 3.8; f.mueve = bombea(suave1); va(f, 'nivel', 0.3, 3.6); f.mira = 0.2; if (!repite) yield habla('4b') + 0.9; else yield 2.4;
    f.mueve = bombea(null); va(f, 'nivel', 0.6, 9); f.mira = 0; habla('4c'); yield 2.2;
    if (yield* decide()) {
      f.mueve = bombea(compas(0.8, 1.1)); guia(-0.3, 0.25); f.brillo = 1.15; va(f, 'nivel', 0.35, 2); yield 0.5; habla('4d'); f.mira = -0.3; yield 2.6; va(f, 'nivel', 0.5, 2.4); yield 2.6; f.mueve = bombea(compas(0.55, 1.2)); va(f, 'nivel', -0.12, 5.5); yield 5.8; f.brillo = 0.1; f.mueve = null; h.ver = 0; va(e, 'telon', 0, 1.2); yield 1.6;
      // amanece: en el dique no queda agua, pero las paredes…
      conAgua(FONDO - 0.02); e.suelo = 1; e.oleaje = 0; son.ambiente(0.15, 1.2, 0); e.niebla = 0.15; const N = navio(), P = dique('huellas'), D = dique(); P.f = 0; e.piezas = [D, N, P]; e.fondo = [0.24, 0.22, 0.20]; e.dia = 0.5; meta.x = 0.55; meta.y = -0.55; f.mira = 0; f.brillo = 0.35; va(e, 'telon', 1, 2); son.gallo(); yield 1.4; yield habla('4e') + 0.9; va(e, 'dia', 0.15, 2.5); vaFondo([0.10, 0.09, 0.085], 2.5); f.brillo = 1.25; habla('4f'); guia(0.95, -0.3); f.mira = 0.7; yield 0.9; va(P, 'f', 1, 1.6); va(D, 'f', 0, 1.8); son.crece(5, 0.17); yield 1.8; guia(1.25, 0.05); yield 2.6; guia(-1.0, -0.1); va(f, 'mira', -0.7, 1.4); yield 2.4; guia(-1.3, 0.2); yield 3;
    } else {
      f.brillo = 0.45; habla('4g'); va(f, 'nivel', 0.95, 7); f.mira = 0.1; son.crece(6, 0.2); yield VOZ['4g'].d + 1.6; son.madera(1.4); const s = cuando('4h', 1), s2 = cuando('4h', 2); habla('4h'); e.temblor = 0.4; yield Math.max(2, s2 - 0.1); for (let i = 0; i < 3; i++) { golpea(son.casco, 0.9 + i * 0.15); yield 0.75; }
      // la mano se vence sobre quien descansa, y el agua lo cubre todo
      const t0 = reloj(), n0 = f.nivel; f.mueve = () => { const p = reloj() - t0, q = suave(0, 3.4, p); f.nivel = n0; sube(); e.mar = PISO + 0.17 * n0 + 1.9 * suave(1.2, 4.4, p); h.lado = LADO * mezcla(1, 1.35, q); h.y += 0.30 * q; h.ang = 0.42 * q; h.x = MANO - 0.12 * q; }; son.ola(1.2); va(f, 'hondura', 0.8, 4); f.brillo = 0.7; yield 3.4; f.brillo = 0; va(e, 'telon', 0, 0.7); yield 2; f.mueve = null; h.ver = 0; h.ang = 0;
      conAgua(LLENO); e.niebla = 0.3; const N = navio(); e.piezas = [dique(), N]; e.fondo = [0.26, 0.24, 0.22]; e.dia = 0.55; f.mueve = () => flota(N); f.hondura = 0.2; meta.x = 0.3; meta.y = 0.4; f.mira = 0; f.brillo = 0.5; va(e, 'telon', 1, 1.8); yield 1; yield habla('4i') + 1; va(e, 'telon', 0, 0.9); yield 1.1;
      // el farol, a la deriva
      conAgua(-0.22); f.hondura = -0.12; e.fondo = [...NOCHE]; e.dia = 0; e.niebla = 0.6; e.oleaje = 0.45; const F = pieza('farol', 0.35, 0.92, { prof: 1.02, borra: 0.002 }); e.piezas = [F]; let hunde = 0; f.mueve = () => { F.base = e.mar - 0.07 - hunde + 0.02 * Math.sin(e.t * 1.2); F.ang = 0.10 * Math.sin(e.t * 0.9); e.llamas = hunde > 0.12 ? [] : [[F.x - 0.0, F.base + 0.20, 0.9, 0.55, 1.02]]; if (hunde > 0) hunde = Math.min(0.8, hunde + 0.006); }; meta.x = -0.35; meta.y = 0.15; f.mira = 0.15; va(F, 'x', 0.05, 9); f.brillo = 0.75; va(e, 'telon', 1, 1.6); yield 0.9; yield habla('4j') + 1.2;
      Object.assign(h, { x: 0.11, y: -1.25, lado: 0.86, cuadro: ABIERTA, ver: 1 }); e.blanda = 0.045; va(h, 'y', -0.62, 2.2); yield 2.1; va(h, 'cuadro', ABIERTA + 22, 0.9); va(h, 'x', 0.07, 0.9); yield 1; hunde = 0.001; son.ola(0.5); va(h, 'y', -1.6, 2, cae); yield 1.4; f.brillo = 0; va(e, 'telon', 0, 1); yield 1.8; f.mueve = null; h.ver = 0;
    }
  }
  function* lasMaquinas() {
    alSuelo(-0.6); e.niebla = 0.4; const Q = pieza('maquina', 0, 2.35, { prof: 1.03, borra: 0.0018 }); e.piezas = [Q]; const c = compas(2.4, 1.2); f.mueve = (dt) => c(dt); meta.x = -0.5; meta.y = 0.2; f.mira = -0.15; va(e, 'telon', 1, 2.2); enciende(0.95); yield 1; luego(3.5, () => guia(0.3, 0.3)); yield habla('5a') + 1.2; f.mueve = null; son.cruje(2, 0.5); e.temblor = 0.4; f.brillo = 0.5; yield 0.8; yield habla('5b') + 0.8; va(e, 'telon', 0, 1); yield 1.2;
    // el dique, a oscuras, y el agua que vuelve
    conAgua(FONDO + 0.02); e.niebla = 0.35; e.piezas = [dique()]; e.llamas = [[...LINTERNA]]; meta.x = -0.5; meta.y = 0.0; f.mira = 0; f.brillo = 0.9; va(e, 'telon', 1, 1.8); va(e, 'mar', FONDO + 0.42, 11); son.gota(1); luego(1.2, () => son.gota(0.8)); yield 1.6; Object.assign(h, { x: 0.05, y: FONDO - 1.25, lado: 1.15, cuadro: ABIERTA + 9, ver: 1 }); e.blanda = 0.05; va(h, 'y', FONDO - 0.12, 7); va(h, 'cuadro', ABIERTA, 7); son.crece(7, 0.18); yield 1.4; habla('5c'); yield 4.4; acaba();
  }
  return {
    titulo: 'Que no entre el mar', etiqueta: 'un dique seco con un navío dentro, de noche.', intro: 'Arsenal de Cartagena, siglo XVIII. Esta noche te toca la bomba. No dejes que suba. La luz la llevas tú.',
    escenas: [elHoyo, lasBombas, laNoche, elRelevo, lasMaquinas], elige: { escena: 3, botones: ['Seguir dándole', 'Descansar un momento'], otra: 'Otro turno' },
    portada() { f.nivel = 0.5; puesto(); sube(); e.niebla = 0.55; f.mueve = null; },
    ficha: `<h3>Documentado</h3><p>Los dos diques secos del Arsenal se hicieron a partir de 1753. El agua se sacaba con bombas de cadena movidas a mano, y había que seguir achicando mientras el barco estaba dentro. Lo hacían cientos de esclavos y presos, siempre con grilletes, de día y de noche. En 1764 había 994 esclavos y 538 forzados. A muchos fugados los castigaban con las bombas. Jorge Juan escribió que habían muerto muchos hombres en ese trabajo.</p><p>En marzo de 1774 ya funcionaban dos bombas de fuego, es decir, de vapor. Una quedaba de reserva porque las averías eran frecuentes. Jorge Juan había muerto antes de verlas.</p>
<h3>Dudoso</h3><p>Las fuentes no coinciden en cuántas bombas había ni en cuánto duraban los turnos. Por eso no se dicen.</p>
<h3>Inventado</h3><p>La mano, la noche de guardia y los dos finales. No hemos encontrado ninguna leyenda que los cuente. El dique, el navío, las bombas y la máquina están dibujados de forma libre. Ninguna figura retrata a nadie.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes y la voz también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://dialnet.unirioja.es/descarga/articulo/66430.pdf">M. Barrio Gozalo, sobre los esclavos del Arsenal de Cartagena (1997)</a><br /><a href="https://catedranaval.com/wp-content/uploads/2025/11/articulo.pdf">Archivo Naval de Cartagena, sobre Jorge Juan, los diques y las bombas</a></p>`,
  };
};
