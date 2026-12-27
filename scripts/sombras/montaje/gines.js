// Montaje de «El santo que volvió»: los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, dice = (n, s, mas = 0) => { S.monta(n); hasta(() => texto().startsWith(s)); if (mas) S.avanza(mas); return []; }, fija = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
return {
  planos: {
    rasca() { dice(3, 'A medianoche', 0.6); fija(-0.3, 0.0, 0); f.brillo = 0.9; const r = (v) => () => { window.anota('rasca', [v]); f.tiembla = v; }; return [[0.05, r(1)], [1.7, r(1.2)]]; },
    caja() { dice(3, 'Imagina', 0.4); fija(-0.35, 0.12, 0); return []; },
    nave() { S.monta(0); S.avanza(5); return []; },
    manto() { S.monta(0); hasta(() => e.sumergida); S.avanza(3.2); return []; },
    ermita() { return dice(1, 'Llegó', 2.4); },
    sobrino() { S.monta(3); S.avanza(2.6); return []; },
    vela() { return dice(3, 'Imagina'); },
    rasca2() { dice(3, 'A medianoche'); return []; },
    duda() { return dice(3, '¿La abres'); },
  },
  mini() { dice(3, 'A medianoche', 0.4); f.mueve = null; const c = e.piezas[1]; c.x = 0.72; c.ancho = 1.25; c.ang = 0; c.tex = 'cajaabierta'; e.piezas[0].ang = 0; f.brillo = 1.2; Object.assign(h, { x: 0.72, y: -0.42, lado: 1.0, cuadro: 74, ver: 1, ang: 0 }); e.blanda = 0.03; e.mar = c.base; e.suelo = 1; fija(0.72, 0.16, 0); },
}; };
