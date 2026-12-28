// Montaje de «La que no se mueve»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    luz() { dice(3, 'Mueve'); taller.dirige(nadie()); f.mira = 0.2; S.toca(0.75, 0.25); return [[1.0, () => S.toca(-0.45, 0.2)], [2.6, () => S.toca(0.7, 0.1)]]; },
    casa() { S.monta(0); S.avanza(3); return []; },
    muro() { return dice(2, 'En la pared', 1.2); },
    cuarto() { return dice(2, 'Imagina'); },
    hombros() { return dice(2, 'Tiene hombros'); },
    cerca() { return dice(3, 'Bueno', 0.6); },
    duda() { return dice(3, '¿Le pones'); },
  },
  mini() { dice(3, '¿Le pones', 0.3); f.brillo = 1.25; fija(-0.15, 0.3, 0.1); return 0.19; },
}; };
