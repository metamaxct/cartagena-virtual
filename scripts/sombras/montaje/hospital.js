// Montaje de «El octavo»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    siete() { // la fila entera, de lejos: quien cuente verá ocho
      dice(2, 'Siete', 0.4); fija(0.0, -0.05, 0); const [sala, E, O] = e.piezas.map((p) => ({ ...p })), k = 0.44; Object.assign(sala, { x: 0, ancho: sala.ancho * k }); Object.assign(E, { x: 0.07, ancho: E.ancho * k }); Object.assign(O, { x: -0.485, ancho: O.ancho * k, f: 1, borra: 0.002 }); e.piezas = [sala, E, O]; f.mueve = () => { E.base = e.mar + 0.004 * Math.abs(Math.sin(e.t * 3.6)); O.base = e.mar + 0.004 * Math.abs(Math.sin(e.t * 2.6)); }; return [];
    },
    fachada() { S.monta(1); S.avanza(2); return [[1.6, () => window.anota('bomba', [0.9])], [4.2, () => window.anota('bomba', [1])]]; },
    camas() { return dice(1, 'Dentro', 0.6); },
    ronda() { return dice(1, 'Han quedado', 1.2); },
    farol() { return dice(2, 'Imagina'); },
    octava() { return dice(2, 'Siete'); },
    mano() { S.monta(3); hasta(() => e.garra[3]); S.avanza(5); return []; },
    duda() { return dice(3, '¿La alumbras'); },
  },
  mini() { dice(3, '¿La alumbras', 0.2); f.brillo = 1.25; fija(0.62, 0.22, 0); },
}; };
