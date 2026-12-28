// Montaje de «No acerques la luz»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    panol() { return dice(2, 'No acerques', 0.6); },
    brasa() { return dice(2, 'Al fondo', 0.4); },
    sitio() { S.monta(0); S.avanza(2.2); return []; },
    carga() { return dice(0, 'En el puerto', 0.4); },
    fuego() { return dice(1, 'Por la mañana', 0.9); },
    apagan() { return dice(1, 'Lo apagan'); },
    baja() { return dice(1, 'Pero alguien', 0.6); },
    mecha() { return dice(3, 'Es una mecha'); },
    puno() { return dice(3, 'Y alguien', 0.4); },
    duda() { return dice(3, '¿La apagas'); },
  },
  mini() { dice(3, '¿La apagas', 0.3); f.brillo = 1.2; fija(-0.1, 0.25, 0.15); },
}; };
