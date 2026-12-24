// Graderío, podio, pasillo, cárceles, salas, cloacas, foso, fachada y cimientos del anfiteatro. Lo medido y lo supuesto, en anfiteatro-datos.js.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { peana } from './orden.js';
import { tubo } from './puerto-barcos.js';
import { lin, piel } from './batel-barcos.js';
import { cuadro, afueras } from './foto-maqueta.js';
import { marDe } from './olite-obra.js';
import * as D from './anfiteatro-datos.js';
const { X0, X1, Z0, Z1, BASE, contorno, ARENA, GRUESO, PODIO, SILLAS, MEDIA, Y1, Y2, ALTO, CIMA, MURO, HUELLA, TABICA, EJE, CARCEL, SALA, CLOACA, FOSA, TRINCHERA: TR, VOMITA, VFILAS, ACTO, FUERA, curva, largo, angulo, escalones, escaleras, vomitorios, suelo, suave, casas } = D;
const { sin, cos, abs, PI, max, min, round, floor, hypot, atan2 } = Math, H = PI / 2, TAU = 2 * PI, K = 1.634;
const AZAR = 'float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }';
export const pino = lin(0xb08a5a), viejo = lin(0x7a5c3e), roble = lin(0x8a6440), hierro = lin(0x3a3a3c), bronce = lin(0xa87b3c), soga = lin(0x9b8258), arenisca = lin(0xd8b888), clara = lin(0xe8dcc2), oscuro = lin(0x1c1612), rojo = lin(0x8a2f22), andesita = lin(0x958470), barro = lin(0xb08a60), adobe = lin(0xb98d62), tejaC = lin(0xb0694a);

export function materiales(uT, U) {
  const c = (x) => new T.Color(x).multiplyScalar(K), M = (hex, op) => painted({ color: c(hex), strokes: 0.7, tone: 0.35, bump: 0.6, sombra2: true, ...op }), uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl;' + AZAR };
  // Hiladas trabadas dibujadas sobre la cara: w largo, h alto, j junta
  const hiladas = (w, h, j, osc, varia) => `{ float n=floor(vPl.y/${h}+.001), cx=vPl.x/${w}+mod(n,2.)*.5; float g=max(fwidth(vPl.x)+fwidth(vPl.y),.003), e=min(min(fract(cx),1.-fract(cx))*${w},min(fract(vPl.y/${h}+.001),1.-fract(vPl.y/${h}+.001))*${h}), k=clamp(${j}*5./g,0.,1.); float q=azar(vec2(floor(cx),n)); base*=mix(1.,1.+${varia}*(q-.5),k); base*=1.-${osc}*(1.-smoothstep(${j}*.4,${j}+g*.6,e))*k; gAlt-=.02*(1.-smoothstep(${j}*.4,${j}+g*.6,e))*k; }`;
  const cal = (corte, fuerza) => `{ float m=trama(.05).r*.5+trama(.17).r*.32+trama(.6).g*.18, f=fwidth(m)+.012, e=smoothstep(${corte}-f,${corte}+f,m); vec3 L=vec3(1.16,1.05,.90)*(.9+.18*trama(.4).r); base=mix(base*(1.-.15*(1.-e)),L,e*${fuerza}); }`;
  const mar = marDe(uT, U); mar.key = 'marA';
  return {
    piedra: M(0xffffff, { tone: 0.5, bump: 1.1, grime: 0.45, rough: 0.94, ...uvs, key: 'pieA', side: T.DoubleSide, fragmentColor: hiladas('1.05', '.46', '.012', '.45', '.26') + cal('.60', '.6') }),
    tallaOlivo: M(0x7d8a4d, { strokes: 0.8, tone: 0.95, bump: 1.4 }), tallaCipres: M(0x3f5a2b, { strokes: 0.8, tone: 0.95, bump: 1.4 }),
    piedraS: M(0xffffff, { tone: 0.5, bump: 1, grime: 0.4, rough: 0.94 }), vittS: M(0xffffff, { tone: 0.6, bump: 1.6, grime: 0.5, rough: 0.95 }),
    grada: M(0xffffff, { tone: 0.42, bump: 0.8, grime: 0.35, rough: 0.92, ...uvs, key: 'graA', side: T.DoubleSide, fragmentColor: `{ float cx=vPl.x/1.18+azar(vec2(floor(vPl.y*1.7),2.))*.0, g=max(fwidth(vPl.x),.003), e=min(fract(cx),1.-fract(cx))*1.18, k=clamp(.05/g,0.,1.); base*=mix(1.,.90+.2*azar(vec2(floor(cx),floor(vPl.y*1.31))),k); base*=1.-.4*(1.-smoothstep(.006,.016+g*.6,e))*k; }` }),
    vitt: M(0xffffff, { tone: 0.5, bump: 1.3, grime: 0.5, rough: 0.95, ...uvs, key: 'vitA', side: T.DoubleSide, fragmentColor: hiladas('.24', '.13', '.012', '.4', '.6') + cal('.50', '.94') }),
    // Podio enlucido: faja roja documentada; encima, mármol fingido por paños [H]
    podio: M(0xffffff, { tone: 0.25, bump: 0.35, grime: 0.4, rough: 0.6, ...uvs, key: 'podA', side: T.DoubleSide, fragmentColor: `{ float w=2.4, u=mod(vPl.x,w), n=floor(vPl.x/w), y=vPl.y; float g=fwidth(vPl.x)+fwidth(y);
      vec2 p=vec2(vPl.x,y)*1.6+3.*azar(vec2(n,4.)); float ve=abs(fract(p.x*.55+p.y*.8+1.4*trama(.35).r+.5*trama(1.1).g)-.5)*2.; float t=mod(n,3.);
      vec3 A=t<.5?vec3(.86,.72,.42):t<1.5?vec3(.80,.78,.72):vec3(.52,.60,.50), B=t<.5?vec3(.62,.28,.22):t<1.5?vec3(.45,.42,.46):vec3(.24,.34,.28);
      vec3 pa=mix(B,A,smoothstep(.04,.34,ve)); float m=min(min(u,w-u),min(y-.72,2.28-y)); vec3 col=mix(vec3(.93,.86,.72),vec3(.40,.10,.07),smoothstep(.06-g,.06+g,m)*(1.-smoothstep(.115-g,.115+g,m))); col=mix(col,pa,smoothstep(.115-g,.115+g,m));
      col=mix(vec3(.50,.085,.055)*(.86+.3*trama(.5).r),col,smoothstep(.62-g,.62+g,y)); col=mix(col,vec3(.93,.86,.72),smoothstep(.60-g,.60+g,y)*(1.-smoothstep(.66-g,.66+g,y)));
      col*=.92+.16*trama(.7).g; float roto=smoothstep(.70,.75,trama(.21).r*.6+trama(.9).g*.4+.16*smoothstep(.5,.0,y)); base=mix(col,base*.9,roto); }` }),
    arena: M(0xffffff, { strokes: 0.3, tone: 0.45, bump: 1.4, rough: 0.98, key: 'areA', fragmentColor: '{ vec3 a=trama(.05), b=trama(.23), d=trama(1.1); base*=mix(.88,1.1,a.g*.6+b.r*.4); base=mix(base,base*vec3(.86,.80,.72),smoothstep(.5,.72,b.g*.6+a.r*.4)*.6); base*=1.-.16*(1.-smoothstep(.26,.42,d.r)); }' }),
    tierra: M(0xffffff, { strokes: 0.35, tone: 0.65, bump: 1.7, grime: 0.3, rough: 0.96, key: 'tieA', fragmentHead: AZAR, fragmentColor: '{ vec2 p=vObj.xz; vec3 a=trama(.045), b=trama(.21), d=trama(.8); float monte=smoothstep(-14.,-34.,p.y); float hoya=smoothstep(.47,.6,a.g*.5+b.g*.5); vec3 hierba=mix(vec3(.17,.18,.08),vec3(.32,.30,.14),b.b); base=mix(base,hierba*(.7+.6*d.r),hoya*(.35+.5*monte)); base*=mix(.86,1.12,a.b); base*=1.-.25*(1.-smoothstep(.24,.36,d.r)); }' }),
    roca: M(0xffffff, { strokes: 0.5, tone: 0.7, bump: 2.4, grime: 0.5, rough: 0.95, side: T.DoubleSide }),
    relleno: M(0xffffff, { strokes: 0.4, tone: 0.6, bump: 1.8, grime: 0.2, rough: 0.97, ...uvs, key: 'relA', side: T.DoubleSide, fragmentColor: '{ vec2 p=vPl/.19, i=floor(p), f=fract(p); float d=9.; float s=0.; for(int x=-1;x<2;x++) for(int y=-1;y<2;y++){ vec2 o=vec2(float(x),float(y)); float a=azar(i+o), b=azar(i+o+7.3); float r=.16+.26*azar(i+o+3.1); float q=length((o+vec2(a,b)-f)*vec2(1.,1.35))-r; if(q<d){ d=q; s=azar(i+o+5.7); } } float g=fwidth(p.x)+fwidth(p.y), k=clamp(1.4-g*1.4,0.,1.); float pi=(1.-smoothstep(-.05-g*.4,.03+g*.4,d))*step(.55,s)*k; base*=.86+.24*trama(.3).r; base=mix(base,base*mix(vec3(.74,.72,.72),vec3(1.22,1.2,1.16),s)*(.85+.3*trama(1.).g),pi*.75); }' }),
    adobe: M(0xffffff, { tone: 0.5, bump: 1.1, grime: 0.4, rough: 0.96, ...uvs, key: 'adoA', side: T.DoubleSide, fragmentColor: hiladas('.42', '.12', '.012', '.5', '.36') }),
    cal: M(0xffffff, { strokes: 0.45, tone: 0.4, bump: 0.9, grime: 0.55, rough: 0.94, side: T.DoubleSide }),
    muroC: M(0xffffff, { strokes: 0.45, tone: 0.4, bump: 0.8, grime: 0.5, rough: 0.94, side: T.DoubleSide }),
    liso: M(0xffffff, { strokes: 0.6, tone: 0.3, bump: 0.5, rough: 0.85, side: T.DoubleSide }), libre: M(0xffffff, { strokes: 1.2, tone: 0.4, bump: 0.8, rough: 0.78 }),
    madera: M(0xffffff, { strokes: 1.2, tone: 0.5, bump: 1, grime: 0.35, rough: 0.82, side: T.DoubleSide }), marmol: M(0xffffff, { strokes: 0.4, tone: 0.25, bump: 0.35, grime: 0.25, rough: 0.5, side: T.DoubleSide }),
    hierro: M(0xffffff, { rough: 0.5, tone: 0.35, bump: 0.6, env: 1.1 }), bronceE: M(0xffffff, { rough: 0.35, metal: 0.6, tone: 0.4, env: 1.6 }), cuerda: M(0xb49a70, { rough: 0.95, tone: 0.4 }), trapo: M(0xffffff, { strokes: 1.6, tone: 0.3, bump: 0.8, rough: 0.85, side: T.DoubleSide }),
    teja: M(0xb0694a, { strokes: 0.8, tone: 0.5, bump: 0.9, grime: 0.35, rough: 0.9, side: T.DoubleSide }), hoja: M(0xffffff, { strokes: 1.4, tone: 0.5, rough: 0.85, side: T.DoubleSide }), peana: M(0x4a3022, { strokes: 0.6, tone: 0.4, rough: 0.45, env: 1.2 }), humedo: M(0x2c2620, { rough: 0.16, tone: 0.3, bump: 0.4, env: 1.1 }),
  };
}

