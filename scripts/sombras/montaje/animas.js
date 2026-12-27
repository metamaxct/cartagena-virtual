// Montaje de «La cama de las ánimas»: los planos del short y la miniatura. El vídeo largo se guía solo, con las luces de la propia obra.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, nadie, hasta } = g, quieta = (n, s, x, y) => { S.monta(n); S.avanza(s); taller.dirige(nadie()); S.toca(x, y); S.avanza(0.8); };
return {
  planos: {
    cuenta() { quieta(3, 2.6, -0.12, 0.22); f.mira = -0.15; S.avanza(2.5); return [[0.9, () => taller.va(e.llamas[3], 2, 1, 0.8)]]; },
    casa() { quieta(4, 1.4, -0.35, 0.3); f.mira = -0.2; for (const l of e.llamas.slice(0, 3)) l[2] = 0.9; S.avanza(2.5); return [[0, () => window.anota('campana', [0.6])]]; },
    cama() { S.monta(1); S.avanza(2.6); return [[0.2, () => S.toca(0.95, 0.12)]]; },
    lamparas() { S.monta(1); hasta(() => e.llamas[0][2] > 0.2); return []; },
    reja() { S.monta(2); S.avanza(4.4); return []; },
    agarra() { S.monta(2); hasta(() => e.garra[3] && e.cuadroG > 86); return []; },
    tres() { quieta(3, 2.8, -0.1, 0.24); f.mira = -0.15; S.avanza(2.5); return []; },
    cuarta(p) { quieta(3, 2.8, -0.1, 0.26); f.mira = -0.15; S.avanza(2.5); return [[p.hay, () => { taller.va(e.llamas[3], 2, 1, 0.5); window.anota('crece', [3, 0.2]); }]]; },
    cerradura() { S.monta(3); hasta(() => texto().startsWith('Y alguien')); return []; },
    llave() { quieta(3, 2.8, -0.75, 0.0); f.mira = -0.85; S.avanza(2.5); return [[1.0, () => { taller.va(e.llamas[4], 2, 0, 0.2); window.anota('cerradura', []); }], [1.8, () => { f.brillo = 0.15; }]]; },
  },
  mini() { quieta(3, 2.8, 0.5, 0.3); for (const l of e.llamas.slice(0, 4)) l[2] = 1; S.avanza(3); e.garra = [0.16, 0.20, 0.98, 1]; e.cuadroG = 100; e.blandaG = 0.035; },
}; };
