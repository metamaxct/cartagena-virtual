// El cerro con sus galerías, la calle Gisbert y lo que hay dentro. Lo que consta y lo supuesto, en refugio-datos.js.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { tubo } from './puerto-barcos.js';
import { lin, piel } from './batel-barcos.js';
import { cuadro, afueras } from './foto-maqueta.js';
import { linePath } from './obra.js';
import { redes, mallaRoca } from './roca-red.js';
import { materiales as deMinas } from './minas-obra.js';
import { moldes as matas } from './castillitos-obra.js';
import { X0, X1, Z0, Z1, ZF, ZC, YC, BASE, contorno, ACERA, ACERA2, MURO, TORRE, BOCAS, G1, G2, TAJO, PARADA, CORTA, BOTIQUIN, AGUA, MONTON, bancos, ASIENTO, faroles, ALTO, monte, hueco, planta, suelo, suave } from './refugio-datos.js';
const { sin, cos, abs, PI, max, min, round, hypot, floor } = Math, H = PI / 2, TAU = 2 * PI, K = 1.634;
const AZAR = 'float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }';
export const C = { pared: lin(0xffffff, 0.78), madera: lin(0x8a6d4c), maderaO: lin(0x5f4a36), maderaC: lin(0xa98a62), roca: lin(0xb29a78), corte: lin(0xd6c3a0), piedra: lin(0xb0a287), ladrillo: lin(0x94614a), cal: lin(0xddd4c0), saco: lin(0xa8946a), hierro: lin(0x4a4846), manta: [0x6d5a4a, 0x59606a, 0x7a6a52, 0x5f4640].map((h) => lin(h)), barro: lin(0x9a6a4c), blanco: lin(0xe9e4d8), tierra: lin(0x9c8463), zinc: lin(0x8c9296) };

export function materiales(uT) {
  const c = (x) => new T.Color(x).multiplyScalar(K), M = (hex, op) => painted({ color: c(hex), strokes: 0.6, tone: 0.35, bump: 0.6, sombra2: true, ...op }), uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl;' + AZAR };
  return { ...deMinas(uT),
    // Roca del cerro: bancos inclinados, grietas y golpes de pico. vPl.x: 1 en la cara del corte
    rocaR: M(0x8f7859, { strokes: 0.2, tone: 0.45, bump: 1.9, grime: 0, rough: 0.95, ...uvs, key: 'rocaRef', fragmentColor: '{ vec3 a=trama(.05), b=trama(.17), d=trama(.6); float y=vObj.y*1.5+.32*vObj.x-.22*vObj.z+2.*(a.r-.5)+.7*(b.r-.5), id=floor(y), az=azar(vec2(id,3.)), hoja=abs(fract(y)-.5); base*=mix(vec3(.78,.74,.70),vec3(1.12,1.08,1.0),clamp(az*.8+.5*(b.g-.3),0.,1.)); base=mix(base,base*vec3(1.02,.80,.60),.7*smoothstep(.52,.72,a.g+.12*(az-.5))); base*=1.-.26*smoothstep(.42,.5,hoja); float gr=abs(b.b-.5+.22*(d.g-.5)); base*=1.-.38*(1.-smoothstep(0.,.03,gr)); float t=1.-vPl.x; vec2 q=vec2(vObj.x+vObj.z,vObj.y*2.2+.6*(vObj.x-vObj.z)); float pic=smoothstep(.62,.8,trama(.9).r)*t; base*=1.-.16*pic; gAlt-=.012*pic; base=mix(base,base*1.12+vec3(.05,.045,.035),vPl.x*.8); base*=mix(1.,.93+.14*step(.5,fract((vObj.x+vObj.z)*1.4)),vPl.x*.5); base=mix(base,vec3(.40,.33,.25)*(.75+.5*d.r),vPl.y); }' }),
    calzada: M(0x8f8371, { strokes: 0.5, tone: 0.6, bump: 1.2, grime: 0.4, rough: 0.92, key: 'calGis', fragmentHead: AZAR, fragmentColor: '{ vec2 p=vObj.xz; float fila=floor(p.x/.16), cx=p.y/.26+azar(vec2(fila,1.))*7.; vec2 id=vec2(fila,floor(cx)), f=vec2(fract(p.x/.16)*.16,fract(cx)*.26); float g=max(fwidth(p.x)+fwidth(p.y),.002), k=clamp(.05/g,0.,1.), e=min(min(f.x,.16-f.x),min(f.y,.26-f.y)); base*=mix(1.,.76+.42*azar(id),.25+.75*k); base*=1.-.55*(1.-smoothstep(.006,.024+g*.4,e))*k; vec3 a=trama(.06); base=mix(base,vec3(.42,.36,.27),.7*smoothstep(.55,.75,a.g)); }' }),
    aceraR: M(0xa39a88, { strokes: 0.4, tone: 0.45, bump: 0.8, grime: 0.45, rough: 0.85, key: 'aceGis', fragmentHead: AZAR, fragmentColor: '{ vec2 p=vObj.xz/.4, i=floor(p), f=fract(p); float g=max(fwidth(p.x)+fwidth(p.y),.01), k=clamp(.4/g,0.,1.), e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); base*=mix(1.,.84+.3*azar(i),k); base*=1.-.5*(1.-smoothstep(.02,.05+g*.4,e))*k; }' }),
    ladrillo: M(0xffffff, { strokes: 0.4, tone: 0.4, bump: 0.9, grime: 0.5, rough: 0.92, ...uvs, key: 'ladGis', fragmentColor: '{ vec2 p=vPl/vec2(.25,.066); float r=floor(p.y); p.x+=.5*mod(r,2.); vec2 i=floor(p), f=fract(p); float w=fwidth(p.y), k=clamp(1.3-w*1.5,0.,1.); base*=mix(1.,.78+.42*azar(i),k); float j=max(smoothstep(.45,.5,abs(f.x-.5)),smoothstep(.36,.44,abs(f.y-.5)))*k; base=mix(base,vec3(.55,.50,.42),j*.8); }' }),
    maderaD: M(0xffffff, { strokes: 1.2, tone: 0.5, bump: 1, grime: 0.35, rough: 0.8, side: T.DoubleSide }), oscuro: M(0x14110f, { rough: 0.95 }), vidrioR: M(0xffffff, { rough: 0.15, env: 1.6, tone: 0.1 }),
    lana: M(0xffffff, { strokes: 1.6, tone: 0.4, bump: 1, rough: 0.96, side: T.DoubleSide }), cristalF: M(0xffd9a0, { rough: 0.4, key: 'cristalF', uniforms: { uF: LAMPARAS }, fragmentHead: 'uniform float uF;', fragmentColor: 'gEmi=vec3(2.4,1.25,.42)*uF;' }),
  };
}
export const LAMPARAS = { value: 1 }; // brillo común de los faroles

