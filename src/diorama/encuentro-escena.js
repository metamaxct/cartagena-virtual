// Quién está en la plaza y qué hace: los tres tronos con sus portapasos, tercios, banda, saeta y público de hoy.
import * as T from '../../vendor/three.module.js';
import { Obra } from './obra.js';
import { PELO } from './reparto.js';
import { elenco } from './elenco.js';
import { tubo, comba } from './puerto-barcos.js';
import { opciones } from './encuentro-figuras.js';
import { construye, cruzDe, potencias, PEANA } from './encuentro-tronos.js';
import { SAETA, CICLO, toques, ejes, PASO_T, trono as V, falta, andando, tronos, enTrono, portan, tercio, blancos, banda, cabos, encuentro, fachadas, frenteMuram, gentio, salida, lado } from './encuentro-datos.js';
const { sin, cos, PI, max, min, hypot, atan2, sqrt, abs, floor, round } = Math, TAU = 2 * PI, osc = (t, w, f = 0) => sin(t * w + f);
export const COMPAS = TAU / PASO_T, PASO = COMPAS / 4.4; // el sombreador multiplica la velocidad por 4,4
const blanco = 0xeeeadf, NAZ = { tela: 0x43175a, manto: 0x5c2484, orla: 0xe9e4d6 }, NAZ_P = { tela: 0x33134a, manto: 0x6a3292, orla: 0xe9e4d6 }, DOL = { tela: blanco, manto: 0x2450b0, orla: 0x2450b0 }, JUAN = { tela: blanco, manto: 0xa01c28, orla: 0xa01c28 };
const ABRIGOS = [0x27324a, 0x4a2c28, 0x2f4238, 0x5b5148, 0x20242c, 0x7a2f2f, 0x8a7a62, 0x3c4d66, 0x6b3a4e, 0x44484f, 0xa08a5c, 0x355a66], TELAS = [0x8a3a2e, 0x3a5a7a, 0xc9b48c, 0x5a6e4a, 0x7a2f4f, 0xb8bcc2, 0xc08a34, 0x2f3b5a, 0xd8d2c4, 0x4a7a78];
export const PALETAS = Object.fromEntries(['s_hombre', 's_joven', 's_viejo', 's_movil', 's_senora', 's_senoraB', 's_senora_movil', 's_nino', 's_policia'].map((k) => [k, k === 's_nino' ? [0xc0392b, 0x2e6da4, 0xd9a02e, 0x3f8f5a, 0xc75b8a] : ABRIGOS]));
const MEZCLA = ['s_hombre', 's_senoraB', 's_joven', 's_senora', 's_movil', 's_hombre', 's_senora', 's_viejo', 's_senora_movil', 's_nino', 's_senoraB', 's_hombre', 's_joven', 's_senora', 's_viejo', 's_senoraB', 's_movil', 's_hombre'];
const TULIPA = [-0.235, 2.02, 0.27], PANTALLA = [0, 1.6, 0.3945], MANO = [-0.17, 1.47, 0.29];

