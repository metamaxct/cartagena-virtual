// Arquitectura de la Muralla púnica: las dos caras, las casamatas, la ronda y la puerta. En muralla-datos.js consta qué está medido y qué es hipótesis.
import * as T from '../../vendor/three.module.js';
import { Obra, dice, linePath } from './obra.js';
import { painted } from './pintura.js';
import { materiales as comunes } from './foro-obra.js';
import { letrero } from './teatro-obra.js';
import { taller, col } from './orden.js';
import { medidas as M, tramos, celdas, torre as TO, escalera as ES, obra as OB, suelo } from './muralla-datos.js';
const { sin, cos, abs, PI, max, min, round, floor, hypot } = Math, H = PI / 2;

export function materiales(uT) {
  const K = 1.634, c = (hex) => new T.Color(hex).multiplyScalar(K);
  const uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl; float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }' };
  // Enlucido de cal gastado: queda a manchas sobre la piedra o el adobe y deja ver las juntas.
  const cal = (corte, fuerza = 0.9) => `
    { float m=trama(.033).r*.5+trama(.11).r*.32+trama(.42).g*.18, f=fwidth(m)+.012, e=smoothstep(${corte.toFixed(3)}-f,${corte.toFixed(3)}+f,m); vec3 L=vec3(1.26,1.12,.90)*(.93+.14*pin.r)*mix(vec3(.72,.62,.5),vec3(1.),smoothstep(.25,.9,vDet.a));
      float canto=smoothstep(${corte.toFixed(3)}-.05,${corte.toFixed(3)},m)*(1.-e); base*=1.-.22*canto; base=mix(base,L*mix(vec3(1.),pow(vDet.rgb*1.16,vec3(1.6)),.5),e*${fuerza.toFixed(2)}); }`;
  return { ...comunes(uT),
    piedra: painted({ sombra2: true, color: c(0xd9bb92), strokes: 0.6, tone: 0.55, bump: 1.3, grime: 0.55, pits: 0.35, key: 'piedraP', fragmentColor: cal(0.56) }),
    piedraViva: painted({ sombra2: true, color: c(0xdfbd8e), strokes: 0.7, tone: 0.5, bump: 1.3, grime: 0.3, pits: 0.3 }),
    adobe: painted({ sombra2: true, color: c(0xb98a58), strokes: 0.7, tone: 0.55, bump: 1.1, grime: 0.5, ...uvs, key: 'adobeP', fragmentColor: `
      { float h=.11, w=.42, n=floor(vPl.y/h+.001), cx=vPl.x/w+mod(n,2.)*.5; vec2 id=vec2(floor(cx),n); float g=max(fwidth(vPl.x)+fwidth(vPl.y),.003), e=min(min(fract(cx),1.-fract(cx))*w,min(fract(vPl.y/h+.001),1.-fract(vPl.y/h+.001))*h), k=clamp(.06/g,0.,1.);
        base*=mix(vec3(1.),mix(vec3(.8,.76,.72),vec3(1.16,1.1,1.),azar(id)),k); base*=mix(vec3(1.),vec3(.52,.42,.34),(1.-smoothstep(.005,.014+g*.5,e))*k*.8); }` + cal(0.505) }),
    mampuesto: painted({ sombra2: true, color: c(0xc2a072), strokes: 0.6, tone: 0.5, bump: 1.2, grime: 0.4, ...uvs, key: 'mampuestoP', fragmentColor: `
      { vec2 p=vPl*vec2(3.2,4.6), i=floor(p), f=fract(p); float a=9.,b=9.; vec2 id=i; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y), o=vec2(azar(i+g),azar(i+g+7.3))*.8; float d=length(g+o-f); if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d; }
        float g=fwidth(p.x)+fwidth(p.y); base*=mix(vec3(.72,.68,.64),vec3(1.2,1.12,1.),azar(id+2.)); base*=mix(vec3(1.),vec3(.46,.36,.28),(1.-smoothstep(.03,.13+g,b-a))*clamp(.35/g,0.,1.)*.85); }` + cal(0.6, 0.8) }),
    cal: painted({ sombra2: true, color: c(0xe4d3b4), strokes: 0.45, tone: 0.45, bump: 1, grime: 0.6 }),
    suelo: painted({ color: c(0xc39c72), strokes: 0.5, tone: 0.55, bump: 1.2, grime: 0.5 }),
    // Terreno: tierra ocre con matorral ralo, piedras y calvas; la mancha de los caminos se calcula con las mismas fórmulas que las rutas
    monte: painted({ color: c(0xb98a62), strokes: 0.35, tone: 0.85, bump: 1.9, grime: 0.4, key: 'monteP', fragmentColor: `{ vec2 p=vObj.xz; vec3 q1=trama(.045), q2=trama(.21), q3=trama(.8); float w=(q1.r-.5)*3.2+(q2.r-.5)*1.6;
      float d=abs(p.x-8.5)-2.3; d=min(d,max(-p.y-13.8,p.y+3.)); d=min(d,max(abs(p.x-8.5)-4.6,p.y)); d=min(d,max(abs(p.y-4.4)-1.5,p.x-29.)); d=min(d,length(p-vec2(-33.4,13.2))-3.6); d=min(d,max(p.x+28.,abs(p.y)-9.4)); d=min(d,(length((p-vec2(23.4,13.4))/vec2(6.4,4.6))-1.)*4.6>0.?abs((length((p-vec2(23.4,13.4))/vec2(6.4,4.6))-1.)*4.6)-.9:abs((length((p-vec2(23.4,13.4))/vec2(6.4,4.6))-1.)*4.6)-.9);
      float cam=1.-smoothstep(-.5,.9,d+w), h=q1.g*.55+q2.g*.45; vec3 tierra=base*mix(vec3(1.08,.9,.74),vec3(.95,1.,1.),smoothstep(.35,.65,q1.b)); vec3 hierba=base*mix(vec3(.6,.74,.46),vec3(.84,.96,.6),q2.b); tierra=mix(tierra,hierba,smoothstep(.45,.6,h)*.85); vec3 senda=base*vec3(1.26,1.3,1.36)*mix(.88,1.08,q2.r);
      base=mix(tierra,senda,cam); base*=mix(vec3(1.),vec3(1.24,1.2,1.12),(1.-smoothstep(.26,.4,q3.b))*.8*(1.-cam*.6)); base*=mix(vec3(1.),vec3(.72,.66,.6),(1.-smoothstep(.24,.34,q3.r))*.55); }` }),
    canizo: painted({ sombra2: true, color: c(0xc9a35c), strokes: 1.4, tone: 0.6, ...uvs, key: 'canizoP', fragmentColor: '{ float g=fwidth(vPl.y)*30.; base*=mix(1.,.62+.5*abs(sin(vPl.y*95.)),clamp(1.-g*.3,0.,1.)); }' }),
    viga: painted({ sombra2: true, color: c(0x7d5330), strokes: 1.2, tone: 0.65, bump: 1.4 }), cuerda: painted({ color: c(0xc4a268), strokes: 4, tone: 0.8, bump: 1.6 }), paja: painted({ sombra2: true, color: c(0xcda262), strokes: 2.6, tone: 0.9, bump: 1.8 }), lana: painted({ sombra2: true, color: c(0xffffff), strokes: 2.2, tone: 0.5, bump: 1.4 }),
    hierro: painted({ color: c(0x5c5e63), strokes: 1.4, tone: 0.5, rough: 0.4, metal: 0.55, env: 1.5 }), bronceV: painted({ color: c(0xb07a34), strokes: 1.5, tone: 0.45, rough: 0.34, metal: 0.6, env: 1.7 }), lodo: painted({ color: c(0x6b4a30), strokes: 0.8, tone: 0.6, rough: 0.75, bump: 1.7, env: 0.5 }), adobeS: painted({ color: c(0xb08455), strokes: 1.2, tone: 0.5, bump: 1.2 }), purpura: painted({ color: c(0x5a1736), strokes: 0.9, tone: 0.45 }), ocreP: painted({ color: c(0xd3993a), strokes: 0.9, tone: 0.45 }),
    hollin: painted({ color: c(0x6a4636), strokes: 0.7, tone: 0.8, bump: 1, grime: 0.8 }), tallaJarra: painted({ color: 0xffffff, strokes: 2, tone: 0.4, bump: 0.8, rough: 0.7 }),
    tallaRoca: painted({ color: 0xc8a981, strokes: 0.8, tone: 0.7, bump: 1.6, grime: 0.4 }), tallaVerde: painted({ color: 0x74843f, strokes: 1.6, tone: 0.6, bump: 1 }), tallaEsparto: painted({ color: 0xc2ac5c, strokes: 1.8, tone: 0.6, bump: 1 }),
  };
}

