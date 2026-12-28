// Montaje de «El vals de la isla»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    orilla() { dice(3, 'No baila', 0.5); taller.dirige(nadie()); f.mira = 0.45; S.toca(0.35, 0.15); return [[0, () => window.anota('vals', [9, 1.3])]]; },
    isla() { S.monta(0); S.avanza(2.5); taller.dirige(nadie()); S.avanza(20); f.mira = -0.3; S.toca(-0.3, 0.3); S.avanza(3); return []; },
    fiesta() { dice(1, 'Cuentan que', 0.8); f.mira = -0.08; S.avanza(1.5); f.mira = -0.08; return []; },
    tormenta() { return dice(1, 'Una noche', 0.6); },
    barca() { return dice(2, 'Imagina', 0.6); },
    sola() { return dice(3, 'Baila'); },
    luz() { return dice(3, 'Acerca', 1.2); },
    duda() { return dice(3, '¿Le tiendes'); },
  },
  mini() { dice(3, '¿Le tiendes', 0.3); f.brillo = 1.3; fija(0.3, 0.2, 0.2); },
}; };