// ---------- piezas ----------
export function moldes(A) {
  matas(A); const { fino } = A, n = fino ? 12 : 7;
  A.molde('x_saco_t', (O) => { O.box('x', 0, 0, 0, 0.62, 0.17, 0.34, { color: C.saco, bevel: 0.07, skip: '' }); O.box('x', 0.29, 0.05, 0, 0.09, 0.07, 0.24, { color: lin(0x8f7c56), bevel: 0.03, skip: '' }); });
  for (let v = 0; v < 3; v++) A.molde('x_piedra' + v, (O) => { const h = (k) => { const s = sin((v * 17 + k) * 12.9898) * 43758.5453; return s - floor(s); }, P = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [(k & 1 ? 1 : -1) * (0.09 + 0.07 * h(k)), (k & 2 ? 1 : -1) * (0.07 + 0.05 * h(k + 9)), (k & 4 ? 1 : -1) * (0.08 + 0.07 * h(k + 19))]); for (const [a, b, c, d, l] of [[4, 5, 7, 6, 1], [1, 0, 2, 3, 0.8], [5, 1, 3, 7, 0.95], [0, 4, 6, 2, 0.88], [6, 7, 3, 2, 1.12], [0, 1, 5, 4, 0.5]]) O.quad('x', P[a], P[b], P[c], P[d], lin([0xa08a6a, 0x8b7a64, 0xb39c7a][v], l)); });
  A.molde('x_cantaro', (O) => { O.lathe('x', 0, 0, 0, [[0.09, 0], [0.16, 0.14], [0.18, 0.26], [0.14, 0.38], [0.06, 0.45], [0.055, 0.52], [0.075, 0.55]], n + 4, { color: C.barro }); for (const s of [-1, 1]) tubo(O, 'x', [[s * 0.06, 0.5, 0], [s * 0.14, 0.49, 0], [s * 0.145, 0.36, 0]], 0.014, 5, C.barro); });
  A.molde('x_manta', (O) => { O.box('x', 0, 0, 0, 0.5, 0.07, 0.36, { color: 1, bevel: 0.03, skip: '' }); });
  A.molde('x_cubo', (O) => { O.lathe('x', 0, 0, 0, [[0.1, 0], [0.14, 0.26], [0.146, 0.27], [0.13, 0.26], [0.125, 0.2], [0, 0.2]], n, { color: C.zinc }); tubo(O, 'x', [[-0.14, 0.26, 0], [-0.1, 0.36, 0], [0, 0.4, 0], [0.1, 0.36, 0], [0.14, 0.26, 0]], 0.006, 4, C.hierro); });
}

