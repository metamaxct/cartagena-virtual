// Quién está en la plaza y qué hace: los tres tronos con sus portapasos, tercios, banda, saeta y público de hoy.
import * as T from '../../vendor/three.module.js';
import { Obra } from './obra.js';
import { PELO } from './reparto.js';
import { elenco } from './elenco.js';
import { tubo, comba } from './puerto-barcos.js';
import { entorno, paseos, calleLibre } from './encuentro-entorno.js';
import { materialTalla, materialBordado, mapaDe } from './talla-textura.js';
import { OJOS_NAZARENO, OJOS_DOLOROSA, OJOS_JUAN } from './imagenes-datos.js';
import { construye, PEANA } from './encuentro-tronos.js';
import { SAETA, CICLO, toques, ejes, PASO_T, trono as V, falta, andando, tronos, enTrono, portan, tercio, blancos, ENSERES, banda, cabos, encuentro, fachadas, frenteContiguo, frenteEsquina, gentio, salida, lado, farolas, candelabros } from './encuentro-datos.js';
const { sin, cos, PI, max, min, hypot, atan2, sqrt, abs, floor, round } = Math, TAU = 2 * PI, osc = (t, w, f = 0) => sin(t * w + f);
export const COMPAS = TAU / PASO_T, PASO = COMPAS / 4.4; // el sombreador multiplica la velocidad por 4,4
const blanco = 0xeeeadf, NAZ = { tela: 0x2c1350, manto: 0x64279a, orla: 0xe9e4d6 }, NAZ_P = { tela: 0x33134a, manto: 0x6a3292, orla: 0xe9e4d6 }, DOL = { tela: blanco, manto: 0x2450b0, orla: 0x2450b0 }, JUAN = { tela: blanco, manto: 0xa01c28, orla: 0xa01c28 };
// Ropa de madrugada de abril: casi todo negro, marino, gris y pardo, y algún color suelto
const ABRIGOS = [0x15171c, 0x1b2130, 0x22252b, 0x15171c, 0x2c2f35, 0x1a2338, 0x3a3630, 0x4a4238, 0x24302c, 0x55565a, 0x15171c, 0x2a2224, 0x6f6350, 0x1b2130, 0x35404e, 0x8a7d68, 0x5a1f22, 0x2f4a3a, 0xa7a196, 0x33383f], TELAS = [0x2a2d33, 0x5a5f66, 0xb9b4a8, 0x1d2536, 0x6a2a2a, 0x3d4a5a, 0x8a8274, 0xd2cec4, 0x4a3a30, 0x2c3a33], VIVOS = [0x8f2f2a, 0x2b5a8a, 0xb58a2e, 0x3a6b4a, 0x9a4f6e, 0x27324a];
const PUEBLO = ['s_hombre', 's_joven', 's_viejo', 's_movil', 's_senora', 's_senoraB', 's_senora_movil', 's_nino', 's_brazos', 's_bolsillos', 's_mochila', 's_gorro', 's_capuchon', 's_abuela', 's_senora_brazos', 's_abraza', 's_padre', 's_nino_hombros'], ella = /senora|abuela/;
export const PALETAS = Object.fromEntries([...PUEBLO, 's_policia'].map((k) => [k, /nino/.test(k) ? VIVOS : ABRIGOS]));
const MEZCLA = ['s_hombre', 's_senoraB', 's_brazos', 's_senora', 's_bolsillos', 's_gorro', 's_senora_brazos', 's_joven', 's_movil', 's_abuela', 's_capuchon', 's_senora', 's_mochila', 's_viejo', 's_senora_movil', 's_hombre', 's_senora_brazos', 's_bolsillos', 's_senoraB', 's_brazos', 's_joven', 's_senora', 's_viejo', 's_padre', 's_senoraB', 's_gorro', 's_senora', 's_mochila', 's_abuela', 's_hombre'];
const TULIPA = [-0.235, 2.02, 0.27], PANTALLA = [0, 1.6, 0.3945], MANO = [-0.235, 1.21, 0.27];

