// Lo que pasa en el refugio: suena la sirena, la gente entra sin correr, espera, y vuelve a la calle. Fuera no se ve ni un avión ni una bomba: sólo se oyen lejos.
// Todas las personas son inventadas; ninguna es un retrato.
import * as T from '../../vendor/three.module.js';
import { suave, bombillas, lamparas, parpadeo } from './foto-maqueta.js';
import { Obra } from './obra.js';
import { C, LAMPARAS, sirena, carro, lejania } from './refugio-obra.js';
import { CICLO, SIRENA, GOLPES, FIN, MITAD, PASO, TORRE, BOCAS, ZF, TAJO, MONTON, ASIENTO, FONDO, GUIA, apretados, dentro, enPie, caminos, lugar, donde, sienta, carretilla, faroles } from './refugio-datos.js';
const { sin, cos, max, min, abs, PI } = Math, osc = (t, w, f = 0) => sin(t * w + f);
const PIEL = [0xd9a27a, 0xc68a60, 0xe2b18c, 0xcf9870], PELO = [0x2a1c14, 0x1c1614, 0x3a281c], ella = /senora|nina|enfermera/, viejos = /viejo|mayor|naipes2/, nino = /nin[oa]/;
const PANO = [0x4c4a44, 0x5b4636, 0x3a4250, 0x6a5a48, 0x2f3036, 0x5a3a36, 0x4c4f49];
// Alza del pico: sube despacio y cae de pronto
export const GOLPE = 2.0, golpe = (t, f = 0, T0 = GOLPE) => { const u = (((t / T0 + f) % 1) + 1) % 1; return u < 0.72 ? suave(0.1, 0.72, u) : 1 - suave(0.72, 0.84, u); };
// Cuánto pesa la espera: 0 en calma, 1 con los golpes
export const miedo = (u) => suave(GOLPES[0] - 2, GOLPES[0] + 3, u) * (1 - suave(GOLPES[1] - 2, GOLPES[1] + 3, u));

