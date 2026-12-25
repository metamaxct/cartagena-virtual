// El acantilado tallado, la arena, el mar, las conchas y los restos de la vida en el abrigo.
import { materiales as comunes, campo, HIERBA, suelo as malla, tablero, mar, siembra, viga, lin, tubo, H, TAU, T, K, moldes as basicos, PIEZAS as BASICAS } from './aire.js';
import { painted } from './pintura.js';
import { BP, BASE, B, contorno, suelo, pisa, CUEVA, LUMBRE, PLATAFORMA as P, VIEJA, POZAS, LOSA, TALLER, BOLSA, enCueva } from './aviones-datos.js';
const { sin, cos, PI, abs, max, min, hypot, sqrt } = Math;
let tallada; export const tallas = (t) => { tallada = [t.get('r_penon'), t.get('r_tapa')]; };
export const C = { lapa: lin(0x9a8a70), lapaD: lin(0xd8d0bc), caracol: lin(0x6a5a50), concha: lin(0xd8b494), roja: lin(0xa8674c), canto: lin(0x8c8578), leno: lin(0x6b5138), ceniza: lin(0x57504a), negro: lin(0x2a2624), hueso: lin(0xe0d2b2), ocre: lin(0x8e2c18), oscuro: lin(0x3a2622), amarillo: lin(0xd8a830), silex: lin(0x8a6248), cuarzo: lin(0xd8d2c6), piel: lin(0x7a5a3c) };
export const materiales = (uT) => { const m = comunes(uT, { espejo: false }), W = (k) => new T.Color(0xffffff).multiplyScalar(k);
  const cierra = (o) => Object.assign(o, { shadowSide: T.BackSide }); // sin sombra propia en el sol rasante
  return { ...m, campo: cierra(campo(uT, 'aviones', '{ float cu=smoothstep(-.2,-1.4,vObj.z)*smoothstep(8.,6.5,abs(vObj.x)); vec3 ar=mix(vec3(.47,.37,.235),vec3(.60,.485,.33),a.g*.6+.4*b.r); base=mix(ar,vec3(.235,.17,.11)*(.8+.4*b.g),cu); float cz=1.-smoothstep(.5,1.5,length(vObj.xz-vec2(-1.6,-2.2))+.5*(b.r-.5)); base=mix(base,vec3(.10,.09,.085)*(.8+.5*a.r),cz*.85); float w=smoothstep(.45,-.02,vObj.y)*smoothstep(3.,5.,vObj.z); base*=1.-.42*w; float fr=smoothstep(.60,.74,d.r*.6+.5*a.b); base=mix(base,vec3(.72,.62,.47),fr*.18); }')),
    penon: cierra(painted({ color: W(K), strokes: 0.3, tone: 0.5, bump: 1.3, grime: 0.25, rough: 0.95, side: T.DoubleSide, sombra2: true, key: 'penonA', fragmentColor: '{ vec3 a=trama(.06), b=trama(.26), d=trama(.95); float ll=normalize(vObjN).y; base*=mix(.78,1.16,a.b)*(.82+.36*d.r); float gr=smoothstep(.66,.74,b.g+.12*(d.r-.5)); base*=1.-.2*gr; float h=smoothstep(.5,.66,a.g*.55+b.g*.45)*smoothstep(.62,.9,ll)*smoothstep(7.,8.4,vObj.y); base=mix(base,mix(vec3(.24,.22,.11),vec3(.42,.36,.19),b.b)*(.75+.5*d.r),h*.75); gAlt+=.045*d.g+.03*b.r-.03*gr; }' })) }; };
