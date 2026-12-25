// Quién está en la calle y qué hace: los dos tronos, sus portapasos, los tercios, los soldados romanos, la banda y el público.
// Nadie es un retrato: cofrades, músicos y vecinos son figuras inventadas.
import * as T from '../../vendor/three.module.js';
import { Obra } from './obra.js';
import { PELO } from './reparto.js';
import { lamparas } from './foto-maqueta.js';
import { materialImagen } from './imagen-material.js';
import { materialTalla, mapaDe } from './talla-textura.js';
import { COLOR_RESUCITADO, OJOS_RESUCITADO, OJOS_AMOR, PUESTO } from './resucitado-imagen-datos.js';
import { construye, APOYO } from './resucitado-tronos.js';
import { lejania } from './resucitado-obra.js';
import { PASO_T, COMPAS_T, EJE, NAVE, iglesia, casas, tronos, trono, AVANCE, falta, andando, saludo, portan, formacion as F, gentio } from './resucitado-datos.js';
const { sin, cos, PI, max, min, atan2, abs, floor } = Math, TAU = 2 * PI, H = PI / 2, osc = (t, w, f = 0) => sin(t * w + f);
export const COMPAS = TAU / PASO_T, PASO = COMPAS / 4.4;
const COBALTO = 0x1b3f9c, PORTA = { tela: 0xe9e4d8, manto: COBALTO, orla: COBALTO }, BLANCO = { tela: 0xece7db, manto: 0xefeae0, orla: 0x18398e }, AZUL = { tela: 0xece7db, manto: 0x1c3f94, orla: 0xece7db }, ROMA = { tela: 0xf0ece2, manto: 0x8e1219, orla: 0xe0ac48 }, CAPIROTES = ['r_capirote', 'r_capirote2', 'r_capirote3'];
// Domingo de primavera: ropa clara y de color, con alguna chaqueta
const ABRIGOS = [0xc9bda2, 0x7d93ad, 0xe3ddcf, 0x36486a, 0xa9b7a0, 0xd6a9a0, 0x5c6f86, 0xf0ebe0, 0x8a6f58, 0xb9c6d2, 0xc7785e, 0x2b3346, 0xe8cf9a, 0x6f8a74, 0xb0a596, 0xd9c3c9, 0x495a4c, 0x9c3f3a], TELAS = [0x3a4a66, 0xcfc6b2, 0x2a2f3a, 0x8a94a2, 0xe6e0d2, 0x5a4a3c, 0xb59f7c, 0x6a7f99], VIVOS = [0xd0553f, 0x3f7fc0, 0xe6b63c, 0x4fa071, 0xd9799c, 0xf0e9dc];
const MEZCLA = ['s_hombre', 'w_vestido', 's_senoraB', 'w_camisa', 's_senora', 's_movil', 'w_blusa', 's_brazos', 'w_ella_movil', 's_viejo', 'w_vestido2', 's_bolsillos', 'w_polo', 's_senora_brazos', 'w_abuela', 's_joven', 'w_movil', 's_senora', 'w_camisa', 's_abuela', 'w_brazos', 's_senora_movil', 'w_marinera', 's_mochila', 'w_nina', 's_hombre', 'w_camiseta', 'w_nino', 's_abraza'];
const ella = /senora|abuela|ella|vestido|blusa|marinera|nina/, PANTALLA = { s_: [0, 1.6, 0.3945], w_: [0, 1.6, 0.3945] }, PIEL = [0xd9a27a, 0xc68a60, 0xcf946a, 0xb87a52];