// ---------- el cerro ----------
export function terreno(A) {
  const { O, fino, rnd, group, mats, nivel, capa } = A, R = capa.R, paso = { alta: 0.2, media: 0.27, ligera: 0.4 }[nivel], gris = 0.8;
  // Lo de abajo, con las galerías cortadas a dos metros del piso
  const alto = YC, lim = (x, y, z) => max(y - alto, -hueco(x, y, z), z - ZF, ZC - 0.35 - z, X0 - x, x - X1, -1 - y), N = (y0, y1) => [round((X1 - X0) / paso) + 3, round((y1 - y0) / paso) + 3, round((ZF - ZC + 0.35) / paso) + 3];
  // La cara del corte es más clara: así se lee el trazado
  const pinta = (x, y, z, nx, ny, nz, ao) => { const c = y > alto - 0.12 && ny > 0.75 ? 1 : 0, p = y < 0.12 && ny > 0.7 ? 0.8 : 0; return [c, p, c ? 0.98 : gris, c ? 1 : ao]; };
  const base = mallaRoca(redes(lim, [X0 - paso, -1 - paso, ZC - 0.35 - paso], N(-1, alto), paso), lim, mats.rocaR, pinta); group.add(base);
  // Bóveda, en la capa que se quita
  const lim2 = (x, y, z) => max(alto - y, y - 3.05, -hueco(x, y, z), z - ZF, ZC - z, X0 - x, x - X1); capa.g.add(mallaRoca(redes(lim2, [X0 - paso, alto - paso, ZC - paso], N(alto, 3.05), paso), lim2, mats.rocaR, (x, y, z, nx, ny, nz, ao) => [0, 0, gris, ao]));
  // La ladera: encima de las galerías, en la capa; el resto se queda
  const p = fino ? 0.5 : 1, tie = lin(0xb39a72), ladera = (Q, z0, z1, c) => { const a = round((X1 - X0) / p), b = round((z1 - z0) / p); piel(Q, 'tierra', Array.from({ length: b + 1 }, (_, j) => Array.from({ length: a + 1 }, (_, i) => { const x = X0 + ((X1 - X0) * i) / a, z = z0 + ((z1 - z0) * j) / b; return [x, monte(x, z), z]; })), c, { lado: -1 }); }; ladera(R, ZC, ZF, tie); ladera(O, Z0, ZC, tie);
  // Paredes verticales: costados, trasera y el corte del cerro
  const pared = (Q, f, L, y0, s, c = 0) => { const l = Q.lot('rocaR'), m = round(L / 0.8), h = 12, ids = []; for (let i = 0; i <= m; i++) for (let j = 0; j <= h; j++) { const [x, z, nx, nz] = f(i / m), top = max(y0 + 0.02, monte(x, z)), y = y0 + ((top - y0) * j) / h; ids.push(Q.vert(l, x, y, z, nx, 0, nz, C.pared, 1, c, 0)); } for (let i = 0; i < m; i++) for (let j = 0; j < h; j++) { const q = (u, v) => ids[(i + u) * (h + 1) + j + v]; s ? l.i.push(q(0, 0), q(1, 0), q(1, 1), q(0, 0), q(1, 1), q(0, 1)) : l.i.push(q(0, 0), q(1, 1), q(1, 0), q(0, 0), q(0, 1), q(1, 1)); } };
  pared(O, (t) => [X0 + (X1 - X0) * t, Z0, 0, -1], X1 - X0, -0.4, false); pared(O, (t) => [X0, Z0 + (ZC - Z0) * t, -1, 0], ZC - Z0, -0.4, true); pared(O, (t) => [X1, Z0 + (ZC - Z0) * t, 1, 0], ZC - Z0, -0.4, false); pared(O, (t) => [X0 + (X1 - X0) * t, ZC, 0, 1], X1 - X0, alto - 0.4, true, 0.5);
  pared(R, (t) => [X0, ZC + (ZF - ZC) * t, -1, 0], ZF - ZC, alto, true); pared(R, (t) => [X1, ZC + (ZF - ZC) * t, 1, 0], ZF - ZC, alto, false);
  O.at(0, BASE + 1.3, 0, 0, () => O.sweep('peana', linePath([...contorno].reduce((k, u, i) => { const v = contorno[(i + 1) % 4]; return k + u[0] * v[1] - v[0] * u[1]; }, 0) > 0 ? [...contorno].reverse() : contorno, true), -4.62, [[2.6, 0, 0.6], [2.6, 0.5], [2.3, 0.7], [2.0, 0.85], [1.75, 1.3], [1.45, 2.1], [1.3, 2.9], [1.3, 3.2], [1.6, 3.35], [1.85, 3.6], [1.85, 4.0], [1.6, 4.2], [0.9, 4.32], [-0.2, 4.34]]));
  // Esparto, lentisco y peñas
  const m = fino ? 760 : 220; for (let i = 0; i < m; i++) { const x = rnd(X0 + 0.6, X1 - 0.6), z = rnd(Z0 + 0.5, ZF - 1), Q = z > ZC ? capa : null; if (hypot(x - TORRE.x, z - TORRE.z) < 4.6 || (z > ZC - 0.5 && z < ZC + 0.5)) continue; const t = i % 6 < 4 ? 'x_mata' : i % 6 < 5 ? 'x_lentisco' : 'x_roca', s = t === 'x_roca' ? rnd(0.4, 1.3) : rnd(0.7, 1.35), sy = t === 'x_mata' ? s : s * 0.72; (Q ? Q.k : A.k).poner(t, x, monte(x, z) - (t === 'x_roca' ? 0.18 : 0.06), z, rnd(0, 6), s, sy, s); }
}

