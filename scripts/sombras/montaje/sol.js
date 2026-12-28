// Montaje de «La última piedra»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    mano() { S.monta(3); hasta(() => h.ver); S.avanza(3.2); return []; },
    castillo() { S.monta(0); S.avanza(3); return []; },
    puerta() { return dice(1, 'Un día', 2.5); },
    marido() { return dice(1, 'Su marido', 0.6); },
    piedras() { return dice(2, 'Solo pon', 0.1); },
    hueco() { return dice(3, 'Queda'); },
    mano2() { S.monta(3); hasta(() => h.ver); S.avanza(0.9); return []; },
    duda() { return dice(3, '¿Le das'); },
  },
  mini() { dice(3, '¿Le das', 0.3); f.brillo = 1.25; fija(0.45, 0.2, 0); return 0.2; },
}; };
