// Taller al aire libre: lo que comparten las siete maquetas de 2026 (Torre Ciega, barrio bizantino, Catedral Vieja, galeras, Hospital de Marina, pecio y Santa Lucía).
// Suelo y peana, materiales de obra, piezas que se repiten, gestos, lejanía y sonidos de ambiente.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { Obra, linePath } from './obra.js';
import { peana } from './orden.js';
import { tubo } from './puerto-barcos.js';
import { lin, piel } from './batel-barcos.js';
import { maqueta, afueras, suave, vuelta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { materiales as deMinas } from './minas-obra.js';
import { moldes as matas } from './castillitos-obra.js';
import { agua as aguaMar } from './marmenor-obra.js';
import { pista, nivela, golpea, ruido, sopla, murmullo, azar } from './sonido.js';
const { sin, cos, abs, PI, max, min, round, floor, hypot, atan2, sqrt } = Math, H = PI / 2, TAU = 2 * PI, K = 1.634;
export const AZAR = 'float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }';
export const osc = (t, w, f = 0) => sin(t * w + f);

// ---------- materiales ----------
export function materiales(uT, U) {
  const c = (x) => new T.Color(x).multiplyScalar(K), M = (hex, op) => painted({ color: c(hex), strokes: 0.8, tone: 0.3, bump: 0.5, sombra2: true, ...op }), uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl;' + AZAR };
  // Hiladas de piedra con junta: a = largo, h = alto de la hilada
  const hiladas = (a, h, j, k = 0.3, junta = 'vec3(.42,.37,.29)') => `{ vec2 p=vPl/vec2(${a.toFixed(3)},${h.toFixed(3)}); float f=floor(p.y); p.x+=.5*mod(f,2.)+.25*azar(vec2(f,3.)); vec2 id=vec2(floor(p.x),f), q=fract(p), w=fwidth(p); float s=azar(id+7.), b=min(min(q.x,1.-q.x)*${a.toFixed(3)},min(q.y,1.-q.y)*${h.toFixed(3)}), g=max(w.x*${a.toFixed(3)},w.y*${h.toFixed(3)}), v=clamp(1.3-max(w.x,w.y)*1.3,0.,1.); base*=mix(1.,mix(${(1 - k).toFixed(2)},${(1 + k * 0.6).toFixed(2)},s),v); float ju=1.-smoothstep(${(j * 0.5).toFixed(4)},${(j * 1.4).toFixed(4)}+g,b); base=mix(base,${junta},ju*.6*v); gAlt-=.02*ju*v; }`;
  const m = { ...deMinas(uT),
    encalado: M(0xffffff, { strokes: 0.35, tone: 0.3, bump: 0.7, grime: 0.4, rough: 0.92, side: T.DoubleSide, key: 'encA', fragmentColor: '{ vec3 a=trama(.12), b=trama(.4); base*=.88+.18*a.r; base=mix(base,base*vec3(.84,.76,.64),smoothstep(.6,.76,a.g)*.55); gAlt+=.012*b.r; }' }),
    // Sillares, sillarejo y ladrillo: la medida va en metros sobre la propia cara (uv)
    sillar: M(0xffffff, { strokes: 0.5, tone: 0.4, bump: 0.9, grime: 0.4, rough: 0.92, side: T.DoubleSide, ...uvs, key: 'silA', fragmentColor: hiladas(0.95, 0.46, 0.02) }),
    sillarejo: M(0xffffff, { strokes: 0.7, tone: 0.5, bump: 1.2, grime: 0.5, rough: 0.95, side: T.DoubleSide, ...uvs, key: 'sijA', fragmentColor: hiladas(0.42, 0.21, 0.03, 0.42) }),
    mampuesto: M(0xffffff, { strokes: 0.7, tone: 0.5, bump: 1.2, grime: 0.45, rough: 0.95, side: T.DoubleSide, ...uvs, key: 'mamA', fragmentColor: '{ vec2 p=vPl/vec2(.34,.19); p.x+=.5*mod(floor(p.y),2.); vec2 i=floor(p), f=fract(p), id=i; float a=9., b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)), o=.5+.62*(vec2(azar(i+g),azar(i+g+17.3))-.5), r=abs(g+o-f)*vec2(1.,1.15); float d=mix(max(r.x,r.y),length(r),.45); if(d<a){ b=a; a=d; id=i+g; } else if(d<b) b=d; } float w=fwidth(p.x)+fwidth(p.y), k=clamp(1.5-w*1.1,0.,1.), j=1.-smoothstep(.02,.13+w,b-a), s=azar(id+3.); base*=mix(1.,.72+.46*s,k); base=mix(base,base*mix(vec3(1.08,.96,.82),vec3(.92,.98,1.02),azar(id+9.)),.6*k); base=mix(base,vec3(.50,.43,.33)*(.8+.4*trama(.5).r),j*.62*k); gAlt+=.03*smoothstep(0.,.25,b-a)*k; }' }),
    ladrillo: M(0xffffff, { strokes: 0.8, tone: 0.4, bump: 0.7, grime: 0.4, rough: 0.92, side: T.DoubleSide, ...uvs, key: 'ladA', fragmentColor: hiladas(0.28, 0.07, 0.014, 0.34, 'vec3(.62,.55,.45)') }),
    empedrado: M(0xffffff, { strokes: 0.6, tone: 0.5, bump: 1.3, grime: 0.3, rough: 0.92, side: T.DoubleSide, ...uvs, key: 'empA', fragmentColor: '{ vec2 p=vPl*1.45, i=floor(p), f=fract(p); float a=9., b=9.; vec2 id=i; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)), o=vec2(azar(i+g),azar(i+g+17.3)); float d=length(g+.15+.7*o-f); if(d<a){ b=a; a=d; id=i+g; } else if(d<b) b=d; } float w=fwidth(p.x)+fwidth(p.y), k=clamp(1.5-w*1.2,0.,1.), j=1.-smoothstep(.03,.12+w,b-a); base*=mix(1.,.74+.5*azar(id+3.),k); base=mix(base,vec3(.32,.26,.19),j*.7*k); gAlt+=.045*smoothstep(0.,.3,b-a)*k; }' }),
    // Reticulado: piedrecitas en rombo de unos 10 cm, con la junta clara
    reticulado: M(0xffffff, { strokes: 1.2, tone: 0.45, bump: 0.9, grime: 0.35, rough: 0.94, side: T.DoubleSide, ...uvs, key: 'retA', fragmentColor: '{ vec2 q=vec2(vPl.x+vPl.y,vPl.x-vPl.y)/.148, i=floor(q), f=abs(fract(q)-.5); float w=max(fwidth(q.x),fwidth(q.y)), k=clamp(1.4-w*1.5,0.,1.), s=azar(i), e=max(f.x,f.y); vec3 p=mix(vec3(.17,.135,.12),vec3(.34,.28,.24),s)*(.8+.4*trama(.9).g); float j=smoothstep(.415-w*.6,.47+w*.4,e); vec3 z=mix(p,vec3(.50,.43,.33),j); base*=mix(vec3(.30,.25,.21),z,k)*1.05; gAlt+=.022*(1.-smoothstep(.2,.45,e))*k; }' }),
    barro: M(0xffffff, { strokes: 1.2, tone: 0.35, bump: 0.6, grime: 0.3, rough: 0.88, side: T.DoubleSide }), cuerda: M(0xffffff, { strokes: 1.4, tone: 0.4, bump: 0.6, rough: 0.95 }), bronce: M(0xffffff, { rough: 0.38, metal: 0.55, tone: 0.3, env: 1.5 }), oro: M(0xffffff, { rough: 0.28, metal: 0.7, tone: 0.2, env: 1.8 }), palo: M(0xffffff, { strokes: 1.2, tone: 0.45, bump: 0.8, rough: 0.8 }), tabla: M(0xffffff, { strokes: 1.1, tone: 0.45, bump: 1, grime: 0.35, rough: 0.82, side: T.DoubleSide, ...uvs, key: 'tabA', fragmentColor: '{ float n=floor(vPl.x/.17), f=fract(vPl.x/.17), g=fwidth(vPl.x)/.17, k=clamp(.4/max(g,.01),0.,1.); base*=mix(1.,mix(.74,1.16,azar(vec2(n,7.))),k)*(.8+.38*trama(.8).g); float j=(1.-smoothstep(.03,.1+g,min(f,1.-f)))*k; base*=1.-.68*j; gAlt-=.014*j; }' }),
    tejaA: M(0xffffff, { strokes: 0.8, tone: 0.5, bump: 1.2, grime: 0.45, rough: 0.9, side: T.DoubleSide, ...uvs, key: 'tejA', fragmentColor: '{ float g=fwidth(vPl.x)/.24, k=clamp(.45/max(g,.01),0.,1.), u=fract(vPl.x/.24)-.5, v=fract(vPl.y/.38), n=azar(vec2(floor(vPl.x/.24),floor(vPl.y/.38))); base*=mix(.86,(.66+.58*n)*(1.1-1.9*max(0.,abs(u)-.2)),k); base*=1.-.42*smoothstep(.14,0.,v)*k; gAlt+=.05*cos(u*6.28)*k; }' }),
    pizarra: M(0xffffff, { strokes: 0.8, tone: 0.5, bump: 0.9, grime: 0.3, rough: 0.7, side: T.DoubleSide, ...uvs, key: 'pizA', fragmentColor: hiladas(0.32, 0.2, 0.012, 0.35, 'vec3(.12,.13,.14)') }),
    tallaCipres: M(0x434f2c, { strokes: 0.8, tone: 0.95, bump: 1.4 }), tallaOlivo: M(0x7d8a4d, { strokes: 0.8, tone: 0.95, bump: 1.4 }),
    estuco2: M(0xffffff, { strokes: 0.4, tone: 0.35, bump: 0.6, grime: 0.45, rough: 0.9, side: T.DoubleSide }), barroB: M(0xffffff, { strokes: 0.8, tone: 0.2, bump: 0.2, rough: 0.35, env: 1.2, side: T.DoubleSide }),
    vidrioU: Object.assign(M(0xffffff, { rough: 0.08, tone: 0.1, bump: 0, env: 2.2, side: T.DoubleSide, key: 'vidU', fragmentColor: 'diffuseColor.a=.5;' }), { transparent: true, depthWrite: false }),
    ventana: M(0x2b3034, { rough: 0.16, tone: 0.1, bump: 0, env: 1.6 }), negro: M(0x14110f, { rough: 0.95 }), papel: M(0xffffff, { rough: 0.85, tone: 0.15, side: T.DoubleSide }),
    red: M(0xffffff, { strokes: 1.4, tone: 0.5, bump: 1.2, rough: 0.95, side: T.DoubleSide, ...uvs, key: 'redA', fragmentColor: '{ vec2 q=mat2(.707,.707,-.707,.707)*vPl/.09, f=abs(fract(q)-.5), g=fwidth(q); float w=max(f.x,f.y); if(max(g.x,g.y)<.5&&w<.41-g.x*.5) discard; }' }),
    velaA: M(0xffffff, { strokes: 0.45, tone: 0.18, bump: 0.35, grime: 0.15, rough: 0.82, side: T.DoubleSide, ...uvs, key: 'velA', fragmentColor: '{ float g=fwidth(vPl.x)/.62, j=(1.-smoothstep(.0,.025+g,abs(fract(vPl.x/.62)-.5)))*clamp(.4/max(g,.01),0.,1.); base*=1.-.2*j; gEmi+=base*vec3(1.,.93,.78)*.14; }' }),
    // La ropa y las banderas ondean desde uv.y = 0
    ondea: M(0xffffff, { strokes: 1.2, tone: 0.22, bump: 0.5, rough: 0.85, side: T.DoubleSide, uniforms: { uT }, key: 'ondA', vertexHead: 'uniform float uT;', vertexBody: '{ float w=smoothstep(0.,1.4,uv.y)*.13; vec3 q=transformed; transformed.x+=w*sin(uT*2.3+q.z*1.9+q.y*1.3); transformed.z+=w*sin(uT*1.9+q.x*2.1+q.y); }' }),
  };
  if (U) { U.uT = uT; U.uTapa ||= { value: 0 }; U.uEsp ||= { value: null }; U.uEspM ||= { value: null }; m.mar = Object.assign(painted(aguaMar(U)), { transparent: true, depthWrite: false, side: T.DoubleSide }); m.corteMar = Object.assign(M(0x3f8a8c, { rough: 0.12, tone: 0.05, bump: 0, env: 0.7, key: 'corMA', fragmentColor: 'base*=mix(.4,1.,smoothstep(-6.,0.,vObj.y)); diffuseColor.a=mix(.8,.5,smoothstep(-5.,0.,vObj.y));' }), { transparent: true, depthWrite: false, side: T.DoubleSide }); }
  return m;
}
// Suelo pintado por la propia obra: el color de cada vértice manda. seca: cuánta hierba seca asoma
export const campo = (uT, clave, extra = '', op = {}) => painted({ color: new T.Color(0xffffff).multiplyScalar(K), strokes: 0.35, tone: 0.6, bump: 1.7, grime: 0.2, rough: 0.96, side: T.DoubleSide, uniforms: { uT, ...(op.uniforms || {}) }, key: 'cam' + clave, fragmentHead: 'uniform float uT;' + AZAR + (op.head || ''), fragmentColor: `{ vec3 a=trama(.045), b=trama(.21), d=trama(.8); float ll=normalize(vObjN).y; base*=mix(.8,1.14,a.b)*(.84+.32*d.r); ${extra} base=mix(base,vec3(.50,.44,.36)*(.7+.6*b.r),smoothstep(.78,.5,ll)*.6); gAlt+=.015*d.g; }` });
export const HIERBA = (k = 0.6) => `{ float h=smoothstep(.48,.64,a.g*.55+b.g*.45)*smoothstep(.55,.85,ll); base=mix(base,mix(vec3(.21,.20,.10),vec3(.36,.31,.16),b.b)*(.75+.5*d.r),h*${k.toFixed(2)}); }`;

// ---------- tablero ----------
// b = [x0, x1, z0, z1]; alt(x, z); color(x, z) → Color; hoyo(x, z) → true donde no hay suelo
export function suelo(A, [x0, x1, z0, z1], alt, { mat = 'campo', paso = 0.5, color = () => 1, hoyo } = {}) {
  const { O, nivel } = A, p = paso * { alta: 1, media: 1.25, ligera: 2 }[nivel], n = round((x1 - x0) / p), m = round((z1 - z0) / p), l = O.lot(mat), id = [], e = 0.15;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * j) / m, y = alt(x, z), c = color(x, z); id.push(O.vert(l, x, y, z, (alt(x - e, z) - alt(x + e, z)) / (2 * e), 1, (alt(x, z - e) - alt(x, z + e)) / (2 * e), c === 1 ? new T.Color(1, 1, 1) : c, 1, x, z)); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n, z = z0 + ((z1 - z0) * (j + 0.5)) / m; if (hoyo?.(x, z)) continue; const a = id[j * (n + 1) + i], b = a + 1, d = a + n + 1, f = d + 1; l.i.push(a, d, f, a, f, b); }
}
export const tablero = (A, contorno, alt, BASE) => A.O.at(0, BASE + 1.5, 0, 0, () => peana(A.O, contorno, (x, z) => alt(x, z) - BASE - 1.5, { fondo: -1.5 }));
export const rectangulo = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// Lámina de mar sobre el tablero y su corte en los bordes
export function mar(A, [x0, x1, z0, z1], alt, contorno, { paso = 1.5, hondo = 6, y = 0 } = {}) {
  const { O } = A, l = O.lot('mar'), nx = round((x1 - x0) / paso), nz = round((z1 - z0) / paso), id = [], c = new T.Color();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz; c.setRGB(min(1, max(0, y - alt(x, z)) / hondo) * K, 1, 1); id.push(O.vert(l, x, y, z, 0, 1, 0, c, 1, x, z)); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / nx, z = z0 + ((z1 - z0) * (j + 0.5)) / nz, q = paso * 0.8; if (min(alt(x, z), alt(x - q, z), alt(x + q, z), alt(x, z + q), alt(x, z - q)) > y + 0.02) continue; const a = id[j * (nx + 1) + i], b = a + 1, d = a + nx + 1, e = d + 1; l.i.push(a, d, e, a, e, b); }
  contorno.forEach((p, i) => { const q = contorno[(i + 1) % contorno.length], n = round(hypot(q[0] - p[0], q[1] - p[1]) / 0.75); for (let k = 0; k < n; k++) { const a = p.map((v, e) => v + ((q[e] - v) * k) / n), b = p.map((v, e) => v + ((q[e] - v) * (k + 1)) / n), ya = min(y, alt(...a)), yb = min(y, alt(...b)); if (ya > y - 0.02 && yb > y - 0.02) continue; O.quad('corteMar', [a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]); } });
}

