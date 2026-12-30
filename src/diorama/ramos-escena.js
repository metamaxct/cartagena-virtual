// Quién sale de Santa María de Gracia y quién lo mira: el trono sobre ruedas, los niños con palma u olivo, los personajes bíblicos, los romanos pequeños, los nazarenos que los cuidan y el público en sus sillas.
// Nadie es un retrato: niños, cofrades y vecinos son figuras inventadas.
import * as T from '../../vendor/three.module.js';
import { Obra } from './obra.js';
import { tubo, curva } from './puerto-barcos.js';
import { lamparas } from './foto-maqueta.js';
import { materialImagen } from './imagen-material.js';
import { materialBordado } from './talla-textura.js';
import { COLOR_RESUCITADO } from './resucitado-imagen-datos.js';
import { imagen } from './ramos-imagen.js';
import { construye } from './ramos-trono.js';
import { lienzoSudario, pano } from './ramos-telas.js';
import { lejania } from './resucitado-obra.js';
import { NAVE, iglesia, casas } from './resucitado-datos.js';
import { EJE, PASO_T, anda, marcha, camino, fila as tramo, velo, ninos, cuidan, escolta, sillas, gentio } from './ramos-datos.js';
const { sin, cos, PI, max, min, atan2, abs, floor } = Math, TAU = 2 * PI, H = PI / 2, osc = (t, w, f = 0) => sin(t * w + f);
export const COMPAS = TAU / PASO_T, PASO = COMPAS / 4.4, NINO = 0.7;
const BLANCO = { tela: 0xf1ede2, manto: 0xf4f1e8, orla: 0xd9a84c }, VERDE = { tela: 0xefeade, manto: 0x1f6a3c, orla: 0xd9a84c }, SANTIAGO = { tela: 0xa81a20, manto: 0xefeae0, orla: 0xd9a84c }, ROMA = { tela: 0xefe8da, manto: 0x9a1420, orla: 0xe0ac48 }, ROJO = { tela: 0xa3101c, manto: 0xa3101c, orla: 0xefeae0 };
const PERSONAJE = { ra_moises: { tela: 0xd9ccb0, manto: 0x7a3324, orla: 0xc79a45 }, ra_david: { tela: 0x24478f, manto: 0x7c1a26, orla: 0xe0ac48 }, ra_sacerdote: { tela: 0xece6d6, manto: 0x4f2a72, orla: 0xe0ac48 } };
const CLAROS = [0xc9bda2, 0x7d93ad, 0xe3ddcf, 0x36486a, 0xa9b7a0, 0xd6a9a0, 0x5c6f86, 0xf0ebe0, 0x8a6f58, 0xb9c6d2, 0xc7785e, 0x2b3346, 0xe8cf9a, 0x6f8a74, 0xb0a596, 0xd9c3c9, 0x495a4c, 0x9c3f3a], TELAS = [0x3a4a66, 0xcfc6b2, 0x2a2f3a, 0x8a94a2, 0xe6e0d2, 0x5a4a3c, 0xb59f7c, 0x6a7f99], VIVOS = [0xd0553f, 0x3f7fc0, 0xe6b63c, 0x4fa071, 0xd9799c, 0xf0e9dc];
const MEZCLA = ['s_hombre', 'w_vestido', 's_senoraB', 'w_camisa', 's_senora', 's_movil', 'w_blusa', 's_brazos', 'w_ella_movil', 's_viejo', 'w_nina', 'w_vestido2', 's_bolsillos', 'w_polo', 's_senora_brazos', 'w_abuela', 's_joven', 'w_nino', 'w_movil', 's_senora', 'w_camisa', 's_abuela', 'w_brazos', 's_senora_movil', 'w_marinera', 's_mochila', 'w_nina', 's_hombre', 'w_camiseta', 's_abraza'], ella = /senora|abuela|ella|vestido|blusa|marinera|nina|sentada/;
const PANTALLA = [0, 1.6, 0.3945], TALLO = [-0.235, 1.42, 0.27], OLIVO = [-0.115, 1.3, 0.285]; // los mismos que en scripts/escultura