// ---------- anillos ----------
const NV = 180; // pasos de una vuelta entera en alta
// Trozos de vuelta entre a0 y a1 quitando los huecos [centro, medio ancho en metros]
function tramos(a0, a1, off, huecos, n) {
  const p = TAU / n, out = [], T0 = largo(PI, off); let l = [[a0, a1]];
  for (const [c, w] of huecos) { const s = largo(min(PI, max(-PI, c)), off), A = s - w <= 1e-6 ? -PI : angulo(s - w, off), B = s + w >= T0 - 1e-6 ? PI : angulo(s + w, off); l = l.flatMap(([q, r]) => (B <= q || A >= r ? [[q, r]] : [[q, A], [B, r]].filter(([u, v]) => v - u > 1e-4))); }
  for (const [q, r] of l) { const m = max(1, Math.ceil((r - q) / p - 1e-6)); for (let i = 0; i < m; i++) out.push([q + ((r - q) * i) / m, q + ((r - q) * (i + 1)) / m]); } return out;
}
const pt = (a, off, y) => { const c = curva(a, off); return [c.x, y, c.z]; };
// Superficie de (o0,y0) a (o1,y1); con fuera = true mira hacia fuera o hacia abajo
function anillo(O, mat, a0, a1, [o0, y0], [o1, y1], color, { huecos = [], n = NV, fuera = false, varia = 0.05, ao = 1, v0 } = {}) {
  const om = (o0 + o1) / 2, k = new T.Color(); for (const [a, b] of tramos(a0, a1, om, huecos, n)) { const q = 1 + varia * sin(a * 137.3 + om * 9.1) + varia * sin(a * 61 + y1 * 23); k.copy(color).multiplyScalar(q); const s0 = largo(a, om), s1 = largo(b, om), v = v0 ?? (abs(y1 - y0) > abs(o1 - o0) ? y0 : o0), w = v + hypot(y1 - y0, o1 - o0), P = [pt(a, o0, y0), pt(b, o0, y0), pt(b, o1, y1), pt(a, o1, y1)], uv = [[s0, v], [s1, v], [s1, w], [s0, w]], A = Array.isArray(ao) ? [ao[0], ao[0], ao[1], ao[1]] : ao; fuera ? O.quad(mat, P[1], P[0], P[3], P[2], k, A, [uv[1], uv[0], uv[3], uv[2]]) : O.quad(mat, ...P, k, A, uv); }
}
const sector = (A) => [[A.O, ACTO.a0, ACTO.a1], [A.capa.R, FUERA.a0, FUERA.a1]];
const ejes = [[0, EJE.w / 2], [-PI, EJE.w / 2], [PI, EJE.w / 2]], salaH = [[H, SALA.puerta / 2]];

// ---------- piezas repetidas ----------
export function moldes(A) {
  const { fino } = A;
  A.molde('x_silla', (O) => { for (const s of [-1, 1]) { tubo(O, 'x', [[-0.24, 0, s * 0.17], [0.24, 0.42, s * 0.17]], 0.018, 5, bronce); tubo(O, 'x', [[0.24, 0, s * 0.17], [-0.24, 0.42, s * 0.17]], 0.018, 5, bronce); } O.box('x', 0, 0.42, 0, 0.56, 0.045, 0.42, { color: rojo, bevel: 0.015, skip: '' }); });
  A.molde('x_cojin', (O) => O.box('x', 0, 0, 0, 0.42, 0.07, 0.36, { bevel: 0.03, skip: '' }));
  A.molde('x_anfora', (O) => O.lathe('x', 0, 0, 0, [[0, 0], [0.06, 0.04], [0.17, 0.3], [0.19, 0.62], [0.12, 0.8], [0.06, 0.84], [0.06, 0.95], [0.09, 0.98], [0.05, 0.98]], fino ? 14 : 8, { color: lin(0xb87850) }));
  A.molde('x_mata2', (O) => { const n = fino ? 60 : 24; for (let i = 0; i < n; i++) { const a = i * 2.4, q = (i * 0.618) % 1, r = 0.05 + 0.13 * q, t = 0.34 + 0.34 * ((i * 0.37) % 1), d = t * (0.35 + 0.75 * q), w = fino ? 0.013 : 0.02, x = r * cos(a), z = r * sin(a), px = -sin(a) * w, pz = cos(a) * w, c = lin([0x7a7c42, 0x93904f, 0x5f683a, 0xa39a5a][i % 4]); O.quad('x', [x - px, 0, z - pz], [x + px, 0, z + pz], [x + d * cos(a) + px * 0.2, t, z + d * sin(a) + pz * 0.2], [x + d * cos(a) - px * 0.2, t, z + d * sin(a) - pz * 0.2], c); } });
}