// ---------- piezas que se repiten ----------
export function moldes(A) {
  matas(A); const { fino } = A;
  A.molde('x_piedra', (O) => { const n = fino ? 7 : 5, P = (i, j) => { const a = (i / n) * TAU, r = [0.06, 0.12, 0.1, 0.02][j] * (1 + 0.24 * sin(3 * a + j)); return [r * cos(a), [0, 0.03, 0.09, 0.12][j], r * 0.8 * sin(a)]; }; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) O.quad('x', P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1), lin(0xa5967c, 0.85 + 0.06 * (i % 4))); });
  A.molde('x_flor', (O) => { const n = fino ? 26 : 10; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.12 * sqrt(i / n), x = r * cos(a), z = r * sin(a), h = 0.16 + 0.12 * abs(sin(i * 3.1)), w = 0.008; O.quad('x', [x - w, 0, z], [x + w, 0, z], [x * 1.4 + w, h, z * 1.4], [x * 1.4 - w, h, z * 1.4], lin(0x6d7a3c)); if (i % 2) O.lathe('x', x * 1.4, h, z * 1.4, [[0.004, -0.01], [0.026, 0.006], [0, 0.014]], 5, { color: lin([0xb8322a, 0xd8b23c, 0xe6dfd0, 0x7a4a80][i % 4]) }); } });
  // Ánfora de cuerpo largo y ollas de barro
  const anf = (p, asas, c) => (O) => { O.lathe('x', 0, 0, 0, p, fino ? 16 : 9, { color: lin(c) }); for (const s of [-1, 1]) tubo(O, 'x', asas.map(([r, y]) => [s * r, y, 0]), 0.016, 5, lin(c, 0.92)); };
  A.molde('x_anforaL', anf([[0.02, 0], [0.035, 0.1], [0.12, 0.25], [0.15, 0.5], [0.145, 0.85], [0.12, 0.98], [0.055, 1.05], [0.06, 1.16], [0.075, 1.18], [0.05, 1.18]], [[0.055, 1.12], [0.11, 1.08], [0.115, 0.96]], 0xbf7a52)); // norteafricana
  A.molde('x_anforaR', anf([[0.0, 0], [0.1, 0.03], [0.19, 0.18], [0.21, 0.32], [0.18, 0.46], [0.07, 0.54], [0.06, 0.62], [0.075, 0.64], [0.05, 0.64]], [[0.06, 0.6], [0.14, 0.58], [0.165, 0.46]], 0xd0b088)); // globular oriental
  A.molde('x_olla', (O) => { O.lathe('x', 0, 0, 0, [[0.07, 0], [0.13, 0.05], [0.155, 0.13], [0.13, 0.21], [0.1, 0.235], [0.125, 0.27], [0.1, 0.262]], fino ? 16 : 9, { color: lin(0x8a5a40) }); });
  A.molde('x_jarra', (O) => { O.lathe('x', 0, 0, 0, [[0.05, 0], [0.085, 0.06], [0.1, 0.13], [0.07, 0.22], [0.038, 0.27], [0.036, 0.33], [0.052, 0.36], [0.03, 0.35]], fino ? 14 : 8, { color: lin(0xb87a52) }); tubo(O, 'x', [[0.036, 0.33, 0], [0.09, 0.3, 0], [0.095, 0.2, 0]], 0.01, 5, lin(0xb87a52, 0.9)); });
  A.molde('x_tinaja', (O) => O.lathe('x', 0, 0, 0, [[0.16, 0], [0.28, 0.2], [0.36, 0.5], [0.33, 0.82], [0.22, 1.0], [0.25, 1.06], [0.21, 1.05]], fino ? 18 : 10, { color: lin(0xb07850) }));
  A.molde('x_cestoA', (O) => { const p = [[0.1, 0], [0.15, 0.06], [0.18, 0.15], [0.19, 0.22], [0.17, 0.22], [0.12, 0.05], [0, 0.05]]; for (let i = 0; i + 1 < p.length; i++) O.lathe('x', 0, 0, 0, [p[i], p[i + 1]], fino ? 14 : 8, { color: lin(i % 2 ? 0x8f7641 : 0xa88d55) }); });
  A.molde('x_saco2', (O) => O.lathe('x', 0, 0, 0, [[0.17, 0], [0.25, 0.1], [0.26, 0.35], [0.2, 0.55], [0.07, 0.63], [0.1, 0.7], [0, 0.72]], fino ? 12 : 7, { color: lin(0xb9a27c) }));
  A.molde('x_tonel', (O) => { O.lathe('x', 0, 0, 0, [[0, 0], [0.25, 0], [0.31, 0.22], [0.33, 0.42], [0.31, 0.62], [0.25, 0.84], [0.23, 0.84], [0.23, 0.81], [0, 0.81]], fino ? 18 : 9, { color: lin(0x8f6a44) }); for (const [y, r] of [[0.08, 0.285], [0.26, 0.325], [0.55, 0.327], [0.74, 0.288]]) O.lathe('x', 0, y, 0, [[r, 0], [r, 0.045]], fino ? 18 : 9, { color: lin(0x3f3a35) }); });
  A.molde('x_caja', (O) => { O.box('x', 0, 0, 0, 0.62, 0.42, 0.44, { color: lin(0xa07b50), bevel: 0.01 }); for (const s of [-1, 1]) { O.box('x', s * 0.27, 0, 0, 0.07, 0.43, 0.46, { color: lin(0x7e5e3c), skip: '' }); } });
  A.molde('x_bala', (O) => O.lathe('x', 0, 0, 0, [[0, 0], [0.06, 0.015], [0.085, 0.06], [0.085, 0.09], [0.05, 0.145], [0, 0.16]], fino ? 10 : 6, { color: lin(0x2c2c2e) }));
}
export const PIEZAS = { olivo: { mat: 'tallaOlivo', lim: [18, 62], radio: 4 }, cipres: { mat: 'tallaCipres', lim: [18, 62], radio: 6 }, x_mata: { mat: 'hoja', lim: [], radio: 0.8, sombra: false }, x_lentisco: { mat: 'hoja', lim: [], radio: 1 }, x_flor: { mat: 'hoja', lim: [], radio: 0.4, sombra: false }, x_roca: { mat: 'canto', lim: [], radio: 1.2 }, x_mojon: { mat: 'canto', lim: [], radio: 0.7 }, x_piedra: { mat: 'canto', lim: [], radio: 0.4, sombra: false }, ...Object.fromEntries(['anforaL', 'anforaR', 'olla', 'jarra', 'tinaja', 'cestoA', 'saco2', 'tonel', 'caja', 'bala'].map((k) => ['x_' + k, { mat: 'libre', lim: [], radio: 0.8 }])) };
// Reparte matas y piedras donde libre(x, z) lo permite
export function siembra(A, [x0, x1, z0, z1], alt, libre, { matas: n = 400, piedras: q = 120, flores = 0, lentisco = 5 } = {}) {
  const { rnd, det } = A, en = (k, fn) => { for (let i = 0; i < k * det; i++) { const x = rnd(x0 + 0.5, x1 - 0.5), z = rnd(z0 + 0.5, z1 - 0.5), y = alt(x, z); if (libre(x, z, y)) fn(x, y, z, i); } };
  en(n, (x, y, z, i) => { const t = i % lentisco, s = rnd(0.35, 0.8); A.pon(t ? 'x_mata' : 'x_lentisco', x, y - 0.05, z, rnd(0, 6), s, t ? s : s * 0.75, s); }); en(q, (x, y, z, i) => (i % 9 ? A.pon('x_piedra', x, y - 0.03, z, rnd(0, 6), rnd(0.6, 2)) : A.pon('x_roca', x, y - 0.14, z, rnd(0, 6), rnd(0.3, 0.8)))); if (flores) en(flores, (x, y, z) => A.pon('x_flor', x, y - 0.02, z, rnd(0, 6), rnd(0.8, 1.4)));
}

