// Arquitectura de las Termas del Puerto. En termas-datos.js consta qué está medido y qué es hipótesis.
import * as T from '../../vendor/three.module.js';
import { Obra, dice, linePath } from './obra.js';
import { painted } from './pintura.js';
import { materiales as comunes } from './foro-obra.js';
import { corniza, letrero } from './teatro-obra.js';
import { taller, col } from './orden.js';
import { medidas as M } from './termas-datos.js';
const { sin, cos, abs, PI, max, min, round, sqrt, hypot } = Math, H = PI / 2;

export function materiales(uT) {
  const K = 1.634, c = (hex) => new T.Color(hex).multiplyScalar(K);
  const uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl; float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }' };
  // Bóveda pintada: casetones octogonales de estuco con roseta, en metros.
  const boveda = (fondo, faja) => painted({ color: c(0xe6d6b6), strokes: 0.7, tone: 0.42, grime: 0.35, side: T.DoubleSide, ...uvs, key: 'boveda' + fondo + faja, fragmentColor: `
    { vec2 p=vPl/1.02, i=floor(p), f=abs(fract(p)-.5); float g=max(fwidth(p.x)+fwidth(p.y),.003), o=max(max(f.x,f.y),(f.x+f.y)*.72); vec3 F=vec3(${new T.Color(fondo).toArray().map((v) => v.toFixed(3))}), J=vec3(${new T.Color(faja).toArray().map((v) => v.toFixed(3))}); if(mod(i.x+i.y,2.)>.5) F=J;
      vec2 q=fract(p)-.5; float r=length(q), a=atan(q.y,q.x), fl=r-.13-.05*cos(a*8.); vec3 k=base;
      k=mix(k,k*vec3(.62,.5,.42),(1.-smoothstep(0.,.03+g,abs(o-.44)))*.8); k=mix(k,F*1.5,1.-smoothstep(.40-g,.40+g,o)); k=mix(k,vec3(.72,.47,.16),1.-smoothstep(.012,.02+g,abs(o-.375)));
      k=mix(k,vec3(.95,.85,.66),(1.-smoothstep(0.,.02+g,fl))*.95); k=mix(k,vec3(.68,.4,.13),1.-smoothstep(.04,.05+g,r)); base=mix(k,mix(base,F*1.5,.5),smoothstep(.15,.6,g)); }` });
  const agua = (hex, op, cx, cz) => { const m = painted({ color: c(hex), strokes: 0.8, tone: 0.35, rough: 0.06, env: 1.9, uniforms: { uT }, key: 'agua' + hex, vertexHead: 'uniform float uT;', fragmentHead: 'uniform float uT;', fragmentColor: `
    { vec2 p=vObj.xz; float a=sin(p.x*5.3+uT*1.3+2.*sin(p.y*2.1+uT*.6)), b=sin(p.y*6.1-uT*1.1+2.*sin(p.x*2.7-uT*.5)), o=sin(length(p-vec2(${cx.toFixed(1)},${cz.toFixed(1)}))*15.-uT*5.);
      float red=pow(1.-abs(a*.5+b*.5),7.); base*=1.+.65*red+.16*o; base+=vec3(.05,.07,.06)*red; }` }); m.transparent = true; m.opacity = op; m.userData.noShadow = true; return m; };
  const P = M.piscina.vaso, A = M.alveus;
  return { ...comunes(uT),
    fria: agua(0x2d7f86, 0.72, (P.x0 + P.x1) / 2, (P.z0 + P.z1) / 2), caliente: agua(0x5b9a8c, 0.74, (A.x0 + A.x1) / 2, (A.z0 + A.z1) / 2),
    // Ladrillo en espina de pez
    espiga: painted({ color: c(0xc0714a), strokes: 0.6, tone: 0.55, bump: 1, grime: 0.55, ...uvs, key: 'espiga', fragmentColor: `
      { float w=.17, h=.055, cx=vPl.x/w, id=floor(cx), d=mod(id,2.)<.5?1.:-1., v=vPl.y+d*fract(cx)*w; float f=v/h, n=floor(f), g=max(fwidth(vPl.x)+fwidth(vPl.y),.002), e=min(min(fract(f),1.-fract(f))*h,min(fract(cx),1.-fract(cx))*w);
        float cerca=clamp(.03/g,0.,1.); base*=mix(vec3(1.),mix(vec3(.7,.64,.62),vec3(1.28,1.2,1.08),azar(vec2(id,n))),cerca); base*=mix(vec3(1.),vec3(.48,.4,.36),(1.-smoothstep(.003,.009+g*.6,e))*cerca); base*=mix(1.,.92+.16*step(0.,d),.7); }` }),
    ladrillo: painted({ sombra2: true, color: c(0xb8623f), strokes: 0.8, tone: 0.55, bump: 1.1, grime: 0.6, ...uvs, key: 'ladrillo', fragmentColor: `
      { float h=.075, w=.3, n=floor(vPl.y/h+.001), cx=vPl.x/w+mod(n,2.)*.5; vec2 id=vec2(floor(cx),n); float g=max(fwidth(vPl.x)+fwidth(vPl.y),.002), e=min(min(fract(cx),1.-fract(cx))*w,min(fract(vPl.y/h+.001),1.-fract(vPl.y/h+.001))*h), cerca=clamp(.05/g,0.,1.);
        base*=mix(vec3(1.),mix(vec3(.72,.66,.64),vec3(1.25,1.16,1.05),azar(id)),cerca); base=mix(base,vec3(.62,.5,.38),(1.-smoothstep(.006,.012+g*.5,e))*cerca*.8); }` }),
    signino: painted({ color: c(0xc98e72), strokes: 1.2, tone: 0.5, bump: 0.6, grime: 0.4, ...uvs, key: 'signino', fragmentColor: `
      { vec2 p=vObj.xz*13., i=floor(p); float r=azar(i), g=fwidth(p.x)+fwidth(p.y); vec2 o=vec2(azar(i+3.),azar(i+5.))*.5+.25; float d=length(fract(p)-o); base=mix(base,mix(vec3(.5,.17,.1),vec3(.88,.8,.68),step(.55,r)),(1.-smoothstep(.12,.2+g,d))*step(.35,r)*clamp(.9/(g+.6),0.,1.)*.8); }` }),
    mortero: painted({ color: c(0xcdb48c), strokes: 0.4, tone: 0.5, bump: 1, grime: 0.7 }),
    bovedaAzul: boveda(0x2b5674, 0x9a3324), bovedaRoja: boveda(0x8e2a1e, 0xc58a35), bovedaVerde: boveda(0x35614e, 0x8c2f22),
    muroEst: painted({ sombra2: true, color: c(0xe0c89d), strokes: 0.4, tone: 0.5, bump: 1.1, grime: 0.75 }),
    azulPanel: painted({ color: c(0x2c5570), strokes: 0.8, tone: 0.5 }), verdePanel: painted({ sombra2: true, color: c(0x3e6a52), strokes: 0.7, tone: 0.55, grime: 0.4 }), azulMuro: painted({ sombra2: true, color: c(0x36617a), strokes: 0.7, tone: 0.55, grime: 0.4 }), jamba: painted({ color: c(0xd9c7ac), strokes: 0.9, tone: 0.4, veins: 0.5, rough: 0.35, env: 1.1 }),
    ocre: painted({ sombra2: true, color: c(0xcf9437), strokes: 0.7, tone: 0.55, grime: 0.5 }), negroP: painted({ color: c(0x2b211d), strokes: 0.8, tone: 0.5 }),
    corte: painted({ color: c(0x9c4634), strokes: 0.6, tone: 0.4 }), hollin: painted({ sombra2: true, color: c(0x6a4636), strokes: 0.7, tone: 0.8, bump: 1, grime: 0.8 }),
    lapis: Object.assign(painted({ color: new T.Color(2.4, 1.95, 1.25), strokes: 1.2, tone: 0.45, rough: 0.35, side: T.DoubleSide }), {}),
    resplandor: painted({ color: new T.Color(1.5, 0.36, 0.05), strokes: 1.5, tone: 0.7, uniforms: { uT }, key: 'resplandor', fragmentHead: 'uniform float uT;', fragmentColor: 'base*=.8+.2*sin(uT*7.+pin.r*9.)*sin(uT*4.3+pin2.r*6.);' }),
    lena: painted({ color: c(0x8a5a36), strokes: 1.4, tone: 0.7, bump: 1.3 }), cobre: painted({ color: c(0xa85f34), strokes: 1.2, tone: 0.5, rough: 0.38, metal: 0.55, env: 1.5, grime: 0.6 }), plomo: painted({ color: c(0x77797c), strokes: 1, tone: 0.5, rough: 0.5, metal: 0.4 }),
    tallaJonico: painted({ color: 0xe6d8bd, strokes: 1.4, tone: 0.4, grime: 0.35, rough: 0.7, hondo: 0.6, key: 'jonico' }), tallaPiedra: painted({ color: 0xe0d3b8, strokes: 1.1, tone: 0.4, veins: 0.3, grime: 0.4, rough: 0.5 }), tallaTela: painted({ color: 0xffffff, strokes: 1.8, tone: 0.45 }), tallaCarbon: painted({ color: 0x2c2623, strokes: 1.6, tone: 0.8, bump: 1.5, rough: 0.7 }), tallaJarra: painted({ color: 0xa06a2e, strokes: 1.3, tone: 0.55, rough: 0.32, metal: 0.6, env: 1.8, grime: 0.5 }),
  };
}