// ---------- terreno y arena ----------
const nat = (x, z) => (x > TR.x0 - 0.01 && x < TR.x1 + 0.01 && z > 30 ? 0.12 - 0.5 * suave(34, 48, z) : suelo(x, z)); // el terreno como si no hubiera zanja
const recorta = (L, eje, v, s) => { const o = []; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], da = s * (a[eje] - v), db = s * (b[eje] - v); if (da >= 0) o.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
export function terreno(A) {
  const { O, capa, fino, rnd } = A, R = capa.R; O.at(0, BASE + 1.5, 0, 0, () => peana(O, contorno, (x, z) => suelo(min(X1 - 0.01, max(X0 + 0.01, x)), z) - BASE - 1.5, { fondo: -1.5 }));
  // Fuera: malla que se cose al muro exterior por el ángulo; así no asoma por dentro
  const nA = fino ? 144 : 72, nr = fino ? 9 : 5, borde = (a) => { const c = curva(a, GRUESO), dx = c.nx, dz = c.nz, k = min(dx > 1e-6 ? (X1 - c.x) / dx : dx < -1e-6 ? (X0 - c.x) / dx : 99, dz > 1e-6 ? (Z1 - c.z) / dz : dz < -1e-6 ? (Z0 - c.z) / dz : 99); return [c.x + dx * k, c.z + dz * k]; };
  const esq = contorno.map(([x, z]) => { let m = 0, d = 99; for (let a = -PI; a < PI; a += 0.002) { const b = borde(a), q = hypot(b[0] - x, b[1] - z); if (q < d) { d = q; m = a; } } return [m, x, z]; }), an = [...Array.from({ length: nA }, (_, i) => -PI + (i / nA) * TAU).filter((a) => !esq.some((e) => abs(e[0] - a) < 0.012) && abs(a - H) > 0.02), ...esq.map((e) => e[0]), H, PI].sort((p, q) => p - q), bd = (a) => { const e = esq.find((q) => q[0] === a); return e ? [e[1], e[2]] : borde(a); }, col = lin(0xc6a274);
  const fila = (a) => { const c = curva(a, GRUESO - 0.4), b = bd(a); return Array.from({ length: nr + 1 }, (_, j) => { const t = j / nr, x = c.x + (b[0] - c.x) * t, z = c.z + (b[1] - c.z) * t; return [x, z]; }); };
  for (let i = 0; i + 1 < an.length; i++) { const p = fila(an[i] + 1e-7), q = fila(an[i + 1] - 1e-7); for (let j = 0; j < nr; j++) { const P = [p[j], q[j], q[j + 1], p[j + 1]], m = [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2], pinta = (Q, L) => { for (let k = 1; k + 1 < L.length; k += 2) { const v = [L[0], L[k], L[k + 1], L[k + 2] || L[k + 1]]; Q.quad('tierra', ...v.map(([x, z]) => [x, nat(x, z), z]), col); } }; if (P.every((v) => v[0] <= TR.x0) || P.every((v) => v[0] >= TR.x1) || m[1] < 30 || P.every((v) => v[1] >= TR.z1)) { pinta(O, P); continue; }
    // La celda pisa la zanja: se recorta, y el pedazo de dentro va a la capa que se quita
    pinta(O, recorta(P, 0, TR.x0, -1)); pinta(O, recorta(P, 0, TR.x1, 1)); const med = recorta(recorta(P, 0, TR.x0, 1), 0, TR.x1, -1); pinta(O, recorta(med, 1, TR.z1, 1)); pinta(R, recorta(med, 1, TR.z1, -1)); } }
  // Arena y suelo de la excavación, por fajas
  const faja = (Q, mat, z0, z1, xa, xb, y, c) => O === Q || Q === R ? Q.quad(mat, [xa(z1), y, z1], [xb(z1), y, z1], [xb(z0), y, z0], [xa(z0), y, z0], c, 1, [[xa(z1), z1], [xb(z1), z1], [xb(z0), z0], [xa(z0), z0]]) : 0, el = (z) => ARENA.a * Math.sqrt(max(0, 1 - (z / ARENA.b) ** 2)), k = (v) => () => v, cA = lin(0xd6b27c), zs = [FOSA.z0, FOSA.z1, TR.z0]; for (let i = 0; i <= 40; i++) zs.push(ARENA.b * sin(-H + (i / 40) * PI)); zs.sort((p, q) => p - q);
  for (let i = 0; i + 1 < zs.length; i++) { const a = zs[i], b = zs[i + 1], m = (a + b) / 2; if (b - a < 1e-5) continue; if (m > FOSA.z0 && m < FOSA.z1) { faja(O, 'arena', a, b, (z) => -el(z), k(FOSA.x0), 0, cA); faja(O, 'arena', a, b, k(FOSA.x1), el, 0, cA); } else if (m > TR.z0) { const li = (z) => -el(z), xt = (z) => max(TR.x0, -el(z)); faja(O, 'arena', a, b, li, xt, 0, cA); faja(O, 'arena', a, b, k(0), el, 0, cA); faja(R, 'arena', a, b, xt, k(0), 0, cA); } else faja(O, 'arena', a, b, (z) => -el(z), el, 0, cA); }
  { // El hueco de la excavación: fondo de tierra entre cimientos
    const n = 60, m = 10; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = H + (i / n) * H, b = H + ((i + 1) / n) * H, o = (j / m) * GRUESO, u = ((j + 1) / m) * GRUESO, P = [pt(a, o, 0.06), pt(b, o, 0.06), pt(b, u, 0.06), pt(a, u, 0.06)], cx = (v) => [min(v[0], TR.x0), v[1], v[2]]; if (P.every((v) => v[0] > TR.x0)) continue; O.quad('relleno', ...P.map(cx), lin(0xb08c62), 1, P.map((v) => [cx(v)[0], v[2]])); }
    cuadro(R, 'tierra', TR.x0, 0, 37.2, 38.7, 0.11, col); }
  trinchera(A);
  // Matas, sobre todo en el cerro
  for (let i = 0; i < (fino ? 230 : 80); i++) { const x = rnd(X0 + 1, X1 - 1), z = rnd(Z0 + 1, i % 4 ? -18 : Z1 - 1); if (D.sitio(x, z).off < GRUESO + 1.4 || (x > -6 && x < 1 && z > 30) || casas.some((c) => hypot(x - c.x, z - c.z) < 8)) continue; A.pon('x_mata2', x, suelo(x, z) - 0.03, z, rnd(0, 6), rnd(0.7, 1.7)); }
  for (const [x, z, s] of [[-52, -36, 1], [-44, -42, 1.2], [50, -35, 1.1], [57, -28, 0.9], [38, -43.5, 1], [-58, -22, 1.05]]) A.pon('olivo', x, suelo(x, z) - 0.05, z, x, s * 1.3); for (const [x, z, s] of [[59, 12, 1.1], [58.6, 14.6, 0.95], [-59.4, 12.6, 1.05], [24, 45, 1]]) A.pon('cipres', x, suelo(x, z) - 0.05, z, x, s * 1.2);
}
function trinchera(A) {
  const { O } = A, { x0, x1, z0, z1, y } = TR, t = lin(0xa07c54), c = lin(0x8d6c4a), uv = (a, b) => [[a, y], [b, y], [b, 0.1], [a, 0.1]], g = (x, z) => (D.sitio(x, z).off < 0 ? 0 : z > 38 ? nat(x, z) : 0.06); cuadro(O, 'relleno', x0, x1, z0, z1, y, c);
  const n = 24; for (let i = 0; i < n; i++) { const a = z0 + ((z1 - z0) * i) / n, b = z0 + ((z1 - z0) * (i + 1)) / n; O.quad('relleno', [x0, y, b], [x0, y, a], [x0, g(x0, a), a], [x0, g(x0, b), b], t, 1, uv(b, a)); }
  O.quad('relleno', [x0, y, z0], [x1, y, z0], [x1, 0, z0], [x0, 0, z0], t, 1, uv(x0, x1)); O.quad('relleno', [x1, y, z1], [x0, y, z1], [x0, g(x0, z1), z1], [x1, g(x0, z1), z1], t, 1, uv(x1, x0));
}

