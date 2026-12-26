// El equipo en plena campaña: quien cava, quien mide, quien dibuja, quien lava tiestos y los vecinos que miran. Nadie es un retrato.
import * as T from '../../vendor/three.module.js';
import { alcanza } from './manos.js';
import { gentio, ronda, lejania, grupo, osc, lin } from './aire.js';
import { B, PASOS, talud, ESCENA as S, HORNO, DINTEL, CALLE, suelo } from './excavacion-datos.js';
import { tripode } from './excavacion-obra.js';
const { PI } = Math, H = PI / 2, RODILLA = 0.44;
// Manzanas de alrededor, sin detalle: sólo se ven al bajar la cámara a la calle
const r = (i) => Math.abs(Math.sin(i * 91.7 + 2.3) * 43758.5) % 1;
function ciudad(O) { let n = 0; for (let x = -130; x < 160; x += 15.5) for (let z = -110; z < 130; z += 17) { if (x > B[0] - 14 && x < B[1] + 14 && z > B[2] - 14 && z < B[3] + 12) continue; n++; const w = 12 + 3 * r(n), d = 11 + 3 * r(n + 9), h = 7 + 3.1 * Math.floor(4 * r(n + 5)), k = lin([0xd8ccb0, 0xc8a888, 0xb8c0bc, 0xd8c49a, 0xc4b4a4][n % 5]), y = CALLE - 1.6; O.box('encalado', x, y, z, w, h + 1, d, { color: k }); O.box('encalado', x + 2, y + h, z, 3, 3.2, 3, { color: k }); for (const s of [-1, 1]) for (let v = 0; v * 3.1 + 2 < h; v++) for (let u = 0; u < 4; u++) O.box('negro', x - w / 2 + (u + 0.5) * (w / 4), y + 1.8 + v * 3.1, z + s * (d / 2), 1.1, 1.6, 0.1, {}); } }
export async function construir(X) {
  const { A, mats, escena, soltar, avisar, respiro } = X, t4 = (i, ...c) => c[i % c.length];
  const viste = (k, i) => /w_g_|vecino/.test(k) ? { tela: t4(i, 0x4a4a52, 0x5a4a3c, 0x3e4a44, 0x6a4a44), manto: t4(i, 0x3a3634, 0x5a5650), orla: 0xb0a890 } : { tela: t4(i, 0x7a3438, 0x3a5a6a, 0xb09a68, 0x4c5f44, 0x8a8478, 0x3c4460, 0xa8603a), manto: t4(i, 0x4a4038, 0x3a3f48), orla: 0xc0b090 };
  const G = gentio(X, viste, suelo), { pon, anda } = G, [p, i, b, m] = PASOS.map((q) => q[2]), rod = (k, x, z, g, y) => pon(k, x, z, g, 'manos', { y: y - RODILLA + 0.01 }); avisar('Un paletín roza una letra…'); await respiro();
  // Alrededor del dintel
  const D = DINTEL; rod('w_ex_cava2', D.x - 1.55, D.z + 1.1, PI - 0.5, 0.02); rod('w_ex_cava', D.x + 1.3, D.z - 1.15, -0.25, 0.55); pon('w_ex_lee', D.x + 1.95, D.z + 0.75, -1.9, 'quieto', { y: 0.02 }); pon('w_ex_senala', D.x - 2.3, D.z - 0.7, 1.45, 'quieto', { y: 0.02 }); pon('w_ex_foto', D.x + 3.0, D.z + 1.9, -2.1, 'quieto', { y: 0.02 }); pon('w_ex_dibuja', D.x - 0.9, D.z - 1.75, 0.35, 'quieto', { y: 0.19 });
  // La puerta del aditus y el fondo
  rod('w_ex_cava3', 15.4, -0.7, 1.9, 0.05); rod('w_ex_cava2', 11.2, -2.2, 1.2, 0.02); pon('w_ex_cubo', 13.8, -1.8, -1.6, 'carga', { y: 0.05 });
  const G2 = gentio({ ...X, E: X.Ec }, viste, talud), t2 = (k, x, z, g, f, d = 0) => G2.pon(k, x, z, g, f, { y: talud(x, z) + d }); t2('w_ex_pico', 10.4, -8.2, 2.6, 'maza'); t2('w_ex_cava', 12.8, -6.6, 2.2, 'manos', -RODILLA + 0.02); { const s = Math.sin(2), c = Math.cos(2), y = talud(14.6, -9.4) + 0.655, L = new T.Vector3(); t2('w_ex_carro', 13.55, -8.92, 2.0, (a, t) => { a.anda(0, 0); a.gira('torso', 0.1, 0, 0); a.gira('cabeza', 0.05, 0.25 * Math.sin(t * 0.4), 0); for (const [l, k] of [['I', 1], ['D', -1]]) alcanza(a, l, L.set(14.6 + 0.27 * k * c - 0.93 * s, y, -9.4 - 0.27 * k * s - 0.93 * c)); }); } t2('w_ex_cubo', 7.8, -10.6, 0.9, 'carga'); G2.fin();
  // Las terrazas
  rod('w_ex_cava3', -11.9, -11.0, 2.4, p); pon('w_ex_cubo', -7.7, -10.6, 1.2, 'carga', { y: p }); rod('w_ex_cava2', -11.9, -6.9, -2.2, i); rod('w_ex_cava', -6.0, -7.6, -1.6, i); pon('w_ex_agacha', -1.0, -7.6, 1.6, 'manos', { y: i }); rod('w_ex_cava', -8.6, -2.8, 3.4, b); rod('w_ex_cava2', -5.5, -4.9, -1.4, b); pon('w_ex_dibuja', -9.8, -2.75, 0.2 + PI, 'quieto', { y: b }); rod('w_ex_cava3', -11.6, 0.6, -1.7, m); rod('w_ex_cava', -7.5, 1.1, 2.6, m); pon('w_ex_foto', -4.6, 1.5, -1.0, 'quieto', { y: m });
  // La plataforma: tinte, nivel y mira
  const Y = S.y; rod('w_ex_cava2', HORNO.x + 1.4, HORNO.z + 2.4, -2.5, Y); pon('w_ex_senala', HORNO.x - 3.2, HORNO.z + 2.6, 2.2, 'habla', { y: Y }); pon('w_ex_cubo', -2.6, 6.2, -1.9, 'carga', { y: Y }); pon('w_ex_nivel', 16.0, 8.86, -1.72, 'quieto', { y: Y }); pon('w_ex_mira', 10.0, 7.2, 1.35, (a, t) => { a.anda(0, 0); a.gira('cabeza', 0.02, 0.2 * osc(t, 0.4), 0); }, { y: Y });
  { const g = grupo(mats, escena, tripode); g.position.set(15.42, Y, 8.78); g.rotation.y = -1.72; } rod('w_ex_cava', -4, 12.7, 0.2 + PI, -1.9);
  // Mesas y criba
  const c = suelo(-18, 20); pon('w_ex_agacha', -21.6, 19.95, PI, 'manos', { y: c }); pon('w_ex_lee', -20.4, 18.1, 0, 'manos', { y: c }); pon('w_ex_dibuja', -15.6, 20.2, PI - 0.1, 'quieto', { y: c }); pon('w_ex_lee', -17.2, 20.1, PI + 0.1, 'manos', { y: c }); pon('w_ex_cubo', -10.4, 21.6, -2.4, 'carga', { y: c }); pon('w_ex_agacha', -12.4, 20.6, 1.6, 'manos', { y: c });
  // Los que miran por encima de la valla
  [['w_g_viejo', 2.0, 16.0, PI], ['w_ex_vecino', 3.2, 15.8, PI + 0.1], ['w_g_senora', 5.0, 15.9, PI - 0.2], ['w_g_senora_rebeca', 6.0, 16.2, PI + 0.3, 'habla'], ['w_ex_chico', 7.4, 15.7, PI], ['w_ex_chica', 8.2, 15.7, PI + 0.1], ['w_ex_vecino', 9.4, 15.9, PI - 0.1], ['w_g_viejo', -3.4, 16.1, PI + 0.2], ['w_ex_vecino', -4.6, 15.9, PI], ['w_g_senora', -8, 16.2, PI - 0.1], ['perro', 6.7, 17.4, 2.4]].forEach((a) => pon(...a));
  { const r = ronda([[13, 16.6], [15, 13.2], [15, 12.6], [15.4, 16.8], [18.4, 21.8], [16.6, 22]], (x, z) => (z < 14.4 ? Math.max(1.0, suelo(x, z)) : CALLE), 0.6); anda('w_ex_cubo', r, 0.7, 2, { brazos: 0, falda: 0 }); } { const r = ronda([[-30, 24.6], [30, 24.8], [30, 25.8], [-30, 25.6]], suelo, 0.5); [['w_g_senora_rebeca', 10], ['w_ex_vecino', 58], ['w_g_viejo', 96]].forEach(([k, s]) => anda(k, r, 0.6, s, { falda: 0.4, brazos: 0.3 })); }
  for (const [x, z, y, g] of [[46, -8, 27.4, 1], [40, 1.6, 15.75, 2]]) A.pon('gaviota', x, y, z, g); G.fin(); await respiro();
  const lejos = lejania(A, escena, mats, { borde: B, y: CALLE - 1.5, montes: [[-230, -70, 110, 90, 60, 1], [240, 40, 90, 110, 78, 3], [-60, -300, 160, 90, 52, 2], [110, -260, 140, 80, 64, 5]], dibuja: ciudad }); soltar.push(lejos); void H;
  return { actualiza(t, c2) { lejos.ve(c2.position); } };
}