// ---------- construcción ----------
// Muro recto de a a b con huecos [desde, hasta, alto0, alto1, arco?]; la uv va en metros para que casen las hiladas
export function muro(O, mat, [ax, az], [bx, bz], y0, y1, g, { color = 1, huecos = [], jamba = mat, remate, v0 = 0 } = {}) {
  const L = hypot(bx - ax, bz - az), yaw = atan2(-(bz - az), bx - ax), h = y1 - y0; O.at(ax, y0, az, yaw, () => {
    const cara = (s) => { const Z = (s * g) / 2, q = (u0, u1, v0, v1) => { if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3) return; const P = s > 0 ? [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] : [[u1, v0], [u0, v0], [u0, v1], [u1, v1]]; O.quad(mat, ...P.map(([u, v]) => [u, v, Z]), color, 1, P.map(([u, v]) => [u, v + v0])); }; let u = 0; for (const [a, b, c, d, arco] of huecos) { q(u, a, 0, h); q(a, b, 0, c); if (!arco) q(a, b, d, h); else { const r = (b - a) / 2, m = (a + b) / 2, n = 10; for (let i = 0; i < n; i++) { const e = PI - (PI * i) / n, f = PI - (PI * (i + 1)) / n, x0 = m + r * cos(e), x1 = m + r * cos(f), w0 = d - r + r * sin(e), w1 = d - r + r * sin(f), P = s > 0 ? [[x0, w0], [x1, w1], [x1, h], [x0, h]] : [[x1, w1], [x0, w0], [x0, h], [x1, h]]; O.quad(mat, ...P.map(([x, v]) => [x, v, Z]), color, 1, P); if (s > 0) O.quad(jamba, [x0, w0, -Z], [x1, w1, -Z], [x1, w1, Z], [x0, w0, Z], color, 0.75); } } u = b; } q(u, L, 0, h); };
    cara(1); cara(-1); const Z = g / 2; for (const [a, b, c, d, arco] of huecos) { const e = arco ? d - (b - a) / 2 : d; O.quad(jamba, [a, c, Z], [a, c, -Z], [a, e, -Z], [a, e, Z], color, 0.8); O.quad(jamba, [b, c, -Z], [b, c, Z], [b, e, Z], [b, e, -Z], color, 0.8); if (!arco && d < h - 1e-3) O.quad(jamba, [a, d, -Z], [b, d, -Z], [b, d, Z], [a, d, Z], color, 0.6); if (c > 0) O.quad(jamba, [a, c, Z], [b, c, Z], [b, c, -Z], [a, c, -Z], color, 0.95); }
    { let u = 0; for (const [a, b] of [...huecos.filter((q) => q[3] >= h - 1e-3), [L, L]]) { if (a - u > 1e-3) O.quad(mat, [u, h, Z], [a, h, Z], [a, h, -Z], [u, h, -Z], color, 1, [[u, 0], [a, 0], [a, g], [u, g]]); u = b; } } O.quad(mat, [0, 0, -Z], [0, 0, Z], [0, h, Z], [0, h, -Z], color); O.quad(mat, [L, 0, Z], [L, 0, -Z], [L, h, -Z], [L, h, Z], color); if (remate) O.box(remate.mat || mat, L / 2, h, 0, L + 2 * (remate.sale ?? 0.06), remate.h ?? 0.1, g + 2 * (remate.sale ?? 0.06), { color: remate.color || color, skip: '' });
  });
}
// Faldón de teja: alero (y0, z0) → cumbrera (y1, z1), con canto y forro
export function faldon(O, x0, x1, y0, z0, y1, z1, { color = 1, mat = 'tejaA', g = 0.12 } = {}) {
  const L = hypot(y1 - y0, z1 - z0), P = z0 > z1 ? [[x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]] : [[x1, y0, z0], [x0, y0, z0], [x0, y1, z1], [x1, y1, z1]], u = P.map((p, i) => [p[0], i < 2 ? 0 : L]); O.quad(mat, ...P, color, 1, u); const Q = P.map(([x, y, z]) => [x, y - g, z]); O.quad('madera', Q[1], Q[0], Q[3], Q[2], lin(0x6d5238), 0.7); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; O.quad('barro', Q[i], Q[j], P[j], P[i], lin(0x9c6a48), 0.9); }
}
export const cilindro = (O, mat, x, y, z, r, h, op) => O.lathe(mat, x, y, z, [[r, 0], [r, h], [0, h]], op?.n || 14, op);
export const viga = (O, a, b, r = 0.07, color = lin(0x85694d), mat = 'palo', n = 7) => tubo(O, mat, [a, b], r, n, color);
// Carro de dos ruedas con el fondo a 0,75 m; tira hacia +z
export function carro(O, { largo = 2.1, ancho = 1.15, r = 0.55, radios = 0, color = lin(0x94704a) } = {}) {
  const e = 0.75; O.box('tabla', 0, e, 0, ancho, 0.07, largo, { color, skip: '' }); for (const s of [-1, 1]) { O.box('tabla', s * (ancho / 2 - 0.03), e + 0.07, 0, 0.05, 0.34, largo, { color, skip: '' }); tubo(O, 'palo', [[s * 0.42, e, -largo / 2], [s * 0.4, e, largo / 2 + 1.7]], 0.04, 6, color); const X = s * (ancho / 2 + 0.12), n = 18, w = 0.045; const aro = (a, b, c) => { for (let i = 0; i < n; i++) { const u = (i / n) * TAU, v = ((i + 1) / n) * TAU, P = (t, q, d) => [X + d, r + q * cos(t), q * sin(t)]; O.quad('palo', P(u, a, w), P(u, b, w), P(v, b, w), P(v, a, w), c); O.quad('palo', P(v, a, -w), P(v, b, -w), P(u, b, -w), P(u, a, -w), c); O.quad('palo', P(u, b, -w), P(v, b, -w), P(v, b, w), P(u, b, w), lin(0x54402c)); if (a) O.quad('palo', P(v, a, -w), P(u, a, -w), P(u, a, w), P(v, a, w), c); } }; if (radios) { aro(r - 0.09, r, color); aro(0, 0.11, color); for (let i = 0; i < radios; i++) { const u = (i / radios) * TAU; tubo(O, 'palo', [[X, r + 0.08 * cos(u), 0.08 * sin(u)], [X, r + (r - 0.06) * cos(u), (r - 0.06) * sin(u)]], 0.022, 5, color); } } else aro(0, r, color); } tubo(O, 'palo', [[-ancho / 2 - 0.2, r, 0], [ancho / 2 + 0.2, r, 0]], 0.05, 6, lin(0x54402c));
}
// Barca varada o a flote: filas de cuadernas, con bancos
export function barca(O, { L = 5, B = 1.7, h = 0.7, color = lin(0x8a6a48), dentro = lin(0xa98a62), franja, mat = 'palo', bancos = 3 } = {}) {
  const n = 18, m = 8, F = (i, j, g = 0) => { const t = (i / n) * 2 - 1, w = (B / 2 - g) * (1 - abs(t) ** 2.4) + 0.03, a = (j / m) * PI - H, y = h * (1 + 0.35 * t * t) * (1 - cos(a) ** 0.7 * (1 - g * 0.5)) + g * 0.6; return [w * sin(a) * (0.82 + 0.18 * abs(sin(a))), y, (L / 2 - g) * t]; }, fuera = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => F(i, j))), den = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => F(i, j, 0.05))); piel(O, mat, fuera, color, { lado: -1 }); piel(O, mat, den, dentro, { lado: 1 }); if (franja) piel(O, mat, fuera.map((f) => [f[0], f[1]].map(([x, y, z]) => [x * 1.012, y, z])), franja, { lado: -1 });
  for (const s of [0, m]) tubo(O, mat, fuera.map((f, i) => [f[s][0], f[s][1] + 0.01, f[s][2]]), 0.04, 5, franja || lin(0x5a4430)); for (let k = 0; k < bancos; k++) { const t = ((k + 1) / (bancos + 1)) * 2 - 1; O.box(mat, 0, h * 0.62, (L / 2) * t * 0.9, B * (1 - abs(t) ** 2.4) * 0.94, 0.05, 0.24, { color: dentro, skip: '' }); } tubo(O, mat, [[0, h * 1.36, L / 2 - 0.02], [0, h * 1.62, L / 2 + 0.04]], 0.05, 6, color);
}