// ---------- graderío ----------
export function graderio(A) {
  const { fino, rnd } = A, claro = arenisca.clone().multiplyScalar(1.02); const vom = vomitorios.map((a) => [a, VOMITA / 2]);
  for (const [O, a0, a1] of sector(A)) {
    const cel = CARCEL.zs.map((z) => [atan2(z / ARENA.b, -Math.sqrt(1 - (z / ARENA.b) ** 2)), CARCEL.puerta / 2]);
    anillo(O, 'podio', a0, a1, [0, 0], [0, PODIO], arenisca, { huecos: [...ejes, ...salaH, ...cel], varia: 0 }); // encima de las puertas
    for (const [c, w] of cel) if (c > a0 && c < a1) anillo(O, 'podio', angulo(largo(c) - w), angulo(largo(c) + w), [0, CARCEL.alto], [0, PODIO], arenisca, { varia: 0 });
    { const s = largo(H), w = SALA.puerta / 2, [p, q] = a1 > H + 0.1 ? [H, angulo(s + w)] : [angulo(s - w), H]; anillo(O, 'podio', p, q, [0, 2.05], [0, PODIO], arenisca, { varia: 0 }); }
    // Cornisa del podio
    for (const [p, q, f] of [[[-0.14, PODIO - 0.02], [-0.14, PODIO + 0.12]], [[-0.14, PODIO + 0.12], [0.34, PODIO + 0.12]], [[0.34, PODIO + 0.12], [0.34, PODIO], 1], [[0, PODIO - 0.12], [-0.14, PODIO - 0.02]]]) f ? anillo(O, 'marmol', a0, a1, [q[0], q[1]], [p[0], p[1]], clara, { huecos: ejes, fuera: true }) : anillo(O, 'marmol', a0, a1, p, q, clara, { huecos: ejes });
    let y = PODIO; for (const e of escalones) {
      const abierto = e.off < MEDIA - 0.01 ? ejes : [], v = e.tipo === 'alta' && e.i < VFILAS ? vom : [], c = (e.tipo === 'ima' ? claro : e.tipo === 'alta' ? arenisca : clara).clone().multiplyScalar(e.tipo === 'alta' ? 0.94 + 0.05 * (e.i % 2) : 1);
      if (e.y > y) anillo(O, e.tipo === 'alta' && e.i === 0 ? 'cal' : 'grada', a0, a1, [e.off, y], [e.off, e.y], c, { huecos: e.off <= MEDIA + 0.01 && e.tipo !== 'alta' ? ejes : v, ao: [0.72, 1], varia: 0.04 });
      anillo(O, 'grada', a0, a1, [e.off, e.y], [e.fin, e.y], c.clone().multiplyScalar(1.05), { huecos: [...abierto, ...v], ao: [1, 0.78], varia: 0.04 }); y = e.y; }
    // Coronación: pretil por dentro, remate y cara de fuera
    anillo(O, 'cal', a0, a1, [GRUESO - 0.6, CIMA], [GRUESO - 0.6, MURO - 0.2], clara); for (const [p, q] of [[[GRUESO - 0.72, MURO - 0.2], [GRUESO - 0.72, MURO]], [[GRUESO - 0.72, MURO], [GRUESO + 0.16, MURO]]]) anillo(O, 'marmol', a0, a1, p, q, clara);
    // Escaleras de medio peldaño
    for (const a of escaleras) if (a > a0 && a < a1) { let v = PODIO; for (const e of escalones) { if (e.tipo === 'sillas' || e.y <= v + 0.001) { v = e.y; continue; } if (e.tipo === 'alta' && e.i === 0) { for (let i = 0; i < 3; i++) { const c = curva(a, e.off - 0.62 + i * 0.22); O.box('piedraS', c.x, e.off < 0 ? 0 : v, c.z, 0.86, (0.92 * (i + 1)) / 4, 0.24, { yaw: atan2(-c.nx, -c.nz), color: clara.clone().multiplyScalar(0.94) }); } v = e.y; continue; } const c = curva(a, e.off - 0.14); O.box('piedraS', c.x, v - 0.02, c.z, 0.84, (e.y - v) / 2 + 0.02, 0.3, { yaw: atan2(-c.nx, -c.nz), color: clara.clone().multiplyScalar(rnd(0.9, 1)) }); v = e.y; } }
    for (const a of vomitorios) if (a > a0 && a < a1) boca(O, a);
  } void fino;
  // Laterales de los pasillos y su cubierta
  pasillo(A, A.O, 1, -1); pasillo(A, A.O, 1, 1); pasillo(A, A.O, -1, -1); pasillo(A, A.capa.R, -1, 1); inscripcion(A); carceles(A);
  // Asientos de los magistrados
  const L = largo(PI, 0.95); for (let s = 1.1; s < L; s += 1.25) { const a = angulo(s, 0.95), c = curva(a, 0.95); if (abs(c.z) < EJE.w / 2 + 0.8 && abs(c.x) > 20) continue; const o = a < H ? A : { pon: (...q) => A.capa.k.poner(...q.slice(0, 5), 1, 1, 1) }; o.pon('x_silla', c.x, PODIO, c.z, atan2(-c.nx, -c.nz)); }
}
// Boca de vomitorio: jambas, dintel y rampa oscura que baja
function boca(O, a) {
  const c = curva(a, MEDIA), w = VOMITA / 2, f = VFILAS * HUELLA, yt = Y2 + (VFILAS - 1) * TABICA, luz = 2.05; O.at(c.x, 0, c.z, atan2(-c.nx, -c.nz), () => { // z local hacia la arena
    for (const s of [-1, 1]) { for (let i = 0; i < VFILAS; i++) { const z = -i * HUELLA, p = [[s * w, Y1 - 0.8, z], [s * w, Y1 - 0.8, z - HUELLA], [s * w, Y2 + i * TABICA, z - HUELLA], [s * w, Y2 + i * TABICA, z]]; O.quad('piedra', ...(s < 0 ? [p[0], p[1], p[2], p[3]].reverse() : p), clara, [0.6, 0.5, 0.9, 1]); O.box('marmol', s * (w + 0.12), Y2 + i * TABICA, z - HUELLA / 2, 0.24, 0.24, HUELLA, { color: clara, skip: 'b' }); } }
    O.quad('cal', [-w, Y1 + luz, -f], [w, Y1 + luz, -f], [w, yt + TABICA, -f], [-w, yt + TABICA, -f], clara); O.box('marmol', 0, yt + TABICA - 0.02, -f + 0.06, VOMITA + 0.4, 0.3, 0.3, { color: clara, bevel: 0.03, skip: '' });
    for (let i = 0; i < 9; i++) O.box('piedraS', 0, Y1 - 0.18 * (i + 1) - 0.4, -i * 0.42 - 0.6, VOMITA, 0.4, 0.44, { color: clara.clone().multiplyScalar(0.95 - 0.08 * i) }); O.quad('grada', [-w, Y1, 0.02], [w, Y1, 0.02], [w, Y1, -0.4], [-w, Y1, -0.4], clara);
    for (const s of [-1, 1]) O.quad('vitt', ...((p) => (s < 0 ? p.reverse() : p))([[s * w, 1.6, -f], [s * w, 1.6, -f - 3], [s * w, Y1 + luz, -f - 3], [s * w, Y1 + luz, -f]]), clara, 0.4); O.quad('liso', [-w, 1.6, -f - 3], [w, 1.6, -f - 3], [w, Y1 + luz, -f - 3], [-w, Y1 + luz, -f - 3], oscuro); O.quad('cal', [-w, Y1 + luz, -f - 3], [w, Y1 + luz, -f - 3], [w, Y1 + luz, -f], [-w, Y1 + luz, -f], clara, 0.35);
  });
}
// Pasillo del eje mayor: sx = −1 suroeste, 1 noreste; sz, cuál de sus dos paredes
const piso = (sx, x) => (sx < 0 ? EJE.sube : 0.5) * suave(ARENA.a + 2, ARENA.a + GRUESO, abs(x));
function pasillo(A, O, sx, sz) {
  const w = EJE.w / 2, z = sz * w, xE = ARENA.a + GRUESO, dir = sx * sz, q = (mat, a, b, c, d, col, ao = 1, uv) => (dir > 0 ? O.quad(mat, a, b, c, d, col, ao, uv) : O.quad(mat, b, a, d, c, col, ao, uv && [uv[1], uv[0], uv[3], uv[2]])), y = (x) => piso(sx, x) - 0.05;
  const pared = (mat, x0, x1, h, hu = []) => { let l = [[x0, x1]]; for (const [a, b] of hu) l = l.flatMap(([p, r]) => (b <= p || a >= r ? [[p, r]] : [[p, a], [b, r]])); const e = (p, r, y0) => { const n = max(1, round((r - p) / 1.6)); for (let i = 0; i < n; i++) { const a = p + ((r - p) * i) / n, b = p + ((r - p) * (i + 1)) / n; q(mat, [sx * a, y0 ?? y(a), z], [sx * b, y0 ?? y(b), z], [sx * b, h, z], [sx * a, h, z], clara, [0.75, 0.75, 1, 1], [[a, y0 ?? y(a)], [b, y0 ?? y(b)], [b, h], [a, h]]); } }; for (const [p, r] of l) e(p, r); for (const [a, b, t] of hu) if (h > t) e(a, b, t); };
  const reja = sx < 0 ? [[33.2, 34.3, 1.95]] : []; // ventana enrejada de la cárcel
  for (const s of escalones) if (s.off < MEDIA - 0.01) { pared('vitt', ARENA.a + s.off, ARENA.a + s.fin, s.y, reja); O.box('marmol', sx * (ARENA.a + (s.off + s.fin) / 2), s.y, z + sz * 0.14, s.fin - s.off, 0.2, 0.3, { color: clara, skip: 'b' }); }
  const xa = ARENA.a + MEDIA; pared('vitt', xa, xE, EJE.imposta, reja); O.box('marmol', sx * (xa + xE) / 2, EJE.imposta - 0.1, z, xE - xa, 0.14, 0.18, { color: clara, skip: '' });
  const r = w - 0.02, n = 8, nx = 7; for (let i = 0; i < n; i++) { const a = (i / n) * H, b = ((i + 1) / n) * H, p = (t) => [sz * r * cos(t), EJE.imposta + (EJE.alto - EJE.imposta) * sin(t)]; for (let j = 0; j < nx; j++) { const u = xa + ((xE - xa) * j) / nx, v = xa + ((xE - xa) * (j + 1)) / nx, [z0, y0] = p(a), [z1, y1] = p(b); q('piedra', [sx * u, y0, z0], [sx * v, y0, z0], [sx * v, y1, z1], [sx * u, y1, z1], arenisca, 0.8, [[u, a * r], [v, a * r], [v, b * r], [u, b * r]]); } }
  // Frente del arco y piso
  { const X = sx * xa, m = 10, bo = (t) => [sz * r * cos(t), EJE.imposta + (EJE.alto - EJE.imposta) * sin(t)]; for (let i = 0; i < m; i++) { const a = (i / m) * H, b = ((i + 1) / m) * H, [z0, y0] = bo(a), [z1, y1] = bo(b), P = [[X, y0, z0], [X, Y1 + 0.93, z0], [X, Y1 + 0.93, z1], [X, y1, z1]]; O.quad('cal', ...(sx * sz > 0 ? P : P.reverse()), clara); const e = (t, k) => [X - sx * 0.05, EJE.imposta + (EJE.alto - EJE.imposta + k) * sin(t), sz * (r + k) * cos(t)], Q = [e(a, 0), e(a, 0.3), e(b, 0.3), e(b, 0)]; O.quad('piedraS', ...(sx * sz > 0 ? Q : Q.reverse()), arenisca.clone().multiplyScalar(0.86 + 0.14 * (i % 2))); } }
  const m = 14; for (let i = 0; i < m; i++) { const a = ARENA.a - 0.3 + ((GRUESO + 0.6) * i) / m, b = ARENA.a - 0.3 + ((GRUESO + 0.6) * (i + 1)) / m; const P = [[sx * a, piso(sx, a) + 0.01, 0], [sx * b, piso(sx, b) + 0.01, 0], [sx * b, piso(sx, b) + 0.01, z], [sx * a, piso(sx, a) + 0.01, z]]; O.quad('arena', ...(sx * sz > 0 ? P : P.reverse()).reverse(), lin(0xc2a070)); }
  // Hojas de las puertas, abiertas contra la pared; la de la arena, cerrada en el noreste
  for (const [x, al, abierta] of [[ARENA.a + 0.5, 2.4, sx < 0], [xE - 1, 3.1, true]]) O.at(sx * x, piso(sx, x) + 0.03, z - sz * 0.08, abierta ? (sx > 0 ? 0.1 * sz : PI - 0.1 * sz) : sz * H, () => { for (let i = 0; i < 9; i++) O.box('madera', 0.12 + i * 0.245, 0, 0, 0.235, al - 0.06 * ((i * 7) % 3), 0.09, { color: roble.clone().multiplyScalar(0.8 + 0.06 * ((i * 5) % 4)), skip: '', bevel: 0.012 }); for (const v of [0.35, al / 2, al - 0.4]) for (const f of [-1, 1]) O.box('hierro', 1.1, v, f * 0.055, 2.15, 0.1, 0.03, { color: hierro, skip: '' }); });
}
function inscripcion(A) {
  // CIL II 3423: tabla con asas de 3,80 × 0,58 m; se ha propuesto como dintel de una entrada del eje mayor
  const { O } = A, x = ARENA.a + MEDIA - 1.12, y = Y1 - 0.02; O.box('marmol', x, y, 0, 0.16, 0.6, 3.84, { color: clara, bevel: 0.02, skip: '' }); for (const s of [-1, 1]) O.quad('marmol', [x - 0.085, y + 0.06, s * 2.18 + 0.0], [x - 0.085, y + 0.3, s * 1.92], [x - 0.085, y + 0.54, s * 2.18], [x - 0.085, y + 0.3, s * 2.16], clara);
  A.cartel('L · AEMILIVS · M · F · M · NEP · QVIR · RECTVS', 3.5, 0.34, x - 0.095, y + 0.31, 0, -H, { tinta: '#7a2a1c', k: 0.62 });
}
// Cárceles: dos bóvedas a cada lado del pasillo
function carceles(A) {
  CARCEL.zs.forEach((z, i) => { const O = z < 0 ? A.O : A.capa.R, w = CARCEL.w / 2, xb = -(ARENA.a + CARCEL.l + (abs(z) > 5 ? -1.6 : 0)), xf = -ARENA.a * Math.sqrt(1 - (z / ARENA.b) ** 2) - 0.45, c = clara.clone().multiplyScalar(0.8), p = CARCEL.puerta / 2, h = CARCEL.alto; void i;
    const X = (xb + xf) / 2, L = xf - xb; O.at(X, 0, z, 0, () => { cuadro(O, 'arena', -L / 2, L / 2, -w, w, 0.02, lin(0xa88a60)); const ven = abs(z) < 5; for (const s of [-1, 1]) { const cara = s < 0 ? 1 : -1, P = (a, b, y0, y1) => { const v = [[a * cara, y0, s * w], [b * cara, y0, s * w], [b * cara, y1, s * w], [a * cara, y1, s * w]]; return v; }; if (ven && s * z < 0) { const u0 = (-34.3 - X) * cara, u1 = (-33.2 - X) * cara, a = min(u0, u1), b = max(u0, u1); O.quad('vitt', ...P(-L / 2, a, 0, 2), c, 0.6); O.quad('vitt', ...P(b, L / 2, 0, 2), c, 0.6); } else O.quad('vitt', ...P(-L / 2, L / 2, 0, 2), c, 0.55); }
      O.quad('vitt', [-L / 2, 0, w], [-L / 2, 0, -w], [-L / 2, 2.45, -w], [-L / 2, 2.45, w], c, 0.45); const n = 8; for (let j = 0; j < n; j++) { const a = (j / n) * PI, b = ((j + 1) / n) * PI, q = (t) => [2 + 0.45 * sin(t), w * cos(t)]; const [y0, z0] = q(a), [y1, z1] = q(b); O.quad('cal', [L / 2, y0, z0], [-L / 2, y0, z0], [-L / 2, y1, z1], [L / 2, y1, z1], c, 0.5); }
      O.quad('cal', [L / 2, 0, -w], [L / 2, 0, -p], [L / 2, 2.5, -p], [L / 2, 2.5, -w], c, 0.6); O.quad('cal', [L / 2, 0, p], [L / 2, 0, w], [L / 2, 2.5, w], [L / 2, 2.5, p], c, 0.6); });
    // Jambas y dintel hasta la cara del podio
    const xp = xf + 0.45; O.at(xp, 0, z, 0, () => { for (const s of [-1, 1]) O.box('piedraS', -0.24, 0, s * (p + 0.1), 0.62, h + 0.02, 0.2, { color: arenisca, skip: 'b' }); O.box('piedraS', -0.24, h, 0, 0.66, 0.3, CARCEL.puerta + 0.6, { color: arenisca, bevel: 0.02, skip: '' }); });
    if (abs(z) < 5) for (let j = 0; j < 7; j++) tubo(O, 'hierro', [[-34.2 + j * 0.155, 0, z < 0 ? -EJE.w / 2 - 0.02 : EJE.w / 2 + 0.02], [-34.2 + j * 0.155, 1.97, z < 0 ? -EJE.w / 2 - 0.02 : EJE.w / 2 + 0.02]], 0.02, 5, hierro);
  });
}