export function salasDeBano(mats, group, { nivel }) {
  mats.lapis.userData.noShadow = true;
  const det = { alta: 1, media: 0.7, ligera: 0.4 }[nivel], O = new Obra(), R = new Obra(), N = new Obra(), rnd = dice(4111), piezas = {}, arriba = { banos: {}, norte: {} };
  for (const X of [R, N]) { X.stack = O.stack; X.normals = O.normals; }
  const k = taller(O, piezas, rnd, det), r = taller(R, arriba.banos, rnd, det), n = taller(N, arriba.norte, rnd, det), { poner, tono, inclina, columna, entabla, linea, losas, damero, casa, toldo, pedestal, anfora, cesta, brasero, seg } = k;
  const fuera = [], haces = [], rotulo = letrero(group, fuera), { bloque: B, frigidarium: F, tepidarium: T1, caldarium: Ca, tepidarium2: T2, sudatio: S, piscina: Pi, horno: Ho, puertas: Q, peristilo: P, columnas: Cc, piso2: P2, corte } = M;
  const bloque = (X, mat, x0, x1, z0, z1, y0, y1, op) => { if (x1 - x0 > 0.01 && z1 - z0 > 0.01 && y1 - y0 > 0.01) X.box(mat, (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, op); };
  const plano = (X, mat, x0, x1, z0, z1, y, c = 1, ao = 1) => X.quad(mat, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c, ao, [[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]]);
  const EST = { color: col(1.02, 0.95, 0.84) };
  // Muro con huecos a lo largo de X o Z: por debajo del corte se queda; lo de arriba se levanta con el tejado.
  function muro(eje, a0, a1, b0, b1, huecos = [], { y0 = -0.1, tope = 5, mat = 'muroEst', C = corte, X = R } = {}) {
    const pon = (obra, p, q, u, v, op) => eje === 'x' ? bloque(obra, mat, p, q, b0, b1, u, v, { ...EST, ...op }) : bloque(obra, mat, b0, b1, p, q, u, v, { ...EST, ...op });
    const tapa = (p, q) => eje === 'x' ? plano(O, 'corte', p, q, b0, b1, C + 0.004) : plano(O, 'corte', b0, b1, p, q, C + 0.004); let u = a0;
    for (const [p, q, alto = 2.15] of [...huecos, [a1, a1]]) { if (p > u) { pon(O, u, p, y0, C); tapa(u, p); } if (q > p) { for (const [e, s] of [[p, 1], [q, -1]]) if (b1 - b0 > 0.3) { const g = e + s * 0.03, w0 = min(e, g), w1 = max(e, g); eje === 'x' ? bloque(O, 'jamba', w0, w1, b0 + 0.01, b1 - 0.01, 0, min(alto, C)) : bloque(O, 'jamba', b0 + 0.01, b1 - 0.01, w0, w1, 0, min(alto, C)); } if (alto < C) { pon(O, p, q, alto, C, { skip: '' }); tapa(p, q); } } u = q; }
    if (tope > C) pon(X, a0, a1, C, tope, { skip: '' });
  }
  // Paño de muro mirando a +Z con remate libre y ventana en arco; grueso g hacia atrás.
  function pano(X, mat, w, y0, techo, v, { g = 0, c = 1 } = {}) {
    const xs = [-w / 2, w / 2]; for (let i = 1; i < w / 0.45; i++) xs.push(-w / 2 + i * 0.45); if (v) for (let i = 0; i <= 12; i++) xs.push(v.x + v.r * cos((PI * i) / 12)); xs.sort((a, b) => a - b);
    const arco = (x) => v.arranque + sqrt(max(0, v.r ** 2 - (x - v.x) ** 2)), q = (a, b, u0, u1, v0, v1) => { if (u1 - u0 > 1e-3 || v1 - v0 > 1e-3) X.quad(mat, [a, u0, 0], [b, v0, 0], [b, v1, 0], [a, u1, 0], c, 1, [[a, u0], [b, v0], [b, v1], [a, u1]]); };
    for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], m = (a + b) / 2; if (b - a < 1e-4) continue; if (v && abs(m - v.x) < v.r) { q(a, b, y0, v.y, y0, v.y); q(a, b, arco(a), techo(a), arco(b), techo(b)); if (g) X.quad(mat, [a, arco(a), -g], [b, arco(b), -g], [b, arco(b), 0], [a, arco(a), 0], c, 0.8); } else q(a, b, y0, techo(a), y0, techo(b)); }
    if (v && g) { for (const s of [-1, 1]) { const e = v.x + s * v.r, p = [[e, v.y, 0], [e, v.y, -g], [e, v.arranque, -g], [e, v.arranque, 0]]; s < 0 ? X.quad(mat, ...p, c, 0.85) : X.quad(mat, p[1], p[0], p[3], p[2], c, 0.85); } X.quad(mat, [v.x - v.r, v.y, 0], [v.x + v.r, v.y, 0], [v.x + v.r, v.y, -g], [v.x - v.r, v.y, -g], c); }
  }
  // Ventana de yeso traslúcido con reja de bronce
  function vidriera(X, v, z) { const m = 10; for (let i = 0; i < m; i++) { const a = v.x - v.r + (2 * v.r * i) / m, b = a + (2 * v.r) / m, h = (x) => v.arranque + sqrt(max(0, v.r ** 2 - (x - v.x) ** 2)); X.quad('lapis', [a, v.y, z], [b, v.y, z], [b, h(b), z], [a, h(a), z], tono(0.75, 1.05)); } const nb = round(v.r * 2 / 0.38); for (let i = 1; i < nb; i++) { const x = v.x - v.r + (2 * v.r * i) / nb; X.box('bronce', x, v.y, z, 0.05, v.arranque - v.y + sqrt(max(0, v.r ** 2 - (x - v.x) ** 2)), 0.12); } for (let y = v.y + 0.4; y < v.arranque + v.r * 0.8; y += 0.42) { const l = y < v.arranque ? v.r : sqrt(v.r ** 2 - (y - v.arranque) ** 2); X.box('bronce', v.x, y, z, 2 * l, 0.045, 0.1); } }
  // Orla pintada que sigue el arco del hastial: faja roja, hilo claro y hojas
  function orla(W, ys, alza) { const m = seg(28), e = (k, a) => [(W / 2) * k * cos(a), ys + alza * k * sin(a)]; for (const [k0, k1, mat, z] of [[0.9, 0.955, 'rojoLiso', 0.008], [0.868, 0.878, 'marmol', 0.008]]) for (let i = 0; i < m; i++) { const a = (PI * i) / m, b = (PI * (i + 1)) / m, p = [e(k0, a), e(k1, a), e(k1, b), e(k0, b)].map(([x, y]) => [x, max(y, ys), z]); R.quad(mat, ...p); }
    for (let i = 1; i < 22; i++) { const [x, y] = e(0.925, (PI * i) / 22), g = 0.045; R.quad('ocre', [x - g, y, 0.012], [x, y - g, 0.012], [x + g, y, 0.012], [x, y + g, 0.012], 1.15); } }
  // Bóveda de cañón rebajado a lo largo de X local, vista desde dentro, con arcos fajones.
  function boveda(L, W, ys, alza, mat, faja = 3) {
    const m = seg(22), pt = (i, d = 0) => { const a = (PI * i) / m; return [ys + (alza - d) * sin(a), (W / 2 - d) * cos(a)]; }; let s = 0;
    for (let i = 0; i < m; i++) { const [y0, z0] = pt(i), [y1, z1] = pt(i + 1), l = hypot(y1 - y0, z1 - z0); R.quad(mat, [L / 2, y0, z0], [-L / 2, y0, z0], [-L / 2, y1, z1], [L / 2, y1, z1], 1, i < 2 || i > m - 3 ? 0.8 : 0.95, [[L, s], [0, s], [0, s + l], [L, s + l]]); s += l; }
    for (let f = 0; f <= faja; f++) { const x = -L / 2 + 0.16 + ((L - 0.32) * f) / faja; for (let i = 0; i < m; i++) { const [y0, z0] = pt(i, 0.09), [y1, z1] = pt(i + 1, 0.09), [u0, v0] = pt(i), [u1, v1] = pt(i + 1); R.quad('marmol', [x + 0.15, y0, z0], [x - 0.15, y0, z0], [x - 0.15, y1, z1], [x + 0.15, y1, z1], 0.95, 0.9); R.quad('marmol', [x - 0.15, y0, z0], [x - 0.15, u0, v0], [x - 0.15, u1, v1], [x - 0.15, y1, z1], 0.85); R.quad('marmol', [x + 0.15, u0, v0], [x + 0.15, y0, z0], [x + 0.15, y1, z1], [x + 0.15, u1, v1], 0.85); } }
  }
  // Paño pintado con recuadros que siguen de largo por encima del corte: filete ocre, hilo claro y un medallón con candelabro.
  const raya = (mat, x0, x1, y0, y1, z) => { for (const [X, a, b] of [[O, y0, min(y1, corte)], [R, max(y0, corte), y1]]) if (b - a > 1e-3) X.quad(mat, [x0, a, z], [x1, a, z], [x1, b, z], [x0, b, z]); };
  const fajaAlta = (c, w, y0, y1, mat) => raya(mat, c - w / 2, c + w / 2, y0, y1, 0.012);
  const marco = (x, u, b, t, g, tinta, z) => { for (const s of [-1, 1]) raya(tinta, x + s * u - g / 2, x + s * u + g / 2, b, t, z); for (const v of [b, t]) raya(tinta, x - u - g / 2, x + u + g / 2, v - g / 2, v + g / 2, z + 0.001); };
  function medallon(x, yy, b, t) {
    const disco = (rr, tinta, z) => { for (let j = 0; j < 16; j++) { const p = (j * PI) / 8, q = p + PI / 8; O.quad(tinta, [x, yy, z], [x + rr * cos(p), yy + rr * sin(p), z], [x + rr * cos(q), yy + rr * sin(q), z], [x, yy, z]); } }; disco(0.17, 'ocre', 0.015); disco(0.145, 'azulPanel', 0.017); disco(0.05, 'marmol', 0.019);
    for (let j = 0; j < 8; j++) { const p = (j * PI) / 4, q = 0.095, g = 0.022, X = x + q * cos(p), Y = yy + q * sin(p); O.quad('marmol', [X - g, Y, 0.019], [X, Y - g, 0.019], [X + g, Y, 0.019], [X, Y + g, 0.019]); }
    for (const s of [-1, 1]) for (let j = 0; j < 7; j++) { const v = yy + s * (0.23 + j * 0.055), l = 0.05 * (1 - j / 8); if (v < b + 0.14 || v > t - 0.14 || v > corte - 0.05) continue; O.quad('ocre', [x, v - 0.012, 0.016], [x + l, v + 0.012, 0.016], [x + l * 0.5, v + 0.034, 0.016], [x, v + 0.014, 0.016]); O.quad('ocre', [x, v - 0.012, 0.016], [x, v + 0.014, 0.016], [x - l * 0.5, v + 0.034, 0.016], [x - l, v + 0.012, 0.016]); }
  }
  function recuadros(c, w, y0, y1, mat) {
    fajaAlta(c, w, y0, y1, mat); const m = max(1, round(w / 1.75)), a = w / m; if (y1 - y0 < 0.9) return;
    for (let i = 0; i < m; i++) { const x = c - w / 2 + (i + 0.5) * a, u = a / 2 - 0.17, b = y0 + 0.2, t = y1 - 0.14; if (u < 0.12) continue; marco(x, u, b, t, 0.045, 'ocre', 0.015); if (u > 0.3) marco(x, u - 0.09, b + 0.09, t - 0.09, 0.014, 'marmol', 0.015); if (u > 0.5) medallon(x, min(b + (t - b) * 0.5, corte - 0.22), b, t); }
  }
  // Viste las cuatro paredes de una sala: placas abajo, paño pintado y cornisa arriba. huecos: por lado, [desde, hasta, alto].
  function viste(sala, { placas, zoc = 1.35, alto = 'rojoLiso', huecos = {}, y = 0 } = {}) {
    const { x0, x1, z0, z1, arranque } = sala, zc = (z0 + z1) / 2, xc = (x0 + x1) / 2, L = { n: [xc, z0, 0, x0, x1, 1, xc], s: [xc, z1, PI, x0, x1, -1, xc], o: [x0, zc, H, z0, z1, -1, zc], e: [x1, zc, -H, z0, z1, 1, zc] };
    for (const [lado, [px, pz, yaw, a0, a1, s, cen]] of Object.entries(L)) O.at(px, 0, pz, yaw, () => { // s: sentido del eje local respecto al del mundo
      let u = a0; for (const [p, q, h = 2.15] of [...(huecos[lado] || []), [a1, a1]]) { const w = p - u, m = s * ((u + p) / 2 - cen); if (w > 0.12) { O.at(m, 0, 0.012, 0, () => k.revestida(w, y, y + zoc + 0.32, { zoc, placas, pilastra: false, remate: false, n: max(1, round(w / 1.25)) })); recuadros(m, w, y + zoc + 0.16, arranque - 0.3, alto); }
        if (q > p) { const c = s * ((p + q) / 2 - cen), g = q - p; if (h < corte) recuadros(c, g, h + 0.1, arranque - 0.3, alto); else fajaAlta(c, g, corte, arranque - 0.3, alto); if (h < 3) { for (const e of [-1, 1]) O.box('marmol', c + e * (g / 2 + 0.09), y, 0.05, 0.18, h, 0.12, { bevel: 0.02 }); O.box('marmol', c, h, 0.06, g + 0.42, 0.2, 0.16, { bevel: 0.03 }); } } u = q; }
      const w = a1 - a0; r.linea('marmol', w, arranque - 0.3, 0.012, corniza(0.3, 0.22));
    });
  }
  // Pared del peristilo: zócalo rojo, estuco claro y recuadros finos, como en la lámina de la época.
  function almagra(X, w, y0, y1, { z = 0.01, marcos = true, alto = 1.45 } = {}) {
    const h = min(y1 - y0, alto); X.quad('rojoLiso', [-w / 2, y0, z], [w / 2, y0, z], [w / 2, y0 + h, z], [-w / 2, y0 + h, z], 1.05, [0.65, 0.65, 1, 1]); (X === O ? k : X === R ? r : n).linea('marmol', w, y0 + h, z, [[0, 0, 0.7], [0.03, 0.01], [0.03, 0.06], [0, 0.07]]);
    if (marcos && y1 - y0 > h + 1) { const m = max(1, round(w / 2.6)), a = w / m; for (let i = 0; i < m; i++) { const c = -w / 2 + (i + 0.5) * a, u = a / 2 - 0.2, b = y0 + h + 0.24, t = y1 - 0.24; for (const s of [-1, 1]) X.quad('rojoLiso', [c + s * u - 0.03, b, z], [c + s * u + 0.03, b, z], [c + s * u + 0.03, t, z], [c + s * u - 0.03, t, z]); for (const v of [b, t]) X.quad('rojoLiso', [c - u, v - 0.03, z + 0.001], [c + u, v - 0.03, z + 0.001], [c + u, v + 0.03, z + 0.001], [c - u, v + 0.03, z + 0.001]); } }
  }
  const hoja = (x, z, yaw, w, h, y = 0, mat = 'madera') => O.at(x, y, z, yaw, () => { O.box(mat, w / 2, 0.02, 0, w, h, 0.06, { bevel: 0.015, color: 0.95 }); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) O.box(mat, w / 2, 0.12 + (j * h) / 3.1, s * 0.035, w * 0.7, h / 3.8, 0.03, { bevel: 0.015, skip: 'b', color: 1.12 }); O.lathe('bronce', w * 0.85, h * 0.45, 0.06, [[0.05, 0], [0.065, 0.02], [0.05, 0.04], [0.035, 0.02], [0.05, 0]], 10); });
  const banco = (x, z, yaw, L, y = 0, mat = 'marmol') => O.at(x, y, z, yaw, () => { O.box(mat, 0, 0.36, 0, L, 0.09, 0.46, { bevel: 0.02, skip: '' }); const m = max(2, round(L / 1.3) + 1); for (let i = 0; i < m; i++) O.box(mat, -L / 2 + 0.16 + (i * (L - 0.32)) / (m - 1), 0, 0, 0.16, 0.36, 0.38, { bevel: 0.02, color: 0.92, foot: 0.7 }); });
  const cosa = (que, x, y, z, yaw = rnd(0, 6), s = 1) => poner('z_' + que, x, y, z, yaw, s);

  // ---------- muros del bloque termal ----------
  const xF = F.x1, xE = Pi.x0, zN = B.z0, est = { tope: 5.2 }; // xF–xE: muro entre la hilera oeste y la este
  muro('x', B.x0, B.x1, B.z0, F.z0, [], { tope: 5.2, X: R }); // norte: fuera del pórtico lo recoge el tejado de los baños
  muro('z', B.z0, B.sur + 0.7, B.x0, F.x0, [[...Q.oeste, 2.2]], { tope: F.arranque });
  muro('x', F.x0, xF, F.z1, T1.z0, [[...Q.ft, 2.2]], est); muro('x', F.x0, xF, T1.z1, Ca.z0, [[...Q.tc, 2.3]], est); muro('x', F.x0, xE, Ca.z1, Ho.z0, [], est);
  muro('z', F.z0, F.z1, xF, xE, [[...Q.entrada, 2.5], [Pi.vaso.z0 - 0.15, Pi.z1 - 0.15, 9], [...Q.f2, 2.15]], est); muro('z', T1.z0, Ca.z1, T1.x1, xE, [[...Q.t2, 2.15]], est);
  muro('x', xE, Pi.x1, M.pasillo.z1, Pi.vaso.z0 - 0.12, [], est); muro('z', M.pasillo.z1, T2.z0 - 0.6, Pi.vaso.x1 + 0.14, Pi.x1, [], est); muro('x', xE, P.x0, Pi.z1, T2.z0, [], est);
  muro('x', xE, P.x0, T2.z1, S.z0, [[...Q.ts, 2.15]], est); muro('x', xE, P.x0, S.z1, Ho.ze, [], est); muro('z', Pi.z1, 12.5, T2.x1, P.x0, [], { ...est, y0: -1.3 }); muro('z', 12.5, B.z1, T2.x1, P.x0, [], { tope: 3.2, y0: -1.3, C: 3.2 });

  // ---------- suelos ----------
  { const [a, b, c, d] = [F.x0, F.x1, F.z0, F.z1], g = 0.55; losas('blanco', a + g, b - g, c + g, d - g, 0.004, 1.15, 0.78, { a: 0.84, b: 1.12, junta: 0.012 }); losas('bardiglio', a, b, c, c + g, 0.004, 1.1, g); losas('bardiglio', a, b, d - g, d, 0.004, 1.1, g); losas('bardiglio', a, a + g, c + g, d - g, 0.004, g, 1.1); losas('bardiglio', b - g, b, c + g, d - g, 0.004, g, 1.1); }
  losas('losa', xF, P.x0, P.z0, M.pasillo.z1, 0.004, 1.1, 0.7); losas('losa', Pi.x1, P.x0, M.pasillo.z1, Pi.z1, 0.004, 1.1, 0.7);
  for (const [x0, x1, z0, z1] of [[...Q.ft, F.z1, T1.z0], [...Q.tc, T1.z1, Ca.z0], [xF, xE, ...Q.f2], [T1.x1, xE, ...Q.t2], [...Q.ts, T2.z1, S.z0], [B.x0, F.x0, ...Q.oeste]]) { plano(O, 'gris', x0, x1, z0, z1, 0.006, 1.25); }
  plano(O, 'signino', T2.x0, T2.x1, T2.z0, T2.z1, 0.004); plano(O, 'signino', S.x0, S.x1, S.z0, S.z1, 0.004, col(1.02, 0.95, 0.9)); losas('blanco', M.alveus.x1, Ca.x1, Ca.z0, Ca.z1, 0.004, 0.9, 0.9, { a: 0.82, b: 1.05 });
  for (const [s, m] of [[T2, 'negro'], [S, 'negro']]) for (const q of [0.35, 0.47]) for (const e of [-1, 1]) { const xc = (s.x0 + s.x1) / 2, zc = (s.z0 + s.z1) / 2, w = s.x1 - s.x0 - 2 * q, l = s.z1 - s.z0 - 2 * q; plano(O, m, xc - w / 2, xc + w / 2, zc + (e * l) / 2 - 0.02, zc + (e * l) / 2 + 0.02, 0.006); plano(O, m, xc + (e * w) / 2 - 0.02, xc + (e * w) / 2 + 0.02, zc - l / 2, zc + l / 2, 0.006); }

  // ---------- hipocausto: rincón sin suelo de la sala templada ----------
  { const h = M.hipocausto, a = T1.x0, b = h.x1, c = h.z0, d = T1.z1, gr = 0.3, dientes = (i) => 0.16 * sin(i * 2.7) + 0.1 * sin(i * 5.1), m = 14; plano(O, 'signino', b + 0.3, T1.x1, T1.z0, d, 0.004); plano(O, 'signino', a, b + 0.3, T1.z0, c - 0.3, 0.004);
    plano(O, 'hollin', a, b + 1.6, c - 1.6, d, h.y, 1.1);
    // Borde roto del suelo: se ven el mortero rosado, los ladrillos grandes y lo hueco debajo
    const dd = (i) => 0.5 * dientes(i); const borde = (p, q, fila) => { for (let i = 0; i < m; i++) { const t0 = i / m, t1 = (i + 1) / m, A = p(t0, i), Bb = p(t1, i + 1), A2 = q(t0), B2 = q(t1); O.quad('signino', [A[0], 0.004, A[1]], [A2[0], 0.004, A2[1]], [B2[0], 0.004, B2[1]], [Bb[0], 0.004, Bb[1]]); O.quad('signino', [Bb[0], -0.13, Bb[1]], [A[0], -0.13, A[1]], [A[0], 0.004, A[1]], [Bb[0], 0.004, Bb[1]], 0.9); O.quad('ladrillo', [Bb[0] + fila[0], -0.24, Bb[1] + fila[1]], [A[0] + fila[0], -0.24, A[1] + fila[1]], [A[0] + fila[0], -0.13, A[1] + fila[1]], [Bb[0] + fila[0], -0.13, Bb[1] + fila[1]], tono(0.9, 1.15)); O.quad('ladrillo', [A[0] + fila[0], -0.13, A[1] + fila[1]], [A[0], -0.13, A[1]], [Bb[0], -0.13, Bb[1]], [Bb[0] + fila[0], -0.13, Bb[1] + fila[1]], 1.05); } };
    borde((t, i) => [b + 0.1 + dd(i), d - (d - c + 0.14) * t], (t) => [b + 0.32, d - (d - c + 0.14) * t], [-0.1, 0]); borde((t, i) => [b + 0.32 - (b + 0.32 - a) * t, c - 0.1 - dd(i + 3)], (t) => [b + 0.32 - (b + 0.32 - a) * t, c - 0.31], [0, 0.1]);
    for (let x = a + 0.35; x < b + 1.4; x += h.paso) for (let z = c - 1.3; z < d - 0.15; z += h.paso) { const pie = h.y, alto = -0.24 - pie, visto = x < b && z > c, H2 = visto && rnd() < 0.2 ? alto * rnd(0.45, 0.8) : alto, hs = 9, e = alto / hs; for (let i = 0; i < hs && i * e < H2; i++) { const o = i === 0 || (i === hs - 1 && H2 === alto) ? 0.3 : h.pila; O.box('ladrillo', x + rnd(-0.008, 0.008), pie + i * e, z + rnd(-0.008, 0.008), o, e - 0.012, o, { color: tono(0.85, 1.2), skip: det > 0.5 ? '' : 'b' }); } }
    // Algunos ladrillos grandes siguen puestos sobre sus pilares
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [6, 8]]) O.box('ladrillo', a + 0.35 + (i + 0.5) * h.paso, -0.24, c - 1.3 + (j + 2.5) * h.paso + 0.0, 0.57, 0.09, 0.57, { bevel: 0.01, color: tono(0.95, 1.15), skip: '' });
    // Muros bajo el suelo, con los dos pasos de calor abovedados hacia la sala caliente
    O.at((a + b + 1.6) / 2, h.y, d, PI, () => { const w = b + 1.6 - a, u = [-1.55, 1.25]; for (const [p, q] of [[-w / 2, u[0] - 0.42], [u[0] + 0.42, u[1] - 0.42], [u[1] + 0.42, w / 2]]) O.quad('ladrillo', [p, 0, 0], [q, 0, 0], [q, 1.05, 0], [p, 1.05, 0], 0.9, [0.6, 0.6, 1, 1], [[p, 0], [q, 0], [q, 1.05], [p, 1.05]]); for (const c0 of u) O.at(c0, 0, 0, 0, () => { O.arch('ladrillo', 0.84, 1.05, 0.62, 0.42, { depth: 0.9, voussoirs: 1.15, inner: 'hollin' }); O.quad('resplandor', [-0.32, 0, -0.85], [0.32, 0, -0.85], [0.32, 0.75, -0.85], [-0.32, 0.75, -0.85]); O.quad('resplandor', [-0.31, 0.01, -0.1], [0.31, 0.01, -0.1], [0.31, 0.01, -0.85], [-0.31, 0.01, -0.85], 0.35); }); });
    O.at(a, h.y, (c - 1.6 + d) / 2, H, () => { const w = d - c + 1.6; O.quad('ladrillo', [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, 1.05, 0], [-w / 2, 1.05, 0], 0.85, [0.6, 0.6, 1, 1]); });
    // Pared hueca: tubos de barro por los que sube el calor, a la vista junto al corte
    O.at(a, 0, (c + d) / 2 - 0.2, H, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { if (j > 5 - (i % 3 === 0) || (i === 8 && j > 3)) continue; const x = -0.95 + i * 0.235; O.box('barro', x, 0.02 + j * 0.31, 0.075, 0.215, 0.295, 0.14, { bevel: 0.015, color: tono(0.9, 1.25) }); if (j === 5 - (i % 3 === 0) || (i === 8 && j === 3)) O.quad('oscuro', [x - 0.075, 0.33 + j * 0.31 - 0.012, 0.12], [x + 0.075, 0.33 + j * 0.31 - 0.012, 0.12], [x + 0.075, 0.33 + j * 0.31 - 0.012, 0.03], [x - 0.075, 0.33 + j * 0.31 - 0.012, 0.03]); O.quad('oscuro', [x - 0.04, 0.1 + j * 0.31, 0.147], [x + 0.04, 0.1 + j * 0.31, 0.147], [x + 0.04, 0.2 + j * 0.31, 0.147], [x - 0.04, 0.2 + j * 0.31, 0.147]); } }); }

  // ---------- salas ----------
  const fr = ['bardiglio', 'pavo', 'blanco'], cal = ['africano', 'giallo', 'cipollino'], tem = ['portasanta', 'giallo', 'verde'];
  viste(F, { placas: fr, huecos: { o: [Q.oeste], s: [Q.ft], e: [[...Q.entrada, 2.5], [Pi.vaso.z0 - 0.15, Pi.z1 - 0.15, 3], Q.f2] } }); viste(T1, { alto: 'verdePanel', placas: tem, huecos: { n: [Q.ft], s: [[...Q.tc, 2.3]], e: [Q.t2] } }); viste(Ca, { placas: cal, huecos: { n: [[...Q.tc, 2.3]] } });
  viste(T2, { alto: 'azulMuro', placas: ['giallo', 'portasanta', 'blanco'], huecos: { o: [Q.f2, Q.t2], s: [Q.ts] }, zoc: 1.2 }); viste(S, { placas: ['cipollino', 'portasanta', 'africano'], huecos: { n: [Q.ts] }, zoc: 1.2 });
  // Bóvedas, hastiales y ventanas al oeste
  const ventana = { frigidarium: { x: 0, r: 1.25, y: 3.75, arranque: 4.55 }, tepidarium: { x: 0, r: 0.95, y: 3.5, arranque: 4.25 }, caldarium: { x: 0, r: 1.15, y: 3.6, arranque: 4.4 } };
  const alero = 5.2, cumbre = { frigidarium: 8.7, tepidarium: 7.6, caldarium: 8.1 };
  for (const [nom, mat, zz] of [['frigidarium', 'bovedaAzul', [B.z0, (F.z1 + T1.z0) / 2]], ['tepidarium', 'bovedaVerde', [(F.z1 + T1.z0) / 2, (T1.z1 + Ca.z0) / 2]], ['caldarium', 'bovedaRoja', [(T1.z1 + Ca.z0) / 2, Ho.z0]]]) {
    const s = M[nom], L = s.x1 - s.x0, W = s.z1 - s.z0, zc = (s.z0 + s.z1) / 2, v = ventana[nom], alza = s.clave - s.arranque, luneto = (x) => s.arranque + alza * sqrt(max(0, 1 - (2 * x / W) ** 2)); O.at((s.x0 + s.x1) / 2, 0, zc, 0, () => boveda(L, W, s.arranque, alza, mat));
    O.at(s.x0, 0, zc, H, () => { pano(R, 'ocre', W, s.arranque, luneto, v, { g: s.x0 - B.x0 - 0.06 }); orla(W, s.arranque, alza); }); O.at(s.x1, 0, zc, -H, () => { pano(R, 'ocre', W, s.arranque, luneto); orla(W, s.arranque, alza); arriba.banos.z_clipeo ||= []; r.poner('z_clipeo', 0, s.arranque + alza * 0.5, 0.03, 0, 3.6); });
    // Hastial: el muro sube hasta el tejado
    const [z0, z1] = zz, w = z1 - z0, zm = (z0 + z1) / 2, hC = cumbre[nom]; O.at(B.x0, 0, zm, -H, () => { const vv = { ...v, x: zc - zm }; pano(R, 'muroEst', w, s.arranque - 0.01, (x) => alero + (hC - alero) * (1 - abs(2 * x / w)), vv, { c: EST.color }); vidriera(R, vv, -0.2); r.fronton(w, alero, 0.03, hC - alero, { sale: 0.42, grueso: 0.26, fondo: 'muroEst' }); for (let i = 0; i <= 12; i++) { const a = (PI * i) / 12; R.box('ladrillo', vv.x + (v.r + 0.12) * cos(a), v.arranque + (v.r + 0.12) * sin(a) - 0.09, 0.02, 0.2, 0.2, 0.09, { color: tono(0.95, 1.2) }); } });
    O.at((B.x0 + xE) / 2, 0, zm, H, () => r.dosAguas(w, xE - B.x0 + 0.5, alero + 0.04, hC - alero, { vuelo: 0.0 }));
    O.at(xE + 0.02, 0, zm, H, () => { pano(R, 'muroEst', w, alero - 0.1, (x) => alero + (hC - alero) * (1 - abs(2 * x / w)), null, { c: EST.color }); });
    haces.push({ x: B.x0 + 0.1, z: zc, r: v.r, y0: v.y, y1: v.arranque + v.r * 0.75, largo: 7.2 });
  }
  // Tras los valles asoma el muro que sostiene el faldón del este
  O.at(xE - 0.14, 0, (B.z0 + Ho.z0) / 2, -H, () => { const w = Ho.z0 - B.z0; R.quad('muroEst', [-w / 2, 4.9, 0], [w / 2, 4.9, 0], [w / 2, 6.78, 0], [-w / 2, 6.78, 0], EST.color); R.box('teja', 0, 6.74, -0.12, w, 0.16, 0.42, { bevel: 0.06 }); });
  // Hilera este: bóvedas bajas y un solo faldón que baja hacia el peristilo
  for (const [s, mat] of [[T2, 'bovedaRoja'], [S, 'bovedaAzul']]) { const L = s.x1 - s.x0, W = s.z1 - s.z0, xc = (s.x0 + s.x1) / 2, zc = (s.z0 + s.z1) / 2, alza = s.clave - s.arranque, lu = (x) => s.arranque + alza * sqrt(max(0, 1 - (2 * x / W) ** 2)); O.at(xc, 0, zc, 0, () => boveda(L, W, s.arranque, alza, mat, 2)); for (const [x, a] of [[s.x0, H], [s.x1, -H]]) O.at(x, 0, zc, a, () => { pano(R, 'ocre', W, s.arranque, lu); orla(W, s.arranque, alza); r.poner('z_clipeo', 0, s.arranque + alza * 0.42, 0.03, 0, 2.4); });
    // Tragaluz redondo de yeso en la clave
    for (const dx of s === S ? [-1.7, 1.7] : [0]) { R.lathe('lapis', xc + dx, s.clave - 0.05, zc, [[0.0, 0], [0.46, 0.0]].reverse(), 20, {}); R.lathe('bronce', xc + dx, s.clave - 0.09, zc, [[0.44, 0], [0.52, 0], [0.55, 0.05], [0.52, 0.1]].reverse(), 20); haces.push({ x: xc + dx, z: zc, clave: s.clave - 0.06, r: 0.42 }); } }
  { const z0 = B.z0, z1 = Ho.ze - 0.3, L = z1 - z0; O.at(0, 0, (z0 + z1) / 2, H, () => r.unAgua(L + 0.5, P.x0 + 0.25, 5.2, xE - 0.1, 6.75)); O.at((xE + P.x0) / 2, 0, z1 + 0.3, 0, () => pano(R, 'muroEst', P.x0 - xE, 4.6, (x) => 5.95 - x * 0.165, null, { c: EST.color })); O.at((xE + P.x0) / 2, 0, B.z0, PI, () => pano(R, 'muroEst', P.x0 - xE, 5.15, (x) => 5.95 + x * 0.165, null, { c: EST.color }));
  }

  // ---------- sala fría: piscina, pila, cancel y vestuario ----------
  { const v = Pi.vaso, xc = (v.x0 + v.x1) / 2, zc = (v.z0 + v.z1) / 2, fondo = Pi.fondo;
    for (let i = 0; i < 3; i++) { const x = xF + 0.02 + i * 0.36, y = 0.3 - 0.0; O.box('blanco', x + 0.18, i === 0 ? 0 : -1, zc, 0.36, i === 0 ? 0.16 : 1 + 0.32 * (i === 1 ? 1 : 0.62), v.z1 - v.z0 + 0.28, { bevel: 0.015, color: tono(0.98, 1.1) }); }
    // Vaso
    O.quad('blanco', [v.x0, fondo, v.z1], [v.x1, fondo, v.z1], [v.x1, fondo, v.z0], [v.x0, fondo, v.z0], col(0.7, 0.95, 1)); const lado = (x, z, yaw, w) => O.at(x, 0, z, yaw, () => O.quad('blanco', [-w / 2, fondo, 0], [w / 2, fondo, 0], [w / 2, 0.45, 0], [-w / 2, 0.45, 0], col(0.85, 1, 1))); lado(xc, v.z0, 0, v.x1 - v.x0); lado(xc, v.z1, PI, v.x1 - v.x0); lado(v.x1, zc, -H, v.z1 - v.z0); lado(v.x0, zc, H, v.z1 - v.z0);
    for (const [a, b, c, d] of [[v.x0 - 0.1, v.x1 + 0.16, v.z0 - 0.14, v.z0], [v.x0 - 0.1, v.x1 + 0.16, v.z1, v.z1 + 0.14], [v.x1, v.x1 + 0.16, v.z0, v.z1]]) bloque(O, 'blanco', a, b, c, d, -0.2, 0.46, { bevel: 0.03, color: 1.08 });
    plano(O, 'fria', v.x0, v.x1, v.z0, v.z1, 0.3);
    // Paredes del nicho, pintadas de jardín, y bovedilla
    for (const [x, z, yaw, w] of [[xc + 0.2, v.z0 - 0.115, 0, v.x1 - v.x0 + 0.75], [xc + 0.2, Pi.z1 - 0.015, PI, v.x1 - v.x0 + 0.75], [v.x1 + 0.135, zc, -H, v.z1 - v.z0 + 0.25]]) O.at(x, 0, z, yaw, () => { O.quad('azul', [-w / 2, 0.4, 0], [w / 2, 0.4, 0], [w / 2, corte, 0], [-w / 2, corte, 0], col(1.1, 1.1, 1.05)); R.quad('azul', [-w / 2, corte, 0], [w / 2, corte, 0], [w / 2, 3.5, 0], [-w / 2, 3.5, 0], col(1.1, 1.1, 1.05)); O.box('rojoLiso', 0, 0.44, 0.01, w, 0.16, 0.02); r.linea('marmol', w, 3.3, 0, corniza(0.22, 0.18));
      const m = round(w * 5); for (let i = 0; i < m; i++) { const u = -w / 2 + ((i + 0.5) * w) / m, h = rnd(0.35, 1.15); for (let j = 0; j < 7; j++) { const e = u + rnd(-0.13, 0.13), y = 0.62 + (h * j) / 7, t = rnd(0.05, 0.1); O.quad('hoja', [e, y - t * 0.4, 0.012 + j * 0.0004], [e + t * 0.7, y + t * 0.5, 0.012 + j * 0.0004], [e, y + t * 1.5, 0.012 + j * 0.0004], [e - t * 0.7, y + t * 0.5, 0.012 + j * 0.0004], tono(0.8, 1.25)); } if (i % 5 === 2) O.lathe('oro', u, 0.62 + h, 0.012, [[0.045, 0], [0, 0.012]], 7, {}); } });
    plano(R, 'bovedaAzul', Pi.x0 - 0.2, Pi.x1, Pi.z0, Pi.z1, 3.52); { const a = Pi.x0 - 0.2, b = Pi.x1; R.quad('bovedaAzul', [a, 3.51, Pi.z0], [b, 3.51, Pi.z0], [b, 3.51, Pi.z1], [a, 3.51, Pi.z1], 1, 1, [[0, 0], [b - a, 0], [b - a, 4], [0, 4]]); }
    // Caño: máscara de bronce que vierte agua
    O.at(v.x1 + 0.12, 0, zc, -H, () => { poner('z_clipeo', 0, 1.32, 0.02, 0, 1.35); for (let i = 0; i < 9; i++) { const t0 = i / 9, t1 = (i + 1) / 9, y = (t) => 1.25 - 0.95 * t * t, z = (t) => 0.1 + 0.42 * t; inclina(0, (y(t0) + y(t1)) / 2, (z(t0) + z(t1)) / 2, Math.atan2(y(t1) - y(t0), -(z(t1) - z(t0))) + 0, () => O.lathe('chorro', 0, 0, 0, [[0.028, -0.01], [0.028, 0.01]], 8), 'X'); O.box('chorro', 0, y(t1) - 0.02, (z(t0) + z(t1)) / 2, 0.05, y(t0) - y(t1) + 0.05, 0.05, { skip: '' }); } });
    for (const z of [M.pasillo.z1 - 0.18, Pi.z1 + 0.16]) { columna(xF - 0.4, z, 0, 2.55, 0.3, { mat: 'giallo', capitel: 'jonico', giro: H }); O.box('marmol', xF - 0.3, 2.42, z, 0.56, 0.18, 0.5, { bevel: 0.03 }); }
    O.box('marmol', xF - 0.3, 2.44, zc, 0.36, 0.16, Pi.z1 - Pi.z0 + 0.3, { bevel: 0.02, skip: '' });
    // Cancel de mármol calado y columnas de la puerta de la sala templada
    const Cn = M.cancel, w = Cn.x1 - Cn.x0; O.at((Cn.x0 + Cn.x1) / 2, 0, Cn.z, 0, () => { const m = 5, a = w / m; for (let i = 0; i <= m; i++) { O.box('marmol', -w / 2 + i * a + (i === 0 ? 0.09 : i === m ? -0.09 : 0), 0, 0, 0.18, Cn.h, 0.18, { bevel: 0.02 }); O.lathe('marmol', -w / 2 + i * a + (i === 0 ? 0.09 : i === m ? -0.09 : 0), Cn.h, 0, [[0.05, 0], [0.09, 0.07], [0.05, 0.15], [0, 0.17]], 10); } for (let i = 0; i < m; i++) { const c = -w / 2 + (i + 0.5) * a, u = a / 2 - 0.09; O.box('marmol', c, 0, 0, 2 * u, 0.12, 0.09); O.box('marmol', c, Cn.h - 0.14, 0, 2 * u, 0.12, 0.09, { skip: '' }); for (const s of [-1, 1]) inclina(c, Cn.h / 2, 0, s * Math.atan2(Cn.h - 0.26, 2 * u), () => O.box('marmol', 0, -0.03, 0, hypot(Cn.h - 0.26, 2 * u), 0.06, 0.05, { skip: '' })); O.box('marmol', c, Cn.h / 2 - 0.09, 0, 0.18, 0.18, 0.07, { bevel: 0.03, skip: '' }); } });
    for (const x of [Q.ft[0] - 0.42, Q.ft[1] + 0.42]) columna(x, F.z1 - 0.42, 0, 2.55, 0.28, { mat: 'africano', capitel: 'jonico' }); O.box('marmol', (Q.ft[0] + Q.ft[1]) / 2, 2.44, F.z1 - 0.3, Q.ft[1] - Q.ft[0] + 1.3, 0.16, 0.6, { bevel: 0.02, skip: '' });
    // Pila del rincón
    const p = M.pila, px = (p.x0 + p.x1) / 2, pz = (p.z0 + p.z1) / 2; for (const [a, b, c, d] of [[p.x0, p.x1, p.z0, p.z0 + 0.3], [p.x1 - 0.32, p.x1, p.z0, p.z1], [p.x0, p.x1, p.z1 - 0.12, p.z1]]) { bloque(O, 'blanco', a, b, c, d, 0, p.h, { bevel: 0.03, foot: 0.8 }); } O.at(p.x1, 0, pz, H, () => { for (let i = 0; i < 2; i++) O.box('portasanta', -0.75 + i * 1.5, 0.14, 0.01, 1.2, 0.55, 0.03, { bevel: 0.01 }); }); O.at(px, 0, p.z0, PI, () => { for (let i = 0; i < 2; i++) O.box('portasanta', -0.75 + i * 1.5, 0.14, 0.01, 1.2, 0.55, 0.03, { bevel: 0.01 }); }); plano(O, 'blanco', p.x0, p.x1, p.z0, p.z1, 0.3, col(0.8, 1, 1)); plano(O, 'fria', p.x0, p.x1 - 0.3, p.z0 + 0.28, p.z1 - 0.1, p.h - 0.12);
    // Vestuario: estantes con la ropa de los que están dentro
    O.at((F.x0 + F.x1) / 2 - 1.1, 0, F.z0 + 0.02, 0, () => { const m = 9, a = 1.0; O.box('madera', 0, 1.32, 0.2, m * a + 0.1, 0.06, 0.4, { skip: '' }); O.box('madera', 0, 2.02, 0.2, m * a + 0.1, 0.07, 0.42, { skip: '', bevel: 0.015 }); for (let i = 0; i <= m; i++) O.box('madera', -m * a / 2 + i * a, 1.32, 0.2, 0.06, 0.72, 0.38); for (let i = 0; i < m; i++) { O.quad('oscuro', [-m * a / 2 + i * a + 0.03, 1.38, 0.085], [-m * a / 2 + (i + 1) * a - 0.03, 1.38, 0.085], [-m * a / 2 + (i + 1) * a - 0.03, 2.02, 0.085], [-m * a / 2 + i * a + 0.03, 2.02, 0.085], 2.2); if (i % 4 !== 3) cosa('ropa', -m * a / 2 + (i + 0.5) * a + rnd(-0.08, 0.08), 1.38, 0.2, rnd(-0.2, 0.2), rnd(0.85, 1.12)); if (i % 3 === 1) cosa('zuecos', -m * a / 2 + (i + 0.5) * a, 2.09, 0.2, rnd(-0.3, 0.3), 1); } });
    banco((F.x0 + F.x1) / 2 - 1.1, F.z0 + 0.5, 0, 8.4); for (let i = 0; i < 6; i++) cosa(i % 2 ? 'zuecos' : 'ropa', F.x0 + 1.6 + i * 1.55, i % 2 ? 0 : 0.45, F.z0 + (i % 2 ? 0.92 : 0.48), rnd(-0.4, 0.4)); banco(F.x0 + 0.42, -12.9, H, 2.3); cosa('ropa', F.x0 + 0.42, 0.45, -13.4, H + 0.2); cosa('jarra', F.x0 + 0.45, 0.45, -12.1);
    anfora(F.x0 + 0.5, 0, F.z0 + 1.35, 1.15, 0.1); }

  // ---------- sala templada, sala caliente, segunda templada y sauna ----------
  { const p = M.pileta, px = (p.x0 + p.x1) / 2, w = p.x1 - p.x0; bloque(O, 'blanco', p.x0, p.x1, T1.z0 - 0.4, p.z1, 0, p.h, { bevel: 0.04, foot: 0.8 }); O.at(px, 0, p.z1, 0, () => { O.box('africano', 0, 0.16, 0.0, w - 0.4, 0.56, 0.04, { bevel: 0.012 }); linea('marmol', w + 0.1, p.h - 0.08, 0, [[0, 0], [0.05, 0.03], [0.05, 0.1], [-0.1, 0.1]]); }); plano(O, 'caliente', p.x0 + 0.16, p.x1 - 0.16, T1.z0 - 0.3, p.z1 - 0.16, p.h + 0.012); O.at(px, 0, T1.z0 + 0.02, 0, () => poner('z_clipeo', 0, 1.75, 0.02, 0, 1.2));
    banco(T1.x1 - 0.5, 0.9, H, 2.7); banco((T1.x0 + T1.x1) / 2 + 2.9, T1.z1 - 0.5, 0, 2.6); brasero(T1.x1 - 0.8, 0, T1.z1 - 0.75, 0.95); cosa('jarra', T1.x1 - 0.55, 0.45, 1.9); cosa('zuecos', -19.2, 0, 1.75, 2.8); cosa('ropa', T1.x1 - 0.5, 0.45, -0.1, H); }
  { const a = M.alveus, zc = (a.z0 + a.z1) / 2, l = a.z1 - a.z0, h = a.h; // bañera caliente: dos escalones y bordillo de mármol
    bloque(O, 'blanco', a.x1 - 0.4, a.x1 - 0.02, a.z0, a.z1, 0, h, { bevel: 0.05, foot: 0.8 }); for (const [y, x] of [[0.2, 0.62], [0.41, 0.3]]) bloque(O, 'blanco', a.x1 - 0.05, a.x1 + x, a.z0, a.z1, 0, y, { bevel: 0.02, color: tono(0.98, 1.08), foot: 0.75 }); bloque(O, 'giallo', a.x1 - 0.44, a.x1 + 0.02, a.z0, a.z1, h - 0.02, h + 0.06, { bevel: 0.025 });
    for (const [z0, z1] of [[a.z0, a.z0 + 0.28], [a.z1 - 0.28, a.z1]]) bloque(O, 'blanco', a.x0, a.x1 - 0.4, z0, z1, 0, h + 0.04, { bevel: 0.03 }); bloque(O, 'blanco', a.x0, a.x0 + 0.5, a.z0, a.z1, 0, 0.25, { bevel: 0.03 }); plano(O, 'cipollino', a.x0, a.x1 - 0.4, a.z0, a.z1, 0.02, 0.9); plano(O, 'caliente', a.x0, a.x1 - 0.42, a.z0 + 0.27, a.z1 - 0.27, h - 0.07);
    // Tubo y grifo de bronce que traen el agua de la caldera
    O.at((a.x0 + a.x1) / 2, 0, a.z1 - 0.02, PI, () => { poner('z_clipeo', 0, 1.3, 0.02, 0, 1.2); O.box('chorro', 0, h - 0.1, 0.17, 0.05, 0.62, 0.05, { skip: '' }); });
    const x = -20.6, z = 8.3; O.lathe('blanco', x, 0, z, [[0.42, 0], [0.42, 0.08], [0.3, 0.14], [0.2, 0.22], [0.16, 0.5], [0.2, 0.68], [0.34, 0.76], [0.66, 0.84], [0.86, 0.96], [0.92, 1.0], [0.9, 1.04], [0.82, 1.02], [0.6, 0.93], [0, 0.9]], seg(36)); O.lathe('caliente', x, 0.985, z, [[0.79, 0], [0, 0.001]], seg(30)); O.lathe('bronce', x, 0.92, z, [[0.05, 0], [0.03, 0.12], [0.06, 0.2], [0, 0.24]], 10); O.lathe('chorro', x, 1.14, z, [[0.016, 0], [0.012, 0.06], [0.006, 0.13]], 7);
    banco(Ca.x1 - 0.45, 6.2, H, 2.4); banco(Ca.x1 - 0.45, 10.6, H, 2.4); cosa('jarra', Ca.x1 - 0.5, 0.45, 11.4); cosa('ropa', Ca.x1 - 0.46, 0.45, 5.3, H); cosa('zuecos', a.x1 + 0.95, 0, 6.1, -1.4); cosa('zuecos', a.x1 + 0.9, 0, 10.2, -1.8); }
  { // Segunda templada: mesa de masaje y aceites
    const x = -12.4, z = -5.35; O.box('marmol', x, 0.62, z, 2.05, 0.1, 0.78, { bevel: 0.03, skip: '' }); for (const s of [-1, 1]) { O.box('marmol', x + s * 0.75, 0, z, 0.2, 0.62, 0.6, { bevel: 0.03 }); } O.box('tela', x, 0.72, z, 1.95, 0.035, 0.7, { color: col(0.92, 0.86, 0.72), bevel: 0.01 });
    O.box('madera', T2.x1 - 0.35, 0.8, -5.2, 0.5, 0.06, 2.0, { skip: '', bevel: 0.01 }); for (const s of [-1, 1]) O.box('madera', T2.x1 - 0.35, 0, -5.2 + s * 0.85, 0.42, 0.8, 0.07); for (let i = 0; i < 6; i++) O.lathe(i % 2 ? 'cobre' : 'verde', T2.x1 - 0.35 + rnd(-0.1, 0.1), 0.86, -6.0 + i * 0.32, [[0.035, 0], [0.06, 0.05], [0.05, 0.12], [0.018, 0.16], [0.02, 0.22], [0.035, 0.24], [0, 0.24]], 10, { color: tono(0.9, 1.3) }); cosa('jarra', T2.x1 - 0.35, 0.86, -4.1); cosa('ropa', T2.x1 - 0.38, 0.86, -4.5, H); brasero(T2.x1 - 0.7, 0, T2.z0 + 0.65, 0.9); banco(-11.0, T2.z0 + 0.42, 0, 2.6); cosa('ropa', -11.8, 0.45, T2.z0 + 0.4, 0); cosa('zuecos', -13.6, 0, -4.7, 0.6); }
  { // Sauna: gradas de mármol corridas en tres lados
    for (const [p, y] of [[1.15, 0.42], [0.6, 0.84]]) { bloque(O, 'portasanta', S.x0, S.x1, S.z1 - p, S.z1, 0, y, { bevel: 0.03, foot: 0.75, color: 1.08 }); bloque(O, 'portasanta', S.x1 - p, S.x1, S.z0 + 0.9, S.z1 - p, 0, y, { bevel: 0.03, foot: 0.75, color: 1.08 }); bloque(O, 'portasanta', S.x0, S.x0 + p, S.z0 + 2.4, S.z1 - p, 0, y, { bevel: 0.03, foot: 0.75, color: 1.08 }); }
    const x = (S.x0 + S.x1) / 2, z = 1.6; O.lathe('ladrillo', x, 0, z, [[0.62, 0], [0.62, 0.5], [0.55, 0.52]], 16, { color: 1.05 }); O.lathe('bronce', x, 0.5, z, [[0.55, 0], [0.66, 0.05], [0.68, 0.1], [0.6, 0.08], [0, 0.04]], 20); for (let i = 0; i < 22; i++) { const a = i * 2.4, q = 0.11 * sqrt(i); O.lathe('gris', x + q * cos(a), 0.58 + 0.1 * (1 - q), z + q * sin(a), [[0, -0.08], [0.09, -0.04], [0.1, 0.02], [0.05, 0.08], [0, 0.09]], 7, { color: tono(0.7, 1.15) }); }
    cosa('jarra', x - 0.95, 0, z + 0.3); cosa('zuecos', S.x1 - 1.45, 0, 1.3, -1.5); cosa('zuecos', -12.9, 0, S.z1 - 1.45, 3.0); }

  // ---------- hornos ----------
  { const y = Ho.y, a = Ho.x0, b = Ho.x1, z0 = Ho.z0, z1 = Ho.z1, zf = B.z1, mure = { y0: y - 0.1, mat: 'muroEst', C: 0.9 };
    plano(O, 'hollin', B.x0 + 0.55, Ho.xe, z0, z1, y, 1.05); plano(O, 'hollin', Ho.xe, b, Ho.ze, z1, y, 1.05);
    muro('x', B.x0 - 0.0, P.x0, z1, zf, [[...Q.calle, 1.95]], { ...mure, tope: 3.35 }); O.quad('muroEst', [B.x0, -0.8, zf + 0.002], [B.x0, -0.8, zf + 0.002], [B.x0, 0, zf + 0.002], [B.x0, 0, zf + 0.002]);
    muro('z', z0 - 0.02, z1, B.x0, a, [[14.35, 15.35, 1.6]], { ...mure, tope: 4.4 }); // paso de servicio al oeste
    for (const [x0, x1, z, yaw] of [[B.x0 + 0.55, xE, z0 + 0.005, 0], [xE, b, Ho.ze + 0.005, 0]]) O.at((x0 + x1) / 2, 0, z, yaw, () => { const w = x1 - x0; O.quad('ladrillo', [-w / 2, y, 0], [w / 2, y, 0], [w / 2, 0.6, 0], [-w / 2, 0.6, 0], 0.95, [0.6, 0.6, 1, 1], [[0, 0], [w, 0], [w, 1.75], [0, 1.75]]); O.quad('hollin', [-w / 2, 0.6, 0], [w / 2, 0.6, 0], [w / 2, corte, 0], [-w / 2, corte, 0], 1.25); }); O.at(xE + 0.005, 0, (z0 + Ho.ze) / 2, H, () => { const w = z0 - Ho.ze; O.quad('ladrillo', [-w / 2, y, 0], [w / 2, y, 0], [w / 2, corte, 0], [-w / 2, corte, 0], 0.95, [0.6, 0.6, 1, 1], [[0, 0], [w, 0], [w, 3.7], [0, 3.7]]); }); O.at(b - 0.005, 0, (z1 + Ho.ze) / 2, -H, () => { const w = z1 - Ho.ze; O.quad('ladrillo', [-w / 2, y, 0], [w / 2, y, 0], [w / 2, 0.8, 0], [-w / 2, 0.8, 0], 0.95, [0.6, 0.6, 1, 1], [[0, 0], [w, 0], [w, 2], [0, 2]]); });
    // Boca del horno, con su arco de ladrillo, y la caldera encima
    const xb = Ho.boca; O.at(xb, y, z0 + 1.0, 0, () => { O.arch('ladrillo', 2.7, 1.55, 0.95, 0.72, { depth: 1.0, voussoirs: 1.2, inner: 'hollin' }); O.quad('resplandor', [-0.48, 0, -0.92], [0.48, 0, -0.92], [0.48, 1.2, -0.92], [-0.48, 1.2, -0.92]); O.lathe('resplandor', 0, 0, -0.42, [[0.44, 0], [0.3, 0.12], [0.12, 0.2], [0, 0.22]], 14); for (let i = 0; i < 7; i++) O.box('lena', 0.24 * sin(i * 2.2), 0.05 + 0.045 * i, -0.4 + 0.1 * cos(i * 3), 0.6, 0.09, 0.09, { yaw: i * 1.3, color: 0.5, skip: '' }); for (const s of [-1, 1]) O.quad('ladrillo', [s * 1.35, 0, s > 0 ? 0 : -1], [s * 1.35, 0, s > 0 ? -1 : 0], [s * 1.35, 1.55, s > 0 ? -1 : 0], [s * 1.35, 1.55, s > 0 ? 0 : -1], 0.95, 1, [[0, 0], [1, 0], [1, 1.55], [0, 1.55]]); O.quad('losa', [-1.35, 1.55, 0], [1.35, 1.55, 0], [1.35, 1.55, -1], [-1.35, 1.55, -1]); O.lathe('negroP', 0.1, 0, 0.12, [[0.55, 0], [0.4, 0.05], [0.18, 0.085], [0, 0.1]], 11, { color: 1.5 }); for (let i = 0; i < 9; i++) O.lathe(i % 4 ? 'negroP' : 'resplandor', 0.1 + 0.5 * sin(i * 2.4), 0.02, 0.2 + 0.24 * cos(i * 2.4), [[0.05, 0], [0.06, 0.03], [0.03, 0.07], [0, 0.075]], 6);
      O.lathe('cobre', 0, 1.55, -0.5, [[0.46, 0], [0.47, 0.1], [0.45, 0.2], [0.45, 0.72], [0.47, 0.75], [0.45, 0.78], [0.45, 1.3], [0.47, 1.33], [0.45, 1.36], [0.4, 1.5], [0.2, 1.62], [0.09, 1.66], [0.09, 1.78], [0.12, 1.8], [0, 1.82]], seg(28)); for (let i = 0; i < 24; i++) for (const h of [0.15, 0.755, 1.345]) { const q = (i * PI) / 12; O.lathe('bronce', 0.465 * sin(q), 1.55 + h - 0.015, -0.5 + 0.465 * cos(q), [[0.018, 0], [0.012, 0.02], [0, 0.025]], 5); } });
    const yt = y + 2.7, tubo = (p, q, rr = 0.045, m = 'plomo') => { const L = hypot(q[0] - p[0], q[2] - p[2]); O.box(m, (p[0] + q[0]) / 2, p[1] - rr, (p[2] + q[2]) / 2, L, 2 * rr, 2 * rr, { yaw: -Math.atan2(q[2] - p[2], q[0] - p[0]), bevel: 0.02, skip: '' }); }; tubo([xb + 0.4, yt, z0 + 0.5], [xE + 1.2, yt, z0 + 0.5]); tubo([xb - 0.4, yt - 0.35, z0 + 0.5], [-25.9, yt - 0.35, z0 + 0.35]); O.box('bronce', xb + 0.75, yt - 0.1, z0 + 0.5, 0.12, 0.2, 0.12, { bevel: 0.03, skip: '' });
    // Pilar del plano y depósito de agua, con su escalerilla
    bloque(O, 'ladrillo', -26.15, -24.37, z0, 15.04, y, 0.9, { bevel: 0.02 }); plano(O, 'corte', -26.15, -24.37, z0, 15.04, 0.905); for (let i = 0; i < 3; i++) anfora(-25.95 + i * 0.42, 0.92, 14.6, 0.75);
    const dx = xE + 0.25, dz = Ho.ze + 0.25; for (const [p, q, u, v] of [[dx, dx + 3.4, dz, dz + 0.3], [dx, dx + 3.4, dz + 2.1, dz + 2.4], [dx, dx + 0.3, dz, dz + 2.4], [dx + 3.1, dx + 3.4, dz, dz + 2.4]]) bloque(O, 'losa', p, q, u, v, y, 0.75, { bevel: 0.03, color: tono(0.95, 1.1), foot: 0.7 }); plano(O, 'fria', dx + 0.3, dx + 3.1, dz + 0.3, dz + 2.1, 0.6); plano(O, 'losa', dx + 0.3, dx + 3.1, dz + 0.3, dz + 2.1, 0.1, 0.7); O.at(dx + 3.4, y, dz + 1.2, H, () => inclina(0, 0, 0.62, -0.32, () => { for (const s of [-1, 1]) O.box('madera', s * 0.22, 0, 0, 0.06, 2.1, 0.06); for (let i = 0; i < 6; i++) O.box('madera', 0, 0.25 + i * 0.32, 0, 0.44, 0.05, 0.05, { skip: '' }); }, 'X'));
    // Leña apilada y carbón
    for (let j = 0; j < 7; j++) for (let i = 0; i < 9 - (j % 2); i++) { const zz = Ho.ze + 3.6 + i * 0.27 + (j % 2) * 0.135, yy = y + 0.13 + j * 0.225; O.at(b - 0.75, yy, zz, H, () => inclina(0, 0, 0, H, () => O.lathe('lena', 0, -0.62 + rnd(-0.05, 0.05), 0, [[0, 0], [0.105, 0], [0.12, 0.05], [0.115, 1.2], [0.1, 1.24], [0, 1.24]], 8, { color: tono(0.75, 1.25) }), 'X')); }
    piezas.z_carbon ||= []; poner('z_carbon', -13.6, y, 13.4, 0.4, 1.35, 1.6, 1.35); poner('z_carbon', -11.2, y, 14.4, 2.1, 0.85, 1.0, 0.85); cesta(-12.0, y, 12.1, 0.34, 0.42, [col(0.16, 0.14, 0.13), 0.07], 16); cesta(-23.0, y, 14.0, 0.3, 0.36, [col(0.16, 0.14, 0.13), 0.06], 14); for (const [x, z, an] of [[-19.4, 14.9, 0.2], [-19.1, 14.95, -0.1]]) O.at(x, y, z, an, () => inclina(0, 0, 0.55, 0.38, () => O.lathe('madera', 0, 0, 0, [[0.018, 0], [0.018, 1.8], [0, 1.82]], 6), 'X'));
    // Escalones desde la calle
    const xc = (Q.calle[0] + Q.calle[1]) / 2; for (let i = 0; i < 2; i++) O.box('grada', xc, y, z1 - 0.16 - i * 0.3, Q.calle[1] - Q.calle[0], 0.3 - i * 0.15, 0.32, { bevel: 0.02 }); plano(O, 'grada', Q.calle[0], Q.calle[1], z1, zf, -0.7 + 0.004); O.quad('grada', [Q.calle[0], y, z1], [Q.calle[1], y, z1], [Q.calle[1], -0.7, z1], [Q.calle[0], -0.7, z1]);
    // Tejado bajo con lucernario para el humo
    const y0 = 3.4, cae = 1.35 / (zf + 0.35 - z0); O.at((B.x0 + xE) / 2 - 0.1, 0, 0, 0, () => r.unAgua(xE - B.x0 + 0.3, zf + 0.35, y0, z0, y0 + 1.35)); O.at((xE + P.x0) / 2, 0, 0, 0, () => r.unAgua(P.x0 - xE + 0.02, zf + 0.35, y0, Ho.ze, y0 + cae * (zf + 0.35 - Ho.ze)));
    O.at(xE + 0.02, 0, (z0 + Ho.ze) / 2, H, () => R.quad('muroEst', [-(z0 - Ho.ze) / 2, 2.6, 0], [(z0 - Ho.ze) / 2, 2.6, 0], [(z0 - Ho.ze) / 2, 5.2, 0], [-(z0 - Ho.ze) / 2, 5.2, 0], EST.color));
    O.at(B.x0 - 0.002, 0, (z0 + zf) / 2, -H, () => pano(R, 'muroEst', zf - z0, 3.2, (x) => y0 + 0.02 + cae * (0.35 + (zf - z0) / 2 + (-x)), null, { c: EST.color })); }

  return { O, R, N, k, r, n, piezas, arriba, fuera, haces, rotulo, rnd, det, bloque, plano, muro, pano, vidriera, almagra, hoja, banco, cosa, EST, group, mats };
}