// Palma rizada de procesión: un nervio largo, algo vencido, con las hojas plegadas a los lados
function palma(O, fino) {
  const L = 1.5, C = (t) => [0.0, L * t - 0.05 * t * t, -0.05 * t - 0.2 * t ** 2.6], n = fino ? 58 : 20; tubo(O, 'palmaR', curva([C(0), C(0.35), C(0.7), C(1)], fino ? 5 : 2), (t) => 0.0115 * (1 - 0.85 * t), fino ? 6 : 4);
  // Cada hoja es una tira doblada por su nervio; las normales miran hacia fuera y arriba para que la palma clara no se apague
  const l = O.lot('palmaR'), v = (p, s, c) => O.vert(l, p[0], p[1], p[2], s * 0.35, 0.45, 0.82, new T.Color(c, c, c * 0.96), 1, p[0], p[1]);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t = 0.05 + (0.93 * (i + (s > 0 ? 0.5 : 0))) / n, p = C(t), L2 = 0.4 * (0.4 + 0.6 * sin(PI * min(1, 0.24 + 0.8 * t))) * (1 - 0.4 * t), ab = 0.2 + 0.07 * sin(i * 2.4 + s), cae = 0.05 * (1 + sin(i * 1.7 + s)), m = fino ? 4 : 2, f = []; for (let j = 0; j <= m; j++) { const q = j / m, w = (fino ? 0.0105 : 0.022) * (1 - q) ** 0.6 * (0.55 + 0.45 * min(1, q * 5)), x = p[0] + s * L2 * (ab * q + 0.16 * q * q), y = p[1] + L2 * (q - 0.16 * q * q), z = p[2] + 0.012 * sin(i * 3.1 + s) - cae * q * q, k = 1.5 + 0.2 * sin(i * 5 + s) + 0.2 * q; f.push([v([x - s * w * 0.5, y + w, z], s, k * 1.06), v([x, y, z - 0.004], s, k * 0.84), v([x + s * w * 0.5, y - w, z], s, k)]); } for (let j = 0; j < m; j++) for (let r = 0; r < 2; r++) { const a = f[j][r], b = f[j][r + 1], c = f[j + 1][r + 1], d = f[j + 1][r]; l.i.push(...(s > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c])); } }
}
// Rama de olivo: tallo con cuatro ramitas y hojas estrechas, plateadas por detrás
function olivo(O, fino) {
  const hojas = (P, n, k) => { for (let i = 0; i < n; i++) { const t = (i + 0.6) / n, j = min(P.length - 2, floor(t * (P.length - 1))), f = t * (P.length - 1) - j, p = P[j].map((v, q) => v + (P[j + 1][q] - v) * f), a = i * 2.39996 + k, u = [cos(a) * 0.8, 0.62, sin(a) * 0.8], l = 0.062 + 0.016 * sin(i * 3 + k), q = p.map((v, r) => v + u[r] * l), w = [-sin(a) * 0.0085, 0, cos(a) * 0.0085], m = p.map((v, r) => v + u[r] * l * 0.5); O.quad('olivoH', p, m.map((v, r) => v + w[r]), q, m.map((v, r) => v - w[r]), 1.25 + 0.4 * abs(sin(i * 1.7 + k))); } };
  const T0 = curva([[0, -0.02, 0], [0.01, 0.14, 0.01], [-0.01, 0.3, 0.0], [0.02, 0.46, -0.03]], fino ? 4 : 2); tubo(O, 'ramaS', T0, (t) => 0.0085 * (1 - 0.7 * t), 5); hojas(T0, fino ? 26 : 10, 0);
  for (let i = 0; i < (fino ? 6 : 4); i++) { const a = i * 2.1, y = 0.07 + i * 0.05, R = curva([[0, y, 0], [0.06 * cos(a), y + 0.08, 0.06 * sin(a)], [0.12 * cos(a), y + 0.2, 0.12 * sin(a)]], fino ? 3 : 2); tubo(O, 'ramaS', R, (t) => 0.0055 * (1 - 0.6 * t), 4); hojas(R, fino ? 15 : 7, i + 1); }
}
const silla = (O) => { for (const x of [-0.19, 0.19]) { tubo(O, 'hierro', [[x, 0, 0.2], [x, 0.44, 0.18], [x, 0.45, -0.17], [x, 0.84, -0.25]], 0.011, 6); tubo(O, 'hierro', [[x, 0, -0.24], [x, 0.44, -0.12]], 0.011, 6); } O.box('sillaR', 0, 0.435, 0.0, 0.41, 0.022, 0.39, { bevel: 0.008, skip: '' }); O.box('sillaR', 0, 0.62, -0.215, 0.4, 0.17, 0.018, { bevel: 0.006, skip: '' }); };

