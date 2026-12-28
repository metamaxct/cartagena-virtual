// Montaje de «Una ventana menos»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    manga() { dice(3, 'Está vacía', 0.6); taller.dirige(nadie()); f.mira = 0.45; S.toca(0.45, -0.1); return [[0.1, () => window.anota('nudillos', [1, 0.9])]]; },
    barrio() { S.monta(4); S.avanza(3); taller.dirige(nadie()); f.brillo = 1.1; f.mira = 0.35; S.toca(0.55, 0.45); return []; },
    calle() { return dice(2, 'Hubo', 1); },
    ventanas() { return dice(2, 'Cada noche', 0.3); },
    puerta() { return dice(3, 'Llaman'); },
    asoma() { return dice(3, 'Por debajo', 0.8); },
    duda() { return dice(3, '¿Abres'); },
  },
  mini() { dice(3, '¿Abres', 0.3); f.brillo = 1.3; fija(0.45, 0.05, 0.3); return 0.12; },
}; };
