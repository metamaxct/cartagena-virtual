// Quién está ante la Caridad y qué hace: el tercio, el trono con sus portapasos, las promesas que van detrás, quienes llevan las flores y el público.
// Nadie es un retrato: cofrades, promesas y público son figuras inventadas.
import * as T from '../../vendor/three.module.js';
import { Obra } from './obra.js';
import { PELO } from './reparto.js';
import { tubo } from './puerto-barcos.js';
import { painted } from './pintura.js';
import { lamparas, parpadeo } from './foto-maqueta.js';
import { materialImagen } from './imagen-material.js';
import { materialBordado } from './talla-textura.js';
import { COLOR_SOCORRO } from './socorro-imagen-datos.js';
import { imagen } from './piedad-imagen.js';
import { construye, sudario, APOYO } from './piedad-trono.js';
import { telas, pano, CASILLAS } from './piedad-telas.js';
import { hachote, tulipaAzul, llamaHachote, cristalAzul, vidrio, lienzoEstandarte, panoEstandarte, astaEstandarte, cruzCierre, DELANTE } from './piedad-orfebreria.js';
import { lejania } from './socorro-obra.js';
import { X0, EJE, CICLO, PASO_T, trono as V, lugar, andando, velo, lleva, ENTRADA, LLEGA, OFRENDA, portan, tercio, promesas, ramos, gentio } from './piedad-datos.js';
import { NAVE, UMBRAL, farolas } from './socorro-datos.js';
const { sin, cos, PI, max, min, atan2, abs, floor } = Math, TAU = 2 * PI, H = PI / 2, osc = (t, w, f = 0) => sin(t * w + f);
export const COMPAS = TAU / PASO_T, PASO = COMPAS / 4.4; // el sombreador multiplica la velocidad por 4,4
const PIEDAD = { tela: 0x1c49c8, manto: 0x9ea4b0, orla: 0xc9a24a }, PORTA = { tela: 0x7388ad, manto: 0x15204f, orla: 0x15204f };
const ABRIGOS = [0x15171c, 0x1b2130, 0x22252b, 0x15171c, 0x2c2f35, 0x1a2338, 0x3a3630, 0x4a4238, 0x24302c, 0x55565a, 0x2a2224, 0x6f6350, 0x1b2130, 0x35404e, 0x8a7d68, 0x5a1f22, 0x2f4a3a, 0xa7a196, 0x33383f], TELAS = [0x2a2d33, 0x5a5f66, 0xb9b4a8, 0x1d2536, 0x6a2a2a, 0x3d4a5a, 0x8a8274, 0xd2cec4, 0x4a3a30, 0x2c3a33], VIVOS = [0x8f2f2a, 0x2b5a8a, 0xb58a2e, 0x3a6b4a, 0x9a4f6e, 0x27324a];
const MEZCLA = ['s_hombre', 's_senoraB', 's_brazos', 's_senora', 's_bolsillos', 's_senora_brazos', 's_joven', 's_movil', 's_abuela', 's_senora', 's_mochila', 's_viejo', 's_senora_movil', 's_hombre', 's_senora_brazos', 's_bolsillos', 's_abraza', 's_brazos', 's_joven', 's_senora', 's_viejo', 's_senoraB', 's_abuela', 's_hombre'], ella = /senora|abuela|joven_|ella/;
const DEVOTAS = ['pi_vela_senora', 'pi_vela_abuela', 'pi_vela_hombre', 'pi_vela_joven', 'pi_vela_viejo', 'pi_vela_senora', 'pi_vela_abuela', 'pi_vela_joven'];
const PUNO = [-0.235, 0, 0.27], VELA = [-0.115, 1.475, 0.285], PANTALLA = [0, 1.6, 0.3945], PIEL = [0xd9a27a, 0xc68a60, 0xcf946a, 0xb87a52]; // los mismos que en scripts/escultura