// ---------- la calle ----------
export function calle(A) {
  const { O, fino, rnd, capa } = A, R = capa.R, P = 0.5;
  for (let x = X0; x < X1; x += 2) { cuadro(O, 'calzada', x, x + 2, ACERA, ACERA2, -0.12); cuadro(O, 'aceraR', x, x + 2, ZF, ACERA - 0.16, 0); cuadro(O, 'aceraR', x, x + 2, ACERA2 + 0.16, Z1, 0); for (const z of [ACERA - 0.08, ACERA2 + 0.08]) O.box('canto', x + 1, -0.3, z, 1.98, 0.31, 0.17, { color: C.piedra, bevel: 0.02 }); }
  for (const [x, s] of [[X0, -1], [X1, 1]]) O.quad('canto', s < 0 ? [x, -0.4, ZF] : [x, -0.4, Z1], s < 0 ? [x, -0.4, Z1] : [x, -0.4, ZF], s < 0 ? [x, 0, Z1] : [x, 0, ZF], s < 0 ? [x, 0, ZF] : [x, 0, Z1], C.tierra); O.quad('canto', [X0, -0.4, Z1], [X1, -0.4, Z1], [X1, 0, Z1], [X0, 0, Z1], C.tierra);
  // Muro de contención con las bocas [I]: mampostería, y ladrillo en jambas y arcos
  const b = 0.84, z = ZF + P / 2 + 0.02, hueca = [X0, ...BOCAS.flatMap((x) => [x - b - 0.3, x + b + 0.3]), X1]; for (let i = 0; i < hueca.length; i += 2) { const a = hueca[i], e = hueca[i + 1], X = (a + e) / 2; O.box('piedra', X, -0.1, z, e - a, YC + 0.1, P, { color: C.piedra, skip: '' }); }
  R.box('piedra', 0, 2.62, z, X1 - X0, MURO - 2.62, P, { color: C.piedra, skip: '' }); for (let i = 0; i < hueca.length; i += 2) { const a = hueca[i], e = hueca[i + 1]; R.box('piedra', (a + e) / 2, YC, z, e - a, 2.62 - YC, P, { color: C.piedra, skip: '' }); } R.box('canto', 0, MURO, z, X1 - X0, 0.13, P + 0.14, { color: C.cal, bevel: 0.03, skip: '' });
  for (const x of BOCAS) {
    for (const s of [-1, 1]) { O.box('ladrillo', x + s * (b + 0.15), -0.1, z + 0.02, 0.3, YC + 0.1, P + 0.1, { color: C.ladrillo, skip: '' }); R.box('ladrillo', x + s * (b + 0.15), YC, z + 0.02, 0.3, 0.57, P + 0.1, { color: C.ladrillo, skip: '' }); O.box('ladrillo', x + s * (b + 0.09), -0.02, ZF - 0.85, 0.18, YC + 0.01, 1.75, { color: C.ladrillo, skip: 'b' }); }
    // Arco rebajado de ladrillo y tímpano
    { const n = 10, r = 1.18, yc = 2.16 - (r - 0.32), f = (i, k) => { const w = -0.79 + (1.58 * i) / n; return [x + (r + k) * sin(w), yc + (r + k) * cos(w)]; }; for (let i = 0; i < n; i++) { const [a, c] = f(i, 0), [d, e] = f(i + 1, 0), [g, h] = f(i + 1, 0.27), [j, k] = f(i, 0.27), Z = z + P / 2 + 0.05, W = z - P / 2; R.quad('ladrillo', [a, c, Z], [d, e, Z], [g, h, Z], [j, k, Z], C.ladrillo, 1, [[0, 0], [0.25, 0], [0.25, 0.27], [0, 0.27]]); R.quad('ladrillo', [d, e, Z], [a, c, Z], [a, c, W], [d, e, W], C.ladrillo, 0.6, [[0, 0], [0.25, 0], [0.25, 0.5], [0, 0.5]]); R.quad('ladrillo', [j, k, Z], [g, h, Z], [g, 2.66, Z - 0.03], [j, 2.66, Z - 0.03], C.ladrillo, 1, [[0, 0], [0.2, 0], [0.2, 0.2], [0, 0.2]]); } }
    O.box('canto', x, -0.02, ZF + 0.5, 2 * b, 0.06, 0.4, { color: C.cal, bevel: 0.015 });
  }
  // Sacos terreros delante de cada boca, dejando el paso [H]
  for (const x of BOCAS) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) for (let i = 0; i < 3; i++) A.pon('x_saco_t', x + s * (1.55 + (k % 2) * 0.04), k * 0.165, ZF + 0.86 + i * 0.6 + (k % 2) * 0.16 - (k === 4 && i === 2 ? 0.4 : 0), H + rnd(-0.08, 0.08));
  // Escombro sacado del cerro, a la espera de que se lo lleven
  pila(A, -27.2, 0, 6.0, 1.15, 150); pila(A, 13.6, 0, 5.9, 0.95, 110);
  // Farolas
  for (const [x, q] of [[-13.6, 6.75], [0, 6.75], [27.4, 6.75], [-20.6, 14.9], [3.6, 14.9]]) { O.lathe('hierro', x, 0, q, [[0.14, 0], [0.13, 0.25], [0.07, 0.4], [0.05, 0.9], [0.04, 3.1], [0.07, 3.16]], fino ? 12 : 7, { color: C.hierro }); O.lathe('hierro', x, 3.16, q, [[0.09, 0], [0.16, 0.36], [0.2, 0.38], [0.03, 0.56], [0, 0.62]], 6, { color: C.hierro }); O.lathe('vidrioR', x, 3.19, q, [[0.086, 0], [0.152, 0.33]], 6, { color: lin(0x5b6f8c) }); }
  for (const x of BOCAS) capa.g.add(A.cartel('REFUGIO', 1.5, 0.34, x, 2.98, z + P / 2 + 0.02, 0, { tinta: '#2a2622', k: 0.5, fuente: 'Arial, Helvetica, sans-serif', peso: 700 }));
}
const pila = (A, x, y, z, r, n) => { const { O, rnd, fino } = A; O.lathe('firme', x, y - 0.03, z, [[r * 0.98, 0], [r * 0.7, r * 0.26], [r * 0.35, r * 0.5], [0, r * 0.58]], 14, { color: C.tierra }); for (let i = 0; i < (fino ? n : n / 3); i++) { const a = rnd(0, TAU), q = Math.sqrt(rnd()) * r * 1.12; A.pon('x_piedra' + (i % 3), x + q * cos(a), y + max(0, (r - q) * 0.58) - 0.02, z + q * sin(a), rnd(0, 6), rnd(0.5, 1.5)); } };

