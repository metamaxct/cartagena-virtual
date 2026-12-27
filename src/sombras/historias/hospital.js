// «El octavo»: la ronda de noche en el Hospital de Marina durante el sitio de 1873.
export const piezas = ['ruinas', 'fachada', 'sala', 'enfermeros', 'octavo', 'enfermo', 'patio'];
export default ({ e, f, h, luz, meta, NOCHE, CERRADA, ABIERTA, mezcla, suave, recta, cae, pieza, luego, va, vaFondo, di, habla, golpea, enciende, son, o, busca, guia, decide, reloj, acaba }) => {
  const SUELO = -0.5, alSuelo = (y = SUELO) => { e.mar = y; e.suelo = 1; e.oleaje = 0.35; f.hondura = y + 0.08; son.ambiente(0.9, 0.8, 0); };
  const anda = (p, v = 3.6) => { p.base = e.mar + 0.008 * Math.abs(Math.sin(e.t * v)); p.ang = 0.008 * Math.sin(e.t * v); };
  /** un cañonazo lejano: el edificio tiembla y el cielo se enrojece un momento */
  const cae1 = (v = 1) => { golpea(son.bomba, v); e.temblor = 0.7 * v; const q = [...e.fondo]; vaFondo([0.16 * v, 0.07 * v, 0.035 * v], 0.5); luego(0.55, () => vaFondo(q, 1.6)); };

  function* losAntiguones() {
    alSuelo(); e.niebla = 0.8; e.piezas = [pieza('ruinas', 0.05, 2.7, { prof: 1.03, borra: 0.0018 })]; meta.x = 0.2; meta.y = 0.05; f.mira = -0.5; va(e, 'telon', 1, 2.3); enciende(); yield 1; const d = habla('1a'); luego(3, () => guia(-0.6, 0.15)); yield 3.4;
    // entre las columnas rotas salen unos dedos
    Object.assign(h, { x: -0.52, y: SUELO - 1.4, lado: 0.95, cuadro: ABIERTA + 8, ver: 1 }); e.blanda = 0.05; va(h, 'y', SUELO - 0.22, 4.4); son.crece(5, 0.13); yield Math.max(4.6, d - 2.6); va(h, 'y', SUELO - 1.4, 1.8, cae); va(e, 'telon', 0, 1.5); yield 1.8; h.ver = 0;
    alSuelo(); e.piezas = [pieza('fachada', 0, 3.3, { prof: 1.03, borra: 0.0018 })]; e.niebla = 0.6; meta.x = -1.1; meta.y = 0.3; f.mira = -0.8; va(f, 'mira', 0.8, 10); va(e, 'telon', 1, 1.6); enciende(); yield 0.7; const g = habla('1b'); luego(1.5, () => guia(0, 0.32)); luego(5, () => guia(0.9, 0.3)); yield g + 1.6;
  }
  function* elSitio() {
    alSuelo(); const W = 3.3, X = 0, fila = (n) => SUELO + W * 0.5625 * [0.055, 0.162, 0.262][n], v = (i) => X + W * ([32, 91, 151, 210, 330, 390, 449, 508][i] / 540 - 0.5); e.piezas = [pieza('fachada', X, W, { prof: 1.03, borra: 0.0018 })]; e.niebla = 0.85; e.llamas = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [v(i), fila(i % 3), 0.6, 0.45, 1.03]); meta.x = 0.5; meta.y = 0.35; f.mira = 0.3; va(e, 'telon', 1, 2.2); enciende(0.55); yield 0.9; luego(2.2, () => cae1(0.8)); luego(5.4, () => cae1(1)); yield habla('2a') + 1.5; va(e, 'telon', 0, 1); yield 1.2;
    sala(); const E = e.piezas[1]; E.x = -3.1; meta.x = -0.5; meta.y = 0.1; f.mira = -0.4; va(e, 'telon', 1, 1.6); enciende(0.9); yield 0.7; luego(4.5, () => cae1(0.5)); yield habla('2b') + 0.4; guia(0.3, 0.1); va(E, 'x', 0.1, 9); f.mira = -0.1; f.mueve = () => anda(E); son.pasos(10, 0.5); luego(5.5, () => { f.mira = 0.2; }); yield 1; yield habla('2c') + 3.6;
  }
  // ——— la sala: cuatro camas al fondo y la ronda por delante ———
  const sala = () => { alSuelo(); e.fondo = [0.028, 0.032, 0.040]; e.niebla = 0.4; e.piezas = [pieza('sala', 0, 3.3, { prof: 1.02, borra: 0.0018 }), pieza('enfermeros', -0.2, 2.35, { prof: 1.05, borra: 0.0022 })]; e.llamas = []; };
  function* laRonda() {
    sala(); const E = e.piezas[1], O = pieza('octavo', -2.6, 1.56, { prof: 1.05, borra: 0.0026 }); E.x = -1.6; O.x = -3.05; e.piezas.push(O); meta.x = 0.2; meta.y = 0.12; f.mira = 0.1; va(e, 'telon', 1, 2); enciende(); f.mueve = () => { anda(E); anda(O, 2.6); }; va(E, 'x', 1.05, 15, recta); yield 0.8; son.pasos(12, 0.45); yield habla('3a') + 0.6; guia(-0.1, 0.18); yield habla('3b') + 2.4;
    // la fila termina… y detrás viene otra sombra, más alta
    va(E, 'x', 1.9, 9, recta); O.x = -1.75; O.f = 0; va(O, 'f', 1, 1.6); va(O, 'x', -0.35, 7); f.mira = -0.1; guia(-0.85, 0.2); son.crece(6, 0.18); yield 1.6; const d = habla('3c'); yield d + 0.6; son.pasos(4, 0.8); f.mira = -0.45; yield 3;
  }
  // ——— el enfermo de cerca ———
  const CAMA = 0.28, ANCHO = 1.9, FRENTE = [CAMA + ANCHO * (0.735 - 0.5), -0.62 + ANCHO * 0.5625 * 0.665];
  const cerca = () => { alSuelo(-0.62); e.fondo = [0.028, 0.032, 0.040]; e.niebla = 0.35; e.piezas = [pieza('enfermo', CAMA, ANCHO, { prof: 1.02, borra: 0.0016 })]; e.llamas = []; };
  const toca = (t0, a, b) => { const p = reloj() - t0, q = suave(b - 2.6, b, p); e.giroB = [1, mezcla(0, -0.12, q)]; e.garra = [mezcla(-3.1, FRENTE[0] - 0.58, suave(a, b, p)), FRENTE[1] + mezcla(0.32, 0.10, q) + 0.008 * Math.sin(e.t * 0.9), 0.78, 1]; e.cuadroG = mezcla(92, 118, suave(a + 1, b, p)); e.blandaG = mezcla(0.10, 0.035, suave(a, b, p)); };
  function* laOctava(repite) {
    cerca(); meta.x = 0.35; meta.y = 0.28; f.mira = 0.45; va(e, 'telon', 1, 1.8); enciende(0.9); yield 0.9; const t0 = reloj(); f.mueve = () => toca(t0, 0.5, 8); son.pasos(5, 0.6); if (!repite) { habla('4a'); yield 7.6; } else yield 8; son.crece(3, 0.1); yield 1.2; habla('4b'); yield 2.6;
    if (yield* decide()) {
      const g0 = [...e.garra]; f.mueve = null; guia(0.1, 0.25); f.brillo = 1.3; yield 0.7; va(e, 'blandaG', 0.2, 1.1); va(e.garra, 3, 0, 1.3); yield 1.6; yield habla('4c') + 1.4; va(e, 'dia', 0.75, 4); vaFondo([0.36, 0.33, 0.28], 4); e.niebla = 0.1; f.brillo = 0.6; son.gallo(); yield 1.8; f.mira = 0.5; yield habla('4d') + 1.8;
    } else {
      f.brillo = 0.1; f.mueve = null; va(e.garra, 3, 0, 0.6); yield 1; son.pasos(5, 1); yield 2.6; const d = habla('4e'); f.mira = 0.55; yield Math.max(1.6, d - 1.8);
      // la mano baja hacia quien mira, cada vez más grande
      f.brillo = 0.5; guia(0.45, 0.2); const t1 = reloj(); f.mueve = () => { const p = reloj() - t1; Object.assign(h, { x: 0.90, y: mezcla(2.8, 1.46, suave(0, 6.5, p)), lado: mezcla(1.15, 1.75, suave(1, 7.5, p)), ang: Math.PI, cuadro: ABIERTA + mezcla(10, 0, suave(1, 6, p)), ver: 1 }); e.blanda = mezcla(0.10, 0.05, suave(0, 6, p)); }; yield 1.8; vaFondo([0.12, 0.045, 0.025], 4); son.crece(7, 0.24); yield habla('4f') + 0.8; habla('4g'); yield 3.9; f.brillo = 0; va(e, 'telon', 0, 0.8); yield 2.4; f.mueve = null; h.ver = 0;
    }
  }
  function* elPatio() {
    alSuelo(-0.72); e.niebla = 0.4; const W = 2.75; e.piezas = [pieza('patio', 0, W, { prof: 1.02, borra: 0.0018 })]; meta.x = -0.7; meta.y = 0.25; f.mira = -0.4; va(e, 'telon', 1, 2.2); enciende(0.9); yield 1; yield habla('5a') + 0.5; luego(2, () => guia(-0.55, -0.35)); yield habla('5b') + 0.2;
    // detrás de los estudiantes cruza la que no lleva farol
    const O = pieza('octavo', -1.9, 1.0, { prof: 1.05, borra: 0.0028, f: 0 }); e.piezas.push(O); f.mueve = () => anda(O, 2.6); va(O, 'f', 0.95, 2.4); va(O, 'x', -0.98, 6.5); son.pasos(6, 0.7); guia(-0.75, -0.25); f.mira = -0.7; yield 1.2; habla('5c'); yield 5.6; acaba();
  }
  return {
    titulo: 'El octavo', etiqueta: 'una sala de hospital con cuatro camas, de noche.', intro: 'Hospital de Marina, 1873. Cartagena está sitiada y quedan siete enfermeros. Cuenta las sombras. La luz la llevas tú.',
    escenas: [losAntiguones, elSitio, laRonda, laOctava, elPatio], elige: { escena: 3, botones: ['Alumbrarla', 'Bajar el farol'], otra: 'Otra ronda' },
    portada() { sala(); e.piezas = [e.piezas[0], pieza('octavo', -0.55, 1.56, { prof: 1.05, borra: 0.0026 })]; e.niebla = 0.55; },
    ficha: `<h3>Documentado</h3><p>El Hospital de Marina abrió en 1762 en la zona de los Antiguones, llamada así por sus ruinas. Durante la fiebre amarilla de 1804 llegó a albergar a unas nueve mil personas.</p><p>En el sitio de 1873 y 1874, cuando Cartagena era cantón, un parte de octubre solo contaba tres médicos, siete practicantes y siete enfermeros. Otro de noviembre sumaba 334 enfermos y 46 heridos. También se protestó por el caldo, hecho con un poco de tocino malo. Lo recogen Carrión García y otros autores.</p><p>La Marina lo dejó en 1983. Hoy es de la Universidad Politécnica de Cartagena.</p>
<h3>Dudoso</h3><p>No hemos encontrado ninguna leyenda de fantasmas del hospital en una fuente fiable. Por eso esta no se presenta como tal.</p>
<h3>Inventado</h3><p>La ronda, la octava sombra, la mano y los dos finales. La fachada, la sala y el patio están dibujados de forma libre, con sus proporciones generales. Ninguna figura retrata a nadie.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes y la voz también se han hecho con ella.</p>
<h3>Fuentes</h3><p><a href="https://dialnet.unirioja.es/descarga/articulo/9351635.pdf">Carrión García y otros, sobre el Hospital de Marina en la insurrección cantonal (2023)</a><br /><a href="https://es.hispanopedia.com/wiki/Hospital_de_Marina_de_Cartagena">Hispanopedia, Hospital de Marina de Cartagena</a></p>`,
  };
};