// ---------- gente ----------
export const PIEL = [0xc08458, 0xb0764c, 0xcb9268, 0x9c6240, 0xd2a07a, 0xdcb08c], PELO = [0x1c1614, 0x2a1c14, 0x18130f, 0x4a3424, 0x5a4a3c];
// Reparte colores: viste(k, i) → {tela, manto, orla}
export const tonos = (viste) => { let n = 0; return (k) => { const i = n++; return { piel: PIEL[(i * 5) % 6], pelo: /viej|ancian|abuel|mayor/.test(k) ? 0xb8b2a6 : PELO[(i * 3) % 5], mujer: /senora|dama|matrona|velada|nina/.test(k), ...viste(k, i), opciones: { seda: 0.03 } }; }; };
const sube = (t, f, T0) => { const u = (((t / T0 + f) % 1) + 1) % 1; return u < 0.72 ? suave(0.1, 0.72, u) : 1 - suave(0.72, 0.84, u); };
export const alza = sube; // 1 arriba, 0 en el golpe
export const gestos = {
  quieto: (f, k = 1) => (a, t) => { a.anda(0, 0); a.gira('torso', 0.02 + 0.015 * osc(t, 1.3, f), 0.05 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.05 + 0.04 * osc(t, 0.5, f), 0.22 * k * osc(t, 0.31, f * 2), 0); },
  reza: (f) => (a, t) => { a.anda(0, 0); a.gira('torso', 0.07 + 0.012 * osc(t, 1.2, f), 0.02 * osc(t, 0.3, f), 0); a.gira('cabeza', 0.24 + 0.03 * osc(t, 0.4, f), 0.05 * osc(t, 0.23, f), 0); },
  habla: (f) => (a, t) => { const e = 0.5 + 0.5 * osc(t, 0.37, f); a.anda(0, 0); a.gira('torso', 0.03, 0.08 * osc(t, 0.6, f), 0); a.gira('cabeza', 0.03 + 0.06 * osc(t, 2.1, f) * e, 0.18 * osc(t, 0.5, f), 0); a.gira('brazoD', -0.16 * e * (0.5 + 0.5 * osc(t, 1.7, f)), 0, 0); a.gira('antebrazoD', -0.35 * e * (0.5 + 0.5 * osc(t, 2.3, f)), 0.12 * osc(t, 1.4, f), 0); },
  maza: (f, T0 = 1.5) => (a, t) => { const u = sube(t, f, T0); a.gira('torso', 0.04 - 0.05 * u, 0, 0); a.gira('brazoD', 0.4 - 0.7 * u, 0, 0); a.gira('antebrazoD', 0.2 - 0.35 * u, 0, 0); a.gira('cabeza', 0.12, 0.08 * osc(t, 0.3, f * 7), 0); },
  manos: (f, w = 1.6) => (a, t) => { a.gira('torso', 0.05 + 0.04 * osc(t, 0.7, f), 0.07 * osc(t, 0.5, f), 0); a.gira('brazoI', 0.1 * osc(t, w, f), 0.08 * osc(t, w * 0.5, f), 0); a.gira('brazoD', 0.12 * osc(t, w, f + 2), 0, 0); a.gira('antebrazoD', 0.12 * osc(t, w * 1.3, f), 0, 0); a.gira('cabeza', 0.14, 0.12 * osc(t, 0.4, f), 0); },
  tira: (f, w = 1.9, k = 1) => (a, t) => { const u = osc(t, w, f); a.anda(0, 0); a.gira('torso', 0.12 + 0.12 * k * u, 0, 0); a.gira('brazoI', -0.3 * k * u, 0, 0); a.gira('brazoD', 0.3 * k * u, 0, 0); a.gira('cabeza', 0.02, 0.08 * osc(t, 0.3, f), 0); },
  carga: (f) => (a, t) => { a.anda(0, 0); a.gira('torso', 0.04 + 0.012 * osc(t, 1.4, f), 0.03 * osc(t, 0.4, f), 0); a.gira('cabeza', 0.04, 0.16 * osc(t, 0.35, f), 0); },
  bestia: (f) => (a, t) => { a.gira('cabeza', 0.12 + 0.12 * osc(t, 0.4, f), 0.16 * osc(t, 0.33, f * 2), 0); a.gira('torso', 0, 0.01 * osc(t, 0.7, f), 0); },
};
// pon(talla, x, z, giro, gesto, {y, s}); anda(talla, camino, v, s0). alt: suelo que se pisa
export function gentio(X, viste, alt) {
  const { E, nivel } = X, vivo = nivel !== 'ligera', tono = tonos(viste); let n = 0;
  return { tono, pon: (k, x, z, g, fn, { y, s = 1 } = {}) => { n++; const Y = y ?? alt(x, z), f = typeof fn === 'function' ? fn : gestos[fn || (/burro|perro|toro/.test(k) ? 'bestia' : 'quieto')](n * 1.7); return vivo || typeof fn === 'function' ? E.entra(k, tono(k), f, [x, Y, z, g], s) : E.pon(k, x, Y, z, g, { fijo: 0.2, c: tono(k) }); },
    fin: () => E.reparte((k, a) => a.c || tono(k)),
    anda: (k, camino, v, s0, op = {}) => E.caminar(k, tono(k), camino, v, s0, { brazos: 0.8, ...op }) };
}
// Recostado en un lecho o banco de altura alto (tallas w_f_comensal*)
export const reclina = (X, k, colores, x, y, z, yaw, f, bebe = 0) => { const L = 0.93 * sin(0.62), a = X.E.entra(k, colores, (a, t) => { a.gira('torso', 0.02 * osc(t, 0.7, f), 0.07 * osc(t, 0.33, f), 0.02 * osc(t, 0.5, f)); a.gira('cabeza', 0.05 * osc(t, 0.6, f), 0.28 * osc(t, 0.29, f), 0.32 + 0.05 * osc(t, 0.4, f)); const s = suave(0.55, 0.95, osc(t, 0.42, f)); a.gira('brazoD', -(bebe ? 0.5 : 0.18) * s, 0, 0); a.gira('antebrazoD', -(bebe ? 0.7 : 0.12) * s, 0, 0); }, null); a.g.position.set(x - L * cos(yaw), y - 0.93 * cos(0.62), z + L * sin(yaw)); a.g.rotation.set(0, yaw, -0.62); return a; };
// Camino cerrado que pisa el terreno
export const ronda = (pts, alt, radio = 3) => { const v = vuelta(pts, radio); return { L: v.L, en: (s, d) => { const r = v.en(s, d); d.y = alt(d.x, d.z); return r; } }; };
export const grupo = (mats, donde, fn) => { const O = new Obra(), g = new T.Group(); fn(O); O.meshes(mats, g); donde.add(g); return g; };

