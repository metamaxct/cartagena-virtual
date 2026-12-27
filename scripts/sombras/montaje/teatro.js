// Montaje de «Debajo de casa»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    palmas() { S.monta(2); hasta(() => h.ver); S.avanza(2.3); f.mira = 0.02; return []; },
    barrio() { return dice(1, 'Al final', 1); },
    escenario() { S.monta(0); S.avanza(3.4); return []; },
    tierra() { return dice(0, 'Se cayó', 0.1); },
    casas() { S.monta(1); S.avanza(2.6); return []; },
    patio() { return dice(2, 'Es de noche'); },
    baja() { S.monta(3); hasta(() => f.hondo > 0.7); return []; },
    unas() { return dice(3, 'Primero'); },
    muchas() { dice(3, 'Luego', 1.9); taller.dirige(nadie()); return [[0, () => window.anota('aplauso', [2.5, 1, 0.1])]]; },
    callan() { return dice(3, 'se callan', 0.3); },
    duda() { return dice(3, '¿Te asomas'); },
  },
  mini() { dice(3, '¿Te asomas', 0.4); f.brillo = 1.3; fija(0.5, 0.2, -0.05); },
}; };