// ---------- bajo tierra ----------
export function dentro(A) {
  const { O, fino, rnd } = A, viga = (a, b, r = 0.07, c = C.madera) => tubo(O, 'madera', [a, b], r, fino ? 8 : 5, c);
  // Bancos corridos: tablón sobre apoyos de ladrillo
  for (const [a, b, z, s] of bancos) { const L = b - a, n = max(2, round(L / 1.5) + 1); for (let i = 0; i < 3; i++) O.box('madera', (a + b) / 2, ASIENTO - 0.05, z + s * (0.06 + i * 0.15), L, 0.05, 0.14, { color: lin([0x9a7a54, 0x8a6d4c, 0xa4855e][i]), bevel: 0.008, skip: '' }); for (let i = 0; i < n; i++) O.box('ladrillo', a + 0.14 + ((L - 0.28) * i) / (n - 1), 0, z + s * 0.16, 0.24, ASIENTO - 0.05, 0.34, { color: C.ladrillo }); }
  // Faroles en la pared
  A.puntos = []; for (const [x, z, s] of faroles) { const y = ALTO; if (s) { tubo(O, 'hierro', [[x, y + 0.26, z], [x, y + 0.26, z + s * 0.2]], 0.012, 5, C.hierro); tubo(O, 'hierro', [[x, y + 0.1, z], [x, y + 0.25, z + s * 0.16]], 0.009, 4, C.hierro); } else viga([x - 1.2, y + 0.3, z], [x + 1.2, y + 0.3, z], 0.05, C.maderaO); const Z = z + s * 0.2; O.lathe('hierro', x, y - 0.03, Z, [[0.075, 0], [0.075, 0.035], [0.05, 0.05]], 8, { color: C.hierro }); O.lathe('cristalF', x, y + 0.02, Z, [[0.045, 0], [0.058, 0.07], [0.04, 0.15]], fino ? 10 : 6); O.lathe('hierro', x, y + 0.16, Z, [[0.065, 0], [0.05, 0.05], [0.015, 0.09], [0.0, 0.1]], 8, { color: C.hierro }); A.puntos.push([x, y + 0.09, Z]); }
  // Botiquín: camilla con patas, mesa, armario y palangana
  { const { x, z, a, b } = BOTIQUIN; O.at(x - 0.6, 0, z - 0.85, 0, () => { for (const s of [-0.85, 0.85]) for (const q of [-0.28, 0.28]) O.box('madera', s, 0, q, 0.06, 0.62, 0.06, { color: C.maderaO }); O.box('madera', 0, 0.6, 0, 1.95, 0.05, 0.66, { color: C.maderaC, skip: '' }); O.box('lana', 0, 0.65, 0, 1.9, 0.09, 0.62, { color: C.blanco, bevel: 0.03, skip: '' }); O.box('lana', 0.78, 0.74, 0, 0.32, 0.08, 0.46, { color: C.blanco, bevel: 0.035, skip: '' }); O.box('lana', -0.35, 0.73, 0, 1.1, 0.035, 0.66, { color: C.manta[1], bevel: 0.012, skip: '' }); });
    O.at(x + a - 0.5, 0, z - 0.55, -H, () => { O.box('esmalte', 0, 0, -0.1, 1.0, 1.65, 0.36, { color: C.blanco, bevel: 0.02 }); for (const s of [-1, 1]) { O.box('esmalte', s * 0.25, 0.08, 0.09, 0.46, 1.48, 0.02, { color: lin(0xd8d2c4), skip: 'n' }); O.box('hierro', s * 0.05, 0.85, 0.11, 0.02, 0.12, 0.02, { color: C.hierro }); } for (let i = 0; i < 4; i++) O.lathe('libre', -0.3 + i * 0.2, 1.65, -0.1, [[0.05, 0], [0.05, 0.13], [0.02, 0.16], [0.022, 0.2]], 8, { color: lin([0x5a7a52, 0x7a5636, 0xcfd6d2, 0x4d6a86][i]) }); });
    O.at(x - a + 0.55, 0, z + 0.65, 0, () => { O.box('madera', 0, 0.72, 0, 0.75, 0.05, 0.6, { color: C.maderaC, skip: '' }); for (const s of [-0.32, 0.32]) for (const q of [-0.24, 0.24]) O.box('madera', s, 0, q, 0.05, 0.72, 0.05, { color: C.maderaO }); O.lathe('esmalte', 0.08, 0.77, 0, [[0.1, 0], [0.19, 0.07], [0.2, 0.075], [0.17, 0.05], [0, 0.03]], 16, { color: C.blanco }); O.box('lana', -0.24, 0.77, 0.05, 0.2, 0.08, 0.3, { color: C.blanco, bevel: 0.02, skip: '' }); }); void b; }
  // Agua, mantas y cubos
  { const { x, z, a, b } = AGUA; O.at(x, 0, z - b + 0.42, 0, () => { for (const s of [-1.5, 0, 1.5]) O.box('madera', s, 0, 0, 0.07, 1.75, 0.42, { color: C.maderaO }); for (const y of [0.5, 1.02, 1.55]) O.box('madera', 0, y, 0, 3.1, 0.045, 0.44, { color: C.maderaC, skip: '' }); for (const y of [0.545, 1.065]) for (let i = 0; i < 5; i++) { const X = -1.18 + i * 0.59 + (i > 1 ? 0.03 : 0); for (let k = 0; k < (y < 1 ? 4 : 3 + (i % 2)); k++) O.box('lana', X, y + k * 0.075, 0.01, 0.5, 0.07, 0.36, { color: C.manta[(i + k) % 4], bevel: 0.025, skip: '' }); } });
    for (const [u, v] of [[-1.7, 0.1], [-1.75, 0.55], [-1.35, -0.1], [1.85, -0.35], [1.8, 0.1]]) A.pon('x_cantaro', x + u, 0, z + v, rnd(0, 6)); for (const [u, v] of [[0.55, 0.05], [0.9, -0.2], [0.9, 0.25]]) A.pon('x_cubo', x + u, 0, z + v, rnd(0, 6)); O.lathe('madera', x - 0.55, 0, z - 0.25, [[0.27, 0], [0.33, 0.35], [0.33, 0.55], [0.28, 0.88], [0.25, 0.88], [0.25, 0.8], [0, 0.8]], 18, { color: C.madera }); for (const y of [0.16, 0.7]) O.lathe('hierro', x - 0.55, y, z - 0.25, [[y < 0.4 ? 0.302 : 0.325, 0], [y < 0.4 ? 0.314 : 0.318, 0.05]], 18, { color: C.hierro }); void a; }
  // El tajo: piedra suelta, herramienta y puntales; el montón al fondo de la segunda galería
  const suelto = (x, z, r, n) => { for (let i = 0; i < (fino ? n : n / 3); i++) { const a = rnd(0, TAU), q = Math.sqrt(rnd()) * r, X = x + q * cos(a), Z = z + q * sin(a); if (planta(X, Z) < -0.12) A.pon('x_piedra' + (i % 3), X, max(0, (r - q) * 0.4) - 0.02, Z, rnd(0, 6), rnd(0.5, 1.4)); } };
  suelto(TAJO.x + 0.5, TAJO.z + 0.7, 0.95, 60); suelto(TAJO.x - 0.7, TAJO.z + 3.2, 0.45, 18); pila(A, MONTON.x - 0.6, 0, MONTON.z + 0.1, 1.15, 160);
  const marco = (x, z, w, h = 1.95) => { for (const s of [-1, 1]) viga([x + s * w, 0, z], [x + s * (w - 0.04), h, z], 0.075, C.maderaO); viga([x - w - 0.12, h + 0.0, z], [x + w + 0.12, h + 0.0, z], 0.08); }; marco(TAJO.x, -13.0, 1.0, 1.96); marco(PARADA.x, -12.7, 0.9, 1.96); marco(PARADA.x, -13.9, 0.86, 1.96); marco(CORTA.x, -12.5, 0.82, 1.96);
  // Galería sin terminar: tablas, un pico y una pala apoyados, piedra sin sacar
  suelto(PARADA.x + 0.1, PARADA.z + 0.9, 0.9, 80); suelto(PARADA.x + 0.6, -13.2, 0.35, 12); for (let i = 0; i < 4; i++) O.box('madera', PARADA.x - 0.72 + i * 0.03, i * 0.05, -12.2 - 0.05 * i, 0.2, 0.045, 2.2, { yaw: 0.02 * i, color: lin(0x9a7a54, 0.9 + 0.07 * i), skip: '' });
  tubo(O, 'madera', [[PARADA.x + 0.55, 0, -13.7], [PARADA.x + 0.9, 1.1, -13.8]], 0.018, 6, C.maderaC); tubo(O, 'hierro', [[PARADA.x + 0.72, 1.0, -13.52], [PARADA.x + 0.9, 1.1, -13.8], [PARADA.x + 1.0, 1.02, -14.08]], 0.02, 6, C.hierro); suelto(CORTA.x, CORTA.z + 0.6, 0.6, 26);
  // Un cajón boca abajo hace de mesa para las cartas
  O.box('madera', -13.7, 0, G1.z - 0.02 + 0.0, 0.52, 0.5, 0.42, { color: C.maderaC, skip: 'b' }); for (let i = 0; i < 5; i++) O.box('libre', -13.84 + 0.07 * i, 0.5 + 0.001 * i, G1.z + 0.05 * sin(i * 2.1), 0.05, 0.003, 0.08, { yaw: i * 0.7, color: C.blanco, skip: 'b' });
  // Hatillos y maletas junto a los bancos
  for (const [x, z, c, g] of [[-16.9, -2.9, 0x6b4a30, 0.1], [-8.75, -0.2, 0x4c4038, 0.05], [3.3, -2.95, 0x7a5a3a, -0.1], [9.2, -9.5, 0x5a4634, 0.12], [22.2, -2.7, 0x6b4a30, 0.3]]) { O.box('trapo', x, 0, z, 0.56, 0.36, 0.2, { yaw: g, color: lin(c), bevel: 0.03 }); O.box('hierro', x, 0.36, z, 0.14, 0.03, 0.03, { yaw: g, color: C.hierro, skip: '' }); }
}

