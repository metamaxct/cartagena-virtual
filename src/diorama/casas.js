// Montaje de las casas con patio: vecinas, oficios, chiquillos, recua y cuatro casas cuyo tejado se levanta.
import * as T from '../../vendor/three.module.js';
import { unpack } from './piezas.js';
import { Obra, dice } from './obra.js';
import { Camino, PIEL, PELO } from './reparto.js';
import { elenco } from './elenco.js';
import { Humo } from './humo.js';
import { obra as levanta, materiales } from './casas-obra.js';
import { MANTAS } from './alcazaba-escena.js';
import { sonidos, TELAR, MUELA, SOGA, MAZO, PISON, ESCOBA, PULSO } from './casas-sonido.js';
import { medidas as M, casas, contorno, macizo, suelo, calle, salas, vistas, luz, libre, puestos, oficios, rutas, pozos, tajo, amasijo, tendedero, YS, YN } from './casas-datos.js';
import { ficha } from './casas-ficha.js';

export { luz };
const { sin, cos, PI, max, min, atan2, hypot, round, abs } = Math, TAU = 2 * PI, H = PI / 2, suave = T.MathUtils.smoothstep, mezcla = T.MathUtils.lerp;
export const recursos = './assets/dioramas/casas.bin.gz';
const TALLADAS = { olivo: ['tallaOlivo', [18, 62], { radio: 4 }], mata: ['tallaMata', [12, 50], { radio: 1.5 }] };
const ALJUBAS = [0xf1e8d4, 0x2f5a78, 0xb0452e, 0xe6d3ac, 0x5e7a4a, 0xc79a52, 0x7a2f3e], PARDOS = [0xe6d3ac, 0xd8b98a, 0xc98a5a, 0xb9a06e, 0x9a7a58], VELOS = [0xf4ead6, 0xe9d6b8, 0x3f6480, 0xb5523a, 0x6b3a58, 0xf0e2c6, 0x5e7a55], SAYAS = [0xb5523a, 0x3f6480, 0xc79a52, 0x5e7a55, 0x7a2f3e, 0xe6d3ac], ORLAS = [0xd9a441, 0x9b2d27, 0x2f4a72, 0xe8d8b0], cuero = 0x5a3320, NINO = 0.7, respiro = () => new Promise((r) => setTimeout(r, 0));

