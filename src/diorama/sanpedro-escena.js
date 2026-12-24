// Quién está en la explanada y qué hace: el trono con sus portapasos, el Ayudante Mayor que pide permiso, el Almirante en el atril, la formación, la banda y el público.
// Nadie es un retrato: mandos, músicos, cofrades y público son figuras inventadas.
import * as T from '../../vendor/three.module.js';
import { Obra } from './obra.js';
import { PELO } from './reparto.js';
import { bombillas, lamparas, parpadeo } from './foto-maqueta.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_SANPEDRO, AUREOLA, LLAVES, OJOS } from './sanpedro-imagen-datos.js';
import { mapaDe, materialTalla } from './talla-textura.js';
import { construye, APOYO, TORRES } from './sanpedro-tronos.js';
import { lejania } from './sanpedro-obra.js';
import { PASO_T, COMPAS_T, EJE, AVANCE, casa, puerta, buque, tronos, trono, falta, andando, vaiven, portan, formacion as F, gentio, farolas, HACHOTE_SP } from './sanpedro-datos.js';
const { sin, cos, PI, max, min, atan2, abs, floor } = Math, TAU = 2 * PI, H = PI / 2, osc = (t, w, f = 0) => sin(t * w + f);
export const COMPAS = TAU / PASO_T, PASO = COMPAS / 4.4;
const PORTA = { tela: 0xe4dfd2, manto: 0x100f13, orla: 0x100f13 }, TERCIO = { tela: 0xe9e5dc, manto: 0x0e0d11, orla: 0x0e0d11 }, ROJO = { tela: 0x86101a, manto: 0x86101a, orla: 0xe4dfd2 };
const ABRIGOS = [0x15171c, 0x1b2130, 0x22252b, 0x2c2f35, 0x1a2338, 0x3a3630, 0x4a4238, 0x24302c, 0x55565a, 0x2a2224, 0x6f6350, 0x35404e, 0x8a7d68, 0x5a1f22, 0x2f4a3a, 0xa7a196, 0x33383f, 0xb9a98c, 0x7a3030], TELAS = [0x2a2d33, 0x5a5f66, 0xb9b4a8, 0x1d2536, 0x6a2a2a, 0x3d4a5a, 0x8a8274, 0xd2cec4, 0x4a3a30, 0x2c3a33], VIVOS = [0x8f2f2a, 0x2b5a8a, 0xb58a2e, 0x3a6b4a, 0x9a4f6e, 0x27324a];
const MEZCLA = ['s_hombre', 's_senoraB', 's_brazos', 's_senora', 's_movil', 's_bolsillos', 's_senora_brazos', 's_joven', 's_movil', 's_abuela', 's_senora', 's_mochila', 's_viejo', 's_senora_movil', 's_hombre', 's_senora_brazos', 's_bolsillos', 's_senoraB', 's_brazos', 's_joven', 's_senora', 's_viejo', 's_senora_movil', 's_senoraB', 's_senora', 's_abuela', 's_hombre'], ella = /senora|abuela/, PANTALLA = [0, 1.6, 0.3945], PIEL = [0xd9a27a, 0xc68a60, 0xcf946a, 0xb87a52];

