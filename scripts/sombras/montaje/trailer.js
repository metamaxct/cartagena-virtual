// Planos del tráiler, añadidos al montaje de cada historia. Solo arranques: nada de octavas sombras, cuartas luces, cajas abiertas ni finales.
(() => { const antes = window.MONTAJE; window.MONTAJE = (g) => { const M = antes(g), { S, e, f, h, taller, texto, nadie, hasta } = g, quieta = (x, y, mira) => { taller.dirige(nadie()); S.toca(x, y); f.mira = mira; S.avanza(2.2); };
Object.assign(M.planos, {
  // Ánimas: la verja del cementerio
  verja(p) { S.monta(0); S.avanza(2.6); quieta(0.02, 0.22, 0); f.brillo = 0; S.avanza(3); e.telon = 0; return [[0, () => { e.telon = 0; }], [p.luz, () => { window.anota('fosforo', []); f.brillo = 1; taller.va(e, 'telon', 1, 1.2); }], [p.luz + 1.4, () => window.anota('campana', [0.7])]]; },
  manoreja() { S.monta(0); hasta(() => h.ver > 0.95); S.avanza(2.4); return []; },
  tarjeta(p) { S.monta(0); S.avanza(2.6); quieta(-0.6, 0.1, 0); return [[p.mueve, () => S.toca(0.55, 0.16)], [p.apaga, () => { window.anota('sopla', []); f.brillo = 0; taller.va(e, 'telon', 0, 0.7); }]]; },
  mini() { S.monta(0); hasta(() => h.ver > 0.95); f.brillo = 1.7; quieta(0.72, 0.4, 0); S.avanza(4); for (const p of e.piezas) p.x += 0.72; Object.assign(h, { x: 0.74, y: -0.86, lado: 1.6, cuadro: 74, ver: 1 }); e.blanda = 0.06; S.avanza(0.05); },
  // el Sirio: el faro, y lo que sube a por él
  faro() { S.monta(0); S.avanza(3); return [[0.3, () => S.toca(0.35, 0.3)]]; },
  // la última piedra: el hueco, antes de que asome nadie
  valsisla() { M.planos.isla(); return [[0.2, () => window.anota('vals', [2.6, 1])]]; },
  falta() { S.monta(3); hasta(() => texto().startsWith('Queda')); quieta(0.35, 0.2, 0); return [[0.4, () => S.toca(-0.1, 0.24)]]; },
  // la mina
  papel(p) { S.monta(0); S.avanza(9); return [[p.baja, () => { f.brillo = 0.14; }]]; },
  pozo() { S.monta(1); S.avanza(3.4); return []; },
  manopozo() { S.monta(1); hasta(() => f.brazo); S.avanza(2.5); return []; },
  // el Teatro Romano: el patio, y unas palmas que no se ve quién da
  palmoteo() { S.monta(2); hasta(() => texto().startsWith('Es de noche')); S.avanza(1.2); quieta(-0.2, 0.2, 0); return [[0.45, () => window.anota('palma', [0.8])], [1.05, () => window.anota('palma', [0.7])], [1.65, () => window.anota('palma', [0.8])]]; },
  manosalto() { S.monta(3); hasta(() => texto().startsWith('Te han')); S.avanza(0.4); return []; },
  // el Arsenal
  diquenoche() { S.monta(2); S.avanza(3.4); quieta(0.45, 0.2, 0.6); return [[0.3, () => S.toca(0.72, 0.0)]]; },
  manodique() { S.monta(3); hasta(() => texto().startsWith('Cuando paras')); S.avanza(2.6); return []; },
  // el Hospital
  noche() { S.monta(0); hasta(() => e.piezas[0].tex === 'fachada'); S.avanza(3.2); return []; },
  manoruina() { S.monta(0); hasta(() => h.ver); S.avanza(3.2); return []; },
  mira(p) { S.monta(1); hasta(() => texto().startsWith('Dentro')); quieta(-0.6, 0.1, -0.2); S.avanza(6); return [[0.2, () => { S.toca(0.15, 0.0); taller.va(f, 'mira', 0.1, 3); }], [p.mirar, () => S.toca(0.75, 0.12)], [p.no, () => { f.brillo = 0.1; }]]; },
}); return M; }; })();
