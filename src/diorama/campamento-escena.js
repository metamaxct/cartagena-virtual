// Quién está en el campamento y qué hace: ceremonia, formaciones, desfiles, casetas, público y castillo de fuegos.
import * as T from '../../vendor/three.module.js';
import { vuelta, Fuego, parpadeo, bombillas, lamparas, afueras, uno, suave } from './foto-maqueta.js';
import { Fuegos, programa, haz } from './fuegos.js';
import { tubo } from './puerto-barcos.js';
import { plantas } from './encuentro-obra.js';
import { CICLO, APAGA, FUEGOS, parcelas, escenario as ES, pebetero, mesas, barra, enMundo, desfile, ruta, formados, publico, contorno } from './campamento-datos.js';
import { LUCES } from './campamento-obra.js';
const { sin, cos, abs, max, min, PI, floor, round, hypot, atan2 } = Math, osc = (t, w, f = 0) => sin(t * w + f);
const CART = [[0x2b1040, 0x4a1a78, 0xe0b050], [0x142c66, 0x2a5ab8, 0xe8d8a0], [0x17161b, 0x2a2730, 0xd8a840], [0x4a1230, 0x7a1f52, 0xe0b050], [0x113a3e, 0x1f6a6e, 0xe8d8a0]], ROMA = [[0x7c1a20, 0xa01c24, 0xe0ac48], [0x8a2a1a, 0xe9e4d6, 0xe0ac48], [0x5a1016, 0x7c1a20, 0xe0ac48], [0xe6dfcc, 0x8e1a1c, 0xe0ac48]];
const VERANO = [0xe9e6de, 0x2a3a5a, 0xc8574a, 0x4a7a8a, 0x1f2126, 0xd9b24a, 0x6a8f5a, 0xe3b9a8, 0x7a4a7a, 0xb8c8d8, 0x9a2f3a, 0x3f6fae, 0xf1efe8, 0x57595e, 0xd98a4a], BAJOS = [0x2a3550, 0x8a7a5e, 0x3a3c40, 0xd8d0c0, 0x55606e], ella = /vestido|blusa|marinera|ella|abuela|nina|guia|sentada|romana|patricia|guerrera|sacerdotisa/;
const PAISANOS = ['w_camiseta', 'w_vestido', 'w_camisa', 'w_blusa', 'w_movil', 'w_vestido2', 'w_vaso', 'w_marinera', 'w_brazos', 'w_ella_movil', 'w_polo', 'w_vestido', 'w_mochila', 'w_abuela', 'w_camiseta', 'w_blusa', 'w_nino', 'w_nina', 'w_camisa', 'w_vestido2'];
const CART_M = ['f_punico', 'f_guerrera', 'f_punico2', 'f_celta', 'f_guerrera2', 'f_ibero', 'f_brinda'], ROMA_M = ['f_legionario', 'f_romana', 'f_centurion', 'f_patricia', 'f_senador', 'f_brinda', 'f_legionario'];

