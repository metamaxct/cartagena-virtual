// Montaje de «El último relevo»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    canon() { dice(2, 'Mira el', 0.3); taller.dirige(nadie()); f.mira = -0.2; S.toca(-0.1, 0.25); return []; },
    movido() { dice(3, 'Se ha movido'); taller.dirige(nadie()); f.mira = -0.2; S.toca(-0.4, 0.2); return [[0, () => window.anota('cruje', [1.6, 0.5])]]; },
    bateria() { S.monta(0); S.avanza(3); return []; },
    grande() { return dice(0, 'Dos cañones', 0.2); },
    cierran() { return dice(1, 'En 1994', 0.4); },
    subes() { return dice(2, 'Imagina', 0.5); },
    miras() { return dice(2, 'Mira el', 0.2); },
    mar() { return dice(2, 'Ahora mira', 0.8); },
    teapunta() { return dice(3, 'Te apunta', 0.2); },
    duda() { return dice(3, '¿Le das'); },
  },
  mini() { dice(3, '¿Le das', 0.3); f.brillo = 1.2; fija(-0.15, 0.4, -0.25); return 0.19; },
}; };