// ---------- caras del corte, salas y cloacas ----------
export function corte(A) {
  const { O, capa } = A, R = capa.R, fino = lin(0xb89468), anillosM = [[0, 0.75], [MEDIA - 0.2, MEDIA + 0.75], [11.4, 12.4], [GRUESO - 0.6, GRUESO]], mat = (o) => anillosM.some(([a, b]) => o > a - 1e-3 && o < b - 1e-3), cortes = [...new Set([...escalones.flatMap((e) => [e.off, e.fin]), ...anillosM.flat(), 17.4, GRUESO].map((v) => +v.toFixed(3)))].sort((a, b) => a - b), alt = (o) => (o > GRUESO - 0.6 ? MURO : D.alturaGrada(o));
  const cara = (P, base, desde = 0) => { for (let i = 0; i + 1 < cortes.length; i++) { const a = max(desde, cortes[i]), b = cortes[i + 1]; if (b - a < 0.004) continue; const m = (a + b) / 2, galeria = m > 17.4 && m < GRUESO - 0.6, y0 = galeria ? 5.5 : base(m), y1 = alt(m), k = mat(m), v = [[a, y0], [b, y0], [b, y1], [a, y1]]; O.quad(k ? 'piedra' : 'relleno', ...v.map(([o, y]) => P(o, y)), k ? arenisca.clone().multiplyScalar(0.9) : fino, 1, v); O.quad('grada', P(a, y1 - 0.16, 1), P(b, y1 - 0.16, 1), P(b, y1, 1), P(a, y1, 1), clara); } };
  // Cara del suroeste: z = 0, mira a z+. Por debajo, la bóveda del pasillo
  cara((o, y, e = 0) => [-(ARENA.a + GRUESO) + (GRUESO - o), y, 0.0 + e * 0.012].map((v, i) => (i === 0 ? -(ARENA.a + o) : v)), () => EJE.alto, MEDIA); const inv = (l) => l;
  for (let i = 0; i < 24; i++) { const a = ARENA.a + MEDIA + (i * (GRUESO - MEDIA)) / 24, b = a + (GRUESO - MEDIA) / 24; O.quad('piedraS', [-b, EJE.alto, 0.02], [-a, EJE.alto, 0.02], [-a, EJE.alto + 0.42, 0.02], [-b, EJE.alto + 0.42, 0.02], arenisca.clone().multiplyScalar(0.84 + 0.14 * ((i * 7) % 5) / 4)); }
  for (let i = 0; i < 12; i++) { const a = ARENA.a + (i * GRUESO) / 12, b = a + GRUESO / 12; O.quad('relleno', [-b, 0, 0.004], [-a, 0, 0.004], [-a, piso(-1, a) + 0.01, 0.004], [-b, piso(-1, b) + 0.01, 0.004], fino, 1, [[b, 0], [a, 0], [a, 1], [b, 1]]); }
  // Cara del sureste: x = 0, mira a x−. Por debajo, la sala central
  const cr = (o) => (o < SILLAS + 0.5 ? 2.3 : SALA.h); cara((o, y, e = 0) => [-e * 0.012, y, ARENA.b + o], cr); void inv;
  for (let i = 0; i < 26; i++) { const a = 0.75 + (i * (GRUESO - 0.75)) / 26, b = a + (GRUESO - 0.75) / 26; O.quad('piedraS', [-0.02, cr(a), ARENA.b + a], [-0.02, cr(b - 0.01), ARENA.b + b], [-0.02, cr(b - 0.01) + 0.36, ARENA.b + b], [-0.02, cr(a) + 0.36, ARENA.b + a], arenisca.clone().multiplyScalar(0.84 + 0.14 * ((i * 7) % 5) / 4)); }
  for (const [Q, s] of [[O, 1], [R, -1]]) { // salas: la mitad que queda y la que se levanta
    const w = SALA.w / 2, zA = ARENA.b + 0.75, zB = ARENA.b + GRUESO, q = (m, a, b, c, d, col, ao, uv) => (s > 0 ? Q.quad(m, a, b, c, d, col, ao, uv) : Q.quad(m, b, a, d, c, col, ao, uv && [uv[1], uv[0], uv[3], uv[2]])), pares = (m, x, z0, z1, y0, y1, ao = 0.85) => q(m, [s * x, y0, z0], [s * x, y0, z1], [s * x, y1, z1], [s * x, y1, z0], clara, ao, [[z0, y0], [z1, y0], [z1, y1], [z0, y1]]);
    let z = zA; for (const c of [24.6, 32.2]) { pares('vitt', w, z, c - SALA.enlace[0] / 2, 0, 1.55); pares('vitt', w, c - SALA.enlace[0] / 2, c + SALA.enlace[0] / 2, SALA.enlace[1] - 0.25, 1.6); z = c + SALA.enlace[0] / 2; Q.box('madera', s * (w + 0.35), 1.5, c, 0.7, 0.14, SALA.enlace[0] + 0.3, { color: viejo, skip: '' }); for (const k of [-1, 1]) Q.quad('vitt', ...((v) => (k * s > 0 ? v : v.reverse()))([[s * w, 0, c + k * 0.55], [s * (w + 0.7), 0, c + k * 0.55], [s * (w + 0.7), 1.55, c + k * 0.55], [s * w, 1.55, c + k * 0.55]].reverse()), clara, 0.6); } pares('vitt', w, z, zB, 0, 1.55);
    const n = 7; for (let i = 0; i < n; i++) { const a = (i / n) * H, b = ((i + 1) / n) * H, p = (t) => [w * cos(t), 1.5 + (SALA.h - 1.5) * sin(t)], [x0, y0] = p(a), [x1, y1] = p(b), e = ARENA.b + SILLAS + 0.5; for (let j = 0; j < 6; j++) { const u = e + ((zB - e) * j) / 6, v = e + ((zB - e) * (j + 1)) / 6; q('piedra', [s * x0, y0, u], [s * x0, y0, v], [s * x1, y1, v], [s * x1, y1, u], arenisca, 0.75, [[u, a * w], [v, a * w], [v, b * w], [u, b * w]]); } }
    q('cal', [s * w, 2.3, zA], [s * w, 2.3, ARENA.b + SILLAS + 0.5], [0, 2.3, ARENA.b + SILLAS + 0.5], [0, 2.3, zA], clara, 0.6); q('cal', [s * w, 1.5, zA], [s * w, 1.5, zA + 1.4], [s * w, 2.3, zA + 1.4], [s * w, 2.3, zA], clara, 0.7);
    // Tabique de la puerta de la arena
    { const p = SALA.puerta / 2; const v = [[s * p, 0, zA], [s * w, 0, zA], [s * w, 2.3, zA], [s * p, 2.3, zA]]; Q.quad('cal', ...(s > 0 ? v : v.reverse()), clara, 0.8); Q.box('piedraS', s * (p + 0.1), 0, ARENA.b + 0.36, 0.2, 2.05, 0.8, { color: arenisca, skip: 'b' }); Q.box('piedraS', s * 0.42, 2.05, ARENA.b + 0.36, 0.84, 0.26, 0.84, { color: arenisca, skip: '' }); }
    const pis = [[0, 0.02, ARENA.b - 0.1], [0, 0.02, zB + 0.3], [s * w, 0.02, zB + 0.3], [s * w, 0.02, ARENA.b - 0.1]]; Q.quad('relleno', ...(s > 0 ? pis : pis.reverse()), lin(0xa8865c), 0.85, [[0, 0], [20, 0], [20, 1.5], [0, 1.5]]);
    // Sala lateral, más estrecha
    { const a = w + 0.7, b = a + SALA.lado, P = [[s * a, 0.02, zA + 2], [s * a, 0.02, zB - 3], [s * b, 0.02, zB - 3], [s * b, 0.02, zA + 2]]; Q.quad('relleno', ...(s > 0 ? P : P.reverse()), lin(0xa8865c), 0.7); pares('vitt', b, zA + 2, zB - 3, 0, 2.4, 0.7); Q.quad('cal', ...((v) => (s > 0 ? v : v.reverse()))([[s * a, 2.4, zB - 3], [s * a, 2.4, zA + 2], [s * b, 2.4, zA + 2], [s * b, 2.4, zB - 3]].reverse()), clara, 0.4); }
  }
  cloacas(A); fosa(A);
}
function cloacas(A) {
  const { O } = A, { alta: a, baja: b } = CLOACA, z0 = TR.z0, z1 = TR.z1, tr = lin(0xa07c54), y0 = TR.y, F = (za, zb, ya, yb, m = 'relleno', c = tr, x = -0.001) => O.quad(m, [x, ya, za], [x, ya, zb], [x, yb, zb], [x, yb, za], c, 1, [[za, ya], [zb, ya], [zb, yb], [za, yb]]), ladr = lin(0xb5684a), top = (z) => (z < ARENA.b + GRUESO ? 0.02 : nat(0, z));
  // Cara de tierra alrededor de los dos conductos, cortados a lo largo
  F(z0, z1, y0, b.y); F(z0, z1, b.y + b.h + 0.55, a.y); F(z0, ARENA.b + GRUESO, a.y + a.h + 0.16, 0.0); for (let i = 0; i < 6; i++) { const u = 38.75 + i * ((z1 - 38.75) / 6), v = u + (z1 - 38.75) / 6; O.quad('relleno', [-0.001, a.y + a.h + 0.16, u], [-0.001, a.y + a.h + 0.16, v], [-0.001, top(v), v], [-0.001, top(u), u], tr, 1, [[u, -0.4], [v, -0.4], [v, 0], [u, 0]]); }
  const canal = (yb, h, w, m, c, piso2) => { const x = w / 2; O.quad(m, [x, yb, z0], [x, yb, z1], [x, yb + h, z1], [x, yb + h, z0], c, 0.7, [[z0, yb], [z1, yb], [z1, yb + h], [z0, yb + h]]); O.quad(piso2, [0, yb, z0], [0, yb, z1], [x, yb, z1], [x, yb, z0], c, 0.7); O.quad('humedo', [0, yb + 0.06, z0], [0, yb + 0.06, z1], [x, yb + 0.06, z1], [x, yb + 0.06, z0], 1, 0.9); for (const z of [z0, z1]) O.quad('liso', ...((v) => (z === z0 ? v : v.reverse()))([[0, yb, z], [x, yb, z], [x, yb + h, z], [0, yb + h, z]]), oscuro); O.quad('cal', [0, yb + h, z1], [0, yb + h, z0], [x, yb + h, z0], [x, yb + h, z1], c, 0.5); };
  canal(a.y, a.h, a.w, 'vitt', clara, 'piedra'); canal(b.y, b.h, b.w, 'piedra', arenisca, 'piedra');
  const nz = round((z1 - z0) / 0.3); for (let i = 0; i < nz; i++) F(z0 + i * 0.3, z0 + i * 0.3 + 0.27, a.y + a.h, a.y + a.h + 0.17, 'liso', ladr.clone().multiplyScalar(0.8 + 0.3 * ((i * 7) % 5) / 5), -0.012); F(z0, z1, a.y - 0.16, a.y, 'piedraS', arenisca, -0.01);
  const nb = round((z1 - z0) / 0.95); for (let i = 0; i < nb; i++) { const u = z0 + i * 0.95; F(u, u + 0.92, b.y + b.h, b.y + b.h + 0.56, 'piedraS', arenisca.clone().multiplyScalar(0.82 + 0.2 * ((i * 5) % 4) / 4), -0.012); } F(z0, z1, b.y - 0.2, b.y, 'piedraS', arenisca, -0.01);
  // Sumidero en la arena
  O.lathe('piedraS', 0, 0.005, 9.5, [[0.55, 0], [0.5, 0.05], [0.3, 0.05], [0.28, 0]], 18, { color: arenisca }); O.lathe('liso', 0, 0.012, 9.5, [[0.3, 0], [0, 0.001]], 14, { color: oscuro });
}
function fosa(A) {
  const { O, capa, fino, rnd } = A, { x0, x1, z0, z1, y } = FOSA, c = clara.clone().multiplyScalar(0.86), P = (a, b) => O.quad('vitt', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]], c, [0.5, 0.5, 1, 1], [[0, y], [hypot(a[0] - b[0], a[1] - b[1]), y], [hypot(a[0] - b[0], a[1] - b[1]), 0], [0, 0]]); P([x0, z0], [x1, z0]); P([x1, z1], [x0, z1]); P([x0, z1], [x0, z0]); P([x1, z0], [x1, z1]); cuadro(O, 'relleno', x0, x1, z0, z1, y, lin(0x9a7a54), 0.7);
  O.sweep('piedraS', [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]].map(([x, z], i, l) => ({ x, z, nx: 0, nz: 0, s: i, cut: i === l.length - 1 })), 0, [[0, 0], [0, 0.001]], { color: arenisca });
  for (const [a, b, d, e] of [[x0 - 0.35, x1 + 0.35, z0 - 0.35, z0], [x0 - 0.35, x1 + 0.35, z1, z1 + 0.35], [x0 - 0.35, x0, z0, z1], [x1, x1 + 0.35, z0, z1]]) O.box('piedraS', (a + b) / 2, -0.12, (d + e) / 2, b - a, 0.135, e - d, { color: arenisca, bevel: 0.02 });
  for (let x = x0 + 0.1; x <= x1; x += 1.96) { for (const z of [z0 + 0.12, z1 - 0.12]) O.box('madera', x, y, z, 0.18, -y - 0.22, 0.18, { color: viejo, skip: 'b' }); O.box('madera', x, -0.24, 0, 0.2, 0.2, z1 - z0, { color: viejo, skip: '' }); }
  const tabla = (Q, a, b) => { const n = round((b - a) / 0.31); for (let i = 0; i < n; i++) Q.box('madera', a + ((i + 0.5) * (b - a)) / n, -0.05, rnd(-0.03, 0.03), (b - a) / n - 0.018, 0.06, z1 - z0 - 0.02, { color: pino.clone().multiplyScalar(rnd(0.7, 0.98)), skip: '' }); }, ab = FOSA.abre; tabla(O, x0, ab[0][0]); tabla(O, ab[0][1], ab[1][0]); tabla(O, ab[1][1], x1); for (const [a, b] of ab) tabla(capa.R, a, b);
  // Escalera de piedra en el extremo suroeste y tablas apiladas
  for (let i = 0; i < 9; i++) O.box('piedraS', x0 + 1.5 + i * 0.29, y, -1.25, 0.3, -y - 0.28 * (i + 1), 1.0, { color: arenisca.clone().multiplyScalar(rnd(0.86, 1)), skip: 'b' });
  for (let i = 0; i < 5; i++) O.box('madera', -2.8 + rnd(-0.1, 0.1), 0.02 + i * 0.065, 3.1 + rnd(-0.1, 0.1), 3.4, 0.06, 0.3, { yaw: rnd(-0.1, 0.1), color: pino.clone().multiplyScalar(rnd(0.75, 1)), skip: '' });
  // Torno y plataforma [H]
  { const x = 3.2; for (const s of [-1, 1]) { O.box('madera', x + 1.6, y, s * 0.8, 0.14, 1.15, 0.14, { color: roble, skip: 'b' }); } tubo(O, 'madera', [[x + 1.6, y + 1.05, -1.1], [x + 1.6, y + 1.05, 1.1]], 0.11, 9, viejo); for (const s of [-1.05, 1.05]) for (let i = 0; i < 2; i++) { const a = i * H; tubo(O, 'madera', [[x + 1.6 - 0.4 * cos(a), y + 1.05 - 0.4 * sin(a), s], [x + 1.6 + 0.4 * cos(a), y + 1.05 + 0.4 * sin(a), s]], 0.022, 5, pino); } A.plataforma = [x, y + 0.55, 0]; } void fino;
}

