// La gente que quedaba: guardias, familias fuera de la muralla, regidores, frailes, el barbero, los que queman la ropa y el hombre que retiró a los muertos. Nadie es un retrato.
import { gentio, ronda, lejania, grupo, osc, lin } from './aire.js';
import { B, HOSPITAL as S, ALMUDI as L, FUENTE, ROPA, CALDERO, CARRO, PUERTAS, suelo } from './peste-datos.js';
import { carroVacio } from './peste-obra.js';
import { Fuego } from './foto-maqueta.js';
import { Humo } from './humo.js';
const { sin, PI } = Math, H = PI / 2;
export async function construir(X) {
  const { A, mats, escena, uT, soltar, avisar, respiro, nivel, focos } = X, vivo = nivel !== 'ligera', t4 = (i, ...c) => c[i % c.length];
  const viste = (k, i) => /fraile/.test(k) ? { tela: 0x5e4630, manto: 0x4a3826, orla: 0xcfc3a4 } : /regidor|capitan/.test(k) ? { tela: 0x2a2526, manto: 0x1f1c1e, orla: 0x8a6a3a } : /soldado|arcabucero/.test(k) ? { tela: t4(i, 0x7a5a38, 0x6a3a30, 0x5a5a44), manto: t4(i, 0x4a3a2c, 0x5a2e28), orla: 0xb09050 } : /convalece/.test(k) ? { tela: 0xd8ceb8, manto: 0xcabfa6, orla: 0xb0a080 } : /barbero/.test(k) ? { tela: 0x54483c, manto: 0x2e2a28, orla: 0x8a7a5e } : /esclavo/.test(k) ? { tela: 0xd0c4a8, manto: 0x6a543c, orla: 0x8a7a5e } : /aguadora|vecina|madre|nina/.test(k) ? { tela: t4(i, 0x6a5648, 0x4f5a4c, 0x74503e, 0x4a4e5c), manto: t4(i, 0xcfc3a8, 0x3a3230, 0xb0a084), orla: 0x9a8a6a } : { tela: t4(i, 0x9a7f58, 0x6f5a48, 0x7c7a60, 0x8a6a4c), manto: t4(i, 0x5a4634, 0x4a4038), orla: 0x8a7a5e };
  const G = gentio(X, viste, suelo), { pon, anda } = G, P = { y: 0.15 }, IN = { y: 0.17 }; avisar('Cruje un carro en la calle vacía…'); await respiro();
  // Puerta de Murcia: guardia fuera y dentro; a unos pasos, los que esperan
  const m = PUERTAS[0]; pon('w_l_soldado', m.x - 3.2, m.z - 2.2, -H, 'quieto'); pon('w_l_arcabucero', m.x - 3.0, m.z + 2.4, -H, 'quieto'); pon('w_l_capitan', m.x - 6.6, m.z + 0.5, -H, (a, t) => { a.anda(0, 0); a.gira('torso', 0.03, 0.05 * osc(t, 0.4), 0); a.gira('brazoI', -0.75 - 0.06 * osc(t, 0.9), 0, 0.1); a.gira('antebrazoI', -0.5, 0, 0); a.gira('cabeza', 0.03, 0.1 * osc(t, 0.5), 0); }); pon('w_l_soldado', m.x + 2.6, m.z - 1.8, H, 'quieto', P); for (const z of [-3.4, 3.6]) pon('w_l_arcabucero', m.x - 0.2, m.z + z * 1.3, -H, 'quieto', { y: 8.6 });
  [['w_l_regidor', -28.4, 8.6, H, 'habla'], ['w_ps_madre', -29.4, 10.2, 1.9, 'quieto'], ['w_ps_nina', -28.7, 10.6, 1.9, 'quieto'], ['w_ps_nino', -30.3, 9.0, 1.2, 'quieto'], ['w_ps_vecina', -31.0, 10.6, 1.7, 'reza'], ['w_l_marinero', -32.6, 7.6, 1.5, 'quieto'], ['burro', -33.6, 9.3, 1.4], ['w_ps_ropa', -34.4, 6.6, 1.3, 'carga'], ['perro', -30.6, 7.2, 1.1]].forEach((a) => pon(...a));
  // Almudí: el alcalde y dos regidores, cada uno con su llave
  const zL = L.z + L.d / 2; pon('w_l_regidor', L.x - 1.2, zL + 1.7, PI - 0.3, 'manos', P); pon('w_l_capitan', L.x + 0.4, zL + 2.2, PI + 0.1, 'habla', P); pon('w_l_regidor', L.x + 1.9, zL + 1.8, PI + 0.6, 'quieto', P); pon('w_l_soldado', L.x - 3.6, zL + 1.0, 0.2, 'quieto', P); pon('w_ps_peon', L.x + 4.8, zL + 1.8, -0.7, 'quieto', P);
  // El caldero, con papeles del archivo
  pon('w_j_fraile_sirve', CALDERO.x + 0.5, CALDERO.z - 1.15, -0.3, 'manos', P); pon('w_j_fraile', CALDERO.x + 1.9, CALDERO.z + 1.3, -2.0, 'manos', P); pon('w_ps_aguadora', CALDERO.x - 1.5, CALDERO.z + 0.2, 1.5, 'quieto', P);
  // La fuente
  const F = FUENTE; pon('w_ps_aguadora', F.x - 2.9, F.z + 1.0, 1.9, 'quieto', P); pon('w_ps_madre', F.x + 2.3, F.z + 2.4, -2.4, 'habla', P); pon('w_ps_aguadora', F.x + 3.1, F.z + 1.2, -1.9, 'quieto', P); pon('w_ps_nino', F.x - 2.2, F.z + 2.5, 2.4, 'quieto', P); pon('w_l_marinero', F.x + 0.2, F.z - 3.65, 0.1, 'manos', P);
  // La hoguera de ropa: obreros municipales y una vecina que mira
  const R = ROPA; pon('w_ps_peon', R.x + 1.9, R.z + 1.5, -2.25, 'tira', P); pon('w_ps_ropa', R.x - 2.3, R.z + 0.7, 1.9, 'carga', P); pon('w_ps_peon', R.x - 1.6, R.z - 2.0, 0.6, 'tira', P); pon('w_ps_vecina', R.x + 3.8, R.z - 2.6, -0.9, 'reza', P); pon('w_ps_nina', R.x + 4.4, R.z - 1.9, -1.0, 'quieto', P); pon('w_l_soldado', R.x - 4.4, R.z - 1.0, 1.3, 'quieto', P);
  // Hospital: el barbero con un convaleciente, frailes entre las camas
  pon('w_ps_barbero', S.x + 0.75, S.z + 0.9, -0.95, 'manos', IN); pon('w_j_convalece', S.x - 0.55, S.z + 1.5, 1.35, 'quieto', IN); pon('w_j_fraile_sirve', S.x - 3.0, S.z - 1.6, PI - 0.5, 'manos', IN); pon('w_j_fraile', S.x - 7.6, S.z + 0.2, -H, 'reza', IN); pon('w_j_convalece', S.x - 5.0, S.z + 0.4, 0.8, 'quieto', IN); pon('w_ps_vecina', S.x + 5.6, S.z + 1.5, 0.4, 'reza', IN); pon('w_j_fraile', S.x + 6.2, S.z - 1.4, 2.8, 'habla', IN); pon('w_j_convalece', S.x + 0.2, S.z + 7.6, 0.2, 'quieto', P); pon('w_ps_madre', S.x + 1.4, S.z + 8.2, -1.6, 'habla', P);
  // Arrabal de San Roque: se tapian puertas
  pon('w_ps_albanil', -43.75, 0.95, PI - 0.05, 'maza'); pon('w_ps_ropa', -41.0, 3.0, -2.2, 'carga'); pon('w_l_regidor', -45.6, 3.0, 2.6, 'quieto'); pon('w_l_soldado', -46.7, 3.8, 2.4, 'quieto'); pon('perro', -52, 5.4, 0.7); pon('w_ps_vecina', -36.8, 2.4, -1.2, 'reza');
  // Cementerio: el carro arde; mira el hombre que lo llevaba, el fraile, un regidor y los peones que esperan para enterrar la ceniza
  const Q = CARRO; pon('w_ps_esclavo', 41.6, 19.2, 1.15, 'quieto'); pon('w_l_regidor', 43.6, 22.4, 2.75, 'quieto'); pon('w_l_capitan', 45.0, 23.0, 3.0, 'habla'); pon('w_j_fraile', 50.6, 17.6, -1.75, 'reza'); pon('w_j_fraile', 51.4, 16.0, -1.5, 'reza'); pon('w_ps_peon', 49.4, 20.2, -2.3, 'quieto'); pon('w_l_marinero', 42.2, 12.2, 0.85, 'quieto'); pon('w_l_soldado', 34.8, 13.6, 1.3, 'quieto'); pon('w_ps_madre', 38.2, 13.8, 1.3, 'reza'); pon('w_ps_nino', 38.9, 14.6, 1.3, 'quieto'); pon('w_j_fraile', ...[46.6, -4.6], 0.1, 'reza'); pon('burro', 50.2, 26.6, 2.6);
  { const r = ronda([[-14, 7.6], [18, 9.2], [21, 11.2], [18, 11.4], [-13, 10.2]], () => 0.15, 1); [['w_j_fraile', 6], ['w_ps_vecina', 38], ['w_ps_ropa', 62]].forEach(([k, s]) => anda(k, r, 0.55, s, { falda: 0.5, brazos: /ropa/.test(k) ? 0 : 0.4 })); } { const r = ronda([[27, 9.6], [36, 9.8], [36, 11.4], [27, 11.4]], suelo, 0.6); anda('w_ps_madre', r, 0.5, 4, { falda: 0.5, brazos: 0.3 }); }
  for (const [x, z, y, g] of [[ERM(0), -7.4, 7.3, 1], [24.2, 26, 6.7, 2]]) A.pon('gaviota', x, y, z, g); G.fin(); await respiro();
  // El carro y los fuegos
  const y0 = suelo(Q.x, Q.z), car = grupo(mats, escena, carroVacio); car.position.set(Q.x, y0 - 0.02, Q.z); car.rotation.set(0.13, 1.0, 0, 'YXZ');
  const f = new Fuego([[Q.x, y0 + 0.85, Q.z, 1.5], [Q.x - 0.8, y0 + 0.8, Q.z - 0.5, 1.0], [Q.x + 0.8, y0 + 0.8, Q.z + 0.5, 1.1], [R.x, 0.45, R.z, 1.25], [CALDERO.x, 0.2, CALDERO.z, 0.42]], { n: 10 }); escena.add(f.m);
  const h = new Humo(uT, [{ p: [Q.x, y0 + 1.2, Q.z], h: 17, r: 1.0, fuego: 0.9 }, { p: [Q.x + 0.5, y0 + 1.1, Q.z], h: 12, r: 0.8, fuego: 0.7 }, { p: [R.x, 0.75, R.z], h: 11, r: 0.6, fuego: 0.9 }, { p: [CALDERO.x, 1.1, CALDERO.z], h: 1.6, r: 0.22, fuego: -0.5 }, { p: [2, 3.6, -36], h: 13, r: 0.9, fuego: 0.06 }], vivo ? 1 : 0.4); escena.add(h.malla); soltar.push(f, h);
  const l1 = focos.pon(0xff9040, 60, Q.x - 0.6, y0 + 2.1, Q.z + 1.0, 14), l2 = focos.pon(0xff9040, 26, R.x + 0.4, 1.7, R.z + 0.8, 9); focos.pon(0xffd9a0, 26, S.x + 1.5, 3.4, S.z + 0.6, 9);
  const lejos = lejania(A, escena, mats, { borde: B, y: -0.1, montes: [[-210, -90, 120, 90, 60, 1], [230, -60, 90, 110, 82, 3], [60, -250, 160, 80, 58, 5], [-90, -300, 160, 90, 74, 2], [240, 170, 100, 90, 60, 4]] }); soltar.push(lejos);
  return { actualiza(t, c) { lejos.ve(c.position); f.actualiza(t, 1); focos.brilla(l1, 0.85 + 0.2 * sin(t * 9) * sin(t * 5.3)); focos.brilla(l2, 0.85 + 0.2 * sin(t * 8.1 + 1) * sin(t * 4.7)); } };
}
const ERM = (d) => 48 + d; void lin;
