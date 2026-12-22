// Arquitectura del Teatro. Devuelve mallas fundidas por material y las listas de piezas talladas que se repiten.
import * as T from '../../vendor/three.module.js';
import { Obra, dice, arcPath, linePath } from './obra.js';
import { painted } from './pintura.js';
import { medidas as M, gradas, exedra, ladera } from './teatro-datos.js';

const { sin, cos, abs, PI, hypot, max, min } = Math, H = PI / 2;
const col = (r, g, b) => new T.Color(r, g, b);

export function materiales(uT) {
  const K = 1.634, c = (hex) => new T.Color(hex).multiplyScalar(K);
  const uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl; float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }' };
  const joints = (w, h, dark) => ({ ...uvs, key: 's' + w + h + dark, fragmentColor: `
    { float fila=floor(vPl.y/${h.toFixed(2)}+.001), cx=vPl.x/${w.toFixed(2)}+azar(vec2(fila,3.))*.9; vec2 id=vec2(floor(cx),fila), f=vec2(fract(cx),fract(vPl.y/${h.toFixed(2)}+.001));
      float e=min(min(f.x,1.-f.x)*${w.toFixed(2)},min(f.y,1.-f.y)*${h.toFixed(2)})+(pin.g-.5)*.03, g=max(fwidth(vPl.x)+fwidth(vPl.y),.004);
      base*=mix(vec3(1.),mix(vec3(.84,.8,.76),vec3(1.12,1.08,1.),azar(id)),.8); base*=mix(vec3(1.),vec3(.45,.36,.3),${dark.toFixed(2)}*(1.-smoothstep(.008,.026+g,e))*clamp(.05/g,0.,1.)); }` });
  const m = {
    grada: painted({ color: c(0xd3b182), strokes: 0.55, tone: 0.55, bump: 1.2, grime: 0.7 }),
    sillar: painted({ color: c(0xcfae80), strokes: 0.5, tone: 0.55, bump: 1.2, grime: 0.75, ...joints(1.3, 0.52, 0.9) }),
    marmol: painted({ color: c(0xd9cbb0), strokes: 0.8, tone: 0.4, bump: 0.7, veins: 0.55, grime: 0.7, rough: 0.52 }),
    gris: painted({ color: c(0x86827f), strokes: 0.7, tone: 0.6, grime: 0.6, bump: 0.6, veins: 1, rough: 0.55 }),
    travertino: painted({ color: c(0xbd7567), strokes: 0.75, tone: 0.62, grime: 0.45, bump: 0.9, pits: 0.9, rough: 0.6 }),
    rojo: painted({ color: c(0x84261f), strokes: 0.6, tone: 0.65, grime: 0.6, bump: 0.6, ...uvs, key: 'rojo', fragmentColor: `
      { vec2 q=vec2(abs(fract(vPl.x/2.3)-.5)*2.3, vPl.y); float d=min(abs(q.x-.98),1.); float alto=min(abs(fract(vPl.y/3.1)-.5)*3.1,9.), m1=max(q.x-.98,alto-1.38), g=max(fwidth(vPl.x)+fwidth(vPl.y),.004);
        base*=mix(vec3(1.),vec3(.72,.55,.5),smoothstep(.0,.05,m1)); base=mix(base,vec3(.50,.36,.17),(1.-smoothstep(.018,.028+g,abs(m1)))*.9); base=mix(base,vec3(.46,.24,.08),(1.-smoothstep(.008,.014+g,abs(m1+.14)))*.8); }` }),
    friso: painted({ color: c(0x8f4a30), strokes: 0.8, tone: 0.6, grime: 0.5 }),
    madera: painted({ sombra2: true, color: c(0x9a6238), strokes: 0.9, tone: 0.6, bump: 1.1 }),
    teja: painted({ sombra2: true, color: c(0xae5a39), strokes: 0.9, tone: 0.7, bump: 1.2, grime: 0.7 }),
    estuco: painted({ sombra2: true, color: c(0xdfc598), strokes: 0.4, tone: 0.5, bump: 1.1, grime: 0.7 }),
    calle: painted({ color: c(0xb59c78), strokes: 0.45, tone: 0.45, bump: 1, ...uvs, key: 'calle', fragmentColor: `
      { vec2 p=vObj.xz*.95, i=floor(p), f=fract(p); float a=9.,b=9.; vec2 id=i; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y), o=vec2(azar(i+g),azar(i+g+7.3))*.75; float d=length(g+o-f); if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d; }
        float g=fwidth(p.x)+fwidth(p.y); base*=mix(vec3(.8,.77,.74),vec3(1.14,1.08,1.),azar(id+2.)); base*=mix(vec3(1.),vec3(.5,.4,.31),(1.-smoothstep(.02,.09+g,b-a))*clamp(.25/g,0.,1.)*.85); }` }),
    tierra: painted({ color: c(0xb39465), strokes: 0.28, tone: 1, bump: 2, grime: 0.6 }),
    hoja: painted({ color: c(0x55682f), strokes: 0.9, tone: 0.8 }),
    oscuro: painted({ color: c(0x20130c), strokes: 0.5, tone: 0.3, env: 0.1, side: T.DoubleSide }),
    oro: painted({ color: c(0xd9a03a), strokes: 2, tone: 0.3, rough: 0.35, metal: 0.65, env: 1.6 }),
    bronce: painted({ color: c(0x7a4d27), strokes: 1.4, tone: 0.5, rough: 0.42, metal: 0.55, env: 1.4 }),
    tela: painted({ color: c(0xffffff), strokes: 1, tone: 0.4, side: T.DoubleSide, uniforms: { uT }, key: 'tela', vertexHead: 'uniform float uT;', vertexBody: 'transformed+=normal*(.035*sin(uT*1.4+position.x*2.1+position.y*1.7)+.02*sin(uT*2.3+position.z*3.))*uv.y;' }),
    peana: painted({ color: c(0x4a2a18), strokes: 0.35, tone: 0.7, bump: 0.8, rough: 0.36, env: 1.3 }),
    agua: painted({ color: c(0x24545a), strokes: 0.8, tone: 0.4, rough: 0.12, env: 1.6 }),
    // Piezas talladas, repetidas por instancias (color sin realce)
    tallaMarmol: painted({ color: 0xdccdb1, strokes: 1.1, tone: 0.4, bump: 0.7, veins: 0.35, grime: 0.6, rough: 0.55 }),
    tallaCipres: painted({ color: 0x3f5a2b, strokes: 0.8, tone: 0.95, bump: 1.4 }), tallaOlivo: painted({ color: 0x7d8a4d, strokes: 0.8, tone: 0.95, bump: 1.4 }), tallaMata: painted({ color: 0x74803f, strokes: 1, tone: 0.95, bump: 1.4 }),
  };
  return m;
}

// Perfiles [salida, altura]
export const corniza = (h, out) => [[0, 0, 0.6], [0.05 * out, h * 0.1, 0.8], [0.3 * out, h * 0.28, 0.55], [0.86 * out, h * 0.34, 0.6], [0.86 * out, h * 0.62], [0.92 * out, h * 0.66], [out, h * 0.94], [out, h], [-0.1, h]];
export const zocalo = (h) => [[0.1, 0, 0.6], [0.1, 0.16], [0.03, 0.24], [0, 0.28], [0, h - 0.24], [0.03, h - 0.2], [0.11, h - 0.1], [0.11, h], [-0.2, h]];
export const atica = [[0.72, 0], [0.76, 0.05], [0.72, 0.14], [0.6, 0.16], [0.575, 0.2], [0.6, 0.235], [0.625, 0.25], [0.59, 0.275], [0.575, 0.3], [0.595, 0.335], [0.65, 0.35], [0.66, 0.39], [0.64, 0.43], [0.54, 0.45], [0.51, 0.49]];