// ---------- fachada ----------
export function fachada(A) {
  const nB = 50, L = largo(PI, GRUESO), w = L / nB, cal2 = lin(0xe0ccaa), { rnd } = A;
  for (const [O, a0, a1] of sector(A)) {
    const g = (a, off) => { const c = curva(a, off); return suelo(c.x + c.nx, c.z + c.nz); };
    for (let i = 0; i < nB; i++) { const s = (i + 0.5) * w, p = angulo(s - w / 2, GRUESO), q = angulo(s + w / 2, GRUESO), m = angulo(s, GRUESO); if (m < a0 || m > a1) { continue; } const pa = curva(max(a0, p), GRUESO), pb = curva(min(a1, q), GRUESO), W = hypot(pa.x - pb.x, pa.z - pb.z), c = curva(m, GRUESO), y0 = g(m, GRUESO), yaw = atan2(-(pb.z - pa.z), pb.x - pa.x) + PI, X = (pa.x + pb.x) / 2, Z = (pa.z + pb.z) / 2, eje = abs(c.z) < 3 || (abs(c.x) < 3.2 && c.z > 0); void s;
      if (y0 > MURO - 0.4) continue; O.at(X, 0, Z, yaw, () => {
        if (y0 > 2.6 || eje) { if (!eje) O.quad('piedra', [-W / 2, y0 - 1.5, 0], [W / 2, y0 - 1.5, 0], [W / 2, 5.7, 0], [-W / 2, 5.7, 0], cal2, 1, [[s - W / 2, y0 - 1.5], [s + W / 2, y0 - 1.5], [s + W / 2, 5.7], [s - W / 2, 5.7]]); else if (abs(c.z) < 3) O.arch('piedra', W, 5.7, 4.5, 2.7, { depth: 0.6, color: cal2, inner: 'cal' }); else O.arch('piedra', W, 5.7, min(W - 0.6, 3), 1.5, { depth: 0.6, color: cal2, inner: 'cal' }); }
        else O.arch('piedra', W, 5.7, min(3.3, W - 1), 2.9, { depth: 0.62, color: cal2, inner: 'cal', voussoirs: 0.95 });
        const y1 = max(5.7, y0 - 1); if (y0 < 9.4) O.at(0, 5.7, 0, 0, () => O.arch('piedra', W, CIMA - 5.7 + 0.5, 1.9, 2.2, { depth: 0.45, color: cal2, inner: 'cal', sill: 0.9, voussoirs: 0.95 })), O.quad('liso', [-0.95, 6.6, -0.44], [0.95, 6.6, -0.44], [0.95, 9, -0.44], [-0.95, 9, -0.44], lin(0x3a2f26)); else O.quad('piedra', [-W / 2, y1 - 3, 0], [W / 2, y1 - 3, 0], [W / 2, CIMA + 0.5, 0], [-W / 2, CIMA + 0.5, 0], cal2);
        O.quad('cal', [-W / 2, CIMA + 0.5, 0], [W / 2, CIMA + 0.5, 0], [W / 2, MURO - 0.2, 0], [-W / 2, MURO - 0.2, 0], cal2);
        if (y0 < 5.4) O.box('marmol', 0, 5.62, 0.02, W + 0.1, 0.26, 0.42, { color: clara, bevel: 0.05, skip: '' }); O.box('marmol', 0, CIMA + 0.42, 0.02, W + 0.1, 0.3, 0.5, { color: clara, bevel: 0.06, skip: '' }); O.box('marmol', 0, MURO - 0.22, 0.02, W + 0.08, 0.24, 0.36, { color: clara, bevel: 0.04, skip: '' }); });
      { const b = curva(p, GRUESO), yb = g(p, GRUESO), z = atan2(b.nx, b.nz), dentro = p > a0 - 1e-3 && !(abs(b.z) < 2.6 && abs(b.x) > 40); if (dentro) O.at(b.x, 0, b.z, z, () => { O.box('piedraS', 0, yb - 1.4, 0.24, 0.95, CIMA + 1.75 - yb, 0.6, { color: cal2.clone().multiplyScalar(rnd(0.93, 1.02)), bevel: 0.04, skip: 'bn' }); O.box('marmol', 0, CIMA + 0.32, 0.28, 1.15, 0.4, 0.72, { color: clara, bevel: 0.05, skip: '' }); if (yb < 5) O.box('marmol', 0, 5.55, 0.28, 1.12, 0.36, 0.72, { color: clara, bevel: 0.05, skip: '' }); }); } }
    // Galería que rodea el edificio
    const hu = [[0, 2.4], [-PI, 2.4], [PI, 2.4], [H, 1.55]]; anillo(O, 'vitt', a0, a1, [17.4, -0.2], [17.4, 5.5], clara, { fuera: true, huecos: hu, ao: 0.6 }); anillo(O, 'cal', a0, a1, [17.4, 5.5], [GRUESO - 0.55, 5.5], clara, { fuera: true, ao: 0.5 }); anillo(O, 'tierra', a0, a1, [17.4, 0.3], [GRUESO, 0.3], lin(0xb8966a), { ao: 0.7, huecos: hu });
  }
}

