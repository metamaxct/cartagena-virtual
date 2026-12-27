// Montaje del Sirio para la grabadora: por dónde va la luz en el vídeo largo, los planos del short y la miniatura.
window.MONTAJE = (g) => { const { S, e, f, h, taller, texto, una, hecho, nadie, hasta, $ } = g;
return {
  largo(T) {
      if (f.n === 0) { const s = T - g.hecho.empieza; if (s > 2.5) una('v1', () => S.toca(0.42, 0.12)); if (s > 6) una('v2', () => S.toca(-0.02, 0.0)); if (s > 10) una('v3', () => S.toca(0.45, 0.25)); if (texto().startsWith('Arrancó')) una('v4', () => S.toca(-0.5, 0.12)); if (texto().startsWith('Redondo')) una('v5', () => S.toca(-0.42, 0.3)); }
      if (f.n === 1 && texto() === 'Mira debajo.') una('bajo', () => S.toca(0.72, -0.38)); if (g.hecho.bajo && g.golpes) una('sube', () => S.toca(0.35, 0.5));
      if (f.n === 2) { if (texto().startsWith('Su patrón')) una('p', () => S.toca(0.95, 0.35)); if (texto().startsWith('Y en la Hormiga')) una('q', () => S.toca(-0.55, 0.42)); if (texto() === 'Mira debajo de los que nadan.') una('nadan', () => S.toca(0.12, -0.5)); }
      if (f.n === 3) { if (texto().startsWith('Se quedó')) una('w', () => S.toca(0.55, 0.15)); if (texto().startsWith('Imagina')) una('w2', () => S.toca(-0.6, 0.18)); if (texto() === 'Busca en la niebla.') { una('b', () => S.toca(0.95, 0.12)); if (T - g.hecho.b > 2.2) una('b2', () => S.toca(0.02, 0.05)); } }
    },
  planos: {
      debajo() { S.monta(1); S.avanza(19); return [[0.12, () => S.toca(0.72, -0.38)]]; },
      cruza() { S.monta(1); S.avanza(9.5); S.toca(-0.35, 0.62); S.avanza(1); return []; },
      choca() { S.monta(1); S.avanza(18); S.toca(0.72, -0.38); g.golpes = 0; hasta(() => g.golpes); return [[0, () => { window.anota('casco', [1]); window.anota('cruje', [4, 1]); }]]; },
      roca() { S.monta(2); S.avanza(11.5); return []; },
      viejo() { S.monta(0); hasta(() => h.ver && h.y > -1.5); return []; },
      ruina() { S.monta(0); hasta(() => texto().startsWith('Arrancó')); S.avanza(1.6); S.toca(-0.45, 0.12); return []; },
      noche(p) {
        S.monta(3); S.avanza(3.5); taller.dirige(nadie()); S.toca(0.2, 0.12); S.avanza(1.5); const k = p.golpes;
        const L = [[k[0] - 1.9, () => { e.fuente = 'toca'; e.blanda = 0.045; Object.assign(h, { x: 0.13, y: -1.15, lado: 0.64, cuadro: 27, ver: 1 }); taller.va(h, 'y', -0.5, 1.4); S.toca(0.06, 0.02); f.mira = 0.25; }]];
        k.forEach((g, i) => L.push([g - 0.2, () => taller.va(h, 'cuadro', 34, 0.2, (z) => z * z)], [g, () => { window.anota('casco', [0.75 + i * 0.09]); e.temblor = 1; }], [g + 0.14, () => taller.va(h, 'cuadro', 28, 0.34)])); return L;
      },
      mano(p) {
        S.monta(3); S.avanza(3.5); taller.dirige(nadie()); Object.assign(h, { cuadro: 100, ver: 0 }); f.alza = 0; f.mueve = taller.manoViva; taller.va(f, 'alza', 1, 1.6); S.toca(-0.55, 0.2); S.avanza(2);
        return [[0.1, () => S.toca(0.02, 0.05)], [p.crece, () => { taller.va(f, 'enorme', 1, 6); taller.va(e, 'niebla', 0.5, 4); window.anota('crece', [6]); }]];
      } },
  mini() { S.monta(0); hasta(() => h.ver && h.y > -0.7); S.avanza(0.35); const D = 0.74; for (const p of e.piezas) p.x += D; e.pose[0] += D; e.luz[0] += D; e.brillo *= 1.4; e.foco = [e.foco[0] + D, e.foco[1]]; },
}; };
