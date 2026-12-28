// «El vals de la isla»: la princesa rusa de la isla del Barón, vista desde una barca.
export const piezas = ['palacio', 'baila', 'bailan', 'caballero', 'pescador', 'barcasola', 'remo'];
export default ({ e, f, h, luz, meta, VOZ, NOCHE, ABIERTA, mezcla, suave, recta, cae, pieza, luego, va, vaFondo, habla, golpea, enciende, son, guia, busca, decide, reloj, acaba }) => {
  const cuando = (n, i) => VOZ[n].r[i]?.[0] ?? 0, alAgua = (y, ola = 0.3) => { e.mar = y; e.suelo = 0; e.oleaje = ola; f.hondura = y + 0.08; son.ambiente(0.5, 0.8, 0.8); };
  /** el palacio y sus ventanas; `v` enciende o apaga las luces */
  const VENTANAS = [[0.395, 0.30], [0.445, 0.30], [0.50, 0.30], [0.43, 0.15], [0.565, 0.62]], palacio = (x, W, v = 0.7) => { const P = pieza('palacio', x, W, { prof: 1.01, borra: 0.0016 }); P.luces = VENTANAS.map(([u, y]) => [x + (u - 0.5) * W, e.mar + y * W * 0.5625, v, 0.42 * Math.min(1, W / 2.4), 1.01]); return P; };
  // ——— la barca, con su farol en la proa ———
  const mece = (B, q = 1) => { B.base = e.mar - 0.045 + 0.012 * Math.sin(e.t * 1.1); B.ang = 0.018 * q * Math.sin(e.t * 0.9 + 1); }, farol = (B, v = 0.9, k = 0.303) => { const s = Math.sign(B.ancho), w = Math.abs(B.ancho); return [B.x + s * k * w, B.base + 0.56 * w * 0.5625, v, 0.45, B.prof]; };
  const barca = (tex, x, W = 1.35) => pieza(tex, x, W, { base: e.mar - 0.045, prof: 1.04, borra: 0.002 });
  /** la que baila: `solo` es ella; `juntos`, los dos, calados uno sobre otro */
  const pareja = (x, W) => { const J = pieza('bailan', x, W, { prof: 1.02, f: 0 }), S = pieza('baila', x - 0.051 * W, 0.925 * W, { prof: 1.02 }); return [S, J]; };
  const gira = (S, J, x, W) => { const t = e.t * 0.7, d = 0.03 * Math.sin(t * 2.1), b = e.mar + 0.012 * Math.abs(Math.sin(e.t * 1.45)); J.x = x + d; S.x = x + d - 0.051 * W; S.base = J.base = b; S.ang = J.ang = 0.03 * Math.sin(e.t * 1.45); };

  function* laIsla() {
    alAgua(-0.4); e.niebla = 0.6; const P = palacio(0, 3.1, 0); e.piezas = [P]; e.llamas = P.luces; meta.x = -0.9; meta.y = 0.35; f.mira = -0.4; va(f, 'mira', 0.2, 9); va(e, 'telon', 1, 2.4); enciende(); luego(1, () => son.ola(0.4)); yield 1; luego(2, () => guia(0.6, 0.45)); yield habla('1a') + 1; f.brillo = 0.55; habla('1b'); yield cuando('1b', 2) - 0.2; son.verja(1.2); P.luces.forEach((l, i) => luego(i * 0.25, () => va(l, 2, 0.7, 0.6))); yield 3.4;
  }
  function* laFiesta() {
    alAgua(-0.4); e.niebla = 0.4; const P = palacio(0.35, 2.9); e.piezas = [P]; e.llamas = P.luces; meta.x = -0.5; meta.y = 0.45; f.mira = 0.4; va(e, 'telon', 1, 1.8); enciende(0.7); son.vals(15, 1); yield 1; yield habla('2a') + 0.8;
    // ella, en la orilla, de espaldas a la fiesta
    const D = pieza('baila', -0.98, -0.62, { base: e.mar + 0.03, prof: 1.03, f: 0 }); e.piezas.push(D); va(D, 'f', 1, 1.6); f.mira = -0.7; guia(-0.75, 0.1); yield habla('2b') + 1.4;
    son.ambiente(1.6, 2, 1.8); va(e, 'oleaje', 1.5, 3); va(e, 'niebla', 0.9, 3); son.ola(1); habla('2c'); P.luces.forEach((l, i) => luego(1 + i * 0.4, () => { va(l, 2, 0, 0.4); son.sopla(); })); va(D, 'x', -1.3, 5); yield 2.6; vaFondo([0.16, 0.18, 0.22], 0.35); luego(0.4, () => vaFondo(NOCHE, 1.4)); luego(1.1, () => golpea(son.bomba, 0.6)); yield 0.9; va(D, 'f', 0, 0.5); son.ola(1.3); f.brillo = 0.4; yield 3.4;
  }
  function* laBarca() {
    alAgua(-0.42, 0.35); e.niebla = 0.65; const B = barca('pescador', -0.75), P = palacio(1.05, 1.5, 0); e.piezas = [P, B]; meta.x = -0.4; meta.y = 0.25; f.mira = -0.6; f.mueve = () => { mece(B); e.llamas = [farol(B), ...P.luces]; }; va(B, 'x', -0.5, 14); va(e, 'telon', 1, 2.2); enciende(0.9); luego(1.5, () => son.madera(0.5)); yield 1; yield habla('3a') + 0.6; f.mira = 0.5; guia(0.75, 0.2); habla('3b'); yield cuando('3b', 1); son.vals(16, 1.1); va(P.luces[1], 2, 0.45, 2); yield 3.2;
    const D = pieza('baila', 0.22, 0.56, { base: e.mar + 0.01, prof: 1.02, f: 0 }); e.piezas.push(D); f.mueve = () => { mece(B); e.llamas = [farol(B), ...P.luces]; D.ang = 0.04 * Math.sin(e.t * 1.45); D.ancho = 0.56 * (Math.cos(e.t * 0.72) > 0 ? 1 : -1) * Math.max(0.35, Math.abs(Math.cos(e.t * 0.72))); D.raz = 0.5625 * 0.56 / Math.abs(D.ancho); }; va(D, 'f', 1, 1.5); guia(0.4, 0.05); habla('3c'); yield 5;
  }
  const X = 0.62, BAILE = 1.95;
  const cerca = () => { alAgua(-0.5, 0.3); e.niebla = 0.35; };
  function* laOrilla(repite) {
    cerca(); const B = barca('pescador', -1.02, 1.5), [S, J] = pareja(X, BAILE); e.piezas = [B, S, J]; f.mueve = () => { mece(B); e.llamas = [farol(B)]; gira(S, J, X, BAILE); }; meta.x = -0.35; meta.y = 0.35; f.mira = 0.2; va(e, 'telon', 1, 2); enciende(0.85); son.vals(18, 1.2); yield 1; if (!repite) { yield habla('4a') + 0.5; habla('4b'); } f.mira = 0.45; yield* busca(0.35, 0.15, 8, 0.4, 0.4); f.brillo = 1.15; va(J, 'f', 1, 2.2); va(S, 'f', 0, 2.6); son.crece(5, 0.18); yield 1.6; if (!repite) { habla('4c'); yield VOZ['4c'].d + 0.8; } habla('4d'); yield 1.8;
    if (yield* decide()) {
      va(J, 'f', 0, 1.4); va(e, 'oleaje', 0.7, 1.5); son.ola(0.8); guia(-0.45, 0.2); f.mira = -0.4; const R = pieza('remo', -1.02, 1.15, { base: -0.29, prof: 1.03, borra: 0.002, f: 0 }), tira = { v: 0 }, m = f.mueve; e.piezas.push(R); f.mueve = () => { m(); B.ang -= 0.07 * tira.v; R.base = -0.29 - 0.05 * tira.v + 0.008 * Math.sin(e.t * 1.1); R.ang = -0.03 - 0.06 * tira.v; }; va(R, 'f', 1, 0.6); va(R, 'x', -0.5, 1.6); son.madera(0.6); yield 1.5; Object.assign(h, { x: -0.27, y: -1.6, lado: 0.88, cuadro: ABIERTA + 2, ver: 1, espejo: 1, ang: 0.2 }); e.blanda = 0.045; va(h, 'y', -0.84, 2.4); yield 2; habla('4e'); va(h, 'cuadro', ABIERTA + 24, 1.2); luego(0.8, () => { son.madera(1.3); va(tira, 'v', 1, 0.7); va(h, 'y', -0.89, 0.7); }); yield 3; va(h, 'cuadro', ABIERTA + 4, 0.5); va(tira, 'v', 0, 0.6); yield 0.4; va(h, 'y', -1.6, 1.4, cae); va(R, 'x', -1.02, 1.6); luego(0.9, () => va(R, 'f', 0, 0.6)); yield 1; habla('4f'); va(B, 'x', -1.45, 4.5); son.madera(0.7); luego(1.4, () => son.madera(0.6)); yield 4.4; h.ver = 0; va(e, 'telon', 0, 1); yield 1.2;
      alAgua(-0.42, 0.12); const V = barca('barcasola', 0, 2.1); e.piezas = [V]; f.mueve = () => { mece(V, 0.5); e.llamas = [farol(V, 0.8, 0.366)]; }; e.fondo = [0.06, 0.07, 0.10]; e.niebla = 0.4; f.brillo = 0.85; meta.x = -0.35; meta.y = 0.2; f.mira = 0; va(e, 'telon', 1, 1.8); for (const t of [1.5, 2.6, 3.9, 5.6]) luego(t, () => son.gota(1)); yield 1; yield habla('4g') + 1.4; va(e, 'telon', 0, 0.9); yield 1.1;
      alAgua(-0.4, 0.15); const P = palacio(0.1, 2.6, 0); e.piezas = [P]; f.mueve = null; e.llamas = []; e.fondo = [...NOCHE]; e.niebla = 0.55; f.brillo = 0.7; meta.x = -0.6; meta.y = 0.35; va(e, 'telon', 1, 1.6); son.ambiente(0.3, 1, 0.4); yield 1; yield habla('4h') + 1.6;
    } else {
      f.mira = -0.3; va(B, 'x', -1.5, 3.4); va(J, 'f', 0.75, 1); son.madera(0.8); luego(1, () => son.madera(0.8)); habla('4i'); yield 3.6; va(e, 'telon', 0, 0.8); yield 1;
      // la barca da vueltas, como ellos
      cerca(); const V = barca('pescador', 0, 1.8), W = 1.8; e.piezas = [V]; const t0 = reloj(); f.mueve = () => { const p = reloj() - t0, c = Math.cos(p * p * 0.075); mece(V); V.ancho = W * (c > 0 ? 1 : -1) * Math.max(0.3, Math.abs(c)); V.raz = 0.5625 * W / Math.abs(V.ancho); e.llamas = [[V.x + 0.303 * V.ancho, V.base + 0.56 * W * 0.5625, 0.9, 0.45, V.prof]]; }; f.brillo = 0.9; meta.x = 0; meta.y = 0.45; f.mira = 0; e.niebla = 0.5; va(e, 'telon', 1, 1.4); son.vals(16, 1.7); son.crece(8, 0.16); yield 0.8; habla('4j'); yield Math.max(8.4, VOZ['4j'].d + 1); f.mueve = null; va(V, 'f', 0, 0.8); f.brillo = 0.3; yield 1.2;
      // y él te tiende la mano
      const C = pieza('caballero', 0.0, 2.6, { base: -0.95, prof: 1.02, f: 0 }); e.llamas = []; e.piezas = [C]; va(C, 'f', 1, 1.6); f.brillo = 1; guia(-0.1, 0.4); f.mueve = () => { C.ang = 0.02 * Math.sin(e.t * 1.45); }; f.mira = -0.12; Object.assign(h, { x: -0.36, y: -2.1, lado: 1.1, cuadro: ABIERTA + 8, ver: 1, espejo: 1, ang: 0.12 }); e.blanda = 0.05; va(h, 'y', -0.98, 3.2); yield 1.6; habla('4k'); yield 2.6; va(h, 'lado', 1.35, 2.2); va(h, 'cuadro', ABIERTA, 1.4); yield 2; f.brillo = 0; va(e, 'telon', 0, 0.7); yield 1.5; f.mueve = null; h.ver = 0;
    }
  }
  function* elPalacio() {
    alAgua(-0.4, 0.2); e.niebla = 0.3; e.dia = 0.45; e.fondo = [0.34, 0.20, 0.13]; const P = palacio(0, 3.1, 0); e.piezas = [P]; e.llamas = P.luces; meta.x = 0.9; meta.y = 0.3; f.mira = 0.4; va(f, 'mira', -0.3, 10); va(e, 'telon', 1, 2.3); enciende(0.7); yield 1; yield habla('5a') + 0.7; va(e, 'dia', 0, 5); vaFondo(NOCHE, 5); luego(2, () => guia(-0.5, 0.35)); yield habla('5b') + 1; son.vals(12, 1); va(P.luces[1], 2, 0.6, 1.5); va(P.luces[2], 2, 0.6, 2.5); yield habla('5c') + 0.7; const J = pieza('bailan', -1.44, 0.8, { base: e.mar + 0.01, prof: 1.02, f: 0 }); e.piezas.push(J); f.mueve = () => { J.ang = 0.03 * Math.sin(e.t * 1.45); }; va(J, 'f', 1, 1.4); guia(-1.12, 0.12); f.mira = -1; habla('5d'); yield 3.6; acaba();
  }
  return {
    titulo: 'El vals de la isla', etiqueta: 'una isla con un palacio, de noche, y una barca de pesca.', intro: 'Mar Menor. El palacio de la isla está cerrado, pero esta noche se oye música. La luz la llevas tú.',
    escenas: [laIsla, laFiesta, laBarca, laOrilla, elPalacio], elige: { escena: 3, botones: ['Tenderle el remo', 'Remar hacia casa'], otra: 'Otro baile' },
    portada() { alAgua(-0.42, 0.3); e.niebla = 0.6; const B = barca('pescador', -0.62), P = palacio(1.0, 1.5, 0.4); e.piezas = [P, B]; e.llamas = [farol(B), ...P.luces]; },
    ficha: `<h3>Documentado</h3><p>Julio Falcó, barón de Benifayó, estuvo preso en la isla Mayor del Mar Menor por un duelo. Quedó libre en 1878, compró la isla y mandó construir un palacio neomudéjar. Desde entonces se la llama isla del Barón. Es una propiedad privada.</p>
<h3>Leyenda</h3><p>Se cuenta que en una de sus fiestas conoció a una princesa rusa que no le correspondía. Una noche de tormenta, ella salió a pasear por la orilla y desapareció. Hay pescadores que dicen haber visto su silueta.</p>
<h3>Dudoso</h3><p>No hemos encontrado el nombre de la princesa ni un documento que la mencione. Tampoco hay motivos para culpar a nadie de su desaparición.</p>
<h3>Inventado</h3><p>El pescador, la pareja de baile, la música y los dos finales. El palacio está dibujado de forma libre. Ninguna figura retrata a nadie.</p><p>Las manos son vídeos generados con inteligencia artificial. Los recortes también se han hecho con ella. El vals es propio.</p>
<h3>Fuentes</h3><p><a href="https://pasionporlapaleografia.wordpress.com/2018/08/31/la-isla-del-baron/">Pasión por la paleografía, La isla del Barón (2018)</a><br /><a href="https://murciatoday.com/murcia-haunted-island-opens-to-the-public_2297609-a.html">Murcia Today, sobre la isla y su leyenda</a></p>`,
  };
};
