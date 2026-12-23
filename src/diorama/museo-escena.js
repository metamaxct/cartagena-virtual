// Una mañana de visita: cola en la puerta, grupos con guía, gente que sube por el museo, sale al Teatro y se sienta en las gradas.
import * as T from '../../vendor/three.module.js';
import { afueras, uno } from './foto-maqueta.js';
import { lin } from './batel-barcos.js';
import { painted } from './pintura.js';
import { PLAZA, CALLE, SALA2, CORREDOR, plantas, rutas, senda, visitantes, puestos, MIRAN, suelo } from './museo-datos.js';
const { sin, cos, PI, round, floor, atan2, max } = Math;
const TELAS = [0xe9e6de, 0x2a3a5a, 0xc8574a, 0x4a7a8a, 0x2a2c30, 0xd9b24a, 0x6a8f5a, 0xe3b9a8, 0x7a4a7a, 0xb8c8d8, 0x9a2f3a, 0x3f6fae, 0xf1efe8, 0x57595e, 0xd98a4a], BAJOS = [0x2a3550, 0x8a7a5e, 0x3a3c40, 0xd8d0c0, 0x55606e], ella = /vestido|blusa|marinera|ella|abuela|nina|guia|sentada|sombrero|foto2/;
const ANDAN = ['w_camiseta', 'w_vestido', 'w_camisa', 'v_sombrero', 'w_blusa', 'w_mochila', 'w_polo', 'w_vestido2', 'w_abuela', 'w_marinera', 'w_nino', 'w_nina'];