export async function construir(X) {
  const { A, tallas, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, focos, ligera, dato, juego } = X, fino = !ligera, uno = (l) => l[floor(rnd() * l.length * 0.9999)];
  const obra = (fn, donde) => { const O = new Obra(), g = new T.Group(); Obra.sencilla = ligera; try { fn(O); O.meshes(mats, g); } finally { Obra.sencilla = false; } donde?.add(g); return g; }, M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0), giro = new T.Quaternion(), eje = new T.Vector3();
  const u4 = (...v) => ({ value: new T.Vector4(...v) }), uQuieto = u4(0.05, 0, 0.36, 0.12), uFirme = u4(0, 0, 0, 0.12), uAnda = u4(0.03, 0, 0.3, 0.5), uSuelta = u4(0.03, 0, 0.3, 0.5), uTercio = u4(0.03, 0, 0.3, 0.5), uAsta = u4(0, 0, 0, 0), uCarga = u4(0, 0, 0, 0);
  const marca = (k = 0.05, f = 0.14) => ({ paso: PASO, fase: rnd(-f, f), fijo: k, escala: rnd(0.985, 1.015) }), sitio = (x, z, g, s = 1) => new T.Matrix4().compose(P.set(x, 0, z), Q.setFromAxisAngle(Y, g), S.setScalar(s));
  const lote = (geo, mat, lista, donde) => { const m = new T.InstancedMesh(geo, mat, max(1, lista.length)); lista.forEach((x, i) => m.setMatrixAt(i, x)); m.count = lista.length; m.frustumCulled = false; m.castShadow = false; donde.add(m); return m; }, molde = (fn) => obra(fn).children[0].geometry, moldeLiso = (fn) => { const O = new Obra(), g = new T.Group(); fn(O); O.meshes({ x: { userData: {} } }, g); return g.children[0].geometry; };
  mats.ceraP ||= painted({ color: new T.Color(0xf3ead6), strokes: 0.6, tone: 0.15, bump: 0.2, rough: 0.5 }); mats.vidrioT ||= vidrio(0xfff4e2, [0.5, 0.36, 0.2], 0.2, 0.155, 'B'); mats.azulT ||= vidrio(0x1f49e0, [0.05, 0.13, 0.46], 0.42, 0.115, 'A'); mats.rasoAzul ||= painted({ color: new T.Color(0x1c3fae), strokes: 1, tone: 0.3, rough: 0.5, side: T.DoubleSide });
  const E = juego(escena), Eq = juego(escena, uQuieto), Ef = juego(escena, uFirme);
  // Todo lo que avanza cuelga de «fila»; el trono va dentro, girado hacia −X. Las flores van aparte
  const fila = new T.Group(), carro = new T.Group(), alza = new T.Group(), flores = new T.Group(); escena.add(fila, flores); fila.add(carro); carro.add(alza); carro.position.z = EJE; carro.rotation.y = -H; 
  const movil = [], propio = (g, u, mas) => { const e = juego(g, u, mas); movil.push({ g, e }); return e; };
  const ep = propio(carro, uAnda, { uCarga }), ea = propio(alza, uAnda), raso = { raso: (k) => /capirote|asta|banderin|cruz/.test(k) && 2 }, et = propio(fila, uTercio, raso), es = propio(fila, uAsta, raso), ev = propio(fila, uSuelta);
  const ofrenda = ramos.map(() => { const g = new T.Group(), u = u4(0, 0, 0, 0.3); flores.add(g); return { g, u, e: propio(g, u) }; }); // cada persona anda a su aire
  // ---------- trono ----------
  avisar('Sube el trono a hombros…'); await respiro();
  const flor = {}, metal = {}, ponFlor = (l, m0) => (k, p, d, e2 = 1) => { const m = ligera ? 1.35 : m0; Q.setFromUnitVectors(Y, eje.set(...d).normalize()).multiply(giro.setFromAxisAngle(Y, rnd(0, TAU))); (l[k] ||= []).push(new T.Matrix4().compose(P.set(...p), Q, S.setScalar(e2 * m * rnd(0.88, 1.12)))); };
  const B = { fino, ligera, rnd, s: 1, flor: ponFlor(flor, 1.04), pon2: (m, k, x, y, z, yaw, w, h = w) => ((metal[m] ||= {})[k] ||= []).push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, yaw), S.set(w, h, w))) };
  obra((O) => { B.O = O; construye(B); }, alza); const limF = { alta: [4.2, 10], media: [2.6, 7], ligera: [0.8, 4] }[nivel];
  for (const [k, l] of Object.entries(flor)) ea.repetir('flor_' + k, l, mats.petalo, limF, { radio: 0.12, sombra: false }); for (const [m, o] of Object.entries(metal)) for (const [k, l] of Object.entries(o)) ea.repetir(k, l, mats[m], ligera ? [3.6, 10] : [6, 17], { radio: 0.6 });
  const im = new T.Group(); im.position.set(...APOYO); alza.add(im); await imagen({ im, tallas, nivel, ligera, soltar, obra, fino });
  portan().forEach(([x, z], i) => ep.pon((x > 0 ? ['pi_portaD', 'pi_portaD3', 'pi_portaD2'] : ['pi_portaI', 'pi_portaI3', 'pi_portaI2'])[(i * 2 + floor(i / 8) + (z > 0)) % 3], x, 0, z, rnd(-0.02, 0.02), { ...marca(0.16), escala: 1, c: PORTA }));
  ep.entra('y_cabo', { ...PORTA, piel: PIEL[1], pelo: PELO[5] }, (a, t) => { const k = andando(t); a.anda(t * COMPAS, 0.05 + 0.24 * k, 0.4); a.gira('antebrazoD', -0.12 * k * (0.5 + 0.5 * osc(t, COMPAS)), 0, 0); a.gira('cabeza', -0.08, 0.1 * osc(t, 0.5), 0); }, [tercio.cabo[0], 0, tercio.cabo[1], PI - 0.1]);
  // Emblema del fajín, delante. Todos los paños salen del mismo lienzo
  const mapa = telas(), azul = '.014,.022,.075', tela = { liso: materialBordado(mapa, { reverso: azul, key: 'PL' }), ondea: materialBordado(mapa, { reverso: '.010,.009,.014', uT, key: 'PO' }), blanca: materialBordado(mapa, { key: 'PB' }) }; soltar.push(mapa, ...Object.values(tela));
  for (const s of [-1, 1]) { const g = pano('sudario', 1, fino, ((f) => (u, v, h) => f(v, u, h))(sudario(s))), m = new T.Mesh(g, tela.blanca); m.castShadow = m.receiveShadow = true; alza.add(m); }
  // ---------- tercio ----------
  avisar('Forma el tercio de la Piedad…'); await respiro();
  const cirios = [], cera = [], C = { c: PIEDAD, escala: 1 };
  tercio.capirotes.forEach(([x, z, g], i) => { et.pon(i % 2 ? 'pi_capirote2' : 'pi_capirote', x, 0, z, g, { ...marca(0.03, 0.08), ...C }); cirios.push(sitio(x, z, g).multiply(M.makeTranslation(...PUNO))); });
  const cuelga = (casilla, mat, ancho, [x, z, g], y, fuera, lado = 0) => { const m = new T.Mesh(pano(casilla, ancho, fino), mat); m.position.set(x + sin(g) * fuera + cos(g) * lado, y, z + cos(g) * fuera - sin(g) * lado); m.rotation.y = g; m.receiveShadow = m.castShadow = true; fila.add(m); return m; };
  tercio.banderines.forEach((p, i) => { es.pon('pi_banderin', p[0], 0, p[1], p[2], { ...marca(0), ...C, fase: 0 }); cuelga(['sine', 'labe', 'concepta', 'originalis'][i], tela.liso, 0.86, p, 0.926, 0.342); });
  // Hachotes, estandarte y cruz: la pieza entera pasa por el puño y llega al suelo
  const enPuno = ([x, z, g], q, [a, , b] = PUNO) => { q.position.set(x + a * cos(g) + b * sin(g), 0, z - a * sin(g) + b * cos(g)); q.rotation.y = g; return q; }, eq = nivel === 'alta';
  { const partes = obra((O) => hachote(O, eq)); for (const m of [...partes.children]) lote(m.geometry, m.material, cirios, fila).castShadow = m.name === 'plataT'; lote(molde((O) => llamaHachote(O, eq)), mats.velaE, cirios, fila); lote(moldeLiso((O) => tulipaAzul(O, fino)), cristalAzul(soltar), cirios, fila).renderOrder = 3; }
  es.pon('pi_asta', tercio.estandarte[0], 0, tercio.estandarte[1], tercio.estandarte[2], { ...marca(0), ...C, fase: 0 });
  { const q = enPuno(tercio.estandarte, obra((O) => astaEstandarte(O, fino), fila)), m = new T.Mesh(panoEstandarte(fino), lienzoEstandarte(ligera, soltar)); m.position.z = DELANTE; m.receiveShadow = true; m.renderOrder = 2; q.add(m); }
  es.pon('pi_cruz', tercio.cruz[0], 0, tercio.cruz[1], tercio.cruz[2], { ...marca(0), ...C, fase: 0 }); enPuno(tercio.cruz, obra((O) => cruzCierre(O, fino), fila), [0, 0, 0]);
  // Fajín de raso gris bordado en oro, ceñido sobre la túnica
  { const n = fino ? 40 : 16, [cx, cy, cw, ch] = CASILLAS.cinta, F2 = [[-0.075, 0.99, 0.01], [-0.04, 1.02, 0.25], [0, 1.03, 0.5], [0.04, 1.02, 0.75], [0.075, 0.99, 0.99]], p = [], uv = [], cae = [], idx = []; for (let j = 0; j < 5; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * TAU - PI, [y, r, v] = F2[j], q = max(0, min(1, a / PI + 0.5)); p.push(0.187 * r * sin(a), 1.035 + y, 0.151 * r * cos(a) - 0.004); uv.push((cx + 2 + q * (cw - 4)) / 2048, (cy + ch - v * ch) / 2048); cae.push(0, 0); if (i < n && j < 4) { const k = j * (n + 1) + i; idx.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); } }
    const g = new T.BufferGeometry(); for (const [k, l, s] of [['position', p, 3], ['aUv', uv, 2], ['uv', uv, 2], ['aCae', cae, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(l, s)); g.setIndex(idx); g.computeVertexNormals(); const l = [...tercio.capirotes, ...tercio.banderines, tercio.estandarte, tercio.cruz]; lote(g, tela.blanca, l.map(([x, z, r]) => sitio(x, z, r)), fila); }
  // Emblema bordado en la capa, sobre el brazo izquierdo: se ciñe a la talla, punto por punto
  { const [cx, cy, cw, ch] = CASILLAS.emblema, L0 = 0.17, C0 = [1.04, -0.035], n = fino ? 9 : 5, quien = { pi_capirote: tercio.capirotes.filter((_, i) => !(i % 2)), pi_capirote2: tercio.capirotes.filter((_, i) => i % 2), pi_asta: [tercio.estandarte], pi_banderin: tercio.banderines, pi_cruz: [tercio.cruz] };
    for (const [k, l] of Object.entries(quien)) { const t = tallas.get(k)[0], q = t.attributes.position, ix = t.index, tri = []; for (let i = 0; i < ix.count; i += 3) { const v = [0, 1, 2].map((e) => { const j = ix.getX(i + e); return [q.getX(j), q.getY(j), q.getZ(j)]; }); if (v.every((p) => p[0] > 0.1 && abs(p[1] - C0[0]) < 0.2 && abs(p[2] - C0[1]) < 0.25)) tri.push(v); }
      const cae = (y, z) => { let m = -1; for (const [a, b, c] of tri) { const d = (b[1] - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (b[2] - a[2]); if (abs(d) < 1e-9) continue; const u = ((y - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (z - a[2])) / d, w = ((b[1] - a[1]) * (z - a[2]) - (y - a[1]) * (b[2] - a[2])) / d; if (u >= 0 && w >= 0 && u + w <= 1) m = max(m, a[0] + u * (b[0] - a[0]) + w * (c[0] - a[0])); } return m; };
      const p = [], uv = [], c0 = [], idx = []; let ult = 0.3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n, z = C0[1] + (0.5 - u) * L0, y = C0[0] + (0.5 - v) * L0, x = cae(y, z); if (x > 0) ult = x; p.push(ult + 0.0045, y, z); uv.push((cx + 1 + u * (cw - 2)) / 2048, (cy + 1 + v * (ch - 2)) / 2048); c0.push(0, 0); if (i < n && j < n) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } }
      const g = new T.BufferGeometry(); for (const [e, d, s] of [['position', p, 3], ['aUv', uv, 2], ['uv', uv, 2], ['aCae', c0, 2]]) g.setAttribute(e, new T.Float32BufferAttribute(d, s)); g.setIndex(idx); g.computeVertexNormals(); lote(g, tela.blanca, l.map((s) => sitio(...s)), fila); } }
  // ---------- promesas ----------
  avisar('Se encienden las velas de las promesas…'); await respiro();
  const gentes = promesas(rnd, { alta: 92, media: 74, ligera: 50 }[nivel]);
  gentes.forEach(([x, z, g], i) => { const k = DEVOTAS[(i * 5 + floor(rnd() * 3)) % DEVOTAS.length], s = rnd(0.94, 1.03) * (/hombre|viejo/.test(k) ? 1 : 0.955), e = /abuela/.test(k) ? 0.93 : 1; ev.pon(k, x, 0, z, g, { ...marca(0.12, 3), escala: s }); cera.push(sitio(x, z, g, s).multiply(M.makeTranslation(VELA[0] * e, VELA[1] * e, VELA[2] * e))); });
  // ---------- las flores para la Patrona ----------
  ramos.forEach((_, i) => { const { g, e, u } = ofrenda[i], ramas = {}, pf = ponFlor(ramas, 0.86), k = i % 2 ? 1 : 0.95; e.pon(i % 2 ? 'pi_ramo_el' : 'pi_ramo_ella', 0, 0, 0, 0, { ...marca(0.04, 0.5), paso: PASO * 1.7, escala: k }); void g; void u;
    for (let j = 0; j < 26; j++) { const r = 0.13 * Math.sqrt((j + 0.5) / 26), a = j * 2.39996, x = r * cos(a), w = 0.29 + r * sin(a) * 0.9, y = 1.2 + 0.075 * (1 - (r / 0.13) ** 2); pf(j % 5 === 2 ? 'nube' : j % 7 === 3 ? 'hoja' : j % 6 === 1 ? 'lirioB' : 'blanco', [k * x, k * y, k * w], [x * 5, 1, (w - 0.29) * 5]); } for (const [q, l] of Object.entries(ramas)) e.repetir('flor_' + q, l, mats.petalo, limF, { radio: 0.12, sombra: false }); });
  lote(molde((O) => O.lathe('velaE', 0, 0.004, 0, [[0.002, 0], [0.0105, 0.018], [0.0075, 0.042], [0.001, 0.07]], 7)), mats.velaE, cera, fila);
  // ---------- público ----------
  avisar('Se llena la calle…'); await respiro();
  const gente = gentio(rnd, { alta: 900, media: 600, ligera: 320 }[nivel], { alta: 1, media: 1.12, ligera: 1.35 }[nivel]), pantallas = [], pantallasC = [], mira = (x) => [max(-4, min(6, x * 0.5)) + rnd(-1.2, 1.2), EJE + rnd(-0.6, 0.6)];
  const Ep = juego(A.capa.g), Epf = juego(A.capa.g, uFirme), espectador = (k, x, y, z, m, giro2 = atan2(m[0] - x, m[1] - z) + rnd(-0.12, 0.12), c) => { const graba = /movil/.test(k), quieto = graba || k === 's_padre', capa = z > 8.8 && y < 1, s = rnd(0.93, 1.05) * (ella.test(k) ? 0.94 : 1); (capa ? (quieto ? Epf : Ep) : quieto ? Ef : E).pon(k, x, y, z, giro2, quieto ? { fijo: 0.05, escala: s, c } : { mira: m, escala: s, c }); if (k === 's_padre') (capa ? Epf : Ef).pon('s_nino_hombros', x - sin(giro2) * 0.11 * s, y + 0.93 * s, z - cos(giro2) * 0.11 * s, giro2, { fijo: 0.12, escala: s }); if (graba) (capa ? pantallasC : pantallas).push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, giro2), S.setScalar(s)).multiply(M.makeTranslation(...PANTALLA))); };
  gente.forEach(([x, z], i) => { let k = i % 131 === 60 ? 's_padre' : i % 67 === 20 ? 's_nino' : MEZCLA[(i * 7 + floor(rnd() * 5)) % MEZCLA.length]; if (k === 's_padre' && z > 9.8) k = 's_brazos'; espectador(k, x, 0, z, mira(x)); });
  const medio = { alta: 1, media: 0.75, ligera: 0.5 }[nivel]; for (const [x0, n, p, z] of [[X0, 5, 3.11, 0.4], [17.4, 3, 3.2, -0.35]]) for (let f = 0; f < 2; f++) for (let i = 0; i < n; i++) { if ((i + f) % 3 === 1) continue; const m = 1 + floor(rnd() * 2.4 * medio); for (let j = 0; j < m; j++) espectador(['s_senora', 's_hombre', 's_senora_brazos', 's_viejo', 's_senoraB'][(i * 3 + j + f) % 5], x0 + (i + 0.5) * p + (m > 1 ? (j / (m - 1) - 0.5) * 0.95 : 0), 4.16 + f * 3.05, z - 0.02, mira(x0 + i * p)); }
  // Fieles dentro de la iglesia, vueltos hacia la calle: esperan a que pare el trono
  for (let i = 0; i < 16 * medio; i++) { const s = i % 2 ? 1 : -1; Eq.pon(['s_senora', 's_viejo', 's_senoraB', 's_hombre', 's_abuela'][i % 5], s * rnd(1.8, 4.0), UMBRAL, -3.55 - floor(i / 4) * 1.5, rnd(-0.1, 0.1) - s * 0.2, { fijo: 0.05, escala: rnd(0.92, 1.02), fase: 0 }); }
  for (const [l, d] of [[pantallas, escena], [pantallasC, A.capa.g]]) lote(molde((O) => O.quad('movilE', [0.071, -0.033, 0], [-0.071, -0.033, 0], [-0.071, 0.033, 0], [0.071, 0.033, 0])), mats.movilE, l, d);
  const viste = (k, a) => { if (a.c) return a.c; if (/^(s_|pi_vela)/.test(k)) { const m = uno(/nino/.test(k) ? VIVOS : ABRIGOS), t = uno(TELAS); return { tela: t, manto: m, orla: t }; } return null; }; for (const e of [E, Eq, Ef, Ep, Epf, ...movil.map((n) => n.e)]) e.reparte(viste);
  // La Patrona, al fondo: Virgen sentada con el Hijo en el regazo y ráfaga dorada. Figura propia y muy sencilla, la misma de la maqueta del Socorro
  { const g = new T.Group(), mat = materialImagen('soledad', { ...COLOR_SOCORRO.soledad, manto: 0x1d3f7a, tela: 0xb98a3c }), m = new T.Mesh(tallas.get('s_soledad').at(-1), mat); soltar.push(mat); m.scale.setScalar(1.15); g.add(m); obra((O) => { tubo(O, 'cera', [[-0.5, 0.86, 0.36], [-0.25, 0.82, 0.42], [0.1, 0.74, 0.46], [0.32, 0.72, 0.46], [0.42, 0.46, 0.5], [0.46, 0.2, 0.5]], (t) => 0.085 - 0.035 * t, 9); O.lathe('cera', -0.58, 0.82, 0.36, [[0, 0], [0.08, 0.06], [0.085, 0.12], [0, 0.2]], 10); tubo(O, 'cera', [[-0.3, 0.8, 0.5], [-0.2, 0.55, 0.58], [-0.16, 0.34, 0.6]], 0.03, 7); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, r = i % 2 ? 0.34 : 0.44; tubo(O, 'doradoS', [[0.17 * cos(a), 1.5 + 0.17 * sin(a), -0.06], [r * cos(a), 1.5 + r * sin(a), -0.08]], (t) => 0.018 * (1 - 0.7 * t), 5); } O.lathe('doradoS', 0, -0.12, 0, [[0.75, 0], [0.8, 0.05], [0.7, 0.1], [0, 0.1]], 20); }, g); g.position.set(0, 2.47 + UMBRAL, NAVE.altar - 0.55); g.scale.setScalar(1.12); escena.add(g); }

  // ---------- luz ----------
  const L = lamparas(escena, nivel), CAL = 0xffcf9c, uP = focos.uFocoP.value, sigue = [], va = (g, hex, f, p, r, vela = 0) => { const i = focos.pon(hex, f, 0, -900, 0, r); if (i >= 0) sigue.push({ i, g, p: new T.Vector3(...p), vela }); };
  va(carro, 0xffe2be, 24, [0.35, 5.0, 2.3], 6); va(carro, 0xffbe7c, 10, [0, 3.7, 1.35], 3.6, 1); focos.pon(0xffc27c, 60, 0, 4.2, -4.6, 13); focos.pon(0xffc47c, 52, 0, 4.6, NAVE.altar + 2.4, 10); va(fila, 0xffa552, 9, [11.2, 2.0, EJE], 7, 1); va(fila, 0xffd9a4, 8, [-14.5, 2.7, EJE], 8); focos.pon(CAL, 22, -20.5, 4.9, 2.2, 15); focos.pon(CAL, 22, 21, 4.6, 4, 15); focos.pon(0xffe2bc, 74, 0, 15.6, -3.0, 19); focos.pon(0xffdcb0, 24, 0, 5.8, 3.4, 14);
  va(carro, 0xffe2be, 15, [1.9, 4.1, 0.3], 4.4); va(carro, 0xffe2be, 15, [-1.9, 4.1, 0.3], 4.4); va(carro, 0xffbe7c, 7, [0, 3.2, 2.5], 4, 1); va(carro, 0xffc890, 8, [0, 3.7, -1.9], 4.4); va(fila, 0xffa552, 6, [16.5, 2.0, EJE], 6, 1); va(fila, 0xffd9a4, 6, [-18.8, 2.7, EJE], 6); focos.pon(0xffc888, 15, 0, 3.6, 2.0, 9);
  for (const [x, y, z] of [[-9.9, 4.8, 2.8], [9.9, 4.8, 2.8]]) focos.pon(0xffdcb0, 20, x, y, z, 13); va(fila, 0xffd9a4, 6, [-10.4, 2.7, EJE], 6); va(carro, 0xffd0a0, 7, [0, 2.7, 4.6], 4); va(carro, 0xffd0a0, 6, [0, 2.7, -4.6], 4); focos.pon(0xffdcb0, 44, 0, 13.2, 5.4, 15); focos.pon(0xffe2bc, 66, 10.6, 15, -5.4, 19); focos.pon(CAL, 18, 23.6, 4.3, 3.8, 15); va(fila, 0xffa552, 5, [8.6, 1.9, EJE + 1.6], 4, 1);
  if (fino) { L.pon(CAL, nivel === 'alta' ? 95 : 105, farolas[0][0], 4.9, farolas[0][1] + 0.6, { hacia: [-9, 0, 5.5] }); L.pon(CAL, 100, farolas[1][0], 4.9, farolas[1][1] + 0.4, { hacia: [10, 0, 5.8] }); if (nivel === 'alta') { L.pon(0xffc27c, 190, 0, 5.4, -2.2, { hacia: [0, 0, 4.2], cono: 0.62, borde: 0.8 }); L.pon(CAL, 85, farolas[2][0], 4.9, farolas[2][1] + 0.5); } }
  const lejos = lejania(A, escena, mats); soltar.push(lejos);
  const uV = { value: 0 }, negro = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { uV }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform float uV; void main(){ gl_FragColor=vec4(0.,0.,0.,uV); }' })); negro.frustumCulled = false; negro.renderOrder = 9999; escena.add(negro); soltar.push(negro.material);
  const camL = { position: new T.Vector3(), fov: 36 }, inv = new T.Matrix4(), mv = new T.Matrix4(), frL = new T.Frustum(), v = new T.Vector3();
  for (const n of movil) { const real = n.e.actualiza.bind(n.e); n.real = real; n.e.actualiza = () => {}; } // los lleva su grupo, con la cámara en su sistema
  const ZANCADA = ENTRADA / (LLEGA - 1.2) / COMPAS / 0.27; // el pie no patina: la zancada sale de la velocidad del trono
  const mueve = (t) => { const s = lugar(t), k = andando(t), z = ZANCADA * k; uAnda.value.set(0.02 + z, 0, 0.12 + 0.36 * k, 0.5); uSuelta.value.set(0.015 + z, 0, 0.08 + 0.32 * k, 0.5); uTercio.value.set(0.01 + z, 0, 0.05 + 0.34 * k, 0.3); uAsta.value.set(0.01 + z, 0, 0.2 * k, 0); ofrenda.forEach(({ g, u }, i) => { const [x, y, r, v2] = lleva(i, t); g.position.set(x, 0, y); g.rotation.y = r; u.value.set((OFRENDA.paso / (COMPAS * 1.7) / 0.27) * v2, 0, 0.34 * v2, 0.3); });
    fila.position.x = s; alza.position.set((0.006 + 0.02 * k) * osc(t, COMPAS), 0.018 * k * abs(osc(t, COMPAS)) - 0.004, 0); alza.rotation.z = -(0.003 + 0.007 * k) * osc(t, COMPAS); uCarga.value.set(alza.position.x, alza.position.y, 0, alza.rotation.z); (dato.cortejo ||= [0, 1, EJE])[0] = s; fila.updateMatrixWorld(true); flores.updateMatrixWorld(true);
    sigue.forEach(({ i, g, p, vela }, j) => { v.copy(p).applyMatrix4(g.matrixWorld); uP[i].set(v.x, v.y, v.z, uP[i].w); focos.brilla(i, vela ? parpadeo(t * 0.6, j * 1.7) : 1); }); uV.value = velo(t); negro.visible = uV.value > 0.002; };
  mueve(uT.value); void CICLO; void V; void cos; void min;
  return {
    fila, carro, gente: gente.length, promesas: gentes.length, portan: portan().length, lejos,
    actualiza(t, c) { dato.t = t; mueve(t); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); camL.fov = c.fov; for (const { g, real } of movil) { inv.copy(g.matrixWorld).invert(); camL.position.copy(c.position).applyMatrix4(inv); frL.setFromProjectionMatrix(M.multiplyMatrices(mv, g.matrixWorld)); real(t, camL, frL); } L.actualiza(); lejos.ve(c.position); },
  };
}