// ---------- cimientos a la vista ----------
export function cimientos(A) {
  const { O } = A, a0 = H + 0.13, a1 = PI - 0.048, muro = (o0, o1, y, mat = 'piedra', c = arenisca, p = a0, q = a1) => { anillo(O, mat, p, q, [o0, -0.3], [o0, y], c); anillo(O, mat, p, q, [o1, -0.3], [o1, y], c, { fuera: true }); anillo(O, 'relleno', p, q, [o0, y], [o1, y], c); for (const [a, s] of [[p, 1], [q, -1]]) { const v = [pt(a, o0, -0.3), pt(a, o1, -0.3), pt(a, o1, y), pt(a, o0, y)]; O.quad(mat, ...(s > 0 ? v : v.reverse()), c, 1, [[0, 0], [o1 - o0, 0], [o1 - o0, y], [0, y]]); } };
  anillo(O, 'podio', a0, a1, [0, 0], [0, 1.02], arenisca, { varia: 0 }); muro(0.02, 0.75, 1.0); muro(MEDIA, MEDIA + 0.9, 0.95, 'vitt', andesita); muro(11.4, 12.4, 1.15, 'vitt', andesita); muro(GRUESO - 1.6, GRUESO, 1.3);
  const n = 11; for (let i = 0; i <= n; i++) { const a = a0 + 0.02 + ((a1 - a0 - 0.04) * i) / n, tr = [[MEDIA + 0.9, 11.4], [12.4, GRUESO - 1.6]]; for (const [p, q] of tr) { const c = curva(a, (p + q) / 2); O.box('vittS', c.x, -0.2, c.z, 0.62, 1.05 + 0.1 * ((i * 3) % 3), q - p, { yaw: atan2(c.nx, c.nz), color: andesita.clone().multiplyScalar(0.95) }); } }
  // Relleno que queda entre los muros, a distinta altura
  for (let i = 0; i < n; i++) if (i % 3 !== 1) { const p = a0 + 0.05 + ((a1 - a0 - 0.04) * i) / n, q = p + (a1 - a0 - 0.04) / n - 0.06; for (const [u, v, y] of [[MEDIA + 0.95, 11.35, 0.55], [12.45, GRUESO - 1.65, 0.35 + 0.2 * (i % 2)]]) anillo(O, 'relleno', p, q, [u, y], [v, y], lin(0xb08c62)); }
  // Muro curvo de adobe del anfiteatro anterior, en su cata
  { const E = D.ADOBE; muro(E.off0, E.off1, E.y1, 'adobe', adobe, E.a0, E.a1); }
}
export function calles(A) {
  const { O, rnd } = A, muro = [0xe6d6b8, 0xdcc39a, 0xe8dcc4, 0xd8ba8c, 0xe0caa2]; casas.forEach((c, i) => { const y = suelo(c.x, c.z) - 0.4; O.at(c.x, y, c.z, c.g, () => { const cuerpo = (w, d, h, y0) => { for (const [ox, oz, yaw, l] of [[0, d / 2, 0, w], [0, -d / 2, PI, w], [w / 2, 0, H, d], [-w / 2, 0, -H, d]]) O.at(ox, y0, oz, yaw, () => { O.quad('muroC', [-l / 2, 0, 0], [l / 2, 0, 0], [l / 2, h, 0], [-l / 2, h, 0], lin(muro[i % 5])); O.quad('muroC', [-l / 2, 0.02, 0.012], [l / 2, 0.02, 0.012], [l / 2, 1.1, 0.012], [-l / 2, 1.1, 0.012], rojo); for (let u = -l / 2 + 1.5, k = 0; u < l / 2 - 1; u += 2.5, k++) { if (k % 3 === 1 && !y0) { O.quad('liso', [u - 0.55, 0, 0.03], [u + 0.55, 0, 0.03], [u + 0.55, 2.3, 0.03], [u - 0.55, 2.3, 0.03], oscuro); O.box('piedraS', u, 2.3, 0.05, 1.5, 0.22, 0.2, { color: arenisca, skip: '' }); O.at(u - 0.5, 0.02, 0.05, -1, () => O.box('madera', 0.5, 0, 0, 1, 2.25, 0.07, { color: roble, skip: '' })); } else { O.quad('liso', [u - 0.28, h - 1.5, 0.03], [u + 0.28, h - 1.5, 0.03], [u + 0.28, h - 0.8, 0.03], [u - 0.28, h - 0.8, 0.03], oscuro); O.box('piedraS', u, h - 0.8, 0.04, 0.8, 0.12, 0.14, { color: arenisca, skip: '' }); } } }); const al = min(w, d) * 0.24, lo = w >= d; O.at(0, 0, 0, lo ? 0 : H, () => { const W = max(w, d) + 0.7, B = min(w, d) / 2 + 0.4; for (const s of [-1, 1]) { O.tiles(-W / 2, W / 2, y0 + h - 0.06, s * B, y0 + h + al, 0, rnd, { pitch: 0.62 }); const v = [[-W / 2, y0 + h - 0.1, s * B], [W / 2, y0 + h - 0.1, s * B], [W / 2, y0 + h + al - 0.06, 0], [-W / 2, y0 + h + al - 0.06, 0]]; O.quad('madera', ...(s > 0 ? v : v.reverse()), viejo); O.quad('muroC', [s * (W / 2 - 0.4), y0 + h - 0.05, -s * -B], [s * (W / 2 - 0.4), y0 + h - 0.05, -s * B], [s * (W / 2 - 0.4), y0 + h + al, 0], [s * (W / 2 - 0.4), y0 + h + al, 0], lin(muro[i % 5])); } O.box('teja', 0, y0 + h + al - 0.04, 0, W, 0.2, 0.34, { bevel: 0.08 }); }); }; cuerpo(c.w, c.d, c.h + 0.4, 0); }); });
  // Puestos de comida y bebida junto a la fachada
  for (const [x, z, g, t] of [[42, 34, -0.8, 0xb8502e], [47.4, 15.5, -1.25, 0x4a6a78], [16, 43.6, 0.15, 0xc79a4a]]) { const y = suelo(x, z); O.at(x, y, z, g, () => { for (const s of [-1, 1]) for (const q of [-0.8, 0.8]) tubo(O, 'madera', [[s * 1.3, 0, q], [s * 1.3, q > 0 ? 2.1 : 2.4, q]], 0.045, 6, viejo); O.quad('trapo', [-1.5, 2.08, 1.1], [1.5, 2.08, 1.1], [1.5, 2.44, -0.9], [-1.5, 2.44, -0.9], lin(t)); O.box('madera', 0, 0.72, 0.5, 2.5, 0.09, 0.7, { color: roble, skip: '' }); for (const s of [-1, 1]) O.box('madera', s * 1.1, 0, 0.5, 0.1, 0.72, 0.6, { color: viejo }); for (let i = 0; i < 5; i++) O.box('trapo', -0.9 + i * 0.42, 0.81, 0.5, 0.3, 0.12, 0.34, { color: lin([0xc89a4a, 0x9a4a34, 0xb0a04a, 0xd8b070, 0x7a6a3a][i]), bevel: 0.05 }); for (let i = 0; i < 3; i++) A.pon('x_anfora', -0.8 + i * 0.44, 0, -0.5, i, 0.9); }); }
}

