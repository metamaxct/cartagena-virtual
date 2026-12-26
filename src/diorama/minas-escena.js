// Lo que se mueve en la mina: el cesto que se sigue, los tornos, la noria, los fuegos y la gente. Todos son adultos; nadie es un retrato.
import * as T from '../../vendor/three.module.js';
import { suave, uno, vuelta, Fuego, parpadeo } from './foto-maqueta.js';
import { Obra } from './obra.js';
import { Humo } from './humo.js';
import { tubo } from './puerto-barcos.js';
import { lin } from './batel-barcos.js';
import { C, cesto, tambor, rueda, palanca, noria, lejania } from './minas-obra.js';
import { ciclo, senda, monte, CIMA, T1, T2, T3, VIA, POZO, PINT, NIVEL, HONDO, DESAG, TORNO, NORIA, FRENTE, PIEDRA, CASA, CICLO } from './minas-datos.js';
const { sin, cos, max, min, abs, PI, floor } = Math, H = PI / 2, TAU = 2 * PI, osc = (t, w, f = 0) => sin(t * w + f);
const PIEL = [0xc08458, 0xb0764c, 0xcb9268, 0x9c6240, 0xd2a07a], PELO = [0x1c1614, 0x2a1c14, 0x18130f, 0x4a3424];
export const GOLPE = 1.5; // segundos entre golpe y golpe
// Alza del golpe: sube despacio y cae de pronto. 1 arriba
export const golpe = (t, f = 0, T0 = GOLPE) => { const u = (((t / T0 + f) % 1) + 1) % 1; return u < 0.72 ? suave(0.1, 0.72, u) : 1 - suave(0.72, 0.84, u); };