export const PIEZAS = { ...BASICAS, ...Object.fromEntries(['lapa', 'lapaR', 'caracol', 'almeja', 'espondilo', 'lasca', 'hueso', 'tronco'].map((k) => ['x_' + k, { mat: 'barro', lim: [], radio: 0.12, sombra: k === 'tronco' }])) };
// Valva redonda con sus costillas; ag: agujero junto al pico
const valva = (O, r, h, c, c2, { ag = 0, n = 16, k = 0.05, mat = 'x' } = {}) => { const m = 4, F = (i, j) => { const a = (i / n) * TAU, t = ag && j === 0 ? 0.16 : j / m, q = r * t * (1 + k * (i % 2 ? 1 : -1) * t); return [q * cos(a), h * sqrt(max(0, 1 - t * t)), q * sin(a) - (ag ? r * 0.42 * (1 - t) : 0)]; }; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (!ag && j === 0) { O.quad(mat, F(i + 1, 1), F(i, 1), F(i, 0), F(i, 0), c); continue; } O.quad(mat, F(i + 1, j + 1), F(i, j + 1), F(i, j), F(i + 1, j), (j + (ag ? 1 : 0)) % 2 ? c : c2); } };
export function moldes(A) {
  basicos(A); const { fino } = A, n = fino ? 12 : 7;
  A.molde('x_lapa', (O) => O.lathe('x', 0, 0, 0, [[0.036, 0], [0.024, 0.012], [0.008, 0.024], [0, 0.026]], n, { color: C.lapa }));
  A.molde('x_lapaR', (O) => { O.lathe('x', 0, 0, 0, [[0, 0.004], [0.02, 0.012], [0.036, 0.026], [0.033, 0.026]], n, { color: C.lapaD }); O.lathe('x', 0, 0, 0, [[0.036, 0.026], [0.02, 0.01], [0, 0]], n, { color: C.lapa }); });
  A.molde('x_caracol', (O) => O.lathe('x', 0, 0, 0, [[0.006, 0], [0.013, 0.004], [0.0125, 0.012], [0.009, 0.014], [0.0085, 0.019], [0.004, 0.022], [0, 0.026]], fino ? 9 : 6, { color: C.caracol }));
  A.molde('x_almeja', (O) => valva(O, 0.032, 0.015, lin(0xc9a27c), lin(0xb98a66), { ag: 1, n: fino ? 16 : 10, k: 0.02 })); A.molde('x_espondilo', (O) => valva(O, 0.055, 0.02, lin(0xa8674c), lin(0xb87c5e), { n: fino ? 18 : 10, k: 0.09 }));
  A.molde('x_lasca', (O) => { const p = [[0.03, 0.002, 0], [0.004, 0.002, 0.018], [-0.024, 0.002, 0.004], [0.002, 0.002, -0.014]], q = [0, 0.009, 0]; for (let i = 0; i < 4; i++) O.quad('x', p[i], q, q, p[(i + 1) % 4], i % 2 ? C.silex : lin(0xa87c58)); });
  A.molde('x_hueso', (O) => { tubo(O, 'x', [[-0.11, 0.016, 0], [0, 0.02, 0.006], [0.11, 0.016, 0]], 0.012, 6, C.hueso); for (const s of [-1, 1]) O.lathe('x', s * 0.115, 0, 0, [[0.012, 0], [0.024, 0.012], [0.022, 0.028], [0, 0.034]], 7, { color: C.hueso }); });
  A.molde('x_tronco', (O) => tubo(O, 'x', [[-0.42, 0.045, 0], [-0.1, 0.055, 0.02], [0.4, 0.04, -0.01]], 0.04, 7, C.leno));
}
export function terreno(A) {
  const { O, rnd, det } = A; malla(A, BP, suelo, { paso: 0.42, color: () => 1 }); tablero(A, contorno, suelo, BASE); mar(A, BP, suelo, contorno, { hondo: 2.6, paso: 1 });
  const pon = (g, donde) => { const m = new T.Mesh(g, A.mats.penon); m.castShadow = m.receiveShadow = true; donde.add(m); }, l = A.ligera ? 1 : 0; pon(tallada[0][l] || tallada[0][0], A.group); pon(tallada[1][l] || tallada[1][0], A.capa.g);
  for (const [a, b, r] of POZAS) O.lathe('mar', a, 0.44, b, [[r + 0.12, 0], [0, 0]], 20, { color: new T.Color(0.07 * K, 1, 1) });
  siembra(A, [B[0], B[1], B[2], 0], pisa, (x, z, y) => y > 8 && y < 13.5, { matas: 420, piedras: 90, flores: 60, lentisco: 4 });
  for (let i = 0; i < 260 * det; i++) { const x = rnd(-12, 9), z = rnd(0.5, 9.5), y = suelo(x, z); if (y < 0.05 || pisa(x, z) > y + 0.05) continue; A.pon('x_piedra', x, y - 0.03, z, rnd(0, 6), rnd(0.25, 0.9)); }
}
// Cada pieza de marisco cae donde la dejaron: al pie del fuego, junto a la pared y en la arena
export function restos(A) {
  const { O, rnd, det } = A, L = LUMBRE, y0 = suelo(L.x, L.z), echa = (n, cx, cz, r, ks, s0 = 1, s1 = 1.5, alza = 0) => { for (let i = 0; i < n * det; i++) { const a = rnd(0, TAU), q = r * sqrt(rnd(0, 1)), x = cx + q * cos(a), z = cz + q * sin(a) * 0.8; if (hypot(x - L.x, z - L.z) < 0.5) continue; const y0 = suelo(x, z); if (pisa(x, z) > y0 + 0.12) continue; const y = pisa(x, z) + alza * max(0, 1 - q / r); A.pon(ks[i % ks.length], x, y, z, rnd(0, 6), rnd(s0, s1)); } };
  echa(170, L.x + 0.6, L.z + 0.6, 1.5, ['x_lapaR', 'x_lapa', 'x_caracol', 'x_caracol', 'x_lapaR']); echa(620, -4.9, -0.7, 1.15, ['x_lapa', 'x_lapaR', 'x_caracol', 'x_lapa'], 1, 1.7, 0.3); echa(46, L.x, L.z, 2.2, ['x_hueso', 'x_lasca']);
  { const cx = -4.9, cz = -0.7; O.lathe('barro', cx, suelo(cx, cz) - 0.04, cz, [[1.15, 0], [0.8, 0.13], [0.4, 0.27], [0, 0.33]], 18, { color: lin(0x6e5a46) }); }
  echa(70, -1.3, 6.9, 2.6, ['x_almeja', 'x_espondilo', 'x_almeja', 'x_lapaR'], 0.9, 1.4); echa(40, 3.6, 7.6, 1.8, ['x_almeja', 'x_lapaR', 'x_espondilo']);
  // Lapas y caracolillos vivos, en el canto mojado de la plataforma
  for (let i = 0; i < 900 * det; i++) { const a = rnd(0, TAU), k = rnd(0.62, 1.0), x = P.x + P.rx * k * cos(a), z = P.z + P.rz * k * sin(a); if (z < 8.5 || x > B[1] - 0.3) continue; const y = pisa(x, z); if (y < 0.12 || y > 1.1) continue; A.pon(i % 5 ? 'x_lapa' : 'x_caracol', x, y - 0.004, z, rnd(0, 6), rnd(0.8, 1.7)); }
  // Cantos y conchas pegados en la playa fósil
  for (let i = 0; i < 420 * det; i++) { const a = rnd(0, TAU), k = sqrt(rnd(0, 1)) * 0.98, x = VIEJA.x + VIEJA.rx * k * cos(a), z = VIEJA.z + VIEJA.rz * k * sin(a), y = pisa(x, z); if (y < suelo(x, z) + 0.1 || y > 1.75) continue; const m = i % 7; A.pon(m === 0 ? 'x_almeja' : m === 1 ? 'x_lapa' : m === 2 ? 'x_espondilo' : 'x_piedra', x, y - (m > 2 ? 0.05 : 0.006), z, rnd(0, 6), m > 2 ? rnd(0.3, 0.8) : rnd(1.1, 1.8)); }
  // Fuego en el suelo, sin cerco preparado
  O.lathe('barro', L.x, y0 - 0.02, L.z, [[0.62, 0], [0.4, 0.05], [0, 0.07]], 18, { color: C.ceniza }); for (let i = 0; i < 7; i++) { const a = i * 0.93, r = 0.12; O.at(L.x + r * cos(a), y0 + 0.05 + 0.025 * (i % 3), L.z + r * sin(a), a, (OO) => void OO); A.pon('x_tronco', L.x + 0.17 * cos(a), y0 + 0.03 + 0.03 * (i % 3), L.z + 0.17 * sin(a), -a, 0.62); }
  for (let i = 0; i < 9; i++) A.pon('x_tronco', -3.5 + 0.03 * (i % 3), suelo(-3.5, -7) + 0.07 * ((i / 3) | 0), -7.3 + 0.11 * (i % 3), 0.3 + 0.22 * sin(i * 3.7), 1.0 + 0.16 * sin(i * 5));
  for (const [x, z, g] of [[L.x - 1.35, L.z - 0.35, 1.27], [L.x + 0.45, L.z - 1.5, -0.3]]) asiento(A, x, z, g);
  // Losa de moler, cantos y terrones de color
  const ly = suelo(LOSA.x, LOSA.z); O.lathe('estuco2', LOSA.x, ly - 0.03, LOSA.z + 0.42, [[0.2, 0], [0.205, 0.05], [0.18, 0.082], [0.1, 0.072], [0, 0.07]], 16, { color: C.canto }); O.lathe('barro', LOSA.x, ly + 0.046, LOSA.z + 0.42, [[0.13, 0], [0.07, 0.007], [0, 0.009]], 14, { color: C.ocre });
  for (let i = 0; i < 26; i++) O.lathe('oro', LOSA.x + 0.1 * sin(i * 2.4) * sqrt(i / 26), ly + 0.053, LOSA.z + 0.42 + 0.1 * cos(i * 2.4) * sqrt(i / 26), [[0.0035, 0], [0, 0.004]], 4, { color: lin(0xc8b070) });
  const monton = (x, z, R, n, cs, k = 1) => { for (let i = 0; i < n; i++) { const q = R * sqrt((i + 0.4) / n), a = i * 2.4, y = suelo(x, z) + 0.016 + (1 - q / R) * 0.05 * k, e = (0.014 + 0.012 * ((i * 7) % 5) / 4) * k; O.at(x + q * cos(a), y, z + q * sin(a), i, () => O.lathe('barro', 0, 0, 0, [[0.4 * e, -e * 0.5], [1.05 * e, 0], [0.8 * e, 0.9 * e], [0.25 * e, 1.25 * e], [0, 1.2 * e]], 5 + (i % 3), { color: cs[i % cs.length] })); } };
  monton(LOSA.x + 0.46, LOSA.z + 0.4, 0.13, 22, [C.ocre, C.oscuro, lin(0x7a3020), C.ocre]);
  { const x = BOLSA.x + 0.5, z = BOLSA.z + 0.62; piel(O, x, z, 0.4, lin(0x6a4a30), 0.36); monton(x, z, 0.17, 38, [C.amarillo, lin(0xe2bc4a), lin(0xb98a28)], 1.15); }
  O.at(LOSA.x - 0.42, ly + 0.006, LOSA.z + 0.5, 0.5, () => { const Q = new Proxy(O, {}); valvaCuenco(Q); });
  asiento(A, LOSA.x, LOSA.z - 0.05, 0); asiento(A, BOLSA.x, BOLSA.z, 0.4); asiento(A, TALLER.x, TALLER.z, 0.8);
  echa(120, TALLER.x + 0.5, TALLER.z + 0.6, 0.62, ['x_lasca'], 0.9, 2.2); for (let i = 0; i < 6; i++) O.lathe('estuco2', TALLER.x + 1.0 + 0.2 * cos(i * 2), suelo(TALLER.x, TALLER.z) - 0.02, TALLER.z - 0.1 + 0.2 * sin(i * 2), [[0.05, 0], [0.08, 0.04], [0.06, 0.09], [0, 0.11]], 8, { color: i % 2 ? C.silex : C.cuarzo });
  // Pieles para dormir, al fondo
  for (const [x, z, g, c] of [[3.6, -7.2, 0.25, 0x7a6248], [-0.8, -8.0, -0.1, 0x5e4a38], [5.0, -5.6, 1.1, 0x8a7356]]) piel(O, x, z, g, lin(c));
}
export const asiento = (A, x, z, g) => A.O.at(x, suelo(x, z) - 0.03, z, g, () => A.O.lathe('estuco2', 0, 0, -0.02, [[0.2, 0], [0.24, 0.08], [0.21, 0.19], [0.12, 0.215], [0, 0.22]], 10, { color: C.canto }));
function valvaCuenco(O) { const n = 20, m = 4, r = 0.062, F = (i, j, e = 0) => { const a = (i / n) * TAU, t = j / m, q = r * t * (1 + 0.06 * (i % 2 ? 1 : -1) * t) - e * t; return [q * cos(a), 0.03 * t * t + e, q * sin(a)]; }; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { O.quad('barro', F(i, j), F(i + 1, j), F(i + 1, j + 1), F(i, j + 1), j % 2 ? C.roja : C.concha); O.quad('barro', F(i + 1, j, 0.003), F(i, j, 0.003), F(i, j + 1, 0.003), F(i + 1, j + 1, 0.003), j < 3 ? C.ocre : lin(0xb87c5e)); } for (let i = 0; i < 12; i++) O.lathe('oro', 0.034 * sin(i * 2.4) * sqrt(i / 12), 0.013, 0.034 * cos(i * 2.4) * sqrt(i / 12), [[0.0026, 0], [0, 0.003]], 4, { color: lin(0xc8b070) }); }
function piel(O, x, z, g, c, k0 = 1) { const n = 22, F = (i, t) => { const a = (i / n) * TAU, r = 0.95 * k0 * (1 + 0.16 * cos(4 * a + 0.6) + 0.07 * sin(7 * a)) * t; const X = r * cos(a) * 1.15, Z = r * sin(a) * 0.75, s = sin(g), k = cos(g), px = x + X * k + Z * s, pz = z - X * s + Z * k; return [px, suelo(px, pz) + 0.014 + 0.021 * k0 + 0.02 * k0 * sin(X * 6) * cos(Z * 7) - (t > 0.98 ? 0.03 * k0 : 0), pz]; }; for (const [a, b] of [[0, 0.35], [0.35, 0.7], [0.7, 0.94], [0.94, 1]]) for (let i = 0; i < n; i++) O.quad('barro', F(i + 1, a), F(i + 1, b), F(i, b), F(i, a), b > 0.9 ? c.clone().multiplyScalar(1.3) : c); } void viga; void H; void PI; void abs; void min; void HIERBA; void VIEJA; void CUEVA; void enCueva;
