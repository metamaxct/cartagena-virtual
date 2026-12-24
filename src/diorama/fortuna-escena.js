// La gente de la casa: la cena, los clientes, el telar, la cocina y las dos calles.
import * as T from '../../vendor/three.module.js';
import { suave, uno, vuelta, Fuego, parpadeo } from './foto-maqueta.js';
import { PIEL, PELO, TELAS } from './reparto.js';
import { lejania, texturas, LLAMAS } from './fortuna-obra.js';
import { TELAR } from './fortuna-sonido.js';
import * as D from './fortuna-datos.js';
const { sin, cos, max, min, PI, round } = Math, H = PI / 2, TAU = 2 * PI, osc = (t, w, f = 0) => sin(t * w + f);
const { sirvienta, suelo, estancias } = D, TUMBA = 0.62; // la misma inclinación que en la talla
const LANA = [0xc8ad82, 0xa65a3c, 0x8c6a44, 0xb99a6c, 0x9c8a62, 0x7d8a6a];

export async function construir(X) {
  const { A, E, Ec, mats, escena, uT, U, nivel, rnd, soltar, avisar, respiro, focos } = X, medio = { alta: 1, media: 0.7, ligera: 0.5 }[nivel];
  for (const t of texturas()) soltar.push(t); avisar('Se sirve la cena…'); await respiro();
  const VISTE = { w_f_comensal: { tela: 0xe6d8bc, manto: 0x7d3a52, orla: 0xc9a050 }, w_f_comensal2: { tela: 0x5f8a86, manto: 0xd8b070, orla: 0xe8dcc0 }, w_f_comensal3: { tela: 0xd9c7a0, manto: 0x4a6478, orla: 0x8a2f22 }, w_f_sirve: { tela: 0xb99a6c }, w_f_teje: { tela: 0xa65a3c, orla: 0xe0c080 }, w_f_cocina: { tela: 0x8c6a44 }, w_f_nina: { tela: 0xd8b070, orla: 0xa65a3c } };
  const viste = (k) => VISTE[k] || { tela: uno(rnd, LANA), manto: uno(rnd, TELAS.media)[1] }; let nT = 0; const tono = (k, op) => { const i = nT++; return { piel: PIEL[(i * 5) % 6], pelo: /3$/.test(k) ? 0xa8a298 : PELO[(i * 3) % 4], ...viste(k), ...op, opciones: { seda: 0.12 } }; }, quieto = (a) => { a.anda(0, 0); return a; };

  // Comensales: el torso se inclina sobre el codo izquierdo y las piernas quedan a lo largo del lecho
  const reclina = (k, x, z, yaw, f, op = {}) => { const l = 0.93 * sin(TUMBA), y = 0.63 - 0.93 * cos(TUMBA), a = E.entra(k, tono(k, op.c), (a, t) => { a.gira('torso', 0.02 * osc(t, 0.7, f), 0.07 * osc(t, 0.33, f), 0.02 * osc(t, 0.5, f)); a.gira('cabeza', 0.05 * osc(t, 0.6, f), (op.mira || 0) + 0.28 * osc(t, 0.29, f), 0.32 + 0.05 * osc(t, 0.4, f)); const s = suave(0.55, 0.95, osc(t, 0.42, f)); a.gira('brazoD', -(op.bebe ? 0.5 : 0.18) * s, 0, 0); a.gira('antebrazoD', -(op.bebe ? 0.7 : 0.12) * s, 0, 0); }, null); a.g.position.set(x - l * cos(yaw), y, z + l * sin(yaw)); a.g.rotation.set(0, yaw, -TUMBA); return a; };
  reclina('w_f_comensal', 1.85, -6.98, 0.0, 0, { bebe: 1 }); reclina('w_f_comensal2', 3.36, -6.98, 0.0, 1.7); reclina('w_f_comensal3', 0.86, -5.02, H, 3.1); reclina('w_f_comensal2', 1.36, -3.62, PI, 4.2, { c: { tela: 0xc98a5a, manto: 0x5d6a48 } }); reclina('w_f_comensal', 2.88, -3.62, PI, 5.6, { bebe: 1, c: { tela: 0xcdb68a, manto: 0x8a3a2a } });
  // Quien sirve: de la cocina al comedor y vuelta
  E.entra('w_f_sirve', tono('w_f_sirve'), (a, t) => { const p = sirvienta(t); a.g.position.set(p.x, 0.01, p.z); const g = p.giro + (p.vuelve ? PI : 0), e = 1 - Math.exp(-0.12); a.r = a.r === undefined ? g : a.r + Math.atan2(sin(g - a.r), cos(g - a.r)) * e; a.g.rotation.y = a.r; a.anda(p.s * 5.2, min(1, Math.abs(p.v) / 0.7)); a.gira('torso', 0.04 + 0.2 * p.sirve, 0, 0); a.gira('cabeza', 0.1 + 0.15 * p.sirve, 0.12 * osc(t, 0.7), 0); }, [-2, 0, 0.2, 0]);
  E.entra('citarista', tono('citarista', { tela: 0xe6dcc6, manto: 0x7d3a52 }), (a, t) => { quieto(a); a.gira('torso', 0.02 * osc(t, 0.9), 0.05 * osc(t, 0.45), 0); a.gira('brazoD', 0, 0.09 * osc(t, 6.8), 0); a.gira('cabeza', 0.08 + 0.04 * osc(t, 0.9), 0.12 * osc(t, 0.4), 0); }, [5.6, 0.01, -6.75, -H - 0.1]);
  E.entra('flautista', tono('flautista', { tela: 0xd8b070, manto: 0x5f8a86 }), (a, t) => { quieto(a); a.gira('torso', 0.03 * osc(t, 1.1), 0.04 * osc(t, 0.5), 0); a.gira('cabeza', 0.03 * osc(t, 1.4), 0, 0); }, [4.72, 0.01, -6.85, -H + 0.35]);
  // Sala roja y negra: el dueño recibe
  E.pon('c_togado', -5.2, 0.54, -6.82, 0, { fijo: 0.2 }); E.pon('c_anciano', -4.6, 0.52, -5.02, PI - 0.15, { fijo: 0.2 }); E.pon('c_manto', -5.65, 0.52, -4.92, PI + 0.15, { fijo: 0.2 }); E.pon('escriba', -6.45, 0.01, -6.0, 1.35, { fijo: 0.15 }); E.pon('paseante', -2.95, 0.01, -6.75, -1.5, { fijo: 0.3 });
  // Atrio: quien espera, quien juega
  E.pon('c_matrona', 2.6, 0.54, 1.86, 2.9, { fijo: 0.3 }); E.pon('p_viejo', 0.75, 0.01, 2.25, 2.4, { fijo: 0.4 }); E.pon('p_senora', 1.45, 0.01, 2.6, -2.6, { fijo: 0.4 }); E.pon('paseante', 3.7, 0.01, -0.75, -1.9, { fijo: 0.3 }); E.pon('porteador', 6.6, 0.01, 1.35, -1.8, { fijo: 0.3 }); E.pon('p_chico', 2.0, 0.01, -0.55, 0.9, { fijo: 0.3 });
  E.entra('w_f_nina', tono('w_f_nina'), (a, t) => { quieto(a); a.gira('torso', 0.05, 0.12 * osc(t, 0.9), 0); a.gira('cabeza', 0.12, 0.3 * osc(t, 0.5), 0); }, [2.75, 0.01, 0.15, -2.2]); E.entra('perro', {}, (a, t) => { a.gira('cabeza', 0.1 * osc(t, 1.1), 0.4 * osc(t, 0.5), 0); }, [2.35, 0.01, -1.15, 0.3], 0.85);
  E.entra('camilo', tono('camilo', { tela: 0xe6dcc6 }), (a, t) => { quieto(a); a.gira('torso', 0.1 + 0.05 * osc(t, 0.5), 0, 0); a.gira('cabeza', 0.12 + 0.05 * osc(t, 0.4), 0, 0); }, [-0.95, 0.01, -8.36, PI]);
  E.entra('w_f_herma', tono('w_f_herma'), quieto, [1.6, 0.01, -2.32, 0], 0.88);
  // Cocina, telar, dormitorio, patio
  E.entra('w_f_cocina', tono('w_f_cocina'), (a, t) => { quieto(a); a.gira('torso', 0.12, 0.05 * osc(t, 1.6), 0); a.gira('brazoD', 0.06 * osc(t, 3.2), 0.12 * osc(t, 3.2, H), 0); a.gira('cabeza', 0.2, 0.1 * osc(t, 0.5), 0); }, [-5.72, 0.01, 0.12, PI]); E.pon('p_senora', -4.35, 0.01, 0.12, 0.15, { fijo: 0.2 });
  E.entra('w_f_teje', tono('w_f_teje'), (a, t) => { quieto(a); const u = ((t / TELAR) % 1 + 1) % 1, golpe = u > 0.46 && u < 0.78 ? max(0, sin((u - 0.46) * TAU * 9.4)) : 0, pasa = sin(u * TAU); a.gira('torso', 0.04, 0.12 * pasa, 0); a.gira('brazoD', -0.22 * golpe, 0.3 * pasa, 0); a.gira('brazoI', 0.05 * osc(t, 1.3), 0.12 * pasa, 0); a.gira('cabeza', -0.05, 0.12 * pasa, 0); }, [0.45, 0.01, 6.32, 0]); E.pon('dama', -0.35, 0.01, 6.0, 0.9, { fijo: 0.3 });
  E.pon('p_senora', 5.75, 0.01, 6.7, 1.2, { fijo: 0.2 }); E.pon('p_cantaro', -4.7, -0.05, 5.7, 1.0, { fijo: 0.3 }); Ec.pon('p_senora', 4.3, 3.57, 6.95, 0.1, { fijo: 0.3 });
  // Calles
  const cam = (p, r) => { const v = vuelta(p, r); return { L: v.L, en: (s, d) => { const g = v.en(s, d); d.y = suelo(d.x, d.z) + 0.01; return g; } }; }, c1 = cam([[8.55, -12.7], [8.55, 8.4], [9.6, 8.6], [11.4, 8.4], [11.4, -12.7]], 0.8), c2 = cam([[-9.1, -12.4], [-9.1, 11.2], [-10.7, 11.2], [-10.7, -12.4]], 0.7), gente = ['paseante', 'dama', 'aguador', 'p_senora', 'p_viejo', 'porteador', 'p_chico', 'p_cantaro']; for (let i = 0; i < round(11 * medio); i++) E.anda(gente[i % 8], c1, 0.62, (i * c1.L) / round(11 * medio)); for (let i = 0; i < round(6 * medio); i++) E.anda(gente[(i * 3 + 1) % 8], c2, 0.6, (i * c2.L) / round(6 * medio));
  E.pon('vendedor', 12.9, suelo(12.9, -9) + 0.18, -8.5, -H, { fijo: 0.3 }); E.pon('p_senora', 12.2, suelo(12.2, -8.4), -8.7, H, { fijo: 0.3 }); E.pon('porteador', 14.8, suelo(14, -7) + 0.18, -6.7, 0.4, { fijo: 0.3 }); E.pon('p_viejo', 12.25, suelo(12.2, 3), 2.2, -H, { fijo: 0.4 }); E.pon('dama', -11.55, suelo(-11.5, 3), 3.0, H, { fijo: 0.3 });
  E.entra('burro', {}, (a, t) => { a.gira('cabeza', 0.08 * osc(t, 0.7), 0.2 * osc(t, 0.3), 0); }, [-10.3, suelo(-10.3, 5.4), 5.4, 0.1]); for (const e of [E, Ec]) e.reparte((k) => (k[0] === 'w' ? viste(k) : k === 'c_togado' ? { tela: 0xefe2c8, manto: 0xf0e6d0, orla: 0x7a1a3a } : null));

  // Luces de aceite, lumbre y brasas
  const fA = [], fi = (...a) => fA.push(focos.pon(...a)); fi(0xffc080, 9, 3.2, 2.5, -5.4, 7); fi(0xffbc78, 8, -3.4, 2.6, -5.4, 7.5); fi(0xffc890, 8, 3.0, 3.2, 0.3, 8); fi(0xff9a4a, 7, -6.1, 1.5, 0.1, 4); fi(0xffb868, 4, -0.95, 1.7, -8.5, 3); fi(0xffc890, 4, 0.5, 2.2, 5.4, 5);
  const fuego = new Fuego(LLAMAS, { n: nivel === 'alta' ? 16 : 9, semilla: 9, k: 0.55 }); escena.add(fuego.m); soltar.push(fuego); const lejos = lejania(A, escena, mats); soltar.push(lejos); void estancias;
  let techada = true; const cubierta = () => techada && !Object.values(U.salas).some((s) => s.abierta); U.cubre = () => { A.capa.g.visible = cubierta(); }; U.cubierta = cubierta;
  return { publico: 0, ponTecho(v) { techada = v; U.cubre(); }, actualiza(t, c) { fuego.actualiza(t, 0.55); const k = cubierta() ? 1.7 : 0.55; fA.forEach((i, n) => focos.brilla(i, k * (n === 3 ? parpadeo(t, n) : 0.94 + 0.06 * parpadeo(t, n)))); lejos.ve(c.position); } };
}