export function construir(mats, group) {
  const O = new Obra(), rnd = dice(81), piezas = { capitel: [], roleo: [], cipres: [], olivo: [], mata: [], apolo: [], musa: [], togado: [], aguila: [], pavo: [], lechuza: [] };
  const poner = (k, x, y, z, yaw = 0, s = 1, sy = s, sz = s) => piezas[k].push(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), new T.Vector3(s, sy, sz)));
  const tono = (a = 0.86, b = 1.08) => { const k = rnd(a, b); return col(k * rnd(0.985, 1.03), k, k * rnd(0.93, 1.02)); };

  // ---------- graderío ----------
  const E = M.escena, P = M.proedria;
  // Pavimento de la orchestra en coronas de mármol
  for (let i = 0; i < 9; i++) {
    const r0 = (i * M.orchestra) / 9, r1 = ((i + 1) * M.orchestra) / 9, n = max(6, Math.round(i * 3.2) + 6), mat = i % 3 === 1 ? 'gris' : i === 8 || i === 3 ? 'travertino' : 'marmol';
    for (let k = 0; k < n; k++) { const a = -H + (PI * k) / n + 0.004 / (i + 1), b = -H + (PI * (k + 1)) / n - 0.004 / (i + 1), q = (r, t) => [r * sin(t), 0.03, r * cos(t)]; O.quad(mat, q(r0 + 0.008, a), q(r1 - 0.008, a), q(r1 - 0.008, b), q(r0 + 0.008, b), tono(0.82, 1.1)); }
  }
  for (let i = 0; i < 24; i++) for (let k = 0; k < 4; k++) O.box((i + k) % 3 ? 'marmol' : 'gris', -10 + (i + 0.5) * (20 / 24), -0.04, -0.45 - k * 0.9 + 0.0, 0.82, 0.065, 0.885, { color: tono(0.85, 1.08), bevel: 0.006 });
  O.lathe('gris', 0, 0, 0, [[9.8, 0.005], [0, 0.005]], 48, { from: -H, to: H });
  const banco = (r, y, alto, fondo, n, mat) => { for (let k = 0; k < n; k++) O.sweep(mat, arcPath(r, -H + (PI * k) / n + 0.006 / r, -H + (PI * (k + 1)) / n - 0.006 / r, 3, true), y, [[0, 0, 0.5], [0, 0.1], [-0.05, 0.13], [-0.05, alto - 0.1], [0.02, alto - 0.07], [0.02, alto - 0.015], [0, alto], [-fondo, alto], [-fondo, 0, 0.6]].map(([a, b, c]) => [a, b, c ?? 1]), { color: tono(0.9, 1.08) }); };
  for (let i = 0; i < P.filas; i++) {
    const r = P.r + i * P.fondo, y = (i + 1) * P.alto;
    O.sweep('marmol', arcPath(r, -H, H, 60, true), y - P.alto, [[0, 0, 0.6], [0, P.alto - 0.02], [-0.015, P.alto], [-P.fondo, P.alto]], { tone: () => 0.94 });
    banco(r + 0.2, y, 0.4, 0.42, 22, 'marmol');
  }
  // Pretil de mármol con pasos
  const paso = 0.55 / M.balteus;
  for (const [a, b] of [[-H, -PI / 4 - paso], [-PI / 4 + paso, -paso], [paso, PI / 4 - paso], [PI / 4 + paso, H]]) {
    O.sweep('marmol', arcPath(M.balteus, a, b, 14, true), 0.54, [[0.03, 0, 0.6], [0.03, 0.1], [0, 0.13], [0, 0.72], [0.05, 0.76], [0.05, 0.86], [-0.24, 0.86]]);
    O.sweep('marmol', arcPath(M.balteus + 0.19, a, b, 14), 0.54, [[0.03, 0, 0.6], [0.03, 0.1], [0, 0.13], [0, 0.72], [0.05, 0.76], [0.05, 0.86]]);
    for (const t of [a, b]) O.box('marmol', (M.balteus + 0.1) * sin(t), 0.54, (M.balteus + 0.1) * cos(t), 0.2, 1.02, 0.4, { yaw: t, bevel: 0.03, color: 1.04 });
  }
  O.sweep('grada', arcPath(M.balteus + 0.1, -H, H, 60, true), 0.54, [[0, 0], [-1.3, 0]], { color: 0.92 });
  // Podio de arranque y corredores
  const muro = (r, y0, y1, mat, cap = 0.12) => O.sweep(mat, arcPath(r, -H, H, 90, true), y0, [[0.06, 0, 0.5], [0.06, 0.14], [0, 0.18], [0, y1 - y0 - 0.2], [cap * 0.4, y1 - y0 - 0.16], [cap, y1 - y0 - 0.08], [cap, y1 - y0], [-0.4, y1 - y0]]);
  muro(M.ima.r + 0.05, 0.54, M.ima.y - 0.4 + 0.02, 'marmol', 0.1);
  const losas = (r0, r1, y, n) => { for (let k = 0; k < n; k++) { const a = -H + (PI * k) / n, b = -H + (PI * (k + 1)) / n, g = 0.008 / r0, q = (r, t) => [r * sin(t), y, r * cos(t)]; O.quad('grada', q(r0, a + g), q(r1, a + g), q(r1, b - g), q(r0, b - g), tono(0.8, 0.98), [0.92, 0.6, 0.6, 0.92]); } };
  const imaTop = M.ima.r + M.ima.filas * M.ima.fondo, mediaTop = M.media.r + M.media.filas * M.media.fondo, summaTop = M.summa.r + M.summa.filas * M.summa.fondo;
  losas(imaTop, M.media.r + 0.1, 7.7, 70); muro(M.media.r + 0.04, 7.7, M.media.y - 0.4 + 0.02, 'sillar');
  losas(mediaTop, M.summa.r + 0.1, 10.3, 84); muro(M.summa.r + 0.04, 10.3, M.summa.y - 0.4 + 0.02 + 0.0, 'sillar', 0.16);
  losas(summaTop - 0.02, M.paseo.r1 + 0.2, M.paseo.y, 100); O.sweep('grada', arcPath(summaTop, -H, H, 90, true), M.paseo.y - 0.4, [[0, 0, 0.55], [0, 0.4]]);
  // Vomitorios del muro alto
  for (const a of [-78, -33.75, -11.25, 11.25, 33.75, 78]) O.at((M.summa.r - 0.02) * sin((a * PI) / 180), 10.3, (M.summa.r - 0.02) * cos((a * PI) / 180), (a * PI) / 180 + PI, () => {
    O.arch('marmol', 1.56, 2.12, 1.0, 1.4, { depth: 0.12, color: 0.97 }); O.quad('oscuro', [-0.5, 0, 0.012], [0.5, 0, 0.012], [0.5, 1.92, 0.012], [-0.5, 1.92, 0.012], 0.7);
  });
  // Gradas: sillares con moldura, junta y pequeños desajustes
  for (const g of gradas) {
    const n = Math.round((PI * g.r) / 1.55);
    // Fondo continuo tras las juntas
    O.sweep('grada', arcPath(g.r + 0.03, -H, H, n, true), g.y - 0.4, [[-0.07, 0], [-0.03, 0.32], [-0.03, 0.375], [-g.fondo - 0.12, 0.375]], { color: 0.5 });
    for (let k = 0; k < n; k++) {
      const a = -H + (PI * k) / n + 0.007 / g.r, b = -H + (PI * (k + 1)) / n - 0.007 / g.r, j = rnd(-0.012, 0.012), t = tono(0.84, 1.1), w = rnd(-0.004, 0.006);
      O.sweep('grada', arcPath(g.r + j, a, b, 2, true), g.y - 0.4, [[-0.07, 0, 0.42], [-0.075, 0.2, 0.7], [-0.05, 0.3, 0.8], [0, 0.325], [0.004, 0.385 + w], [-0.014, 0.4 + w], [-0.3, 0.397 + w], [-g.fondo + j - 0.1, 0.4 + w, 0.62]], { color: t });
    }
    for (const s of g.escaleras) {
      const ext = abs(s) > 1.5 ? s - Math.sign(s) * (0.55 / g.r) : s, r = g.r + g.fondo * 0.73;
      if (g.i < { ima: 17, media: 5, summa: 6 }[g.sector] - 1) O.box('grada', r * sin(ext), g.y, r * cos(ext), 0.92, 0.2, g.fondo * 0.52, { yaw: ext, bevel: 0.022, color: tono(0.98, 1.16), foot: 0.7 });
      if (g.i === 0) { const q = g.sector === 'ima' ? 1 : g.sector === 'media' ? 3 : 0; for (let e = 0; e < q; e++) { const h = g.y - 0.4 - e * 0.22, rr = g.r - 0.18 - e * 0.27, y0 = g.sector === 'ima' ? 0.54 : 7.7; if (h > y0 + 0.05) O.box('grada', rr * sin(ext), y0, rr * cos(ext), 0.92, h - y0 + (g.sector === 'ima' ? -0.12 : 0), 0.3, { yaw: ext, bevel: 0.02, color: tono(0.95, 1.1) }); } }
    }
  }
  // Coronación y muro exterior
  O.sweep('sillar', arcPath(M.paseo.r1 + 0.15, -H, H, 90, true), M.paseo.y, [[0.04, 0, 0.5], [0, 0.1], [0, 0.95], [0.08, 1.0], [0.08, 1.14], [-0.5, 1.2]]);
  const N = 24;
  for (let k = 0; k < N; k++) {
    const a = -H + (PI * (k + 0.5)) / N, w = 2 * M.radio * Math.tan(PI / N / 2), base = max(0, ladera(M.radio * sin(a), M.radio * cos(a)) - 1.4), h = 16.6 - base;
    O.at(M.radio * cos(PI / N / 2) * sin(a), base, M.radio * cos(PI / N / 2) * cos(a), a, () => {
      const bajo = h > 10.5;
      if (bajo) { O.arch('sillar', w, 7, 3.1, 4.1, { depth: 2.6, voussoirs: 1.05 }); O.quad('oscuro', [-1.6, 0, -2.6], [1.6, 0, -2.6], [1.6, 5.8, -2.6], [-1.6, 5.8, -2.6], 1.3); O.quad('calle', [-1.6, 0.02, 0], [1.6, 0.02, 0], [1.6, 0.02, -2.6], [-1.6, 0.02, -2.6], 0.7, [0.9, 0.9, 0.3, 0.3]); }
      O.at(0, bajo ? 7 : 0, 0, 0, () => {
        const H2 = bajo ? h - 7 : h, door = k % 4 === 1 || k === 11 || k === 12 ? 1 : 0, sill = H2 - 1.2 - 2.5;
        if (door || H2 > 5) O.arch('sillar', w, H2, door ? 1.3 : 0.9, sill + (door ? 1.9 : 1.6), { depth: 0.7, sill: door ? max(0, sill) : sill + 0.5, voussoirs: 1.06 }); else O.quad('sillar', [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, H2, 0], [-w / 2, H2, 0], 1, [0.7, 0.7, 1, 1]);
        if (door || H2 > 5) O.quad('oscuro', [-0.8, max(0, sill), -0.68], [0.8, max(0, sill), -0.68], [0.8, H2 - 0.8, -0.68], [-0.8, H2 - 0.8, -0.68], 1);
      });
      O.box('sillar', w / 2 - 0.0, 0, 0.12, 1.1, h - 0.9, 0.62, { bevel: 0.05, color: 0.98 });
    });
  }
  O.sweep('marmol', arcPath(M.radio, -H, H, 96), 15.7, corniza(0.95, 0.62), { color: 0.95 });
  O.sweep('sillar', arcPath(M.radio, -H, H, 96), 16.6, [[0, 0], [0, 0.0], [-0.9, 0.02], [-0.9, -0.1]], { color: 1.05 });
  // Testeros planos del graderío
  for (const s of [-1, 1]) {
    let last = [M.ima.r - 1.28, 0.54]; const y0 = 0;
    const cara = (r0, r1, y) => O.quad('sillar', ...(s > 0 ? [[r0, y0, 0], [r0, y, 0], [r1, y, 0], [r1, y0, 0]] : [[-r0, y0, 0], [-r1, y0, 0], [-r1, y, 0], [-r0, y, 0]]), 0.98, 1, s > 0 ? [[r0, 0], [r0, y], [r1, y], [r1, 0]] : [[r0, 0], [r1, 0], [r1, y], [r0, y]]);
    for (const g of gradas) { if (g.r > last[0]) cara(last[0], g.r, last[1]); cara(g.r, g.r + g.fondo, g.y); last = [g.r + g.fondo, g.y]; }
    cara(last[0], M.paseo.r1, M.paseo.y); cara(M.paseo.r1, M.radio, 16.6);
    // Albardilla escalonada sobre el testero
    const pts = [[M.ima.r, M.ima.y], [imaTop, 8.1], [M.media.r, 8.7], [mediaTop, 10.9], [M.summa.r, 13], [summaTop, 15.4], [M.radio, 16.6]];
    for (let i = 0; i + 1 < pts.length; i++) { const [a, ya] = pts[i], [b, yb] = pts[i + 1], q = (r, y, z) => [s * r, y, z], up = 0.5; const A = q(a, ya + up, 0.32), B = q(b, yb + up, 0.32), C = q(b, yb + up, -0.12), D = q(a, ya + up, -0.12); s > 0 ? O.quad('marmol', A, B, C, D, 1) : O.quad('marmol', B, A, D, C, 1); const lo = 0.75; const f = (z, dir) => { const e = [q(a, ya + up, z), q(b, yb + up, z), q(b, yb + up - lo, z), q(a, ya + up - lo, z)]; (s > 0) === (dir > 0) ? O.quad('marmol', e[3], e[2], e[1], e[0], 0.95) : O.quad('marmol', e[0], e[1], e[2], e[3], 0.95); }; f(0.32, 1); f(-0.12, -1); }
  }
  // ---------- aditus abovedados con sus dinteles ----------
  for (const s of [-1, 1]) {
    const z0 = -3.55, zc = -1.78, yaw = -s * H;
    O.at(s * 10.4, 0, zc, yaw, () => {
      O.arch('sillar', 3.5, 4.4, 2.3, 2.75, { depth: 0.9, round: false, color: 1.02 });
      O.box('gris', 0, 2.75, 0.06, 3.1, 0.78, 0.2, { bevel: 0.02, color: 1.12 });
      for (const e of [-1, 1]) O.box('marmol', e * 1.36, 0, 0.07, 0.42, 2.75, 0.2, { bevel: 0.025 });
      O.sweep('marmol', linePath([[-1.75, 0], [1.75, 0]]), 3.62, corniza(0.42, 0.3));
      O.box('marmol', 0, 4.4, -0.35, 3.6, 0.12, 0.8, { bevel: 0.03 });
      for (let i = 0; i < 9; i++) O.lathe('marmol', -1.5 + i * 0.375, 4.52, -0.25, [[0.07, 0], [0.05, 0.06], [0.085, 0.22], [0.045, 0.42], [0.07, 0.5]], 8);
      O.box('marmol', 0, 5.02, -0.25, 3.5, 0.11, 0.26, { bevel: 0.02 });
    });
    // Corredor, bóveda y terraza de la tribuna
    const L = 33.1, x0 = s * 11.3, q = (d, y, z) => [x0 + s * d, y, z], seg = 11;
    for (let i = 0; i < seg; i++) {
      const a = (i * L) / seg, b = ((i + 1) * L) / seg - 0.0, dark = (v) => max(0.1, 1 - 0.95 * sin((PI * min(1, max(0, (v + 1.5) / (L + 3))))) ** 0.5), A = dark(a), B = dark(b);
      const face = (p1, p2, p3, p4, c, ao) => (s > 0 ? O.quad(c, p1, p2, p3, p4, 0.95, ao) : O.quad(c, p2, p1, p4, p3, 0.95, [ao[1], ao[0], ao[3], ao[2]]));
      face(q(a, 0, -0.6), q(b, 0, -0.6), q(b, 0, -3), q(a, 0, -3), 'calle', [A, B, B, A].map((v) => v)); // suelo
      face(q(b, 0, -0.62), q(a, 0, -0.62), q(a, 2.6, -0.62), q(b, 2.6, -0.62), 'sillar', [B, A, A, B]);
      face(q(a, 0, -2.95), q(b, 0, -2.95), q(b, 2.6, -2.95), q(a, 2.6, -2.95), 'sillar', [A, B, B, A]);
      for (let k = 0; k < 6; k++) { const t0 = (PI * k) / 6, t1 = (PI * (k + 1)) / 6, p = (d, t) => q(d, 2.6 + 0.95 * sin(t), -1.785 - 1.165 * cos(t)); face(p(a, t0), p(b, t0), p(b, t1), p(a, t1), 'sillar', [A, B, B, A].map((v) => v * 0.9)); }
    }
    O.box('sillar', s * 27.2, 4.05, zc, 32.8, 0.35, 3.55, { color: 1.02 });
    O.at(s * 27.2, 0, z0 - 0.02, PI, () => O.quad('sillar', [-16.6, 0, 0], [16.6, 0, 0], [16.6, 4.4, 0], [-16.6, 4.4, 0], 1));
    O.at(s * 43.7, 0, zc, s * H, () => O.arch('sillar', 3.6, 4.4, 2.3, 2.6, { depth: 0.8, voussoirs: 1.06 }));
    for (let i = 0; i < 26; i++) O.box('marmol', s * (12.2 + i * 1.2), 4.4, z0 + 0.12, 0.1, 0.72, 0.1, { bevel: 0.015 });
    O.box('marmol', s * 27.2, 5.1, z0 + 0.12, 31, 0.1, 0.22, { bevel: 0.02 });
    // Silla curul del magistrado
    O.box('marmol', s * 12.3, 4.4, zc, 2.2, 0.16, 2.2, { bevel: 0.03 });
    O.box('marmol', s * 12.55, 4.56, zc, 0.5, 0.4, 0.7, { bevel: 0.04 }); O.box('marmol', s * 12.82, 4.56, zc, 0.12, 1.05, 0.74, { bevel: 0.04 });
  }

  // ---------- escenario ----------
  const S = E.suelo, L2 = E.largo / 2;
  O.sweep('marmol', linePath([[-10.4, E.frente], [10.4, E.frente]]), 0, [[0.1, 0, 0.6], [0.1, 0.1], [0.03, 0.17], [0, 0.17], [0, 1.12], [0.05, 1.18], [0.12, 1.24], [0.12, 1.38], [-0.02, 1.4], [-0.02, 1.2]]);
  for (let i = 0; i < 9; i++) { // nichos alternos del frente bajo
    const x = -8.8 + i * 2.2; if (i === 2 || i === 6) { for (let k = 0; k < 6; k++) O.box('marmol', x, 0, E.frente + 0.18 + (5 - k) * 0.24, 1.1, ((k + 1) * 1.38) / 6, 0.25, { bevel: 0.015, color: tono(0.94, 1.06) }); continue; }
    O.at(x, 0.2, E.frente + 0.035, 0, () => { O.arch(i % 2 ? 'gris' : 'travertino', 1.62, 0.9, 0.86, i % 2 ? 0.4 : 0.72, { depth: 0.3, round: !!(i % 2) }); O.quad('rojo', [-0.43, 0, -0.3], [0.43, 0, -0.3], [0.43, 0.86, -0.3], [-0.43, 0.86, -0.3], 0.8, 0.7); });
  }
  const tablas = Math.round(E.largo / 0.31), fondoTabla = 3.75;
  for (let i = 0; i < tablas; i++) for (let k = 0; k < 2; k++) {
    const x = -L2 + (i + 0.5) * (E.largo / tablas), z = -5.1 - k * fondoTabla - 0.0;
    const zc = z - fondoTabla / 2 + (k ? 0 : 0.0); O.box('madera', x, S - 0.07, zc, 0.302, 0.07 + rnd(-0.006, 0.006), fondoTabla - 0.012, { bevel: 0.008, color: tono(0.68, 1.14), skip: 'bnew', canto: 0.4 });
    if (!k) O.box('madera', x, S - 0.07, -3.6 - 0.42, 0.302, 0.072, 0.74, { bevel: 0.008, color: tono(0.7, 1.1), skip: 'bnew', canto: 0.4 });
  }
  O.box('oscuro', 0, S - 0.2, -13.2, E.largo, 0.13, 5.4, { color: 1.1 }); O.quad('oscuro', [-L2, S - 0.085, -5.1], [L2, S - 0.085, -5.1], [L2, S - 0.085, -12.7], [-L2, S - 0.085, -12.7], 1); O.quad('oscuro', [-L2, S - 0.085, -3.6], [L2, S - 0.085, -3.6], [L2, S - 0.085, -4.4], [-L2, S - 0.085, -4.4], 1);
  // Foso del telón, con el aulaeum recogido en su ranura
  O.box('oscuro', 0, 0.9, -4.75, 40, 0.12, 0.72, { color: 0.45 });
  for (let i = 0; i < 80; i++) { // rollo de tela con cenefas doradas
    const x = -20 + i * 0.5, c = i % 10 === 4 || i % 10 === 6 ? col(0.72, 0.5, 0.2) : col(0.5, 0.12, 0.1), R = (u) => 0.2 + 0.014 * sin(u * 9) + 0.01 * sin(u * 23);
    for (let k = 0; k < 9; k++) { const t0 = (PI * k) / 9, t1 = (PI * (k + 1)) / 9, p = (u, t) => [u, 1.1 + R(u + t) * sin(t), -4.75 + R(u + t) * cos(t)]; O.quad('tela', p(x, t0), p(x + 0.5, t0), p(x + 0.5, t1), p(x, t1), c, 0.55 + 0.45 * sin((t0 + t1) / 2) * (0.8 + 0.2 * sin((x + t0) * 9)), [[0, 0], [0, 0], [0, 0], [0, 0]]); }
  }
  for (let i = 0; i < 9; i++) O.box('madera', -20 + i * 5, 0.9, -4.75, 0.16, 0.6, 0.74, { bevel: 0.02, color: 0.75 });

  // ---------- frente escénico ----------
  const zE = (x) => E.muro + 1.75 - exedra(x), zM = (x) => E.muro - exedra(x, 0.62);
  const cortes = [-L2, ...M.exedras.flatMap(({ c, w }) => [c - w, c + w]), L2];
  const camino = (a, b) => { // frente de la columnata entre dos x
    const xs = [a]; for (const { c, w } of M.exedras) for (let i = 0; i <= 14; i++) { const x = c - w + (2 * w * i) / 14; if (x > a + 0.02 && x < b - 0.02) xs.push(x); } xs.push(b);
    return linePath(xs.map((x) => [x, zE(x)]));
  };
  void cortes;
  const tira = (mat, y, a, b, up, color = 1, ao = 1) => { const n = max(1, Math.round((b - a) / 0.55)); for (let i = 0; i < n; i++) { const p = a + ((b - a) * i) / n, q = a + ((b - a) * (i + 1)) / n, f = [[p, y, zE(p)], [q, y, zE(q)], [q, y, zM(q) - 0.1], [p, y, zM(p) - 0.1]]; up ? O.quad(mat, ...f, color, ao) : O.quad(mat, f[3], f[2], f[1], f[0], color, ao); } };
  const puertas = [{ x: -13.3, w: 1.9, h: 3.7 }, { x: 0, w: 2.6, h: 4.7 }, { x: 13.3, w: 1.9, h: 3.7 }];
  const ordenes = [
    { y: S, podio: 1.6, fuste: 5.4, d: 0.62, ent: 1.2 },
    { y: S + 8.2, podio: 0.95, fuste: 4.2, d: 0.5, ent: 1.25 },
  ];
  ordenes.forEach((o, k) => {
    const y1 = o.y + o.podio, y2 = y1 + o.fuste, y3 = y2 + o.ent;
    // Muro de fondo estucado en rojo con recuadros
    const n = 128; let s = 0;
    for (let i = 0; i < n; i++) {
      const a = -L2 + (E.largo * i) / n, b = -L2 + (E.largo * (i + 1)) / n, m = (a + b) / 2, len = hypot(b - a, zM(b) - zM(a)), p = !k && puertas.find((q) => abs(m - q.x) < q.w / 2 + 0.12), y0 = p ? o.y + p.h : o.y;
      O.quad('rojo', [a, y0, zM(a)], [b, y0, zM(b)], [b, y3 - 0.35, zM(b)], [a, y3 - 0.35, zM(a)], 1, [0.7, 0.7, 0.62, 0.62], [[s, y0 - y1], [s + len, y0 - y1], [s + len, y3 - y1], [s, y3 - y1]]); s += len;
    }
    // Podio gris, interrumpido en las puertas
    const tramos = k ? [[-L2, L2]] : [[-L2, -13.3 - 1.25], [-13.3 + 1.25, -1.62], [1.62, 13.3 - 1.25], [13.3 + 1.25, L2]];
    for (const [a, b] of tramos) {
      O.sweep(k ? 'marmol' : 'gris', camino(a, b), o.y, zocalo(o.podio), { color: k ? 0.95 : 1 }); tira(k ? 'marmol' : 'gris', y1 - 0.002, a, b, true, 0.9, [1, 1, 0.55, 0.55]);
      for (const [x, d] of [[a, -1], [b, 1]]) if (abs(x) < L2 - 0.1) { const f = [[x, o.y, zE(x)], [x, o.y, zM(x)], [x, y1, zM(x)], [x, y1, zE(x)]]; d > 0 ? O.quad('gris', ...f, 1, [0.9, 0.5, 0.5, 1]) : O.quad('gris', f[1], f[0], f[3], f[2], 1, [0.5, 0.9, 1, 0.5]); }
    }
    // Columnas: dado, basa ática, fuste con éntasis y capitel tallado
    for (const x0 of M.columnas) for (const g of [-1, 1]) {
      const x = g * x0, z = zE(x) - 0.42, d = o.d, cap = d * 1.12, dado = 0.22;
      if (!k) { O.at(x, o.y, zE(x) - 0.4, 0, () => O.sweep('gris', linePath([[-0.55, 0.55], [0.55, 0.55], [0.55, -0.5], [-0.55, -0.5]], true), 0, zocalo(o.podio).slice(0, -1).concat([[-0.55, o.podio]]), { color: 1.06 })); }
      O.box('marmol', x, y1, z, d * 1.5, dado, d * 1.5, { bevel: 0.02 });
      O.lathe('marmol', x, y1 + dado, z, atica, 28, { scale: d });
      const hB = dado + 0.49 * d, hS = o.fuste - hB - cap, prof = []; for (let i = 0; i <= 9; i++) { const t = i / 9; prof.push([d * 0.5 * (1 - 0.15 * t ** 1.7), t * hS]); } prof[0] = [d * 0.515, 0];
      O.lathe('travertino', x, y1 + hB, z, prof, 28, { color: tono(0.86, 1.12) });
      poner('capitel', x, y2 - cap - 0.005, z, 0, d * 1.0);
      // Pilastra que responde en el muro
      O.box('marmol', x, y1, zM(x) + 0.1, 0.42, o.fuste, 0.2, { bevel: 0.02, color: 0.9, ao: 0.75 }); O.box('marmol', x, y1 + o.fuste - 0.5, zM(x) + 0.12, 0.56, 0.5, 0.28, { bevel: 0.05, color: 0.96, ao: 0.8 });
    }
    // Entablamento barrido: arquitrabe de tres fajas, friso con roleos, dentículos y cornisa
    const c = camino(-L2, L2), a = o.ent * 0.36, f = o.ent * 0.3;
    O.sweep('marmol', c, y2, [[-0.84, 0, 0.6], [0, 0, 0.85], [0, a * 0.27], [0.025, a * 0.29], [0.025, a * 0.56], [0.05, a * 0.58], [0.05, a * 0.84], [0.1, a * 0.92], [0.1, a], [0, a]]);
    O.sweep('friso', c, y2 + a, [[0.0, 0, 0.7], [0.0, f, 0.6]]);
    O.sweep('marmol', c, y2 + a + f, [[0, 0, 0.55], [0.05, 0.03], [0.09, 0.07], [0.09, 0.19, 0.6], [0.2, 0.21, 0.85], [0.46, 0.225, 0.9], [0.46, 0.31], [0.5, 0.325], [0.58, 0.39], [0.585, o.ent - a - f], [-0.3, o.ent - a - f + 0.02]]);
    O.sweep('marmol', c.map((p) => ({ ...p, x: p.x - p.nx * 0.84 * p.m, z: p.z - p.nz * 0.84 * p.m, nx: -p.nx, nz: -p.nz })).reverse(), y2, [[0, 0, 0.6], [0, o.ent * 0.8, 0.5]], { color: 0.9 });
    // Repeticiones a lo largo del entablamento
    for (let i = 0; i + 1 < c.length; i++) {
      const p = c[i], q = c[i + 1], l = hypot(q.x - p.x, q.z - p.z), yaw = Math.atan2(-(q.z - p.z), q.x - p.x), nx = sin(yaw), nz = cos(yaw), place = (paso, fn) => { const m = max(1, Math.round(l / paso)); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m; fn(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t, l / m); } };
      place(0.17, (x, z, w) => O.box('marmol', x + nx * 0.12, y2 + a + f + 0.085, z + nz * 0.12, w * 0.6, 0.105, 0.09, { yaw, skip: 'btn', color: 1.03 }));
      place(0.62, (x, z) => O.box('marmol', x + nx * 0.3, y2 + a + f + 0.165, z + nz * 0.3, 0.13, 0.065, 0.32, { yaw, skip: 'tn', bevel: 0.015, color: 1.02, ao: 0.85 }));
      place(f * 2.9, (x, z, w) => poner('roleo', x + nx * 0.004, y2 + a + f / 2, z + nz * 0.004, yaw, w, f / 0.34, 1.5));
    }
    // Techo de casetones entre columnata y muro
    tira('marmol', y2 + 0.42, -L2, L2, false, 0.86, [0.75, 0.75, 0.75, 0.75]);
    for (let x = -L2 + 0.35; x < L2; x += 0.7) { const z0 = zE(x) - 0.84, z1 = zM(x); O.box('marmol', x, y2 + 0.24, (z0 + z1) / 2, 0.13, 0.2, z0 - z1, { skip: 'tns', color: 0.93, ao: 0.8 }); if (z0 - z1 > 0.9) { const m = Math.round((z0 - z1) / 0.7); for (let j = 1; j < m; j++) { const z = z1 + ((z0 - z1) * j) / m; O.box('marmol', x + 0.35, y2 + 0.24, z, 0.58, 0.18, 0.12, { skip: 'tew', color: 0.93, ao: 0.8 }); } for (let j = 0; j < m; j++) O.box('oro', x + 0.35, y2 + 0.37, z1 + ((z0 - z1) * (j + 0.5)) / m, 0.17, 0.05, 0.17, { yaw: 0.78, skip: 't', color: 0.9 }); } }
    if (!k) tira('marmol', y3 - 0.004, -L2, L2, true, 0.9, [1, 1, 0.6, 0.6]); else { tira('marmol', y3 + 0.012, -L2, L2, true, 0.95); }
  });
  // Puertas: jambas, dintel, cornisa, hueco y cortinas
  for (const p of puertas) O.at(p.x, S, zM(p.x) + 0.08, 0, () => {
    const c = p.x ? 0.3 : 0.4, alto = p.h, central = !p.x;
    for (const e of [-1, 1]) for (const [k, g] of [[0, 0.3], [1, 0.38], [2, 0.44]]) O.box('marmol', e * (p.w / 2 + c * (0.17 + k * 0.33)), 0, 0, c * 0.33, alto + c * (0.33 * (k + 1)), g, { bevel: 0.012, color: 1.03 });
    for (const [k, g] of [[0, 0.3], [1, 0.38], [2, 0.44]]) O.box('marmol', 0, alto + c * k * 0.33, 0, p.w + c * 0.66 * (k + 1), c * 0.33, g, { bevel: 0.012, color: 1.03 });
    O.box('gris', 0, alto + c, 0, p.w + c * 1.6, 0.26, 0.34, { color: 1.05 });
    O.sweep('marmol', linePath([[-p.w / 2 - c - 0.1, 0.17], [p.w / 2 + c + 0.1, 0.17]]), alto + c + 0.26, corniza(0.34, 0.42)); O.box('marmol', 0, alto + c + 0.26, -0.1, p.w + c * 2, 0.33, 0.54, { color: 0.98 });
    for (const e of [-1, 1]) O.box('marmol', e * (p.w / 2 + c * 0.8), alto - 0.15, 0.3, 0.16, 0.55, 0.26, { bevel: 0.04 });
    if (central) { O.quad('marmol', [-1.75, alto + 1.0, 0.2], [1.75, alto + 1.0, 0.2], [0, alto + 1.72, 0.2], [0, alto + 1.72, 0.2]); for (const e of [-1, 1]) O.at(e * 0.98, alto + 1.36, 0.26, 0, () => { const v = new T.Matrix4().makeRotationZ(-e * 0.39); O.stack.push(O.stack.at(-1).clone().multiply(v)); O.normals.push(new T.Matrix3().getNormalMatrix(O.stack.at(-1))); O.box('marmol', 0, 0, 0, 2.14, 0.17, 0.5, { bevel: 0.03 }); O.stack.pop(); O.normals.pop(); }); }
    // Vestíbulo cerrado y oscuro
    const v = p.w / 2 + 0.12, hondo = min(2.1, 16.2 + zM(p.x)), q = (a, b2, c2, d2, ao) => O.quad('oscuro', a, b2, c2, d2, 1.5, ao);
    q([-v, 0, -hondo], [v, 0, -hondo], [v, alto + 0.1, -hondo], [-v, alto + 0.1, -hondo], 0.7); q([-v, 0, 0], [-v, 0, -hondo], [-v, alto + 0.1, -hondo], [-v, alto + 0.1, 0], [1, 0.4, 0.4, 1]); q([v, 0, -hondo], [v, 0, 0], [v, alto + 0.1, 0], [v, alto + 0.1, -hondo], [0.4, 1, 1, 0.4]); q([-v, alto + 0.02, 0], [v, alto + 0.02, 0], [v, alto + 0.02, -hondo], [-v, alto + 0.02, -hondo], 0.4);
    O.quad('madera', [-p.w / 2, 0.004, 0], [p.w / 2, 0.004, 0], [p.w / 2, 0.004, -1.9], [-p.w / 2, 0.004, -1.9], 0.7, [0.8, 0.8, 0.2, 0.2]);
    for (const e of [-1, 1]) { // paño recogido hacia la jamba
      const nx = 22, ny = 12, P2 = (i, j) => { const u = i / nx, v = j / ny, tie = Math.exp(-(((v - 0.42) / 0.2) ** 2)), wide = (p.w / 2) * (0.62 - 0.36 * tie - 0.1 * (1 - v)), x = e * (p.w / 2 - 0.02 - u * wide); return [x, v * (alto - 0.03) + 0.02, -0.16 + 0.055 * sin(u * 26 + v * 2) * (1 - 0.4 * tie) + 0.05 * tie]; };
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const A = P2(i, j), B = P2(i + 1, j), C = P2(i + 1, j + 1), D = P2(i, j + 1), w = (t) => 0.6 * (1 - t / ny), g = 0.55 + 0.45 * (0.5 + 0.5 * sin((i / nx) * 26 + 0.4)), band = j === 0 ? col(0.86, 0.62, 0.25) : col(0.63, 0.13, 0.11), uv = [[0, w(j)], [0, w(j)], [0, w(j + 1)], [0, w(j + 1)]]; e < 0 ? O.quad('tela', A, B, C, D, band, g, uv) : O.quad('tela', B, A, D, C, band, g, uv); }
      O.box('oro', e * (p.w / 2 - 0.16), alto * 0.41, -0.1, 0.3, 0.09, 0.16, { bevel: 0.02 });
    }
  });
  // Estatuas sobre pedestal
  const estatua = (k, x, y, s, rot = 0, sale = 0.62) => { const z = zM(x) + sale; O.at(x, y, z, 0, () => O.sweep('marmol', linePath([[-0.4, 0.4], [0.4, 0.4], [0.4, -0.4], [-0.4, -0.4]], true), 0, [[0.08, 0, 0.7], [0.08, 0.1], [0, 0.16], [0, 0.52], [0.07, 0.58], [0.07, 0.66], [-0.4, 0.66]])); poner(k, x, y + 0.66, z, rot, s); };
  const bajo = S + 1.6, alto = S + 8.2 + 0.95;
  estatua('musa', -3.45, bajo, 1.3, 0.35); estatua('togado', 3.45, bajo, 1.3, -0.35); estatua('togado', -6.35, bajo, 1.3, 0, 0.7); estatua('musa', 6.35, bajo, 1.3, 0, 0.7); estatua('musa', -18.1, bajo, 1.3); estatua('togado', 18.1, bajo, 1.3);
  estatua('apolo', 0, alto, 1.42, 0, 0.95); estatua('musa', -13.3, alto, 1.25, 0, 0.8); estatua('togado', 13.3, alto, 1.25, 0, 0.8); estatua('togado', -8.5, alto, 1.12); estatua('musa', 8.5, alto, 1.12); estatua('musa', -20.1, alto, 1.12); estatua('togado', 20.1, alto, 1.12);
  // Aras de la Tríada sobre el borde del escenario
  ['aguila', 'pavo', 'lechuza'].forEach((k, i) => { const x = [0, 8.4, -8.4][i]; O.box('marmol', x, S, E.frente - 0.42, 0.86, 0.1, 0.72, { bevel: 0.02 }); poner(k, x, S + 0.1, E.frente - 0.42, 0, 0.82); });

  // Cuerpo trasero, parascenia y cubiertas
  const alero = S + E.alzado; // 16,0
  O.box('sillar', 0, 0, -16.75, E.largo + 0.4, 15.4, 0.9, { skip: 'bs' });
  O.sweep('marmol', linePath([[22, -17.2], [-22, -17.2]]), 15.1, corniza(0.6, 0.5));
  O.tiles(-22, 22, 15.5, -17.75, 16.5, -13.9, rnd); O.tiles(-22, 22, 15.86, -9.35, 16.9, -13.9, rnd);
  for (const x of [-13.3, 0, 13.3]) O.at(x, 0, -17.25, PI, () => { O.box('marmol', 0, 0, 0, 2.4, 3.6, 0.16, { bevel: 0.03 }); O.quad('madera', [-0.9, 0, 0.1], [0.9, 0, 0.1], [0.9, 3.2, 0.1], [-0.9, 3.2, 0.1], 0.62); for (const y of [0.5, 1.6, 2.7]) O.box('bronce', 0, y, 0.11, 1.7, 0.07, 0.04, {}); });
  for (let i = 0; i < 9; i++) O.at(-18 + i * 4.5, 8.6, -17.22, PI, () => { O.arch('marmol', 1.5, 2.7, 0.95, 1.7, { depth: 0.14, sill: 0.2 }); O.quad('oscuro', [-0.5, 0.2, 0.01], [0.5, 0.2, 0.01], [0.5, 2.2, 0.01], [-0.5, 2.2, 0.01]); });
  for (const s of [-1, 1]) {
    const x = s * 25.2, w = 6.7, z0 = -17.2, z1 = -3.62, zc = (z0 + z1) / 2, d = z1 - z0;
    O.box('sillar', x, 4.4, zc, w, alero - 4.4, d, { bevel: 0 }); O.box('sillar', x, 0, zc - 0.05, w, 4.4, d - 0.1, {});
    const rect = [[x - w / 2, z1], [x + w / 2, z1], [x + w / 2, z0], [x - w / 2, z0]];
    O.sweep('marmol', linePath(rect, true), alero - 0.75, corniza(0.75, 0.55)); O.sweep('marmol', linePath(rect, true), 9.3, corniza(0.34, 0.26));
    O.at(x, 0, zc, H, () => { O.tiles(-d / 2 - 0.5, d / 2 + 0.5, alero, -w / 2 - 0.55, alero + 1.55, 0, rnd); O.tiles(-d / 2 - 0.5, d / 2 + 0.5, alero, w / 2 + 0.55, alero + 1.55, 0, rnd); O.box('teja', 0, alero + 1.5, 0, d + 1, 0.2, 0.3, { bevel: 0.08 }); });
    for (const e of [-1, 1]) O.quad('sillar', ...(e > 0 ? [[x - w / 2, alero, z1], [x + w / 2, alero, z1], [x, alero + 1.45, z1], [x, alero + 1.45, z1]] : [[x + w / 2, alero, z0], [x - w / 2, alero, z0], [x, alero + 1.45, z0], [x, alero + 1.45, z0]]));
    for (const y of [5.6, 10.8]) for (const dx of [-1.7, 1.7]) O.at(x + dx, y, z1 + 0.02, 0, () => { O.arch('marmol', 1.5, 2.6, 0.95, 1.55, { depth: 0.12, sill: 0.15 }); O.quad('oscuro', [-0.5, 0.15, 0.01], [0.5, 0.15, 0.01], [0.5, 2.05, 0.01], [-0.5, 2.05, 0.01]); for (const e of [-1, 1]) O.box('madera', e * 0.72, 0.2, 0.07, 0.44, 1.4, 0.05, { bevel: 0.015, color: 0.85 }); });
    // Puerta lateral hacia el escenario
    O.at(s * L2 - s * 0.02, S, -7, -s * H, () => { O.box('marmol', 0, 0, 0, 2.3, 3.5, 0.16, { bevel: 0.03 }); O.quad('oscuro', [-0.8, 0, 0.09], [0.8, 0, 0.09], [0.8, 3.1, 0.09], [-0.8, 3.1, 0.09]); });
  }

  // ---------- pórtico tras la escena ----------
  const toscana = (x, z, h = 3.7) => { O.box('marmol', x, 0, z, 0.72, 0.14, 0.72, { bevel: 0.02 }); O.lathe('estuco', x, 0.14, z, [[0.33, 0], [0.35, 0.07], [0.3, 0.15], [0.255, 0.19], [0.255, 1.2], [0.245, 1.21], [0.215, h - 0.55], [0.25, h - 0.52], [0.25, h - 0.47], [0.215, h - 0.45], [0.22, h - 0.36], [0.33, h - 0.27]], 18, { color: col(1.02, 0.98, 0.92) }); O.lathe('friso', x, 0.33, z, [[0.262, 0], [0.262, 1.0]], 18); O.box('marmol', x, h - 0.14, z, 0.7, 0.14, 0.7, { bevel: 0.02 }); };
  const viga = (x, z, w, yaw, h = 3.7) => { O.box('estuco', x, h, z, w, 0.42, 0.42, { yaw, color: 1.03 }); O.at(x, h + 0.42, z, yaw, () => O.sweep('marmol', linePath([[-w / 2, 0.21], [w / 2, 0.21]]), 0, corniza(0.18, 0.2))); };
  O.box('calle', 0, -0.05, -21.3, 71, 0.13, 8.4, { color: 0.98 }); 
  for (let i = 0; i <= 14; i++) { toscana(-28 + i * 4, -21); toscana(-28 + i * 4, -24.8); }
  viga(0, -21, 56.4, PI); viga(0, -24.8, 56.4, PI);
  O.tiles(-28, 28, 4.1, -25.5, 5.9, -17.3, rnd);
  O.quad('madera', [28, 4.2, -25.2], [-28, 4.2, -25.2], [-28, 5.8, -17.4], [28, 5.8, -17.4], 0.7, 0.6);
  for (const s of [-1, 1]) {
    O.box('calle', s * 31.6, -0.05, -29, 7.7, 0.14, 24, { color: 0.98 });
    for (let i = 0; i < 4; i++) for (const x of [28, 31.7]) toscana(s * x, -28.6 - i * 3.6);
    O.at(s * 28, 0, -32.6, s * -H, () => viga(0, 0, 15.6, 0)); O.at(s * 31.7, 0, -32.6, s * -H, () => viga(0, 0, 15.6, 0));
    O.box('sillar', s * 35.5, 0, -28.6, 0.5, 6.1, 22.9, {}); O.at(s * 35.5, 6.1, -28.6, H, () => O.box('teja', 0, 0, 0, 23, 0.16, 0.8, { bevel: 0.05 }));
    O.at(s * 31.4, 0, -28.7, s * H, () => O.tiles(-11.4, 11.4, 4.1, -4.1, 5.9, 3.9, rnd));
    O.quad('madera', ...((s > 0) ? [[27.6, 4.2, -40], [27.6, 4.2, -17.3], [35.3, 5.8, -17.3], [35.3, 5.8, -40]] : [[-35.3, 5.8, -40], [-35.3, 5.8, -17.3], [-27.6, 4.2, -17.3], [-27.6, 4.2, -40]]), 0.7, 0.55);
  }
  // Jardín con setos, paseos y estanque
  for (const [x, z, w, d] of [[-17, -29.6, 15, 5], [17, -29.6, 15, 5], [-17, -36.4, 15, 5], [17, -36.4, 15, 5]]) {
    O.box('hoja', x, 0, z, w, 0.12, d, { color: 0.85 }); O.at(x, 0, z, 0, () => O.sweep('marmol', linePath([[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]], true), 0, [[0.14, 0, 0.6], [0.14, 0.2], [0, 0.2], [0, 0.1]]));
    for (let i = 0; i < 15; i++) for (const e of [-1, 1]) poner('mata', x - w / 2 + 0.6 + i * ((w - 1.2) / 14), 0.05, z + e * (d / 2 - 0.5), rnd(0, 6), rnd(0.72, 0.9), rnd(0.75, 0.95));
    for (const dx of [-5, 0, 5]) poner('cipres', x + dx, 0, z, rnd(0, 6), rnd(0.62, 0.78), rnd(0.62, 0.85)); for (const dx of [-2.6, 2.6]) poner('olivo', x + dx, 0.05, z, rnd(0, 6), rnd(0.6, 0.75));
  }
  O.at(0, 0, -33, 0, () => { O.sweep('marmol', linePath([[-5, 2], [5, 2], [5, -2], [-5, -2]], true), 0, [[0.25, 0, 0.6], [0.25, 0.42], [0.3, 0.48], [0.3, 0.58], [-0.1, 0.58], [-0.1, 0.3]]); O.quad('agua', [-5, 0.42, 2], [5, 0.42, 2], [5, 0.42, -2], [-5, 0.42, -2]); });
  O.box('marmol', 0, 0.3, -33, 0.9, 0.7, 0.9, { bevel: 0.04 }); poner('musa', 0, 1.0, -33, PI, 1.05);

  // ---------- barrio ----------
  const paredes = [col(1.05, 0.96, 0.8), col(1, 0.82, 0.62), col(1.08, 1.02, 0.92), col(0.98, 0.76, 0.6)];
  const casa = (x, z, w, d, h, yaw) => O.at(x, 0, z, yaw, () => {
    const c = paredes[Math.floor(rnd(0, 3.99))]; O.box('estuco', 0, 0, 0, w, h, d, { color: c, foot: 0.72 }); O.box('estuco', 0, 0, 0, w + 0.06, 0.8, d + 0.06, { color: col(0.72, 0.42, 0.32) });
    const e = 0.45, cum = h + w * 0.2;
    O.at(0, 0, 0, H, () => { O.tiles(-d / 2 - 0.35, d / 2 + 0.35, h - 0.05, -w / 2 - e, cum, 0, rnd); O.tiles(-d / 2 - 0.35, d / 2 + 0.35, h - 0.05, w / 2 + e, cum, 0, rnd); O.box('teja', 0, cum + 0.02, 0, d + 0.7, 0.18, 0.28, { bevel: 0.07 }); });
    for (const s of [-1, 1]) O.quad('estuco', ...(s > 0 ? [[-w / 2, h, d / 2], [w / 2, h, d / 2], [0, cum, d / 2], [0, cum, d / 2]] : [[w / 2, h, -d / 2], [-w / 2, h, -d / 2], [0, cum, -d / 2], [0, cum, -d / 2]]), c);
    for (const [px, pz, a, L] of [[0, d / 2 + 0.035, 0, w], [0, -d / 2 - 0.035, PI, w], [w / 2 + 0.035, 0, H, d], [-w / 2 - 0.035, 0, -H, d]]) O.at(px, 0, pz, a, () => {
      const n = max(1, Math.round(L / 2.6));
      for (let i = 0; i < n; i++) for (let k = 0; k < (h > 5 ? 2 : 1); k++) { const u = -L / 2 + ((i + 0.5) * L) / n, y = 1.5 + k * 2.7; if (!k && i === (n >> 1)) { O.box('madera', u, 0, 0, 1.3, 2.4, 0.12, { bevel: 0.02, color: 0.8 }); O.quad('oscuro', [u - 0.5, 0, 0.07], [u + 0.5, 0, 0.07], [u + 0.5, 2.2, 0.07], [u - 0.5, 2.2, 0.07], rnd(0.8, 2)); if (rnd() > 0.35) { const cc = rnd() > 0.5 ? col(0.72, 0.26, 0.17) : col(0.9, 0.78, 0.55); for (let q = 0; q < 5; q++) { const x0 = u - 1.1 + q * 0.44; O.quad('tela', [x0, 2.35, 1.35], [x0 + 0.44, 2.35, 1.35], [x0 + 0.44, 2.95, 0.02], [x0, 2.95, 0.02], q % 2 ? cc : col(1, 0.92, 0.75), 1, [[0, 0.8], [0, 0.8], [0, 0], [0, 0]]); } for (const g of [-1, 1]) O.box('madera', u + g * 1.05, 0, 1.3, 0.07, 2.36, 0.07, {}); } continue; }
        O.box('marmol', u, y - 0.08, 0.02, 0.92, 0.1, 0.18, {}); O.quad('oscuro', [u - 0.34, y, 0.012], [u + 0.34, y, 0.012], [u + 0.34, y + 0.95, 0.012], [u - 0.34, y + 0.95, 0.012], 1.4); for (const g of [-1, 1]) O.box('madera', u + g * 0.52, y, 0.03, 0.34, 0.95, 0.05, { bevel: 0.01, color: rnd(0.75, 1) }); }
    });
  });
  for (const s of [-1, 1]) { casa(s * 42.6, -10.2, 7.5, 7, 6, 0); casa(s * 43.2, -19.4, 8, 8, 5.4, H); casa(s * 42.4, -28.6, 7, 7.5, 6.3, 0); casa(s * 43, -36.4, 8.4, 5.4, 3.8, H); casa(s * 33.6, -10.6, 6.4, 8.5, 5.2, 0); }

  // ---------- terreno y peana ----------
  const X = 50, Z0 = -40.5, Z1 = 51.5, gx = 100, gz = 92, mat = (x, z) => (z < 5 ? 'calle' : 'tierra');
  const punto = (i, j) => { const x = -X + (2 * X * i) / gx, z = Z0 + ((Z1 - Z0) * j) / gz; return [x, ladera(x, z), z]; };
  for (let i = 0; i < gx; i++) for (let j = 0; j < gz; j++) {
    const a = punto(i, j + 1), b = punto(i + 1, j + 1), c = punto(i + 1, j), d = punto(i, j), x = (a[0] + c[0]) / 2, z = (a[2] + c[2]) / 2, r = hypot(x, z);
    if ((z > 1 && r < 42.6) || (abs(x) < 43 && z > -3.2 && z < 1.2)) continue;
    const slope = max(...[a, b, c, d].map((p) => p[1])) - min(...[a, b, c, d].map((p) => p[1])), m = mat(x, z);
    const verde = 0.5 + 0.5 * sin(x * 0.4) * cos(z * 0.33 + x * 0.1);
    O.quad(m, a, b, c, d, m === 'calle' ? 1 : slope > 1 ? col(1.05, 0.98, 0.9) : col(1 - 0.22 * verde, 1 - 0.06 * verde, 1 - 0.3 * verde));
  }
  // Corte del terreno: estratos a la vista
  const borde = []; for (let i = 0; i <= gx; i++) borde.push(punto(i, gz)); for (let j = gz - 1; j >= 0; j--) borde.push(punto(gx, j)); for (let i = gx - 1; i >= 0; i--) borde.push(punto(i, 0)); for (let j = 1; j <= gz; j++) borde.push(punto(0, j));
  for (let i = 0; i + 1 < borde.length; i++) { const a = borde[i], b = borde[i + 1], capas = 7; for (let k = 0; k < capas; k++) { const h = (p, t) => p[1] * t + -1.3 * (1 - t) + (k ? 0.12 * sin(p[0] * 0.3 + p[2] * 0.4 + t * 9) * (t < 1 && t > 0 ? 1 : 0) : 0), t0 = k / capas, t1 = (k + 1) / capas, y = (p, t) => p[1] * t - 1.3 * (1 - t) + (t > 0 && t < 1 ? 0.14 * sin(p[0] * 0.3 + p[2] * 0.4 + t * 9) : 0); void h; O.quad('tierra', [a[0], y(a, t0), a[2]], [b[0], y(b, t0), b[2]], [b[0], y(b, t1), b[2]], [a[0], y(a, t1), a[2]], [col(0.5, 0.46, 0.44), col(0.66, 0.6, 0.55), col(0.58, 0.54, 0.52), col(0.8, 0.73, 0.64), col(0.66, 0.57, 0.5), col(0.78, 0.71, 0.63), col(0.6, 0.55, 0.42)][k]); } }
  const base = [[-X, Z1], [X, Z1], [X, Z0], [-X, Z0]];
  O.sweep('peana', linePath(base, true), -5.6, [[2.6, 0, 0.6], [2.6, 0.5], [2.3, 0.7], [2.0, 0.85], [1.75, 1.3], [1.45, 2.1], [1.3, 2.9], [1.3, 3.2], [1.6, 3.35], [1.85, 3.6], [1.85, 4.0], [1.6, 4.2], [0.9, 4.32], [-0.2, 4.34]]);
  O.sweep('oro', linePath(base, true), -2.45, [[1.3, 0], [1.42, 0.05], [1.42, 0.12], [1.3, 0.16]]);
  O.quad('peana', [-X - 2.5, -5.6, Z0 - 2.5], [X + 2.5, -5.6, Z0 - 2.5], [X + 2.5, -5.6, Z1 + 2.5], [-X - 2.5, -5.6, Z1 + 2.5], 0.5);
  // Vegetación de la ladera y rocas
  for (let i = 0; i < 900; i++) {
    const x = rnd(-X + 1, X - 1), z = rnd(4, Z1 - 1), r = hypot(x, z); if (r < 45.2 || (z < 9 && abs(x) < 46)) continue;
    const y = ladera(x, z), k = rnd();
    if (k < 0.1) poner('cipres', x, y - 0.2, z, rnd(0, 6), rnd(0.55, 0.95), rnd(0.6, 1)); else if (k < 0.24) poner('olivo', x, y - 0.15, z, rnd(0, 6), rnd(0.65, 1.1)); else if (k < 0.72) poner('mata', x, y - 0.08, z, rnd(0, 6), rnd(0.5, 1.5), rnd(0.5, 1.2));
    else { const s = rnd(0.4, 1.5); O.at(x, y - s * 0.3, z, rnd(0, 6), () => O.lathe('tierra', 0, 0, 0, [[s, 0], [s * rnd(0.85, 1.05), s * 0.35], [s * rnd(0.5, 0.75), s * 0.75], [s * 0.2, s * 0.95], [0, s]], 7, { color: col(1.15, 1.08, 1) })); }
  }
  for (const [x, z] of [[-37.6, -5.4], [37.6, -5.4], [-37.4, -15], [37.4, -15], [-47.6, -24], [47.6, -24], [-47.8, -3], [47.8, -3]]) poner('cipres', x, 0, z, rnd(0, 6), rnd(0.7, 0.9), rnd(0.8, 1.05));

  O.meshes(mats, group);
  return piezas;
}