// Devuelve lo fijo en `group` y, por tramo, dos capas que se levantan: [piso alto y remate de la planta baja, ronda y remate del piso alto].
export function muros(mats, group, { nivel }) {
  const det = { alta: 1, media: 0.7, ligera: 0.4 }[nivel], O = new Obra(), rnd = dice(228), piezas = {}, k = taller(O, piezas, rnd, det), fuera = [], rotulo = letrero(group, fuera);
  const capas = Object.fromEntries(Object.keys(tramos).map((t) => [t, [0, 1].map((n) => { const R = new Obra(), p = {}; return { R, piezas: p, k: taller(R, p, rnd, det), g: new T.Group(), n }; })]));
  const h = M.hilada, tono = (a = 0.84, b = 1.1) => k.tono(a, b), piedra = () => { const v = rnd(0.84, 1.08); const q = rnd(); return q > 0.86 ? col(v * 0.9, v * 0.9, v * 0.92) : q > 0.7 ? col(v * 1.05, v * 0.94, v * 0.84) : col(v * rnd(1, 1.04), v * rnd(0.97, 1), v * rnd(0.92, 1.02));  };
  const cil = (R, K, mat, a, b, r, op = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = hypot(dx, dy, dz), yaw = Math.atan2(dx, dz), inc = Math.acos(max(-1, min(1, dy / L))); R.at(a[0], a[1], a[2], yaw, () => K.inclina(0, 0, 0, inc, () => R.lathe(mat, 0, 0, 0, [[0, 0], [r, 0], [op.r2 ?? r, L], [0, L]], op.n || 9, { color: op.color ?? 1 }), 'X')); };
  // Lienzo de sillares a soga entre x0 y x1, con la cara de fuera en z1 y la de dentro en z0. huecos: [x0, x1, y0, y1]; tope(x, i): false donde no hay sillar
  function lienzo(R, x0, x1, z0, z1, y0, i0, i1, { huecos = [], mat = 'piedra', tope, skip = 'b', largo = M.bloque, sale = 0.018 } = {}) {
    for (let i = i0; i < i1; i++) { const ya = y0 + i * h, yb = ya + h, cortes = [[x0, x1]];
      for (const [a, b, c, d] of huecos) if (c < yb - 0.05 && d > ya + 0.05) for (let j = cortes.length - 1; j >= 0; j--) { const [p, q] = cortes[j]; if (b <= p || a >= q) continue; cortes.splice(j, 1, ...[[p, a], [b, q]].filter(([u, v]) => v - u > 0.04)); }
      for (const [p, q] of cortes) { let x = p - (i % 2 ? largo * 0.5 : 0) + (i * 0.37) % 0.2; if (x > p) x = p; while (x < q - 0.02) { const l = largo * rnd(0.94, 1.05); let a = max(p, x), b = min(q, x + l); if (q - b < 0.35) b = q; x = b === q ? q : x + l; if (b - a < 0.08 || tope?.((a + b) / 2, i) === false) continue; const s = rnd(0, sale); R.box(mat, (a + b) / 2, ya, (z0 + z1) / 2 + s / 2, b - a - 0.008, h - 0.006, z1 - z0 + s, { bevel: 0.032, color: piedra(), skip, canto: 1.08 }); } } }
  }
  // Pared de adobe enlucido con huecos, como franjas entre ellos
  function tapial(R, x0, x1, z0, z1, y0, y1, huecos = [], mat = 'adobe') { const xs = [x0, ...huecos.flatMap(([a, b]) => [a, b]), x1]; const pone = (a, b, c, d) => { if (b - a > 0.01 && d - c > 0.01) { R.box(mat, (a + b) / 2, c, (z0 + z1) / 2, b - a, d - c, z1 - z0, { skip: '', color: 1 }); } }; for (let i = 0; i + 1 < xs.length; i += 2) pone(xs[i], xs[i + 1], y0, y1); for (const [a, b, c, d] of huecos) { pone(a, b, y0, max(y0, min(y1, c))); pone(a, b, min(y1, max(y0, d)), y1); } }
  // Pared de pilares: cadenas de piedra cada metro y medio y mampostería entre ellas (opus africanum)
  function africana(R, x, z0, z1, y0, y1, g, conT) { const L = z1 - z0, n = max(1, round(L / 1.45)); R.box('mampuesto', x, y0, (z0 + z1) / 2, g - 0.06, y1 - y0, L, { skip: 'b' });
    for (let j = 0; j <= n; j++) { const z = min(z1 - 0.2, max(z0 + 0.2, z0 + (j * L) / n)); let y = y0, i = 0; while (y < y1 - 0.02) { const alto = min(y1 - y, i % 2 ? 0.42 : 0.95), an = i % 2 ? (conT && (j === 0 || j === n) ? 1.05 : 0.84) : 0.42; const zz = min(z1 - an / 2, max(z0 + an / 2, z)); R.box('piedraViva', x, y, zz, g + 0.02, alto - 0.012, an, { bevel: 0.025, color: piedra(), skip: 'b' }); y += alto; i++; } } }
  const vigas = (cp, x0, x1, y, vuelo = 0) => { const n = 9; for (let i = 0; i < n; i++) { const z = -M.zi + 0.3 + ((M.luz - 0.6) * i) / (n - 1), r = rnd(0.12, 0.155); cil(cp.R, cp.k, 'viga', [x0 - vuelo * rnd(0.3, 1), y - r, z], [x1, y - r, z], r, { color: rnd(0.85, 1.15), n: 8 }); } };
  const forjado = (cp, x0, x1, y0, y1, mat) => { const { R } = cp, w = x1 - x0, xc = (x0 + x1) / 2; R.quad('canizo', [x0, y0, -M.zi], [x1, y0, -M.zi], [x1, y0, M.zi], [x0, y0, M.zi], 0.9, 0.8); R.box('canizo', xc, y0, 0, w, 0.09, M.luz, { skip: 'bt' }); R.box('suelo', xc, y0 + 0.09, 0, w - 0.02, y1 - y0 - 0.09, M.luz, { skip: 'bt', color: 0.86 }); R.quad(mat, [x0, y1, M.zi], [x1, y1, M.zi], [x1, y1, -M.zi], [x0, y1, -M.zi], mat === 'cal' ? 0.86 : 1); };

  for (const [t, V] of Object.entries(tramos)) {
    const { x0, x1, y } = V, [C1, C2] = capas[t], H2 = floor(M.ronda / h), sur = t === 'a';
    // Cara exterior completa, pretil y almenas
    const enTorre = t === 'g' ? [[TO.x0, TO.x1, -9, 99]] : [];
    lienzo(O, x0, x1, M.zi, M.fuera, y, t === 'a' ? -1 : -3, H2, { huecos: enTorre, sale: 0.03 });
    lienzo(O, x0, x1, M.zi + 0.12, M.fuera, y, H2, H2 + 2, { huecos: enTorre, skip: '' });
    { const p = M.almenas.w + M.almenas.hueco, n = floor((x1 - x0 + M.almenas.hueco * 0.4) / p), m = (x1 - x0 - n * p) / 2; for (let i = 0; i < n; i++) { const xc = x0 + m + (i + 0.5) * p; if (t === 'g' && xc > TO.x0 - 0.6 && xc < TO.x1 + 0.6) continue; for (let j = 0; j < 2; j++) O.box('piedra', xc, y + M.pretil + j * h, (M.zi + 0.12 + M.fuera) / 2, M.almenas.w - j * 0.01, h - 0.006, M.fuera - M.zi - 0.12, { bevel: 0.04, color: piedra(), skip: '' }); O.box('cal', xc, y + M.almena - 0.006, (M.zi + 0.12 + M.fuera) / 2, M.almenas.w + 0.05, 0.07, M.fuera - M.zi - 0.06, { bevel: 0.03, skip: '' }); } }
    if (t === 'g') { // paño macizo al norte de la torre
      lienzo(O, TO.x1 - 0.2, x1, M.dentro, -M.zi, y, -1, H2, {}); forjado({ R: O, k }, x0, x1, y + M.ronda - 0.3, y + M.ronda, 'cal'); tapial(O, TO.x1, x1, M.dentro + 0.05, -M.zi - 0.2, y + M.ronda, y + M.ronda + 0.75); continue; }
    // Cara de la ciudad: sillares abajo, adobe enlucido arriba
    const cs = celdas(V), pu = V.puerta, w = M.puerta.w / 2, ph = M.puerta.h, hu = [[pu - w, pu + w, y - 1, y + ph]];
    lienzo(O, x0, x1, M.dentro, -M.zi, y, sur ? -1 : -3, 2, { huecos: [[pu - w, pu + w, y, y + ph]] }); lienzo(C1.R, x0, x1, M.dentro, -M.zi, y, 2, 5, { huecos: [...hu, [pu - w - 0.55, pu + w + 0.55, y + ph, y + ph + h]] });
    C1.R.box('piedra', pu, y + ph, (M.dentro - M.zi) / 2, M.puerta.w + 1.08, h, M.cara + 0.05, { bevel: 0.035, skip: '', color: 1.04 });
    lienzo(C1.R, x0, x1, M.dentro, -M.zi, y, 5, 6, {});
    const ven = cs.flatMap((c, i) => (i === 0 && sur ? [[c.xc + 0.6, c.xc + 1.3]] : [[c.xc - 0.35, c.xc + 0.35]])).map(([a, b]) => [a, b, y + M.piso1 + 1.25, y + M.piso1 + 2.05]);
    tapial(C1.R, x0, x1, M.dentro + 0.06, -M.zi, y + M.piso1, y + M.piso1 + 1); tapial(C2.R, x0, x1, M.dentro + 0.06, -M.zi, y + M.piso1 + 1, y + M.ronda + 0.02, ven); tapial(C2.R, x0, x1, M.dentro + 0.06, -M.zi - 0.3, y + M.ronda, y + M.ronda + 0.72); C2.R.box('cal', (x0 + x1) / 2, y + M.ronda + 0.72, (M.dentro - M.zi) / 2 - 0.12, x1 - x0, 0.07, 0.5, { bevel: 0.03, skip: '' });
    for (const [a, b, c, d] of ven) { C2.R.box('viga', (a + b) / 2, d, (M.dentro - M.zi) / 2 + 0.02, b - a + 0.5, 0.13, 0.72, { skip: '', bevel: 0.02 }); C2.R.box('viga', (a + b) / 2, c - 0.07, (M.dentro - M.zi) / 2, b - a + 0.2, 0.07, 0.74, { skip: '' }); for (let q = -1; q < 2; q++) C2.R.box('viga', (a + b) / 2 + q * 0.18, c, M.dentro + 0.2, 0.05, d - c, 0.05, { skip: 'bt' }); }
    C2.R.at(0, 0, M.dentro + 0.05, PI, () => { for (const s of [0]) C2.R.quad('rojoLiso', [-x1, y + M.ronda - 0.32 + s, 0.012], [-x0, y + M.ronda - 0.32 + s, 0.012], [-x0, y + M.ronda - 0.14 + s, 0.012], [-x1, y + M.ronda - 0.14 + s, 0.012], 1); });
    // Canalones de barro
    for (const x of [x0 + 2.7, x1 - 2.7]) cil(C2.R, C2.k, 'barro', [x, y + M.ronda + 0.1, -M.zi - 0.2], [x, y + M.ronda + 0.02, M.dentro - 0.45], 0.075);
    // Puerta: umbral con quicio, jambas, hoja abierta y escalón de adobe
    O.box('piedraViva', pu, y - 0.14, (M.dentro - M.zi) / 2, M.puerta.w - 0.02, 0.2, M.cara + 0.1, { bevel: 0.03, color: 1.05 }); O.lathe('oscuro', pu + w - 0.14, y + 0.062, -M.zi - 0.08, [[0.07, 0], [0, 0.001]], 12); O.box('adobeS', pu, suelo(pu, -4) - 0.02, M.dentro - 0.3, M.puerta.w + 0.3, 0.16, 0.5, { bevel: 0.03 });
    O.at(pu + w - 0.12, y + 0.06, -M.zi, 1.35, () => { for (let j = 0; j < 5; j++) O.box('madera', -0.12 - j * 0.255, 0, 0, 0.245, ph - 0.1, 0.07, { bevel: 0.012, color: tono(0.8, 1.05) }); for (const v of [0.35, 1.15, 1.95]) O.box('viga', -0.62, v, 0.05, 1.24, 0.13, 0.05, { bevel: 0.01 }); });
    // Suelo y paredes de dentro
    O.quad('suelo', [x0, y, M.zi], [x1, y, M.zi], [x1, y, -M.zi], [x0, y, -M.zi], 1); O.box('suelo', (x0 + x1) / 2, y - 0.5, 0, x1 - x0, 0.5, M.luz, { skip: 'bt', color: 0.8 });
    if (!sur) { africana(O, x0, -M.zi, M.zi, y - 1.2, y + M.techo, M.medianera, true); africana(C1.R, x0, -M.zi, M.zi, y + M.piso1, y + M.piso1 + 1.2, M.medianera); africana(C2.R, x0, -M.zi, M.zi, y + M.piso1 + 1.2, y + 6.6, M.medianera); }
    if (t !== 'a') void 0; if (t === 'c' || t === 'b') { const xe = x1 - (t === 'b' ? 0.36 : 0.36); africana(O, xe, -M.zi, M.zi, y, y + M.techo, M.medianera, true); africana(C1.R, xe, -M.zi, M.zi, y + M.piso1, y + M.piso1 + 1.2, M.medianera); africana(C2.R, xe, -M.zi, M.zi, y + M.piso1 + 1.2, y + 6.6, M.medianera); }
    for (let i = 1; i < 3; i++) { const x = x0 + (i * (x1 - x0)) / 3; africana(O, x, -M.zi + M.paso, M.zi, y, y + M.techo, M.tabique); tapial(C1.R, x - 0.2, x + 0.2, -M.zi + M.paso, M.zi, y + M.piso1, y + M.piso1 + 1); tapial(C2.R, x - 0.2, x + 0.2, -M.zi + M.paso, M.zi, y + M.piso1 + 1, y + 6.6); }
    // Forjados: vigas gruesas sobre las paredes, cañizo y tierra; la ronda va encalada
    vigas(C1, x0, x1, y + 3.29, sur ? 0.45 : 0); forjado(C1, x0, x1, y + 3.29, y + M.piso1, 'suelo'); vigas(C2, x0, x1, y + 6.89, sur ? 0.45 : 0); forjado(C2, x0, x1, y + 6.89, y + M.ronda, 'cal');
    // Escalera de mano entre las dos plantas y otra a la ronda, con su trampilla
    const xl = cs[1].x1 - 0.55; for (const [cp, ya] of [[C1, y], [C2, y + M.piso1]]) { const yb = ya + 3.6 + (cp === C2 ? 0.7 : 0.8); if (cp === C2 && t === 'c') { /* a la ronda se sube por la escalera de piedra */ } const RR = cp === C1 ? O : C1.R, KK = cp === C1 ? k : C1.k; for (const s of [-0.24, 0.24]) cil(RR, KK, 'madera', [xl + s, ya, 0.9], [xl + s, yb - 1.2, 2.3], 0.04, { n: 7 }); for (let q = 1; q < 8; q++) { const f = q / 8.4; cil(RR, KK, 'madera', [xl - 0.3, ya + f * 3.1, 0.9 + f * 1.4], [xl + 0.3, ya + f * 3.1, 0.9 + f * 1.4], 0.028, { n: 6 }); }
      const Rq = cp.R, yt = ya + 3.6 + 0.006; Rq.quad('oscuro', [xl - 0.5, yt, 2.75], [xl + 0.5, yt, 2.75], [xl + 0.5, yt, 1.75], [xl - 0.5, yt, 1.75], 1); for (const [dx, dz, a, b] of [[-0.52, 2.25, 0.07, 1.1], [0.52, 2.25, 0.07, 1.1], [0, 1.73, 1.1, 0.07], [0, 2.77, 1.1, 0.07]]) Rq.box('viga', xl + dx, yt, dz, a, 0.05, b, {}); Rq.quad('oscuro', [xl - 0.5, ya + 3.285, 1.75], [xl + 0.5, ya + 3.285, 1.75], [xl + 0.5, ya + 3.285, 2.75], [xl - 0.5, ya + 3.285, 2.75], 1); for (const s of [-0.24, 0.24]) cil(Rq, cp.k, 'madera', [xl + s, yt, 2.25], [xl + s, yt + 0.75, 2.55], 0.04, { n: 7 }); }
    // Peldaños en la ronda al subir de tramo
    if (t !== 'c') { const nx = t === 'a' ? 'b' : 'g', dy = tramos[nx].y - y, R = C2.R; for (let i = 0; i < 6; i++) R.box('piedra', x1 - 0.2 - i * 0.32, y + M.ronda, 0.2, 0.34, dy * (1 - i / 6), 2.2, { bevel: 0.025, color: piedra() }); }
    { const nx = t === 'b' ? 1 : t === 'c' ? 1 : 0; if (nx) { const R = C2.R; R.at(x0 + 0.01, 0, 0, -H, () => { R.quad('piedra', [-M.zi, y + M.ronda - 1.2, 0], [M.zi, y + M.ronda - 1.2, 0], [M.zi, y + M.ronda, 0], [-M.zi, y + M.ronda, 0], 0.95); }); } }
  }
  // Extremo norte: el corte de la maqueta
  { const y = tramos.c.y, x = tramos.c.x1; O.at(x + 0.002, 0, 0, H, () => { O.quad('mampuesto', [-M.zi, y, 0], [M.zi, y, 0], [M.zi, y + M.techo, 0], [-M.zi, y + M.techo, 0], 0.95); }); for (const [cp, a, b] of [[capas.c[0], M.techo, M.piso1 + 1], [capas.c[1], M.piso1 + 1, M.ronda]]) cp.R.at(x + 0.002, 0, 0, H, () => cp.R.quad('mampuesto', [-M.zi, y + a, 0], [M.zi, y + a, 0], [M.zi, y + b, 0], [-M.zi, y + b, 0], 0.95)); }

  // ---------- extremo sur en obras: la cara exterior baja en escalones ----------
  { const n = OB.hiladas.length, x1 = tramos.a.x0, a = (x1 - OB.x0) / n, tope = (x, i) => i < OB.hiladas[min(n - 1, max(0, floor((x1 - x) / a)))]; lienzo(O, OB.x0, x1, M.zi, M.fuera, 0, -2, 15, { tope, skip: '', mat: 'piedraViva' }); lienzo(O, OB.x0 + 1.3, x1, M.dentro, -M.zi, 0, -2, 4, { tope: (x, i) => i < 4 - floor((x1 - x) / 1.9), skip: '', mat: 'piedraViva' });
    O.quad('suelo', [OB.x0 + 1, 0.012, M.zi], [x1, 0.012, M.zi], [x1, 0.012, -M.zi], [OB.x0 + 1, 0.012, -M.zi], 0.98); for (const x of [x1 - 5.3]) africana(O, x, -M.zi + M.paso, M.zi, 0, 1.38, M.tabique, true); }

  // ---------- puerta ----------
  { const { x0, x1, z0, z1, y, paso: P } = TO, Hs = round(TO.alto / h), xm = P.x, hw = 2.7, hueco = [[xm - hw, xm + hw, y - 3, y + P.alto]], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    lienzo(O, x0, x1, z1 - 0.75, z1, y, -3, Hs, { huecos: hueco, sale: 0.03 }); lienzo(O, x0, x1, z0, z0 + 0.75, y, -3, Hs, { huecos: hueco, sale: 0.03 });
    for (const [x, yaw] of [[x0, -H], [x1, H]]) O.at(x, 0, cz, yaw, () => lienzo(O, -(z1 - z0) / 2 + 0.76, (z1 - z0) / 2 - 0.76, -0.75, 0, y, -3, Hs, { sale: 0.03 }));
    for (const [z, yaw] of [[z1 - 0.12, 0], [z0 + 0.12, PI]]) O.at(xm, y, z, yaw, () => { O.arch('piedra', hw * 2 + 0.05, P.alto, P.w, P.imposta, { depth: 0.8, voussoirs: 1.05, color: 1 }); for (const s of [-1, 1]) O.box('piedraViva', s * (P.w / 2 + 0.28), P.imposta - 0.3, 0.06, 0.7, 0.3, 0.2, { bevel: 0.04 }); });
    // Túnel: paredes, bóveda y ranuras
    const za = z0 + 0.85, zb = z1 - 0.85, r = P.w / 2; for (const s of [-1, 1]) O.at(xm + s * r, y, (za + zb) / 2, -s * H, () => O.quad('sillar', [-(zb - za) / 2, -0.4, 0], [(zb - za) / 2, -0.4, 0], [(zb - za) / 2, P.imposta, 0], [-(zb - za) / 2, P.imposta, 0], 0.98, [0.8, 0.8, 0.75, 0.75])); for (let i = 0; i < 14; i++) { const a = (i * PI) / 14, b = ((i + 1) * PI) / 14, p = (q, z) => [xm + r * cos(q), y + P.imposta + r * sin(q), z]; O.quad('piedra', p(a, zb), p(a, za), p(b, za), p(b, zb), 0.95, 0.75); }
    // Hojas de madera chapadas, abiertas contra las paredes
    for (const s of [-1, 1]) O.at(xm + s * (r - 0.12), y, z1 - 2.1, s * H - s * 0.12, () => { for (let j = 0; j < 6; j++) O.box('madera', -0.78 + j * 0.31, 0.06, 0, 0.3, 3.7, 0.12, { bevel: 0.015, color: tono(0.78, 1) }); for (const v of [0.4, 1.35, 2.3, 3.25]) for (const f of [-0.075, 0.075]) O.box('bronceV', 0, v, f, 1.84, 0.13, 0.03, { skip: '' }); for (let a = 0; a < 6; a++) for (const v of [0.46, 1.41, 2.36, 3.31]) for (const f of [-1, 1]) O.lathe('bronceV', -0.78 + a * 0.31, v - 0.03, f * 0.095, [[0, 0], [0.034, 0.03], [0, 0.065]], 6); });
    // Fajas rojas, gola de tradición egipcia y remate almenado
    const anillo = linePath([[x0, z1], [x1, z1], [x1, z0], [x0, z0]], true); for (const v of [6.55, 11.1]) O.sweep('rojoCol', anillo, y + v, [[0, 0, 0.7], [0.05, 0.0], [0.05, 0.42], [0, 0.44]]); O.sweep('cal', anillo, y + 6.99, [[0, 0], [0.035, 0], [0.035, 0.1], [0, 0.11]]);
    const yt = y + TO.alto - 0.75; O.sweep('piedraViva', anillo, yt, [[0, 0, 0.7], [0.09, 0.03], [0.11, 0.09], [0.09, 0.15], [0.02, 0.18, 0.6], [0.04, 0.32, 0.8], [0.13, 0.48, 0.9], [0.3, 0.6], [0.34, 0.62], [0.34, 0.76], [-0.6, 0.77]], { color: 1.05 });
    if (det > 0.5) for (const [w, x, z, yaw] of [[x1 - x0, cx, z1, 0], [x1 - x0, cx, z0, PI], [z1 - z0, x1, cz, H], [z1 - z0, x0, cz, -H]]) O.at(x, 0, z, yaw, () => { const n = round(w / 0.3); for (let i = 0; i < n; i++) { const u = -w / 2 + ((i + 0.5) * w) / n, m = ['rojoLiso', 'ocreP', 'azul'][i % 3]; O.quad(m, [u - 0.1, yt + 0.22, 0.05], [u + 0.1, yt + 0.22, 0.05], [u + 0.1, yt + 0.56, 0.262], [u - 0.1, yt + 0.56, 0.262], 1.1); } });
    O.quad('cal', [x0, y + TO.alto, z1], [x1, y + TO.alto, z1], [x1, y + TO.alto, z0], [x0, y + TO.alto, z0], 0.86); const yr = y + TO.alto;
    for (const [w, x, z, yaw] of [[x1 - x0 + 0.5, cx, z1 + 0.05, 0], [x1 - x0 + 0.5, cx, z0 - 0.05, PI], [z1 - z0 - 0.9, x1 + 0.05, cz, H], [z1 - z0 - 0.9, x0 - 0.05, cz, -H]]) O.at(x, yr, z, yaw, () => { O.box('piedra', 0, 0, -0.27, w, 0.95, 0.55, { bevel: 0.03, skip: '', color: 1.02 }); const n = max(2, round(w / 1.95)), p = w / n; for (let i = 0; i < n; i++) { const u = -w / 2 + (i + 0.5) * p; O.box('piedra', u, 0.95, -0.27, 1.12, 0.62, 0.55, { bevel: 0.04, color: piedra(), skip: '' }); O.box('piedra', u, 1.565, -0.27, 1.1, 0.5, 0.55, { bevel: 0.04, color: piedra(), skip: '' }); O.box('cal', u, 2.06, -0.27, 1.18, 0.07, 0.62, { bevel: 0.03, skip: '' }); } });
    // Saeteras, puertas a la ronda y ventana sobre el arco
    for (const [x, z, yaw, v, w2, h2] of [[cx - 2.6, z1, 0, 9.4, 0.22, 1.1], [cx + 2.6, z1, 0, 9.4, 0.22, 1.1], [xm, z1, 0, 9.3, 0.7, 1.05], [xm, z0, PI, 9.3, 0.7, 1.05], [x1, 3.0 + 2.2, H, 8.9, 0.2, 1.0], [x0, 5.2, -H, 8.9, 0.2, 1.0], [cx - 2.8, z0, PI, 5.2, 0.5, 0.8], [cx + 2.6, z0, PI, 5.2, 0.5, 0.8]]) O.at(x, y, z, yaw, () => { O.quad('oscuro', [-w2 / 2, v, 0.05], [w2 / 2, v, 0.05], [w2 / 2, v + h2, 0.05], [-w2 / 2, v + h2, 0.05], 1.2); O.box('piedraViva', 0, v + h2, 0.02, w2 + 0.5, 0.26, 0.14, { bevel: 0.03 }); O.box('piedraViva', 0, v - 0.16, 0.02, w2 + 0.4, 0.16, 0.16, { bevel: 0.03 }); });
    for (const [x, yaw, v] of [[x1, H, M.ronda], [x0, -H, M.ronda - 1.2 + 1.2]]) O.at(x, y + v, 0.2, yaw, () => { O.quad('oscuro', [-0.55, 0, 0.045], [0.55, 0, 0.045], [0.55, 2.05, 0.045], [-0.55, 2.05, 0.045], 1.1); for (const s of [-1, 1]) O.box('piedraViva', s * 0.68, 0, 0.03, 0.26, 2.05, 0.16, { bevel: 0.03 }); O.box('piedraViva', 0, 2.05, 0.03, 1.7, 0.32, 0.18, { bevel: 0.03 }); });
    // Descansillo de la ronda al sur de la torre (cubre el pequeño paño entre el tramo y la torre)
    O.box('piedra', (tramos.g.x0 + x0) / 2, y - 1.4, 0, x0 - tramos.g.x0 + 0.02, M.ronda + 1.4, M.luz + 1.4, { color: 0.98 });
    // Toldo de los vigías, fuego de señales y estandartes
    for (const [x, z] of [[x0 + 1.3, z0 + 1.3], [x0 + 1.3, z0 + 5], [x0 + 5.4, z0 + 1.3], [x0 + 5.4, z0 + 5]]) cil(O, k, 'viga', [x, yr, z], [x, yr + 2.5, z], 0.06, { n: 7 }); O.at(x0 + 3.35, yr + 2.5, z0 + 1.1, 0, () => k.toldo(0, 0.14, 0, 4.5, 4.1, 0.1, col(0.62, 0.16, 0.14), false));
    k.brasero(x1 - 1.6, yr, z0 + 1.7, 1.15); for (const x of [x0 + 0.5, x1 - 0.5]) cil(O, k, 'viga', [x, yr + 0.6, z1 - 0.95], [x, yr + 5.2, z1 - 0.95], 0.05, { n: 7 }); }

  // ---------- escalera de piedra a la ronda ----------
  { const { x0, x1, z0, z1, y0, y1, pasos: n, meseta } = ES, a = (x1 - x0) / n, s = (y1 - y0) / n, zc = (z0 + z1) / 2, w = z1 - z0; for (let i = 0; i < n; i++) O.box('piedraViva', x0 + (i + 0.5) * a, y0 + i * s - 0.02, zc, a + 0.02, s + 0.02, w, { bevel: 0.02, color: tono(0.92, 1.1), skip: 'b' });
    lienzo(O, x0, meseta, z0, z0 + 0.02, y0, -1, 14, { tope: (x, i) => (i + 1) * h < max(0, (x - x0) / (x1 - x0)) * (y1 - y0) + 0.05, skip: 'bntew' }); O.at(x0, 0, z0 + 0.01, PI, () => { for (let i = 0; i < n; i++) { const u0 = -i * a, u1 = -(i + 1) * a; O.quad('piedra', [u1, y0 - 0.6, 0], [u0, y0 - 0.6, 0], [u0, y0 + (i + 1) * s, 0], [u1, y0 + (i + 1) * s, 0], 0.98, [0.7, 0.7, 1, 1]); } }); O.box('piedra', (x1 + meseta) / 2, y0 - 0.6, zc, meseta - x1, y1 - y0 + 0.6, w, { bevel: 0.03, color: 0.99 }); }
  return { O, k, piezas, capas, fuera, rotulo, rnd, cil, piedra, tono, lienzo, tapial, det };
}
