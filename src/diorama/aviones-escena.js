// Una mañana fría y clara, hace unos 115.000 años: marisqueo, lumbre, pigmentos y conchas. Nadie es un retrato.
import { gentio, ronda, lejania, fondoMar, osc, lin } from './aire.js';
import { B, BP, suelo, pisa, LUMBRE as L, PINTURA as Q, LOSA, BOLSA, TALLER, GENTE as G } from './aviones-datos.js';
import { Fuego } from './foto-maqueta.js';
import { Humo } from './humo.js';
const { sin, PI } = Math, H = PI / 2;
export async function construir(X) {
  const { A, mats, escena, uT, soltar, avisar, respiro, nivel, focos } = X, vivo = nivel !== 'ligera', t = (i, ...c) => c[i % c.length];
  const viste = (k, i) => ({ tela: t(i, 0x9a7a54, 0x7e6244, 0xa88a62, 0x8a6a4a, 0x6e5640), manto: t(i, 0x6a4e36, 0x4e3c2e, 0x8a7258, 0x5c4634), orla: 0xb89a6c, piel: t(i, 0xb07c56, 0xc08e68, 0xa8744e, 0xba8660), pelo: /lumbre|come/.test(k) ? 0x8a8078 : t(i, 0x4a2e1c, 0x2e1e16, 0x7a4a28, 0x3a281c) });
  const Gt = gentio(X, viste, pisa), { pon, anda } = Gt; avisar('Encienden la lumbre…'); await respiro();
  const S = (x, z) => ({ y: suelo(x, z) + 0.19 }), mira = (f, y = 0, k = 1) => (a, tt) => { a.gira('torso', 0.012 * osc(tt, 1.1, f), 0.03 * osc(tt, 0.4, f), 0); a.gira('cabeza', 0.06 + 0.04 * osc(tt, 0.5, f), y + 0.12 * k * osc(tt, 0.3, f), 0); };
  // La lumbre
  pon('w_nt_lumbre', L.x - 1.35, L.z - 0.35, 1.27, (a, tt) => { mira(1)(a, tt); a.gira('brazoD', 0.06 * osc(tt, 0.8), 0.05 * osc(tt, 0.5), 0); }, S(L.x - 1.35, L.z - 0.35)); pon('w_nt_come', L.x + 0.45, L.z - 1.5, -0.3, (a, tt) => { mira(2)(a, tt); const u = 0.5 + 0.5 * osc(tt, 0.55); a.gira('antebrazoD', 0.5 * u, 0, 0); }, S(L.x + 0.45, L.z - 1.5)); pon('w_nt_nina', L.x + 1.5, L.z + 0.1, -1.75, mira(3));
  // Pintar la piel: quien pinta, de pie y doblada; la otra, sentada de lado, le ofrece la cara
  pon('w_nt_pinta', Q.x, Q.z, 0, (a, tt) => { a.anda(0, 0); a.gira('antebrazoD', 0.025 * osc(tt, 1.7), 0.05 * osc(tt, 1.1), 0); a.gira('cabeza', -0.12, -0.1 + 0.03 * osc(tt, 0.4), 0); }); pon('w_nt_pintada', Q.x - 0.12, Q.z + 0.68, -H - 0.1, (a, tt) => { a.gira('torso', 0, 0.1, 0); a.gira('cabeza', -0.04, 0.05 + 0.012 * osc(tt, 0.5), 0); }, S(Q.x, Q.z + 0.68));
  pon('w_nt_muele', LOSA.x, LOSA.z - 0.05, 0, (a, tt) => { const u = osc(tt, 2.3); a.gira('torso', 0.02 * u, 0.02 * osc(tt, 1.1), 0); a.gira('brazoD', -0.07 * u, 0.05 * osc(tt, 1.15), 0); a.gira('cabeza', 0.16, 0, 0); }, S(LOSA.x, LOSA.z)); pon('w_nt_bolsa', BOLSA.x, BOLSA.z, 0.4, (a, tt) => { mira(5)(a, tt); a.gira('cabeza', 0.2 + 0.03 * osc(tt, 0.4), 0.05 * osc(tt, 0.3), 0); }, S(BOLSA.x, BOLSA.z));
  pon('w_nt_talla', TALLER.x, TALLER.z, 0.8, (a, tt) => { const u = Math.max(0, osc(tt, 3.1)) ** 0.6; a.gira('brazoD', 0.1 - 0.28 * u, 0, 0); a.gira('antebrazoD', 0.12 - 0.3 * u, 0, 0); a.gira('cabeza', 0.14, 0.04 * osc(tt, 0.3), 0); }, S(TALLER.x, TALLER.z));
  // La roca y la arena
  const despega = (f) => (a, tt) => { a.anda(0, 0); a.gira('brazoD', 0.09 * osc(tt, 2.2, f), 0, 0); a.gira('antebrazoD', 0.1 * osc(tt, 2.2, f + 0.6), 0, 0); a.gira('cabeza', 0.05 * osc(tt, 0.4, f), 0.1 * osc(tt, 0.3, f), 0); };
  pon('w_nt_marisca', ...G.marisca, 0.5, despega(1)); pon('w_nt_marisca2', ...G.marisca2, -0.3, despega(2.4)); pon('w_nt_zurron', ...G.zurron, 0.9, 'quieto'); pon('w_nt_mira', ...G.mira, 0.35, (a, tt) => { a.anda(0, 0); a.gira('torso', 0.012 * osc(tt, 1.1), 0.03 * osc(tt, 0.25), 0); });
  pon('w_nt_nino', ...G.nino, 0.7, despega(3.2)); pon('w_nt_nina', ...G.nina, -0.8, 'quieto'); pon('w_nt_vigia', ...G.vigia, 0.2, 'quieto');
  { const m = ronda([[-3.6, 4.4], [1.5, 4.9], [6.6, 6.6], [7.0, 7.4], [1.2, 5.8], [-3.8, 5.2]], pisa, 0.5); [['w_nt_lena', 2], ['w_nt_zurron', 12]].forEach(([k, s]) => anda(k, m, 0.62, s, { brazos: 0.15 })); }
  // Caballos y cabras en lo alto
  const paz = (f) => (a, tt) => { a.gira('cabeza', 0.05 * osc(tt, 0.5, f), 0.12 * osc(tt, 0.27, f), 0); }; [['r_caballo', -14.6, -10.6, 0.7], ['r_pasta', -11.4, -13.2, -0.6], ['r_pasta', -17.6, -13.8, 1.7], ['r_caballo', -9.4, -10.2, 2.4], ['r_cabra', 14.6, -8.2, -0.5], ['r_cabra', 16.8, -10.2, 0.6]].forEach(([k, x, z, g], i) => pon(k, x, z, g, paz(i * 1.9), { y: pisa(x, z) - 0.04, s: 1 - 0.05 * (i % 3) }));
  for (const [x, z] of [[-13, 15], [20, 19], [5, 18]]) A.pon('gaviota', x, 5.5 + 0.3 * x % 3, z, x);
  Gt.fin(); await respiro();
  const y0 = suelo(L.x, L.z), fu = new Fuego([[L.x, y0 + 0.1, L.z, 0.5], [L.x + 0.13, y0 + 0.09, L.z - 0.08, 0.32]], { n: vivo ? 34 : 16, semilla: 7 }), hu = new Humo(uT, [{ p: [L.x, y0 + 0.7, L.z], h: 3, r: 0.16, fuego: -0.5 }], vivo ? 0.7 : 0.4); escena.add(fu.m, hu.malla); soltar.push(fu, hu);
  const lf = focos.pon(0xff8a3c, 13, L.x, y0 + 0.7, L.z, 7.5); focos.pon(0xffdcb0, 5, 2.6, y0 + 3, 1.2, 9);
  const U = { uT, espejo: false, uTapa: { value: 0 }, uEsp: { value: null }, uEspM: { value: null } }, lejos = lejania(A, escena, mats, { borde: B, alto: 26, dentro: [30, 52], y: -0.05, llano: false, montes: [[-120, -30, 90, 90, 34, 1], [130, -20, 90, 90, 40, 3], [10, -170, 200, 110, 46, 5], [-170, -120, 110, 90, 52, 2]], dibuja: (O, M, F) => { M.fondoA = F(0xffffff, { ...fondoMar(U) }); const q = (a, b, c, d, m, k = 1) => O.quad(m, [a, 0, d], [b, 0, d], [b, 0, c], [a, 0, c], k), tt = lin(0xa89068), e = 0.02; q(-460, BP[0] - e, 6, 460, 'fondoA'); q(BP[0] - e, BP[1] + e, BP[3] + e, 460, 'fondoA'); q(BP[1] + e, 460, 6, 460, 'fondoA'); q(-460, BP[0] - e, -460, 6, 'fondoT', tt, 0.3); q(BP[0] - e, BP[1] + e, -460, BP[2] - e, 'fondoT', tt, 0.3); q(BP[1] + e, 460, -460, 6, 'fondoT', tt, 0.3); } }); soltar.push(lejos);
  return { actualiza(tt, c) { lejos.ve(c.position); fu.actualiza(tt, 1); focos.brilla(lf, 0.85 + 0.12 * sin(tt * 6.3) * sin(tt * 3.9)); } };
}