// ---------- más allá del tablero ----------
// montes: [x, z, rx, rz, alto, semilla]; llano(O, M): lo demás; y: nivel del suelo de alrededor
export function lejania(A, escena, mats, { borde, alto = 26, dentro = [14, 30], montes = [], y = -0.3, tierra = 0xb39a72, dibuja, llano = true, niebla = 0.36, choca }) {
  const [X0, X1, Z0, Z1] = borde; return afueras(escena, (O, M, Fo) => {
    M.fondoT = Fo(0xffffff, { strokes: 0.1, tone: 0.5, bump: 1.2, rough: 0.95, side: T.DoubleSide, key: 'fonTA', fragmentColor: '{ vec3 a=trama(.012), b=trama(.05); base*=.75+.4*a.r; { vec3 e=trama(.004); base*=.8+.45*e.g; base=mix(base,vec3(.33,.29,.15),smoothstep(.5,.64,e.b*.6+b.g*.4)*.5); } base=mix(base,vec3(.50,.54,.57),.5*smoothstep(110.,520.,length(vObj.xz))); }' });
    M.fondoM = Fo(0xffffff, { strokes: 0.05, tone: 0.5, bump: 3, rough: 0.95, key: 'fonMA' + niebla, side: T.DoubleSide, fragmentColor: `{ vec3 a=trama(.006), b=trama(.021), d=trama(.075); float ll=normalize(vObjN).y, gr=smoothstep(.36,.58,b.g+.35*a.r-.12)*smoothstep(.35,.8,ll); vec3 ro=mix(vec3(.36,.24,.14),vec3(.60,.44,.27),a.g*.6+b.r*.5)*(.65+.6*d.r); base=mix(ro,vec3(.20,.20,.11)*(.6+.8*d.g),gr*.8); base=mix(base*.8,vec3(.48,.55,.61),${niebla.toFixed(2)}*smoothstep(90.,480.,length(vObj.xz))); }` });
    const L = 620, q = (a, b, c, d) => O.quad('fondoT', [a, y, d], [b, y, d], [b, y, c], [a, y, c], lin(tierra)); if (llano) { q(-L, X0 - 0.02, -L, L); q(X1 + 0.02, L, -L, L); q(X0 - 0.02, X1 + 0.02, -L, Z0 - 0.02); q(X0 - 0.02, X1 + 0.02, Z1 + 0.02, L); }
    for (const [cx, cz, rx, rz, h, f] of montes) { const n = A.fino ? 60 : 28, m = A.fino ? 26 : 12, al = (u, v) => { const c = max(0, 1 - u * u) ** 0.8 * max(0, 1 - v * v) ** 0.7, k = 0.66 + 0.2 * sin(u * 5.1 + f) + 0.12 * sin(u * 12.3 + f * 2.1 + v * 2) + 0.07 * sin(u * 25 + v * 9 + f); return h * c * (k - 0.13 * abs(sin(u * 19 + v * 5 + f * 3)) * (1 - c)) + y - 1; }; piel(O, 'fondoM', Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) * 2 - 1, v = (j / m) * 2 - 1; return [cx + u * rx, al(u, v), cz + v * rz]; })), lin(0x9a8464), { lado: -1 }); }
    dibuja?.(O, M, Fo);
  }, { ...mats, umbralLuz: 1.1, fuerzaLuz: 0 }, { borde, alto, dentro, ...(choca ? { choca } : {}) });
}
export const fondoMar = (U) => aguaMar(U, true);