export async function construir(X) {
  const { A, tallas, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, focos, ligera, dato, juego } = X, fino = !ligera, uno = (l) => l[floor(rnd() * l.length * 0.9999)];
  const obra = (fn, donde) => { const O = new Obra(), g = new T.Group(); Obra.sencilla = ligera; try { fn(O); O.meshes(mats, g); } finally { Obra.sencilla = false; } donde?.add(g); return g; }, M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0), giro = new T.Quaternion(), eje = new T.Vector3();
  const u4 = (...v) => ({ value: new T.Vector4(...v) }), uFirme = u4(0, 0, 0, 0.12), uNino = u4(0.03, 0, 0.3, 0.6), uAsta = u4(0, 0, 0, 0.3), uAdulto = u4(0.03, 0, 0.3, 0.4), uTrono = u4(0, 0, 0, 0);
  const marca = (k = 0.05, f = 0.14) => ({ paso: PASO, fase: rnd(-f, f), fijo: k }), sitio = (x, z, g, s = 1) => new T.Matrix4().compose(P.set(x, 0, z), Q.setFromAxisAngle(Y, g), S.setScalar(s));
  const lote = (molde, lista, donde, sombra = false) => { const g = obra(molde); for (const c of [...g.children]) { const m = new T.InstancedMesh(c.geometry, c.material, max(1, lista.length)); lista.forEach((x, i) => m.setMatrixAt(i, x)); m.count = lista.length; m.frustumCulled = false; m.castShadow = sombra; m.receiveShadow = true; donde.add(m); } };
  const E = juego(escena), Ef = juego(escena, uFirme);
  const fila = new T.Group(), carro = new T.Group(); escena.add(fila, carro); const movil = [], propio = (g, u) => { const e = juego(g, u); movil.push({ g, e }); return e; };
  const ec = propio(carro, uAdulto), ea = propio(carro, uTrono), en = propio(fila, uNino), es = propio(fila, uAsta), ev = propio(fila, uAdulto);
  // ---------- trono ----------
  avisar('Sale el trono de la Entrada en Jerusalén…'); await respiro();
  const flor = {}, metal = {}, B = { fino, ligera, rnd, s: 1, flor: (k, p, d, e2 = 1) => { const m = ligera ? 1.35 : 1.04; Q.setFromUnitVectors(Y, eje.set(...d).normalize()).multiply(giro.setFromAxisAngle(Y, rnd(0, TAU))); (flor[k] ||= []).push(new T.Matrix4().compose(P.set(...p), Q, S.setScalar(e2 * m * rnd(0.88, 1.12)))); }, pon2: (m, k, x, y, z, yaw, w, h = w) => ((metal[m] ||= {})[k] ||= []).push(new T.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, yaw), S.set(w, h, w))) };
  obra((O) => { B.O = O; construye(B); }, carro);
  for (const [k, l] of Object.entries(flor)) ea.repetir('flor_' + k, l, mats.petalo, { alta: [4.2, 10], media: [2.6, 7], ligera: [0.8, 4] }[nivel], { radio: 0.12, sombra: false }); for (const [m, o] of Object.entries(metal)) for (const [k, l] of Object.entries(o)) ea.repetir(k, l, mats[m], ligera ? [3.6, 10] : [6, 17], { radio: 0.6 });
  await imagen({ donde: carro, ea, tallas, nivel, ligera, soltar, obra, fino, palma });
  escolta.forEach(([x, z], i) => ec.pon(i % 2 ? 'ra_nazareno2' : 'ra_nazareno', x, 0, z, 0, { ...marca(0.06), escala: rnd(0.985, 1.015), c: ROJO }));
  // ---------- niños ---------- las figuras ya vienen a tamaño de niño; la estatura varía un poco
  avisar('Forman los niños…'); await respiro();
  const palmas = [], ramas = [], pone = (e, k, x, z, c, s, m = marca(0.1, 0.5)) => e.pon(k, x, 0, z, H, { ...m, escala: s, c }), enMano = (l, [a, b, c], x, z, s, w = 0) => l.push(sitio(x, z, H, s * NINO).multiply(M.makeTranslation(a, b, c)).multiply(new T.Matrix4().makeRotationY(w)).multiply(M.makeScale(1 / NINO, 1 / NINO, 1 / NINO)));
  ninos.sanjuan.forEach(([x, z], i) => { const s = rnd(0.9, 1.07); pone(es, i % 3 === 1 ? 'ra_palma2' : 'ra_palma', x, z, BLANCO, s, marca(0.02, 0.1)); enMano(palmas, TALLO, x, z, s, rnd(-0.5, 0.5)); });
  ninos.juicio.forEach(([x, z], i) => { const s = rnd(0.88, 1.05); pone(es, i % 2 ? 'ra_olivo2' : 'ra_olivo', x, z, VERDE, s, marca(0.02, 0.1)); enMano(ramas, OLIVO, x, z, s, rnd(0, TAU)); });
  ninos.santiago.forEach(([x, z], i) => { const s = rnd(0.9, 1.04); if (i % 2) { pone(es, 'ra_palma2', x, z, SANTIAGO, s, marca(0.02, 0.1)); enMano(palmas, TALLO, x, z, s); } else { pone(es, 'ra_olivo', x, z, SANTIAGO, s, marca(0.02, 0.1)); enMano(ramas, OLIVO, x, z, s, i); } });
  ninos.romanos.forEach(([x, z], i) => pone(en, i % 2 ? 'ra_romano2' : 'ra_romano', x, z, ROMA, rnd(0.92, 1.05))); ninos.personajes.forEach(([k, x, z]) => pone(k === 'ra_moises' ? es : en, k, x, z, PERSONAJE[k], 1, marca(0.03, 0.2)));
  lote((O) => palma(O, fino), palmas, fila, true); lote((O) => olivo(O, fino), ramas, fila, true);
  // Sudario blanco de San Juan, colgado de un travesaño dorado
  { const [[x, z]] = ninos.sudario, k = 0.78, px = x + TALLO[2] * k, pz = z - TALLO[0] * k * -1; pone(es, 'ra_asta', x, z, BLANCO, 1, { ...marca(0.01), fase: 0 }); const q = obra((O) => { tubo(O, 'oroT', [[-0.37, 2.17, 0], [0.37, 2.17, 0]], 0.012, 8); for (const s of [-1, 1]) O.lathe('oroT', s * 0.37, 2.145, 0, [[0, 0], [0.022, 0.025], [0, 0.05]], 8); O.lathe('oroT', 0, 2.22, 0, [[0.012, 0], [0.03, 0.025], [0.014, 0.05]], 10); O.box('oroT', 0, 2.27, 0, 0.018, 0.17, 0.013, { bevel: 0.003, skip: '' }); O.box('oroT', 0, 2.355, 0, 0.1, 0.018, 0.013, { bevel: 0.003, skip: '' }); }, fila); q.position.set(px, 0, pz); q.rotation.y = H; const mapa = lienzoSudario(), mat = materialBordado(mapa, { uT, key: 'RS' }), m = new T.Mesh(pano(0.68, fino), mat); m.position.set(px + 0.035, 2.162, pz); m.rotation.y = H; m.castShadow = m.receiveShadow = true; fila.add(m); soltar.push(mapa, mat); }
  cuidan.forEach(([x, z], i) => ev.pon(i % 2 ? 'ra_nazareno' : 'ra_nazareno2', x, 0, z, H, { ...marca(0.06), escala: rnd(0.985, 1.015), c: ROJO }));
  // La Virgen de piedra que preside el ático
  { const g = tallas.get('s_amor'), v = new T.LOD(); g.slice(0, 3).forEach((q, i) => { const m = new T.Mesh(q, mats.santoR); m.castShadow = m.receiveShadow = true; v.addLevel(m, [0, 14, 40][i], 0.06); }); v.position.set(0, iglesia.alero + 0.88, 0.56); v.scale.setScalar(1.02); escena.add(v); } void materialImagen; void COLOR_RESUCITADO;
  // ---------- público ----------
  avisar('Se llenan las sillas…'); await respiro();
  const pantallas = [], pantallasC = [], mira = (x) => [max(-2, min(16, x * 0.8 + 0.5)) + rnd(-1, 1), EJE + rnd(-0.6, 0.6)], Ep = juego(A.capa.g), Epf = juego(A.capa.g, uFirme), asientos = [], asientosC = [];
  sillas.forEach(([x, z], i) => { const s = z > EJE, g = s ? PI : 0, k = (i * 7) % 11; (s ? asientosC : asientos).push(sitio(x, z, g)); if (k === 10) return; if (k === 4 || k === 8) { const q = k === 4 ? 'w_nina' : 'w_nino'; (s ? Ep : E).pon(q, x + rnd(-0.06, 0.06), 0, z + (s ? -0.5 : 0.5), g, { mira: mira(x), escala: rnd(0.9, 1) }); return; } (s ? Ep : E).pon(i % 3 ? 'w_sentada' : 'w_sentado', x, -0.4, z + (s ? -0.06 : 0.06), g + rnd(-0.08, 0.08), { mira: mira(x), escala: rnd(0.96, 1.02) }); });
  for (const [l, d] of [[asientos, escena], [asientosC, A.capa.g]]) lote(silla, l, d, true);
  const gente = gentio(rnd, { alta: 480, media: 350, ligera: 190 }[nivel], { alta: 1, media: 1.12, ligera: 1.35 }[nivel]), espectador = (k, x, y, z, m) => { const g2 = atan2(m[0] - x, m[1] - z) + rnd(-0.12, 0.12), graba = /movil/.test(k), quieto = graba || k === 's_padre', capa = z > 8.8 && y < 1, s = rnd(0.93, 1.05) * (ella.test(k) ? 0.94 : 1); (capa ? (quieto ? Epf : Ep) : quieto ? Ef : E).pon(k, x, y, z, g2, quieto ? { fijo: 0.05, escala: s } : { mira: m, escala: s }); if (k === 's_padre') (capa ? Epf : Ef).pon('s_nino_hombros', x - sin(g2) * 0.11 * s, y + 0.93 * s, z - cos(g2) * 0.11 * s, g2, { fijo: 0.12, escala: s }); if (graba) (capa ? pantallasC : pantallas).push(sitio(x, z, g2, s).setPosition(x, y, z).multiply(M.makeTranslation(...PANTALLA))); };
  gente.forEach(([x, z], i) => espectador(i % 61 === 30 ? 's_padre' : i % 41 === 20 ? 's_nino' : MEZCLA[(i * 7 + floor(rnd() * 5)) % MEZCLA.length], x, 0, z, mira(x)));
  casas.forEach((C, i) => { const p = C.L / C.vanos; for (let f = 0; f < C.plantas; f++) for (let j = 0; j < C.vanos; j++) { if ((j === C.mirador && f < 2) || (i * 5 + j * 3 + f * 2) % 4 === 3) continue; const x = C.x + (j + 0.5) * p, y = 4.05 + f * 3.25 + 0.36, n = 1 + ((i + j + f) % 2); for (let q = 0; q < n; q++) E.pon(uno(['s_hombre', 's_senora', 'w_vestido', 'w_camisa', 's_abuela', 'w_blusa', 's_viejo']), x + (n > 1 ? (q - 0.5) * 0.66 : 0.1), y, 0.3, rnd(-0.1, 0.1), { mira: [x < 0 ? -2 : 3, EJE], escala: rnd(0.93, 0.99) }); } });
  for (const [l, d] of [[pantallas, escena], [pantallasC, A.capa.g]]) lote((O) => O.quad('movilE', [0.071, -0.033, 0], [-0.071, -0.033, 0], [-0.071, 0.033, 0], [0.071, 0.033, 0]), l, d);
  const viste = (k, a) => { if (a.c) return a.c; if (/^[sw]_/.test(k)) { const m = uno(/nin[oa]/.test(k) ? VIVOS : CLAROS), t = uno(TELAS); return { tela: t, manto: m, orla: rnd() < 0.4 ? uno(VIVOS) : t }; } return null; }; for (const e of [E, Ef, Ep, Epf, ...movil.map((n) => n.e)]) e.reparte(viste);

  // ---------- luz: de día solo se enciende la iglesia por dentro ----------
  const L = lamparas(escena, nivel), CAL = 0xffcf9c, z1 = (NAVE.z0 + NAVE.z1) / 2, uP = focos.uFocoP.value, cara = focos.pon(0xffe6c4, 7, 0, -900, 0, 3.6); focos.pon(CAL, 60, 0, 5.4, z1 + 1.6, 12); focos.pon(CAL, 44, 0, 4.2, NAVE.z0 + 2.4, 9); focos.pon(CAL, 26, 0, 7.6, z1, 10); focos.pon(CAL, 24, -2.6, 3, -3, 7); focos.pon(CAL, 24, 2.6, 3, -3, 7);
  const lejos = lejania(A, escena, mats, uT); soltar.push(lejos);
  const uV = { value: 0 }, negro = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { uV }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform float uV; void main(){ gl_FragColor=vec4(0.,0.,0.,uV); }' })); negro.frustumCulled = false; negro.renderOrder = 9999; escena.add(negro); soltar.push(negro.material);
  const camL = { position: new T.Vector3(), fov: 36 }, inv = new T.Matrix4(), mv = new T.Matrix4(), frL = new T.Frustum(), v = new T.Vector3();
  for (const n of movil) { n.real = n.e.actualiza.bind(n.e); n.e.actualiza = () => {}; } // los lleva su grupo, con la cámara en su sistema
  const ZANCADA = 0.32 / COMPAS / 0.27; // el pie no patina: la zancada sale de la velocidad
  const mueve = (t) => { const k = marcha(t), [x, z, g] = camino(anda(t)), zn = (ZANCADA * k) / NINO; uNino.value.set(0.02 + zn, 0, 0.1 + 0.3 * k, 0.6); uAsta.value.set(0.01 + zn, 0, 0.04 + 0.2 * k, 0.5); uAdulto.value.set(0.01 + ZANCADA * k, 0, 0.06 + 0.3 * k, 0.4); carro.position.set(x, 0.004 * k * osc(t, 9.1), z); carro.rotation.set(0, g, 0.0022 * k * osc(t, 5.3)); fila.position.x = tramo(t); dato.trono = [x, z, g]; carro.updateMatrixWorld(true); fila.updateMatrixWorld(true); if (cara >= 0) { v.set(-0.5, 4.3, 2.2).applyMatrix4(carro.matrixWorld); uP[cara].set(v.x, v.y, v.z, uP[cara].w); } uV.value = velo(t); negro.visible = uV.value > 0.002; };
  mueve(uT.value); void cos;
  return {
    fila, carro, gente: gente.length, lejos,
    actualiza(t, c) { dato.t = t; mueve(t); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); camL.fov = c.fov; for (const { g, real } of movil) { inv.copy(g.matrixWorld).invert(); camL.position.copy(c.position).applyMatrix4(inv); frL.setFromProjectionMatrix(M.multiplyMatrices(mv, g.matrixWorld)); real(t, camL, frL); } L.actualiza(); lejos.ve(c.position); },
  };
}