export async function construir(X) {
  const { A, tallas, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, focos, ligera, dato, juego } = X, fino = !ligera, uno = (l) => l[floor(rnd() * l.length * 0.9999)];
  const obra = (fn, donde) => { const O = new Obra(), g = new T.Group(); Obra.sencilla = ligera; try { fn(O); O.meshes(mats, g); } finally { Obra.sencilla = false; } donde?.add(g); return g; }, M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0), giro = new T.Quaternion(), eje = new T.Vector3();
  const uQuieto = { value: new T.Vector4(0.05, 0, 0.36, 0.12) }, uAnda = { value: new T.Vector4(0, 0, 0, 0.08) }, uFirme = { value: new T.Vector4(0, 0, 0, 0.12) }, uMarca = { value: new T.Vector4(0.24, 0, 0.5, 0.12) };
  const E = juego(escena), Eq = juego(escena, uQuieto), Ef = juego(escena, uFirme), Em = juego(escena, uMarca), marca = (k = 0.05) => ({ paso: PASO, fase: rnd(-0.14, 0.14), fijo: k, escala: rnd(0.985, 1.015) }), firme = () => ({ fijo: 0.02, escala: rnd(0.985, 1.02) });
  const alma = (a, t, f = 0, k = 1) => { a.anda(0, 0); a.gira('torso', 0.012 * osc(t, 1.4, f), 0.05 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.03 + 0.03 * osc(t, 0.5, f), 0.2 * k * osc(t, 0.37, f * 2), 0); }, cara = (i, tela = 0x1a1d28) => ({ piel: PIEL[i % 4], pelo: PELO[i % 4], tela, manto: tela });
  // ---------- trono ----------
  avisar('Sube el trono a hombros…'); await respiro();
  const g = new T.Group(), alza = new T.Group(); escena.add(g); g.add(alza); const e = juego(g, uAnda), ea = juego(alza, uAnda), flores = {}, metal = {};
  const B = { fino, ligera, rnd, s: 1, flor: (k, p, d, e2 = 1) => { const m = ligera ? 1.35 : 1.04; Q.setFromUnitVectors(Y, eje.set(...d).normalize()).multiply(giro.setFromAxisAngle(Y, rnd(0, TAU))); (flores[k] ||= []).push(new T.Matrix4().compose(P.set(...p), Q, S.setScalar(e2 * m * rnd(0.88, 1.12)))); }, pon2: (m, k, x, y, z, yaw, w, h = w) => ((metal[m] ||= {})[k] ||= []).push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, yaw), S.set(w, h, w))) };
  obra((O) => { B.O = O; construye.pedro(B); }, alza);
  for (const [k, l] of Object.entries(flores)) ea.repetir('flor_' + k, l, mats.petalo, { alta: [4.2, 10], media: [2.6, 7], ligera: [0.8, 4] }[nivel], { radio: 0.12, sombra: false }); for (const [m, o] of Object.entries(metal)) for (const [k, l] of Object.entries(o)) ea.repetir(k, l, mats[m], ligera ? [3.6, 10] : [6, 17], { radio: 0.6 });
  { const [mapa, cara] = await Promise.all(['', '-cara'].map((k) => mapaDe(`./assets/dioramas/tripo-sanpedro${k}${ligera ? '-ligera' : ''}.webp`))), figura = new T.Group(), cortes = ligera ? [9, 30] : nivel === 'alta' ? [6, 15, 40] : [4, 12, 34]; soltar.push(mapa, cara); alza.add(figura); figura.position.set(...APOYO.pedro);
    const pon = (n, mat, donde, [x, y, z] = [0, 0, 0], giro2 = 0, k = 1) => { const im = new T.LOD(); soltar.push(mat); tallas.get('s_' + n).forEach((q, i) => { const m = new T.Mesh(q, mat); m.castShadow = m.receiveShadow = true; im.addLevel(m, [0, ...cortes][i] ?? 60, 0.06); }); im.position.set(x, y, z); im.rotation.y = giro2; im.scale.setScalar(k); donde.add(im); return im; }, orfebre = materialImagen('gallo', COLOR_SANPEDRO.atributos);
    pon('pedro', materialTalla(mapa, { cuello: 9 }), figura); pon('pedrocara', materialTalla(cara, { ojos: OJOS, key: 'tallaCara' }), figura); pon('aureola', orfebre, figura, AUREOLA.sitio); pon('llaves', orfebre, figura, LLAVES.sitio, LLAVES.giro).rotation.z = Math.PI; pon('gallo', materialImagen('gallo', COLOR_SANPEDRO.gallo), alza, APOYO.gallo, -0.35, 0.86); }
  // Portapasos: todos con el mismo paso y la misma altura, y la vara en el hombro de dentro
  const CARGA = { fijo: 0.045, paso: PASO, fase: 0, c: PORTA }; portan().forEach(([x, z], i) => { if (ligera && abs(x) < 1 && abs(z) < 3.2) return; e.pon((x > 0 ? ['y_varaD', 'y_varaD3', 'y_varaD2'] : ['y_varaI', 'y_varaI3', 'y_varaI2'])[(i * 2 + floor(i / 6)) % 3], x, 0, z, 0, { ...CARGA, escala: rnd(0.993, 1.007) }); }); g.rotation.y = tronos.pedro.giro;
  const pedro = { n: 'pedro', g, alza, e, ea };
  e.entra('y_cabo', { ...PORTA, piel: PIEL[2], pelo: PELO[1] }, (a, t) => { a.anda(t * COMPAS, 0.2 * andando(t), 0.4); a.gira('antebrazoD', -0.12 * (0.5 + 0.5 * osc(t, COMPAS)), 0, 0); a.gira('cabeza', -0.08, 0.1 * osc(t, 0.5), 0); }, [F.cabo[1], 0, F.cabo[2], PI]);
  // ---------- el permiso ----------
  avisar('Forma la guardia…'); await respiro();
  { const [x, z, g2] = F.ayudante; E.entra('y_ayudante', cara(1), (a, t) => { a.anda(0, 0); a.gira('torso', 0.008 * osc(t, 1.3), 0, 0); a.gira('cabeza', -0.16, 0.02 * osc(t, 0.4), 0); }, [x, 0, z, g2]); }
  { const [x, y, z, g2] = F.almirante; E.entra('y_almirante', { ...cara(0), pelo: 0xb8b2a6 }, (a, t) => { const habla = 0.5 + 0.5 * osc(t, 0.21); a.anda(0, 0); a.gira('torso', 0.03, 0.06 * osc(t, 0.31), 0); a.gira('cabeza', -0.16 + 0.04 * osc(t, 1.7), 0.12 * osc(t, 0.27), 0); a.gira('antebrazoD', -0.22 * habla * (0.6 + 0.4 * osc(t, 1.1)), 0.08 * osc(t, 0.8), 0); }, [x, y, z, g2]); }
  F.mayordomos.forEach(([x, z, g2], i) => E.entra('y_mayordomo', { ...ROJO, piel: PIEL[i], pelo: PELO[(i + 2) % 4] }, (a, t) => alma(a, t, i * 1.7, 0.5), [x, 0, z, g2], 0.99 + 0.01 * i));
  F.oficiales.forEach(([x, z, g2], i) => E.entra(i % 3 === 0 ? 'y_oficial' : 'y_oficial2', cara(i), (a, t) => alma(a, t, i * 1.3, 0.7), [x, 0, z, g2], 0.98 + 0.012 * (i % 4)));
  { const [x, z, g2] = F.jefe; E.entra('y_oficialS', cara(3), (a, t) => { a.anda(0, 0); a.gira('torso', 0.006 * osc(t, 1.2), 0, 0); }, [x, 0, z, g2]); }
  // Formación: quieta de verdad
  const recta = { c: { tela: 0x14161f, manto: 0x14161f, orla: 0x14161f } }; F.guardias.forEach(([x, z, g2]) => Ef.pon('y_guardia', x, 0, z, g2, { ...firme(), ...recta })); F.granaderos.forEach(([x, z, g2]) => Ef.pon('y_granadero', x, 0, z, g2, { ...firme(), ...recta })); F.piquete.forEach(([x, z, g2]) => Ef.pon('y_infanteP', x, 0, z, g2, { ...firme(), ...recta })); F.ordenanzas.forEach(([x, z, g2]) => Ef.pon('y_infante', x, 0, z, g2, { ...firme(), ...recta })); F.centinela.forEach(([x, z, g2]) => Ef.pon('y_infanteD', x, 0, z, g2, { ...firme(), ...recta })); F.marineros.forEach(([x, z, g2]) => Ef.pon('y_marinero', x, 0, z, g2, { ...firme(), ...recta })); F.cubierta.forEach(([x, z, g2]) => Ef.pon('y_marinero', x, buque.cubierta, z, g2, { ...firme(), ...recta }));
  const lote = (geo, mat, lista, donde = escena) => { const m = new T.InstancedMesh(geo, mat, max(1, lista.length)); lista.forEach((x, i) => m.setMatrixAt(i, x)); m.count = lista.length; m.frustumCulled = false; m.castShadow = false; donde.add(m); return m; }, molde = (fn) => obra(fn).children[0].geometry;
  // Tercio de capirotes: firmes en dos filas, con el hachote hacia el centro. El tubo da luz azulada y las tres velas, amarilla
  { const tubos = [], velas = [], H2 = HACHOTE_SP; F.penitentes.forEach(([x, z, g2]) => { const s = x < puerta.x ? -1 : 1, m = marca(0); Ef.pon(s > 0 ? 'y_capiroteI' : 'y_capiroteD', x, 0, z, g2, { ...m, fijo: 0, c: TERCIO }); const base = new T.Matrix4().compose(P.set(x, 0, z), Q.setFromAxisAngle(Y, g2), S.setScalar(m.escala)).multiply(M.makeTranslation(s * H2.x, 0, H2.z)); tubos.push(base); for (let i = 0; i < 3; i++) { const a = ((i + 0.5) * TAU) / 3; velas.push(base.clone().multiply(M.makeTranslation(0.058 * sin(a), H2.y0, 0.058 * cos(a)))); } });
    const n = ligera ? 6 : 12; lote(molde((O) => O.lathe('tuboE', 0, H2.y0, 0, [[0.03, 0], [0.029, 0.1], [0.026, H2.y1 - H2.y0]], n)), mats.tuboE, tubos); lote(molde((O) => O.lathe('velaE', 0, 0, 0, [[0.006, 0], [0.007, 0.03], [0.0115, 0.042], [0.008, 0.062], [0, 0.078]], ligera ? 5 : 8)), mats.velaE, velas); }
  // ---------- banda ----------
  { const [x, z, g2] = F.director, u = (t) => (t / PASO_T) * TAU; E.entra('y_director', cara(2), (a, t) => { const k = u(t); a.anda(0, 0); a.gira('torso', 0.02, 0.05 * sin(k / 4), 0); a.gira('antebrazoD', -0.3 * abs(cos(k)), 0.24 * sin(k), 0); a.gira('antebrazoI', -0.16 * abs(cos(k)), -0.14 * sin(k), 0); a.gira('cabeza', -0.05, 0.22 * sin(k / 8), 0); }, [x, 0, z, g2]); }
  const golpe = (t, cada, a0 = 0) => { const v = (((t - a0) / cada) % 1 + 1) % 1, d = min(v, 1 - v); return min(1, d * cada / 0.13); };
  F.banda.forEach(([k, x, z, g2], i) => { if (/caja|bombo|platos/.test(k)) E.entra(k, cara(i), (a, t) => { alma(a, t, i, 0.25); if (k === 'y_bombo') a.gira('antebrazoD', -0.3 * golpe(t, PASO_T), 0, 0); else if (k === 'y_platos') { const v = 0.22 * golpe(t, COMPAS_T); a.gira('antebrazoD', 0, 0, -v); a.gira('antebrazoI', 0, 0, v); } else { a.gira('antebrazoI', -0.2 * golpe(t, PASO_T / 2), 0, 0); a.gira('antebrazoD', -0.2 * golpe(t, PASO_T / 2, PASO_T / 4), 0, 0); } }, [x, 0, z, g2]); else Eq.pon(k, x, 0, z, g2, { ...marca(0.02), ...recta }); });
  // ---------- público ----------
  avisar('Entra el público en el Arsenal…'); await respiro();
  const gente = gentio(rnd, { alta: 620, media: 430, ligera: 230 }[nivel], { alta: 1, media: 1.12, ligera: 1.35 }[nivel]), pantallas = [], pantallasC = [], C0 = tronos.pedro.en(0), mira = (x) => (x < -4 ? [casa.x + 3, EJE + rnd(-1, 1)] : [C0[0] - 1 + rnd(-1.6, 1.6), C0[1] + rnd(-0.6, 0.6)]);
  const Ep = juego(A.capa.g), Epf = juego(A.capa.g, uFirme), espectador = (k, x, y, z, m, giro2 = atan2(m[0] - x, m[1] - z) + rnd(-0.12, 0.12), c) => { const graba = /movil/.test(k), quieto = graba || k === 's_padre', capa = z > 8.4 && y < 1 && x < 9.4, s = rnd(0.93, 1.05) * (ella.test(k) ? 0.94 : 1); (capa ? (quieto ? Epf : Ep) : quieto ? Ef : E).pon(k, x, y, z, giro2, quieto ? { fijo: 0.05, escala: s, c } : { mira: m, escala: s, c }); if (k === 's_padre') (capa ? Epf : Ef).pon('s_nino_hombros', x - sin(giro2) * 0.11 * s, y + 0.93 * s, z - cos(giro2) * 0.11 * s, giro2, { fijo: 0.12, escala: s }); if (graba) (capa ? pantallasC : pantallas).push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, giro2), S.setScalar(s)).multiply(M.makeTranslation(...PANTALLA))); };
  gente.forEach(([x, z], i) => { let k = i % 83 === 30 ? 's_padre' : i % 41 === 20 ? 's_nino' : MEZCLA[(i * 7 + floor(rnd() * 5)) % MEZCLA.length]; espectador(k, x, 0, z, mira(x)); });
  const abrigo = (i) => ({ tela: 0x15171c, manto: [0x1b2130, 0x5a1f22, 0x15171c, 0x3a3630][i % 4], orla: 0x15171c });
  F.porche.forEach(([dx, z, k], i) => { const x = casa.x + dx, y = casa.suelo; if (/^s_/.test(k)) E.pon(k, x, y, z, H + rnd(-0.12, 0.12), { mira: [C0[0], C0[1]], escala: 0.97, c: abrigo(i) }); else E.entra(k, k === 'y_mayordomo' ? { ...ROJO, piel: PIEL[1], pelo: PELO[2] } : cara(i + 1), (a, t) => (k === 'y_oficialS' ? (a.anda(0, 0), a.gira('cabeza', -0.1, 0, 0)) : alma(a, t, i * 2.3, 0.5)), [x, y, z, H + (z < EJE ? -0.1 : 0.1)]); });
  F.mirador.forEach((u, i) => E.pon(['s_senora', 's_hombre', 's_senoraB', 's_joven', 's_abuela'][i % 5], casa.x - 0.42, casa.piso + 0.08, EJE - u, H + rnd(-0.2, 0.2), { mira: [C0[0] - 1, C0[1]], escala: 0.96, c: abrigo(i) }));
  for (const [l, d] of [[pantallas, escena], [pantallasC, A.capa.g]]) lote(molde((O) => O.quad('movilE', [0.071, -0.033, 0], [-0.071, -0.033, 0], [-0.071, 0.033, 0], [0.071, 0.033, 0])), mats.movilE, l, d);
  const viste = (k, a) => { if (a.c) return a.c; if (/^s_/.test(k)) { const m = uno(/nino/.test(k) ? VIVOS : ABRIGOS), t = uno(TELAS); return { tela: t, manto: m, orla: t }; } return null; };
  for (const q of [E, Eq, Ef, Em, Ep, Epf, e]) q.reparte(viste);
  if (A.gala) { const b = bombillas(A.gala.map((p) => [...p, 0.8])); escena.add(b); soltar.push(b.material, b.geometry); }

  // ---------- luz ----------
  const L = lamparas(escena, nivel), CAL = 0xffcf9c, uP = focos.uFocoP.value, sigue = [], movil = (hex, f, p, r) => { const i = focos.pon(hex, f, 0, -900, 0, r); if (i >= 0) sigue.push({ i, p: new T.Vector3(...p) }); }, b0 = casa.x + 0.6;
  const LUZT = [[0.0, 5.0, 1.75, 15, 6.5], [0, 2.75, 2.35, 8, 4], [1.62, 4.3, 0.1, 13, 5], [-1.62, 4.3, 0.1, 13, 5], [0, 4.2, -2.0, 9, 4.6], [0, 2.62, 0.35, 5, 2.4], [0, 3.8, 1.55, 6, 3]];
  if (ligera) { movil(0xffe3bd, 24, [0, 4.9, 2.4], 7.5); focos.pon(0xffd9a4, 70, b0 + 1.6, 5.6, EJE, 13); focos.pon(CAL, 60, -4, 6, 9, 17); focos.pon(CAL, 60, -4, 6, -9, 17); focos.pon(CAL, 70, 12, 6.5, 8, 18); focos.pon(0xffdca8, 80, 12, 6.2, -10.5, 16); focos.pon(0xffdca8, 70, 12, 14.5, -10.2, 15); focos.pon(0xe8ecff, 60, 22.2, 7, 2, 18); focos.pon(0xffc98a, 40, -11.4, 3.2, EJE, 12); }
  LUZT.forEach(([x, y, z, f, q]) => movil(0xffe6c4, f, [x, y, z], q)); focos.pon(0xffd9a4, 40, b0 + 2.4, 5.0, EJE, 11); focos.pon(0xffdca8, 60, 12, 6.0, -11.0, 15);
  focos.pon(0xffc98a, 30, -11.5, 3.3, EJE, 10); for (const z of [-7.5, 11.5]) focos.pon(0xffc98a, 26, -11.5, 3.3, z, 11); focos.pon(0xffdca8, 60, 12, 14.8, -10.6, 14);
  for (const [x, z] of farolas) focos.pon(CAL, 24, x, 4.4, z + 0.3, 15); focos.pon(0xffd9a4, 34, b0 + 2.6, 5.2, -6.5, 12); focos.pon(0xffd9a4, 34, b0 + 2.6, 5.2, 10.5, 12); focos.pon(0xe8ecff, 40, 23.2, 7.6, 3, 14); focos.pon(0xffe0b0, 26, 12, 4.2, -17.5, 9); focos.pon(0xe8ecff, 34, 28.6, 13.5, 2.6, 14); focos.pon(CAL, 30, 16.4, 3.4, 13.6, 11); focos.pon(0xffd49a, 20, -12.4, 6.8, EJE, 9); focos.pon(0xffdca8, 34, -10.4, 9.6, 3, 11); focos.pon(0xffdca8, 26, -4.5, 5.6, -13.4, 11); focos.pon(0xe8ecff, 30, 23.2, 6.6, -9, 13); focos.pon(0xffdca8, 30, 12, 20.6, -11.8, 9);
  if (fino) { L.pon(CAL, 130, farolas[0][0], 5.4, farolas[0][1] + 0.4, { hacia: [-2, 0, 3.5] }); L.pon(CAL, 130, farolas[2][0], 5.4, farolas[2][1], { hacia: [2, 0, -3] }); if (nivel === 'alta') { L.pon(0xffdcaa, 150, 8.9, 6.2, 13.4, { hacia: [9, 0, 6] }); L.pon(0xffdcaa, 200, b0 + 0.6, 7.4, EJE, { hacia: [-3.6, 0, EJE], cono: 0.7, borde: 0.8 }); } }
  const lejos = lejania(A, escena, mats, uT); soltar.push(lejos);
  const camL = { position: new T.Vector3(), fov: 36 }, inv = new T.Matrix4(), mv = new T.Matrix4(), frL = new T.Frustum(), v3 = new T.Vector3();
  for (const q of [e, ea]) { const real = q.actualiza.bind(q); q.actualizaReal = real; q.actualiza = () => {}; } // los lleva el trono, con la cámara en su sistema
  // El grupo se inclina entero desde los pies: a la altura de la vara, hombros y trono se desplazan lo mismo. La mesa sube y baja con ellos
  const R = new T.Matrix4().makeRotationY(tronos.pedro.giro), W = new T.Matrix4(), Z1 = new T.Matrix4(); g.matrixAutoUpdate = alza.matrixAutoUpdate = false; const ZANCADA = ((AVANCE.largo * 1.111) / AVANCE.dura / COMPAS) / 0.27;
  const mueve = (t) => { const k = andando(t), [x, z] = tronos.pedro.en(falta(t)), v = vaiven(t) / trono.y, sube = 0.55 * k; uAnda.value.set(ZANCADA * k, 0, sube, 0.08); g.matrix.makeTranslation(x, 0, z).multiply(R).multiply(W.set(1, v, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)); g.position.set(x, 0, z);
    alza.matrix.set(1, -v, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1).multiply(Z1.makeTranslation(v * trono.y, trono.y + 0.018 * sube * abs(cos(t * COMPAS)), 0)).multiply(W.makeRotationZ(-0.35 * v)).multiply(Z1.makeTranslation(0, -trono.y, 0));
    (dato.pedro ||= [0, 1, 0])[0] = x; dato.pedro[2] = z; g.updateMatrixWorld(true); sigue.forEach(({ i, p }) => { v3.copy(p).applyMatrix4(g.matrixWorld); uP[i].set(v3.x, v3.y, v3.z, uP[i].w); }); };
  mueve(uT.value); void parpadeo; void TORRES; void puerta;
  return {
    pedro, gente: gente.length, lejos,
    actualiza(t, c) { dato.t = t; mueve(t); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); camL.fov = c.fov; inv.copy(g.matrixWorld).invert(); camL.position.copy(c.position).applyMatrix4(inv); frL.setFromProjectionMatrix(M.multiplyMatrices(mv, g.matrixWorld)); e.actualizaReal(t, camL, frL); ea.actualizaReal(t, camL, frL); L.actualiza(); lejos.ve(c.position); },
  };
}