// ---------- la cima ----------
export function cima(A) {
  const { O, fino, rnd } = A, { x, z, w, h } = TORRE, y = 12.1; O.at(x, 0, z, 0, () => {
    O.box('piedra', 0, y - 0.6, 0, w, h + 0.6, w, { color: lin(0xb8a382), skip: 'b' }); for (const s of [-1, 1]) for (const q of [-1, 1]) for (let k = 0; k < 9; k++) O.box('canto', s * (w / 2 - 0.2), y + k * 0.6, q * (w / 2 - 0.2), 0.46 + 0.14 * (k % 2), 0.58, 0.46 + 0.14 * ((k + 1) % 2), { color: lin(0xc9b896, 0.92 + 0.1 * (k % 3)), bevel: 0.03, skip: '' });
    O.box('canto', 0, y + h, 0, w + 0.24, 0.2, w + 0.24, { color: C.cal, bevel: 0.03, skip: '' }); for (let i = 0; i < 4; i++) O.at(0, 0, 0, i * H, () => { for (let k = 0; k < 4; k++) O.box('piedra', -w / 2 + 0.4 + (k * (w - 0.8)) / 3, y + h + 0.2, w / 2 - 0.17, 0.72, 0.75, 0.36, { color: lin(0xb8a382), skip: 'b' }); });
    O.box('oscuro', 0, y + 2.6, w / 2 + 0.005, 0.28, 1.1, 0.03, { skip: 'n' });
  });
  // Restos de muralla a los lados
  const muro = (a, b) => { const L = hypot(b[0] - a[0], b[1] - a[1]), n = round(L / 1.3), g = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, X = a[0] + (b[0] - a[0]) * t, Z = a[1] + (b[1] - a[1]) * t, m = monte(X, Z); O.box('piedra', X, m - 0.7, Z, L / n + 0.02, 0.7 + 1.5 + rnd(-0.5, 0.5), 0.8, { yaw: g, color: lin(0xad9877), skip: 'b' }); } }; muro([x - w / 2, z - 0.6], [-9, -23.4]); muro([x + w / 2, z - 0.6], [21, -23.8]); void fino;
}
// Sirena eléctrica: tambor de rendijas con dos bocinas sobre un trípode [H]
export const sirena = (O) => { for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; tubo(O, 'hierro', [[0.75 * cos(a), 0, 0.75 * sin(a)], [0.12 * cos(a), 1.5, 0.12 * sin(a)]], 0.035, 7, C.hierro); } O.lathe('hierro', 0, 1.45, 0, [[0.26, 0], [0.28, 0.05], [0.28, 0.12]], 18, { color: C.hierro }); for (let i = 0; i < 16; i++) O.at(0, 0, 0, (i / 16) * TAU, () => O.box('hierro', 0, 1.56, 0.25, 0.045, 0.34, 0.03, { color: C.hierro, skip: '' })); O.lathe('hierro', 0, 1.9, 0, [[0.29, 0], [0.3, 0.05], [0.12, 0.2], [0, 0.22]], 18, { color: lin(0x7a2f28) }); O.lathe('hierro', 0, 1.52, 0, [[0.2, 0], [0.2, 0.36]], 14, { color: lin(0x1c1c1e) }); };
export const carro = (O, lleno) => { // carretilla de madera y rueda de hierro; el que la lleva va detrás, en -z
  for (const s of [-1, 1]) { tubo(O, 'madera', [[s * 0.27, 0.8, 0.12], [s * 0.24, 0.46, 0.75], [s * 0.1, 0.3, 1.5]], 0.028, 6, C.madera); tubo(O, 'madera', [[s * 0.24, 0.44, 0.7], [s * 0.26, 0.02, 0.62]], 0.026, 5, C.maderaO); } const p = (s, y, z, k) => [s * k, y, z]; for (const s of [-1, 1]) O.quad('maderaD', p(s, 0.45, 0.62, 0.2), p(s, 0.42, 1.22, 0.16), p(s, 0.76, 1.42, 0.3), p(s, 0.78, 0.5, 0.34), C.maderaC); O.quad('maderaD', [-0.2, 0.45, 0.62], [0.2, 0.45, 0.62], [0.34, 0.78, 0.5], [-0.34, 0.78, 0.5], C.maderaC); O.quad('maderaD', [-0.16, 0.42, 1.22], [0.16, 0.42, 1.22], [0.3, 0.76, 1.42], [-0.3, 0.76, 1.42], C.maderaC); O.quad('maderaD', [-0.2, 0.45, 0.62], [0.2, 0.45, 0.62], [0.16, 0.42, 1.22], [-0.16, 0.42, 1.22], C.maderaO); void lleno; };