export async function crear({ nivel, leer, avisar }) {
  const uT = { value: 6 }, escena = new T.Group(), soltar = [], rnd = dice(1209), lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel], densidad = { alta: 1, media: 0.75, ligera: 0.5 }[nivel], ligera = nivel === 'ligera', abierta = Object.fromEntries(Object.entries(salas).map(([k, s]) => [k, { ...s, abierta: false }]));
  avisar('Desembalando las figuras…'); const tallas = unpack(await leer(recursos)); await respiro();
  avisar('Levantando las tapias…'); const mats = materiales(uT); let A; Obra.sencilla = ligera; try { A = levanta(mats, escena, { nivel }); } finally { Obra.sencilla = false; }
  soltar.push(...A.fuera); Obra.junta(A.O, ...Object.values(A.capas).map((c) => c.R)); A.O.meshes(mats, escena); for (const c of Object.values(A.capas)) { c.R.meshes(mats, c.g); escena.add(c.g); } await respiro();
  const reparto = (donde) => elenco({ tallas, escena: donde, uT, lod, rnd }), E = reparto(escena), EC = Object.fromEntries(Object.entries(A.capas).map(([n, c]) => [n, reparto(c.g)])), todos = [E, ...Object.values(EC)], { uno, reloj, entra, caminar } = E, vis = (l) => (ligera ? l.map((v) => v * 0.7) : l);
  for (const [k, [m, lim, op]] of Object.entries(TALLADAS)) E.repetir(k, A.piezas[k], mats[m], vis(lim), op);

  // ---------- vecinos parados ----------
  avisar('Se abren las puertas…'); await respiro();
  for (const [k, casa, x, z, g, h, mira] of puestos) { const y = casa ? casas[casa].y + 0.03 + h : suelo(x, z); E.pon(k, x, y, z, mira ? atan2(mira[0] - x, mira[1] - z) : g, { ...(mira ? { mira } : {}), ...(/nin/.test(k) ? { escala: NINO } : {}) }); }
  // Arriba: galería, terrados y el techo que se está haciendo
  const G = EC.grande, ta = YS + M.terrado, tn = YN + M.terrado; G.pon('a_senora', -9.0, ta, 4.1, 0.3, { mira: [-6, 8] }); G.pon('a_senora', -6.4, ta, 4.05, -0.6, { mira: [-8, 8] }); EC.telar.pon('a_senora', -3.2, tn, -3.4, 1.2, { mira: [0, -4] }); EC.pozo.pon('a_viejo', 4.2, ta, 4.2, -1.2, { mira: [-6, 4] });
  const via = (r, y) => new Camino(r.flatMap(([x, z], i) => { if (!i) return [[x, z]]; const [a, b] = r[i - 1], n = max(1, round(hypot(x - a, z - b) / 0.6)); return Array.from({ length: n }, (_, q) => [mezcla(a, x, (q + 1) / n), mezcla(b, z, (q + 1) / n)]); }).map(([x, z]) => [x, y ?? suelo(x, z), z]));
  for (let i = 0; i < round(5 * densidad); i++) E.anda(['a_hombre', 'a_senora', 'a_viejo', 'a_cantaro', 'a_peon'][i], via(rutas.calle), rnd(0.55, 0.85), i * 11.5); for (let i = 0; i < round(5 * densidad); i++) E.anda(['a_senora', 'a_hombre', 'a_peon', 'a_viejo', 'a_senora'][i], via(rutas.sur), rnd(0.6, 0.9), i * 13);
  E.anda('a_cantaro', via(rutas.agua, YS + 0.03), 0.42, 1);
  const viste = (k) => (/senora|cantaro|^d_/.test(k) ? { tela: uno(SAYAS), manto: uno(VELOS), orla: uno(ORLAS) } : /peon|trenza/.test(k) ? { tela: uno(PARDOS), orla: 0x9b2d27 } : { tela: uno(ALJUBAS), manto: uno([0x6a4a34, 0xe9dcc0, 0x3c4a58]), orla: uno(ORLAS) }); for (const e of todos) e.reparte(viste);

  // ---------- oficios ----------
  avisar('Suena el telar…'); await respiro();
  const osc = (t, w, f = 0) => sin(t * w + f), modo = (t, n) => ((t % n) + n) % n, pulso = (t, a, b, r = 0.8) => suave(t, a, a + r) - suave(t, b - r, b), alma = (a, t, f, k = 1) => { a.gira('torso', 0.02 * osc(t, 0.8, f), 0.07 * k * osc(t, 0.37, f), 0.015 * osc(t, 0.5, f)); a.gira('cabeza', 0.05 * osc(t, 0.9, f), 0.25 * k * osc(t, 0.31, f), 0.03 * osc(t, 0.6, f)); a.anda(0, 0); };
  const suelta = (fn, donde = escena) => { const o = new Obra(), g = new T.Group(); fn(o); o.meshes(mats, g); donde.add(g); return g; }, sitio = (k) => { const [c, x, z, g, h] = oficios[k]; return [x, casas[c].y + 0.03 + h, z, g]; }, mujer = (i, tela, manto, orla = 0xd9a441) => ({ pelo: PELO[i % 5], piel: PIEL[i % 5], mujer: 1, tela, manto, orla, cinto: orla }), hombre = (i, tela) => ({ pelo: PELO[i % 5], piel: PIEL[i % 5], tela, cinto: cuero }), eje = new T.Vector3(0, 1, 0);
  // Telar: lanzadera a un lado y a otro, y dos golpes de peine
  entra('a_teje', mujer(1, 0xb5523a, 0xf0e2c6), (a, t) => { const u = modo(t, TELAR), lado = modo(t, TELAR * 2) < TELAR ? 1 : -1, pasa = pulso(u, 0.3, 1.2, 0.3), peine = pulso(u, 1.6, 1.98, 0.16) + pulso(u, 2.1, 2.43, 0.14); alma(a, t, 2, 0.3); a.gira('brazoD', -0.06 + 0.12 * peine, 0.2 * pasa * lado, 0); a.gira('brazoI', -0.06 + 0.12 * peine, 0.2 * pasa * lado, 0); a.gira('cabeza', 0.1, 0.16 * pasa * lado, 0); }, sitio('teje'));
  for (const [k, i, tela, manto, f] of [['hila', 2, 0x3f6480, 0xf4ead6, 0], ['hila2', 0, 0xc79a52, 0xe9d6b8, 1.7]]) entra('d_hila', mujer(i, tela, manto, 0x9b2d27), (a, t) => { alma(a, t, f, 0.5); const u = modo(t + f, 4.2) / 4.2, s = suave(u, 0.05, 0.6) - suave(u, 0.7, 0.98); a.gira('brazoD', 0.1 - 0.22 * s, 0, 0.06 * s); a.gira('antebrazoD', 0.06 * osc(t, 7, f), 0, 0); a.gira('antebrazoI', 0.03 * osc(t, 1.3, f), 0, 0); }, sitio(k));
  // Molino de mano: la corredera gira con quien muele
  { const [x, y, z] = [-13.4, YS + 0.03, 6.66], R = 0.17, piedra = suelta((o) => { o.lathe('piedraViva', 0, 0, 0, [[0.27, 0], [0.285, 0.02], [0.27, 0.11], [0.06, 0.13], [0.04, 0.09], [0, 0.09]], 20, { color: 1.12 }); for (let i = 0; i < 8; i++) o.at(0, 0.118, 0, (i * TAU) / 8, () => o.box('piedraViva', 0, 0, 0.17, 0.012, 0.008, 0.16, { color: 0.7 })); o.lathe('madera', 0, 0.1, R, [[0.019, 0], [0.016, 0.16], [0, 0.165]], 7); }); piedra.position.set(x, y + 0.175, z); reloj.push((t) => { piedra.rotation.y = (t / MUELA) * TAU; });
    entra('d_muele', mujer(3, 0x5e7a55, 0xf0e2c6), (a, t) => { const g = (t / MUELA) * TAU, dx = R * sin(g), dz = R * cos(g); a.anda(0, 0); a.gira('brazoD', -0.75 * dz - 0.02, 0.5 * dx, 0.3 * dx); a.gira('torso', 0.03 + 0.22 * dz, 0.12 * dx, 0); a.gira('cabeza', 0.1, 0.12 * osc(t, 0.5), 0); }, sitio('muele')); }
  entra('d_amasa', mujer(1, 0x7a2f3e, 0xf4ead6), (a, t) => { const s = osc(t, 3.1); a.anda(0, 0); a.gira('torso', 0.06 + 0.07 * s, 0.04 * osc(t, 1.55), 0); a.gira('brazoI', -0.08 * s); a.gira('brazoD', -0.08 * s); a.gira('cabeza', 0.1, 0.1 * osc(t, 0.4), 0); }, sitio('amasa'));
  { entra('a_laud', { ...hombre(1, 0x2f5a78), orla: 0xd9a441 }, (a, t) => { alma(a, t, 3, 0.7); const k = (t / PULSO) * PI; a.gira('antebrazoD', 0.05 * sin(k), 0.09 * sin(k), 0); a.gira('antebrazoI', 0.03 * osc(t, 1.4), 0.05 * osc(t, 0.9), 0); a.gira('cabeza', 0.12 + 0.04 * sin(k / 2), -0.2 + 0.12 * osc(t, 0.4), 0.06); }, sitio('laud')); }
  // Pozo: la garrucha, la soga y el cubo suben y bajan juntos
  { const [bx, bz] = pozos.pozo, [x, y, z] = sitio('saca'), zs = z - 0.35, alza = (t) => { const u = modo(t, SOGA); return 1.75 * (1 - suave(u, 0.3, 4.8) + suave(u, 6, 11.4)); }, cubo = suelta((o) => { o.lathe('madera', 0, 0, 0, [[0, 0], [0.12, 0], [0.16, 0.26], [0.14, 0.26], [0.13, 0.2], [0, 0.2]], 12); o.lathe('hierro', 0, 0.2, 0, [[0.155, 0], [0.168, 0.02], [0.155, 0.04]], 12); o.lathe('cuerda', 0, 0.26, 0, [[0.012, 0], [0.012, 0.24]], 5); }), cabo = suelta((o) => o.lathe('cuerda', 0, 0, 0, [[0.013, 0], [0.013, 1]], 5)), ramal = suelta((o) => o.lathe('cuerda', 0, 0, 0, [[0.013, 0], [0.013, 1]], 5)); reloj.push((t) => { const h = y - 0.85 + alza(t); cubo.position.set(bx, h, bz - 0.1); cubo.rotation.y = 0.5 * osc(t, 0.8); cabo.position.set(bx, h + 0.48, bz - 0.1); cabo.scale.y = max(0.05, y + 1.86 - h - 0.48); });
    const b = new T.Vector3(x, y + 1.54, zs), d = new T.Vector3(bx, y + 1.92, bz + 0.12).sub(b); ramal.position.copy(b); ramal.scale.y = d.length(); ramal.quaternion.setFromUnitVectors(eje, d.normalize()); suelta((o) => { o.lathe('cuerda', x, y + 0.05, zs, [[0.013, 0], [0.013, 1.5]], 5); for (let i = 0; i < 3; i++) o.lathe('cuerda', x + 0.12, y + i * 0.03, zs, [[0.1, 0], [0.15, 0.015], [0.1, 0.03]], 12); });
    entra('d_saca', mujer(2, 0x3f6480, 0xf0e2c6, 0x9b2d27), (a, t) => { const v = min(1, abs(alza(t + 0.1) - alza(t - 0.1)) * 8), s = osc(t, 4.2); a.anda(0, 0); a.gira('brazoI', 0.2 * v * s); a.gira('brazoD', -0.2 * v * s); a.gira('torso', 0.04 * v * s, 0, 0); a.gira('cabeza', 0.16, 0.2 * osc(t, 0.4), 0); }, [x, y, z, PI]); }
  entra('d_barre', mujer(4, 0xc79a52, 0x3f6480), (a, t) => { const s = sin((t / ESCOBA) * TAU); a.anda(0, 0); a.g.rotation.y = oficios.barre[3] + 0.5 * osc(t, 0.16); a.gira('torso', 0.03, 0.26 * s, 0); a.gira('cabeza', 0.12, -0.12 * s, 0); }, sitio('barre'));
  entra('d_tiende', mujer(0, 0xe6d3ac, 0xb5523a, 0x9b2d27), (a, t) => { const u = pulso(modo(t, 9), 0.5, 4, 1); a.anda(0, 0); a.gira('brazoI', 0.12 * u, 0, 0.06 * osc(t, 1.4)); a.gira('brazoD', 0.12 * u, 0, -0.06 * osc(t, 1.4)); a.gira('torso', 0.02 * osc(t, 1.4), 0.06 * osc(t, 0.7), 0); a.gira('cabeza', -0.12, 0.15 * osc(t, 0.6), 0); }, sitio('tiende'));
  // Paños recién teñidos en la cuerda
  { const { x0, x1, z, alto } = tendedero, y = YN; [[0.55, 0.62, 0, 0.95], [1.45, 0.72, 2, 0.8], [2.35, 0.6, 1, 0.98], [3.1, 0.55, 5, 0.86]].forEach(([u, w, c, h], i) => { const g = suelta((o) => { const n = ligera ? 6 : 12, m = 5, P = (a, b) => [(a - 0.5) * w, -b * h, 0.035 * sin(a * 15 + i) * (0.25 + b) + 0.02 * sin(b * 5 + i)]; for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) { const [p, q, r, s] = [P(a / n, (b + 1) / m), P((a + 1) / n, (b + 1) / m), P((a + 1) / n, b / m), P(a / n, b / m)], k = MANTAS[c]; o.quad('lana', p, q, r, s, k); o.quad('lana', q, p, s, r, k); } for (const s of [-1, 1]) o.box('madera', s * w * 0.4, -0.05, 0, 0.02, 0.1, 0.035, { bevel: 0.004 }); }); g.position.set(x0 + u, y + alto - 0.045, z); reloj.push((t) => { g.rotation.x = 0.05 * osc(t, 1.3, i * 1.3) + 0.03 * osc(t, 2.9, i); }); }); void x1; }
  // Esparto: majar
  { const a0 = sitio('maja'); entra('a_maja', hombre(4, 0xc98a5a), (a, t) => { const m = modo(t, MAZO) / MAZO, w = modo(t, MAZO * 9) < MAZO * 7.7 ? 1 : 0.1, s = (m < 0.78 ? suave(m, 0.05, 0.72) : 1 - suave(m, 0.8, 0.99)) * w; a.anda(0, 0); a.gira('brazoD', 0.5 - 0.75 * s); a.gira('antebrazoD', 0.32 - 0.45 * s); a.gira('torso', 0.06 - 0.05 * s, 0, 0); a.gira('cabeza', 0.18, 0.12 * osc(t, 0.5), 0); }, a0); }
  // Obra: barro, tapial y techo
  { const [x, y, z] = sitio('amasaBarro'); entra('a_batidera', hombre(3, 0xb9a06e), (a, t) => { const u = modo(t, 2.4) / 2.4, s = suave(u, 0, 0.45) - suave(u, 0.55, 1); a.anda(0, 0); a.gira('torso', 0.1 * s - 0.05, 0.12 * osc(t, 0.6), 0); a.gira('brazoI', -0.2 * s); a.gira('brazoD', -0.2 * s); a.gira('cabeza', 0.12, 0.08 * osc(t, 0.7), 0); }, [x, y, z, atan2(amasijo[0] - x, amasijo[1] - z)]);
    [[0.75, PI, 0]].forEach(([zz, g, f]) => entra('a_pison', hombre(0, 0xe6d3ac), (a, t) => { const u = modo(t - f, PISON) / PISON, w = modo(t, PISON * 8) < PISON * 6.9 ? 1 : 0.1, s = (u < 0.72 ? suave(u, 0.08, 0.7) : 1 - suave(u, 0.78, 0.98)) * w; a.anda(0, 0); a.gira('brazoI', -0.42 * s); a.gira('brazoD', -0.42 * s); a.gira('antebrazoI', 0.12 * s); a.gira('antebrazoD', 0.36 * s); a.gira('torso', 0.07 - 0.1 * s, 0, 0); a.gira('cabeza', 0.24, 0.08 * osc(t, 0.4), 0); }, [tajo.x, tajo.y + 0.42, zz, g]));
    entra('a_peon', hombre(2, 0xd8b98a), (a, t) => { alma(a, t, 2, 0.8); a.gira('brazoD', 0.1 * osc(t, 0.9)); }, [10.4, tajo.y - 0.3, 1.5, 2.2]);
    const D = EC.obra; D.entra('a_peon', hombre(1, 0xc98a5a), (a, t) => { const s = pulso(modo(t, 5), 0.6, 3.4, 1); a.anda(0, 0); a.gira('torso', 0.12 + 0.2 * s, 0.1 * osc(t, 0.8), 0); a.gira('brazoI', -0.15 * s); a.gira('brazoD', -0.15 * s); a.gira('cabeza', 0.2, 0.12 * osc(t, 0.6), 0); }, [5.0, tn - 0.08, -8.6, 1.1]); D.entra('a_hombre', { ...hombre(4, 0x5e7a4a), orla: 0xe8d8b0 }, (a, t) => alma(a, t, 5), [2.4, tn, -8.2, 1.3]); }
  // Quien lleva la bandeja, el agua y los chiquillos que corren
  caminar('d_sirve', mujer(0, 0x5e7a55, 0xf4ead6), via(rutas.sirve, YS + 0.03), 0.42, 2, { brazos: 0, falda: 0.7 });
  { const r = via([...rutas.corre, rutas.corre[0]], YN + 0.03), c = new Camino(r.p, true); [['d_nino', 0xb0452e, 0], ['d_nina', 0x3f6480, 1.5], ['d_nino', 0xc79a52, 3.2]].forEach(([k, tela, s], i) => caminar(k, { pelo: PELO[i], piel: PIEL[i + 1], tela, orla: 0xe8d8b0, cinto: 0x9b2d27 }, c, 1.5, s, { escala: NINO, brazos: 1.2, falda: 0.9 })); }
  // Recua que sube la calle y burros en la cuadra
  { const r = via(rutas.recua); for (let i = 0; i < 2; i++) caminar('burro', {}, r, 0.55, 9 + i * 2.8, { animal: 1 }); caminar('a_arriero', { ...hombre(3, 0x7a2f3e), orla: 0xe8d8b0 }, r, 0.55, 6.6, { brazos: 0, falda: 0.8 }); [-4.2, -2.9].forEach((x, i) => entra('burro', {}, (a, t) => { a.anda(0, 0); a.gira('cabeza', 0.42 + 0.06 * osc(t, 2.4, i), 0.08 * osc(t, 0.5, i), 0); a.gira('torso', 0, 0.02 * osc(t, 0.7, i), 0); }, [x, YS + 0.05, 4.7, PI + 0.08 - 0.16 * i])); }

  // ---------- animales ----------
  { const v3 = new T.Vector3(), qu = new T.Quaternion(), eu = new T.Euler(), bando = (k, mat, lista, E0, op) => { const ms = lista.map(() => new T.Matrix4()); E0.repetir(k, ms, mat, vis([11, 34]), { movil: true, radio: 0.35 }); E0.reloj.push((t) => lista.forEach((s, i) => { const u = t * s.v + s.f, pica = max(0, sin(u * 2.3)) ** 6, x = s.x + 0.45 * sin(u * 0.21), z = s.z + 0.45 * cos(u * 0.17); ms[i].compose(v3.set(x, s.y ?? calle(z), z), qu.setFromEuler(eu.set(op * pica, s.a + 0.9 * sin(u * 0.3), 0, 'YXZ')), s.e); })); }, uno3 = (e) => new T.Vector3(e, e, e), b = (x, z, y, e = 1) => ({ x, z, y, a: rnd(0, 6), f: rnd(0, 20), v: rnd(0.5, 1), e: uno3(e) });
    bando('d_gallina', mats.tallaBarro, [[12.1, 5.0], [12.6, 5.9], [13.5, 4.5], [12.5, 3.6], [13.9, 5.6], [12.0, 1.0]].map(([x, z]) => b(x, z)), E, 0.6); bando('paloma', mats.tallaBarro, [[-14, 0.6], [-14.2, 1.4], [-2.2, 1.2]].map(([x, z]) => b(x, z, ta)), G, 0.75); bando('paloma', mats.tallaBarro, [[-7, -8.6], [-8, -8.2], [-6.4, -9]].map(([x, z]) => b(x, z, tn)), EC.telar, 0.75);
    const fijo = (x, y, z, a) => new T.Matrix4().makeRotationY(a).setPosition(x, y, z); E.repetir('d_gato', [fijo(-6.3, YS + 0.03, 8.6, -2.3)], mats.tallaBarro, vis([10, 34]), { radio: 0.35 }); EC.pozo.repetir('d_gato', [fijo(1.75, ta + 0.42, 3.4, -1.2)], mats.tallaBarro, vis([10, 34]), { radio: 0.35 }); }

  // ---------- lumbre y humo ----------
  const humo = new Humo(uT, [{ p: [-14.5, YS + 0.52, 5.75], fuego: 0.6, h: 0, r: 0.13 }, { p: [-14.5, YS + 1.0, 5.75], fuego: -0.5, h: 1.5, r: 0.12 }, { p: [-2.1, YN + 0.52, -2.6], fuego: 0.6, h: 0, r: 0.13 }, { p: [-2.1, YN + 1.0, -2.6], fuego: -0.4, h: 1.3, r: 0.1 }, { p: [2.1, YS + 0.52, 6.4], fuego: 0.6, h: 0, r: 0.13 }, { p: [2.1, YS + 1.0, 6.4], fuego: -0.4, h: 1.3, r: 0.1 }], { alta: 1, media: 0.7, ligera: 0.45 }[nivel]); escena.add(humo.malla); void H;

  const frustum = new T.Frustum(), mv = new T.Matrix4(), estado = () => Object.fromEntries(Object.entries(abierta).map(([k, s]) => [k, s.abierta ? 1 : 0]));
  return {
    sonidos: sonidos(), get tiempo() { return uT.value; }, escena, vistas, ficha, capas: A.capas, actores: todos.flatMap((e) => e.actores), bandadas: todos.flatMap((e) => e.bandadas), andantes: E.andantes, quietos: E.quietos, libre,
    macizo: (x, z) => macizo(x, z, estado()), salas: abierta, boton: { texto: 'Quitar los tejados', quita: true }, limites: { x: [-15, 13.5], y: [0.4, 10], z: [-12, 15.2], borde: [-18.7, 16.9, -15.1, 16.9], lejos: 100 }, radio: 25, silueta: contorno.flatMap(([x, z]) => [[x, -4, z], [x, 9.5, z]]), centro: new T.Vector3(-0.9, 3, 0.9),
    // Al abrir una casa se levanta su cubierta con quien esté encima.
    cubre() { for (const [n, c] of Object.entries(A.capas)) c.g.visible = !abierta[n].abierta; },
    actualiza(dt, camara) { const t = (uT.value += dt); mv.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); frustum.setFromProjectionMatrix(mv); E.actualiza(t, camara, frustum); for (const [k, e] of Object.entries(EC)) if (A.capas[k].g.visible) e.actualiza(t, camara, frustum); },
    dispose() { for (const e of todos) e.dispose(); humo.dispose(); for (const x of soltar) x.dispose?.(); escena.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); }); for (const l of tallas.values()) for (const g of l) g.dispose(); for (const m of Object.values(mats)) m.dispose(); },
  };
}
