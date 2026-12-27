// Montaje de «Que no entre el mar»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    para() { dice(3, 'Cuando paras', 1.7); taller.dirige(nadie()); f.mira = -0.1; S.toca(0.35, 0.05); return [[0, () => window.anota('crece', [4, 0.16])]]; }, // el primer plano: la bomba parada y la mano que sube
    lleno() { S.monta(0); S.avanza(2.4); return []; },
    vacia() { return dice(0, 'Cerraban', 4.6); },
    bombas() { return dice(1, 'Lo echaban', 0.8); },
    noche() { return dice(2, 'Imagina', 0.6); },
    fondo() { return dice(2, 'Entre'); },
    dedos() { S.monta(2); hasta(() => h.ver); S.avanza(4.6); return []; },
    baja() { return dice(3, 'Mientras'); },
    sube() { dice(3, 'Cuando paras', 0.9); taller.dirige(nadie()); return []; },
    duda() { return dice(3, '¿Sigues', 4); },
  },
  mini() { dice(3, 'Cuando paras', 3.6); f.brillo = 1.3; f.nivel = 1; fija(0.25, 0.1, -0.55); },
}; };