export async function construir(X) {
  const { A, E, Ec, juego, mats, escena, nivel, rnd, soltar, avisar, respiro, focos, ligera } = X, medio = { alta: 1, media: 0.7, ligera: 0.4 }[nivel], s = (k) => rnd(0.95, 1.04) * (/nin[oa]/.test(k) ? 1 : ella.test(k) ? 0.94 : 1);
  const c = (k) => ({ tela: uno(rnd, TELAS), manto: /sentad/.test(k) ? uno(rnd, BAJOS) : uno(rnd, TELAS), orla: 0xe8e4da }), cuenta = { quietos: 0, andan: 0 };
  const pon = (e, k, x, y, z, r, op = {}) => { cuenta.quietos++; e.pon(k, x, y, z, r, { fijo: 0.2, c: c(k), escala: /sentad/.test(k) ? 1 : s(k), ...op }); };
  const marcha = (e, ruta, n, v, { lado = 0.45, cerrada = true, desde = 0, solos = false } = {}) => { const p = senda(rutas[ruta], cerrada); for (let i = 0; i < n; i++) { const q = (i / n) * p.L + desde + rnd(-0.8, 0.8), par = !solos && rnd() < 0.5 ? 2 : 1; for (let h = 0; h < par; h++) { const k = ANDAN[(i * 5 + h * 3 + ruta.length) % ANDAN.length]; cuenta.andan++; e.anda(k, p.fila(par > 1 ? (h - 0.5) * 0.72 : rnd(-lado, lado) * 0.5), v, q, { escala: s(k), c: c(k) }); } } };
  // ---------- el Teatro ----------
  avisar('Entran los visitantes…'); await respiro();
  for (const [x, y, z, r, sienta] of visitantes(rnd, round(190 * medio))) { const k = sienta ? (rnd() < 0.5 ? 'w_sentado' : 'w_sentada') : uno(rnd, MIRAN); pon(E, k, x, sienta ? y - 0.83 : y, z, r, sienta ? { fijo: 0.4 } : {}); }
  marcha(E, 'visita', round(74 * medio), 0.62, { cerrada: false, solos: true, lado: 0.5 }); marcha(E, 'alta', round(20 * medio), 0.8); marcha(E, 'escena', round(5 * medio), 0.6);
  marcha(E, 'iglesia', round(8 * medio), 0.7, { solos: true });
  // ---------- el museo: solo se dibuja con la sección abierta ----------
  avisar('Suben por el museo…'); await respiro(); const g = new T.Group(); escena.add(g); let abierto = false; const G = juego(g); G.mira = () => abierto; g.visible = false;
  marcha(G, 'vestibulo', round(26 * medio), 0.75, { solos: true, lado: 0.3 }); marcha(G, 'sala2', round(5 * medio), 0.4, { solos: true });
  for (const p of puestos(rnd, medio)) pon(p.e === 'G' ? G : E, p.k, p.x, p.y, p.z, p.r, { ...(p.mira ? { mira: p.mira } : {}), ...(p.k === 'v_guia' ? { c: { tela: 0x9a1f24, manto: 0x24262a, orla: 0xffffff } } : {}) });
  for (const [d, z, y] of [[150, 21, plantas[1]], [153.4, 21, plantas[1]], [131, 21.6, plantas[1]], [150.4, 21, plantas[2]], [131, 21, plantas[2]], [153.8, 24.4, plantas[2]]]) for (const a of [-0.5, 0.5]) if (rnd() < 0.8) pon(G, a > 0 ? 'w_sentada' : 'w_sentado', -d + a, y - 0.4, z + 0.73, PI, { fijo: 0.5 }); for (const [d, y, r] of [[148.8, plantas[1], 0], [134.4, plantas[1], 0], [128, plantas[2], 1.2]]) pon(G, uno(rnd, MIRAN), -d, y, 25.4, r);
  // ---------- calles y plaza ----------
  marcha(E, 'plaza', round(13 * medio), 1.05); marcha(E, 'plaza2', round(8 * medio), 0.95); marcha(E, 'calle', round(9 * medio), 1.05); marcha(E, 'calle2', round(7 * medio), 1); marcha(Ec, 'plazaR', round(11 * medio), 1); marcha(Ec, 'calleR', round(8 * medio), 1);
  for (const [z, k, r] of [[19.6, 'w_sentada', -PI / 2], [21.2, 'w_sentado', -PI / 2], [36.8, 'w_sentado', PI / 2], [37.6, 'w_sentada', PI / 2]]) pon(E, k, -168, PLAZA - 0.4, z, r);
  for (const e of [E, Ec, G]) e.reparte((k, a) => a.c);
  // ---------- luces del museo ----------
  if (focos) { const F = (hex, f, d, y, z, al) => focos.pon(hex, f, -d, y, z, al); for (const d of [115, 108.6, 121.6]) F(0xffc478, 9, d, PLAZA + 2.6, 18.6, 9); for (const d of [68, 60, 77, 84]) F(0xffb866, 9, d, CORREDOR + 2.4, d === 68 ? 22 : 18.6, 10); for (const d of [95.5, 101]) { F(0xfff2e0, 12, d, PLAZA + 7, 23, 14); F(0xfff4e6, 14, d, SALA2 + 7, 23, 16); } for (const [d, i] of [[151, 0], [131, 0], [151, 1], [131, 1], [151, 2], [131, 2]]) F(0xffe6c0, 8, d, plantas[i] + 3.1, 21, 9); F(0xf6f4ff, 10, 88.5, 5, 23, 16); F(0xf6f4ff, 8, 88.5, -8, 23, 14); F(0xfff0d8, 6, 141.5, PLAZA + 6, 20, 12); for (const d of [118, 112, 125]) F(0xffc478, 6, d, PLAZA + 2.6, 18.4, 7); for (const d of [64, 72, 80, 57]) F(0xffb866, 6, d, CORREDOR + 2.2, d < 73 && d > 63 ? 23.6 : 18.8, 7); }
  // ---------- pájaros ----------
  { A.molde('x_vencejo', (O) => { const n = lin(0x1c1a1a); O.quad('x', [0, 0.01, -0.09], [-0.025, 0, 0], [0, 0.01, 0.09], [0.025, 0, 0], n); O.quad('x', [0, 0.01, 0.09], [-0.025, 0, 0], [0, -0.02, 0], [0.025, 0, 0], n); for (const k of [-1, 1]) O.quad('x', [0, 0.01, 0.04], [0, 0.01, -0.02], [k * 0.2, 0.03, -0.09], [k * 0.1, 0.02, 0.035], n); });
    const n = round(34 * medio), m = painted({ strokes: 1, tone: 0.2, rough: 0.8, side: T.DoubleSide, instanced: false, key: 'vencejo' }); soltar.push(m); const v = Array.from({ length: n }, () => ({ x: rnd(-80, 30), z: rnd(8, 34), r: rnd(9, 26), y: rnd(26, 42), v: rnd(0.35, 0.7), f: rnd(0, 6) })), M = v.map(() => new T.Matrix4()), P = new T.Vector3(), eu = new T.Euler(0, 0, 0, 'YXZ'), q = new T.Quaternion(), u = new T.Vector3(1.5, 1.5, 1.5), vuela = (t) => v.forEach((o, i) => { const l = i % 2 ? 1 : -1, a = o.f + l * t * o.v; P.set(o.x + o.r * cos(a), o.y + 2.5 * sin(t * 0.6 + o.f), o.z + o.r * 0.7 * sin(a)); eu.set(0.1 * cos(t * 0.6 + o.f), atan2(-sin(a) * l, 0.7 * cos(a) * l), -0.6 * l + 0.25 * sin(t * 9 + o.f)); M[i].compose(P, q.setFromEuler(eu), u); }); vuela(6); E.reloj.push(vuela); E.repetir('x_vencejo', M, m, [], { radio: 0.6, movil: true, sombra: false }); }
  const lejos = afueras(escena, (O) => alrededor(O, rnd, !ligera), { ...mats, umbralLuz: 2, fuerzaLuz: 0 }, { borde: [-178, 52, -38, 56], alto: 60, dentro: [26, 54], choca: (x, y, z) => (z > 54 && x > -90 ? Math.min(1, max(0, (y - cerro(x, z) - 1) / 4)) : 1) }); soltar.push(lejos);
  return { g, cuenta, lejos, ponTecho(v) { abierto = !v; g.visible = abierto; }, actualiza(t, c2) { lejos.ve(c2.position); } };
}
const cerro = (x, z) => { const u = (x - 20) / 105, v = (z - 136) / 78; return 12 + 5 * max(0, Math.min(1, (x + 88) / 30)) + 26 * max(0, 1 - u * u - v * v) ** 1.4 + 1.5 * sin(x * 0.12) * sin(z * 0.15); };
// Alrededor, en volúmenes: calles y casas a la altura de cada borde, el cerro de la Concepción con su castillo en silueta y los montes [aproximado]
function alrededor(O, rnd, fino) {
  const q = (a, b, c, d, y, k = 1) => O.quad('fondoS', [a, y, d], [b, y, d], [b, y, c], [a, y, c], k), casa = (x, y, z, w, d) => { const h = 3.05 * (3 + floor(rnd() * 4)) - 0.4; O.box('fondoC', x, y, z, w, h, d, { color: lin(uno(rnd, [0xd8c8ac, 0xc8a488, 0xe0d8c8, 0xc89878, 0xd0b890, 0xb8a898])), skip: 'bt' }); q(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + h, uno(rnd, [0.9, 1.15, 1.35])); O.box('fondoS', x + w * 0.2, y + h, z, w * 0.3, 2.2, d * 0.3, { color: 1.5 }); };
  q(-480, -178, -400, 400, PLAZA - 0.06); q(-178, -56, -400, 4, PLAZA - 0.06); q(-56, 480, -400, -38, -0.56); q(52, 480, -38, 0, -0.56); q(-178, -88, 44, 400, CALLE - 0.1);
  for (let i = 0; i < 16; i++) { const z0 = (i * 56) / 16, z1 = ((i + 1) * 56) / 16, y = (z) => suelo(51.9, z) - 0.05; O.quad('fondoV', [52, y(z1), z1], [120, y(z1) - 3, z1], [120, y(z0) - 3, z0], [52, y(z0), z0], lin(0x7c7450)); }
  const n = fino ? 34 : 18, al = cerro; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x0 = -88 + (240 * i) / n, x1 = -88 + (240 * (i + 1)) / n, z0 = 56 + (156 * j) / n, z1 = 56 + (156 * (j + 1)) / n, y = (x, z) => (z < 57 ? suelo(max(-87, Math.min(51, x)), 55.9) - 0.05 : al(x, z)); O.quad('fondoV', [x0, y(x0, z1), z1], [x1, y(x1, z1), z1], [x1, y(x1, z0), z0], [x0, y(x0, z0), z0], lin(0x767648)); }
  for (let i = 0; i < (fino ? 420 : 120); i++) { const x = rnd(-60, 118), z = rnd(62, 190), h = rnd(1.2, 4.6), y = al(x, z) - 0.5; if ((x - 6) ** 2 + (z - 128) ** 2 < 420) continue; O.lathe('fondoV', x, y, z, [[0, 0], [h * 0.42, h * 0.3], [h * 0.3, h * 0.75], [0, h]], 6, { color: lin(uno(rnd, [0x4a5a30, 0x5a6a38, 0x3e4e2c, 0x6a6a44])) }); }
  { const y = al(6, 128) - 1; O.box('fondoL', 6, y, 128, 26, 9, 20, { color: lin(0xb89a70) }); O.box('fondoL', 0, y + 8, 128, 10, 7, 10, { color: lin(0xb89a70) }); for (let i = 0; i < 9; i++) O.box('fondoL', -5.6 + i * 2.9, y + 9, 118.4, 1.4, 1.2, 0.9, { color: lin(0xb89a70) }); }
  const m = fino ? 1 : 2; for (let i = 0; i < 22; i += m) { casa(-196 - rnd(0, 6), PLAZA, -60 + i * 12.5, 14, 11.5); if (i > 10) casa(-176 + i * 11.4, -0.6, -66 - rnd(0, 8), 10.6, 14); } for (let i = 0; i < 9; i += m) { casa(-172 + i * 10.4, CALLE - 4, 56 + rnd(0, 6), 9.8, 14); casa(70 + rnd(0, 8), -0.6, -34 + i * 11, 13, 10); }
  for (let i = 0; i < 18; i += m) for (let j = 0; j < 9; j += m) if (rnd() < 0.86) { const x = -150 + i * 19 + (j % 2) * 3, z = -96 - j * 23; if (x < -30 && z > -125) continue; casa(x, x > -56 ? -0.6 : PLAZA, z, 15.4 * m, rnd(12, 17) * m); }
  for (let i = 0; i < (fino ? 60 : 24); i++) { const a = (i / 60) * 2 * PI, r = rnd(250, 380); casa(-60 + r * sin(a), a > 1 && a < 2 ? -2 : PLAZA, r * cos(a) * 0.8, rnd(12, 20), rnd(12, 20)); }
}