export async function construir(X) {
  const { A, E, Ec, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, focos, ligera, dato } = X, vivo = nivel !== 'ligera';
  const viste = (k, i) => { const l = [0x9a876a, 0x8a7a62, 0xa8946f, 0x7d6b56, 0x94785a, 0x857d6c], b = [0xb5a98c, 0x9c6f52, 0x7f8468]; if (/capataz/.test(k)) return { tela: 0xd9ccae, manto: 0x7a3b30, orla: 0x4a2c20 }; if (/arriero/.test(k)) return { tela: 0xb59a6c, manto: 0x5f5444, orla: 0x3a2c1c }; if (/escriba/.test(k)) return { tela: 0xe0d5ba, manto: 0xcfc09c, orla: 0x7a4a34 }; return { tela: /mujer|estria/.test(k) ? b[i % 3] : l[i % 6], manto: 0x6a5138, orla: 0x4a3a28 }; };
  let nT = 0; const tono = (k) => { const i = nT++; return { piel: PIEL[(i * 3) % 5], pelo: PELO[i % 4], ...viste(k, i), opciones: { seda: 0.03 } }; };
  const grupo = (fn, donde = escena) => { const O = new Obra(), g = new T.Group(); fn(O); O.meshes(mats, g); donde.add(g); return g; };

  // ---------- máquinas ----------
  avisar('Montando los tornos…'); await respiro();
  const fuera = grupo((O) => tambor(O, 4.6)); fuera.position.set(POZO.x, CIMA + 1.34, POZO.z);
  const dentro = new T.Group(); escena.add(dentro); dentro.position.set(PINT.x, NIVEL + TORNO.eje, PINT.z); dentro.rotation.y = H; const giraD = new T.Group(); dentro.add(giraD); grupo((O) => { tubo(O, 'madera', [[-0.62, 0, 0], [2.35, 0, 0]], 0.12, 12, C.maderaC); for (let i = 0; i < 8; i++) tubo(O, 'esparto', [[-0.2 + i * 0.055, 0, -0.001], [-0.15 + i * 0.055, 0, 0.001]], 0.146, 14, i % 2 ? C.esparto : C.espartoO); O.at(-PINT.z + TORNO.z + 0.98 > 0 ? 0 : 2.1, 0, 0, 0, () => rueda(O, 0.66, 14, false)); }, giraD);
  const plana = new T.Group(); escena.add(plana); plana.position.set(TORNO.x, NIVEL, TORNO.z); grupo((O) => { palanca(O); O.at(0, TORNO.alto, 0, 0, () => rueda(O, 0.86, 20, true)); }, plana);
  const agua = grupo((O) => noria(O)); agua.position.set(NORIA.x, NORIA.y, NORIA.z);
  // Chorro de los cangilones a la artesa
  grupo((O) => { const P = [[-9.05, -13.7], [-9.3, -13.72], [-9.55, -13.62 - 0.02]]; for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 1) / 6, q = (w) => [-8.95 - 0.55 * w, -13.28 - 0.3 * w * w]; const [a, b] = q(u), [c, d] = q(v); O.quad('agua', [a, b, NORIA.z + 0.26], [c, d, NORIA.z + 0.22], [c, d, NORIA.z - 0.22], [a, b, NORIA.z - 0.26], C.agua); O.quad('agua', [a, b, NORIA.z - 0.26], [c, d, NORIA.z - 0.22], [c, d, NORIA.z + 0.22], [a, b, NORIA.z + 0.26], C.agua); } void P; });
  // Cuerdas y cestos izados
  const cuerda = () => { const m = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1, 6), mats.esparto); m.castShadow = true; escena.add(m); return m; }, c1 = cuerda(), c2 = cuerda(), izado = () => grupo((O) => { O.at(0, 0, 0, 0, () => cesto(O), 1.7); for (const s of [-1, 1]) tubo(O, 'esparto', [[s * 0.23, 0.42, 0], [0, 0.82, 0]], 0.012, 5, C.espartoO); }), i1 = izado(), i2 = izado();
  const tende = (m, x, z, ya, yb) => { m.position.set(x, (ya + yb) / 2, z); m.scale.y = max(0.02, yb - ya); };

  // ---------- gestos ----------
  avisar('Baja la cuadrilla…'); await respiro();
  const quieto = (f, k = 1) => (a, t) => { a.anda(0, 0); a.gira('torso', 0.02 + 0.015 * osc(t, 1.3, f), 0.05 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.05 + 0.04 * osc(t, 0.5, f), 0.22 * k * osc(t, 0.31, f * 2), 0); }; let nF = 0;
  const pon = (k, x, y, z, g, fn, s = 1) => { nF++; return vivo || fn ? E.entra(k, tono(k), fn || quieto(nF * 1.7), [x, y, z, g], s) : E.pon(k, x, y, z, g, { fijo: 0.2 }); };
  const pica = (f, T0 = 1.9) => (a, t) => { const u = golpe(t, f, T0); a.anda(0, 0); a.gira('torso', 0.24 - 0.52 * u, 0.22 * u - 0.05, 0); a.gira('cabeza', 0.05 + 0.25 * u, -0.1 * u, 0); };
  const maza = (f, T0 = GOLPE) => (a, t) => { const u = golpe(t, f, T0); if (!/_maza$/.test(a.k || '')) a.anda(0, 0); a.gira('torso', 0.04 - 0.05 * u, 0, 0); a.gira('brazoD', 0.42 - 0.75 * u, 0, 0); a.gira('antebrazoD', 0.2 - 0.35 * u, 0, 0); a.gira('cabeza', 0.12, 0.08 * osc(t, 0.3, f * 7), 0); };
  const criba = (f) => (a, t) => { const e = osc(t, 5.2, f) * (0.6 + 0.4 * osc(t, 0.4, f)); a.anda(0, 0); a.gira('torso', 0.05 + 0.04 * osc(t, 0.6, f), 0.14 * e, 0.02 * e); a.gira('cabeza', 0.12, -0.1 * e, 0); };
  const escoge = (f) => (a, t) => { a.gira('torso', 0.05 + 0.05 * osc(t, 0.7, f), 0.1 * osc(t, 0.5, f), 0); a.gira('brazoI', 0.12 * osc(t, 1.4, f), 0.1 * osc(t, 0.7, f), 0); a.gira('brazoD', 0.12 * osc(t, 1.4, f + 2), 0, 0); a.gira('cabeza', 0.12, 0.12 * osc(t, 0.4, f), 0); };

  // ---------- bajo tierra ----------
  pon('w_m_pica', FRENTE.x - 1.5, HONDO, -0.8, H + 0.1, pica(0)); pon('w_m_pica2', FRENTE.x - 2.6, HONDO, -1.75, H + 0.5, pica(0.45, 2.1));
  pon('w_m_pica', -2.7, -2.47, -6.1, PI - 0.3, pica(0.2, 2)); pon('w_m_pica2', -0.9, -2.47, -6.1, PI + 0.35, pica(0.7, 1.8)); pon('w_m_pica', 3.3, NIVEL, -4.0, -2.3, pica(0.55, 2.2)); pon('w_m_pica2', -7.0, NIVEL, -4.4, -2.5, pica(0.1, 2));
  pon('w_m_pica2', 21.6, NIVEL + 1.96, -0.8, H, pica(0.3, 2.3), 0.62 + 0.0); pon('w_m_maza2', -30.6, 1.05, -0.75, -H, maza(0.3, 1.7), 0.84); pon('w_m_maza2', 2.6, -10.64, -0.8, -H, maza(0.6, 1.6), 0.83);
  // Estrío del mineral en el anchurón
  const asiento = (x, y, z) => A.pon('x_roca', x, y - 0.12, z, x * 3, 0.62, 0.72, 0.62); asiento(1.0, NIVEL, -2.7); asiento(3.6, NIVEL, -2.1); pon('w_m_estria', 1.0, NIVEL + 0.4, -2.7, 0.9, escoge(0)); pon('w_m_estria', 3.6, NIVEL + 0.4, -2.1, -1.3, escoge(2)); pon('w_m_carga2', -4.0, NIVEL, -2.5, 0.8);
  pon('w_m_capataz', -8.6, NIVEL, -2.0, 0.9); pon('p_viejo', 6.9, NIVEL, -3.7, 0.8);
  // Los tornos
  const alza = (f) => (a, t) => { const b = ciclo(t), k = b.g2 ? 1 : 0.1, u = osc(t, 2.6, f); a.anda(0, 0); a.gira('torso', 0.08 + 0.1 * k * u, 0, 0); a.gira('brazoI', -0.35 * k * u, 0, 0); a.gira('brazoD', 0.35 * k * u, 0, 0); a.gira('cabeza', 0.05, 0.1 * osc(t, 0.4, f), 0); };
  for (const s of [-1, 1]) pon('w_m_gira', POZO.x + s * 2.18, CIMA + 0.02, POZO.z - 0.98, 0, alza(s)); pon('w_m_carga2', POZO.x + 4.22, CIMA, -2.55, -1.9); pon('w_m_capataz', POZO.x - 3.8, CIMA, -3.4, 1.1);
  const vueltas = [0, PI].map((f) => pon('w_m_empuja', TORNO.x, NIVEL, TORNO.z, 0, () => {}));
  const tira = pon('w_m_gira', NORIA.x + 2.62, HONDO + 0.06, NORIA.z + 0.1, -H, (a, t) => { const u = osc(t, 1.9); a.anda(0, 0); a.gira('torso', 0.12 + 0.12 * u, 0, 0); a.gira('brazoI', -0.3 * u, 0, 0); a.gira('brazoD', 0.3 * u, 0, 0); a.gira('cabeza', 0.02, 0, 0); }); void tira;
  // Porteadores: dos por tramo, con medio ciclo entre ellos
  const lleva = [['p1', 0, -0.75], ['p1', CICLO / 2, -1.4], ['p2', 0, -0.72], ['p2', CICLO / 2, -1.3]].map(([q, f, z], i) => ({ q, f, z, y: q === 'p1' ? HONDO : NIVEL, a: pon(i % 2 ? 'w_m_carga' : 'w_m_carga', 0, 0, 0, 0, () => {}) })), sube = [0, CICLO / 2].map((f) => ({ f, a: pon('w_m_carga', 0, 0, 0, 0, () => {}) }));

  // ---------- la explanada ----------
  const piedra = (x, z, g, f, k = 'w_m_maza') => { const px = x + 0.92 * sin(g), pz = z + 0.92 * cos(g); if (k === 'w_m_maza') { asiento(px, T1, pz); pon(k, px, T1 + 0.4, pz, g + PI, maza(f)); } else pon(k, px, T1, pz, g + PI, maza(f)); };
  piedra(PIEDRA[0], PIEDRA[1], -2.7, 0); piedra(-4.6, -5.4, 2.6, 0.35); piedra(-1.2, -3.2, -2.8, 0.6, 'w_m_maza2'); piedra(-2.4, -7.6, 2.3, 0.8);
  asiento(1.0, T1, -4.2); pon('w_m_estria', 1.0, T1 + 0.4, -4.2, 2.4, escoge(1)); asiento(-10.4, T1, -6.5); pon('w_m_estria', -10.4, T1 + 0.4, -6.5, -2.7, escoge(3.3)); pon('w_m_carga2', 2.4, T1, -6.2, -2.2); pon('aguador', -0.2, T1, -9.6, 0.5);
  pon('w_m_mujer', 5.9, T2, -3.2, 0, criba(0)); pon('w_m_criba', 8.9, T2, -3.2, 0, criba(1.7)); pon('w_m_criba', 12.0, T2, -3.25, 0.1, criba(3)); pon('w_m_mujer', 7.3, T2, -4.75, PI, criba(4)); pon('w_m_criba', 11.4, T2, -4.65, PI + 0.1, criba(5)); pon('w_m_carga2', 14.2, T2, -4.2, 0.4); pon('w_m_carga', 16.9, T2, -3.4, -1.0, (a, t) => { a.anda(0, 0); a.gira('cabeza', 0.05, 0.1 * osc(t, 0.5), 0); }); pon('porteador', 14.2, T2, -8.4, 0.9);
  const [hx, , hz] = A.horno; pon('w_m_cuela', hx + 1.05, T3, hz + 2.1, -1.3, (a, t) => { a.anda(0, 0); a.gira('torso', 0.06 + 0.04 * osc(t, 0.8), 0.12 * osc(t, 0.5), 0); a.gira('cabeza', 0.14, 0, 0); });
  const FU = (t, f = 0) => 0.5 + 0.5 * osc(t, 2.4, f), sopla = (f) => (a, t) => { const u = FU(t, f); a.anda(0, 0); a.gira('torso', 0.02 + 0.22 * u, 0, 0); a.gira('brazoI', -0.12 * u, 0, 0); a.gira('brazoD', -0.12 * u, 0, 0); a.gira('cabeza', -0.05, 0, 0); };
  // Fuelles de cuero: tapa que baja sobre una bolsa plegada
  const fuelle = (x, y, z, g, f) => { const q = new T.Group(); q.position.set(x, y, z); q.rotation.y = g; escena.add(q); grupo((O) => { O.box('madera', 0, 0.16, 0, 0.6, 0.05, 0.86, { color: C.madera, skip: '' }); for (const [a, b] of [[-0.24, -0.34], [0.24, -0.34], [-0.24, 0.34], [0.24, 0.34]]) O.box('madera', a, 0, b, 0.07, 0.17, 0.07, { color: C.maderaO }); tubo(O, 'adobe', [[0, 0.32, 0.4], [0, 0.36, 0.86]], 0.05, 7, C.barro); }, q); const b = grupo((O) => { for (let i = 0; i < 4; i++) O.box('trapo', 0, i * 0.25, 0, i % 2 ? 0.5 : 0.58, 0.25, i % 2 ? 0.76 : 0.84, { color: lin(i % 2 ? 0x4a3323 : 0x5f4430), skip: '' }); }, q), c = grupo((O) => { O.box('madera', 0, 0, 0, 0.6, 0.05, 0.86, { color: C.maderaC, skip: '' }); O.box('madera', 0, 0.05, -0.3, 0.42, 0.05, 0.06, { color: C.maderaO, skip: '' }); }, q); b.position.y = 0.21; return (t) => { const h = 0.56 - 0.24 * FU(t, f); b.scale.y = h; c.position.y = 0.21 + h; }; };
  const bolsas = [fuelle(hx - 2.0, T3, hz - 0.62, 1.1, 0), fuelle(27.0, T3, -3.95, 0.95 - 0.35, 2)]; pon('w_m_fuelle', hx - 2.62, T3, hz - 0.98, 1.05, sopla(0)); pon('w_m_fuelle', 26.55, T3, -4.62, 0.6, sopla(2));
  asiento(28.9, T3, -2.55); pon('w_m_estria', 28.95, T3 + 0.4, -2.5, -1.95, escoge(4)); pon('w_m_lingote', 28.6, T3, -7.4, 1.4); pon('w_m_lingote', 32.3, monte(32.3, -5.2), -5.2, 1.0); pon('w_m_capataz', 26.4, T3, -0.9, 0.4); pon('w_m_carga2', 23.6, T3, -8.3, 0.9);
  // Casa: el escriba apunta
  pon('escriba', CASA.x - 2.9, T1 + 0.07, CASA.z - 1.55, 0.1); pon('w_m_capataz', CASA.x - 1.2, T1 + 0.07, CASA.z + 0.5, -2.2); void Ec;
  // Recua: burros con alforjas y arrieros por el camino
  { const v = vuelta([[33.9, -1.3], [33.9, -23.4], [36.3, -23.4], [36.3, -1.3]], 1), c = { L: v.L, en: (s, d) => { const g = v.en(s, d); d.y = VIA + 0.02; return g; } }; for (let i = 0; i < (ligera ? 2 : 4); i++) { const s0 = (i * v.L) / 4, b = E.caminar('burro', { piel: 0x8a7a6a, pelo: 0x2a221c, tela: 0x8a7a6a, manto: 0x8a7a6a, orla: 0x2a221c }, c, 0.7, s0, { animal: 1, escala: 1.05 }); grupo((O) => { for (const s of [-1, 1]) { O.box('esparto', s * 0.33, 0.62, 0, 0.2, 0.42, 0.62, { color: C.esparto, bevel: 0.06, skip: '' }); for (let j = 0; j < 3; j++) O.box('plomo', s * 0.33, 1.02 + 0.0 * j, -0.15 + j * 0.15, 0.11, 0.1, 0.42 * 0.3, { color: C.plomoC, bevel: 0.03, skip: '' }); } O.box('trapo', 0, 0.98, 0, 0.62, 0.05, 0.56, { color: lin(0x7a5a3c), bevel: 0.02, skip: '' }); }, b.g); if (i % 2 === 0) E.caminar('w_m_arriero', tono('w_m_arriero'), c, 0.7, s0 + 1.7, {}); } }
  if (ligera) { const v = vuelta([[-19.6, -0.5], [-10.4, -0.5], [-10.4, -1.7], [-19.6, -1.7]], 0.4); void v; } for (const e of [E, Ec]) e.reparte((k, a) => (k[0] === 'w' ? viste(k, floor(rnd() * 6)) : null));

  // ---------- fuego, humo y luces ----------
  const llamas = new Fuego([[hx, T3 + 1.32, hz, 0.75], [hx, T3 + 0.15, hz + 0.55, 0.4], ...A.copelas.flatMap(([x, y, z]) => [[x - 0.24, y + 0.06, z - 0.05, 0.3], [x + 0.2, y + 0.06, z + 0.16, 0.26], [x + 0.05, y + 0.06, z - 0.27, 0.3]])], { n: ligera ? 22 : 46, semilla: 8 }); escena.add(llamas.m); soltar.push(llamas);
  const humo = new Humo(uT, [{ p: [hx, T3 + 1.5, hz], fuego: 0, h: 9, r: 0.42 }, ...A.copelas.map(([x, y, z]) => ({ p: [x, y + 0.2, z], fuego: 0, h: 5, r: 0.2 }))], ligera ? 0.5 : 1); escena.add(humo.malla); soltar.push(humo);
  // La plata que queda en la copela
  { const [x, y, z] = A.copelas[0]; grupo((O) => O.lathe('plata', x, y + 0.057, z, [[0.105, 0], [0.09, 0.016], [0.05, 0.024], [0, 0.026]], 24, { color: C.plata })); }
  const L = A.luces.filter((l) => l[3]), fijas = [[22.4, -15.45, -1.5], [-1.2, -2.3, -5.2], [8.4, -4.1, -5.1]], orden = [...fijas.map((p) => L.find((l) => abs(l[0] - p[0]) < 0.1 && abs(l[1] - p[1]) < 0.5)), ...L].filter((l, i, a) => l && a.indexOf(l) === i), foc = []; const pf = (i) => { const [x, y, z] = orden[i]; foc.push([focos.pon(0xff9f4a, 11, x, y + 0.15, z + 0.45, 9), i * 1.7]); }; for (let i = 0; i < 3; i++) pf(i); foc.push([focos.pon(0xff7a2a, 16, hx, T3 + 1.2, hz + 1.5, 9), 5]); foc.push([focos.pon(0xff8a3a, 7, A.copelas[0][0], T3 + 0.5, A.copelas[0][2] + 0.1, 5), 9]); for (let i = 3; i < orden.length; i++) pf(i);
  const lejos = lejania(A, escena, mats, uT); soltar.push(lejos);

  // ---------- el tiempo ----------
  const d = new T.Vector3(); void d; void cos; void uno; void min; void monte; void DESAG;
  const mueve = (t) => {
    const b = ciclo(t), k1 = 0.146, k2 = 0.158;
    i2.position.set(POZO.x, b.h2, POZO.z); i1.position.set(PINT.x, b.h1, PINT.z); tende(c2, POZO.x, POZO.z, b.h2 + 0.8, CIMA + 1.34); tende(c1, PINT.x, PINT.z, b.h1 + 0.8, NIVEL + TORNO.eje); i1.visible = !(b.t > 32 && b.t < 104); i2.visible = b.t > 38 && b.t < 86;
    fuera.rotation.x = -b.h2 / k2; const gd = b.h1 / k1; giraD.rotation.x = gd; plana.rotation.y = -gd * (14 / 20); agua.rotation.z = t * 0.34;
    vueltas.forEach((a, i) => { const w = -plana.rotation.y + i * PI + 0.16, s = b.g1 < 0 ? 1 : 1; a.g.position.set(TORNO.x + TORNO.r * cos(w), NIVEL + 0.02, TORNO.z + TORNO.r * sin(w)); a.g.rotation.y = -w + (s > 0 ? PI : 0); a.anda((gd * 0.7 * TORNO.r) * 4.4 * 0.5, b.g1 ? 0.6 : 0); a.gira('torso', b.g1 ? 0.1 : 0, 0, 0); a.gira('cabeza', -0.15, 0.1 * osc(t, 0.5, i), 0); });
    for (const { q, f, z, y, a } of lleva) { const e = ciclo(t + f), x = e[q], r = e[q.replace('p', 'a')]; a.g.position.set(x, y + 0.01, z); const g = r < 0 ? -H : r > 0 ? H : q === 'p1' ? H * 0.8 : 0.5; a.rr = a.rr === undefined || abs(t - (a.tt ?? t)) > 1 ? g : a.rr + (g - a.rr) * min(1, max(0, t - a.tt) * 5); a.tt = t; a.g.rotation.y = a.rr; a.anda(x * 4.4, r ? 0.72 : 0); a.gira('torso', 0.05, 0, 0); a.gira('cabeza', 0.05, 0.12 * osc(t, 0.6, f), 0); }
    for (const { f, a } of sube) { const e = ciclo(t + f), p = senda(e.p3), g0 = e.a3 > 0 ? -H : e.a3 < 0 ? H : 0.4; a.g.position.set(p[0], p[1] + 0.01, p[2] - (f ? 0.9 : 0)); a.g.position.y = monte(p[0], a.g.position.z) + 0.01; a.rr = a.rr === undefined || abs(t - (a.tt ?? t)) > 1 ? g0 : a.rr + (g0 - a.rr) * min(1, max(0, t - a.tt) * 5); a.tt = t; a.g.rotation.y = a.rr; a.anda(p[0] * 4.4, e.a3 ? 0.7 : 0); a.gira('torso', 0.05, 0, 0); a.gira('cabeza', 0.05, 0.1 * osc(t, 0.6, f), 0); }
    bolsas.forEach((f) => f(t)); llamas.actualiza(t, 0.75 + 0.25 * FU(t)); for (const [i, f] of foc) focos.brilla(i, parpadeo(t, f)); dato.cesto = b.cesto; dato.t = b.t;
  }; mueve(6);
  return { actualiza(t, c) { mueve(t); lejos.ve(c.position); }, noria: agua, fuera, plana };
} void TAU;
