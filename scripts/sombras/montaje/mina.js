// Montaje de «Lo que sujeta el techo»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    mano() { dice(3, 'El techo', 0.4); f.brillo = 1; fija(0.35, -0.6, 0.42); return [[0.5, () => S.toca(0.2, 0.0)]]; },
    sierra() { S.monta(0); S.avanza(9); return []; },
    carga() { return dice(1, 'Abajo', 2); },
    cae() { return dice(2, 'En mayo', 0.2); },
    roca() { S.monta(2); hasta(() => e.piezas.length === 2); S.avanza(2); return []; },
    nino() { return dice(3, 'Ahora', 4); },
    cruje() { return dice(3, 'El techo'); },
    mano2() { dice(3, 'Hay una', 0.2); fija(0.15, -0.02, 0.38); return []; },
    niega() { dice(3, 'Hay una', 0.2); fija(-0.2, -0.25, -0.5); return []; },
    nino2() { dice(3, 'Hay una', 0.2); fija(0.1, -0.05, 0.1); return [[0.8, () => { f.brillo = 0.12; }]]; },
  },
  mini() { dice(3, 'Hay una', 0.2); f.brillo = 1.2; fija(0.3, 0.0, 0); },
}; };