// ---------- más allá del tablero ----------
export function lejania(A, escena, mats) {
  const { rnd, det } = A; return afueras(escena, (O, M, Fo) => {
    M.fondoT = Fo(0xffffff, { strokes: 0.2, tone: 0.5, bump: 2, rough: 0.95, key: 'fondoTR', side: T.DoubleSide, fragmentColor: '{ vec3 a=trama(.012), b=trama(.05); float ll=normalize(vObjN).y; base*=.8+.4*a.b; base=mix(base,mix(vec3(.17,.18,.09),vec3(.30,.27,.14),b.b),.7*smoothstep(.42,.6,b.g)*smoothstep(.5,.8,ll)); }' });
    const S = (a, b, c, d) => O.quad('fondoS', [a, -0.14, d], [b, -0.14, d], [b, -0.14, c], [a, -0.14, c], 0.85); S(-190, 190, Z1, 190); S(-190, X0, ZF, Z1); S(X1, 190, ZF, Z1); S(-190, 190, -190, Z0 - 34);
    const t = lin(0xa8906a), malla = (f, n, m) => piel(O, 'fondoT', Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => f(i / n, j / m))), t, { lado: -1 }); for (const s of [-1, 1]) malla((u, v) => { const x = s < 0 ? X0 - 62 * (1 - u) : X1 + 62 * u, k = s < 0 ? u : 1 - u, z = Z0 - 34 + (ZF - Z0 + 34) * v, q = suave(0, 0.75, k) * suave(0, 23.8, z - Z0 + 34); return [x, (monte(s < 0 ? X0 : X1, max(Z0, z)) + 0.14) * q - 0.14, z]; }, 18, 19); malla((u, v) => { const x = X0 + (X1 - X0) * u; return [x, (monte(x, Z0) + 0.14) * suave(0, 0.7, v) - 0.14, Z0 - 34 + 34 * v]; }, 22, 10);
    for (const s of [-1, 1]) piel(O, 'fondoT', [0, 1].map((j) => Array.from({ length: 23 }, (_, i) => { const x = s < 0 ? X0 : X1, z = ZC + ((ZF - ZC) * i) / 22; return [x, j ? monte(x, z) : YC, z]; })), t, {});
    const TONO = [0xd8c39a, 0xc79a80, 0xe0d4b8, 0xb0b8a6, 0xcbae78], caja = (x, z, w, h, d) => O.at(x, 0, z, 0, () => { const c = lin(TONO[(rnd() * 4.99) | 0]), X = w / 2, Z = d / 2, q = (a, b, L) => O.quad('fondoC', [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], c, 1, [[0, 0], [L, 0], [L, h], [0, h]]); q([-X, Z], [X, Z], w); q([X, Z], [X, -Z], d); q([X, -Z], [-X, -Z], w); q([-X, -Z], [-X, Z], d); O.quad('fondoL', [-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z], c); });
    for (let i = -9; i <= 9; i++) for (let j = 0; j < 8; j++) { if (rnd() > det + 0.3) continue; caja(i * 14 + 3, Z1 + 30 + j * 17, rnd(11, 13.4), rnd(7, 14), rnd(10, 13)); } for (let i = -9; i <= 9; i++) for (let j = 0; j < 5; j++) { const x = i * 15, z = -72 - j * 17; if (rnd() < det + 0.2) caja(x, z, rnd(11, 14), rnd(7, 14), rnd(10, 13)); }
  }, { ...mats, umbralLuz: 1.1, fuerzaLuz: 0 }, { borde: [X0, X1, Z0, Z1], alto: 26, dentro: [14, 28] });
} void suelo; void AGUA;