// ---------- más allá del tablero ----------
export function lejania(A, escena, mats, uT, U) {
  return afueras(escena, (O, Mm, F) => { Mm.fondoMar = F(0xffffff, { ...marDe(uT, U, true) }); Mm.fondoT = F(0xffffff, { strokes: 0.4, tone: 0.6, bump: 1, rough: 0.95, key: 'fondoTA', fragmentColor: '{ vec3 a=trama(.012), b=trama(.05); base*=.75+.45*a.g; float gr=smoothstep(.44,.66,b.g*.6+a.r*.5); base=mix(base,vec3(.22,.21,.10)*(.7+.6*b.r),gr*.6); }' }); Mm.fondoM = F(0xffffff, { strokes: 0.05, tone: 0.5, bump: 2, rough: 0.95, key: 'fondoMA', side: T.DoubleSide, fragmentColor: '{ vec3 a=trama(.006), b=trama(.021); float llano=normalize(vObjN).y, gr=smoothstep(.36,.58,b.g+.35*a.r-.12)*smoothstep(.35,.8,llano); vec3 ro=mix(vec3(.42,.32,.22),vec3(.62,.50,.36),a.g*.6+b.r*.5); base=mix(ro,vec3(.20,.21,.11)*(.7+.6*b.g),gr*.8); base=mix(base*.68,vec3(.46,.46,.47),.22); }' });
    const q = (m, a, b, c, d, y, col = 1) => O.quad(m, [a, y, d], [b, y, d], [b, y, c], [a, y, c], col), t = lin(0xb89a70); q('fondoT', X1, 260, -300, 118, 0.3, t); q('fondoT', -260, X0, -300, 118, 0.3, t); q('fondoT', X0, X1, Z1, 118, -0.45, t); q('fondoMar', -700, 700, 118, 700, -1.2); q('fondoT', -700, -260, -700, 118, 0.2, t); q('fondoT', 260, 700, -700, 118, 0.2, t); q('fondoT', -260, 260, -700, -300, 0.2, t);
    const monte = (cx, cz, rx, rz, al, f) => { const n = A.fino ? 60 : 28, m = A.fino ? 24 : 12; piel(O, 'fondoM', Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) * 2 - 1, v = (j / m) * 2 - 1, c = max(0, 1 - u * u) ** 0.8 * max(0, 1 - v * v) ** 0.7; return [cx + u * rx, al * c * (0.7 + 0.18 * sin(u * 5.1 + f) + 0.12 * sin(u * 12.3 + f * 2.1 + v * 2)) - 0.5, cz + v * rz]; })), lin(0x8a7650), { lado: -1 }); }; monte(-20, -128, 130, 80, 46, 1); monte(-190, 330, 120, 90, 90, 4); monte(170, 340, 130, 90, 110, 2); monte(240, -230, 120, 80, 44, 3); monte(-280, -200, 120, 100, 50, 5);
    const rn = A.rnd; for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, x = s * (72 + rn(0, 90)), z = rn(-60, 104), w = rn(7, 13), d = rn(6, 10), h = rn(3.6, 6.8); O.box('fondoV', x, 0, z, w, h, d, { color: lin([0xe0cda8, 0xd6bb92, 0xe6dac0][i % 3]), yaw: rn(-0.2, 0.2) }); O.box('fondoV', x, h, z, w + 0.5, 0.7, d + 0.5, { color: lin(0xa8664a), bevel: 0.6 }); }
    for (let i = 0; i < 16; i++) { const x = -56 + i * 7.6; O.box('fondoV', x, -0.45, 60 + 30 * ((i * 0.37) % 1), rn(6, 10), rn(3.4, 6), 8, { color: lin([0xe0cda8, 0xd6bb92, 0xe6dac0][i % 3]) }); }
  }, { ...mats, umbralLuz: 1.1, fuerzaLuz: 0 }, { borde: [X0, X1, Z0, Z1], alto: 40, dentro: [22, 46], choca: (x, y) => suave(0.4, 1.8, y) });
}
void floor; void hierro; void bronce; void soga; void barro; void tejaC; void BASE;