// ---------- montaje ----------
const CIELOS = {
  dia: { alto: [0.075, 0.19, 0.42], medio: [0.22, 0.37, 0.58], bajo: [0.58, 0.64, 0.66], fuego: [1.0, 0.86, 0.64], abre: 9, nube: [0.86, 0.85, 0.82], cuanta: 0.22, suelo: [0.26, 0.24, 0.2], disco: 6 },
  tarde: { alto: [0.1, 0.17, 0.34], medio: [0.32, 0.36, 0.48], bajo: [0.74, 0.6, 0.45], fuego: [1.0, 0.68, 0.36], abre: 6, nube: [0.92, 0.76, 0.6], cuanta: 0.34, suelo: [0.28, 0.23, 0.18], disco: 7 },
  nublado: { alto: [0.2, 0.25, 0.32], medio: [0.38, 0.42, 0.47], bajo: [0.62, 0.62, 0.6], fuego: [0.9, 0.84, 0.72], abre: 5, nube: [0.72, 0.72, 0.72], cuanta: 0.62, suelo: [0.24, 0.23, 0.21], disco: 2 },
};
export const cielo = (SOL, tipo = 'dia', mas = {}) => () => cieloAbierto({ ...CIELOS[tipo], hacia: SOL, ...mas });
export const luzDe = (dia, SOL, tipo, reflejo = [2, 5, 3], mas) => ({ ...dia, foto: { cielo: cielo(SOL, tipo, mas), acabado: Revelado, reflejo, entorno: 1, sombra: true, haciaSol: SOL } });
export const dia = ({ sol = 4.2, tono = 0xffe6c4, exposicion = 1.36, relleno = 1.25, bruma = [0.62, 0.62, 0.6], densidad = 0.0004 } = {}) => ({ sol: [tono, sol], relleno: [0xcdd3da, 0x9a8468, relleno], rebote: [0xffffff, 0], entorno: 0.55, acabado: { exposicion, halo: 0.06, bruma, densidad } });
export const monta = (op, D, receta) => maqueta(op, { focos: (n) => ({ alta: 8, media: 6, ligera: 4 })[n], brillo: {}, dato: {}, vistas: D.vistas, macizo: D.macizo, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 2, 90], z: [D.B[2] - 26, D.B[3] + 26], borde: D.B, lejos: 640 }, radio: hypot(D.B[1] - D.B[0], D.B[3] - D.B[2]) * 0.55, silueta: D.silueta, centro: [(D.B[0] + D.B[1]) / 2, 0, (D.B[2] + D.B[3]) / 2], ...receta, piezas: { ...PIEZAS, ...(receta.piezas || {}) } });