export async function construir(X) {
  const { A, tallas, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, focos, ligera, dato, juego } = X, fino = !ligera, uno = (l) => l[floor(rnd() * l.length * 0.9999)];
  const obra = (fn, donde) => { const O = new Obra(), g = new T.Group(); Obra.sencilla = ligera; try { fn(O); O.meshes(mats, g); } finally { Obra.sencilla = false; } donde?.add(g); return g; }, M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0), giro = new T.Quaternion(), eje = new T.Vector3();
  const uQuieto = { value: new T.Vector4(0.05, 0, 0.36, 0.12) }, uFirme = { value: new T.Vector4(0, 0, 0, 0.12) }, uVivo = { value: new T.Vector4(0, 0, 0, 0.55) };
  const E = juego(escena), Eq = juego(escena, uQuieto), Ef = juego(escena, uFirme), Ev = juego(escena, uVivo, { vivo: true }), marca = (k = 0.05) => ({ paso: PASO, fase: rnd(-0.14, 0.14), fijo: k, escala: rnd(0.985, 1.015) }), firme = () => ({ fijo: 0.02, escala: rnd(0.985, 1.02) });
  const alma = (a, t, f = 0, k = 1) => { a.anda(0, 0); a.gira('torso', 0.012 * osc(t, 1.4, f), 0.05 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.03 + 0.03 * osc(t, 0.5, f), 0.2 * k * osc(t, 0.37, f * 2), 0); }, cara = (i, tela = 0x1a1d28) => ({ piel: PIEL[i % 4], pelo: PELO[i % 4], tela, manto: tela });
  // ---------- tronos ----------
  avisar('Suben los tronos a hombros…'); await respiro();
  const monta = async (n, k0) => {
    const g = new T.Group(), alza = new T.Group(), uAnda = { value: new T.Vector4(0.05, 0, 0.36, 0.5) }, uCarga = { value: new T.Vector4() }; escena.add(g); g.add(alza); const e = juego(g, uAnda, { uCarga }), ea = juego(alza, uAnda), flores = {}, metal = {};
    const B = { fino, ligera, rnd, s: 1, flor: (k, p, d, e2 = 1) => { const m = ligera ? 1.35 : 1.04; Q.setFromUnitVectors(Y, eje.set(...d).normalize()).multiply(giro.setFromAxisAngle(Y, rnd(0, TAU))); (flores[k] ||= []).push(new T.Matrix4().compose(P.set(...p), Q, S.setScalar(e2 * m * rnd(0.88, 1.12)))); }, pon2: (m, k, x, y, z, yaw, w, h = w) => ((metal[m] ||= {})[k] ||= []).push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, yaw), S.set(w, h, w))) };
    obra((O) => { B.O = O; construye[n](B); }, alza);
    for (const [k, l] of Object.entries(flores)) ea.repetir('flor_' + k, l, mats.petalo, { alta: [4.2, 10], media: [2.6, 7], ligera: [0.8, 4] }[nivel], { radio: 0.12, sombra: false }); for (const [m, o] of Object.entries(metal)) for (const [k, l] of Object.entries(o)) ea.repetir(k, l, mats[m], ligera ? [3.6, 10] : [6, 17], { radio: 0.6 });
    const im = new T.Group(), figura = (niveles, mat) => { const lo = new T.LOD(); soltar.push(mat); niveles.forEach((q, i) => { const m = new T.Mesh(q, mat); m.castShadow = m.receiveShadow = true; lo.addLevel(m, [0, ...(ligera ? [9, 30] : nivel === 'alta' ? [6, 15, 40] : [4, 12, 34])][i] ?? 60, 0.06); }); im.add(lo); return lo; }; im.position.set(...APOYO[n]); im.scale.setScalar(k0); alza.add(im);
    // Las tallas llevan el color en láminas; potencias, corona y ráfaga son piezas aparte
    const [ropa, cara] = await Promise.all(['', '-cara'].map((k) => mapaDe(`./assets/dioramas/tripo-${n}${k}${ligera ? '-ligera' : ''}.webp`))); soltar.push(ropa, cara); const piel = n === 'amor' ? [0.8, 0.64, 0.51] : [0.66, 0.5, 0.39];
    figura(tallas.get('i_' + n), materialTalla(ropa, { cuello: 9, deFrente: true, piel, key: 'talla_' + n })); figura(tallas.get(`i_${n}cara`), materialTalla(cara, { cuello: n === 'amor' ? 1.36 : 0, ojos: n === 'amor' ? OJOS_AMOR : OJOS_RESUCITADO, env: 0.5, cristal: 0.4, deFrente: true, piel, key: 'cara_' + n }));
    const joya = n === 'amor' ? 'corona' : 'potencias', oro = materialImagen(n, COLOR_RESUCITADO[n]); for (const [p, k, [rx, ry, rz], q = joya] of PUESTO[joya]) { const a = figura(tallas.get('a_' + q), oro); a.position.set(...p); a.scale.setScalar(k); a.rotation.set(rx, ry, rz, 'YXZ'); }
    portan(tronos[n]).forEach(([x, z], i) => e.pon((x > 0 ? ['r_portaD', 'r_portaD3', 'r_portaD2'] : ['r_portaI', 'r_portaI3', 'r_portaI2'])[(i * 2 + (z > 0)) % 3], x, 0, z, rnd(-0.02, 0.02), { ...marca(0.16), escala: 1, c: PORTA })); g.rotation.y = tronos[n].giro;
    const T0 = { n, g, alza, e, ea, uAnda, uCarga };
    e.entra('y_cabo', { ...PORTA, piel: PIEL[n === 'amor' ? 1 : 2], pelo: PELO[n === 'amor' ? 2 : 1] }, (a, t) => { const k = n === 'amor' ? andando(t) : 0.25 * andando(t); a.anda(t * COMPAS, 0.05 + 0.24 * k, 0.4); a.gira('antebrazoD', -0.12 * (0.5 + 0.5 * osc(t, COMPAS)) - 0.25 * saludo(t), 0, 0); a.gira('cabeza', -0.08, 0.1 * osc(t, 0.5), 0); }, [F.cabo[0], 0, F.cabo[1], PI - 0.35]);
    return T0;
  };
  const naves = [await monta('resucitado', 1.02)]; await respiro(); naves.push(await monta('amor', 1));
  // La Virgen de piedra que preside el ático, sin hornacina: la misma talla propia, en piedra
  { const g = tallas.get('s_amor'), v = new T.LOD(); g.slice(0, 3).forEach((q, i) => { const m = new T.Mesh(q, mats.santoR); m.castShadow = m.receiveShadow = true; v.addLevel(m, [0, 14, 40][i], 0.06); }); v.position.set(0, iglesia.alero + 0.88, 0.56); v.scale.setScalar(1.02); escena.add(v); }
  // ---------- tercios ----------
  avisar('Forman los tercios…'); await respiro();
  for (const [l, c] of [[F.azules, AZUL], [F.blancos, BLANCO]]) l.forEach(([x, z, g2], i) => Ev.pon(CAPIROTES[(i * 5 + (z > EJE ? 1 : 0)) % 3], x, 0, z, g2, { fijo: 0.3, escala: 1, c })); // parados, en formación: respiran, miran y la brisa les mueve la capa
  F.romanos.forEach(([x, z, g2], i) => Ev.pon(['r_romano', 'r_romana', 'r_romano2'][i % 3], x, 0, z, g2, { fijo: 0.12, escala: 1 - 0.035 * (i % 3 === 1), c: ROMA })); { const [x, z, g2] = F.oficial; Ev.pon('r_oficial', x, 0, z, g2, { fijo: 0.1, escala: 1.01, c: { ...ROMA, tela: ROMA.manto, manto: ROMA.tela } }); }
  F.mayordomos.forEach(([x, z, g2], i) => E.entra('y_mayordomo', { ...BLANCO, piel: PIEL[i], pelo: PELO[(i + 2) % 4] }, (a, t) => { alma(a, t, i * 1.7, 0.6); a.gira('cabeza', -0.16, (i % 2 ? 1 : -1) * 0.2 * osc(t, 0.3, i), 0); }, [x, 0, z, g2], 0.98 + 0.01 * i));
  { const l = [...F.azules, ...F.blancos].map(([x, z, g2]) => new T.Matrix4().compose(P.set(x, 0, z), Q.setFromAxisAngle(Y, g2), S.setScalar(1)).multiply(M.makeTranslation(-0.235, 2.02, 0.27))); const m = new T.InstancedMesh(obra((O) => O.lathe('ceraR', 0, -0.02, 0, [[0.03, 0], [0.052, 0.05], [0.058, 0.14], [0.05, 0.23], [0.036, 0.29], [0.05, 0.335]], fino ? 12 : 7)).children[0].geometry, mats.vidrioV, l.length); l.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; m.castShadow = false; escena.add(m); }
  // Fajín ancho de terciopelo azul de noche bordado en oro, ceñido sobre la túnica: bordado propio
  { const n = fino ? 36 : 16, F2 = [[-0.085, 0.99, 0.13], [-0.05, 1.02, 0.2], [0, 1.03, 0.303], [0.05, 1.02, 0.41], [0.085, 0.99, 0.476]], P3 = (a, [y, r]) => [0.186 * r * sin(a), 1.035 + y, 0.15 * r * cos(a) - 0.004], g = obra((O) => { for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, u = (t) => (t / TAU) * 3, p = F2[j], q = F2[j + 1]; O.quad('bambalina', P3(a, p), P3(b, p), P3(b, q), P3(a, q), 1, 1, [[u(a), p[2]], [u(b), p[2]], [u(b), q[2]], [u(a), q[2]]]); } }).children[0].geometry, l = [...F.azules, ...F.blancos], m = new T.InstancedMesh(g, mats.bambalina, l.length); l.forEach(([x, z, g2], i) => m.setMatrixAt(i, new T.Matrix4().compose(P.set(x, 0, z), Q.setFromAxisAngle(Y, g2), S.setScalar(1)))); m.frustumCulled = false; m.receiveShadow = true; escena.add(m); }
  // ---------- banda ----------
  const recta = { c: { tela: 0x16203c, manto: 0x16203c, orla: 0x16203c } };
  { const [x, z, g2] = F.director, u = (t) => (t / PASO_T) * TAU; E.entra('y_director', cara(2), (a, t) => { const k = u(t); a.anda(0, 0); a.gira('torso', 0.02, 0.05 * sin(k / 4), 0); a.gira('antebrazoD', -0.3 * abs(cos(k)), 0.24 * sin(k), 0); a.gira('antebrazoI', -0.16 * abs(cos(k)), -0.14 * sin(k), 0); a.gira('cabeza', -0.05, 0.22 * sin(k / 8), 0); }, [x, 0, z, g2]); }
  const golpe = (t, cada, a0 = 0) => { const v = (((t - a0) / cada) % 1 + 1) % 1, d = min(v, 1 - v); return min(1, d * cada / 0.13); };
  F.banda.forEach(([k, x, z, g2], i) => { if (/caja|bombo|platos/.test(k)) E.entra(k, cara(i, 0x16203c), (a, t) => { alma(a, t, i, 0.25); if (k === 'y_bombo') a.gira('antebrazoD', -0.3 * golpe(t, PASO_T), 0, 0); else if (k === 'y_platos') { const v = 0.22 * golpe(t, COMPAS_T); a.gira('antebrazoD', 0, 0, -v); a.gira('antebrazoI', 0, 0, v); } else { a.gira('antebrazoI', -0.2 * golpe(t, PASO_T / 2), 0, 0); a.gira('antebrazoD', -0.2 * golpe(t, PASO_T / 2, PASO_T / 4), 0, 0); } }, [x, 0, z, g2]); else Eq.pon(k, x, 0, z, g2, { ...marca(0.02), ...recta }); });
  // ---------- público ----------
  avisar('Se llena la calle…'); await respiro();
  const gente = gentio(rnd, { alta: 520, media: 380, ligera: 210 }[nivel], { alta: 1, media: 1.12, ligera: 1.35 }[nivel]), pantallas = [], pantallasC = [], mira = (x) => [max(-3.4, min(3.4, x * 0.4)) + rnd(-1, 1), EJE + rnd(-0.6, 0.6)];
  const Ep = juego(A.capa.g), Epf = juego(A.capa.g, uFirme), espectador = (k, x, y, z, m, giro2 = atan2(m[0] - x, m[1] - z) + rnd(-0.12, 0.12), c) => { const graba = /movil/.test(k), quieto = graba || k === 's_padre', capa = z > 8.8 && y < 1, s = rnd(0.93, 1.05) * (ella.test(k) ? 0.94 : 1); (capa ? (quieto ? Epf : Ep) : quieto ? Ef : E).pon(k, x, y, z, giro2, quieto ? { fijo: 0.05, escala: s, c } : { mira: m, escala: s, c }); if (k === 's_padre') (capa ? Epf : Ef).pon('s_nino_hombros', x - sin(giro2) * 0.11 * s, y + 0.93 * s, z - cos(giro2) * 0.11 * s, giro2, { fijo: 0.12, escala: s }); if (graba) (capa ? pantallasC : pantallas).push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, giro2), S.setScalar(s)).multiply(M.makeTranslation(...PANTALLA[k.slice(0, 2)]))); };
  gente.forEach(([x, z], i) => { let k = i % 83 === 30 ? 's_padre' : i % 41 === 20 ? 's_nino' : MEZCLA[(i * 7 + floor(rnd() * 5)) % MEZCLA.length]; espectador(k, x, 0, z, mira(x)); });
  // Vecinos asomados a los balcones
  casas.forEach((C, i) => { const p = C.L / C.vanos; for (let f = 0; f < C.plantas; f++) for (let j = 0; j < C.vanos; j++) { if ((j === C.mirador && f < 2) || (i * 5 + j * 3 + f * 2) % 4 === 3) continue; const x = C.x + (j + 0.5) * p, y = 4.05 + f * 3.25 + 0.36, n = 1 + ((i + j + f) % 2); for (let q = 0; q < n; q++) E.pon(uno(['s_hombre', 's_senora', 'w_vestido', 'w_camisa', 's_abuela', 'w_blusa', 's_viejo']), x + (n > 1 ? (q - 0.5) * 0.66 : 0.1), y, 0.3, rnd(-0.1, 0.1), { mira: [x < 0 ? -2 : 3, EJE], escala: rnd(0.93, 0.99) }); } });
  const lote = (geo, mat, lista, donde = escena) => { const m = new T.InstancedMesh(geo, mat, max(1, lista.length)); lista.forEach((x, i) => m.setMatrixAt(i, x)); m.count = lista.length; m.frustumCulled = false; m.castShadow = false; donde.add(m); return m; }, molde = (fn) => obra(fn).children[0].geometry;
  for (const [l, d] of [[pantallas, escena], [pantallasC, A.capa.g]]) lote(molde((O) => O.quad('movilE', [0.071, -0.033, 0], [-0.071, -0.033, 0], [-0.071, 0.033, 0], [0.071, 0.033, 0])), mats.movilE, l, d);
  const viste = (k, a) => { if (a.c) return a.c; if (/^[sw]_/.test(k)) { const m = uno(/nin[oa]/.test(k) ? VIVOS : ABRIGOS), t = uno(TELAS); return { tela: t, manto: m, orla: rnd() < 0.4 ? uno(VIVOS) : t }; } return null; };
  for (const q of [E, Eq, Ef, Ev, Ep, Epf, ...naves.map((n) => n.e)]) q.reparte(viste);

  // ---------- luz: de día solo se encienden la iglesia por dentro y las velas ----------
  const L = lamparas(escena, nivel), CAL = 0xffcf9c, z1 = (NAVE.z0 + NAVE.z1) / 2, uP = focos.uFocoP.value, cara2 = focos.pon(0xffe6c4, 9, 0, -900, 0, 3.4); focos.pon(CAL, 60, 0, 5.4, z1 + 1.6, 12); focos.pon(CAL, 44, 0, 4.2, NAVE.z0 + 2.4, 9); focos.pon(CAL, 26, 0, 7.6, z1, 10); focos.pon(CAL, 24, -2.6, 3, -3, 7); focos.pon(CAL, 24, 2.6, 3, -3, 7);
  const lejos = lejania(A, escena, mats, uT); soltar.push(lejos);
  const camL = { position: new T.Vector3(), fov: 36 }, inv = new T.Matrix4(), mv = new T.Matrix4(), frL = new T.Frustum();
  for (const n of naves) for (const q of [n.e, n.ea]) { const real = q.actualiza.bind(q); q.actualizaReal = real; q.actualiza = () => {}; } // los lleva cada trono, con la cámara en su sistema
  const ZANCADA = (AVANCE.largo * 1.111) / AVANCE.dura / COMPAS / 0.27; // el pie no patina: la zancada sale de la velocidad del trono
  const mueve = (t) => { const s = falta(t), v2 = andando(t), r = saludo(t); for (const n of naves) { const k = n.n === 'amor' ? v2 : v2 * 0.26, [x, z] = tronos[n.n].en(s), D = trono.vara / 2; n.uAnda.value.set(0.03 + ZANCADA * k, 0, 0.3 + 0.25 * k, 0.5); n.g.position.set(x, 0, z); n.alza.position.set((0.016 + 0.014 * k) * osc(t, COMPAS), (0.01 + 0.016 * k) * abs(osc(t, COMPAS)) - 0.005 - 0.02 * r * D * 0.8, 0); n.alza.rotation.set(0.02 * r, 0, -(0.007 + 0.006 * k) * osc(t, COMPAS)); n.uCarga.value.set(n.alza.position.x, n.alza.position.y, n.alza.rotation.x, n.alza.rotation.z); (dato[n.n] ||= [0, 1, 0])[0] = x; dato[n.n][2] = z; n.g.updateMatrixWorld(true); if (n.n === 'amor' && cara2 >= 0) uP[cara2].set(x - 1.0, 5.1, z + 0.35, uP[cara2].w); } }; // luz de los candelabros en el rostro
  mueve(uT.value);
  return {
    naves, gente: gente.length, lejos,
    actualiza(t, c) { dato.t = t; mueve(t); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); camL.fov = c.fov; for (const { g, e, ea } of naves) { inv.copy(g.matrixWorld).invert(); camL.position.copy(c.position).applyMatrix4(inv); frL.setFromProjectionMatrix(M.multiplyMatrices(mv, g.matrixWorld)); e.actualizaReal(t, camL, frL); ea.actualizaReal(t, camL, frL); } L.actualiza(); lejos.ve(c.position); },
  };
}