export async function construir(X) {
  const { A, E, juego, tallas, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, focos, ligera, det, dato } = X, medio = { alta: 1, media: 0.68, ligera: 0.36 }[nivel];
  const viste = (bando, i) => { const [tela, manto, orla] = (bando === 'c' ? CART : ROMA)[i % (bando === 'c' ? 5 : 4)]; return { tela, manto, orla }; }, s = (k) => rnd(0.94, 1.05) * (ella.test(k) ? 0.94 : 1);
  avisar('Se forman las tropas y legiones…'); await respiro();
  // ---------- ceremonia ----------
  const y = ES.y, act = (n, c, x, z, g, gesto, e = 1) => E.entra(n, { piel: [0xd9a27a, 0xc68a60, 0xe2b18c][abs(round(x * 3)) % 3], pelo: 0x2a1c14, mujer: ella.test(n), ...c }, gesto, [x, y, z, g], e);
  const alma = (a, t, f, k = 1) => { a.anda(0, 0); a.gira('torso', 0.012 * osc(t, 1.4, f), 0.05 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.03 * osc(t, 0.5, f), 0.26 * k * osc(t, 0.41, f * 2), 0); };
  const hora = (t) => ((t % CICLO) + CICLO) % CICLO, ofrenda = (t) => { const u = hora(t); return suave(APAGA - 7, APAGA - 3.5, u) * (1 - suave(APAGA + 1.5, APAGA + 4, u)); };
  const saca = act('f_sacerdotisa', { tela: 0xe8e2d2, manto: 0x2a5ab8, orla: 0xe0b050 }, -1.15, 30.2, PI / 2 - 0.5, (a, t) => { alma(a, t, 1, 0.5); const k = ofrenda(t); a.gira('brazoI', -0.7 * k, 0, 0.1 * k); a.gira('torso', 0.1 * k, 0.1 * k, 0); a.gira('cabeza', 0.1 * k, 0.05 * osc(t, 0.5), 0); });
  act('f_romana', { tela: 0x6a1420, manto: 0xeee8da, orla: 0xe0ac48 }, 1.2, 30.2, -PI / 2 + 0.5, (a, t) => { alma(a, t, 2, 0.5); const k = ofrenda(t); a.gira('brazoD', -0.8 * k, 0, 0); a.gira('antebrazoD', -0.5 * k, 0, 0); });
  act('f_general', { tela: 0x2b1040, manto: 0x4a1a78, orla: 0xe0b050 }, -2.7, 29.6, 0.35, (a, t) => { alma(a, t, 3); const k = 0.5 + 0.5 * osc(t, 0.8); a.gira('antebrazoD', -0.12 * k, 0, 0.12 * osc(t, 2.4) * k); });
  act('f_centurion', { tela: 0x7c1a20, manto: 0xa01c24, orla: 0xe0ac48 }, 2.8, 29.6, -0.35, (a, t) => alma(a, t, 4));
  act('f_tanit', viste('c', 2), -4.3, 28.6, 0.2, (a, t) => alma(a, t, 5, 0.3)); act('f_aguilifer', viste('r', 0), 4.3, 28.6, -0.2, (a, t) => alma(a, t, 6, 0.3)); act('f_patricia', { tela: 0xe8dcc4, manto: 0x7c1a20 }, 3.6, 30.4, -0.5, (a, t) => alma(a, t, 7)); act('f_guerrera', viste('c', 0), -3.7, 30.5, 0.5, (a, t) => alma(a, t, 8)); act('f_senador', { tela: 0xe8e2d2, manto: 0xe8e2d2, orla: 0x5a1640 }, 5.4, 30, -0.4, (a, t) => alma(a, t, 9));
  for (const x of [-6.6, -5.4, -6]) act('f_tambor', viste('c', 1), x, x === -6 ? 28.3 : 29.8, 0.25, (a, t) => { a.anda(0, 0); golpe(a, t, x); a.gira('cabeza', 0.1, 0.1 * osc(t, 0.4, x), 0); }); for (const x of [6.8, 7.4]) act('f_tambor', viste('r', 0), x, 28.6 + (x - 6.8) * 2, -0.3, (a, t) => { a.anda(0, 0); golpe(a, t, x); a.gira('cabeza', 0.1, 0.1 * osc(t, 0.4, x), 0); });
  // ---------- formaciones ----------
  const firme = { value: new T.Vector4(0, 0, 0, 0.16) }, F = juego(escena, firme);
  for (const [x, z, g, bando, f, i] of formados()) { const k = bando === 'c' ? (f === 0 && i % 4 === 2 ? 'f_tanit' : ['f_punico', 'f_punico2', 'f_guerrera', 'f_ibero'][f]) : f === 0 && i % 4 === 2 ? (i % 8 === 2 ? 'f_aguilifer' : 'f_vexilario') : ['f_legionario', 'f_legionario', 'f_romana', 'f_legionario'][f]; if (ligera && f > 1) continue; F.pon(k, x + rnd(-0.05, 0.05), 0, z + rnd(-0.06, 0.06), g + rnd(-0.05, 0.05), { escala: s(k), fijo: 0.12, c: viste(bando, f) }); }
  // ---------- desfiles ----------
  const paso = { value: new T.Vector4(0.85, 0.6, 0.8, 0.2) }, M = juego(escena, paso), rutas = {};
  for (const [nombre, lado, bando] of [['tropa', -1, 'c'], ['legion', 1, 'r']]) {
    const v = vuelta(ruta(lado), 3.1); rutas[nombre] = v; const l = lado < 0 ? desfile.lados : desfile.lados, delante = desfile.filas * desfile.fondo + 3.2, s0 = 70;
    M.anda(bando === 'c' ? 'f_tanit' : 'f_aguilifer', v.fila(0), desfile.v, s0 + delante, { c: viste(bando, 1), escala: 1 }); M.anda(bando === 'c' ? 'f_general' : 'f_centurion', v.fila(0), desfile.v, s0 + delante - 1.5, { c: viste(bando, 0), escala: 1.01 });
    for (let f = 0; f < desfile.filas; f++) for (let j = 0; j < 4; j++) { if (ligera && f % 2) continue; const k = f === 0 ? 'f_tambor' : bando === 'c' ? [['f_punico', 'f_punico2', 'f_punico2', 'f_punico'], ['f_guerrera', 'f_guerrera2', 'f_guerrera', 'f_guerrera2'], ['f_ibero', 'f_punico', 'f_ibero', 'f_punico']][f % 3][j] : [['f_legionario', 'f_legionario', 'f_legionario', 'f_legionario'], ['f_romana', 'f_patricia', 'f_romana', 'f_patricia'], ['f_vexilario', 'f_legionario', 'f_legionario', 'f_vexilario']][f % 3][j]; M.anda(k, v.fila(l[j]), desfile.v, s0 + (desfile.filas - f) * desfile.fondo, { c: viste(bando, f % 3 === 1 ? 1 : 0), escala: s(k) }); }
  }
  // ---------- casetas ----------
  avisar('Se llenan las casetas…'); await respiro();
  for (const p of parcelas) {
    const gente = p.bando === 'c' ? CART_M : ROMA_M;
    mesas(p).forEach((m, j) => { for (let i = 0; i < 4; i++) { if (rnd() > 0.72 * medio) continue; const a = m.g + (i * PI) / 2, [x, z] = enMundo(p, m.x + 0.74 * sin(a), m.z + 0.74 * cos(a)), k = rnd() < 0.42 ? 'f_sentado' : i % 2 ? 'w_sentada' : 'w_sentado'; E.pon(k, x, -0.4, z, a + PI + p.giro, { c: k === 'f_sentado' ? viste(p.bando, j) : null, fijo: 0.5, escala: 1 }); } });
    const b = barra(p); for (let i = 0; i < 3; i++) { if (rnd() > medio) continue; const [x, z] = enMundo(p, (i - 1) * 2.6 + rnd(-0.5, 0.5), b.z + 0.48); E.pon(uno(rnd, ['w_polo', 'w_blusa', 'w_camiseta', 'f_guerrera2']), x, 0.03, z, p.giro + rnd(-0.4, 0.4), { c: rnd() < 0.7 ? { tela: 0x1f2024, manto: 0x1f2024 } : viste(p.bando, 0) }); }
    for (let i = 0; i < 5; i++) { if (rnd() > medio) continue; const [x, z] = enMundo(p, -3.6 + i * 1.75 + rnd(-0.3, 0.3), b.z + 1.85 + rnd(-0.1, 0.3)), k = i % 2 ? uno(rnd, gente) : uno(rnd, ['w_vaso', 'w_vestido', 'w_camisa', 'w_blusa', 'w_camiseta']); E.pon(k, x, 0.03, z, p.giro + PI + rnd(-0.7, 0.7), { c: k[0] === 'f' ? viste(p.bando, i) : null, escala: s(k) }); }
    // Corro en la entrada
    if (rnd() < medio + 0.1) { const [cx, cz] = [rnd(-3.6, 3.6), -2.6], n = 3 + floor(rnd() * 3); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rnd(-0.2, 0.2), [x, z] = enMundo(p, cx + 0.62 * sin(a), cz + 0.62 * cos(a)), k = i % 2 ? uno(rnd, gente) : uno(rnd, PAISANOS.slice(0, 14)); E.pon(k, x, 0.03, z, p.giro + a + PI, { c: k[0] === 'f' ? viste(p.bando, i) : null, escala: s(k) }); } }
  }
  // ---------- público ----------
  avisar('Llega el público…'); await respiro();
  const gente = publico(rnd, round(1150 * medio + 60)), moviles = [], P = new T.Vector3(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  gente.forEach(([x, z, m], i) => { let k = PAISANOS[(i * 7 + floor(rnd() * 5)) % PAISANOS.length]; if (rnd() < 0.2) k = x < 0 ? uno(rnd, CART_M) : uno(rnd, ROMA_M); if (rnd() < 0.02) k = 'f_nino'; const g = atan2(m[0] - x, m[1] - z) + rnd(-0.25, 0.25), e = s(k), graba = /movil/.test(k); (graba ? F : E).pon(k, x, 0, z, g, { ...(graba ? { fijo: 0.05 } : { mira: m }), escala: e, c: k[0] === 'f' ? viste(x < 0 ? 'c' : 'r', i) : null }); if (graba) { P.set(0, 1.6 * e, 0.4 * e).applyQuaternion(Q.setFromAxisAngle(Y, g)); moviles.push([x + P.x, P.y, z + P.z, 0xa8c8ff, 0.62]); } });
  for (const e of [E, F, M]) e.reparte((k, a) => a.c || (k[0] === 'w' ? { tela: uno(rnd, VERANO), manto: /sentad/.test(k) ? uno(rnd, BAJOS) : uno(rnd, VERANO), orla: 0xe8e4da } : null));
  // ---------- luces ----------
  const L = lamparas(escena, nivel), sagrado = new Fuego([[pebetero[0], ES.y + 1.28, pebetero[1], 1.7]], { n: ligera ? 60 : 150, semilla: 3 }), teas = new Fuego(A.fuegos, { n: ligera ? 8 : 18, semilla: 7 }), tea = new Fuego([[0, 0, 0, 0.3]], { n: 24, semilla: 11 }); escena.add(sagrado.m, teas.m, tea.m); soltar.push(sagrado, teas, tea);
  A.puntos.push(...moviles); const guir = bombillas(A.puntos, { radio: 0.042, k: 6.5 }); escena.add(guir); soltar.push(guir.material);
  const fSac = focos.pon(0xff8a36, 130, pebetero[0], ES.y + 2.3, pebetero[1], 26), fA = focos.pon(0xffffff, 1, 0, 60, -60, 260), fB = focos.pon(0xffffff, 1, 0, 60, -60, 260); focos.pon(0xa060ff, 60, -6, 6.6, 31, 17); focos.pon(0xff5040, 60, 6, 6.6, 31, 17);
  for (const p of ligera ? [] : [[-25.5, 4.8, 8], [25.5, 4.8, 8], [-25.5, 4.8, -20], [25.5, 4.8, -20], [0, 5, 44]]) focos.pon(0xffc48a, 46, ...p, 18);
  if (!ligera) { L.pon(0xffd9b0, 520, 0, 13, 48, { hacia: [0, 0, 32], cono: 0.86, lejos: 50, borde: 0.7 }); L.pon(0xffc894, 260, -25.5, 8.4, 2, { lejos: 40 }); L.pon(0xffc894, 260, 25.5, 8.4, 2, { lejos: 40 }); } else { const p = new T.PointLight(0xffd0a0, 420, 70, 2); p.position.set(0, 12, 26); escena.add(p); }
  const haces = A.haces.map(([x, y2, z, c], i) => { const m = haz(c, 24, 1.7); m.position.set(x, y2, z); m.userData.i = i; escena.add(m); soltar.push(m.material); return m; });
  // ---------- castillo ----------
  const castillo = new Fuegos(programa(FUEGOS), { chispas: { alta: 170, media: 110, ligera: 60 }[nivel], cola: ligera ? 3 : 6, ciclo: CICLO }); escena.add(castillo.m); soltar.push(castillo);
  const lejos = afueras(escena, (O, _, F2) => alrededor({ O, rnd, det, fino: !ligera }), { ...mats, umbralLuz: 0.8, fuerzaLuz: 0.45 }, { borde: [-49, 49, -46, 50], alto: 26, dentro: [14, 26] }); soltar.push(lejos);
  const luzCielo = escena.children.length, v = new T.Vector3(), mano = tallas.get('f_sacerdotisa')[0].userData.joints; void luzCielo; void tubo;
  return {
    rutas, lejos, castillo, gente: gente.length, antesDeReflejar(v2) { castillo.m.visible = !v2; for (const h of haces) h.visible = !v2; },
    actualiza(t, c) {
      const u = castillo.actualiza(t), arde = (1 - suave(APAGA, APAGA + 3, u)) + suave(CICLO - 4, CICLO - 1, u); sagrado.actualiza(t, arde); teas.actualiza(t); focos.brilla(fSac, max(0.02, arde) * parpadeo(t));
      const [a, b] = castillo.luces(u); for (const [i, l] of [[fA, a], [fB, b]]) { if (i < 0) continue; if (l) { const o = focos.lista[i]; o.c.set(l.c); o.c.r = o.c.r * 0.7 + 0.3; o.c.g = o.c.g * 0.7 + 0.3; o.c.b = o.c.b * 0.7 + 0.3; focos.uFocoP.value[i].set(l.x, l.y, l.z, 175); focos.brilla(i, l.k * 21000); } else focos.brilla(i, 0); }
      const baila = suave(APAGA + 3, APAGA + 6, u) * (1 - suave(CICLO - 6, CICLO - 3, u)); for (const h of haces) { const i = h.userData.i; h.rotation.set(-2.5 + 0.35 * osc(t, 0.45, i * 0.9) + 1.7 * (1 - baila), 0, (i - 3.5) * 0.13 + 0.34 * osc(t, 0.6, i)); h.userData.u.uK.value = 0.45 + 0.9 * baila; }
      // La tea va con la mano de la sacerdotisa
      saca.g.updateMatrixWorld(true); v.set(mano.manoD[0], mano.manoD[1], mano.manoD[2]); saca.h.antebrazoD.updateWorldMatrix(true, false); v.sub(P.fromArray(mano.antebrazoD)); v.y += 0.36; v.z += 0.1; v.applyMatrix4(saca.h.antebrazoD.matrixWorld); tea.m.position.copy(v); tea.actualiza(t);
      for (const [n, r] of Object.entries(rutas)) { dato[n + 'Giro'] = r.en(70 + 5.5 + t * desfile.v, P); dato[n][0] = P.x; dato[n][2] = P.z; }
      lejos.ve(c.position); L.actualiza(); void uT;
    },
  };
}
function golpe(a, t, f) { const u = (t * 2.2) % 1, w = (t * 2.2 + 0.5) % 1, k = (q) => max(0, sin(PI * min(1, q * 1.15))) ** 1.5; a.gira('antebrazoI', -0.42 * k(u), 0, 0); a.gira('antebrazoD', -0.42 * k(w), 0, 0); a.gira('torso', 0.03 * osc(t, 13.8), 0.03 * osc(t, 6.9, f), 0); }
// El estadio, el resto del campamento, el parque y los bloques vecinos: volúmenes genéricos en su sitio aproximado
function alrededor({ O, rnd, fino, det }) {
  const S = (x0, x1, z0, z1, c = 1) => O.quad('fondoS', [x0, -0.02, z1], [x1, -0.02, z1], [x1, -0.02, z0], [x0, -0.02, z0], c); S(-240, 240, 50, 220); S(-240, 240, -260, -46); S(-240, -49, -46, 50); S(49, 240, -46, 50);
  const hex = (h) => new T.Color(h).convertLinearToSRGB(), caja = (x, z, w, h, d, c, g = 0) => { O.at(x, 0, z, g, () => { const X = w / 2, Z = d / 2, q = (a, b, L) => O.quad('fondoC', [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], hex(c), 1, [[0, 0], [L, 0], [L, h], [0, h]]); q([-X, Z], [X, Z], w); q([X, Z], [X, -Z], d); q([X, -Z], [-X, -Z], w); q([-X, -Z], [-X, Z], d); O.quad('fondoL', [-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z], hex(c).multiplyScalar(0.7)); }); };
  for (let i = 0; i < 26; i++) { const a = -0.9 + (i / 25) * 1.8, r = 178; caja(sin(a) * r, cos(a) * r, 26, 9 + 4 * ((i * 7) % 4), 12, [0xc9a584, 0xb8b2a6, 0xd8cbb0][i % 3], a); }
  const tonos = [0xc9a584, 0xb8b2a6, 0xa9684c, 0xd8cbb0, 0x9a8f80]; for (let i = 0; i < 17; i++) { const a = 1.75 + (i / 17) * 2.5, r = 150 + 16 * ((i * 5) % 4); caja(sin(a + PI / 2) * r - 6, cos(a + PI / 2) * r * 0.9, 24 + 8 * (i % 3), 14 + 5 * (i % 4), 14, tonos[i % 5], a + 0.12 * (i % 3)); } for (let i = 0; i < 9; i++) caja(-150 + i * 38, -185 - 12 * (i % 3), 26, 18 + 5 * ((i * 3) % 5), 15, tonos[(i * 2) % 5], 0.1 * (i % 3));
  // Estadio Cartagonova: anillo de grada con fachada clara, al sureste
  O.at(112, 0, 92, 0.52, () => { const n = 40, P = (a, r, y) => [r * 1.0 * cos(a), y, r * 0.78 * sin(a)]; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832; O.quad('fondoL', P(b, 62, 0), P(a, 62, 0), P(a, 62, 15), P(b, 62, 15), hex(0xb8bcc2)); O.quad('fondoL', P(b, 62.2, 8), P(a, 62.2, 8), P(a, 62.2, 10), P(b, 62.2, 10), hex(0x2a3c66)); } for (const [x, z] of [[-60, -44], [60, -44], [-60, 44], [60, 44]]) { tubo(O, 'hierro', [[x, 0, z], [x, 34, z]], 0.6, 8); O.box('fondoL', x, 33, z, 7, 4, 0.6, { color: hex(0xd8dce0) }); } });
  // Más carpas hacia el norte
  for (const s of [-1, 1]) for (const x of [19, 32]) for (let i = 0; i < 6; i++) { const cx = s * (x + (x > 25 ? 7 : -7)), cz = -58 - i * 12, c = [0xd8c8a8, 0x9a4a34, 0xa8a49c, 0x7a5a40][(i + x) % 4]; O.box('fondoL', s * x, 0, cz, 0.6, 4.4, 11, { color: hex(c) }); for (const d of [-3, 3]) { const b = [[cx - 5, 2.6, cz + d + 2.8], [cx + 5, 2.6, cz + d + 2.8], [cx + 5, 2.6, cz + d - 2.8], [cx - 5, 2.6, cz + d - 2.8]]; b.forEach((p, j) => O.quad('lona', p, b[(j + 1) % 4], [cx, 4.7, cz + d], [cx, 4.7, cz + d], 1)); } }
  const l = []; for (let i = 0; i < (fino ? 26 : 9); i++) l.push([i % 3 ? 'laurel' : 'naranjo', 58 + rnd(0, 42), rnd(-70, 34), rnd(7, 10)]); for (let i = 0; i < (fino ? 12 : 5); i++) l.push(['laurel', -56 - rnd(0, 24), rnd(-60, 46), rnd(6, 9)]); plantas({ O, rnd, lejos: true, fino: false, det: fino ? 0.32 : 0.14 }, l); void det; void hypot;
}
export { LUCES, contorno };