export async function construir(X) {
  const { A, E, tallas, mats, escena, nivel, soltar, avisar, respiro, focos, ligera, dato } = X, hora = (t) => ((t % CICLO) + CICLO) % CICLO;
  const tono = (n, c, i) => ({ piel: PIEL[(i * 3) % 4], pelo: viejos.test(n) ? 0x8f8a84 : PELO[i % 3], mujer: ella.test(n), tela: c[0], manto: c[1], orla: 0xb9a98c, opciones: { seda: 0.05 } }), escala = (k) => (nino.test(k) ? 1 : ella.test(k) ? 0.97 : 1), ropa = (i) => [PANO[(i * 3) % 7], PANO[(i * 5 + 2) % 7]];
  const alma = (a, t, f, k = 1) => { a.gira('torso', 0.015 * osc(t, 1.4, f), 0.06 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.05 + 0.05 * osc(t, 0.5, f), 0.3 * k * osc(t, 0.37, f * 2), 0); };
  const espera = (a, t, f, u) => { const k = miedo(u); a.gira('torso', 0.09 * k + 0.012 * osc(t, 1.5, f), 0.05 * osc(t, 0.3, f), 0); a.gira('cabeza', 0.16 * k - 0.3 * k * max(0, osc(t, 0.45, f)) + 0.04 * osc(t, 0.5, f), (0.26 - 0.12 * k) * osc(t, 0.35, f * 2), 0); };
  const hace = {
    mira: (a, t, f) => alma(a, t, f), punto: (a, t, f, u) => { espera(a, t, f, u); const q = 1 - 0.85 * miedo(u); a.gira('antebrazoI', 0.05 * q * osc(t, 7, f), 0.05 * q * osc(t, 5.3, f), 0); a.gira('antebrazoD', -0.05 * q * osc(t, 7, f), -0.05 * q * osc(t, 5.3, f), 0); a.gira('cabeza', 0.18, 0.12 * osc(t, 0.3, f), 0); },
    libro: (a, t, f, u) => { espera(a, t, f, u); const m = miedo(u); a.gira('cabeza', 0.24 * (1 - m) + 0.02 * m, 0.09 * osc(t, 0.7, f) + 0.2 * m * osc(t, 0.4, f), 0); }, naipes: (a, t, f, u) => { espera(a, t, f, u); const k = max(0, osc(t, 0.8, f)) ** 6 * (1 - miedo(u)); a.gira('brazoD', -0.35 * k, 0.1 * k, 0); a.gira('antebrazoD', -0.2 * k, 0, 0); a.gira('cabeza', 0.14, 0.12 * osc(t, 0.5, f), 0); },
    pica: (a, t, f) => { const u = golpe(t, 0); a.anda(0, 0); a.gira('torso', 0.24 - 0.52 * u, 0.22 * u - 0.05, 0); a.gira('cabeza', 0.05 + 0.25 * u, -0.1 * u, 0); void f; }, pica2: (a, t) => { const u = golpe(t, 0.45, 2.5); a.anda(0, 0); a.gira('torso', 0.2 - 0.46 * u, 0.18 * u, 0); a.gira('cabeza', 0.05 + 0.2 * u, 0, 0); },
    cava: (a, t, f) => { const u = (t * 0.36 + f) % 1, baja = suave(0, 0.3, u) * (1 - suave(0.42, 0.62, u)), echa = suave(0.5, 0.68, u) * (1 - suave(0.75, 1, u)); a.anda(0, 0); a.gira('torso', 0.42 * baja + 0.06, 0.55 * echa, 0); a.gira('cabeza', 0.12, 0.1 * osc(t, 0.5, f), 0); },
    cura: (a, t, f) => { a.anda(0, 0); a.gira('torso', 0.1 + 0.03 * osc(t, 0.8, f), 0.08 * osc(t, 0.4, f), 0); a.gira('brazoI', 0.08 * osc(t, 1.7, f), 0, 0); a.gira('brazoD', 0.08 * osc(t, 1.7, f + 2), 0, 0); a.gira('cabeza', 0.22, 0.08 * osc(t, 0.5, f), 0); },
  };

  // ---------- los que ya estaban ----------
  avisar('Se llenan los bancos…'); await respiro();
  dentro.forEach(([k, x, lado, q = ''], i) => { if (ligera && i % 3 === 2) return; const [X1, Z, g] = sienta(x, lado); E.entra(k, tono(k, ropa(i), i), (a, t) => (hace[q] || espera)(a, t, i * 2.1, hora(t)), [X1, ASIENTO, Z, g], escala(k)); });
  apretados.forEach(([k, x, lado], i) => { if (ligera && i % 2) return; const [x1, z, g] = sienta(x, lado); E.pon(k, x1, ASIENTO, z, g, { fijo: 0.5, escala: escala(k) }); }); E.reparte((k, a) => { const i = Math.floor(a.x * 7.3 + a.z * 3 + 400); const [tela, manto] = ropa(i); return { tela, manto, orla: 0xb9a98c }; });
  enPie.forEach(([k, x, z, g, q], i) => E.entra(k, tono(k, /medico/.test(k) ? [0x3a3f48, 0x33353c] : /enfermera/.test(k) ? [0x8d939c, 0x8d939c] : /pico$|espuerta|cubo/.test(k) ? [0x34507a, 0x34507a] : ropa(i + 3), i + 2), (a, t) => { a.anda(0, 0); hace[q](a, t, i * 1.9, hora(t)); }, [x, 0, z, g], escala(k)));
  // Herido leve en la camilla del botiquín: tendido, tapado, despierto
  { const B = [14.9, -7.05]; const a = E.entra('w_g_manta', tono('', [0x6d5a4a, 0x59606a], 2), (q, t) => { q.anda(0, 0); q.gira('cabeza', 0.14, 0.2 * osc(t, 0.4), 0); }, [B[0] - 0.86, 0.87, B[1], 0], 0.96); a.g.rotation.order = 'YXZ'; a.g.rotation.set(-PI / 2, -PI / 2, 0); }
  // El que va y viene con la carretilla
  const grupo = (fn, donde2 = escena) => { const O = new Obra(), g = new T.Group(); fn(O); O.meshes(mats, g); donde2.add(g); return g; }, car = new T.Group(), rueda = new T.Group(), carga = new T.Group(); escena.add(car); grupo((O) => carro(O), car); rueda.position.set(0, 0.22, 1.5); car.add(rueda); grupo((O) => { for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, b = ((i + 1) / 16) * 2 * PI, p = (w, x, r) => [x, r * cos(w), r * sin(w)]; O.quad('hierro', p(a, -0.03, 0.22), p(a, 0.03, 0.22), p(b, 0.03, 0.22), p(b, -0.03, 0.22), C.hierro); } for (let i = 0; i < 3; i++) O.box('madera', 0, -0.2, 0, 0.03, 0.4, 0.05, { yaw: 0, color: C.maderaO, skip: '' }), O.box('madera', 0, -0.025, 0, 0.03, 0.05, 0.4, { color: C.maderaO, skip: '' }); }, rueda);
  car.add(carga); grupo((O) => { O.lathe('firme', 0, 0.62, 0.95, [[0.3, 0], [0.24, 0.16], [0.1, 0.25], [0, 0.26]], 9, { color: C.tierra }); for (let i = 0; i < 9; i++) O.box('canto', 0.2 * sin(i * 2.4) * (i / 9), 0.76 + 0.09 * (1 - i / 9), 0.95 + 0.26 * cos(i * 2.4) * (i / 9), 0.14, 0.1, 0.12, { yaw: i, color: C.tierra, bevel: 0.03, skip: '' }); }, carga);
  const peon = E.entra('w_r_carretilla', tono('', [0x5a4a3a, 0x3b3a36], 1), (a, t) => { const m = carretilla(t); a.g.position.set(m.x, 0, m.z); a.g.rotation.y = m.g; a.anda(m.x * 4.2, m.va ? 0.62 : 0.12 * abs(osc(t, 3))); a.gira('torso', m.llena ? 0.08 : 0.03, 0, 0); a.gira('cabeza', 0.02, 0.1 * osc(t, 0.6), 0); car.position.copy(a.g.position); car.rotation.y = m.g; carga.visible = m.llena; rueda.rotation.x = -m.x / 0.22; }, [0, 0, 0, 0]);

  // ---------- los de la calle ----------
  avisar('Pasa la gente por la calle…'); await respiro(); const P = [0, 0, 0];
  const vecinos = caminos.filter((_, i) => !ligera || i % 3 < 2).map((c, i) => {
    const { p, f } = c, banco = !!p.s, sentado = banco ? E.entra(p.s, tono(p.s, p.c, i), (a, t) => { const u = hora(t), m = lugar(c, u); a.g.visible = m.s >= c.L; if (a.g.visible) espera(a, t, i * 1.7, u); }, [f[0], ASIENTO, f[1], f[2]], escala(p.s)) : null; if (sentado) sentado.g.visible = false;
    const actor = E.entra(p.t, tono(p.t, p.c, i), (a, t) => {
      const u = hora(t), { s, vuelve } = lugar(c, u), g = donde(c, s, P), m = ella.test(p.t) ? 0.7 : 1, k = s * (nino.test(p.t) ? 5.6 : 3.9) * (vuelve ? -1 : 1), libre = !/nino$|viejo|rebeca|mayor|camilla/.test(p.t) || p.t === 'w_g_nino'; a.g.position.set(P[0], P[1], P[2]); a.g.visible = !(banco && s >= c.L);
      const giro = s <= 0 ? p.en[2] : s >= c.L ? f[2] : g + (vuelve ? PI : 0), dt = a.tt === undefined ? 9 : t - a.tt; let e = giro - (a.rr ?? giro); e -= 2 * PI * Math.round(e / (2 * PI)); a.rr = dt < 0 || dt > 1 ? giro : a.rr + e * min(1, dt * 7); a.tt = t; a.g.rotation.y = a.rr;
      if (s <= 0 || s >= c.L) { a.anda(0, 0); s <= 0 ? alma(a, t, i * 1.7) : espera(a, t, i * 1.7, u); a.gira('brazoI'); a.gira('brazoD'); return; }
      a.anda(k, 0.86, m); a.gira('torso', 0.07, 0.06 * sin(k), 0); a.gira('cabeza', vuelve ? -0.04 : 0.04, 0.14 * osc(t, 1.1, i), 0); if (libre && !/nino$/.test(p.t)) { a.gira('brazoD', 0.42 * sin(k)); a.gira('brazoI', -0.42 * sin(k)); }
    }, [p.en[0], 0, p.en[1], p.en[2]], escala(p.t)); return { c, actor, sentado };
  });
  // Quien señala la entrada
  E.entra(GUIA.t, tono('', [0x5c5238, 0x3b3a36], 1), (a, t) => { const u = hora(t), k = suave(SIRENA[0], SIRENA[0] + 2, u) * (1 - suave(33, 36, u)); a.anda(0, 0); alma(a, t, 3, 0.5); a.gira('brazoD', 0.95 * (1 - k) - 0.1 * k * osc(t, 3.4), 0, 0.12 * (1 - k)); a.gira('torso', 0.02, -0.18 * k + 0.08 * k * osc(t, 1.7), 0); }, [GUIA.x, 0, GUIA.z, GUIA.g]);

  // ---------- la sirena ----------
  const s = grupo((O) => sirena(O)); s.position.set(TORRE.x, 12.1 + TORRE.h + 0.2, TORRE.z); s.scale.setScalar(1.25); const plato = grupo((O) => { for (let i = 0; i < 6; i++) O.at(0, 0, 0, (i / 6) * 2 * PI, () => O.box('hierro', 0, 1.58, 0.1, 0.03, 0.3, 0.2, { color: C.zinc, skip: '' })); }, s);

  // ---------- luces ----------
  const puntos = bombillas(A.puntos.map((p) => [...p, 0xffb85c, 1]), { radio: 0.03, k: 7 }); escena.add(puntos); soltar.push(puntos.material);
  const orden = [4, 2, 5, 7, 13, 14, 15, 10, 0, 8, 16, 11, 6, 3], foc = orden.map((i) => { const [x, y, z] = A.puntos[i], s2 = faroles[i][2]; return [focos.pon(0xffa552, i === 13 ? 12 : 16, x, y + 0.05, z + 0.35 * s2, 7.5), i * 1.7]; });
  const lejos = lejania(A, escena, mats); soltar.push(lejos); void lamparas; void nivel; void tallas; void ZF; void BOCAS; void TAJO; void MONTON; void FONDO; void PASO; void MITAD; void cos;

  const mueve = (t) => { const u = hora(t), baja = 1 - 0.62 * miedo(u); LAMPARAS.value = baja; for (const [i, f] of foc) focos.brilla(i, baja * (0.94 + 0.06 * osc(t, 2.3, f)) * (0.9 + 0.1 * parpadeo(t * 0.35, f))); const v = suave(SIRENA[0] - 0.5, SIRENA[0] + 2, u) * (1 - suave(SIRENA[1] - 1, SIRENA[1] + 3, u)) + suave(FIN[0] - 0.5, FIN[0] + 2, u) * (1 - suave(FIN[1] - 1, FIN[1] + 3, u)); plato.rotation.y = v > 0 ? t * 9 : 0; dato.u = u; }; mueve(6);
  return { actualiza(t, c) { mueve(t); lejos.ve(c.position); }, vecinos, peon, lejos };
}