export async function construir(ctx) {
  const { tallas, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, lod, A } = ctx, ligera = nivel === 'ligera', fino = nivel !== 'ligera', todos = [], naves = {}, uno = (l) => l[floor(rnd() * l.length * 0.9999)];
  const obra = (fn, donde) => { const o = new Obra(), g = new T.Group(); fn(o); o.meshes(mats, g); donde?.add(g); return g; }, M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  const uQuieto = { value: new T.Vector4(0.06, 0, 0.42, 0.14) }, uAnda = { value: new T.Vector4(0.06, 0, 0.42, 0.14) }, uFirme = { value: new T.Vector4(0, 0, 0, 0.12) };
  const juego = (donde, uPaso) => { const e = elenco({ tallas, escena: donde, uT, lod, rnd, uPaso, limites: { alta: [4.2, 12, 27], media: [3.6, 10, 22], ligera: [8, 20, 46] }[nivel], pueblo: (k) => PUEBLO.includes(k), seda: (k) => (PUEBLO.includes(k) ? 0.45 : 0.8), raso: (k) => /hachote|banderin|estandarte|cordon/.test(k) }); todos.push(e); return e; };
  const E = juego(escena), Eq = juego(escena, uQuieto), Ef = juego(escena, uFirme), marca = (k = 0.05) => ({ paso: PASO, fase: rnd(-0.12, 0.12), fijo: k, escala: rnd(0.985, 1.015) });
  // La mano busca un punto: hombro y codo se resuelven como un compás
  const v = Array.from({ length: 8 }, () => new T.Vector3()), q1 = new T.Quaternion(), q2 = new T.Quaternion(), M1 = new T.Matrix4(), M2 = new T.Matrix4();
  const alcanza = (a, n, l, punto) => { // punto en el sistema del padre de la figura
    const j = tallas.get(n)[0].userData.joints, [So, C, W, d, u, w, p, codo] = v; So.fromArray(j['brazo' + l]); C.fromArray(j['antebrazo' + l]); W.fromArray(j['mano' + l]); W.addScaledVector(d.copy(W).sub(C).normalize(), 0.07);
    a.g.updateMatrix(); a.raiz.updateMatrix(); a.h.torso.updateMatrix(); M1.multiplyMatrices(M2.multiplyMatrices(a.g.matrix, a.raiz.matrix), a.h.torso.matrix).invert(); p.copy(punto).applyMatrix4(M1); p.x += j.torso[0]; p.y += j.torso[1]; p.z += j.torso[2];
    const l1 = So.distanceTo(C), l2 = C.distanceTo(W); d.copy(p).sub(So); const D = max(abs(l1 - l2) + 0.02, min(l1 + l2 - 0.004, d.length())); d.normalize(); const c = max(-1, min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))); u.set(l === 'I' ? 0.5 : -0.5, -1, -0.1); u.addScaledVector(d, -u.dot(d)).normalize(); codo.copy(d).multiplyScalar(l1 * c).addScaledVector(u, l1 * sqrt(1 - c * c));
    q1.setFromUnitVectors(w.copy(C).sub(So).normalize(), u.copy(codo).normalize()); q2.setFromUnitVectors(w.copy(W).sub(C).normalize(), u.copy(d).multiplyScalar(D).sub(codo).normalize()); a.h['brazo' + l].quaternion.copy(q1); a.h['antebrazo' + l].quaternion.copy(q1).invert().multiply(q2);
  };
  const alma = (a, t, f = 0, k = 1) => { a.anda(0, 0); a.gira('torso', 0.012 * osc(t, 1.4, f), 0.05 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.04 * osc(t, 0.5, f), 0.3 * k * osc(t, 0.41, f * 2), 0); };
  const marcando = (a, t, k) => a.anda(t * COMPAS, 0.12 + 0.26 * k, 0.5); // las túnicas apenas dejan ver el paso

  // ---------- tronos ----------
  avisar('Subiendo los tronos a hombros…'); await respiro();
  // Cada imagen es una talla quieta con sus propias calidades; la flor, matas sueltas orientadas según la superficie del brazo
  const IMAGEN = { nazareno: ['nazareno', 1.08, OJOS_NAZARENO, [0.6, 0.47, 0.37]], dolorosa: ['dolorosa', 1.0, OJOS_DOLOROSA, [0.72, 0.6, 0.5]], sanJuan: ['sanjuan', 1.06, OJOS_JUAN, [0.8, 0.65, 0.52]] }, giro = new T.Quaternion(), eje = new T.Vector3();
  for (const n of Object.keys(tronos)) {
    const g = new T.Group(), alza = new T.Group(); escena.add(g); g.add(alza); const e = juego(g, uAnda), ea = juego(alza, uAnda), [fig, s, ojos, piel] = IMAGEN[n], flores = {}, metal = {};
    const B = { fino, ligera, rnd, s, flor: (k, p, d, e2 = 1) => { const m = ligera ? 1.35 : 1.04; Q.setFromUnitVectors(Y, eje.set(...d).normalize()).multiply(giro.setFromAxisAngle(Y, rnd(0, TAU))); (flores[k] ||= []).push(new T.Matrix4().compose(P.set(...p), Q, S.setScalar(e2 * m * rnd(0.88, 1.12)))); }, pon2: (m, k, x, y, z, yaw, w, h = w) => ((metal[m] ||= {})[k] ||= []).push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, yaw), S.set(w, h, w))) };
    Obra.sencilla = ligera; try { obra((O) => { B.O = O; construye[n](B); }, alza); } finally { Obra.sencilla = false; }
    const lim = (l) => (ligera ? l.map((x) => x * 0.6) : l); for (const [k, l] of Object.entries(flores)) ea.repetir('flor_' + k, l, mats.petalo, { alta: [3.4, 9], media: [2.4, 7], ligera: [0.8, 4] }[nivel], { radio: 0.12, sombra: false }); for (const [m, o] of Object.entries(metal)) for (const [k, l] of Object.entries(o)) ea.repetir(k, l, mats[m], lim([6, 17]), { radio: 0.6 });
    const im = new T.Group(), figura = (niveles, mat) => { const lo = new T.LOD(); soltar.push(mat); niveles.forEach((q, i) => { const m = new T.Mesh(q, mat); m.castShadow = m.receiveShadow = true; lo.addLevel(m, [0, ...(ligera ? [9, 30] : nivel === 'alta' ? [6, 15, 40] : [4, 12, 34])][i], 0.06); }); im.add(lo); }; im.position.y = PEANA; im.scale.setScalar(s); alza.add(im);
    const [ropa, cara] = await Promise.all(['', '-cara'].map((k) => mapaDe(`./assets/dioramas/tripo-${fig}${k}${ligera ? '-ligera' : ''}.webp`))); soltar.push(ropa, cara);
    figura(tallas.get('i_' + fig), materialTalla(ropa, { cuello: 9, morado: +(fig !== 'sanjuan'), deFrente: true, piel, key: 'talla_' + fig })); figura(tallas.get(`i_${fig}cara`), materialTalla(cara, { cuello: 0, ojos, env: 0.5, cristal: 0.4, deFrente: true, piel, key: 'cara_' + fig }));
    // Portapasos: la mitad de cada lado carga sobre el hombro que mira al centro
    const color2 = { nazareno: NAZ_P, dolorosa: DOL, sanJuan: JUAN }[n];
    portan.forEach(([x, z], i) => { const costado = abs(x) > V.w / 2, k = x > 0 ? ['s_portaD', 's_portaD2', 's_portaD3'][(i * 5 + floor(i / 6)) % 3] : n === 'dolorosa' && i % 3 === 1 ? 's_portaV' : ['s_portaI', 's_portaI', 's_portaI2'][(i + floor(i / 6)) % 3]; e.pon(k, x, 0, z, costado ? 0 : rnd(-0.03, 0.03), { ...marca(0.1), c: color2 }); });
    naves[n] = { n, g, alza, e, ea, im };
  }
  const N = naves.nazareno;
  // Banda tras el Nazareno: los tambores se mueven golpe a golpe
  banda.forEach(({ x, z, que }, i) => { const k = 's_' + que, pct = que !== 'corneta'; if (pct && (fino || i % 2)) N.e.entra(k, { ...NAZ_P, piel: [0xd9a27a, 0xc28459, 0xe2b18c][i % 3], pelo: PELO[i % 5] }, (a, t) => { marcando(a, t, andando(t)); a.gira('torso', 0.02, 0.02 * osc(t, COMPAS), 0); a.gira('cabeza', 0.05, 0.08 * osc(t, 0.4, i), 0); golpe(a, t, que, i); }, [x, 0, z, 0], 0.985 + 0.01 * (i % 3)); else N.e.pon(k, x, 0, z, 0, { ...marca(), c: NAZ_P }); });
  for (const [n, x, z] of cabos) naves[n].e.entra('s_cabo', { ...{ nazareno: NAZ, dolorosa: DOL, sanJuan: JUAN }[n], piel: 0xcf946a, pelo: 0xb8b2a6 }, (a, t) => { marcando(a, t, andando(t)); const k = 0.5 + 0.5 * osc(t, COMPAS); a.gira('torso', 0.02, 0.06 * osc(t, COMPAS / 2), 0); a.gira('brazoD', -0.16 * k, 0, -0.1 * k); a.gira('antebrazoD', -0.22 * k, 0, 0); a.gira('cabeza', -0.12, 0.12 * osc(t, 0.5, x), 0); }, [x, 0, z, PI]);

  // ---------- tercios ----------
  avisar('Forman los tercios…'); await respiro();
  const luces = [], cirios = [], cera = (k, [x, z, giro], c, l) => { const m = marca(0.02); Eq.pon(k, x, 0, z, giro, { ...m, c, fijo: 0 }); l.push(new T.Matrix4().compose(P.set(x, 0, z), Q.setFromAxisAngle(Y, giro), S.setScalar(m.escala)).multiply(M.makeTranslation(...TULIPA))); };
  for (const p of tercio.hachotes) cera('s_hachote', p, NAZ, luces); for (const p of blancos.hachotes) cera('s_hachotecapa', p, DOL, cirios);
  // Paños bordados: cuelgan de la barra con unas ondas suaves, siempre hacia delante. Quien lleva la vara va firme (Ef): si se balancea, la vara atraviesa la tela
  const lamina = await mapaDe(`./assets/dioramas/encuentro-enseres${ligera ? '-ligera' : ''}.webp`), bordado = { liso: materialBordado(lamina, { reverso: '.020,.007,.032', key: 'L' }), ondea: materialBordado(lamina, { reverso: '.030,.010,.050', uT, key: 'O' }), calado: materialBordado(lamina, { uT, key: 'C' }) }; soltar.push(lamina, ...Object.values(bordado));
  const pano = (casilla, mat, ancho, [x, z, giro], y, fuera) => {
    const [cx, cy, cw, ch] = ENSERES[casilla], alto = (ancho * ch) / cw, n = fino ? 20 : 8, p = [], uv = [], cae = [], idx = [], nn = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n; p.push((u - 0.5) * ancho, -v * alto, 0.013 * v * sin(u * 19 + 1)); nn.push(0, 0, 1); uv.push((cx + 1 + u * (cw - 2)) / ENSERES.lado, (cy + 1 + v * (ch - 2)) / ENSERES.lado); cae.push(u * ancho * 2, v); if (i < n && j < n) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('aUv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aCae', new T.Float32BufferAttribute(cae, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, mat); m.position.set(x + sin(giro) * fuera, y, z + cos(giro) * fuera); m.rotation.y = giro; m.castShadow = mat === bordado.ondea; m.receiveShadow = true; escena.add(m); return m;
  };
  tercio.banderines.forEach(([x, z, g], i) => { Ef.pon('s_banderin', x, 0, z, g, { ...marca(0), escala: 1, c: NAZ }); pano('g' + i, bordado.liso, 1.04, [x, z, g], 1.034, 0.352); });
  const insignia = (casilla, mat, [x, z, giro], cordones, c, v = '') => {
    Ef.pon('s_estandarte' + v, x, 0, z, giro, { ...marca(0), escala: 1, c }); pano(casilla, mat, 1.06, [x, z, giro], 2.852, 0.36);
    const en = (a, y, b) => [x + sin(giro) * b + cos(giro) * a, y, z + cos(giro) * b - sin(giro) * a]; for (const s of [-1, 1]) obra((O) => tubo(O, 'oros', comba(en(0, 3.03, 0.31), en(0.55 * s, 2.87, 0.31), 0.05, fino ? 9 : 5), 0.007, 5), escena);
    cordones.forEach(([cx, cz, cg], i) => { Eq.pon('s_cordon' + v, cx, 0, cz, cg, { ...marca(0), escala: 1, c }); const q = [cx + MANO[0] * cos(cg) + MANO[2] * sin(cg), MANO[1], cz - MANO[0] * sin(cg) + MANO[2] * cos(cg)], a = en(0.59 * Math.sign((cx - x) * cos(giro) - (cz - z) * sin(giro)), 2.84, 0.31); obra((O) => { tubo(O, 'oros', comba(a, q, 0.3, fino ? 14 : 6), 0.0095, 5); tubo(O, 'oros', [q, [q[0], q[1] - 0.28, q[2]], [q[0], q[1] - 0.44, q[2]]], (k2) => 0.012 + 0.018 * k2, 6); }, escena); });
  };
  insignia('estandarte', bordado.ondea, tercio.estandarte, tercio.cordones, NAZ); insignia('sudario', bordado.calado, blancos.sudario, blancos.cordones, DOL, 'V');
  for (const [d, f] of [[25.6, 1.3], [25.6, -1.3], [27.4, 1.3], [27.4, -1.3]]) { const [x, z, g] = lado(salida, d, f); Eq.pon('s_romano', x, 0, z, g, { ...marca(0.05), c: { tela: 0x7c1a20, manto: 0x961c22, orla: 0xe0ac48 } }); }
  const lote = (geo, mat, lista) => { const m = new T.InstancedMesh(geo, mat, lista.length); lista.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; m.castShadow = false; escena.add(m); return m; }, molde = (fn) => obra(fn).children[0].geometry;
  // Tulipa facetada con su tubo encendido, y la vela opaca de los hachotes de la Virgen
  lote(molde((O) => O.lathe('hachoteE', 0, -0.03, 0, [[0.03, 0], [0.047, 0.03], [0.043, 0.1], [0.052, 0.26], [0.058, 0.32], [0.05, 0.35]], 8)), mats.hachoteE, luces); lote(molde((O) => O.lathe('hachoteE', 0, -0.02, 0, [[0.03, 0], [0.052, 0.05], [0.058, 0.14], [0.05, 0.23], [0.036, 0.29], [0.05, 0.335]], fino ? 12 : 7)), mats.hachoteE, cirios);

  // ---------- público ----------
  avisar('Se llena la plaza…'); await respiro();
  const gente = gentio(rnd, { alta: 2200, media: 1450, ligera: 760 }[nivel], { alta: 1, media: 1.15, ligera: 1.4 }[nivel]), pantallas = [], mira = (x, z) => { const [a, b] = tronos.nazareno.en(1), [c, d] = tronos.dolorosa.en(1), k = hypot(x - a, z - b) < hypot(x - c, z - d) ? [a, b] : [c, d], m = rnd() < 0.6 ? encuentro : k; return [m[0] + rnd(-1.5, 1.5), m[1] + rnd(-1.5, 1.5)]; };
  const tipo = (i) => MEZCLA[(i * 7 + floor(rnd() * 5)) % MEZCLA.length], Ep = juego(A.capa.g), Epf = juego(A.capa.g, uFirme);
  const espectador = (k, x, y, z, m, { giro = atan2(m[0] - x, m[1] - z) + rnd(-0.12, 0.12), capa } = {}) => {
    const graba = /movil/.test(k), firme = graba || k === 's_padre' || k === 's_abraza', s = rnd(0.93, 1.05) * (ella.test(k) ? 0.94 : 1); (capa ? (firme ? Epf : Ep) : firme ? Ef : E).pon(k, x, y, z, giro, firme ? { fijo: 0.05, escala: s } : { mira: m, escala: s });
    if (k === 's_padre') (capa ? Epf : Ef).pon('s_nino_hombros', x - sin(giro) * 0.11 * s, y + 0.93 * s, z - cos(giro) * 0.11 * s, giro, { fijo: 0.12, escala: s });
    if (graba && !capa) pantallas.push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, giro), S.setScalar(s)).multiply(M.makeTranslation(...PANTALLA)));
  };
  // Parejas: quien abraza tiene a la otra persona pegada a su izquierda
  const suelto = new Set(gente.keys()), giros = (d) => atan2(sin(d), cos(d)), pareja = new Map(); for (let i = 3; i < gente.length; i += 9) { if (!suelto.has(i)) continue; const [x, z] = gente[i]; for (let j = max(0, i - 60); j < min(gente.length, i + 60); j++) { const dx = gente[j][0] - x, dz = gente[j][1] - z, d = hypot(dx, dz); if (j === i || !suelto.has(j) || d > 0.62) continue; const g = atan2(-dz, dx); if (abs(giros(g - atan2(encuentro[0] - x, encuentro[1] - z))) < 0.4) { pareja.set(i, g); pareja.set(j, null); suelto.delete(i); suelto.delete(j); break; } } }
  const cortejo = [tronos.nazareno.en(0), tronos.dolorosa.en(0), ...tercio.hachotes];
  gente.forEach(([x, z], i) => { if (pareja.has(i)) { const g = pareja.get(i); return espectador(g === null ? ['s_senora', 's_senoraB', 's_senora_brazos'][i % 3] : 's_abraza', x, 0, z, mira(x, z), g === null ? {} : { giro: g }); } const delante = cortejo.some(([a, b]) => hypot(a - x, b - z) < 4.4); let k = i % 211 === 40 ? 's_policia' : delante && rnd() < 0.2 ? 's_nino' : tipo(i); if (!delante && k === 's_nino') k = 's_senora'; if (delante && k === 's_padre') k = 's_brazos'; espectador(k, x, 0, z, mira(x, z)); });
  // Balcones: corridos los del palacio, y los de las casas vecinas
  const asoma = (x, y, z, i, op) => { let k = tipo(i); if (/padre|abraza|mochila|gorro/.test(k)) k = ['s_senora', 's_hombre', 's_senora_brazos', 's_brazos'][i % 4]; espectador(k, x, y, z, [encuentro[0] + rnd(-2, 2), encuentro[1] + rnd(-2, 2)], op); }, medio = { alta: 1, media: 0.7, ligera: 0.4 }[nivel];
  for (const [f, a, b] of ['plaza', 'diego'].map((f) => { const e = ejes(f); return [f, e[0] - 0.75, e.at(-1) + 0.75]; })) { const n = round(((b - a) / 0.56) * medio); for (let i = 0; i <= n; i++) { const [x, z] = fachadas[f].p(a + ((b - a) * i) / n + rnd(-0.08, 0.08), 0.52 + rnd(-0.06, 0.06)); asoma(x, 5.3, z, i * 3 + 1); } }
  const casa = (f, vanos, pisos, y, ancho, fuera, capa) => { const c = cos(f.giro), s = sin(f.giro), o = f.u[0] * c - f.u[1] * s > 0 ? f.a : f.b; for (let p = 0; p < pisos; p++) for (const i of vanos.l) { if (rnd() > 0.78 * (0.5 + medio / 2)) continue; const n = 1 + floor(rnd() * vanos.n * 0.999); for (let j = 0; j < n; j++) { const t = ((i + 0.5) * f.L) / vanos.de + (n > 1 ? (j / (n - 1) - 0.5) * ancho : 0) + rnd(-0.05, 0.05); asoma(o[0] + c * t + s * fuera, y(p), o[1] - s * t + c * fuera, i * 5 + p * 3 + j, { capa }); } } };
  casa(frenteContiguo, { de: 6, l: [0, 1, 2, 3, 4, 5], n: 2 }, 3, (p) => 4 + p * 3.1, 0.62, 0.2, false);
  for (const [f, de, l] of [['diego', 6, [2, 5]], ['diego2', 4, [1]], ['alto', 8, [0, 3, 6]]]) casa(frenteEsquina[f], { de, l, n: 4 }, 6, (p) => 3.68 + p * 2.95, frenteEsquina[f].L / de - 1, 0.68, true);
  lote(molde((O) => O.quad('movilE', [0.071, -0.033, 0], [-0.071, -0.033, 0], [-0.071, 0.033, 0], [0.071, 0.033, 0])), mats.movilE, pantallas);
  // La saeta se canta desde el mirador abierto de la esquina
  { const f = fachadas.torre, [x, z] = f.p(f.L / 2, 0.52); E.entra('s_saeta', { piel: 0xd9a27a, pelo: 0x1d1410, mujer: 1, tela: 0x15131a, manto: 0x15131a }, (a, t) => { const u = ((t % CICLO) - (CICLO - SAETA)) / 25.9, k = u > 0 && u < 1 ? min(1, 5 * u, 5 * (1 - u)) * (0.75 + 0.25 * osc(t, 0.9)) : 0; a.anda(0, 0); a.gira('torso', -0.05 * k + 0.012 * osc(t, 1.4), 0.05 * osc(t, 0.5), 0); a.gira('cabeza', -0.14 * k + 0.05 * osc(t, 1.1) * k, 0.1 * osc(t, 0.37), 0.03 * osc(t, 0.6)); a.gira('brazoI', -0.3 * k, 0, 0.16 * k); a.gira('antebrazoI', 0.12 * k * osc(t, 1.7), 0, 0); }, [x, 5.42, z, atan2(encuentro[0] - x, encuentro[1] - z)], 0.97); }
  const viste = (k, a) => { if (a.c) return a.c; const p = PALETAS[k]; if (p) { const m = uno(p), t = uno(TELAS); return { tela: t, manto: m, orla: t }; } return null; };
  for (const e of todos) e.reparte(viste);

  // ---------- luz de la plaza ----------
  const LUZ = 0xffd0a2, focos = [], foco = (hex, f, r, p, donde = escena) => { const l = new T.PointLight(hex, f, r, 2); l.position.set(...p); donde.add(l); return l; };
  // Farola con sombra: un cono muy abierto que mira al suelo
  const farola = (x, z, f, y = 4.6) => { const l = new T.SpotLight(LUZ, f, 0, 1.22, 1, 2); l.position.set(x, y, z); l.target.position.set(x, 0, z); l.castShadow = true; l.shadow.mapSize.setScalar(nivel === 'alta' ? 2048 : 1024); l.shadow.camera.near = 0.9; l.shadow.camera.far = 30; l.shadow.bias = -0.0022; l.shadow.normalBias = 0.055; l.shadow.radius = 3; l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; escena.add(l, l.target); focos.push(l); return l; };
  const alza = (n, l) => l.forEach(([hex, f, p]) => foco(hex, f, 11, p, naves[n].g)), F = farolas;
  if (nivel === 'alta') { farola(F[0][0], F[0][1], 210); farola(F[1][0], F[1][1], 200); farola(F[4][0], F[4][1], 190); for (const i of [2, 3, 5, 6, 7, 8]) foco(LUZ, 70, 34, [F[i][0], 4.5, F[i][1]]); foco(LUZ, 34, 20, [candelabros[0][0], 3.4, candelabros[0][1]]); }
  else if (fino) { farola(F[0][0], F[0][1], 230); farola(F[1][0], F[1][1], 220); foco(LUZ, 80, 34, [F[4][0], 4.5, F[4][1]]); foco(LUZ, 80, 34, [F[2][0], 4.5, F[2][1]]); foco(LUZ, 80, 34, [F[3][0], 4.5, F[3][1]]); foco(LUZ, 80, 34, [F[8][0], 4.5, F[8][1]]); }
  else { foco(LUZ, 120, 40, [-5, 5.4, 1]); foco(LUZ, 90, 34, [10, 5.4, -2]); }
  if (fino) { alza('nazareno', [[0xffd2a0, 9, [0.5, 4.5, 2.3]], [0xffd2a0, 5, [-0.4, 4.4, -2.4]]]); alza('dolorosa', [[0xffe0bc, 3.6, [0.5, 4.3, 2.4]], [0xffd2a0, 5, [0, 4.6, -2.6]]]); alza('sanJuan', [[0xffd2a0, 5.5, [0.5, 4.5, 2.3]], [0xffd2a0, 5, [-0.4, 4.4, -2.4]]]); } else foco(0xffd2a0, 22, 14, [1.2, 5.6, -5.4]);
  // Lo que se ve más allá del tablero, con su gente
  const ciudad = entorno({ nivel, mats }); escena.add(ciudad.g); soltar.push(ciudad); const El = juego(ciudad.g); let n2 = 0;
  for (const { r, a } of paseos) for (let i = 1; i < r.length; i++) { const [p, q] = [r[i - 1], r[i]], L = hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; for (let j = 0; j < L * a * 0.55 * medio; j++) { const t = rnd(0, L), f = rnd(-a, a), x = p[0] + u[0] * t - u[1] * f, z = p[1] + u[1] * t + u[0] * f; if (!calleLibre(x, z)) continue; El.pon(['s_hombre', 's_senora', 's_brazos', 's_senoraB', 's_bolsillos', 's_gorro'][n2++ % 6], x, 0, z, 0, { mira: [encuentro[0] + rnd(-9, 9), encuentro[1] + rnd(-9, 9)], giro: atan2(encuentro[0] - x, encuentro[1] - z) + rnd(-0.7, 0.7) }); } }
  El.reparte(viste); for (const b of El.bandadas) for (const m of b.mallas) m.castShadow = false;
  let turno = 0;

  const camL = { position: new T.Vector3(), fov: 36 }, inv = new T.Matrix4(), mv = new T.Matrix4(), frL = new T.Frustum();
  return {
    todos, naves, ciudad, gente: gente.length, E, Eq,
    actualiza(t, c, frustum) {
      const k = andando(t); uAnda.value.set(0.06 + 0.34 * k, 0, 0.42 + 0.3 * k, 0.14); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); camL.fov = c.fov; const s = falta(t);
      for (const n of Object.values(naves)) { const [x, z] = tronos[n.n].en(s); n.g.position.set(x, 0, z); n.g.rotation.y = tronos[n.n].giro; n.alza.position.set(0.014 * osc(t, COMPAS), 0.012 * abs(osc(t, COMPAS)) - 0.006, 0); n.alza.rotation.z = -0.007 * osc(t, COMPAS); ctx.dato[n.n][0] = x; ctx.dato[n.n][2] = z; if (n.n === 'nazareno') { const [a, b] = enTrono('nazareno', s, 0, -8.4); ctx.dato.banda[0] = a; ctx.dato.banda[2] = b; } n.g.updateMatrixWorld(true); inv.copy(n.g.matrixWorld).invert(); camL.position.copy(c.position).applyMatrix4(inv); frL.setFromProjectionMatrix(M.multiplyMatrices(mv, n.g.matrixWorld)); n.e.actualiza(t, camL, frL); n.ea.actualiza(t, camL, frL); }
      for (const e of [E, Eq, Ef]) e.actualiza(t, c, frustum); if (A.capa.g.visible) for (const e of [Ep, Epf]) e.actualiza(t, c, frustum);
      if (ciudad.ve(c.position) > 0) El.actualiza(t, c, frustum);
      if (focos.length) focos[turno++ % focos.length].shadow.needsUpdate = true; // una farola por cuadro: la gente apenas se mueve
    },
  };
}
function golpe(a, t, que, i) { const u = (((t / PASO_T) % 1) + 1) % 1, l = toques[que]; if (!l) return; let cerca = 1, cual = 0; l.forEach((q, j) => { let d = abs(u - q); d = min(d, 1 - d); if (d < cerca) { cerca = d; cual = j; } }); const alza = min(1, cerca / 0.07), I = cual % 2 === 0, v = que === 'bombo' ? 0.3 : 0.2; if (que === 'bombo') { a.gira('brazoI', 0, 0, v * alza); a.gira('brazoD', 0, 0, -v * alza); } else { a.gira('antebrazoI', -(I ? alza : 0.9) * v, 0, 0); a.gira('antebrazoD', -(I ? 0.9 : alza) * v, 0, 0); } void i; }
void PEANA; void cos;
