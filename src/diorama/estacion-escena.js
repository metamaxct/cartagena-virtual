// Una mañana en la estación: el expreso coge presión, la máquina de maniobras va y viene, y la gente compra, espera y se despide.
// Todas las personas son inventadas; ninguna es un retrato.
import { coge } from './manos.js';
import * as T from '../../vendor/three.module.js';
import { vuelta } from './foto-maqueta.js';
import { Obra } from './obra.js';
import { Humo } from './humo.js';
import { creaCoche } from './palacio-plaza.js';
import { carrera } from './palacio-paseos.js';
import { C, LAMPARAS, RELOJ, RAIL, lampara, lejania, carretilla } from './estacion-obra.js';
import { pequena, vagon, par, bielaP, RUEDAS_P, EJES_V } from './estacion-tren.js';
import { CICLO, CALLE, Y, FONDO, TREN, VAGA, BANCOS, TAQUILLA, asiento, sentados, quietos, vecinos, rutas, plaza, PARADA, maniobra } from './estacion-datos.js';
const { sin, cos, max, min, abs, PI, atan2 } = Math, H = PI / 2, TAU = 2 * PI, osc = (t, w, f = 0) => sin(t * w + f);
const PIEL = [0xd9a27a, 0xc68a60, 0xe2b18c, 0xcf9870], PELO = [0x2a1c14, 0x1c1614, 0x3a281c, 0x4a3424], ella = /viajera|huertana|despide|espera|dama|mujer|florista/, viejos = /viajero2|abuelo|jefe/, nino = /nin[oa]/;
const DAMA = [[0xd8c6a8, 0x7a4a3a], [0x7f92a6, 0x3a4658], [0xb98a86, 0x6a3a3a], [0xe6dccb, 0x5a6a52], [0x8a7a9a, 0x4a3a52], [0x9a9a7a, 0x4c4a36]], SENOR = [[0x5a5a5e, 0x4a4a50], [0x7a6a54, 0x54483a], [0x34373e, 0x2c2e34], [0xb3a486, 0x9a8c70], [0x4c5a6a, 0x3a4450]], OBRERO = [[0x5c7088, 0x4a4238], [0x8a7a62, 0x3c3a38], [0x6a5a4a, 0x35322e], [0x4a5a72, 0x4c4032]];
const tono = (k, i) => { const l = /obrero|mozo|maquinista|fogonero|engrasa|abuelo/.test(k) ? OBRERO : ella.test(k) ? DAMA : SENOR, [tela, manto] = /marino/.test(k) ? [0x26304a, 0x26304a] : l[(i * 5 + 1) % l.length]; return { piel: PIEL[(i * 3) % 4], pelo: viejos.test(k) ? 0x8f8a84 : PELO[(i * 3 + 1) % 4], mujer: ella.test(k), tela, manto, orla: 0xe0d2b4, opciones: { seda: ella.test(k) ? 0.35 : 0.08 } }; };
const escala = (k, i) => (nino.test(k) ? 1 : ella.test(k) ? 0.95 : 0.98 + 0.02 * (i % 3));