// Tornavoz de madera sobre la escena, en grupo aparte para poder retirarlo.
export function tornavoz(mats) {
  const O = new Obra(), g = new T.Group(), rnd = dice(5), L = M.escena.largo / 2, y0 = 15.9, y1 = 18.4, z0 = -10.6, z1 = -3.2;
  for (let i = 0; i < 100; i++) { const x = -L + ((i + 0.5) * 2 * L) / 100, w = L / 50 - 0.012, k = rnd(0.75, 1.05), p = (dx, t, dy) => [x + dx * w / 2, y0 + (y1 - y0) * t + dy, z0 + (z1 - z0) * t]; O.quad('madera', p(-1, 1, 0.07), p(1, 1, 0.07), p(1, 0, 0.07), p(-1, 0, 0.07), k); O.quad('madera', p(-1, 0, 0), p(1, 0, 0), p(1, 1, 0), p(-1, 1, 0), k * 0.9, 0.7); O.quad('madera', p(-1, 1, 0), p(1, 1, 0), p(1, 1, 0.07), p(-1, 1, 0.07), k); }
  for (let i = 0; i <= 10; i++) { const x = -L + 0.3 + (i * (2 * L - 0.6)) / 10; for (let j = 0; j < 12; j++) { const t = j / 12, yy = y0 + (y1 - y0) * t - 0.42, z = z0 + ((z1 - z0) * (j + 0.5)) / 12; O.box('madera', x, yy, z, 0.24, 0.42 + 0.22, (z1 - z0) / 12 + 0.02, { color: 0.72, skip: 'b' + (j ? 'n' : '') + (j < 11 ? 's' : '') }); } }
  O.box('madera', 0, y1 - 0.3, z1, 2 * L, 0.42, 0.26, { bevel: 0.03, color: 0.85 });
  O.meshes(mats, g); g.visible = false; g.name = 'tornavoz'; return g;
}