// ---------- sonidos ----------
export const son = {
  brisa: (semilla = 11) => () => { const p = pista(12), r = azar(semilla); ruido(p, { grave: 180, agudo: 950, vol: 0.7, onda: (u) => 0.35 + 0.3 * sin(u * TAU) + 0.25 * sin(u * 3 * TAU + 1), rnd: r }); return nivela(p, 0.03); },
  pajaros: (semilla = 13) => () => { const p = pista(14), r = azar(semilla); for (let i = 0; i < 11; i++) { const t = 0.3 + r() * 12.4, f = 2300 + 1500 * r(), n = 2 + floor(r() * 4); for (let k = 0; k < n; k++) sopla(p, t + k * 0.13, 0.08, f * (1 + 0.12 * sin(k * 2)), { vol: 0.3 + 0.3 * r(), tono: [1, 0.12], ataque: 0.015, cae: 0.04, vibra: 0.02, hz: 24, desde: 1.12, rnd: r }); } return nivela(p, 0.022); },
  voces: (voces = 7, semilla = 17, rms = 0.035) => () => nivela(murmullo(12, { voces, semilla }), rms),
  golpes: (cada, n, f, semilla, { filo = 0, rms = 0.04 } = {}) => () => { const p = pista(cada * n), r = azar(semilla); for (let i = 0; i < n; i++) { if (n > 5 && i === n - 2) continue; const t = i * cada + 0.03 + 0.02 * r(); golpea(p, t, f * (0.92 + 0.16 * r()), { vol: 0.6 + 0.3 * r(), dura: 0.07, baja: 0.6, piel: 1.2, rnd: r }); if (filo) { const o = floor(t * p.sr), l = floor(0.4 * p.sr); for (let k = 0; k < l && o + k < p.datos.length; k++) { const s = k / p.sr; p.datos[o + k] += filo * (sin(TAU * f * 6.1 * s) + 0.6 * sin(TAU * f * 13.7 * s)) * Math.exp(-s * 16) * min(1, s * 900) * 0.3; } } } return nivela(p, rms); },
  olas: (semilla = 19, rms = 0.045) => () => { const p = pista(15), r = azar(semilla); ruido(p, { grave: 140, agudo: 1500, vol: 0.8, onda: (u) => 0.16 + 0.84 * max(0, 0.6 * sin(u * 3 * TAU) + 0.4 * sin(u * 5 * TAU + 1)) ** 1.6, rnd: r }); return nivela(p, rms); },
  fuego: (semilla = 23) => () => { const p = pista(9), r = azar(semilla); ruido(p, { grave: 60, agudo: 460, vol: 0.6, onda: (u) => 0.7 + 0.3 * sin(TAU * 4 * u), rnd: r }); nivela(p, 0.03); for (let i = 0; i < 40; i++) golpea(p, 0.05 + r() * 8.7, 900 + 1900 * r(), { vol: 0.05 + 0.16 * r() ** 3, dura: 0.02, baja: 0.7, piel: 1.2, rnd: r }); return nivela(p, 0.035); },
  campana: (f, cada, n, semilla = 29, rms = 0.05) => () => { const p = pista(cada * n), r = azar(semilla); for (let i = 0; i < n; i++) for (const [k, v, d] of [[0.5, 0.5, 2.4], [1, 1, 1.8], [1.19, 0.5, 1.4], [1.5, 0.35, 1.1], [2, 0.5, 0.8], [2.7, 0.25, 0.4]]) { const o = floor((i * cada + 0.02) * p.sr); for (let q = 0; q < d * 3 * p.sr; q++) { const s = q / p.sr; p.datos[(o + q) % p.datos.length] += 0.2 * v * sin(TAU * f * k * s) * Math.exp(-s / d) * min(1, s * 500); } } void r; return nivela(p, rms); },
};
export { T, Obra, linePath, lin, piel, tubo, suave, H, TAU, K };
void floor;