export async function construir(X) {
  const { A, E, mats, escena, uT, soltar, avisar, respiro, focos, ligera, dato, rnd } = X, fino = !ligera, grupo = (fn, donde = escena) => { const O = new Obra(), g = new T.Group(); Obra.sencilla = ligera; try { fn(O); O.meshes(mats, g); } finally { Obra.sencilla = false; } donde.add(g); return g; };
  const alma = (a, t, f, k = 1) => { a.gira('torso', 0.012 * osc(t, 1.4, f), 0.05 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.03 + 0.04 * osc(t, 0.5, f), 0.3 * k * osc(t, 0.37, f * 2), 0); };
  const hace = {
    mira: alma, charla: (a, t, f) => { alma(a, t, f, 0.45); const k = max(0, osc(t, 0.7, f)); a.gira('brazoD', -0.16 * k, 0, 0); a.gira('antebrazoD', -0.45 * k + 0.12 * k * osc(t, 3.1, f), 0, 0); a.gira('cabeza', 0.05 * osc(t, 1.9, f), 0.12 * osc(t, 0.6, f), 0); },
    compra: (a, t, f) => { alma(a, t, f, 0.3); a.gira('torso', 0.07 + 0.03 * osc(t, 0.6), 0, 0); }, adios: (a, t, f) => { alma(a, t, f, 0.4); a.gira('antebrazoD', 0, 0, 0.32 * osc(t, 4.2, f)); a.gira('brazoD', 0.04 * osc(t, 4.2, f), 0, 0.06 * osc(t, 4.2, f)); }, jefe: (a, t, f) => { alma(a, t, f, 0.8); const u = t % 30, k = max(0, min(1, u - 4)) * max(0, min(1, 9 - u)); a.gira('antebrazoD', -0.5 * k, 0, 0.2 * k); },
  };
  // ---------- los que están ----------
  avisar('Llega la gente al andén…'); await respiro();
  quietos.forEach(([k, x, z, g, q], i) => { if (ligera && i % 3 === 1) return; E.entra(k, tono(k, i), (a, t) => { a.anda(0, 0); (hace[q] || alma)(a, t, i * 1.9); }, [x, 0, z, g], escala(k, i)); });
  sentados.forEach(([k, b, u], i) => { if (ligera && i % 2) return; const [x, z, g] = asiento(BANCOS[b], u); E.entra(k, tono(k, i + 3), (a, t) => alma(a, t, i * 2.3, 0.7), [x, 0.46, z, g], escala(k, i)); });
  vecinos.forEach(([k, x, z, g, q, h], i) => { if (ligera && i % 2) return; E.entra(k, tono(k, i * 2 + 1), (a, t) => { if (!h) a.anda(0, 0); (hace[q] || alma)(a, t, i * 2.7 + 1); }, [x, Y.piso + 0.02 + h, z, g], escala(k, i)); });
  E.entra('j_taquilla', tono('senor', 2), (a, t) => { a.anda(0, 0); alma(a, t, 1, 0.4); a.gira('antebrazoD', 0.12 * osc(t, 0.9), 0.15 * osc(t, 0.45), 0); }, [TAQUILLA.x, 0, TAQUILLA.z - 0.42, 0], 1);
  E.entra('j_engrasa', tono('obrero', 1), (a, t) => { a.anda(0, 0); a.gira('torso', 0.06 + 0.05 * osc(t, 0.5), 0.12 * osc(t, 0.23), 0); a.gira('cabeza', 0.1, 0.12 * osc(t, 0.6), 0); }, [7.55, -0.62, -29.9, H], 1);
  // Maquinista y fogonero del expreso
  E.entra('j_maquinista', tono('obrero', 0), (a, t) => { a.anda(0, 0); alma(a, t, 0.7, 1.1); }, [TREN.x - 0.55, RAIL + 1.6, TREN.z - 3.9, -0.5], 0.95); E.entra('j_fogonero', tono('obrero', 2), (a, t) => { const u = (t % 5) / 5, k = max(0, sin(u * TAU)); a.anda(0, 0); a.gira('torso', 0.28 * k, 0.5 * sin(u * TAU + 0.8), 0); a.gira('cabeza', 0.1, 0, 0); }, [TREN.x + 0.45, RAIL + 1.6, TREN.z - 4.35, 0.2], 0.95);

  // ---------- los que andan ----------
  avisar('Pasan los viajeros…'); await respiro(); const T0 = new T.Vector3();
  rutas.forEach((r, j) => { const v = vuelta(r.p, 1.1), camino = { L: v.L, en: (s, d) => { const g = v.en(s, d); d.y = 0; return g; } }, vel = (v.L * (r.v || Math.max(1, Math.round((0.72 * CICLO) / v.L)))) / CICLO; r.van.forEach(([k, s], i) => { if (ligera && i % 2) return; const carga = /j_viaj|mozo|huertana|sombrilla/.test(k), a = E.caminar(k, tono(k, i * 2 + j), camino, vel, s, { brazos: carga ? 0 : 0.8, falda: ella.test(k) ? 0.5 : 0.85, escala: escala(k, i) }); if (k === 'j_mozo_carro') { const g = grupo((O) => carretilla(O, rnd), a.g || escena), paso = a.gesto; a.gesto = (q, t) => { paso(q, t); coge(q, 'I', g, 0.2, 0.98, 0.32); coge(q, 'D', g, -0.2, 0.98, 0.32); }; const w = grupo((O) => { for (const x of [-0.36, 0.36]) O.at(x, 0, 0, 0, () => { for (let n = 0; n < 14; n++) { const p = (n / 14) * TAU, q = ((n + 1) / 14) * TAU, P = (e, u, R) => [u, R * cos(e), R * sin(e)]; O.quad('hierro', P(p, -0.03, 0.3), P(q, -0.03, 0.3), P(q, 0.03, 0.3), P(p, 0.03, 0.3), C.hierro); for (const u of [-0.03, 0.03]) O.quad('hierro', ...(u > 0 ? [P(p, u, 0.24), P(p, u, 0.3), P(q, u, 0.3), P(q, u, 0.24)] : [P(q, u, 0.24), P(q, u, 0.3), P(p, u, 0.3), P(p, u, 0.24)]), C.hierro); } for (let n = 0; n < 4; n++) { const e = (n / 4) * PI; O.stack.push(O.stack.at(-1).clone().multiply(new T.Matrix4().makeRotationX(e))); O.normals.push(new T.Matrix3().getNormalMatrix(O.stack.at(-1))); O.box('madera', 0, -0.25, 0, 0.03, 0.5, 0.035, { color: C.nogal, skip: '' }); O.stack.pop(); O.normals.pop(); } }); }, g); w.position.set(0, 0.3, 1.35); E.reloj.push((t) => { w.rotation.x = ((s + vel * t) / 0.3) % TAU; }); } }); }); void T0;

  // ---------- coche de caballos ----------
  avisar('Espera un coche en la puerta…'); await respiro();
  { const v = vuelta(plaza, 3.8), pa = new T.Vector3(), pb = new T.Vector3(); let s0 = 0, mejor = 9; for (let s = 0; s < v.L; s += 0.1) { v.en(s, pa); const d = Math.hypot(pa.x - PARADA[0], pa.z - PARADA[1]); if (d < mejor) { mejor = d; s0 = s; } } const vel = 2.2, a0 = 0.55, para = CICLO - (v.L - (vel * vel) / a0) / vel - (2 * vel) / a0, ande = carrera(v.L, { v: vel, para, a: a0 }), F = 40, ctx = { mats, uT, fino, grupo: new T.Group() }, coche = creaCoche(ctx); escena.add(coche.grupo);
    const cochero = E.entra('v_cochero_s', { piel: PIEL[1], pelo: PELO[0], tela: 0x2c3444, manto: 0x4a4038, orla: 0xb08a3c }, (a, t) => { a.anda(0, 0); a.gira('cabeza', 0, 0.35 * osc(t, 0.35), 0); }, [0, 0, 0, 0]); coche.grupo.add(cochero.g); cochero.g.position.set(...coche.asientoCochero);
    const caballo = E.entra('v_caballo', { tela: 0x5a3420, piel: 0x5a3420, pelo: 0x1d1410, manto: 0x5a3420, orla: 0xb08a3c }, (a, t) => { const { s, v: w } = ande(t + F), k = min(1, w / 2.2), e = s * 2.2, A1 = 0.42 * k, q = sin(e), c = cos(e); a.gira('brazoI', -A1 * q); a.gira('musloD', -A1 * q); a.gira('brazoD', A1 * q); a.gira('musloI', A1 * q); a.gira('antebrazoI', A1 * max(0, c)); a.gira('antebrazoD', A1 * max(0, -c)); a.gira('piernaD', 1.1 * A1 * max(0, c)); a.gira('piernaI', 1.1 * A1 * max(0, -c)); a.gira('cabeza', 0.04 * k * sin(2 * e) + (1 - k) * (0.12 + 0.12 * max(0, osc(t, 0.7)) ** 3), 0.1 * osc(t, 0.5) * (1 - k), 0); }, [0, 0, 0, 0]); coche.grupo.add(caballo.g); caballo.g.position.set(...coche.tiro);
    dato.coche ||= [0, 1, 7]; X.coche = (t) => { const { s, v: w } = ande(t + F); v.en(s0 + s - 1.3, pa); v.en(s0 + s + 1.3, pb); coche.grupo.position.set((pa.x + pb.x) / 2, CALLE + 0.012 * abs(sin(t * 7)) * min(1, w / 2.2), (pa.z + pb.z) / 2); coche.grupo.rotation.y = atan2(pb.x - pa.x, pb.z - pa.z); for (const r of coche.ruedas) r.rotation.x = (s / (r.userData.radio || 0.6)) % TAU; dato.coche[0] = coche.grupo.position.x; dato.coche[2] = coche.grupo.position.z; dato.trote = min(1, w / 2.2); }; }

  // ---------- máquina de maniobras ----------
  avisar('Engancha la máquina de maniobras…'); await respiro(); const vag = new T.Group(); escena.add(vag); vag.position.set(VAGA.x, RAIL, VAGA.cerca); grupo((O) => pequena(O, fino), vag); const giran = [], eje = (r, z, n, m, donde) => { const g = grupo((O) => par(O, r, n, fino, m), donde); g.position.set(0, r, z); giran.push([g, r]); };
  for (const z of RUEDAS_P.z) eje(RUEDAS_P.r, z, RUEDAS_P.n, 0.24, vag); const biel = [1, -1].map((s) => grupo((O) => bielaP(O, s), vag)); VAGA.vagones.forEach((z, i) => { const g = new T.Group(); g.position.z = z; vag.add(g); grupo((O) => vagon(O, VAGA.largo, i ? 'mineral' : 'esparto', fino), g); for (const e of EJES_V(VAGA.largo)) eje(0.5, e, 9, 0, g); });
  const mq = E.entra('j_maquinista', tono('obrero', 3), (a, t) => { a.anda(0, 0); alma(a, t, 2, 1.2); }, [0, 0, 0, 0], 0.93); vag.add(mq.g); mq.g.position.set(0.5, 1.28, -2.55);
  // Vapor y humo
  const h1 = new Humo(uT, [{ p: [TREN.x, RAIL + 4.25, TREN.z + 4.3], fuego: 0, h: 12, r: 0.42 }, { p: [TREN.x - 1.2, RAIL + 0.5, TREN.z + 4.3], fuego: -0.55, h: 2.2, r: 0.3 }, { p: [TREN.x + 0.12, RAIL + 3.55, TREN.z - 2.4], fuego: -0.7, h: 4, r: 0.12 }], ligera ? 0.5 : 1), h2 = new Humo(uT, [{ p: [0, 3.55, 2.6], fuego: 0, h: 8, r: 0.32 }, { p: [1.15, 0.45, 3.2], fuego: -0.5, h: 1.6, r: 0.22 }], ligera ? 0.5 : 1); escena.add(h1.malla); vag.add(h2.malla); soltar.push(h1, h2);

  // ---------- reloj y luces ----------
  const relojG = new T.Group(); A.capa.g.add(relojG); relojG.position.set(0, RELOJ.y, RELOJ.z); const aguja = (l, w) => grupo((O) => { O.box('hierro', 0, -0.14, 0, w, l, 0.014, { color: C.hierro, skip: '' }); O.lathe('hierro', 0, -0.03, 0, [[0.03, 0], [0.03, 0.06]], 8, { color: C.hierro }); }, relojG), hora = aguja(0.58, 0.075), minuto = aguja(0.84, 0.045); minuto.position.z = 0.02;
  grupo((O) => { for (const [x, y, z] of LAMPARAS) lampara({ O, fino }, x, y, z, 6.1); for (const x of [-9.3, 0, 9.2, 15.6, -15.6]) lampara({ O, fino: false }, x, Y.piso + 2.5, -5.6, Y.techo - 0.05); });
  for (const [x, y, z] of LAMPARAS) focos.pon(0xffc98a, 13, x, y - 0.1, z, 9.5); focos.pon(0xffc98a, 8, TAQUILLA.x, 2.3, TAQUILLA.z - 0.35, 4); for (const x of [0, -12, 12]) focos.pon(0xffd09a, 15, x, Y.piso + 2.6, -4.6, 11); focos.pon(0xff7a2a, 9, TREN.x, RAIL + 2.0, TREN.z - 3.4, 3.2);
  const lejos = lejania(A, escena, mats); soltar.push(lejos); dato.maquina ||= [VAGA.x, 1, 0]; dato.va ||= 0; void FONDO;
  const mueve = (t) => { const m = maniobra(t), d = m.z - VAGA.cerca; vag.position.z = m.z; vag.position.y = RAIL + (m.va ? 0.004 * osc(t, 21) : 0); for (const [g, r] of giran) g.rotation.x = d / r; const a = d / RUEDAS_P.r; biel.forEach((g, i) => { const f = a + (i ? H : 0); g.position.set(0, RUEDAS_P.r + 0.24 * cos(f), 0.24 * sin(f)); }); dato.maquina[2] = m.z; dato.va = m.va ? 1 : 0; const q = 9 * 60 + 12 + t / 60; minuto.rotation.z = -((q % 60) / 60) * TAU; hora.rotation.z = -((q % 720) / 720) * TAU; X.coche(t); }; mueve(6);
  return { actualiza(t, c) { mueve(t); lejos.ve(c.position); }, lejos, vag };
}