export async function construir(ctx) {
  const { tallas, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, lod, A } = ctx, ligera = nivel === 'ligera', fino = nivel !== 'ligera', todos = [], naves = {}, uno = (l) => l[floor(rnd() * l.length * 0.9999)];
  const obra = (fn, donde) => { const o = new Obra(), g = new T.Group(); fn(o); o.meshes(mats, g); donde?.add(g); return g; }, M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  const uQuieto = { value: new T.Vector4(0.06, 0, 0.42, 0.14) }, uAnda = { value: new T.Vector4(0.06, 0, 0.42, 0.14) }, uFirme = { value: new T.Vector4(0, 0, 0, 0.12) };
  const juego = (donde, uPaso) => { const e = elenco({ tallas, escena: donde, uT, lod, rnd, uPaso, limites: [4.6, 15] }); todos.push(e); return e; };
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
  const IMAGEN = { nazareno: ['s_jesus', 1.08, { piel: 0xb98260, pelo: 0x21130d, tela: 0x4a1766, manto: 0x4a1766, orla: 0xe0ac48 }], dolorosa: ['s_dolorosa', 1.0, { piel: 0xe3bfa4, pelo: 0x2a1a12, tela: 0x6e1020, manto: 0x1b3a96, orla: 0xe0ac48, mujer: 0.6 }], sanJuan: ['s_sanjuan', 1.06, { piel: 0xcf9f80, pelo: 0x35200f, tela: 0xefe6d2, manto: 0x7c1420, orla: 0xe0ac48 }] };
  for (const n of Object.keys(tronos)) {
    const g = new T.Group(), alza = new T.Group(); escena.add(g); g.add(alza); const e = juego(g, uAnda), ea = juego(alza, uAnda), [fig, s, color] = IMAGEN[n], flores = { r: [], c: [], b: [] }, metal = {}, c = cruzDe(s);
    const B = { fino, rnd, s, cruz: c, palma: [0.215 * s, PEANA + 1.16 * s, 0.42 * s], ramo: (k, x, y, z, e2 = 1) => { if (ligera && flores[k].length && rnd() < 0.22) return; flores[k].push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, rnd(0, TAU)), S.setScalar(e2 * (ligera ? 1.08 : 1)))); }, pon2: (m, k, x, y, z, yaw, w, h = w) => ((metal[m] ||= {})[k] ||= []).push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, yaw), S.set(w, h, w))) };
    Obra.sencilla = ligera; try { obra((O) => { B.O = O; construye[n](B); if (n === 'nazareno') potencias(O, PEANA + 1.68 * s, 0.02); }, alza); } finally { Obra.sencilla = false; }
    const lim = (l) => (ligera ? l.map((x) => x * 0.6) : l); for (const [k, l] of Object.entries(flores)) ea.repetir('s_ramo_' + k, l, mats.libre, lim([4.4, 17]), { radio: 0.3 }); for (const [m, o] of Object.entries(metal)) for (const [k, l] of Object.entries(o)) ea.repetir(k, l, mats[m], lim([6, 17]), { radio: 0.6 });
    const mano = new T.Vector3(), en = (o, u, w) => mano.set(...[0, 1, 2].map((i) => c.p[i] + c.f[i] * u + c.d[i] * w));
    const im = ea.entra(fig, { ...color, opciones: opciones[fig] }, (a) => { a.anda(0, 0); if (n === 'nazareno') { a.gira('cabeza', 0.16, -0.1, 0.06); alcanza(a, fig, 'I', en(0, 0.4, 0)); alcanza(a, fig, 'D', en(0, c.x, 0.34)); } else a.gira('cabeza', n === 'dolorosa' ? 0.12 : -0.02, n === 'dolorosa' ? -0.1 : 0.15, 0); }, [0, PEANA, 0, 0], s);
    // Portapasos: la mitad de cada lado carga sobre el hombro que mira al centro
    const color2 = { nazareno: NAZ_P, dolorosa: DOL, sanJuan: JUAN }[n];
    portan.forEach(([x, z], i) => { const costado = abs(x) > V.w / 2, k = x > 0 ? 's_portaD' : n === 'dolorosa' && i % 3 === 1 ? 's_portaV' : 's_portaI'; e.pon(k, x, 0, z, costado ? 0 : rnd(-0.03, 0.03), { ...marca(0.1), c: color2 }); });
    naves[n] = { n, g, alza, e, ea, im };
  }
  const N = naves.nazareno;
  // Banda tras el Nazareno: los tambores se mueven golpe a golpe
  banda.forEach(({ x, z, que }, i) => { const k = 's_' + que, pct = que !== 'corneta'; if (pct && (fino || i % 2)) N.e.entra(k, { ...NAZ_P, piel: [0xd9a27a, 0xc28459, 0xe2b18c][i % 3], pelo: PELO[i % 5] }, (a, t) => { marcando(a, t, andando(t)); a.gira('torso', 0.02, 0.02 * osc(t, COMPAS), 0); a.gira('cabeza', 0.05, 0.08 * osc(t, 0.4, i), 0); golpe(a, t, que, i); }, [x, 0, z, 0], 0.985 + 0.01 * (i % 3)); else N.e.pon(k, x, 0, z, 0, { ...marca(), c: NAZ_P }); });
  for (const [n, x, z] of cabos) naves[n].e.entra('s_cabo', { ...{ nazareno: NAZ, dolorosa: DOL, sanJuan: JUAN }[n], piel: 0xcf946a, pelo: 0xb8b2a6 }, (a, t) => { marcando(a, t, andando(t)); const k = 0.5 + 0.5 * osc(t, COMPAS); a.gira('torso', 0.02, 0.06 * osc(t, COMPAS / 2), 0); a.gira('brazoD', -0.16 * k, 0, -0.1 * k); a.gira('antebrazoD', -0.22 * k, 0, 0); a.gira('cabeza', -0.12, 0.12 * osc(t, 0.5, x), 0); }, [x, 0, z, PI]);

  // ---------- tercios ----------
  avisar('Forman los tercios…'); await respiro();
  const luces = [], cera = (k, [x, z, giro], c) => { const m = marca(0.02); Eq.pon(k, x, 0, z, giro, { ...m, c, fijo: 0 }); luces.push(new T.Matrix4().compose(P.set(x, 0, z), Q.setFromAxisAngle(Y, giro), S.setScalar(m.escala)).multiply(M.makeTranslation(...TULIPA))); };
  for (const p of tercio.hachotes) cera('s_hachote', p, NAZ); for (const p of blancos.hachotes) cera('s_hachotecapa', p, DOL); for (const [x, z, g] of tercio.banderines) Eq.pon('s_banderin', x, 0, z, g, { ...marca(0), c: NAZ });
  const insignia = (k, mat, [x, z, giro], cordones, c) => {
    Eq.pon(k, x, 0, z, giro, { ...marca(0), escala: 1, c }); const g = obra((O) => { const X = 0.52, n = fino ? 10 : 5, y1 = 0.75, fondo = (u) => -0.75 + 0.2 * (1 - abs(2 * u - 1)); for (const s of [1]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = (a, b) => { const u = a / n, w = b / n, yy = y1 + (fondo(u) - y1) * (1 - w); return [[(u - 0.5) * 2 * X, yy, 0.02 * s], [(u - 0.5) * 2 * X, yy]]; }, q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; O.quad(mat, ...q.map((e) => e[0]), 1, 1, q.map((e) => e[1])); } for (const s of [-1, 1]) O.lathe('oros', s * 0.5, -0.92, 0.02, [[0.004, 0], [0.028, 0.02], [0.018, 0.12], [0.026, 0.15], [0.006, 0.18]], 7); }, escena); g.position.set(x + sin(giro) * 0.33, 2.1, z + cos(giro) * 0.33); g.rotation.y = giro;
    cordones.forEach(([cx, cz, cg], i) => { Eq.pon('s_cordon', cx, 0, cz, cg, { ...marca(0), escala: 1, c }); const q = [cx + MANO[0] * cos(cg) + MANO[2] * sin(cg), MANO[1], cz - MANO[0] * sin(cg) + MANO[2] * cos(cg)], s = i ? -1 : 1, a = [x + sin(giro) * 0.31 + cos(giro) * 0.5 * s, 2.86, z + cos(giro) * 0.31 - sin(giro) * 0.5 * s]; obra((O) => { tubo(O, 'oros', comba(a, q, 0.16, fino ? 12 : 6), 0.011, 5); tubo(O, 'oros', [q, [q[0], q[1] - 0.28, q[2]], [q[0], q[1] - 0.44, q[2]]], (k2) => 0.012 + 0.018 * k2, 6); }, escena); });
  };
  insignia('s_estandarte', 'panoN', tercio.estandarte, tercio.cordones, NAZ); insignia('s_estandarte', 'panoD', blancos.sudario, blancos.cordones, { tela: blanco, manto: blanco, orla: 0x2450b0 });
  for (const [d, f] of [[25.6, 1.3], [25.6, -1.3], [27.4, 1.3], [27.4, -1.3]]) { const [x, z, g] = lado(salida, d, f); Eq.pon('s_romano', x, 0, z, g, { ...marca(0.05), c: { tela: 0x7c1a20, manto: 0x961c22, orla: 0xe0ac48 } }); }
  const lote = (geo, mat, lista) => { const m = new T.InstancedMesh(geo, mat, lista.length); lista.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; m.castShadow = false; escena.add(m); return m; }, molde = (fn) => obra(fn).children[0].geometry;
  lote(molde((O) => O.lathe('hachoteE', 0, -0.02, 0, [[0.03, 0], [0.052, 0.05], [0.058, 0.14], [0.05, 0.23], [0.036, 0.29], [0.05, 0.335]], fino ? 12 : 7)), mats.hachoteE, luces);

  // ---------- público ----------
  avisar('Se llena la plaza…'); await respiro();
  const gente = gentio(rnd, { alta: 560, media: 400, ligera: 230 }[nivel]), pantallas = [], mira = (x, z) => { const [a, b] = tronos.nazareno.en(1), [c, d] = tronos.dolorosa.en(1), k = hypot(x - a, z - b) < hypot(x - c, z - d) ? [a, b] : [c, d], m = rnd() < 0.6 ? encuentro : k; return [m[0] + rnd(-1.5, 1.5), m[1] + rnd(-1.5, 1.5)]; };
  const espectador = (k, x, y, z, m) => { const giro = atan2(m[0] - x, m[1] - z) + rnd(-0.12, 0.12), graba = /movil/.test(k), s = rnd(0.95, 1.05) * (/senora/.test(k) ? 0.95 : 1); (graba ? Ef : E).pon(k, x, y, z, giro, graba ? { fijo: 0, escala: s } : { mira: m, escala: s }); if (graba) pantallas.push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, giro), S.setScalar(s)).multiply(M.makeTranslation(...PANTALLA))); };
  gente.forEach(([x, z], i) => espectador(i % 97 === 40 ? 's_policia' : MEZCLA[(i * 7 + floor(rnd() * 3)) % MEZCLA.length], x, 0, z, mira(x, z)));
  // Balcones corridos del palacio
  for (const [f, a, b, n] of [['plaza', 13], ['diego', 8]].map(([f, n]) => { const e = ejes(f); return [f, e[0] - 0.75, e.at(-1) + 0.75, n]; })) for (let i = 0; i < n; i++) { if (ligera && i % 2) continue; const [x, z] = fachadas[f].p(a + ((b - a) * i) / (n - 1) + rnd(-0.2, 0.2), 0.52); espectador(['s_senora', 's_hombre', 's_senoraB', 's_movil', 's_viejo'][i % 5], x, 5.3, z, encuentro); }
  lote(molde((O) => O.quad('movilE', [0.071, -0.033, 0], [-0.071, -0.033, 0], [-0.071, 0.033, 0], [0.071, 0.033, 0])), mats.movilE, pantallas);
  // La saeta se canta desde el mirador abierto de la esquina
  { const f = fachadas.torre, [x, z] = f.p(f.L / 2, 0.52); E.entra('s_saeta', { piel: 0xd9a27a, pelo: 0x1d1410, mujer: 1, tela: 0x15131a, manto: 0x15131a }, (a, t) => { const u = ((t % CICLO) - (CICLO - SAETA)) / 25.9, k = u > 0 && u < 1 ? min(1, 5 * u, 5 * (1 - u)) * (0.75 + 0.25 * osc(t, 0.9)) : 0; a.anda(0, 0); a.gira('torso', -0.05 * k + 0.012 * osc(t, 1.4), 0.05 * osc(t, 0.5), 0); a.gira('cabeza', -0.14 * k + 0.05 * osc(t, 1.1) * k, 0.1 * osc(t, 0.37), 0.03 * osc(t, 0.6)); a.gira('brazoI', -0.3 * k, 0, 0.16 * k); a.gira('antebrazoI', 0.12 * k * osc(t, 1.7), 0, 0); }, [x, 5.42, z, atan2(encuentro[0] - x, encuentro[1] - z)], 0.97); }
  for (const e of todos) e.reparte((k, a) => { if (a.c) return a.c; const p = PALETAS[k]; if (p) { const m = uno(p), t = uno(TELAS); return { tela: t, manto: m, orla: t }; } return null; });

  // ---------- luz de la plaza ----------
  const foco = (hex, f, r, p, donde = escena) => { const l = new T.PointLight(hex, f, r, 1.6); l.position.set(...p); donde.add(l); return l; }, fl = tronos;
  if (fino) { foco(0xffb469, 100, 32, [-8.5, 5.2, -2.6]); foco(0xffb878, 95, 30, [8, 5.4, 8]); foco(0xffb878, 80, 27, [15.2, 5.2, -14.6]); foco(0xffb070, 13, 10, [0.9, 4.6, 2.7], naves.nazareno.g); foco(0xffe6cc, 6, 10, [0.6, 4.5, 2.8], naves.dolorosa.g); foco(0xffc890, 13, 10, [0.8, 4.6, 2.7], naves.sanJuan.g); } else { foco(0xffb870, 130, 40, [-3, 6, 0]); foco(0xffc890, 70, 24, [2.2, 6, -6]); } void fl; void frenteMuram; void round; void soltar; void A;

  const camL = { position: new T.Vector3(), fov: 36 }, inv = new T.Matrix4(), mv = new T.Matrix4(), frL = new T.Frustum();
  return {
    todos, naves, gente: gente.length, E, Eq,
    actualiza(t, c, frustum) {
      const k = andando(t); uAnda.value.set(0.06 + 0.34 * k, 0, 0.42 + 0.3 * k, 0.14); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); camL.fov = c.fov; const s = falta(t);
      for (const n of Object.values(naves)) { const [x, z] = tronos[n.n].en(s); n.g.position.set(x, 0, z); n.g.rotation.y = tronos[n.n].giro; n.alza.position.set(0.014 * osc(t, COMPAS), 0.012 * abs(osc(t, COMPAS)) - 0.006, 0); n.alza.rotation.z = -0.007 * osc(t, COMPAS); ctx.dato[n.n][0] = x; ctx.dato[n.n][2] = z; if (n.n === 'nazareno') { const [a, b] = enTrono('nazareno', s, 0, -8.4); ctx.dato.banda[0] = a; ctx.dato.banda[2] = b; } n.g.updateMatrixWorld(true); inv.copy(n.g.matrixWorld).invert(); camL.position.copy(c.position).applyMatrix4(inv); frL.setFromProjectionMatrix(M.multiplyMatrices(mv, n.g.matrixWorld)); n.e.actualiza(t, camL, frL); n.ea.actualiza(t, camL, frL); }
      for (const e of [E, Eq, Ef]) e.actualiza(t, c, frustum);
    },
  };
}
function golpe(a, t, que, i) { const u = (((t / PASO_T) % 1) + 1) % 1, l = toques[que]; if (!l) return; let cerca = 1, cual = 0; l.forEach((q, j) => { let d = abs(u - q); d = min(d, 1 - d); if (d < cerca) { cerca = d; cual = j; } }); const alza = min(1, cerca / 0.07), I = cual % 2 === 0, v = que === 'bombo' ? 0.3 : 0.2; if (que === 'bombo') { a.gira('brazoI', 0, 0, v * alza); a.gira('brazoD', 0, 0, -v * alza); } else { a.gira('antebrazoI', -(I ? alza : 0.9) * v, 0, 0); a.gira('antebrazoD', -(I ? 0.9 : alza) * v, 0, 0); } void i; }
void PEANA; void cos;