// Rótulos grabados: dinteles y placa de la peana.
// Letrero pintado o de bronce; devuelve en «fuera» lo que habrá que soltar.
export function letrero(group, fuera) {
  return (lineas, w, h, x, y, z, yaw, tinta, op = {}) => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round((1024 * h) / w); const g = c.getContext('2d');
    if (op.fondo) { const l = g.createLinearGradient(0, 0, c.width, c.height); for (const [t, k] of [[0, '#8a6426'], [0.45, '#d9b25c'], [0.7, '#b98d3c'], [1, '#86602a']]) l.addColorStop(t, k); g.fillStyle = l; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#4d3412'; g.lineWidth = 6; g.strokeRect(14, 14, c.width - 28, c.height - 28); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lineas.forEach(([t, k, cy]) => { let f = k * c.height; g.font = `600 ${f}px "Trajan Pro", "Cinzel", "Times New Roman", serif`; const m = g.measureText(t).width; if (m > c.width * 0.9) { f *= (c.width * 0.9) / m; g.font = `600 ${f}px "Trajan Pro", "Cinzel", "Times New Roman", serif`; } g.fillStyle = 'rgba(255,240,205,.5)'; g.fillText(t, c.width / 2 + 2, cy * c.height + 3); g.fillStyle = tinta; g.fillText(t, c.width / 2, cy * c.height); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: !op.fondo, roughness: op.fondo ? 0.45 : 0.8, metalness: op.fondo ? 0.35 : 0, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, z); m.rotation.y = yaw; m.receiveShadow = true; group.add(m); fuera.push(t, m.material);
  };
}
export function rotulos(group) {
  const fuera = [], rotulo = letrero(group, fuera);
  // [M] Lucio César en el acceso oriental y, probablemente, Cayo César en el occidental. Texto abreviado al nombre.
  rotulo([['L · CAESARI', 0.72, 0.54]], 2.7, 0.62, 10.4 - 0.17, 3.14, -1.78, -H, '#3a2018'); rotulo([['C · CAESARI', 0.72, 0.54]], 2.7, 0.62, -10.4 + 0.17, 3.14, -1.78, H, '#3a2018');
  const placa = [['TEATRO ROMANO', 0.4, 0.36], ['CARTHAGO NOVA', 0.24, 0.72]];
  rotulo(placa, 15, 2.05, 0, -3.35, 51.5 + 1.9 - 0.02, 0, '#38230c', { fondo: 1 }); rotulo(placa, 15, 2.05, 0, -3.35, -40.5 - 1.9 + 0.02, PI, '#38230c', { fondo: 1 });
  return fuera;
}
